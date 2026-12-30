// The questions before any design: what kind of website, for whom, and which looks the person loves.
// Asked once, in one message, with choices. Kept in .antislop/brief.json, and `direct` and `checkup` both work from it.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { USES, useOf } from './uses.mjs';
import { tradesOf } from './world.mjs';
import { MANNERS, mannerOf } from './manner.mjs';

export const BRIEF = '.antislop/brief.json';

/** Looks a person can point at. `want` is what the dealer may choose from when they love it; `do` and `lazy` are for whoever builds. */
export const LOOKS = [
  { id: 'next', name: 'New, a step ahead', say: 'like something that comes out next year', re: /futur|\bnew|next|modern|current|latest|innovat|ahead|creativ|advanced/, want: { makes: ['glass', 'moulded', 'lit'], grounds: ['deep', 'mid', 'daylight', 'pale'], shapes: ['smooth', 'soft', 'pill-and-plate'], tags: ['product', 'photo', 'data'] }, do: 'The content fills the whole screen, controls float over it, things open where they are, and one thing can be pulled by hand (references/now.md).', lazy: 'Black, neon edges, a glowing ball and a grid floor. Or the usual boxes with a blur on them.' },
  { id: 'glass', name: 'Glass', say: 'you see what is behind, softly', re: /glass|frost|translucen|transparen|blur/, want: { makes: ['glass'], grounds: ['deep', 'mid', 'black-stage', 'console'], shapes: ['smooth', 'soft', 'pill-and-plate'], tags: ['product', 'photo'] }, do: 'Something real behind every pane (a photograph, a map, the list that scrolls). Only what floats is glass: bars, sheets, controls.', lazy: 'Grey panes with a white border on a purple glow.' },
  { id: 'soft', name: 'Soft touch', say: 'round, gentle, pushed up like a cushion', re: /soft|tactile|touch|cushion|neumorph|rounded|gentle/, want: { makes: ['moulded', 'key'], grounds: ['pale', 'mid', 'white-ink', 'daylight', 'grey-card'], shapes: ['soft', 'smooth'], tags: ['home', 'health', 'warm'] }, do: 'Light from one side everywhere; pressing goes in and springs back. Labels stay dark enough to read.', lazy: 'Everything the same pale grey, so nothing looks pressable.' },
  { id: 'quiet', name: 'Calm and clean', say: 'much air, few things, one large picture', re: /quiet|calm|clean|minimal|simple|apple|elegant|premium|luxur/, want: { grounds: ['white-ink', 'pale', 'daylight'], schemes: ['one', 'pair'], motions: ['still', 'answers-only', 'one-entrance'], tags: ['plain', 'product'] }, do: 'One subject per screen, shown large. Spend the saved space on the picture and the words.', lazy: 'White space with nothing worth looking at in it.' },
  { id: 'friendly', name: 'Bright and friendly', say: 'several clear colours, big round controls', re: /friend|bright|colou?rful|cheer|google|happy|warm/, want: { grounds: ['pale', 'two-ground', 'white-ink', 'daylight'], schemes: ['chord', 'full', 'neighbours'], shapes: ['smooth', 'pill-and-plate', 'soft'], tags: ['community', 'education', 'play'] }, do: 'Each colour means one kind of thing. Large targets, short words, small happy answers to a press.', lazy: 'Blobs, confetti and people with no faces.' },
  { id: 'bold', name: 'Loud and bold', say: 'huge letters, strong colour, no fear', re: /bold|loud|strong|big|brutal|poster|striking/, want: { grounds: ['field', 'two-ground', 'black-stage'], makes: ['block', 'flat', 'lacquer'], shapes: ['square', 'thick', 'pill-and-plate'], classes: ['display-heavy', 'condensed', 'grotesk-wide', 'serif-heavy', 'variable-width', 'slab'], tags: ['bold', 'sport', 'event'] }, do: 'One thing is huge and it says something. The rest is small and exact.', lazy: 'Flat blocks of colour with one wide heavy font and no picture.' },
  { id: 'story', name: 'Like a good magazine', say: 'fine letters, pictures and words that belong together', re: /magazine|editorial|story|serif|newspaper|journal|classic/, want: { grounds: ['white-ink', 'mid', 'pale'], makes: ['flat'], shapes: ['square', 'eased'], schemes: ['one', 'pair', 'neighbours'], classes: ['serif-text', 'serif-contrast', 'serif-heavy', 'humanist', 'slab', 'grotesk'], tags: ['publishing', 'read', 'culture', 'news'] }, do: 'Captions, crops and headlines written for these pictures. A real grid with a few brave breaks.', lazy: 'Cream paper, a thin serif and one terracotta italic word.' },
  { id: 'cinema', name: 'Dark, like a cinema', say: 'dark room, one thing in the light', re: /dark|cinema|film|night|moody|dramatic|black/, want: { dark: true, grounds: ['black-stage', 'deep', 'console'], makes: ['lit', 'glass', 'lacquer'], tags: ['film', 'music', 'night'] }, do: 'The light comes from the subject. Text is off-white and large enough; nothing glows without a source.', lazy: 'Black page, neon edges, grid lines and a glowing ball.' },
  { id: 'exact', name: 'Exact, like a good tool', say: 'everything in its place, fast, nothing for show', re: /exact|tool|precise|technical|dense|pro\b|linear|efficien|data/, want: { grounds: ['daylight', 'grey-card', 'console', 'white-ink'], shapes: ['tool', 'eased'], makes: ['flat', 'key'], motions: ['still', 'answers-only'], tags: ['tool', 'engineering', 'data'] }, do: 'Figures line up, keys are shown, the list answers at once.', lazy: 'Tiny grey text, mono labels and four equal number cards.' },
  { id: 'handmade', name: 'Made by hand', say: 'paper, ink, drawing, small surprises', re: /hand|craft|draw|illustrat|playful|fun|quirk|paper|organic/, want: { grounds: ['mid', 'field', 'pale', 'two-ground'], shapes: ['eased', 'thick', 'soft'], makes: ['block', 'key', 'flat'], tags: ['craft', 'play', 'kids', 'food'] }, do: 'One hand draws everything, and it draws this subject’s own things.', lazy: 'Wobbly borders and a doodle arrow on an ordinary page.' },
  { id: 'pictures', name: 'The pictures do the talking', say: 'large real photographs, almost no interface', re: /picture|photo|image|visual|immersive|video/, want: { grounds: ['black-stage', 'white-ink', 'grey-card', 'deep'], schemes: ['one', 'pair'], makes: ['flat', 'glass'], tags: ['photo', 'travel', 'fashion', 'property'] }, do: 'Few pictures, very good ones, uncropped where it matters. Words get their own quiet place.', lazy: 'A stock photograph under a dark layer with a headline across it.' },
];
export const MOVES_LIKED = { still: ['Hardly at all', ['still']], small: ['Only when I touch something', ['answers-only']], lively: ['Lively: things arrive and react', ['one-entrance', 'answers-only']], show: ['A show: the page moves as I scroll', ['scrubbed', 'one-entrance']] };
const THEMES = { light: 'Light', dark: 'Dark', both: 'Both, following the device' }, HAVE = { photos: 'photographs', product: 'the product or screens of it', words: 'the text', data: 'prices, times or numbers', logo: 'a logo', video: 'video' };
const MATERIAL = { photos: 'photo', product: 'product', words: 'words', data: 'data', video: 'photo' };
const HUES = { red: 25, crimson: 18, brick: 35, orange: 52, terracotta: 40, brown: 55, amber: 75, gold: 88, yellow: 98, lime: 122, olive: 112, green: 148, forest: 150, mint: 165, jade: 172, teal: 195, turquoise: 195, cyan: 210, sky: 232, blue: 255, navy: 262, cobalt: 262, indigo: 278, violet: 298, purple: 305, lavender: 300, lilac: 308, magenta: 330, pink: 352, rose: 8, cherry: 18 };

