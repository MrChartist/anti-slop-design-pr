// The finish: what surfaces are made of. Everything here is worked out from the look being worn, so glass on a warm page is warm.
// Glass is for what floats over something worth seeing; frost for what floats over the page; soft for what hands press; plate for what holds.
const sh = (n) => `color-mix(in srgb,color-mix(in oklab,var(--ink) 60%,#000) ${n}%,transparent)`, w = (n) => `rgb(255 255 255/${n / 100})`, k = (n) => `rgb(0 0 0/${n / 100})`;
// On a dark page light still comes from above: what is raised is lighter than the page, a well is darker, and shadows are black.
const DARK = () => { const hi = 'oklch(from var(--surface) calc(l + .15) calc(c*.8) h)', mid = 'oklch(from var(--surface) calc(l + .085) c h)', rim = w(26); return {
  frost: `color-mix(in oklab,${mid} 80%,transparent)`, 'frost-edge': `inset 0 0 0 .5px ${w(16)},inset 0 1px 0 ${w(16)},0 2px 4px -1px ${k(24)},0 18px 44px -14px ${k(64)}`,
  soft: `linear-gradient(168deg,${hi},${mid} 78%)`,
  'soft-edge': `inset 0 1px 1px ${rim},inset 0 -1px 1px ${k(22)},0 0 0 .5px ${k(40)},0 1px 1px ${k(26)},0 4px 6px -1px ${k(24)},0 14px 22px -10px ${k(56)}`,
  'soft-over': `inset 0 1px 1px ${w(32)},inset 0 -1px 1px ${k(18)},0 0 0 .5px ${k(44)},0 1px 1px ${k(26)},0 6px 10px -2px ${k(30)},0 22px 30px -12px ${k(64)}`,
  'soft-down': `inset 0 2px 4px ${k(46)},inset 0 6px 12px -4px ${k(34)},0 1px 0 ${w(12)}`,
  well: 'color-mix(in oklab,var(--surface),#000 26%)', 'well-edge': `inset 0 1px 2px ${k(44)},inset 0 5px 12px -4px ${k(34)},0 1px 0 ${w(11)}`,
  'plate-edge': `inset 0 .5px 0 ${w(14)},0 0 0 .5px ${k(34)},0 1px 2px ${k(20)},0 24px 48px -28px ${k(70)}`,
}; };
const hi = 'oklch(from var(--surface) min(1,calc(l + .05)) calc(c*.7) h)', low = 'color-mix(in oklab,var(--surface),var(--ink) 3%)';
export const FINISH = {
  // over a picture; the words are always white, because the pane darkens what is behind it
  glass: `linear-gradient(${w(16)},${w(4)} 45%,${w(10)}),${k(30)}`, 'glass-ink': '#fff', 'glass-blur': 'blur(14px) saturate(1.7) brightness(.72)',
  'glass-edge': `inset 0 0 0 .5px ${w(34)},inset 1px 1.5px .5px -.5px ${w(85)},inset -1px -1.5px .5px -.5px ${w(60)},inset 0 -8px 14px -10px ${w(50)},0 1px 2px ${k(16)},0 14px 34px -10px ${k(42)}`,
  // over the page: bars, menus, sheets
  frost: `color-mix(in oklab,${hi} 78%,transparent)`, 'frost-blur': 'blur(24px) saturate(1.8)',
  'frost-edge': `inset 0 0 0 .5px ${sh(13)},inset 0 1px 0 ${hi},0 2px 4px -1px ${sh(8)},0 18px 44px -14px ${sh(30)}`,
  // under the hand
  soft: `linear-gradient(168deg,${hi},${low} 78%)`,
  'soft-edge': `inset 0 1px 1px ${hi},inset 0 -1px 1px ${sh(5)},0 0 0 .5px ${sh(15)},0 1px 1px ${sh(12)},0 4px 6px -1px ${sh(9)},0 14px 22px -10px ${sh(24)}`,
  'soft-over': `inset 0 1px 1px ${hi},inset 0 -1px 1px ${sh(4)},0 0 0 .5px ${sh(17)},0 1px 1px ${sh(12)},0 6px 10px -2px ${sh(11)},0 22px 30px -12px ${sh(30)}`,
  'soft-down': `inset 0 2px 4px ${sh(20)},inset 0 6px 12px -4px ${sh(14)},0 1px 0 ${hi}`,
  well: 'color-mix(in oklab,var(--surface),var(--ink) 8%)', 'well-edge': `inset 0 1px 2px ${sh(20)},inset 0 5px 12px -4px ${sh(13)},0 1px 0 ${hi}`,
  // what holds things: a card, a panel
  plate: 'var(--surface)', 'plate-edge': `0 0 0 .5px ${sh(11)},0 1px 2px ${sh(5)},0 24px 48px -28px ${sh(26)}`,
  // the one thing that shines, and the same in the accent
  shine: 'radial-gradient(90% 90% at 50% -30%,color-mix(in oklab,var(--ink),var(--ground) 42%),transparent 70%),var(--ink)', 'shine-ink': 'var(--ground)',
  'shine-edge': `inset 0 1px .5px color-mix(in srgb,var(--ground) 46%,transparent),inset 0 -2px 4px ${k(36)},0 1px 2px ${sh(34)},0 14px 24px -12px ${sh(60)}`,
  hot: `linear-gradient(${w(20)},transparent 46%,${k(7)}),var(--accent)`, 'hot-ink': 'var(--accent-ink)',
  'hot-edge': `inset 0 1px .5px ${w(42)},inset 0 -1.5px 2px ${k(16)},0 1px 2px color-mix(in srgb,var(--accent) 36%,transparent),0 14px 24px -12px color-mix(in oklab,var(--accent) 70%,#000)`,
  'dim-down': `inset 0 3px 7px ${k(46)},inset 0 0 0 .5px ${k(20)}`,
};
/** Corners that nest: large holds middle holds small. A smooth corner needs a larger number for the same look, so browsers that draw it get one. */
export const corners = (shape) => {
  const n = shape.id === 'smooth' ? [40, 26, 16] : [Math.min(40, parseFloat(shape.r2) * 1.3), Math.min(26, parseFloat(shape.r2)), Math.min(16, parseFloat(shape.r2) * .6)], put = (f) => n.map((v, i) => `--r-${['l', 'm', 's'][i]}: ${+(v * f).toFixed(1)}px;`).join(' ');
  return { plain: `  ${put(1)} --corner: round;`, smooth: shape.id === 'smooth' ? `@supports (corner-shape: squircle) { :root { ${put(1.7)} --corner: squircle; } }\n` : '' };
};
export const finishCss = (dark) => Object.entries(dark ? { ...FINISH, ...DARK() } : FINISH).map(([n, v]) => `  --${n}: ${v};`).join('\n');
