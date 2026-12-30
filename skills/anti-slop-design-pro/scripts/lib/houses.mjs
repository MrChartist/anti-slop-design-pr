// Houses: the design languages people ask for by name. Values come from each company's own published packages or pages
// (see `from`), and `ours` marks what the company does not publish and this kit had to decide. Colours are light then dark.
// A house gives the grammar: colour, type, corners, spacing, motion. The idea and the composition still come from the subject.
import { fromDesign } from './designmd.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { hex, solve, contrast, lch, hueName } from './color.mjs';

/** A real spring as a CSS linear() curve and the time it needs. Stiffness k, damping ratio z, mass 1. */
export function spring(k, z, n = 22) {
  const w = Math.sqrt(k), end = (z < 1 ? 5.4 / z : 7.2) / w, wd = Math.sqrt(Math.max(0, 1 - z * z));
  const at = (s) => { const t = w * s; return z < 1 ? 1 - Math.exp(-z * t) * (Math.cos(wd * t) + (z / wd) * Math.sin(wd * t)) : 1 - Math.exp(-t) * (1 + t); };
  const pts = Array.from({ length: n + 1 }, (_, i) => (i === n ? 1 : +at((end * i) / n).toFixed(3)));
  return { curve: `linear(${pts.join(', ')})`, ms: Math.round((end * 1000) / 10) * 10 };
}

const T = (ground, surface, ink, muted, line, accent, accentInk, field, fieldInk) => ({ ground, surface, ink, muted, line, accent, 'accent-ink': accentInk, field, 'field-ink': fieldInk });
const F = (family, fallback, css) => ({ family, fallback, css });
const APPLE = F('-apple-system', 'BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", Roboto, sans-serif');

