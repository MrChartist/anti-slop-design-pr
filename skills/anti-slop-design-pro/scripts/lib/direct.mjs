// Deals directions. The point of a dealer is that a model asked to "be distinctive" converges on whatever it
// thinks distinctive looks like. Dice plus memory break that; the brief and the agent's judgement take over after.
import { finishCss, corners } from './finish.mjs';
import { MAKES, HOUSE_MAKE, makeVars } from './makes.mjs';
import { VOICES, LOOSE_FIGURES, NO_RUPEE, fontUrl } from './voices.mjs';
import { GROUNDS, palette, hueDist, unmud } from './grounds.mjs';
import { COMPOSITIONS } from './compositions.mjs';
import { hueName, lch } from './color.mjs';
import { SCHEMES, colours, colourTokens, states, triple } from './scheme.mjs';
import { isMarket, redUp, marketTokens } from './market.mjs';
import { useOf } from './uses.mjs';
import { mannerOf } from './manner.mjs';
import { house, houseIn, asDirection, recolour, pairsOf, spring } from './houses.mjs';

export const MODES = {
  persuade: 'The visitor decides and acts: landing, marketing, pricing, a local business.',
  operate: 'The visitor completes a task: app, dashboard, admin, tool.',
  read: 'The visitor understands something: docs, article, report.',
  experience: 'The visitor is inside the work: portfolio, exhibition, launch, game.',
};
export const MATERIALS = ['photo', 'product', 'words', 'data'];

export const MOVES = [
  { id: 'live-answer', modes: ['persuade'], needs: ['data', 'product'], say: 'The visitor changes one input and the headline itself rewrites with their answer. The result carries into the form.', fails: 'the answer is a guess. If the sum is not known, do not fake a calculator.' },
  { id: 'same-object', modes: ['persuade', 'experience'], needs: ['product', 'photo'], say: 'One named object (an order, a wheel, a file) appears in every section in a new state. The page is its journey.', fails: 'there is no one object, only a logo.' },
  { id: 'true-size', modes: ['persuade', 'experience'], needs: ['photo', 'product'], say: 'The thing is shown at its real size on screen, with a real reference beside it.', fails: 'size is not a question anyone has about it.' },
  { id: 'knows-the-time', modes: ['persuade', 'operate'], needs: ['data'], say: 'The first screen reflects now: open or shut, next slot, minutes to close, last run. Computed from supplied hours, never faked.', fails: 'the hours were not supplied, or nothing changes with the time.' },
  { id: 'type-acts', modes: ['persuade', 'experience'], needs: ['words'], axis: true, say: 'The headline performs its verb through a variable axis (width, slant), once, tied to scroll or input. Static with reduced motion.', fails: 'the headline has no verb in it.' },
  { id: 'reorder', modes: ['persuade', 'read', 'operate'], needs: ['data'], say: 'The visitor re-sorts the list by what they care about; rows travel to their new places in 250ms so the change is legible.', fails: 'there are fewer than about ten rows. Nobody sorts four things.' },
  { id: 'ground-is-state', modes: ['operate', 'persuade'], needs: ['data', 'product'], say: 'The ground colour is the status. Calm, working and trouble are three different rooms, each also named in text.', fails: 'the state changes rarely, or only one state is ever seen.' },
  { id: 'marked-up', modes: ['persuade', 'read'], needs: ['product', 'photo', 'words'], say: 'The real artefact is on the page with a practitioner’s notes on it, pointing at exact places.', fails: 'the notes would be marketing. They must be things an expert would point at.' },
  { id: 'keyboard-spine', modes: ['operate', 'read'], needs: ['data', 'words', 'product'], say: 'Every main action has one key, shown where the action is. No animation on anything keyed.', fails: 'people come once, or mostly on phones.' },
  { id: 'leaves-with-it', modes: ['persuade', 'read', 'operate'], needs: ['data', 'words'], say: 'The page produces something to keep: a print sheet, a calendar file, a filled quote. Designed as carefully as the screen.', fails: 'nobody would print, save or forward it.' },
  { id: 'undo-not-confirm', modes: ['operate'], needs: ['data', 'product'], say: 'Actions happen at once and can be taken back for ten seconds. Only the irreversible one asks, by holding.', fails: 'the action really cannot be undone, such as money leaving.' },
  { id: 'scale-jump', modes: ['persuade', 'experience', 'read'], needs: ['photo', 'words', 'product'], say: 'Two neighbouring sections differ in scale by at least eight times: a full-screen detail, then a small quiet table.', fails: 'neither thing is worth being huge.' },
  { id: 'diff-first', modes: ['operate'], needs: ['data'], say: 'The screen opens on what changed since this person last looked, then offers the full state.', fails: 'people come for the whole picture, or the data barely moves.' },
];