const MODE = { dashboard: 'operate', table: 'operate', settings: 'operate', agent: 'operate', mobile: 'operate', docs: 'read', article: 'read', portfolio: 'experience', video: 'experience' };
/** Each question: what is stored, how it is asked, what a good answer looks like. The first three are the ones the design cannot do without. */
export const QUESTIONS = [
  { key: 'what', need: true, ask: 'What is it called, and what does it do, in one sentence?' },
  { key: 'kind', need: true, ask: 'What kind of website is it?', from: () => USES.filter((u) => !['listing', 'checkout', 'signup', 'table', 'settings', 'done', 'pricing'].includes(u.id)).map((u) => [u.id, u.name]).concat([['other', 'Something else']]) },
  { key: 'trade', ask: 'What trade is it in? Then we can look at the best of that trade together.', eg: 'charting platform, quick commerce, farm shop' },
  { key: 'manner', ask: 'Which manner suits a website of this type?', from: () => MANNERS.map((m) => [m.id, `${m.name}: ${m.for}`]) },
  { key: 'who', need: true, ask: 'Who comes to it, and what is the one thing they come to do?' },
  { key: 'love', need: true, ask: 'Which looks do you love? Up to three.', from: () => LOOKS.map((l) => [l.id, `${l.name}: ${l.say}`]).concat([['surprise', 'Surprise me']]) },
  { key: 'like', ask: 'One to three sites or apps you like, and what you like in each: colours, letters, shapes, movement, layout or feel?', eg: 'Apple for movement, YouTube for layout' },
  { key: 'motion', ask: 'How much should it move?', from: () => Object.entries(MOVES_LIKED).map(([k, [n]]) => [k, n]) },
  { key: 'theme', ask: 'Light or dark?', from: () => Object.entries(THEMES) },
  { key: 'colours', ask: 'Any colours you love, or must use?', eg: 'our blue #0B5D68' },
  { key: 'hate', ask: 'Anything you never want to see: a colour, a look, a trick?', eg: 'purple, pop-ups' },
  { key: 'pages', ask: 'Which pages should it have?', eg: 'home, menu, booking, contact' },
  { key: 'have', ask: 'What do you already have?', from: () => Object.entries(HAVE) },
];
const KEYS = QUESTIONS.map((q) => q.key), LISTS = ['love', 'have', 'pages', 'colours', 'hate', 'like'];
const ALIAS = { feel: 'manner', feeling: 'manner', character: 'manner', industry: 'trade', business: 'trade', site: 'kind', type: 'kind', name: 'what', about: 'what', for: 'who', users: 'who', looks: 'love', look: 'love', style: 'love', sites: 'like', likes: 'like', references: 'like', movement: 'motion', color: 'colours', colors: 'colours', colour: 'colours', never: 'hate', avoid: 'hate', page: 'pages', material: 'have', mode: 'theme' };

