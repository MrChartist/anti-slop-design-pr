// Grounds: how much of the screen colour owns, and where. Every ground returns a full token set whose
// text pairs are solved to WCAG AA, not eyeballed. Lightness and chroma are OKLCH.
import { hex, solve, contrast, hueDist, lch, parse } from './color.mjs';

const ink = (h, l = 0.2, c = 0.03) => ({ l, c, h });

/** 1 at yellow, 0 away from it. Yellow is only yellow when it is light; at the lightness that suits red or blue it is olive. */
const sun = (h) => Math.max(0, Math.cos(Math.min(1, hueDist(h, 95) / 55) * (Math.PI / 2)));
export const GROUNDS = [
  { id: 'field', name: 'Colour field', surface: 'saturated', tags: ['bold', 'event', 'food', 'trade', 'culture', 'play', 'sport'],
    say: 'One saturated colour is the page. White is what you place on it, sparingly.',
    make: (h, a) => ({ ground: { l: 0.72 + 0.15 * sun(h), c: 0.17, h }, surface: { l: 0.985, c: 0.006, h }, ink: ink(h, 0.17, 0.04), accent: { l: 0.2, c: 0.05, h }, field: { l: 0.93, c: 0.06, h: a } }) },
  { id: 'deep', name: 'Deep hue', surface: 'dark', tags: ['culture', 'music', 'travel', 'property', 'night', 'heritage'],
    say: 'A dark you can name (bottle, oxblood, ink blue), never tinted near-black.',
    make: (h, a) => ({ ground: { l: 0.31, c: 0.085, h }, surface: { l: 0.37, c: 0.09, h }, ink: { l: 0.95, c: 0.03, h }, accent: { l: 0.83, c: 0.14, h: a }, field: { l: 0.83, c: 0.14, h: a } }) },
  { id: 'white-ink', name: 'White, coloured ink', surface: 'white', tags: ['plain', 'civic', 'retail', 'health', 'tool', 'news', 'product', 'finance'],
    say: 'Pure white paper. All type is one strong hue instead of black, so even the small print has colour.',
    make: (h, a) => ({ ground: { l: 1, c: 0, h }, surface: { l: 0.965, c: 0.014, h }, ink: { l: 0.36, c: 0.15, h }, accent: { l: 0.5, c: 0.2, h }, field: { l: 0.88, c: 0.09, h: a } }) },
  { id: 'mid', name: 'Middle tone', surface: 'mid', tags: ['craft', 'home', 'food', 'fashion', 'culture', 'warm', 'publishing'],
    say: 'The lightness nobody uses: dense like coloured card stock. Black and white both work on it.',
    make: (h, a) => ({ ground: { l: 0.77 + 0.07 * sun(h), c: 0.115, h }, surface: { l: 0.85 + 0.06 * sun(h), c: 0.08, h }, ink: ink(h, 0.2, 0.04), accent: { l: 0.36, c: 0.13, h: a }, field: { l: 0.36, c: 0.13, h: a } }) },
  { id: 'two-ground', name: 'Two grounds', surface: 'split', tags: ['bold', 'product', 'retail', 'property', 'trade', 'education'],
    say: 'Two colours of equal weight share the screen; the seam between them is the composition.',
    make: (h, a) => ({ ground: { l: 0.95, c: 0.03, h }, surface: { l: 0.99, c: 0.008, h }, ink: ink(h, 0.22, 0.06), accent: { l: 0.45, c: 0.16, h: a }, field: { l: 0.45, c: 0.16, h: a } }) },
  { id: 'grey-card', name: 'Grey card', surface: 'grey', tags: ['engineering', 'science', 'data', 'tool', 'portfolio', 'fashion', 'industrial'], modes: ['operate', 'experience'],
    say: 'True neutral at the photographer’s mid-light. The objects bring all the colour.',
    make: (h, a) => ({ ground: { l: 0.885, c: 0, h }, surface: { l: 0.95, c: 0, h }, ink: { l: 0.18, c: 0, h }, accent: { l: 0.52, c: 0.2, h: a }, field: { l: 0.18, c: 0, h } }) },
  { id: 'pale', name: 'Pale tint', surface: 'tint', tags: ['health', 'home', 'kids', 'education', 'community', 'finance', 'tool'],
    say: 'Enough chroma that you would name the colour; a tint that needs squinting is the cream reflex in disguise.',
    make: (h, a) => ({ ground: { l: 0.945, c: 0.042, h }, surface: { l: 0.99, c: 0.01, h }, ink: ink(h, 0.25, 0.07), accent: { l: 0.5, c: 0.17, h: a }, field: { l: 0.86, c: 0.09, h } }) },
  { id: 'black-stage', name: 'Black stage', surface: 'black', tags: ['film', 'music', 'game', 'photo', 'event', 'hardware'],
    say: 'Actual black, because pictures or light sit on it. Text stays small and out of the way.',
    make: (h, a) => ({ ground: { l: 0, c: 0, h }, surface: { l: 0.22, c: 0.012, h }, ink: { l: 0.96, c: 0.005, h }, accent: { l: 0.96, c: 0.005, h }, field: { l: 0.6, c: 0.19, h: a } }) },
  { id: 'console', name: 'Working console', surface: 'dark', tags: ['data', 'tool', 'night', 'finance', 'engineering', 'code'], modes: ['operate'],
    say: 'Mid-dark surfaces that step up in lightness; colour is spent on state and nothing else.',
    make: (h, a) => ({ ground: { l: 0.27, c: 0.022, h }, surface: { l: 0.325, c: 0.026, h }, ink: { l: 0.95, c: 0.012, h }, accent: { l: 0.82, c: 0.12, h: a }, field: { l: 0.39, c: 0.032, h } }) },
  { id: 'daylight', name: 'Daylight desk', surface: 'white', tags: ['data', 'tool', 'finance', 'health', 'logistics', 'plain'], modes: ['operate', 'read'],
    say: 'Neutral, bright, undecorated; built for hours of use in a lit room.',
    make: (h, a) => ({ ground: { l: 0.972, c: sun(h) > 0.1 ? 0 : 0.004, h }, surface: { l: 1, c: 0, h }, ink: { l: 0.24, c: 0.02, h }, accent: { l: 0.48, c: 0.15, h: a }, field: { l: 0.93, c: 0.05 + 0.09 * sun(h), h } }) },
];