export const MOTION = [
  { id: 'still', modes: ['read', 'operate', 'persuade'], say: 'No motion except instant state changes. The confidence is in not moving.' },
  { id: 'answers-only', modes: ['operate', 'persuade', 'read'], say: 'Things move only when touched: 120-200ms, ease-out, transform and opacity.' },
  { id: 'one-entrance', modes: ['persuade', 'experience'], say: 'One authored entrance on the first screen, under 900ms total, visible by default. Then answers-only.' },
  { id: 'scrubbed', modes: ['experience', 'persuade'], say: 'One held stage where scroll drives a real transformation, reversible, with a static equivalent.' },
];

export const SHAPES = [
  { id: 'square', r1: '0px', r2: '0px', border: '0', base: 5 },
  { id: 'eased', r1: '3px', r2: '5px', border: '0', base: 4 },
  { id: 'tool', r1: '5px', r2: '8px', border: '1px', base: 4 },
  { id: 'soft', r1: '10px', r2: '22px', border: '0', base: 6 },
  { id: 'pill-and-plate', r1: '999px', r2: '4px', border: '0', base: 6 },
  { id: 'smooth', r1: '999px', r2: '28px', border: '0', base: 4 },
  { id: 'thick', r1: '2px', r2: '2px', border: '2px', base: 6 },
];

// What a category ships when nobody decides. Kept out of the hand; the agent is told so it can recognise the pull.
const RUTS = [
  { re: /\b(ai|llm|agent|copilot|gpt|saas|software|app|platform|startup|automation|notes?|meeting)\b/i, hues: [[255, 320]], say: 'indigo-to-violet gradient, Inter, centred claim over a tilted screenshot, three icon cards; or its twin, black with one acid accent and mono labels' },
  { re: /\b(health|clinic|medical|dental|dentist|wellness|therapy|hospital|doctor)\b/i, hues: [[160, 250]], say: 'teal and white, a smiling stock doctor, rounded cards of services' },
  { re: /\b(trad(e|ing|er|es)|stocks?|options?|nifty|broker|invest\w*|crypto|market|fintech|bank|finance|portfolio risk)\b/i, hues: [[245, 300], [140, 165]], say: 'near-black navy, neon green and red numbers, four equal KPI cards, a glowing area chart' },
  { re: /\b(eco|green|sustainab\w*|organic|farm|garden|plants?)\b/i, hues: [[120, 160]], say: 'forest green on cream with a leaf icon' },
  { re: /\b(caf[eé]|coffee|baker\w*|restaurant|bistro|bread|kitchen|ceramics?|pottery|craft|workshop|repair|studio|atelier)\b/i, hues: [[30, 105]], say: 'cream paper, a high-contrast serif, a terracotta accent, “est.” and hand-drawn marks' },
  { re: /\b(luxury|jewel\w*|watch(es)?|perfume|hotel|villa)\b/i, hues: [[70, 100]], say: 'black and gold, thin wide-tracked capitals, slow fades' },
  { re: /\b(kids?|child\w*|toys?|school|nursery)\b/i, hues: [], say: 'four primary colours, wobbly blobs, a rounded font at every size' },
  { re: /\b(developer|dev tool|api|cli|sdk|database|infra\w*|code)\b/i, hues: [[130, 160], [255, 320]], say: 'black page, terminal window with traffic lights, one glow, mono everywhere' },
  { re: /\b(law|legal|attorney|account\w*|consult\w*)\b/i, hues: [[245, 280]], say: 'navy and grey, a column of a courthouse, justified adjectives' },
];