/** "glass; soft" → ids. Their own word for a look is understood when it is near one. */
const lookIds = (l) => [...new Set(l.flatMap((w) => { const q = w.toLowerCase().trim(); if (/surprise|anything|you choose|no idea/.test(q)) return ['surprise']; const hit = LOOKS.find((x) => x.id === q || x.name.toLowerCase() === q) || LOOKS.find((x) => x.re.test(q)); return hit ? [hit.id] : []; }))].slice(0, 3);
const near = (map, v) => { const q = String(v).toLowerCase().trim(); return Object.keys(map).find((k) => k === q) || Object.keys(map).find((k) => q.includes(k) || String([map[k]].flat()[0]).toLowerCase() === q); };

/** Reads the line the picker page copies, or one typed by hand: `kind: booking; love: glass, soft; who: people with a broken bike`. */
export function parseAnswers(text) {
  const out = {}; let key = null;
  for (const part of String(text).split(/\r?\n|;\s*/)) {
    const m = /^\s*(?:[-*\d.]+\s*)?([a-z]+)\s*[:=]\s*(.*)$/i.exec(part), k = m && (ALIAS[m[1].toLowerCase()] || m[1].toLowerCase());
    if (m && KEYS.includes(k)) { key = k; out[k] = m[2].trim(); } else if (key && part.trim()) out[key] += `; ${part.trim()}`; else if (part.trim()) throw new Error(`I cannot read "${part.trim().slice(0, 60)}". Write each answer as name: answer, with ; between. Names: ${KEYS.join(', ')}.`);
  }
  return out;
}