export const HOUSES = [
  { id: 'apple', name: 'Apple, the website', aka: 'apple(?:\\.com)?', modes: ['persuade', 'experience'],
    says: 'One object, very large, on nothing. Few words, plain claims, numbers with footnotes.',
    light: T('#ffffff', '#f5f5f7', '#1d1d1f', '#6b6b70', '#d2d2d7', '#0071e3', '#ffffff', '#000000', '#f5f5f7'), dark: T('#000000', '#1d1d1f', '#f5f5f7', '#a1a1a6', '#424245', '#2997ff', '#000000', '#2c2c2e', '#f5f5f7'),
    display: APPLE, body: APPLE, set: { weight: 600, tracking: '-0.015em', leading: 1.05 }, text: ['0.875rem', '1.0625rem', 'clamp(1.3rem, 1.6vw, 1.75rem)', 'clamp(2rem, 3.6vw, 3.5rem)', 'clamp(2.75rem, 6.4vw, 6rem)'],
    shape: { id: 'capsule and plate', r1: '980px', r2: '28px', border: '0', base: 4 }, motion: { press: 100, small: 240, panel: 320, out: 'cubic-bezier(0, 0, 0.5, 1)', move: 'cubic-bezier(0.4, 0, 0.6, 1)', spring: [260, 1] },
    colours: [['#0071e3', '#2997ff'], ['#ff383c', '#ff4245'], ['#ff8d28', '#ff9230'], ['#34c759', '#30d158']], colourUse: 'The product brings the colour. Each finish or model may own one screen, edge to edge.',
    known: 'Size. Silence around the object. A sentence of four words, then a paragraph that proves it.',
    lazy: 'Pale grey bands, a centred giant headline over a grey subtitle, a blue pill beside a text link, gradient text, a grid of rounded tiles. It has the packaging and nothing in the box.',
    better: ['Give one object the whole screen and let scrolling turn it, open it or change its light. Use the `stage` part. If there is no object worth that, choose another house.', 'One claim per screen, and the figure that proves it, with its footnote.', 'Vary the screens: full bleed, then a close crop, then a quiet table. Apple repeats a mood; copies repeat a template.'],
    moves: 'Scroll drives the object and nothing else. Text is simply there. Controls answer in a quarter of a second with no bounce.',
    never: 'The logo, the product names, SF Pro as a web font (the licence does not allow it; the system stack shows it on Apple devices), SF Symbols on the web, or apple.com’s own pictures.',
    ours: 'muted is a shade darker than theirs so it clears 4.5:1 on the grey', from: ['measured at apple.com/iphone, December 2026'] },

  { id: 'ios', name: 'iOS', aka: 'ios|iphone app|ipad app|ipados|liquid glass|swiftui', modes: ['operate', 'read'],
    says: 'The content is the screen; controls float over it and get out of the way.',
    light: T('#f2f2f7', '#ffffff', '#000000', '#68686c', '#d1d1d6', '#1e6ef4', '#ffffff', '#e5e5ea', '#000000'), dark: T('#000000', '#1c1c1e', '#ffffff', '#aeaeb2', '#3a3a3c', '#5cb8ff', '#000000', '#2c2c2e', '#ffffff'),
    display: APPLE, body: APPLE, set: { weight: 700, tracking: '0.01em', leading: 1.2 }, text: ['0.8125rem', '1.0625rem', '1.25rem', '1.75rem', '2.125rem'],
    shape: { id: 'capsule and grouped list', r1: '999px', r2: '24px', border: '0', base: 4 }, motion: { press: 100, small: 200, panel: 350, out: 'cubic-bezier(0.32, 0.72, 0, 1)', move: 'cubic-bezier(0.32, 0.72, 0, 1)', spring: [220, 0.86] },
    colours: [['#0088ff', '#0091ff'], ['#34c759', '#30d158'], ['#ff8d28', '#ff9230'], ['#ff383c', '#ff4245']], colourUse: 'System colours, one kind each (a calendar, a list, a transit line), beside the tint that means “tap”.',
    known: 'A large title that shrinks into the bar. Grouped rows. A sheet that follows the finger. The tab bar floating over what scrolls beneath.',
    lazy: 'A two-colour gradient card on top, three coloured stat tiles, glass on everything, a row of icons in tinted squares, and a drawn phone around it.',
    better: ['Rows, not cards. A row says one thing, opens one thing, and can be swiped or held.', 'Glass only on the layer that floats: tab bar, toolbar, one or two controls over content. Never on rows, never on glass.', 'Read `references/apple.md` before writing Swift. On the web, get the behaviour right (sheet, large title, safe areas, 16px fields) and skip the drawn status bar.'],
    moves: 'Springs that can be caught mid-way. A sheet leaves the way it came. Pushing goes sideways, asking comes from below. Bounce only when a finger threw it.',
    never: 'SF Symbols or Apple’s icons outside Apple platforms, a fake status bar, the Apple logo.',
    ours: 'the 24px plate and the motion numbers: Apple publishes behaviour here and not values. Blue is the increased-contrast blue, because white on the standard one (0, 136, 255) is only 3.5:1', from: ['developer.apple.com/design/human-interface-guidelines/color, read December 2026'] },

  { id: 'macos', name: 'macOS', aka: 'mac ?os|mac app|mac desktop|mac(?=\\W+(?:style|like|theme|look|design))', modes: ['operate', 'read'],
    says: 'Dense, quiet and fast. Everything is also in a menu and on a key.',
    light: T('#ffffff', '#f2f2f7', '#1d1d1f', '#68686c', '#d8d8dc', '#1e6ef4', '#ffffff', '#e5e5ea', '#000000'), dark: T('#1e1e20', '#2a2a2d', '#f5f5f7', '#aeaeb2', '#444448', '#5cb8ff', '#000000', '#3a3a3c', '#ffffff'),
    display: APPLE, body: APPLE, set: { weight: 700, tracking: '0', leading: 1.2 }, text: ['0.75rem', '0.875rem', '1.0625rem', '1.375rem', '1.625rem'],
    shape: { id: 'small control, concentric plate', r1: '8px', r2: '14px', border: '0', base: 3 }, motion: { press: 60, small: 120, panel: 220, out: 'cubic-bezier(0.25, 0.8, 0.3, 1)', move: 'cubic-bezier(0.4, 0, 0.2, 1)', spring: [420, 1] },
    colours: [['#0088ff', '#0091ff'], ['#34c759', '#30d158'], ['#ff8d28', '#ff9230'], ['#ff383c', '#ff4245']], colourUse: 'Tags, calendars and folders carry colour. The window stays neutral.',
    known: 'Sidebar, list, detail. Selection that is a full row of colour. A toolbar of few things. Panels that open where they are used.',
    lazy: 'A window with three coloured dots drawn around a web page, blur behind everything, a Dock.',
    better: ['Three panes that people can resize, with selection that survives going away and coming back.', 'Arrow keys, type to select, Command K, and a context menu on everything that has actions. Use `command-palette` and `menu`.', '13 to 14px text, 28 to 32px rows. Density is the point; do not space it out like a landing page.'],
    moves: 'Almost none. Panels appear, selection is instant, only a window or sheet travels.',
    never: 'Fake window buttons, the Apple logo, macOS icons.',
    ours: 'window greys, corners and motion numbers; text is 14px where the system uses 13pt, because the web is read further away', from: ['developer.apple.com/design/human-interface-guidelines/color, read December 2026'] },

  { id: 'google', name: 'Google, Material 3 Expressive', aka: 'google|material(?: design| ?3| ?you)|android app|android', modes: ['operate', 'persuade', 'read'], tintable: true,
    says: 'Friendly and plain. Colour comes from the content, shapes carry the mood, motion has weight.',
    light: T('#ffffff', '#f3f5fa', '#191c1d', '#444748', '#c4c6d0', '#0b57d0', '#ffffff', '#d3e3fd', '#0842a0'), dark: T('#111318', '#1e1f25', '#e2e2e9', '#c4c6d0', '#44474f', '#adc6ff', '#102f60', '#2b4678', '#d8e2ff'),
    display: F('Google Sans Flex', 'Roboto, sans-serif', 'family=Google+Sans+Flex:wght@400..800'), body: F('Google Sans Flex', 'Roboto, sans-serif', 'family=Google+Sans+Flex:wght@400..800'), set: { weight: 500, tracking: '-0.01em', leading: 1.1 }, text: ['0.875rem', '1rem', '1.375rem', 'clamp(1.75rem, 2.8vw, 2.5rem)', 'clamp(2.5rem, 5.6vw, 4.75rem)'],
    shape: { id: 'full button, 28px plate', r1: '999px', r2: '28px', border: '0', base: 4 }, motion: { press: 100, small: 150, panel: 300, out: 'cubic-bezier(0.05, 0.7, 0.1, 1)', move: 'cubic-bezier(0.2, 0, 0, 1)', spring: [700, 0.9] },
    colours: [['#4285f4', '#8ab4f8'], ['#ea4335', '#f28b82'], ['#fbbc04', '#fdd663'], ['#34a853', '#81c995']], colourUse: 'Large flat shapes in full colour, one per subject. Never four dots in a row.',
    known: 'A filled button that is fully round. Large soft plates. One big figure or shape. Tonal colour: container, and ink made from the same hue.',
    lazy: 'The baseline purple nobody changed, four coloured dots, a round plus button floating over everything, a shadow on every card.',
    better: ['Take the seed hue from the subject (`--pin hue=…`) and let every surface follow it. Material without its own colour is an unfinished Material.', 'Let shape answer: a button’s corners tighten as it is pressed, a selected item changes shape as well as colour. Then most tick marks can go.', 'Tone separates layers. A shadow only on what really floats.'],
    moves: 'Springs. Position and shape move on a spring of stiffness 700, damping 0.9, a small overshoot; colour and opacity never overshoot (damping 1). Lists answer the neighbour too.',
    never: 'The Google logo, the four-colour G or product icons, “Google” in your name.',
    ours: 'the marketing display size', from: ['@material/web 2.5.0 (Apache-2.0)', '@material/material-color-utilities 0.4.0', 'measured at store.google.com and about.google, December 2026'] },

  { id: 'microsoft', name: 'Microsoft, Fluent 2', aka: 'microsoft|fluent(?: ui| design| ?2)|windows (?:11|app)', modes: ['operate', 'persuade', 'read'],
    says: 'Calm office daylight. Made to be looked at for eight hours.',
    light: T('#ffffff', '#f5f5f5', '#242424', '#616161', '#e0e0e0', '#0f6cbd', '#ffffff', '#ebf3fc', '#115ea3'), dark: T('#1f1f1f', '#292929', '#ffffff', '#adadad', '#525252', '#62abf5', '#082338', '#082338', '#62abf5'),
    display: F('Segoe UI Variable Display', '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif'), body: F('Segoe UI Variable Text', '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif'), set: { weight: 600, tracking: '-0.02em', leading: 1.16 }, text: ['0.75rem', '0.875rem', '1.25rem', 'clamp(1.75rem, 2.4vw, 2.5rem)', 'clamp(2.25rem, 4.4vw, 3.875rem)'],
    shape: { id: 'small control, 8px plate', r1: '4px', r2: '8px', border: '1px', base: 4 }, motion: { press: 100, small: 150, panel: 250, out: 'cubic-bezier(0, 0, 0, 1)', move: 'cubic-bezier(0.33, 0, 0.67, 1)', spring: [500, 1] },
    colours: [['#0f6cbd', '#62abf5'], ['#c239b3', '#da7ed0'], ['#eaa300', '#f2c661'], ['#038387', '#4cb4b7'], ['#ca5010', '#df8e64']], colourUse: 'One colour per app, person or project, always with its name.',
    known: 'A thin border and a two-part shadow. Dense commands in one bar. Blue on what you can act on, and nowhere else.',
    lazy: 'A blue header bar, frosted panels on frosted panels, a grid of app tiles.',
    better: ['One command bar per task, most used first; the rest under one menu with its keys shown.', 'Neutral layers do the grouping: page, then panel. Blue stays for the next step and for selection.', 'Say what changed and who changed it. Office work is other people’s work.'],
    moves: 'Fast start, long soft landing. Things arrive from the direction of what called them. 100 to 250ms.',
    never: 'The four-square logo, Office icons, Segoe as a web font (it is licensed with Windows; the stack shows it there).',
    ours: 'dark puts the page below the panels', from: ['@fluentui/tokens 1.0.0-alpha.25 (MIT)', 'measured at microsoft.com, December 2026'] },

  { id: 'ibm', name: 'IBM, Carbon', aka: 'ibm|carbon(?: design| ui)', modes: ['operate', 'persuade', 'read'],
    says: 'An engineer’s drawing. Square, exact, large light type on a strict grid.',
    light: T('#ffffff', '#f4f4f4', '#161616', '#525252', '#e0e0e0', '#0f62fe', '#ffffff', '#d0e2ff', '#001d6c'), dark: T('#161616', '#262626', '#f4f4f4', '#c6c6c6', '#393939', '#78a9ff', '#161616', '#001d6c', '#d0e2ff'),
    display: F('IBM Plex Sans', '"Helvetica Neue", Arial, sans-serif', 'family=IBM+Plex+Sans:wght@300..700'), body: F('IBM Plex Sans', '"Helvetica Neue", Arial, sans-serif', 'family=IBM+Plex+Sans:wght@300..700'), set: { weight: 300, tracking: '0', leading: 1.17 }, text: ['0.75rem', '0.875rem', '1.25rem', 'clamp(1.75rem, 3vw, 2.625rem)', 'clamp(2.625rem, 5.4vw, 4.75rem)'],
    shape: { id: 'square', r1: '0px', r2: '0px', border: '0', base: 4 }, motion: { press: 70, small: 110, panel: 240, out: 'cubic-bezier(0, 0, 0.38, 0.9)', move: 'cubic-bezier(0.2, 0, 0.38, 0.9)', spring: [900, 1] },
    colours: [['#6929c4', '#8a3ffc'], ['#1192e8', '#33b1ff'], ['#005d5d', '#007d79'], ['#9f1853', '#ff7eb6'], ['#fa4d56', '#fa4d56']], colourUse: 'Series colours for data, used in this order.',
    known: 'Light weight at large size. Square corners everywhere. Buttons with the label at the left and room at the right. Everything on a 16-column grid.',
    lazy: 'Mono labels over every heading, a blue button on grey, hairlines round every box.',
    better: ['Set one very large light headline on the grid and hang everything else from its left edge.', 'Data is the picture. A real chart with named series at its line ends does more than any illustration.', 'Two motions: productive (short, nearly straight) for work, expressive for the one moment that matters.'],
    moves: 'Productive: 70 to 110ms, precise. Expressive, once: 400ms on cubic-bezier(0.4, 0.14, 0.3, 1). Nothing springs.',
    never: 'The eight-bar logo, the rebus, IBM product names.',
    ours: 'nothing; every value is theirs', from: ['@carbon/themes 11.88.0, @carbon/type 11.73.0, @carbon/motion 11.59.0 (Apache-2.0)'] },

  { id: 'github', name: 'GitHub, Primer', aka: 'github|primer(?: design| css)', modes: ['operate', 'read'],
    says: 'A workbench for text. Everything has an address, a state and an author.',
    light: T('#ffffff', '#f6f8fa', '#1f2328', '#59636e', '#d1d9e0', '#0969da', '#ffffff', '#ddf4ff', '#0550ae'), dark: T('#0d1117', '#151b23', '#f0f6fc', '#9198a1', '#3d444d', '#4493f8', '#0d1117', '#121d2f', '#9ecbff'),
    display: F('Mona Sans', '-apple-system, "Segoe UI", "Noto Sans", sans-serif', 'family=Mona+Sans:wdth,wght@75..125,400..800'), body: F('Mona Sans', '-apple-system, "Segoe UI", "Noto Sans", sans-serif', 'family=Mona+Sans:wdth,wght@75..125,400..800'), set: { weight: 600, tracking: '-0.01em', leading: 1.25 }, text: ['0.75rem', '0.875rem', '1rem', '1.25rem', '2rem'],
    shape: { id: '6px control, 12px plate', r1: '6px', r2: '12px', border: '1px', base: 4 }, motion: { press: 50, small: 100, panel: 200, out: 'cubic-bezier(0.3, 0.8, 0.6, 1)', move: 'cubic-bezier(0.6, 0, 0.2, 1)', spring: [700, 1] },
    colours: [['#0969da','#4493f8'],['#30a147','#30a147'],['#eb670f','#eb670f'],['#ce2c85','#ce2c85'],['#894ceb','#894ceb']], colourUse: 'Labels and chart series. The page itself stays neutral.',
    known: 'Lists of links with quiet facts under them. State shown by a word and a colour. Green for the one thing that changes the world.',
    lazy: 'A dark page with a glowing globe, a grid of green squares, everything in mono.',
    better: ['Every row answers: what, state, who, when. Then stop.', 'Everything has a URL, including the filter and the comment.', 'Colour is state. If nothing changed state, the screen is black, white and one blue.'],
    moves: 'Barely any: 100ms for colour, 200ms for a menu. People are typing.',
    never: 'The Octocat or the mark, GitHub’s name for your product.',
    ours: 'field ink', from: ['@primer/primitives 11.10.1 (MIT)'] },

  { id: 'atlassian', name: 'Atlassian', aka: 'atlassian|jira|confluence|trello', modes: ['operate', 'read'],
    says: 'Work laid out where a team can see it. Practical, a little cheerful.',
    light: T('#ffffff', '#f8f8f8', '#292a2e', '#505258', '#dddee1', '#1868db', '#ffffff', '#e9f2fe', '#1558bc'), dark: T('#1f1f21', '#242528', '#cecfd2', '#a9abaf', '#37383c', '#669df1', '#1f1f21', '#1c2b42', '#8fb8f6'),
    display: F('Atlassian Sans', 'ui-sans-serif, -apple-system, "Segoe UI", Ubuntu, sans-serif'), body: F('Atlassian Sans', 'ui-sans-serif, -apple-system, "Segoe UI", Ubuntu, sans-serif'), set: { weight: 650, tracking: '-0.005em', leading: 1.14 }, text: ['0.75rem', '0.875rem', '1.25rem', '1.75rem', '2rem'],
    shape: { id: '6px control, 12px plate', r1: '6px', r2: '12px', border: '1px', base: 4 }, motion: { press: 50, small: 150, panel: 250, out: 'cubic-bezier(0.4, 1, 0.6, 1)', move: 'cubic-bezier(0.4, 0, 0, 1)', spring: [300, 0.77] },
    colours: [['#357de8', '#4688ec'], ['#82b536', '#94c748'], ['#bf63f3', '#c97cf4'], ['#f68909', '#fca700'], ['#42b2d7', '#42b2d7']], colourUse: 'A colour per project or team, as a cover or a tag.',
    known: 'Boards and issues. Dragging that feels physical. A person’s face on every piece of work.',
    lazy: 'Three columns of white cards with coloured tags and stacked avatars, and nothing overdue.',
    better: ['Show what is stuck, and for how long, before what is moving.', 'Dragging is the main verb: lift, make room, drop, and a keyboard way to do the same. Use `reorder-list`.', 'Write the empty column. It is where the next person starts.'],
    moves: 'A lifted card has weight; neighbours step aside on a spring. Everything else is 150ms.',
    never: 'The logos, product names, Atlassian Sans as a web font.',
    ours: 'line is their translucent border, flattened', from: ['@atlaskit/tokens 20.17.0 (Apache-2.0)'] },

  { id: 'adobe', name: 'Adobe, Spectrum 2', aka: 'adobe|spectrum(?: ?2| design)', modes: ['operate', 'persuade', 'experience'],
    says: 'A studio with the lights right. The interface goes grey so the work can have colour.',
    light: T('#ffffff', '#f3f3f3', '#292929', '#505050', '#dadada', '#3b63fb', '#ffffff', '#e9e9e9', '#131313'), dark: T('#111111', '#222222', '#dbdbdb', '#afafaf', '#393939', '#5681ff', '#111111', '#2c2c2c', '#f2f2f2'),
    display: F('Source Sans 3', '"Adobe Clean", "Segoe UI", sans-serif', 'family=Source+Sans+3:wght@400..900'), body: F('Source Sans 3', '"Adobe Clean", "Segoe UI", sans-serif', 'family=Source+Sans+3:wght@400..900'), set: { weight: 800, tracking: '-0.015em', leading: 1.08 }, text: ['0.8125rem', '0.9375rem', '1.375rem', 'clamp(1.75rem, 2.8vw, 2.75rem)', 'clamp(2.75rem, 6vw, 5.5rem)'],
    shape: { id: 'capsule control, 16px plate', r1: '999px', r2: '16px', border: '0', base: 4 }, motion: { press: 130, small: 160, panel: 250, out: 'cubic-bezier(0, 0, 0.4, 1)', move: 'cubic-bezier(0.45, 0, 0.4, 1)', spring: [450, 1] },
    colours: [['#3b63fb', '#5681ff'], ['#d92361', '#ff3377'], ['#fc7d00', '#fc7d00'], ['#079355', '#068850'], ['#b539c8', '#d549eb']], colourUse: 'The work brings the colour. These mark kinds of file, comment or layer.',
    known: 'Heavy headlines, neutral greys, tools at the edges and the work in the middle.',
    lazy: 'A rainbow gradient because it is “creative”.',
    better: ['The person’s work, or a real piece of work, is the only colour on the screen.', 'Tools appear beside what they change and keep their last setting.', 'Always show before and after. Use `compare-wipe`.'],
    moves: '130ms for a control, 250ms for a panel, both on an even ease. The work itself changes live under the hand.',
    never: 'The logo, product icons, Adobe Clean (Source Sans is Adobe’s open face and stands in for it).',
    ours: 'Source Sans 3 in place of Adobe Clean', from: ['@adobe/spectrum-tokens 15.9.1 (Apache-2.0)', '@spectrum-css/tokens 16.0.2'] },
];

