// The wall: every part of the library at once, small, sorted by its colours. Under the hand it swells like a lens.
// Drawn on a canvas from one sheet of small pictures; whatever grows large fetches its own.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountWall({ canvas, label, sheet, across, size: [tw, th], items, pic, open }) {
  const front2d = canvas.getContext('2d'), rest = document.createElement('canvas'), big = new Map(); let x = front2d, still = false, stirred = []; let W = 0, H = 0, D = 1, small = null, want = null, order = 'colour', chosen = -1, raf = 0, last = 0, seen = true, idle = performance.now(), born = 0;
  const tiles = items.map((it, i) => ({ i, x: 0, y: 0, w: 0, h: 0, X: 0, Y: 0, W: 0, H: 0, a: 0, A: 1, at: 0 })), lens = { x: 0, y: 0, m: 0, M: 0, tx: 0, ty: 0 };
  const grey = (c) => Math.max(...c) - Math.min(...c), light = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11, hue = ([r, g, b]) => { const M = Math.max(r, g, b), d = M - Math.min(r, g, b) || 1; return ((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6 + .35) % 6; };
  const SORT = { colour: (a, b) => { const ca = items[a].c, cb = items[b].c, ga = grey(ca) < 22, gb = grey(cb) < 22; return ga !== gb ? ga - gb : ga ? light(ca) - light(cb) : hue(ca) - hue(cb); }, kind: (a, b) => items[a].g - items[b].g || light(items[a].c) - light(items[b].c), light: (a, b) => light(items[a].c) - light(items[b].c) };
  // Down first, then across, so that a sort reads as bands of colour from left to right. Every place is filled.
  function lay(ids, few) {
    const n = ids.length; if (!n || !W) return;
    let cols = Math.max(1, Math.round(Math.sqrt((n * W) / (1.5 * H)))); if (few) while (W / cols > Math.min(380, W * .92)) cols++; cols = Math.min(cols, n);
    const cw = few ? Math.min(W / cols, 520) : W / cols, left = (W - cw * cols) / 2; let k = 0;
    for (let c = 0; c < cols; c++) { const many = Math.floor(((c + 1) * n) / cols) - Math.floor((c * n) / cols), stack = ids.slice(k, k + many), free = few ? Math.min(cw / 1.5, H / many) : H / many, top = (H - free * many) / 2; k += many; if (!few && order === 'colour') stack.sort((a, b) => light(items[b].c) - light(items[a].c)); stack.forEach((id, r) => { const t = tiles[id]; t.X = left + (c + .5) * cw; t.Y = top + (r + .5) * free; t.W = cw; t.H = free; t.A = 1; }); }
  }
  function place() {
    still = false;
    const all = items.map((_, i) => i).sort(SORT[order]);
    if (want) { const on = new Set(want); lay(want, true); for (const t of tiles) if (!on.has(t.i)) t.A = 0; } else lay(all);
    wake();
  }
  const cut = (g, X, Y, w, h, r) => { g.beginPath(); g.roundRect(X, Y, w, h, r); };
  const large = (id) => { let p = big.get(id); if (!p) { p = new Image(); p.decoding = 'async'; pic(items[id].id).then((s) => { p.onload = wake; p.src = s; }); big.set(id, p); if (big.size > 90) big.delete(big.keys().next().value); } return p.complete && p.naturalWidth ? p : null; };
  // How far the lens pushes a tile away and how much it grows, in steps of one tile, so it is as round as the tiles are wide.
  function through(t) {
    if (lens.m < .02 || want) return [t.x, t.y, 1]; const ux = t.w * 1.02, uy = t.h * 1.02, dx = (t.x - lens.x) / ux, dy = (t.y - lens.y) / uy, d = Math.hypot(dx, dy), R = 8.5; if (d >= R) return [t.x, t.y, 1];
    const m = lens.m, q = d / R, far = (R * (m + 1) * q) / (m * q + 1), s = (m + 1) / (m * q + 1) ** 1.5, f = d ? far / d : 1; return [lens.x + dx * f * ux, lens.y + dy * f * uy, Math.max(1, s * .95)];
  }
  function draw(now) {
    raf = 0; if (!seen) return; const dt = Math.min(40, now - last || 16); last = now; let busy = false;
    // Nobody here yet: the lens wanders by itself for a while, then rests in place.
    const since = now - idle, alone = !lens.held && !want; if (alone && !calm() && since < 26000) { const s = since / 1000; lens.tx = W * (.5 + .34 * Math.sin(s * .27 + .5)); { const free = W < 700 ? H - 140 : H; lens.ty = free * (.5 + .2 * Math.sin(s * .41)); } lens.M = W < 700 ? 7 : 6.6; busy = true; }
    const near = calm() ? 1 : 1 - Math.exp(-dt / 55), slow = calm() ? 1 : 1 - Math.exp(-dt / 120);
    // It settles on the nearest part, not between two: one picture in the middle, its name right under it, no holes round it.
    let gx = lens.tx, gy = lens.ty; if (!want && lens.M) { let nearest = null, least = 1e9; for (const t of tiles) { const e = Math.hypot((t.X - gx) / t.W, (t.Y - gy) / t.H); if (e < least) { least = e; nearest = t; } } if (least < 1.5) { gx += (nearest.X - gx) * .86; gy += (nearest.Y - gy) * .86; } }
    const pull = alone && !calm() ? 1 - Math.exp(-dt / 190) : near; lens.x += (gx - lens.x) * pull; lens.y += (gy - lens.y) * pull; lens.m += (lens.M - lens.m) * slow; if (Math.abs(gx - lens.x) + Math.abs(gy - lens.y) > .2 || Math.abs(lens.M - lens.m) > .01) busy = true;
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); const front = []; let mid = null, best = 1e9, moving = !small;
    // Once every tile lies in its place the wall is one picture, and only what is under the lens is drawn again.
    if (still) { x.drawImage(rest, 0, 0, W, H); for (const t of stirred) t.r = t.lies; stirred = lens.m < .02 ? [] : tiles.filter((t) => Math.hypot((t.x - lens.x) / t.w, (t.y - lens.y) / t.h) < 8.7); for (const t of stirred) x.clearRect(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h); }
    for (const t of still ? stirred : tiles) {
      if (now < born + t.at) { busy = moving = true; continue; } const v = slow; for (const [p, q] of [['x', 'X'], ['y', 'Y'], ['w', 'W'], ['h', 'H'], ['a', 'A']]) { const g = t[q] - t[p]; t[p] += g * v; if (Math.abs(g) > (p === 'a' ? .01 : .15)) busy = moving = true; else t[p] = t[q]; }
      if (t.a < .02) continue; const [cx, cy, s] = through(t), gap = Math.min(5, t.w * .07), w = t.w * s - gap * Math.min(1.6, s), h = Math.min(t.h * s, (t.w * s) / 1.5 * 1.04) - gap * Math.min(1.6, s); t.r = [cx - w / 2, cy - h / 2, w, h];
      if (w > 64 || s > 1.35) front.push([s, t]); else tile(t);
      if (lens.m > .5) { const e = Math.hypot((cx - lens.x) / t.w, (cy - lens.y) / t.h); if (e < best) { best = e; mid = t; } }
    }
    if (!still && !moving && !want) settle();
    front.sort((a, b) => a[0] - b[0] || a[1].w - b[1].w); for (const [, t] of front) tile(t, true);
    if (want) mid = chosen >= 0 ? tiles[chosen] : null; name(mid); if (busy) wake(); else if (small && !canvas.dataset.still) canvas.dataset.still = '1';
  }
  function settle() {
    rest.width = canvas.width; rest.height = canvas.height; x = rest.getContext('2d'); x.setTransform(D, 0, 0, D, 0, 0); const m = lens.m; lens.m = 0;
    for (const t of tiles) { const now = t.r, gap = Math.min(5, t.w * .07), w = t.w - gap, h = Math.min(t.h, t.w / 1.5 * 1.04) - gap; t.r = t.lies = [t.x - w / 2, t.y - h / 2, w, h]; tile(t); t.r = now; }
    lens.m = m; x = front2d; stirred = tiles; still = true;
  }
  function tile(t, lift) {
    const [X, Y, w, h] = t.r, sx = (t.i % across) * tw, sy = Math.floor(t.i / across) * th; x.globalAlpha = t.a;
    if (!lift || w < 26) { if (small) x.drawImage(small, sx, sy, tw, th, X, Y, w, h); x.globalAlpha = 1; return; }
    const r = Math.min(22, w * .075), p = w > 108 ? large(t.i) : null; x.save();
    if (w > 90) { x.shadowColor = `rgb(8 14 30/${Math.min(.34, w / 900)})`; x.shadowBlur = w * .16 * D; x.shadowOffsetY = w * .05 * D; x.fillStyle = `rgb(${items[t.i].c.join(' ')})`; cut(x, X, Y, w, h, r); x.fill(); x.shadowColor = '#0000'; }
    cut(x, X, Y, w, h, r); x.clip(); const want = w / h, src = p || small, [ax, ay, aw, ah] = p ? [0, 0, p.naturalWidth, p.naturalHeight] : [sx, sy, tw, th]; if (src) { const k = Math.min(aw, ah * want), l = Math.min(ah, aw / want); x.drawImage(src, ax + (aw - k) / 2, ay + (ah - l) / 2, k, l, X, Y, w, h); } x.restore(); x.globalAlpha = 1;
  }
  // The name never slips under the search dock, however many lines it takes.
  const dock = document.querySelector('.dock'), floor = () => dock ? Math.min(H, H - (canvas.getBoundingClientRect().bottom - dock.getBoundingClientRect().top)) : H;
  let told = null; function name(t) { const on = t && t.r && t.a > .6; label.hidden = !on; if (!on) { told = null; return; } if (told !== t.i) { told = t.i; label.firstElementChild.textContent = items[t.i].t; label.lastElementChild.textContent = items[t.i].k; } const [X, Y, w, h] = t.r, L = label.offsetWidth; label.style.translate = `${Math.round(Math.max(8, Math.min(W - L - 8, X + w / 2 - L / 2)))}px ${Math.round(Math.min(floor() - label.offsetHeight - 8, Y + h + 8))}px`; canvas.dataset.at = items[t.i].id; }
  const wake = () => { if (!raf && seen) raf = requestAnimationFrame(draw); };
  const hit = (X, Y) => { let got = null, s = -1; for (const t of tiles) if (t.r && t.a > .5) { const [a, b, w, h] = t.r; if (X >= a && X <= a + w && Y >= b && Y <= b + h && w > s) { s = w; got = t; } } return got; };
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const hold = (e) => { const [X, Y] = at(e); lens.held = true; lens.tx = X; lens.ty = Y; lens.M = W < 700 ? 7 : 6.6; if (want) { const t = hit(X, Y); chosen = t ? t.i : -1; canvas.style.cursor = t ? 'pointer' : ''; } wake(); };
  canvas.addEventListener('pointermove', hold); canvas.addEventListener('pointerdown', (e) => { canvas.was = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse') canvas.first = !lens.held || Math.hypot(lens.tx - at(e)[0], lens.ty - at(e)[1]) > 70; hold(e); });
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { lens.M = 0; if (want) chosen = -1; label.hidden = true; wake(); } });
  // A finger first brings the lens; a second touch opens what is under it. A mouse is there already.
  canvas.addEventListener('click', (e) => { if (canvas.was && Math.hypot(e.clientX - canvas.was[0], e.clientY - canvas.was[1]) > 12) return; if (canvas.first && !want) { canvas.first = false; return; } const t = hit(...at(e)); if (t) open(items[t.i].id, t.r); });
  new ResizeObserver(() => { const r = canvas.getBoundingClientRect(); if (!r.width || (r.width === W && r.height === H)) return; const first = !W; W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); place(); if (first) { lens.x = lens.tx = W * .66; lens.y = lens.ty = H * .5; lens.M = W < 700 ? 7 : 6.6; for (const t of tiles) { t.x = t.X; t.w = t.W; t.h = t.H; t.y = calm() ? t.Y : t.Y + 46; t.a = calm() ? 1 : 0; t.at = calm() ? 0 : (t.X / W) * 420 + (t.i % 7) * 18; } born = performance.now(); } else if (small && seen) { cancelAnimationFrame(raf); draw(performance.now()); } wake(); }).observe(canvas); // a changed size wipes a canvas: fill it before anybody sees
  new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; if (seen) { last = 0; wake(); } }).observe(canvas); document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; wake(); } });
  const s = new Image(); s.onload = async () => { small = await createImageBitmap(s).catch(() => s); still = false; born = performance.now(); wake(); }; s.src = sheet;
  return { sort(o) { order = o; want = null; place(); }, show(ids) { want = ids?.length ? ids : null; chosen = want ? want[0] : -1; if (!want) lens.M = 0; place(); }, choose(i) { chosen = i; wake(); }, repaint: wake };
}
