// Runs the script of a part for one element, and can stop everything it started: listeners, timers, frames, observers, sound, workers.
// One file for all parts. A script takes what it needs from here under its usual name:
//   const { signal, setTimeout, requestAnimationFrame, stop } = scope(root);
// and gives { signal } to every addEventListener. After stop() nothing of it runs again, and nothing new can start.

const undo = new WeakMap(); // element → puts its markup back as it was before a script first touched it

/** @param {HTMLElement} root */
export function scope(root) {
  // Mounted twice on the same element (StrictMode, a moved element): the script must find the markup it was written for.
  undo.get(root)?.(); undo.set(root, remember(root));

  const gone = new AbortController(), { signal } = gone, frames = new Set(), timers = new Set(), ends = new Set();
  const once = (start, set) => (fn, ...more) => { if (signal.aborted) return 0; const id = start((...a) => { set.delete(id); fn(...a); }, ...more); set.add(id); return id; };
  const drop = (clear, set) => (id) => { set.delete(id); clear(id); };
  /** The same constructor, but what it makes is ended with the rest. */
  const kept = (Base, end, asleep) => Base && function (...a) { if (signal.aborted && asleep) return asleep; const x = new Base(...a); ends.add(() => end(x)); if (signal.aborted) end(x); return x; };
  // An element that has just been taken out measures nothing: what watches its size is not told.
  const sized = (Base) => Base && class extends Base { constructor(fn, ...more) { super((...a) => { if (root.isConnected) fn(...a); }, ...more); } };
  const observer = (Base) => kept(Base, (o) => o.disconnect(), { observe() {}, unobserve() {}, disconnect() {}, takeRecords: () => [] });

  return {
    signal,
    setTimeout: once(window.setTimeout.bind(window), timers), clearTimeout: drop(window.clearTimeout.bind(window), timers),
    setInterval: (...a) => { if (signal.aborted) return 0; const id = window.setInterval(...a); timers.add(id); return id; }, clearInterval: drop(window.clearInterval.bind(window), timers),
    requestAnimationFrame: once(window.requestAnimationFrame.bind(window), frames), cancelAnimationFrame: drop(window.cancelAnimationFrame.bind(window), frames),
    ResizeObserver: observer(sized(window.ResizeObserver)), IntersectionObserver: observer(sized(window.IntersectionObserver)), MutationObserver: observer(window.MutationObserver),
    AudioContext: kept(window.AudioContext || window.webkitAudioContext, (c) => { if (c.state !== 'closed') c.close().catch(() => {}); }),
    SpeechRecognition: kept(window.SpeechRecognition || window.webkitSpeechRecognition, (r) => r.abort()),
    Worker: kept(window.Worker, (w) => w.terminate()),
    getUserMedia: async (ask) => { const stream = await navigator.mediaDevices.getUserMedia(ask), end = () => stream.getTracks().forEach((t) => t.stop()); if (signal.aborted) end(); ends.add(end); return stream; },
    stop() {
      if (signal.aborted) return;
      gone.abort();
      for (const id of frames) window.cancelAnimationFrame(id);
      for (const id of timers) window.clearTimeout(id);
      for (const end of ends) try { end(); } catch { /* it had ended by itself */ }
      frames.clear(); timers.clear(); ends.clear();
      for (const m of root.querySelectorAll('audio,video')) m.pause();
    },
  };
}

/** What every node of the markup looks like now; the function given back restores it, keeping the nodes themselves. */
function remember(root) {
  const seen = [];
  (function look(n) {
    const field = /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName);
    seen.push({ n, own: Object.keys(n), text: n.nodeType === 1 ? null : n.data, attrs: n.nodeType === 1 ? [...n.attributes].map((a) => [a.name, a.value]) : [], kids: [...n.childNodes], ...(field && n.type !== 'file' && { value: n.value, checked: n.checked }) });
    n.childNodes.forEach(look);
  })(root);
  return () => {
    for (const a of root.getAnimations?.({ subtree: true }) || []) if (a.constructor === Animation) { a.onfinish = null; a.pause(); a.effect = null; }
    for (const { n, own, text, attrs, kids } of seen) {
      for (const k of Object.keys(n)) if (!own.includes(k) && !/^(?:__|\d)/.test(k)) delete n[k]; // what the script had noted on it
      if (n.nodeType !== 1) { if (n.data !== text) n.data = text; continue; }
      if (n.nodeName === 'DIALOG' && n.open && !attrs.some(([k]) => k === 'open')) n.close();
      if (n.popover && n.isConnected && n.matches(':popover-open')) n.hidePopover();
      for (const { name } of [...n.attributes]) if (!attrs.some(([k]) => k === name)) n.removeAttribute(name);
      for (const [k, v] of attrs) if (n.getAttribute(k) !== v) n.setAttribute(k, v);
      if (n.childNodes.length !== kids.length || kids.some((k, i) => k !== n.childNodes[i])) n.replaceChildren(...kids);
    }
    for (const { n, value, checked } of seen) {
      if (value !== undefined && n.value !== value) n.value = value;
      if (checked !== undefined && n.checked !== checked) n.checked = checked;
    }
  };
}

/** Starts in a moment, before anything is painted, unless it is taken back first. StrictMode mounts, unmounts and mounts again at once: only the last one starts. */
export function soon(start) {
  let stop, off = false;
  queueMicrotask(() => { if (!off) stop = start(); });
  return () => { off = true; stop?.(); };
}