const PLAIN = { ios: /\b(?:ios|iphone|ipad) (?:app|screen)\b|\bswiftui\b|\bliquid glass\b/i, macos: /\bmac(?:os)? app\b/i, google: /\bmaterial (?:design|3|you)\b|\bandroid app\b/i, microsoft: /\bfluent (?:ui|design|2)\b|\bwindows 11 app\b/i, ibm: /\bcarbon design\b/i, github: /\bprimer (?:css|design)\b/i };
/** The house a brief asks for in its own words, if any. "An apple orchard" asks for nothing; "in the style of Apple" does. */
export function houseIn(text) {
  for (const h of [...HOUSES].sort((a, b) => (a.id === 'apple') - (b.id === 'apple'))) {
    if (PLAIN[h.id]?.test(text)) return h.id;
    if (new RegExp(`\\b(?:${h.aka})(?:['’]s)?[ -](?:inspired|style|styled|like|theme|themed|look|feel|design|aesthetic)\\b|\\b(?:like|inspired by|in the (?:style|manner|look) of|(?:look|feel|theme|style)s? (?:of|like|from))\\s+(?:the\\s+)?(?:${h.aka})\\b(?!\\s+(?:orchard|pie|juice|tree|farm|cider))`, 'i').test(text)) return h.id;
  }
  return null;
}