/** The three-part look every second-wave page lands on: cream paper, warm clay accent (and a serif, checked elsewhere). */
export const isCream = (c) => c && c.l > 0.9 && c.c >= 0.006 && c.c < 0.05 && c.h > 50 && c.h < 112;
export const isClay = (c) => c && c.c > 0.07 && c.h >= 25 && c.h <= 65 && c.l > 0.4 && c.l < 0.78;
export const isAiViolet = (c) => c && c.c > 0.09 && c.h >= 268 && c.h <= 318;

/** Dark yellow is not yellow, it is olive or mud. A dark accent in that band moves to the nearest hue that stays itself. */
export const unmud = (c) => (c.l > 0.28 && c.l < 0.62 && c.c > 0.05 && c.h > 52 && c.h < 128 ? { ...c, h: c.h < 88 ? 30 : 148 } : c);

/** Build the token set and solve every text pair. Throws if any pair cannot reach its floor. */
export function palette(ground, hue, accentHue) {
  const raw = ground.make(hue, accentHue);
  raw.accent = unmud(raw.accent); raw.field = unmud(raw.field);
  const g = hex(raw.ground);
  const s = hex(raw.surface);
  const worst = (col, target) => {
    // Text must clear the target on both ground and surface: solve on one, re-solve on the other.
    const dir = col.l > 0.6 ? 1 : -1;
    let out = solve(col, g, target) ?? solve(col, g, target, -dir) ?? { ...col, l: dir > 0 ? 1 : 0, c: 0 };
    if (contrast(hex(out), s) < target) out = solve(out, s, target, dir) ?? out;
    if (contrast(hex(out), g) < target || contrast(hex(out), s) < target) {
      out = solve({ ...col, l: dir > 0 ? 1 : 0, c: 0 }, g, target) ?? out;
    }
    return out;
  };
  const on = (bgHex, h) => {
    const light = { l: 0.99, c: 0.01, h };
    const dark = { l: 0.16, c: 0.03, h };
    return contrast(hex(light), bgHex) >= contrast(hex(dark), bgHex) ? light : dark;
  };
  let inkC = worst(raw.ink, 7);
  const dark = contrast('#ffffff', g) > contrast('#000000', g);
  // Small grey words also stand on what is raised or pressed in (finish.mjs): on a dark page that is lighter than the surface, on a light page a little darker.
  const sc = lch(s), deepest = hex(dark ? { ...sc, l: sc.l + 0.07 } : { ...sc, l: sc.l + (inkC.l - sc.l) * 0.08 });
  let muted = worst({ ...raw.ink, l: raw.ink.l + (dark ? -0.2 : 0.2), c: raw.ink.c * 0.8 }, 4.6);
  if (contrast(hex(muted), deepest) < 4.6) muted = solve(muted, deepest, 4.6, dark ? 1 : -1) ?? muted;
  if (dark && contrast(hex(inkC), hex(muted)) < 1.6) inkC = { ...inkC, l: Math.max(inkC.l, 0.985), c: Math.min(inkC.c, 0.012) }; // the grey went up, so the main words do too
  let accent = raw.accent;
  // An accent carries fills, focus rings and links, so it needs 3:1 on both surfaces.
  if (Math.min(contrast(hex(accent), g), contrast(hex(accent), s)) < 3) accent = worst(accent, 3.05);
  const accentHex = hex(accent);
  let accentInk = on(accentHex, hue);
  if (contrast(hex(accentInk), accentHex) < 4.6) {
    accent = solve(accent, hex(accentInk), 4.6) ?? accent;
    accentInk = on(hex(accent), hue);
  }
  const field = hex(raw.field);
  const fieldInk = solve(on(field, hue), field, 4.6) ?? on(field, hue);
  const line = solve({ ...raw.ink, c: raw.ink.c * 0.5, l: raw.ground.l + (dark ? 0.14 : -0.14) }, g, 1.25) ?? muted;
  const tokens = {
    ground: g, surface: s, ink: hex(inkC), muted: hex(muted), line: hex(line),
    accent: hex(accent), 'accent-ink': hex(accentInk), field, 'field-ink': hex(fieldInk),
  };
  const pairs = {
    'ink/ground': contrast(tokens.ink, tokens.ground), 'ink/surface': contrast(tokens.ink, tokens.surface),
    'muted/ground': contrast(tokens.muted, tokens.ground), 'muted/surface': contrast(tokens.muted, tokens.surface),
    'accent-ink/accent': contrast(tokens['accent-ink'], tokens.accent), 'accent/ground': contrast(tokens.accent, tokens.ground),
    'field-ink/field': contrast(tokens['field-ink'], tokens.field),
  };
  const floor = { 'accent/ground': 3 };
  const failing = Object.entries(pairs).filter(([k, v]) => v < (floor[k] ?? 4.5));
  if (failing.length) throw new Error(`palette ${ground.id} h${hue}/${accentHue} fails: ${failing.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ')}`);
  return { tokens, pairs: Object.fromEntries(Object.entries(pairs).map(([k, v]) => [k, +v.toFixed(2)])) };
}

export { hueDist, parse };