/** Tidies what came in; what cannot be understood is said, not dropped. */
export function tidy(raw) {
  const b = {}, notes = [];
  for (const [k, v] of Object.entries(raw)) { if (!KEYS.includes(k) || v === undefined || v === null || !String(v).trim()) continue; b[k] = LISTS.includes(k) ? [v].flat().flatMap((x) => String(x).split(/\s*[,;]\s*/)).map((x) => x.trim()).filter(Boolean) : String(v).trim(); }
  if (b.kind) { const u = USES.find((x) => x.id === b.kind.toLowerCase()) || useOf(b.kind) || USES.find((x) => x.name.toLowerCase().includes(b.kind.toLowerCase())); if (u) { if (u.id !== b.kind) b.kindSaid = b.kind; b.kind = u.id; } else { notes.push(`"${b.kind}" is not a kind this kit has notes on. It is kept as they said it.`); b.kindSaid = b.kind; b.kind = 'other'; } }
  if (b.trade) { const t = tradesOf(b.trade, 1)[0]; if (t) { if (t.id !== b.trade) b.tradeSaid = b.trade; b.trade = t.id; } else { notes.push(`"${b.trade}" is not a trade in the list of sites. It is kept as they said it.`); b.tradeSaid = b.trade; delete b.trade; } }
  if (b.love) { const ids = lookIds(b.love), lost = b.love.filter((w) => !lookIds([w]).length); if (lost.length) { notes.push(`Not a look this kit knows: ${lost.join(', ')}. Kept in their words; ask what they mean by it, or for one site that has it.`); b.loveSaid = lost; } b.love = ids; }
  if (b.manner) { const q = b.manner.toLowerCase(), m = MANNERS.find((x) => x.id === q || x.name.toLowerCase() === q) || MANNERS.find((x) => q.includes(x.id) || q.includes(x.name.toLowerCase())) || (/futur|modern|next/.test(q) ? { id: 'launch' } : /old|tradition|timeless|formal/.test(q) ? { id: 'classic' } : /fun|kids/.test(q) ? { id: 'play' } : /profession|serious|business/.test(q) ? { id: 'trust' } : null); if (m) b.manner = m.id; else { notes.push(`"${b.manner}" is not a manner this kit has. There are: ${MANNERS.map((x) => x.id).join(', ')}.`); delete b.manner; } }
  if (b.motion) { const m = near(MOVES_LIKED, b.motion) || (/no|none|little/.test(b.motion) ? 'still' : /much|lot|great|scroll/.test(b.motion) ? 'show' : null); if (m) b.motion = m; else { notes.push(`How much it moves was not clear from "${b.motion}".`); delete b.motion; } }
  if (b.theme) { const t = near(THEMES, b.theme); if (t) b.theme = t; else { notes.push(`Light, dark or both? "${b.theme}" does not say.`); delete b.theme; } }
  if (b.have) b.have = [...new Set(b.have.map((w) => near(HAVE, w) || (/photo|picture|image/i.test(w) ? 'photos' : /price|time|number|menu/i.test(w) ? 'data' : /text|cop|word/i.test(w) ? 'words' : /screen|app/i.test(w) ? 'product' : w)))];
  return { brief: b, notes };
}

export const readBrief = (cwd = process.cwd()) => { try { const b = JSON.parse(readFileSync(join(cwd, BRIEF), 'utf8')); return b && typeof b === 'object' ? b : null; } catch { return null; } };
export function saveBrief(raw, cwd = process.cwd()) {
  const { brief, notes } = tidy(raw), all = { ...(readBrief(cwd) || {}), ...brief, asked: new Date().toISOString().slice(0, 10) }; if (!Object.keys(brief).length) throw new Error(`Nothing to keep in that. Names: ${KEYS.join(', ')}.`);
  mkdirSync(dirname(join(cwd, BRIEF)), { recursive: true }); writeFileSync(join(cwd, BRIEF), `${JSON.stringify(all, null, 2)}\n`); return { brief: all, notes };
}
export const missing = (b) => QUESTIONS.filter((q) => q.need && !(b?.[q.key]?.length));

