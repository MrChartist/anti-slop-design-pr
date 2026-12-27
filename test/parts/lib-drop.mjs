// Files made on the spot, and a drag that holds still.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export const D = join(mkdtempSync(join(tmpdir(), 'drop-')), '/');
for (const [n, size] of [['wheel.jpg', 2.4e6], ['clip.mov', 9e5], ['big.jpg', 14e6], ['chain-close-up.png', 1.1e6]]) writeFileSync(D + n, Buffer.alloc(size));
export const drag = (p, type, list) => p.evaluate(({ type, list }) => { const f = () => { const d = new DataTransfer(); for (const [n, t] of list) d.items.add(new File(['x'.repeat(900000)], n, { type: t })); document.body.dispatchEvent(new DragEvent(type === 'hold' ? 'dragover' : type, { bubbles: true, cancelable: true, dataTransfer: d })); }; clearInterval(window.H); f(); if (type === 'hold') window.H = setInterval(f, 60); }, { type, list });
export const lift = (p) => p.evaluate(() => clearInterval(window.H));