const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const TAG_HINTS = [
  [/\b(trad(e|ing|er)|stock|option|broker|bank|finance|invoice|risk)/i, ['finance', 'data', 'tool']],
  [/\b(repair|garage|bicycle|bike|plumb|electric|mechanic|workshop)/i, ['trade', 'local', 'industrial', 'transport']],
  [/\b(india|pune|mumbai|delhi|bengaluru|bangalore|chennai|kolkata|hyderabad|jaipur|kochi|kerala|goa|lucknow|ahmedabad|surat|indore|nagpur|nashik|chandigarh|mysuru|varanasi|assam|punjab|rupees?|lakh|crore)|₹/i, ['india']],
  [/\b(food|restaurant|caf[eé]|baker|bread|kitchen|menu|bar)\b/i, ['food', 'local']],
  [/\b(museum|gallery|theatre|festival|film|exhibition|dance|concert)/i, ['culture', 'event', 'music']],
  [/\b(health|clinic|dent|therap|hospital|care)/i, ['health', 'plain']],
  [/\b(school|learn|course|teach|educat)/i, ['education']],
  [/\b(kids?|child|toy)/i, ['kids', 'play']],
  [/\b(software|app|saas|platform|tool|meeting|notes)\b/i, ['tech', 'product', 'tool']],
  [/\b(api|cli|sdk|developer|database|code)\b/i, ['code', 'tech', 'engineering']],
  [/\b(run|race|sport|gym|climb|football|cricket)/i, ['sport', 'bold', 'motion']],
  [/\b(news|magazine|journal|book|publish|essay)/i, ['news', 'publishing', 'read']],
  [/\b(ship|freight|logistic|rail|metro|bus|flight|airport)/i, ['transport', 'logistics']],
  [/\b(house|home|furniture|interior|property|architect)/i, ['home', 'property', 'portfolio']],
  [/\b(shop|store|retail|sell)/i, ['retail']],
  [/\b(fashion|cloth|wear|textile)/i, ['fashion', 'retail']],
  [/\b(government|council|city|public|civic|charity|ngo)/i, ['civic', 'plain']],
  [/\b(lab|research|science|physics|biology)/i, ['science']],
];

const inRut = (h, ruts) => ruts.some((r) => r.hues.some(([a, b]) => h >= a && h <= b));
const SIDES = { hues: [[0, 52], [118, 195], [335, 360]] }; // on a trading screen green and red already mean something

/**
 * @param {object} b brief: { subject, mode, material[], tags[], pins:{voice,ground,composition,move,hue,accent,face}, round, count }
 * @param {object[]} log previous builds, newest first
 */