const hueIn = (w) => { const t = w.toLowerCase(); const hex = /#([\da-f]{6}|[\da-f]{3})\b/i.exec(t); if (hex) return { hex: hex[0] }; const k = Object.keys(HUES).find((n) => new RegExp(`\\b${n}`).test(t)); return k ? { hue: HUES[k] } : null; };
/** What the dealer should do about it. Loved things narrow the hand; hated things leave it. Null when nothing was said about looks. */
export function wantsOf(b, toHue = () => undefined) {
  if (!b) return null; const loved = (b.love || []).map((id) => LOOKS.find((l) => l.id === id)).filter(Boolean), all = (k) => [...new Set(loved.flatMap((l) => l.want[k] || []))];
  const w = { love: loved.map((l) => l.id), makes: all('makes'), grounds: all('grounds'), shapes: all('shapes'), schemes: all('schemes'), motions: b.motion ? MOVES_LIKED[b.motion][1] : all('motions'), classes: all('classes'), tags: all('tags'), theme: b.theme === 'both' ? undefined : b.theme || (loved.length === 1 && loved[0].want.dark ? 'dark' : undefined) };
  const said = (l) => (l || []).map(hueIn).filter(Boolean).map((x) => x.hue ?? toHue(x.hex)).filter((x) => x !== undefined); w.hues = said(b.colours); w.not = said(b.hate);
  return Object.values(w).some((v) => (Array.isArray(v) ? v.length : v)) ? w : null;
}
/** What `direct` needs when nothing was typed after it. */
export const subjectOf = (b) => b && b.what ? `${b.what.replace(/[.\s]+$/, '')}${b.who ? `. For ${b.who.replace(/^for\s+/i, '')}` : ''}` : '';
export const modeOf = (b) => b && b.kind ? MODE[b.kind] || 'persuade' : undefined;
export const materialOf = (b) => [...new Set((b?.have || []).map((h) => MATERIAL[h]).filter(Boolean))];

const low = (s) => s[0].toLowerCase() + s.slice(1);
/** A few lines above every deal. */
export function briefText(b) {
  if (!b) return ''; const l = (b.love || []).map((id) => LOOKS.find((x) => x.id === id)).filter(Boolean), kind = USES.find((u) => u.id === b.kind)?.name || b.kindSaid;
  return [`They told you (${BRIEF}); it wins over anything dealt below:`, b.what && `  what      ${b.what}`, kind && `  kind      ${kind}`, (b.trade || b.tradeSaid) && `  trade     ${b.tradeSaid || b.trade}${b.trade ? `. Its measure: ${tradesOf(b.trade, 1)[0]?.sites.slice(0, 4).map((s) => s.n).join(', ')} (antislop sites ${b.trade})` : ''}`, b.manner && `  manner    ${low(MANNERS.find((m) => m.id === b.manner).name)}: ${MANNERS.find((m) => m.id === b.manner).is}`, b.who && `  who       ${b.who}`,
    ...l.flatMap((x) => [`  they love ${x.name.toLowerCase()}. ${x.do}`, `            not this: ${x.lazy}`]), b.love?.includes('surprise') && '  they love to be surprised: take the direction furthest from the usual', b.loveSaid && `            and in their words: ${b.loveSaid.join(', ')}`,
    b.like && `  they like ${b.like.join('; ')}`, b.motion && `  movement  ${low(MOVES_LIKED[b.motion][0])}`, b.theme && `  theme     ${low(THEMES[b.theme])}`, b.colours && `  colours   ${b.colours.join(', ')}`, b.hate && `  never     ${b.hate.join(', ')}`, b.pages && `  pages     ${b.pages.join(', ')}`, b.have && `  they have ${b.have.map((h) => HAVE[h] || h).join(', ')}`].filter(Boolean).join('\n');
}

const guess = (about) => { const u = about && useOf(about), t = about && tradesOf(about, 1)[0]; if (t) return `${u ? `It sounds like a ${u.name.toLowerCase()}, ` : 'It sounds like it is '}in this trade: ${t.name.toLowerCase()}. Say so and let them correct you.\nOffer as sites they might like: ${t.sites.slice(0, 6).map((s) => s.n).join(', ')}. What to look at in each: antislop sites ${t.id}\n\n`; return u ? `It sounds like this is a ${u.name.toLowerCase()}. Say so in question 2 and let them correct you.\n${u.study.length ? `Offer for question 5: ${u.study.join(', ')}.\n` : ''}\n` : ''; };
const suits = (about, b) => { if (!about || b?.manner) return ''; const m = mannerOf(about, { trade: b?.trade, kind: b?.kind }); return `For this type of website the kit would choose: ${low(m.name)}, because ${m.why}${m.other ? `. Or: ${low(MANNERS.find((x) => x.id === m.other).name)}` : ''}. Say so when you ask, and let them choose another.\n\n`; };
/** What to send them. One message, plain words, choices with letters. */
export function askQuestions(b, about = '') {
  const left = QUESTIONS.filter((q) => !(b?.[q.key]?.length)), first = missing(b);
  if (!left.length) return `${briefText(b)}\n\nEverything is answered. Design from this, and do not ask again. To change one: antislop ask save "motion: still"`;
  const list = left.map((q, i) => `${i + 1}. ${q.ask}${q.eg ? ` (For example: ${q.eg}.)` : ''}${q.from ? `\n${q.from().map(([, n], j) => `     ${String.fromCharCode(97 + j)}) ${n}`).join('\n')}` : ''}`).join('\n');
  return `${b ? `${briefText(b)}\n\n` : ''}${first.length ? `Ask before designing. Send this in one message, in their language, and wait:` : 'The needed answers are here. These are still open; ask them only if the work depends on it:'}\n\n${list}\n\n${suits(about || [b?.what, b?.kindSaid].filter(Boolean).join('. '), b)}${guess(about)}Leave out what the project or their message already answers, and say what you took from it. Easier for them: \`antislop ask --out ask.html\` draws every look as a picture to click, and gives one line to send back.
Then keep the answers. Codes: ${QUESTIONS.filter((q) => q.from && q.key !== 'kind').map((q) => `${q.key} ${q.from().map(([k]) => k).join('|')}`).join('; ')}.
  antislop ask save "what: …; kind: ${USES[0].id}; who: …; love: glass, soft; motion: small; theme: light; colours: …; hate: …; pages: home, …; have: photos, data"
A site they like also goes into: antislop like <site> --for <what they like in it>
Nobody there to ask? Answer from what you know, mark it (assumed), and say at the end what you assumed.`;
}
