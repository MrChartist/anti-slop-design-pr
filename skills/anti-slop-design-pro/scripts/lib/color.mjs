// Colour maths with no dependencies: parse CSS colours, convert to OKLCH, measure WCAG contrast, solve for it.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function oklchToRgbRaw({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** OKLCH to sRGB 0..1, reducing chroma until the colour fits the gamut. */
export function oklchToRgb({ l, c, h }) {
  let raw = oklchToRgbRaw({ l, c, h });
  if (!inGamut(raw)) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToRgbRaw({ l, c: mid, h }))) lo = mid;
      else hi = mid;
    }
    raw = oklchToRgbRaw({ l, c: lo, h });
  }
  return raw.map((v) => toGam(clamp(v)));
}

export function rgbToOklch([r, g, b]) {
  const [R, G, B] = [toLin(r), toLin(g), toLin(b)];
  const L = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const M = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const S = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const l = 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S;
  const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const bb = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  const c = Math.hypot(a, bb);
  let h = (Math.atan2(bb, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l, c, h: c < 0.002 ? 0 : h };
}

export const toHex = (rgb) =>
  '#' + rgb.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');

export const hex = (lch) => toHex(oklchToRgb(lch));

export function luminance([r, g, b]) {
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function contrast(a, b) {
  const x = luminance(typeof a === 'string' ? parse(a).rgb : a);
  const y = luminance(typeof b === 'string' ? parse(b).rgb : b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const NAMED = {
  black: '#000000', white: '#ffffff', red: '#ff0000', blue: '#0000ff', green: '#008000', purple: '#800080',
  violet: '#ee82ee', indigo: '#4b0082', gray: '#808080', grey: '#808080', orange: '#ffa500', yellow: '#ffff00',
  beige: '#f5f5dc', ivory: '#fffff0', cream: '#fffdd0', linen: '#faf0e6', navy: '#000080', teal: '#008080',
  hotpink: '#ff69b4', cyan: '#00ffff', magenta: '#ff00ff', lime: '#00ff00', silver: '#c0c0c0',
};

const num = (s, scale = 1) => (s.endsWith('%') ? (parseFloat(s) / 100) * scale : parseFloat(s));

/** Parse one CSS colour. Returns { rgb:[0..1], a } or null. */
export function parse(input) {
  if (!input) return null;
  const s = String(input).trim().toLowerCase();
  if (NAMED[s]) return parse(NAMED[s]);
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let x = m[1];
    if (x.length === 3 || x.length === 4) x = [...x].map((c) => c + c).join('');
    if (x.length !== 6 && x.length !== 8) return null;
    return {
      rgb: [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255),
      a: x.length === 8 ? parseInt(x.slice(6), 16) / 255 : 1,
    };
  }
  m = /^(rgba?|hsla?|oklch|oklab)\(([^)]+)\)$/.exec(s);
  if (!m) return null;
  const parts = m[2].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
  if (parts.length < 3 || parts.slice(0, 3).some((p) => p !== 'none' && Number.isNaN(parseFloat(p)))) return null;
  const p = parts.map((x) => (x === 'none' ? '0' : x));
  const a = p[3] === undefined ? 1 : num(p[3]);
  if (m[1].startsWith('rgb')) return { rgb: p.slice(0, 3).map((v) => clamp(num(v, 255) / 255)), a };
  if (m[1].startsWith('hsl')) {
    const h = ((parseFloat(p[0]) % 360) + 360) % 360;
    const sat = parseFloat(p[1]) / 100;
    const l = parseFloat(p[2]) / 100;
    const f = (n) => {
      const k = (n + h / 30) % 12;
      return l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return { rgb: [f(0), f(8), f(4)], a };
  }
  if (m[1] === 'oklch') return { rgb: oklchToRgb({ l: num(p[0]), c: num(p[1], 0.4), h: parseFloat(p[2]) }), a };
  const A = num(p[1], 0.4);
  const B = num(p[2], 0.4);
  return {
    rgb: oklchToRgb({ l: num(p[0]), c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }),
    a,
  };
}

export const lch = (css) => {
  const p = parse(css);
  return p && rgbToOklch(p.rgb);
};

export const hueDist = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

/**
 * Walk lightness away from the background until the colour clears `target`:1, keeping hue and as much chroma as fits.
 * Prefers the lightness closest to the one asked for. Returns null when neither direction can reach the target.
 */
export function solve(color, bgHex, target, dir) {
  const bg = parse(bgHex).rgb;
  const ok = (l) => {
    const rgb = oklchToRgb({ ...color, l });
    return contrast(rgb.map((v) => Math.round(v * 255) / 255), bg) >= target;
  };
  if (ok(color.l) && !dir) return { ...color };
  let best = null;
  for (const sign of dir ? [dir] : [-1, 1]) {
    for (let step = 0; step <= 200; step++) {
      const l = color.l + sign * step * 0.005;
      if (l < 0 || l > 1) break;
      if (ok(l)) {
        if (best === null || Math.abs(l - color.l) < Math.abs(best - color.l)) best = l;
        break;
      }
    }
  }
  return best === null ? null : { ...color, l: best };
}

/** Hue families as people name them, in OKLCH degrees. */
export function hueName(h) {
  const t = [
    [12, 'pink-red'], [35, 'red'], [55, 'clay / orange'], [80, 'amber'], [108, 'yellow'], [132, 'lime'],
    [158, 'green'], [185, 'jade'], [212, 'teal / cyan'], [245, 'sky blue'], [272, 'blue'], [292, 'indigo'],
    [318, 'violet / purple'], [345, 'magenta'], [361, 'pink-red'],
  ];
  return t.find(([max]) => h < max)[1];
}