export function direct(b, log = [], habits = null) {
  const subject = String(b.subject || '').trim();
  if (subject.length < 12) throw new Error('Describe the subject in a sentence: what it is, who it is for, what they come to do. A dealer fed "a website" deals a website.');
  const mode = b.mode || 'persuade'; const market = isMarket(subject) ? { land: redUp(subject) } : null;
  if (!MODES[mode]) throw new Error(`Unknown mode "${mode}". Use one of: ${Object.keys(MODES).join(', ')}.`);
  const material = b.material?.length ? b.material : COMPOSITIONS.find((c) => c.id === (b.pins?.composition))?.needs || ['words'];
  const badMat = material.filter((m) => !MATERIALS.includes(m));
  if (badMat.length) throw new Error(`Unknown material "${badMat.join(', ')}". Use: ${MATERIALS.join(', ')}. List only what really exists.`);
  const pins = b.pins || {}, m = mannerOf(subject, { said: b.manner, trade: b.trade, kind: b.kind });
  // The type of website narrows the hand; a look they love by name narrows it instead.
  const said = b.wants || {}, w = said.love?.length ? said : { ...said, ...Object.fromEntries(Object.entries(m.want).filter(([k]) => k !== 'tags' && !said[k]?.length)), tags: [...(said.tags || []), ...(m.want.tags || [])] };
  // A house the person asked for, by option or in their own words, settles the look. The idea and the layout are still dealt.
  const asked = b.house || pins.house || (pins.voice || pins.ground ? null : houseIn(subject));
  let home = asked ? (typeof asked === 'object' ? asked : house(asked)) : null; const theirs = home && lch(home.light.accent).h;
  if (home && (pins.accent ?? pins.hue) !== undefined) home = recolour(home, pins.accent ?? pins.hue);
  const lived = home && asDirection(home);
  // With the look and the layout both pinned there is only one page left to deal.
  const settled = (home || (pins.voice && pins.ground)) && pins.composition;
  const count = settled ? 1 : Math.min(5, Math.max(1, b.count ?? 3));
  const round = b.round ?? 0;
  const tags = new Set([...(b.tags || []), ...(w.tags || []), ...TAG_HINTS.filter(([re]) => re.test(subject)).flatMap(([, t]) => t)]);
  const ruts = RUTS.filter((r) => r.re.test(subject));
  const recent = log.slice(0, 6);
  // One stream per choice, so pinning a hue leaves the voices and compositions of the same deal where they were.
  const seed = `${subject.toLowerCase()}|${mode}|${round}|${recent.length}`;
  let rand; const roll = (what) => { rand = rng(hash(`${seed}|${what}`)); };

  // A weighted draw, not a contest: something that fits is up to three times as likely, never certain. When fit simply added up,
  // every shop was dealt the same four faces. Being in India is a fact about a subject and not its character, so it counts for less.
  const score = (item, extra = 0) => 2.6 * rand() ** (1 / Math.min(3, 1 + [...(item.tags || [])].filter((t) => tags.has(t)).reduce((n, t) => n + (t === 'india' ? 0.4 : 1), 0))) + extra;
  const used = (key, id) => { const i = recent.findIndex((e) => e[key] === id); return i === -1 ? 0 : -6 / (i + 1) - 1; };
  const pick = (list, key, taken, bonus = () => 0) => {
    const pool = list.filter((x) => !taken.has(x.id));
    return (pool.length ? pool : list).map((x) => [score(x, used(key, x.id) + bonus(x)), x]).sort((p, q) => q[0] - p[0])[0][1];
  };
  const pinned = (list, id, what) => {
    const hit = list.find((x) => x.id === id);
    if (!hit) throw new Error(`Unknown ${what} "${id}". Known: ${list.map((x) => x.id).join(', ')}.`);
    return hit;
  };

  const voices = VOICES.filter((v) => (!v.set.needs || (v.set.needs === 'code' ? tags.has('code') : tags.has('hardware') || tags.has('transport')))
    && !(mode === 'operate' && ['display-heavy', 'serif-contrast', 'condensed', 'variable-width', 'pixel', 'serif-heavy', 'grotesk-wide'].includes(v.class))
    && !(mode === 'operate' && LOOSE_FIGURES.has(v.body.family))
    && !(tags.has('india') && (NO_RUPEE.has(v.display.family) || NO_RUPEE.has(v.body.family)))
    && !(mode === 'read' && ['display-heavy', 'pixel', 'variable-width'].includes(v.class)));
  // Comic and pixel faces need a reason in the subject; surprise is welcome, a bagel on a law firm is not.
  const inManner = (l) => { const c = said.love?.length ? [] : m.want.classes || [], k = l.filter((v) => c.includes(v.class) && !recent.some((e) => e.voice === v.id)); return k.length > 2 ? k : l; };
  const fits = (v) => !['display-heavy', 'rounded', 'pixel'].includes(v.class) || v.tags.some((t) => tags.has(t));
  const grounds = GROUNDS.filter((g) => (g.modes ? g.modes.includes(mode) : mode !== 'operate' || ['white-ink', 'grey-card', 'pale'].includes(g.id)));
  const comps = COMPOSITIONS.filter((c) => c.modes.includes(mode) && c.needs.some((n) => material.includes(n)));
  const moves = MOVES.filter((m) => m.modes.includes(mode) && m.needs.some((n) => material.includes(n)));
  if (!comps.length) throw new Error(`No composition works in ${mode} with only ${material.join(', ')}.`);

  // What the person said they love narrows the hand: every direction is one they asked for, and they still differ from each other.
  const loved = (list, ids) => { const l = ids?.length ? list.filter((x) => ids.includes(x.id)) : []; return l.length ? l : list; }, DARK = ['dark', 'black'];
  const lightOk = w.theme ? grounds.filter((g) => DARK.includes(g.surface) === (w.theme === 'dark')) : grounds, hand = loved(lightOk.length ? lightOk : grounds, w.grounds);
  const taken = { voice: new Set(), cls: new Set(), ground: new Set(), surface: new Set(), comp: new Set(), move: new Set(), shape: new Set(), motion: new Set(), scheme: new Set(), make: new Set() };
  // Measured habits of the model in use: its favourite face and colour are not dealt back to it.
  const rutFaces = new Set((habits?.same || []).filter((s) => /display|body/.test(s.trait)).map((s) => s.value)), rutHue = (habits?.same || []).find((s) => s.trait === 'hue')?.value;
  const hues = [];
  const out = [];
  for (let i = 0; i < count; i++) {
    roll(`voice${i}`);
    const voice = pins.voice ? pinned(VOICES, pins.voice, 'voice') : pick(inManner(voices.filter(fits)), 'voice', taken.voice, (v) => (w.classes?.includes(v.class) ? 3 : 0) + (taken.cls.has(v.class) ? -4 : 0) + (rutFaces.has(v.display.family) || rutFaces.has(v.body.family) ? -8 : 0));
    roll(`ground${i}`);
    const ground = pins.ground ? pinned(GROUNDS, pins.ground, 'ground') : pick(hand, 'ground', taken.ground, (g) => (taken.surface.has(g.surface) ? -3 : 0));
    roll(`composition${i}`);
    const comp = pins.composition ? pinned(COMPOSITIONS, pins.composition, 'composition')
      : pick(comps, 'composition', taken.comp, (c) => (c.needs[0] === material[0] ? 0.15 : 0));
    roll(`move${i}`);
    const move = pins.move ? pinned(MOVES, pins.move, 'move')
      : pick(moves, 'move', taken.move, (m) => (m.axis && !/wdth|slnt/.test(voice.display.axes) ? -9 : 0));
    roll(`finish${i}`);
    const motion = pick(loved(MOTION.filter((m) => m.modes.includes(mode)), w.motions), 'motion', taken.motion, (m) => (m.id === 'scrubbed' && move.id !== 'same-object' && move.id !== 'type-acts' ? -9 : 0));
    const shape = pins.shape ? pinned(SHAPES, pins.shape, 'shape') : pick(loved(SHAPES, w.shapes), 'shape', taken.shape, (s) => (mode === 'operate' && ['tool', 'eased'].includes(s.id) ? 2 : 0));

    roll(`hue${i}`);
    let hue = pins.hue;
    // A colour they named is used in every direction: as the ground's colour in one, as the accent in the next.
    const own = w.hues?.length && pins.accent === undefined ? w.hues[i % w.hues.length] : undefined;
    if (hue === undefined && own !== undefined && i % 2 === 0) hue = own;
    if (hue === undefined) {
      const cand = Array.from({ length: 40 }, () => Math.floor(rand() * 360));
      const val = (h) => (inRut(h, ruts) ? -200 : 0) + (hueName(h) === rutHue ? -120 : 0) + (h >= 268 && h <= 322 ? -150 : 0) + (w.not?.some((x) => hueDist(x, h) < 28) ? -260 : 0) + (market && inRut(h, [SIDES]) ? -400 : 0) // violet is never dealt, only pinned
        + Math.min(...[...hues, ...recent.slice(0, 3).map((e) => e.hue).filter((x) => x !== undefined)].map((x) => hueDist(x, h)), 90)
        + (h > 55 && h < 125 && ['deep', 'white-ink'].includes(ground.id) ? -120 : 0) // dark yellow is mud
        // A pale or mid ground in the yellow-to-clay band is the cream reflex whatever we call it.
        + (h > 40 && h < 122 && ['pale', 'mid', 'two-ground'].includes(ground.id) ? -120 : 0);
      hue = cand.map((h) => [val(h) + rand() * 25, h]).sort((p, q) => q[0] - p[0])[0][1];
    }
    roll(`accent${i}`);
    let accent = pins.accent ?? (own !== undefined && hue !== own ? own : undefined);
    if (accent === undefined) {
      const turn = [150, 180, 210, 95, 265][Math.floor(rand() * 5)];
      accent = (hue + turn) % 360;
      for (let k = 0; k < 14 && (inRut(accent, ruts) || (market && inRut(accent, [SIDES])) || (accent >= 268 && accent <= 322) || w.not?.some((x) => hueDist(x, accent) < 28)); k++) accent = (accent + 25) % 360;
    }
    hues.push(hue);
    taken.voice.add(voice.id); taken.cls.add(voice.class); taken.ground.add(ground.id); taken.surface.add(ground.surface);
    taken.comp.add(comp.id); taken.move.add(move.id); taken.shape.add(shape.id); taken.motion.add(motion.id);
    const { tokens, pairs } = palette(ground, hue, accent);
    // How many colours is dealt too: an equal chance for few and many, and never the same answer three times.
    roll(`scheme${i}`);
    const scheme = pins.colours ? pinned(SCHEMES, String({ 1: 'one', 2: 'pair', 3: 'chord', 5: 'full' }[pins.colours] ?? pins.colours), 'colours') : pick(loved(SCHEMES, w.schemes), 'colours', taken.scheme);
    roll(`make${i}`);
    const made = pins.make ? pinned(MAKES, pins.make, 'make') : pick(w.makes?.length ? loved(MAKES, w.makes) : MAKES.filter((m) => m.deal), 'make', taken.make, (m) => (m.id === 'lit' ? (lch(tokens.ground).l < 0.5 ? 1.5 : -9) : 0)); taken.make.add(made.id);
    taken.scheme.add(scheme.id); const set = colours(scheme, hue, accent, tokens, rand);
    const raw = ground.make(hue, accent), was = [['accent', raw.accent], ['field', raw.field]].filter(([, c]) => c && unmud(c).h !== c.h).map(([n, c]) => `${n} asked for hue ${Math.round(c.h)}; dark enough to read, that is olive or mud, so it became ${unmud(c).h}. For real yellow or amber use it as a bright ground: --pin ground=field,hue=${Math.round(c.h)}`);
    out.push({
      n: i + 1,
      voice: { id: voice.id, class: voice.class, says: voice.voice, display: voice.display.family, body: voice.body.family, loose: [...new Set([voice.display.family, voice.body.family])].filter((x) => LOOSE_FIGURES.has(x)), set: voice.set, css: fontUrl(voice) },
      ground: { id: ground.id, name: ground.name, says: ground.say, surface: ground.surface, hue, hueName: hueName(hue), accentHue: accent, tokens, pairs, moved: was },
      colours: { id: scheme.id, name: scheme.name, says: scheme.say, set },
      composition: { id: comp.id, name: comp.name, says: comp.say, phone: comp.phone, failsWhen: comp.fails },
      move: { id: move.id, says: move.say, failsWhen: move.fails }, motion: { id: motion.id, says: motion.say }, shape, make: { id: made.id, name: made.name, says: made.says },
    });
  }
  // Parts borrowed from named references: colour from one, motion from another. The rest is still dealt.
  const lent = !asked && b.likes ? Object.fromEntries(Object.entries(b.likes).filter(([p]) => !{ colour: pins.ground || pins.colours, type: pins.voice, shape: pins.shape }[p])) : {};
  for (const [part, { house: g }] of Object.entries(lent)) {
    const h = part === 'colour' && (pins.accent ?? pins.hue) !== undefined ? recolour(g, pins.accent ?? pins.hue) : g, w = asDirection(h);
    for (const d of out) { if (part === 'colour') { d.ground = w.ground; d.colours = { id: 'house', name: 'Their set', says: h.colourUse || 'Their accent, on their ground.', set: (h.colours || []).map((c) => triple(c[0], h.light)), dark: h.dark && (h.colours || []).map((c) => triple(c[1] ?? c[0], h.dark)) }; } if (part === 'type') { d.voice = w.voice; d.text = w.text; } if (part === 'shape') d.shape = w.shape; if (part === 'motion') d.motion = w.motion; }
  }
  if (home) for (const d of out) {
    const own = home.colours || [], n = pins.colours ? { one: 1, pair: 2, neighbours: 3, chord: 3, full: 5 }[pins.colours] ?? Number(pins.colours) : own.length;
    d.colours = { id: 'house', name: 'Their set', says: home.colourUse || 'Their colours, one kind of thing each.', set: own.slice(0, n).map((c) => triple(c[0], home.light)), dark: home.dark && own.slice(0, n).map((c) => triple(c[1] ?? c[0], home.dark)) };
    d.voice = lived.voice; d.ground = lived.ground; d.motion = lived.motion; d.shape = lived.shape; d.text = lived.text; if (!pins.make) { const m = MAKES.find((x) => x.id === (HOUSE_MAKE[home.id] || 'flat')); d.make = { id: m.id, name: m.name, says: m.says }; }
    if (home.dark && pins.theme === 'dark') { d.ground = { ...lived.ground, tokens: home.dark, dark: undefined, pairs: pairsOf(home.dark) }; d.colours = { ...d.colours, set: d.colours.dark, dark: undefined }; }
  }
  if (market) for (const d of out) d.market = market;
  return {
    subject, mode, material, manner: m, ...(market && { market }), round, tags: [...tags], use: useOf(subject), lent: Object.fromEntries(Object.entries(lent).map(([p, v]) => [p, v.id])),
    ...(home && { house: { id: home.id, name: home.name, how: b.house || pins.house ? 'asked for' : 'named in the brief', recoloured: theirs !== lch(home.light.accent).h, known: home.known, lazy: home.lazy, better: home.better, moves: home.moves, never: home.never, ours: home.ours, from: home.from } }),
    rut: home ? [`the lazy ${home.name.split(',')[0]}: ${home.lazy}`] : ruts.length ? ruts.map((r) => r.say) : ['no category reflex on file: name the page this subject always gets, and its predictable opposite, before choosing'],
    directions: out,
    makeItTheirs: [
      'Read every “fails when”. If one is true here, that part is wrong for this subject: pin what works and deal again.',
      'Replace the dealt hue with one you can point to in the subject (an object, a material, a place) and re-deal with it pinned. Keep the dealt hue only if nothing in the subject has a colour.',
      'Swap test: put the nearest competitor’s name on it. If it still works, the idea is a style and not yet a direction.',
      'Name one thing on the first screen that only this subject could show.',
    ],
  };
}

