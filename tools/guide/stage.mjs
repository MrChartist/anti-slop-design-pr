// A part, live and alone, in a page of its own, so that phone width is a real phone width. In the window that opens (the stage) or in the page itself (a room).
const $ = (s, r = document) => r.querySelector(s);
let wearing = () => ({ css: '', font: '' }), root = '';
export const live = () => wearing();

// The parts name their pictures from the folder of the site; a page further down has to go up first.
// Filled: a part that spans the page lays its own corners down and grows to the height of the room, as it would in a taller window.
// A picture with something under it takes only the height that is left over, so what is under it stays in the room. A grid shares that out by itself. What comes late may need the room: look once more.
const FILL = `<script>{const loose=(e)=>{const c=getComputedStyle(e);return c.display!=='contents'&&/^(absolute|fixed)$/.test(c.position)},wide=(e)=>e.offsetWidth>=innerWidth*.97&&e.offsetHeight>90&&!loose(e),there=(e)=>!/^(SCRIPT|STYLE)$/.test(e.tagName)&&!loose(e)&&(e.offsetHeight||getComputedStyle(e).display==='contents'),go=(tall)=>{const all=[];let e=document.body;for(let n=0;n<6;n++){const k=[...e.children].filter(wide);if(k.length!==1){for(const x of k)if(!n)x.style.setProperty('border-radius','0','important');break}const more=n&&[...e.children].filter(there).length>1;if(more&&/grid|flex/.test(getComputedStyle(e).display))break;e=k[0];all.push([e,more?e.offsetHeight+innerHeight-all[0][0].offsetHeight+'px':'100vh']);if(more)break}for(const[e,h]of all)for(const[p,v]of[['border-radius','0'],['box-shadow','none'],['margin-block','0'],['min-height',h],['max-height','none'],['max-width','100vw']])if((h==='100vh'||p==='min-height')&&!(tall&&/height/.test(p))&&!(p==='max-height'&&getComputedStyle(e).aspectRatio!=='auto'))e.style.setProperty(p,v,'important');setTimeout(()=>{if(document.body.scrollHeight>innerHeight+2)for(const[e]of all.slice(1))e.style.removeProperty('min-height')},500)};if(document.body.className!=='bare')go(document.body.scrollHeight>innerHeight+2)}<\/script>`;
const page = (html, fill) => { const { css, font } = wearing(); return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${font}" id="font"><style id="wear">${css}</style><style>*{box-sizing:border-box}html{scrollbar-width:none}body{margin:0;min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr);align-content:safe center;background:var(--ground);color:var(--ink);font:var(--text-2)/1.5 var(--font-body)}body.bare{padding:clamp(16px,4vw,56px)}</style></head><body>${root ? html.replace(/(["'(])(skills\/|pictures\/)/g, `$1${root}$2`) : html}<script>addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented)return;e.preventDefault();const h=a.getAttribute('href');if(h[0]==='#'&&h[1])document.getElementById(h.slice(1))?.scrollIntoView({behavior:'smooth'})});addEventListener('submit',e=>e.preventDefault());addEventListener('keydown',e=>{if(!e.defaultPrevented&&e.key==='Escape')parent.postMessage('close','*')});if(![...document.body.querySelectorAll('*')].some(e=>e.offsetWidth>=innerWidth*.97&&e.offsetHeight>110&&(e.matches('img,canvas,video,svg')||getComputedStyle(e).backgroundImage!=='none'||!/^(rgba\\(0, 0, 0, 0\\)|transparent)$/.test(getComputedStyle(e).backgroundColor)))||[...document.body.querySelectorAll('h1,h2,h3,p')].some(e=>{const q=e.getBoundingClientRect();return q.width>9&&q.height>9&&q.left>-1&&q.left<9&&e.textContent.trim()&&parseFloat(getComputedStyle(e).paddingLeft)<9&&/^(start|left)$/.test(getComputedStyle(e).textAlign)}))document.body.className='bare'<\/script>${fill ? FILL : ''}</body></html>`; };
const dressed = (frame) => { const d = frame?.contentDocument, { css, font } = wearing(); if (!d?.getElementById('wear')) return; d.getElementById('wear').textContent = css; d.getElementById('font').href = font; frame.contentWindow.dispatchEvent(new Event('resize')); };

const have = {}, carried = {}, waiting = {};
window.guideParts = (id, parts, carry) => { have[id] = { ...have[id], ...parts }; Object.assign(carried, carry); waiting[id]?.(); };
const fetched = new Map(), fetchFile = (key, src) => { if (!fetched.has(src)) fetched.set(src, new Promise((ok, no) => { waiting[key] = ok; const s = document.createElement('script'); s.src = src; s.onerror = () => { fetched.delete(src); no(); }; document.head.append(s); })); return fetched.get(src); };
const whole = (key, id) => have[key][id].replace(/carried:[\w-]+\.webp/g, (m) => carried[m]);
const put = (hold, title, html, done, fill) => { const f = document.createElement('iframe'); f.title = title; f.srcdoc = page(html, fill); f.onload = () => { f.dataset.on = '1'; setTimeout(done, 120); }; hold.append(f); return f; };

// A room: one part running in the page. The picture stands there first, the next part comes in over the last.
export function mountRoom(hold) {
  let turn = 0, now = null;
  return {
    async show({ id, title, file, picture }) {
      const mine = ++turn; if (picture && !now) hold.style.backgroundImage = `url("${picture}")`; hold.setAttribute('aria-busy', 'true'); const key = `show-${id}`;
      try { await fetchFile(key, file); } catch { hold.removeAttribute('aria-busy'); return; } if (mine !== turn) return;
      const old = now, f = put(hold, title, whole(key, id), () => { if (mine !== turn) { f.remove(); return; } f.classList.add('in'); hold.removeAttribute('aria-busy'); setTimeout(() => old?.remove(), 420); }, true); now = f;
    },
    wear() { dressed(now); },
  };
}

export function mountStage({ items, look, chapterFile, pictures, say, root: up = '' }) {
  wearing = look; root = up;
  const box = $('#stage'), hold = $('#s-hold'), by = new Map(items.map((it, i) => [it.id, i])); let now = -1, frame = null, ring = items.map((_, i) => i), narrow = false, back = null;
  async function show(id, from) {
    const i = by.get(id); if (i === undefined) return false; const it = items[i], fresh = !box.open; now = i;
    const dress = () => { $('#s-name').textContent = it.t; $('#s-kind').textContent = it.k; $('#s-for').textContent = `For ${it.u}.`; $('#s-not').textContent = `${it.n.replace(/^./, (c) => c.toUpperCase())}.`; $('#s-moves').textContent = `${it.m.replace(/^./, (c) => c.toUpperCase())}.`; $('#s-cmd').textContent = `on-purpose component ${id}`; $('#s-take').dataset.take = `npx github:MrChartist/anti-slop-design-pr#kit component ${id}`; $('#s-count').textContent = `${ring.indexOf(i) + 1} of ${ring.length}`; frame?.remove(); frame = null; hold.style.backgroundImage = 'none'; hold.classList.add('wait'); if (fresh) { back = document.activeElement; box.showModal(); } };
    if (fresh && from && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { from.style.viewTransitionName = 'part'; const t = document.startViewTransition(() => { from.style.viewTransitionName = ''; dress(); hold.style.viewTransitionName = 'part'; }); for (const q of [t.ready, t.finished]) q.catch(() => {}); t.finished.catch(() => {}).finally(() => { hold.style.viewTransitionName = ''; }); } else dress();
    pictures(id).then((s) => { if (now === i && !frame?.dataset.on) hold.style.backgroundImage = `url("${s}")`; });
    try { await fetchFile(it.f, chapterFile(it.f)); } catch { say('This part could not be loaded'); return true; } if (now !== i || !box.open) return true;
    const f = put(hold, it.t, whole(it.f, id), () => { if (frame === f) hold.classList.remove('wait'); }, true); frame = f; return true;
  }
  const go = (id, from, push = true) => { if (push && location.hash !== `#part-${id}`) history[box.open ? 'replaceState' : 'pushState']({ part: 1 }, '', `#part-${id}`); return show(id, from); };
  const step = (n) => { const k = ring.indexOf(now), i = ring[(k + n + ring.length) % ring.length]; go(items[i].id); };
  const shut = () => { if (!box.open) return; box.close(); };
  box.addEventListener('close', () => { frame?.remove(); frame = null; now = -1; if (location.hash.startsWith('#part-')) history.replaceState(null, '', location.pathname + location.search); back?.focus?.({ preventScroll: true }); });
  addEventListener('message', (e) => { if (e.data === 'close' && frame && e.source === frame.contentWindow) shut(); });
  $('#s-shut').onclick = shut; $('#s-prev').onclick = () => step(-1); $('#s-next').onclick = () => step(1);
  box.addEventListener('keydown', (e) => { if (e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  for (const b of box.querySelectorAll('[data-wide]')) b.onclick = () => { narrow = b.dataset.wide === 'phone'; hold.classList.toggle('phone', narrow); for (const x of box.querySelectorAll('[data-wide]')) x.ariaPressed = String(x === b); };
  return { go, shut, among(ids) { ring = ids?.length ? ids : items.map((_, i) => i); }, wear() { dressed(frame); }, has: (id) => by.has(id) };
}