/** A house by name, by alias, or from a file written by `antislop adopt`. */
export function house(id) {
  const q = String(id).toLowerCase().trim(), hit = HOUSES.find((h) => h.id === q) || HOUSES.find((h) => new RegExp(`^(?:${h.aka})$`, 'i').test(q)); if (hit) return hit;
  for (const p of [String(id), `.antislop/houses/${q}.json`]) if (/\.json$/.test(p) && existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  if (/\.md$/i.test(String(id)) && existsSync(String(id))) { const h = fromDesign(readFileSync(String(id), 'utf8'), String(id).split(/[\\/]/).pop()); if (h) return h; throw new Error(`${id} names no colours, so there is nothing to wear.`); }
  throw new Error(`No house called "${id}". Known: ${HOUSES.map((h) => h.id).join(', ')}. For any other company, read its site: antislop adopt https://… --save ${q.replace(/\W+/g, '-') || 'name'}`);
}

/** The same system in another colour. The lightness and strength stay theirs; the hue is yours. */
export function recolour(h, hue) {
  const turn = (t) => {
    const out = { ...t }, swap = (k, to = hue) => { const c = lch(t[k]); out[k] = hex({ ...c, h: to }); };
    swap('accent'); const fix = (a, b, min) => { const c = lch(out[a]); if (contrast(out[a], out[b]) < min) { const s = solve(c, out[b], min) ?? solve(c, out[b], min, c.l > 0.5 ? 1 : -1); if (s) out[a] = hex(s); } };
    if (h.tintable) for (const k of ['surface', 'line', 'field', 'field-ink', 'accent-ink', ...(lch(t.ground).l < 0.5 ? ['ground', 'ink', 'muted'] : [])]) { const c = lch(t[k]); if (c.c > 0.004) swap(k); }
    else if (lch(t.field).c > 0.02) { swap('field'); swap('field-ink'); }
    const light = lch(t.ground).l < 0.5; if (contrast(out['accent-ink'], out.accent) < 4.6) out['accent-ink'] = contrast('#ffffff', out.accent) >= 4.6 ? '#ffffff' : light ? '#0b0b0c' : out['accent-ink'];
    fix('accent', 'accent-ink', 4.6); fix('field-ink', 'field', 4.6); return out;
  };
  return { ...h, light: turn(h.light), ...(h.dark && { dark: turn(h.dark) }) };
}

export const PAIRS = [['ink', 'ground', 7], ['ink', 'surface', 7], ['muted', 'ground', 4.5], ['muted', 'surface', 4.5], ['accent-ink', 'accent', 4.5], ['accent', 'ground', 3], ['accent', 'surface', 3], ['field-ink', 'field', 4.5]];
export const pairsOf = (t) => Object.fromEntries(PAIRS.map(([a, b]) => [`${a}/${b}`, +contrast(t[a], t[b]).toFixed(2)]));

/** A house in the shape the dealer uses for a dealt direction. */
export function asDirection(h) {
  const c = lch(h.light.accent), css = [...new Set([h.display.css, h.body.css].filter(Boolean))];
  return {
    voice: { id: `house-${h.id}`, class: 'house', says: h.says.replace(/\.$/, ''), display: h.display.family, body: h.body.family, loose: [], set: h.set, css: css.length ? `https://fonts.googleapis.com/css2?${css.join('&')}&display=swap` : '', face: { display: h.display, body: h.body, set: h.set } },
    ground: { id: `house-${h.id}`, name: h.name, says: h.known || '', surface: 'house', hue: Math.round(c.h), hueName: hueName(c.h), accentHue: Math.round(c.h), tokens: h.light, dark: h.dark, pairs: pairsOf(h.light), moved: [] },
    motion: { id: `house-${h.id}`, says: h.moves || '', ...h.motion }, shape: h.shape, text: h.text,
  };
}

export const houseText = (h) => [`${h.name}`, `  ${h.says}`, '', `  known for   ${h.known}`, `  lazy copy   ${h.lazy}`, ...(h.better || []).map((b, i) => `  ${i ? '           ' : 'do instead '} ${b}`), `  motion      ${h.moves}`, `  type        ${h.display.family}, weight ${h.set.weight}; corners ${h.shape.r1} and ${h.shape.r2}`, `  colour      light ${h.light.ground} ${h.light.surface} ${h.light.ink} ${h.light.accent}${h.dark ? `; dark ${h.dark.ground} ${h.dark.surface} ${h.dark.ink} ${h.dark.accent}` : ''}`, `  never take  ${h.never}`, `  kit’s own   ${h.ours}`, `  from        ${(h.from || []).join('; ')}`].join('\n');