const px = (n) => `${n}px`;
/** The two faces of a dealt voice: a house carries its own. */
export const faceOf = (voice) => voice.face ?? VOICES.find((v) => v.id === voice.id);
/** System names such as -apple-system are keywords and stop working inside quotes. */
export const family = (x) => `${/^(?:-apple-system|system-ui|ui-[\w-]+|sans-serif|serif)$/.test(x.family) ? x.family : `"${x.family}"`}, ${x.fallback}`;
const isDark = (c) => lch(c).l < 0.5;
/** The tokens with the line that loads their typefaces, when there are any to load. */
export const tokensFile = (d) => `${d.voice.css ? `@import url("${d.voice.css}");\n` : ''}${tokensCss(d)}`;
/** Tokens as CSS. The only place a literal colour or family may appear in a build. */
export function tokensCss(d) {
  const { voice, ground, shape } = d;
  const s = voice.set;
  const fallback = faceOf(voice);
  const fam = family; const lived = voice.face && d.motion.press; const beat = lived ? d.motion : null, sp = beat && spring(...beat.spring);
  const k = s.scale ?? 1;
  const step = (min, vw, max) => `clamp(${(min * k).toFixed(3)}rem, ${(vw * k).toFixed(2)}vw + 0.5rem, ${(max * k).toFixed(3)}rem)`;
  return `/* anti-slop-design-pro: direction ${d.voice.id} / ${ground.id} / ${d.composition.id} / ${d.move.id} */
${voice.face ? '/* antislop-allow: reflex-face — this house was asked for, and this is the face it speaks in */\n' : ''}:root {
${Object.entries({ ...ground.tokens, ...colourTokens(d.colours.set, states(ground.tokens)), ...(d.market ? marketTokens(ground.tokens, d.market) : {}) }).map(([n, v]) => `  --${n}: ${v};`).join('\n')}
  --font-display: ${fam(fallback.display)};
  --font-body: ${fam(fallback.body)};
  --display-weight: ${s.weight};
  --display-stretch: ${s.stretch ?? '100%'};
  --display-tracking: ${s.tracking};
  --display-leading: ${s.leading};
${d.text ? d.text.map((x, i) => `  --text-${i + 1}: ${x};`).join('\n') : `  --text-1: 0.875rem;
  --text-2: 1.0625rem;
  --text-3: ${step(1.25, 0.7, 1.625)};
  --text-4: ${step(1.75, 2, 3)};
  --text-5: ${step(2.75, 6.5, 7)};`}
  --radius-control: ${shape.r1};
  --radius-plate: ${shape.r2};
  --border: ${shape.border};
${corners(shape).plain}
  /* the finish */
${finishCss(isDark(ground.tokens.ground))}
${[1, 2, 3, 5, 8, 13, 21].map((m, i) => `  --space-${i + 1}: ${px(m * shape.base)};`).join('\n')}
  --ease-out: ${beat?.out ?? 'cubic-bezier(0.23, 1, 0.32, 1)'};
  --ease-move: ${beat?.move ?? 'cubic-bezier(0.77, 0, 0.175, 1)'};
  --spring: ${sp?.curve ?? 'linear(0, .066, .216, .395, .568, .717, .835, .921, .979, 1.014, 1.032, 1.038, 1.037, 1.032, 1.025, 1.018, 1.012, 1.007, 1)'};
  --t-press: ${beat?.press ?? 130}ms;
  --t-small: ${beat?.small ?? 170}ms;
  --t-panel: ${beat?.panel ?? 260}ms;
  --t-spring: ${sp?.ms ?? 380}ms;
${d.make && d.make.id !== 'flat' ? `  /* buttons: ${d.make.name.toLowerCase()} */\n${makeVars(MAKES.find((m) => m.id === d.make.id))}\n` : ''}}
${corners(shape).smooth}@media (prefers-reduced-transparency: reduce) { :root { --glass: rgb(0 0 0/.84); --glass-blur: none; --frost: var(--surface); --frost-blur: none; } }
@media (prefers-reduced-motion: reduce) {
  :root { --t-press: 0ms; --t-small: 0ms; --t-panel: 0ms; --t-spring: 0ms; }
}
${ground.dark ? `:root { color-scheme: light dark; }
@media (prefers-color-scheme: dark) {
  :root {
${Object.entries({ ...ground.dark, ...colourTokens(d.colours.dark || [], states(ground.dark)), ...(d.market ? marketTokens(ground.dark, d.market) : {}) }).map(([n, v]) => `    --${n}: ${v};`).join('\n')}
${finishCss(true)}
  }
}
` : isDark(ground.tokens.ground) ? ':root { color-scheme: dark; }\n' : ''}`;
}
