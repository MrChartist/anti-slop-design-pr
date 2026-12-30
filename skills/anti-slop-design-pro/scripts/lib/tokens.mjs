// The same tokens in the forms other tools read: Tailwind 4, shadcn/ui, and the W3C design tokens format.
// Reads any CSS that keeps its values in :root, so it also works on a tokens file you wrote by hand.
export const FORMS = { tailwind: 'Tailwind 4: utilities named after your tokens (bg-surface, text-ink, rounded-control)', shadcn: 'shadcn/ui: its own variable names, filled from yours, light and dark', dtcg: 'tokens.json in the W3C format, for Figma plugins, Style Dictionary, Tokens Studio' };

/** Splits a stylesheet into the light values and what a dark reader gets instead. */
export function readTokens(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, ''), light = {}, dark = {};
  const block = (from) => { let i = clean.indexOf('{', from), n = 0; const a = i; for (; i < clean.length; i++) { if (clean[i] === '{') n++; else if (clean[i] === '}' && !--n) break; } return [a + 1, i]; };
  const take = (text, into) => { for (const m of text.matchAll(/--([\w-]+)\s*:\s*([^;}]+)/g)) into[m[1]] = m[2].trim(); };
  for (let i = 0; i < clean.length;) {
    const open = clean.indexOf('{', i); if (open < 0) break; const head = clean.slice(i, open).trim(), [a, b] = block(i), body = clean.slice(a, b);
    if (/^@media/.test(head)) { if (/prefers-color-scheme:\s*dark/.test(head)) take(body, dark); } else if (/\.dark\b|data-theme=["']?dark/.test(head)) take(body, dark); else if (/:root|^html\b|^@theme/.test(head)) take(body, light);
    i = b + 1;
  }
  if (!Object.keys(light).length) throw new Error('No tokens found: nothing in :root starts with --. Make a file first: antislop direct "…" --css 1 > tokens.css');
  return { light, dark };
}

const COLOUR = /^(?:#|rgb|hsl|oklch|oklab|lab|lch|color\()/i;
const kind = (k, v) => (COLOUR.test(v) ? 'color' : /^font-(?:display|body|mono)$/.test(k) ? 'font' : /^text-\d/.test(k) ? 'text' : /^radius-/.test(k) ? 'radius' : /^space-/.test(k) ? 'space' : /^ease-|^spring$/.test(k) ? 'ease' : /^t-/.test(k) ? 'time' : /weight$/.test(k) ? 'weight' : null);
const each = (set) => Object.entries(set).map(([k, v]) => [k, v, kind(k, v)]).filter(([, , t]) => t);

function tailwind({ light, dark }) {
  const names = { color: (k) => `color-${k.replace(/^color-/, 'tone-')}`, font: (k) => k, text: (k) => `text-${['small', 'body', 'large', 'title', 'display'][k.slice(5) - 1] || k.slice(5)}`, radius: (k) => k, ease: (k) => (k === 'spring' ? 'ease-spring' : k.replace('ease-out', 'ease-arrive')), weight: () => 'font-weight-display' };
  const rows = each(light).filter(([, , t]) => names[t]).map(([k, , t]) => `  --${names[t](k)}: var(--${k});`);
  return `/* After @import "tailwindcss"; and the file with your tokens. The values stay there: change them once, and dark follows. */
@theme inline {
${rows.join('\n')}
}
${each(light).filter(([, , t]) => t === 'space').map(([k]) => `@utility gap-step-${k.slice(6)} { gap: var(--${k}); }\n@utility p-step-${k.slice(6)} { padding: var(--${k}); }\n@utility mt-step-${k.slice(6)} { margin-top: var(--${k}); }`).join('\n')}
${each(light).filter(([, , t]) => t === 'time').map(([k]) => `@utility time-${k.slice(2)} { transition-duration: var(--${k}); }`).join('\n')}
/* Use: bg-ground text-ink font-body · bg-surface rounded-plate p-step-4 · text-display font-display · ease-arrive time-small${Object.keys(dark).length ? '' : '. These tokens have no dark version.'} */
`;
}

const SHAD = { background: 'ground', foreground: 'ink', card: 'surface', 'card-foreground': 'ink', popover: 'surface', 'popover-foreground': 'ink', primary: 'accent', 'primary-foreground': 'accent-ink', secondary: 'surface+7', 'secondary-foreground': 'ink', muted: 'surface+4', 'muted-foreground': 'muted', accent: 'surface+7', 'accent-foreground': 'ink', destructive: 'wrong', border: 'line', input: 'line', ring: 'accent' };
function shadcn({ light, dark }) {
  const has = (k) => light[k] !== undefined, miss = [...new Set(Object.values(SHAD))].filter((k) => !has(k.split('+')[0]));
  if (miss.includes('ground') || miss.includes('ink')) throw new Error('shadcn needs at least --ground and --ink in the tokens file.');
  // Both files say --accent, --muted and mean different things by it, so values are written out and not pointed at.
  const set = (from) => Object.entries(SHAD).map(([to, k]) => { const [q, mix] = k.split('+'), c = from[q] ?? light[q], v = c && mix ? `color-mix(in oklab, ${c}, ${from.ink ?? light.ink} ${mix}%)` : c; return v && `  --${to}: ${v};`; }).filter(Boolean).concat([1, 2, 3, 4, 5].map((n) => { const v = from[`color-${n}`] ?? light[`color-${n}`]; return v && `  --chart-${n}: ${v};`; }).filter(Boolean)).join('\n');
  const night = Object.keys(dark).length ? `\n.dark {\n${set({ ...light, ...dark })}\n}\n@media (prefers-color-scheme: dark) { :root:not(.light) {\n${set({ ...light, ...dark })}\n} }\n` : '\n/* No dark version in these tokens. */\n';
  return `/* Replaces the :root and .dark blocks in the globals.css that shadcn/ui wrote. Load it instead of your tokens file, not beside it:
   both use --accent and --muted, and mean different things. In shadcn, accent is the tint behind a hovered row; your loud colour is primary. */
:root {
${set(light)}
  --radius: ${light['radius-control'] ?? '0.5rem'};
}
${night}
/* Fonts: point --font-sans at ${light['font-body'] ?? 'your body face'} and headings at ${light['font-display'] ?? 'your display face'}. */
${miss.length ? `/* Not in your tokens, left as shadcn has it: ${miss.join(', ')} */\n` : ''}`;
}

const rem = (v) => { const m = v.match(/^(-?[\d.]+)(px|rem)$/); return m && { value: Number(m[1]), unit: m[2] }; };
function dtcg({ light, dark }) {
  const out = { $schema: 'https://www.designtokens.org/schemas/2025.10/format.json' }, put = (g, k, t, v, extra) => { (out[g] ??= { $type: t })[k] = { $value: v, ...extra }; }, left = [];
  const hex = (v) => { const h = v.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]; if (!h) return null; const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h; return { colorSpace: 'srgb', components: [0, 2, 4].map((i) => Number((parseInt(f.slice(i, i + 2), 16) / 255).toFixed(4))), hex: `#${f.toLowerCase()}` }; };
  for (const [k, v, t] of each(light)) {
    if (t === 'color') { const c = hex(v), d = dark[k] && hex(dark[k]); if (c) put('color', k, 'color', c, d && { $extensions: { 'on-purpose.dark': d } }); else left.push(k); }
    else if (t === 'font') put('font', k.slice(5), 'fontFamily', v.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')));
    else if (t === 'weight') put('weight', 'display', 'fontWeight', Number(v));
    else if (t === 'time') put('duration', k.slice(2), 'duration', { value: parseFloat(v), unit: /ms$/.test(v) ? 'ms' : 's' });
    else if (t === 'ease') { const m = v.match(/^cubic-bezier\(([^)]+)\)$/); if (m) put('ease', k.replace('ease-', ''), 'cubicBezier', m[1].split(',').map(Number)); else left.push(k); }
    else { const grow = v.match(/^clamp\(([^,]+),.+,\s*([^,)]+)\)$/), n = rem(grow ? grow[2] : v); if (n) put(t, k.replace(/^\w+-/, ''), 'dimension', n, grow && { $description: `grows from ${grow[1].trim()} on a phone; the format has no word for that` }); else left.push(k); }
  }
  if (left.length) out.$description = `Left out, because the format cannot hold them: ${left.join(', ')}`;
  return `${JSON.stringify(out, null, 2)}\n`;
}

export function tokensAs(form, css) {
  if (!FORMS[form]) throw new Error(`There is no form called "${form}". There are:\n${Object.entries(FORMS).map(([k, v]) => `  ${k.padEnd(9)} ${v}`).join('\n')}`);
  return { tailwind, shadcn, dtcg }[form](readTokens(css));
}
