// Type voices. Each is a decision about how a page speaks, not a mood word.
// `axes` are Google Fonts css2 axis tuples; every URL is checked by `npm run test:fonts`.
// `tier: "worn"` marks a face the generated web has used up: it is dealt only when pinned.

const V = (id, cls, display, body, voice, tags, set = {}) => ({ id, class: cls, display, body, voice, tags, set });
const f = (family, axes, fallback = 'sans-serif') => ({ family, axes, fallback });

const HANKEN = f('Hanken Grotesk', 'wght@400..700');
const PUBLIC = f('Public Sans', 'wght@400..700');
const PLEX = f('IBM Plex Sans', 'wght@400..700');
const ONEST = f('Onest', 'wght@400..700');
const LITERATA = f('Literata', 'opsz,wght@7..72,400..700', 'serif');
const NEWSREADER = f('Newsreader', 'opsz,wght@6..72,400..700', 'serif');

/** Faces whose digits have different widths even with tabular-nums, as measured in a browser. Columns of numbers will not line up. */
export const LOOSE_FIGURES = new Set(['Rokkitt', 'Bagel Fat One', 'Gloock', 'Wix Madefor Display', 'Wix Madefor Text', 'Archivo Narrow', 'Rozha One', 'Hind', 'Big Shoulders']);

/** Faces with no rupee sign, as measured in a browser: a price in them borrows ₹ from another font. */
export const NO_RUPEE = new Set(['Sofia Sans Extra Condensed', 'Sofia Sans', 'Bagel Fat One', 'Martian Mono', 'M PLUS Rounded 1c', 'Radio Canada Big', 'Gabarito', 'B612', 'Besley', 'Doto', 'Young Serif']);

