// The room: two rows of parts all round whoever stands in it. It turns slowly, is turned by hand, and a part comes nearer when it is meant.
import { $, $$, calm, stage } from './core.mjs';

export function room() {
  const box = $('#room3'), top = box.closest('section'), hold = $('#hold'), rings = $$('.ring', box).map((u, r) => ({ u, sign: r ? -1 : 1, off: r ? 0 : 11.25, li: $$('li', u).map((e) => ({ e, a: $('a', e), i: $('img', e), on: true })) })), n = rings[0].li.length, step = 360 / n;
  let at = calm() ? 0 : -26, v = 0, lean = 0, leans = 0, still = calm(), over = false, held = null, moved = 0, seen = true, raf = 0, last = 0, edge = 60;
  const DRIFT = 1.7, wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(turn); }, side = (a) => ((a % 360) + 540) % 360 - 180;
  const near = (x) => { if (x.i.dataset.src) { x.i.src = x.i.dataset.src; delete x.i.dataset.src; } };
  function put() {
    for (const { u, sign, off, li } of rings) { const a = at * sign + off + lean; u.style.setProperty('--a', `${a.toFixed(3)}deg`); li.forEach((x, i) => { const s = Math.abs(side(i * step + a)), on = s < edge; if (on !== x.on) { x.on = on; x.e.style.visibility = on ? '' : 'hidden'; } if (s < edge + step * 1.6) near(x); }); }
  }
  function turn(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const want = still || over || held ? 0 : DRIFT;
    if (!held) { v += (want - v) * (1 - Math.exp(-dt * (Math.abs(v) > 6 ? 2.4 : 3.2))); at += v * dt; } lean += (leans - lean) * (1 - Math.exp(-dt * 4)); put();
    if (held || Math.abs(v) > .02 || want || Math.abs(leans - lean) > .01) wake();
  }
  // How far round one can see: further on a wide window than on a phone.
  new ResizeObserver(() => { edge = (Math.atan(box.offsetWidth / 2 / parseFloat(getComputedStyle(box).perspective)) * 180) / Math.PI + step * .75; put(); }).observe(box);
  if (!calm()) { v = 46; } last = performance.now(); wake();
  new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; last = performance.now(); wake(); }).observe(box); document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  // By hand: across turns the room, up and down is left to the page.
  const deg = () => 57.3 / parseFloat(getComputedStyle(box).perspective); let k = .07, x = 0, t = 0;
  box.addEventListener('pointerdown', (e) => { if (e.button) return; held = { x: e.clientX, id: e.pointerId, sign: e.clientY < box.getBoundingClientRect().top + box.offsetHeight / 2 ? 1 : -1 }; x = e.clientX; t = performance.now(); k = deg(); moved = 0; v = 0; wake(); });
  addEventListener('pointermove', (e) => { if (held?.id === e.pointerId) { const d = (e.clientX - x) * k * held.sign, now = performance.now(); moved = Math.max(moved, Math.abs(e.clientX - held.x)); at += d; v = v * .6 + (d / Math.max(8, now - t)) * 1000 * .4; x = e.clientX; t = now; if (moved > 6) top.classList.add('turning'); } else if (e.pointerType === 'mouse' && seen && !calm()) { leans = (.5 - e.clientX / innerWidth) * 5; wake(); } }, { passive: true });
  const let_ = (e) => { if (held?.id !== e.pointerId) return; held = null; top.classList.remove('turning'); if (performance.now() - t > 90 || calm()) v = 0; v = Math.max(-140, Math.min(140, v)); wake(); }; addEventListener('pointerup', let_); addEventListener('pointercancel', let_);
  box.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (moved > 6) return; stage.among(); stage.go(a.dataset.part, a); });
  const mind = (y) => { over = y; wake(); }; box.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') mind(Boolean(e.target.closest('a'))); }); box.addEventListener('pointerleave', () => mind(false));
  box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) mind(true); }); box.addEventListener('focusout', () => mind(false));
  const say = () => { hold.ariaPressed = String(still); }; say(); hold.onclick = () => { still = !still; say(); wake(); };
}