export const VOICES = [
  V('wide-plate', 'grotesk-wide', f('Archivo', 'wdth,wght@62..125,400..900'), f('Archivo', 'wdth,wght@62..125,400..900'),
    'a machine plate: broad, flat, sure of its weight', ['trade', 'industrial', 'transport', 'bold', 'hardware'],
    { weight: 800, stretch: '125%', tracking: '-0.03em', leading: 0.96 }),
  V('tall-shout', 'condensed', f('Sofia Sans Extra Condensed', 'wght@400..900'), f('Sofia Sans', 'wght@400..700'),
    'a stadium board: tall, close, loud from across a road', ['sport', 'event', 'food', 'transport', 'bold', 'trade'],
    { weight: 800, tracking: '-0.01em', leading: 0.96, scale: 1.45 }),
  V('shopfront', 'condensed', f('Big Shoulders', 'opsz,wght@10..72,400..900'), PUBLIC,
    'painted on brick by someone paid by the letter', ['trade', 'local', 'industrial', 'food', 'music'],
    { weight: 800, tracking: '-0.005em', leading: 0.96, scale: 1.3 }),
  V('elastic', 'variable-width', f('Anybody', 'wdth,wght@50..150,400..900'), ONEST,
    'one word that can squeeze or sprawl: the width axis is the idea', ['motion', 'music', 'play', 'tech', 'event'],
    { weight: 800, stretch: '140%', tracking: '-0.04em', leading: 0.96, scale: 0.82 }),
  V('quiet', 'grotesk', HANKEN, HANKEN,
    'speaks low and close: large, light on its feet, and lets the picture do the talking', ['product', 'travel', 'home', 'health', 'property', 'tech'],
    { weight: 560, tracking: '-0.042em', leading: 0.98 }),
  V('plain-dealer', 'grotesk', f('Schibsted Grotesk', 'wght@400..900'), f('Schibsted Grotesk', 'wght@400..900'),
    'a newsroom sans: direct, a little blunt, no charm offensive', ['news', 'finance', 'civic', 'plain', 'tool'],
    { weight: 700, tracking: '-0.03em', leading: 1.0 }),
  V('ink-trap', 'grotesk', f('Bricolage Grotesque', 'opsz,wdth,wght@12..96,75..100,400..800'), f('Bricolage Grotesque', 'opsz,wdth,wght@12..96,75..100,400..800'),
    'uneven on purpose, notched like type cut for cheap paper', ['culture', 'food', 'community', 'craft', 'warm'],
    { weight: 700, stretch: '88%', tracking: '-0.035em', leading: 0.96 }),
  V('nordic-shop', 'grotesk', f('Familjen Grotesk', 'wght@400..700'), f('Familjen Grotesk', 'wght@400..700'),
    'neighbourly and compact; reads like a good label', ['retail', 'home', 'community', 'plain', 'warm'],
    { weight: 600, tracking: '-0.03em', leading: 1.0 }),
  V('host', 'grotesk', f('Host Grotesk', 'wght@400..800'), f('Host Grotesk', 'wght@400..800'),
    'dry software voice with slightly odd shoulders', ['tech', 'tool', 'product', 'plain'],
    { weight: 600, tracking: '-0.035em', leading: 0.98 }),
  V('signal', 'grotesk', f('Radio Canada Big', 'wght@400..700'), f('Radio Canada Big', 'wght@400..700'),
    'a broadcaster: open, legible, at ease with numbers', ['news', 'audio', 'civic', 'education', 'data'],
    { weight: 700, tracking: '-0.025em', leading: 1.02 }),
  V('compressed-plex', 'grotesk-condensed', f('IBM Plex Sans Condensed', 'wght@400;500;600;700'), PLEX,
    'an instrument panel: narrow, even, made for figures', ['finance', 'data', 'tool', 'engineering', 'science'],
    { weight: 600, tracking: '-0.015em', leading: 1.02 }),
  V('narrow-desk', 'grotesk-condensed', f('Archivo Narrow', 'wght@400..700'), f('Archivo', 'wdth,wght@62..125,400..900'),
    'a trading sheet: dense without shouting', ['finance', 'data', 'tool', 'logistics', 'news'],
    { weight: 700, tracking: '-0.015em', leading: 1.0 }),
  V('cockpit', 'technical', f('B612', 'wght@400;700'), f('B612', 'wght@400;700'),
    'drawn for aircraft displays: every figure unmistakable', ['data', 'engineering', 'transport', 'tool', 'science'],
    { weight: 700, tracking: '-0.02em', leading: 1.05, scale: 0.9 }),
  V('field-manual', 'mono', f('Martian Mono', 'wdth,wght@75..112.5,400..800', 'monospace'), PLEX,
    'a wide mono with real weight; for things that are literally code', ['code', 'tech', 'engineering'],
    { weight: 700, stretch: '75%', tracking: '-0.05em', leading: 1.05, scale: 0.74, needs: 'code' }),
  V('round-counter', 'rounded', f('M PLUS Rounded 1c', 'wght@400;700;800;900'), f('M PLUS Rounded 1c', 'wght@400;500;700'),
    'soft terminals, firm weight: friendly without baby talk', ['kids', 'food', 'health', 'play', 'warm'],
    { weight: 800, tracking: '-0.03em', leading: 1.0 }),
  V('gum', 'rounded', f('Gabarito', 'wght@400..900'), f('Figtree', 'wght@400..700'),
    'chewy, quick, slightly comic', ['kids', 'play', 'education', 'food', 'community'],
    { weight: 800, tracking: '-0.03em', leading: 0.96 }),
  V('fat-bagel', 'display-heavy', f('Bagel Fat One', '', 'sans-serif'), ONEST,
    'a sticker the size of a wall', ['food', 'kids', 'play', 'event', 'music'],
    { weight: 400, tracking: '-0.02em', leading: 0.96 }),
  V('devanagari-pair', 'grotesk-variable', f('Anek Latin', 'wdth,wght@75..125,400..800'), f('Anek Latin', 'wdth,wght@75..125,400..800'),
    'an Indian superfamily: set the second script in Anek Devanagari at the same weight', ['india', 'civic', 'community', 'plain'],
    { weight: 700, stretch: '112%', tracking: '-0.03em', leading: 0.98 }),
  V('news-ticker', 'condensed', f('Khand', 'wght@400;500;600;700'), f('Hind', 'wght@400;500;600;700'),
    'a Hindi news channel at full volume: narrow, square, urgent', ['india', 'news', 'sport', 'transport', 'logistics', 'data'],
    { weight: 700, tracking: '-0.005em', leading: 0.92, scale: 1.2 }),
  V('sign-painter', 'display-heavy', f('Yatra One', '', 'serif'), f('Mukta', 'wght@400;500;600;700'),
    'the hand that letters railway stations and lorries', ['india', 'transport', 'travel', 'food', 'trade', 'culture'],
    { weight: 400, tracking: '0', leading: 1.0 }),
  V('two-script-book', 'serif-text', f('Tiro Devanagari Hindi', '', 'serif'), f('Mukta', 'wght@400;500;600;700'),
    'a literary page set in Latin and Devanagari by the same hand', ['india', 'culture', 'education', 'craft', 'legal'],
    { weight: 400, tracking: '-0.015em', leading: 1.05 }),
  V('ladoo', 'rounded', f('Baloo 2', 'wght@400..800'), f('Mukta', 'wght@400;500;600;700'),
    'soft, full and cheerful, in ten Indian scripts', ['india', 'kids', 'food', 'play', 'education', 'community'],
    { weight: 800, tracking: '-0.02em', leading: 0.98 }),
  V('bazaar-slab', 'slab', f('Rokkitt', 'wght@400..900', 'serif'), f('Mukta', 'wght@400;500;600;700'),
    'a slab with a poster past; Mukta carries Hindi and Marathi beside it', ['india', 'trade', 'food', 'retail', 'local'],
    { weight: 800, tracking: '-0.005em', leading: 0.96, scale: 1.15 }),
  V('ledger-slab', 'slab', f('Besley', 'wght@400..900', 'serif'), PUBLIC,
    'a Clarendon: bank notes, seed packets, ship tickets', ['heritage', 'craft', 'food', 'finance', 'publishing'],
    { weight: 700, tracking: '-0.025em', leading: 1.0 }),
  V('hinge', 'slab', f('Hepta Slab', 'wght@400..900', 'serif'), HANKEN,
    'antique, square-shouldered, a bit stubborn', ['trade', 'craft', 'heritage', 'industrial'],
    { weight: 700, tracking: '-0.04em', leading: 0.98, scale: 0.9 }),
  V('book-room', 'serif-text', LITERATA, LITERATA,
    'made for long reading; trust the paragraph', ['publishing', 'education', 'read', 'law', 'health'],
    { weight: 600, tracking: '-0.02em', leading: 1.08 }),
  V('broadsheet', 'serif-text', NEWSREADER, NEWSREADER,
    'news serif with a real display cut', ['news', 'publishing', 'read', 'culture'],
    { weight: 500, tracking: '-0.03em', leading: 1.0 }),
  V('fat-face', 'serif-contrast', f('Gloock', '', 'serif'), f('Schibsted Grotesk', 'wght@400..700'),
    'heavy, black, theatrical: a serif that is not polite', ['culture', 'fashion', 'event', 'music', 'publishing'],
    { weight: 400, tracking: '-0.025em', leading: 0.96 }),
  V('playbill', 'serif-contrast', f('Rozha One', '', 'serif'), f('Hind', 'wght@400;500;600;700'),
    'extreme contrast from a Devanagari poster cut', ['india', 'culture', 'fashion', 'event', 'food'],
    { weight: 400, tracking: '-0.02em', leading: 0.98 }),
  V('young', 'serif-heavy', f('Young Serif', '', 'serif'), f('Karla', 'wght@400..700'),
    'one weight, all belly: old-style without the lace', ['food', 'home', 'craft', 'retail', 'warm'],
    { weight: 400, tracking: '-0.03em', leading: 1.0 }),
  V('stix-proof', 'serif-text', f('STIX Two Text', 'wght@400..700', 'serif'), f('STIX Two Text', 'wght@400..700', 'serif'),
    'a paper with equations in it', ['science', 'education', 'read', 'engineering'],
    { weight: 600, tracking: '-0.02em', leading: 1.05 }),
  V('hyperlegible', 'humanist', f('Atkinson Hyperlegible Next', 'wght@400..800'), f('Atkinson Hyperlegible Next', 'wght@400..800'),
    'every letter told apart; the reason is the reader', ['health', 'civic', 'education', 'tool', 'plain'],
    { weight: 700, tracking: '-0.02em', leading: 1.05 }),
  V('madefor', 'humanist', f('Wix Madefor Display', 'wght@400..800'), f('Wix Madefor Text', 'wght@400..700'),
    'warm geometry with a matching text cut', ['retail', 'health', 'product', 'home'],
    { weight: 700, tracking: '-0.035em', leading: 1.0 }),
  V('flux', 'humanist', f('Afacad Flux', 'slnt,wght@-14..14,400..900'), f('Afacad Flux', 'slnt,wght@-14..14,400..900'),
    'a slant axis that leans both ways: movement without animation', ['motion', 'sport', 'travel', 'health', 'play'],
    { weight: 800, tracking: '-0.03em', leading: 0.96, scale: 1.1 }),
  V('dot-board', 'pixel', f('Doto', 'ROND,wght@0..100,400..900'), f('Host Grotesk', 'wght@400..700'),
    'lit dots; only when the subject really has a display', ['transport', 'music', 'hardware', 'game'],
    { weight: 900, tracking: '-0.05em', leading: 0.96, needs: 'display' }),
  V('expanded-sign', 'grotesk-wide', f('Encode Sans Expanded', 'wght@400;500;600;700;800'), f('Encode Sans', 'wdth,wght@75..125,400..800'),
    'road-sign calm, wide stance', ['transport', 'property', 'engineering', 'civic', 'travel'],
    { weight: 700, tracking: '-0.045em', leading: 1.0, scale: 0.82 }),
  V('epi', 'grotesk', f('Epilogue', 'wght@400..900'), f('Epilogue', 'wght@400..900'),
    'heavy geometric with a gallery accent', ['culture', 'portfolio', 'fashion', 'property'],
    { weight: 800, tracking: '-0.045em', leading: 0.96 }),
];

/** Faces that read as "nobody chose this" (first wave) and "someone tried to look chosen" (second wave). */
export const REFLEX_FACES = ['inter', 'roboto', 'open sans', 'lato', 'poppins', 'montserrat', 'nunito', 'raleway', 'work sans', 'source sans pro', 'arial', 'helvetica', 'helvetica neue', 'segoe ui', 'system-ui', '-apple-system', 'ui-sans-serif', 'blinkmacsystemfont'];
export const WORN_FACES = ['space grotesk', 'plus jakarta sans', 'dm sans', 'outfit', 'sora', 'manrope', 'geist', 'instrument serif', 'fraunces', 'playfair display', 'cormorant garamond', 'cormorant', 'dm serif display', 'unbounded', 'syne', 'bebas neue'];

export function fontUrl(voice) {
  const seen = new Set();
  const q = [voice.display, voice.body]
    .filter((x) => !seen.has(x.family) && seen.add(x.family))
    .map((x) => `family=${x.family.replace(/ /g, '+')}${x.axes ? ':' + x.axes : ''}`);
  return `https://fonts.googleapis.com/css2?${q.join('&')}&display=swap`;
}
