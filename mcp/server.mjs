// One server, two shapes. Local (stdio): may read the project and open a browser. Hosted (http): only ever sees
// what the caller sends, so it can be public without exposing anything.
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { hosted, INSTRUCTIONS, chapterNote } from './hosted.mjs';
import { VERSION } from '../skills/anti-slop-design-pro/scripts/lib/version.mjs';
import { lch } from '../skills/anti-slop-design-pro/scripts/lib/color.mjs';
import { LOOKS, askQuestions, parseAnswers, tidy, missing, briefText, wantsOf } from '../skills/anti-slop-design-pro/scripts/lib/ask.mjs';
import { direct, tokensFile, MODES, MATERIALS } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { directText } from '../skills/anti-slop-design-pro/scripts/lib/text.mjs';
import { SCHEMES } from '../skills/anti-slop-design-pro/scripts/lib/scheme.mjs';
import { trade, tradesOf, tradeText, tradesList } from '../skills/anti-slop-design-pro/scripts/lib/world.mjs';
import { MANNERS, mannerOf, mannerText } from '../skills/anti-slop-design-pro/scripts/lib/manner.mjs';
import { USES, use, useText, usesList } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';
import { MAKES, make, makesList, makeText as buttonText } from '../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { sheet } from '../skills/anti-slop-design-pro/scripts/lib/sheet.mjs';
import { HEROES, hero, heroText, heroesList, makeText } from '../skills/anti-slop-design-pro/scripts/lib/heroes.mjs';
import { HOUSES, house, houseText } from '../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { components, component, findText, kindsText, picturesNote } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { FORMS, port, portText } from '../skills/anti-slop-design-pro/scripts/lib/ports.mjs';
import { boardHtml } from '../skills/anti-slop-design-pro/scripts/lib/board.mjs';
import { RULES, FAMILY } from '../skills/anti-slop-design-pro/scripts/lib/rules.mjs';
import { lintSource } from '../skills/anti-slop-design-pro/scripts/lib/lint.mjs';
import { report, verdict } from '../skills/anti-slop-design-pro/scripts/lib/verdict.mjs';
import { VOICES } from '../skills/anti-slop-design-pro/scripts/lib/voices.mjs';
import { GROUNDS } from '../skills/anti-slop-design-pro/scripts/lib/grounds.mjs';
import { COMPOSITIONS } from '../skills/anti-slop-design-pro/scripts/lib/compositions.mjs';

const SKILL = new URL('../skills/anti-slop-design-pro/', import.meta.url);
const GUIDES = {
  workflow: ['SKILL.md', 'The whole method, start to finish. Read this first.'],
  idea: ['references/idea.md', 'Finding the idea, testing it, and what to take from a reference.'],
  look: ['references/look.md', 'What makes a page look unfinished, as a list to go down with the pictures open.'],
  checkup: ['references/checkup.md', 'What the full checkup tries, and how to work through its report.'],
  craft: ['references/craft.md', 'Type, colour, space, picture and motion, with numbers.'],
  copy: ['references/copy.md', 'Words: headlines, buttons, proof, errors, and what gives generated copy away.'],
  motion: ['references/motion.md', 'Motion: when, how fast, springs, choreography, recipes with code, and the lazy version of each.'],
  ux: ['references/ux.md', 'UX: flows, forms, feedback, errors, navigation, trust, and a ten-minute test.'],
  feedback: ['references/feedback.md', 'What people mean by “make it pop”, “cleaner”, “more premium”: what to change first and what not to.'],
  uses: ['references/uses.md', '21 kinds of page and screen: the visitor’s questions, what the first screen owes them, good solutions that differ, what goes wrong, with sources.'],
  charts: ['references/charts.md', 'Charts: which form answers which question, how to draw it, what happens when people touch it.'],
  frameworks: ['references/frameworks.md', 'Taking the parts and tokens into React, Next, Vue, Svelte, Astro, React Native and Flutter.'],
  heroes: ['references/heroes.md', 'First screens: fourteen ideas, what each needs, how it is built, how it fails, and the steps to make one nobody has.'],
  buttons: ['references/buttons.md', 'Buttons: what holds for all of them, with evidence, and eight things a button can be made of.'],
  houses: ['references/houses.md', 'Apple, iOS, macOS, Google, Microsoft, IBM, GitHub, Atlassian and Adobe: what each is known for, its values, its lazy copy.'],
  apple: ['references/apple.md', 'SwiftUI and Apple platforms: both generated looks, Liquid Glass, the floor, craft numbers.'],
  product: ['references/product.md', 'Apps, dashboards, tables, forms, states, AI and agent interfaces.'],
  critique: ['references/critique.md', 'How to judge a page that already passes.'],
  conflicts: ['references/conflicts.md', 'Where good sources disagree, and what each rule does when overdone.'],
  tells: ['references/tells.md', 'Every rule with its reason, fix and exception.'],
  hand: ['references/hand.md', 'All voices, grounds, compositions and moves.'],
  improve: ['../anti-slop-improve/SKILL.md', 'Keeping the kit ahead of the model that uses it: calibrate, change one thing, prove it blind.'],
};
const cache = {};
const guide = (k) => (cache[k] ??= readFileSync(new URL(GUIDES[k][0], SKILL), 'utf8').replace(/^---\n[\s\S]*?\n---\n+/, ''));
const say = (t, structuredContent) => ({ content: [{ type: 'text', text: t }], ...(structuredContent ? { structuredContent } : {}) });
const TOOLS = ['ask', 'direct', 'use', 'sites', 'hero', 'buttons', 'house', 'component', 'board', 'lint', 'rules', 'guide'].map((t) => `antislop_${t}`); // what a connector has
const ids = (l) => l.map((x) => x.id).join(', ');

const Brief = {
  subject: z.string().min(12).max(2000).describe('One or two sentences: what it is, who it is for, what they come to do'),
  mode: z.enum(Object.keys(MODES)).default('persuade').describe('persuade: visitor decides. operate: gets work done. read: understands. experience: is inside the work'),
  material: z.array(z.enum(MATERIALS)).min(1).default(['words']).describe('What really exists, most important first. Do not list photographs you do not have'),
  tags: z.array(z.string().max(40)).max(12).optional().describe('Extra leanings, such as loud, civic, craft, night, bilingual'),
  house: z.enum(HOUSES.map((h) => h.id)).optional().describe('Work in this company’s design system, when the person asks for its look: its colours, type, corners and motion. Set pins.hue for their own colour inside it'),
  manner: z.enum(MANNERS.map((m) => m.id)).optional().describe('How a website of this type is shown. Leave out: the type decides. ' + MANNERS.map((m) => `${m.id}: ${m.for}`).join('. ')),
  round: z.number().int().min(0).max(999).default(0).describe('Raise by one for a fresh deal on the same brief'),
  count: z.number().int().min(1).max(5).default(3),
  pins: z.object({
    voice: z.enum(VOICES.map((v) => v.id)).optional(), ground: z.enum(GROUNDS.map((g) => g.id)).optional(), composition: z.enum(COMPOSITIONS.map((c) => c.id)).optional(), move: z.string().optional(),
    hue: z.number().min(0).max(360).optional().describe('OKLCH hue taken from something real in the subject'), accent: z.number().min(0).max(360).optional(),
    colours: z.enum(SCHEMES.map((s) => s.id)).optional().describe(`How many colours the page has. ${SCHEMES.map((s) => `${s.id}: ${s.say}`).join(' ')}`),
  }).optional().describe('Anything the person already decided. The rest is dealt around it'),
};

const ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48dGl0bGU+T24gUHVycG9zZTwvdGl0bGU+PHN0eWxlPnBhdGh7ZmlsbDojMTIxNzFkfUBtZWRpYShwcmVmZXJzLWNvbG9yLXNjaGVtZTpkYXJrKXtwYXRoe2ZpbGw6I2ZmZn19PC9zdHlsZT48cGF0aCBmaWxsPSIjMTIxNzFkIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yIDUwYTQ4IDQ4IDAgMSAwIDk2IDBhNDggNDggMCAxIDAgLTk2IDB6TTI2LjM2IDQzLjY0YTMwIDMwIDAgMSAwIDYwIDBhMzAgMzAgMCAxIDAgLTYwIDB6Ii8+PGNpcmNsZSBmaWxsPSIjZjA1MDNmIiBjeD0iNTYuMzYiIGN5PSI0My42NCIgcj0iMjEiLz48L3N2Zz4='; // docs/img/brand/favicon.svg
export function createServer({ local = false, project } = {}) {
  const text = (t, more) => say(local ? t : hosted(t), more); // what is handed over as code goes through say, untouched
  const server = new McpServer({ name: 'anti-slop-design-pro', title: 'On Purpose', version: VERSION, websiteUrl: 'https://onpurpose.mrchartist.com', icons: [{ src: ICON, mimeType: 'image/svg+xml', sizes: ['any'] }] }, {
    instructions: !local ? INSTRUCTIONS : 'Design direction and checks for anything a person will look at. For a new website, first ask (antislop_ask): what kind of site, for whom, which looks they love; when it is finished, last of all, antislop_checkup on the whole of it. Who to study in their trade: antislop_sites. Before designing, in every project: research who uses this, for what, and what five real examples of the same use do, with sources; keep it in .antislop/research.md and start later pages from it. No new design before that. Ask the person for one to three references (Apple, Google, YouTube, any site or picture) and which part of each they like; keep each with antislop_like. antislop_use says what each kind of page owes its visitor. New page: antislop_guide workflow, write three directions of your own out of physical things in the subject\'s world, then antislop_direct as a challenger, take working parts from antislop_component, build, then antislop_look (or antislop_lint when there is no browser). Existing page: start with the check. “Like Apple” or any company: antislop_house, then house in antislop_direct. Colours: as many as the subject needs, never one by default. The rules record old habits, not a limit. Three looks to avoid: the generated default, the cream-serif-terracotta costume that replaced it, and the poster of flat bright blocks with one wide heavy sans. The person\'s own wishes beat every rule here except the floor.',
  });
  if (!local) { const add = server.registerTool.bind(server); server.registerTool = (name, about, run) => add(name, about, async (...a) => { try { return await run(...a); } catch (e) { throw new Error(hosted(e.message)); } }); }
  const readOnly = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };

  server.registerTool('antislop_ask', {
    title: 'Ask before designing', description: `The questions to put to the person before any design, in one message with choices: what kind of website, who comes and for what, which looks they love (${LOOKS.map((l) => l.id).join(', ')}), how much it should move, light or dark, colours, pages, what exists. ${local ? 'Leave everything out to get the questions still open. Send answers to keep them in the project: antislop_direct and antislop_checkup then work from them.' : 'Send what they answered as answers to have it read back; then pass the same text to antislop_direct as answers.'}`,
    inputSchema: z.object({ answers: z.string().max(4000).optional().describe('Their answers, as “kind: local; who: …; love: glass, soft; motion: small; theme: light; colours: green; hate: purple; pages: home, prices; have: photos, data”. The text the picker page copies works as it is'), about: z.string().max(400).optional().describe('What is already known, to guess the kind and offer fitting references') }), annotations: { readOnlyHint: !local, destructiveHint: false, openWorldHint: false },
  }, async ({ answers, about }) => { if (project) return text(project.ask(answers, about)); if (!answers) return text(askQuestions(null, about).replace(/ Easier for them:.*$/m, '').replaceAll('antislop ask save', 'antislop_direct with answers:')); const { brief, notes } = tidy(parseAnswers(answers)), left = missing(brief); return text([briefText(brief), ...notes, left.length ? `Still to ask: ${left.map((q) => q.ask).join(' ')}` : ''].filter(Boolean).join('\n\n')); });

  server.registerTool('antislop_direct', {
    title: 'Deal design directions',
    description: 'Deals up to five design directions that are far apart: typefaces, a solved colour palette, a first-screen composition for desktop and phone, one signature move, motion and shape. Also names the page this subject always gets, so it can be avoided. Use before designing anything new. Pick one, replace its hue with one from the subject (pins.hue), then call again with css set to get tokens.',
    inputSchema: z.object({ ...Brief, answers: z.string().max(4000).optional().describe('What the person answered to antislop_ask, as one text. Inside a project, kept answers are used without this'), css: z.number().int().min(1).max(5).optional().describe('Return this direction as CSS tokens instead. Send the same brief as before'), used: z.array(z.object({ voice: z.string().optional(), ground: z.string().optional(), colours: z.string().optional(), composition: z.string().optional(), move: z.string().optional(), hue: z.number().optional() })).max(6).optional().describe('What recent pages used, newest first, so it is not dealt again') }),
    annotations: readOnly,
  }, async ({ css, used, answers, ...b }) => {
    const told = answers ? tidy(parseAnswers(answers)).brief : project?.brief() ?? null;
    const r = direct({ ...b, manner: b.manner ?? told?.manner, trade: told?.trade, kind: told?.kind, wants: wantsOf(told, (hex) => lch(hex).h), house: b.house ?? project?.design(), likes: project?.worn() }, used ?? project?.readLog() ?? []);
    if (css) { const d = r.directions[css - 1]; if (!d) throw new Error(`Only ${r.directions.length} directions were dealt.`); return say(tokensFile(d)); }
    return text((told ? `${briefText(told)}\n\n` : 'Nobody has asked yet what kind of website this is and which looks they love: antislop_ask.\n\n') + (project ? project.researchBrief() : '') + directText(r));
  });

  server.registerTool('antislop_use', {
    title: 'What a kind of page needs', description: `For ${USES.map((u) => u.name.toLowerCase()).join(', ')}: the visitor’s questions, what the first screen owes them, three good ways to do it, what goes wrong with evidence, states people forget, and whose work to study. Use before designing any of these.`,
    inputSchema: z.object({ kind: z.string().max(200).optional().describe('An id such as booking, or a sentence about the page. Leave out for the list') }), annotations: readOnly,
  }, async ({ kind }) => { if (!kind) return text(usesList()); let notes = ''; try { notes = `${useText(use(kind))}\n\n`; } catch (e) { notes = 'There are no notes on this kind of page yet. Its manner is known:\n\n'; } return text(`${notes}The manner for it: ${mannerText(mannerOf(kind))}`); });
  server.registerTool('antislop_sites', {
    title: 'Who to study in a trade', description: 'The leading sites of 330 trades across the world, with India and other regions, from charting (TradingView), brokers (Groww, Robinhood), quick commerce (Instamart, Blinkit) and phones (Apple, Samsung) to hospitals, farms and city halls: what to look at in each, what everybody in the trade does, what only the best do. Use before researching or designing anything for a business, and to offer the person sites they might like.',
    inputSchema: z.object({ trade: z.string().max(200).optional().describe('In any words: “charting platform”, “sell old phones”, or a sentence about the project. Leave out for the whole list'), country: z.string().length(2).optional().describe('Two letters, such as IN: that country’s sites come first') }), annotations: readOnly,
  }, async ({ trade: q, country }) => { if (!q) return text(tradesList()); const t = trade(q), more = tradesOf(q, 4).filter((x) => x.id !== t.id); return text(`${tradeText(t, { land: country?.toUpperCase() })}${more.length ? `\n\nClose to it: ${more.map((x) => `${x.name} (${x.id})`).join(', ')}` : ''}`); });
  server.registerTool('antislop_hero', {
    title: 'First screens worth making', description: 'Ideas for a first screen that is not the centred headline with two buttons: why each works, what it needs, how to build it, how it fails, and a working one to take apart. Use before drawing any landing page or hero. “new” gives the steps for making one nobody has.',
    inputSchema: z.object({ name: z.enum(['new', ...HEROES.map((h) => h.id)]).optional().describe('Leave out for the list') }), annotations: readOnly,
  }, async ({ name }) => text(!name ? heroesList() : name === 'new' ? makeText() : heroText(hero(name))));
  server.registerTool('antislop_buttons', {
    title: 'What a button is made of', description: `Eight makes for buttons, switches and thumbs (${MAKES.map((m) => m.id).join(', ')}), each as CSS worked out from the project’s own tokens: when it suits, how it goes wrong, and the code. “sheet” gives every level in every state as HTML, to put on a page and check. Use when buttons look plain, unfinished or unclear, or when someone asks for glass, soft, 3D or glossy buttons.`,
    inputSchema: z.object({ name: z.enum(['sheet', ...MAKES.map((m) => m.id)]).optional().describe('Leave out for the list') }), annotations: readOnly,
  }, async ({ name }) => text(!name ? makesList() : name === 'sheet' ? sheet() : buttonText(make(name))));
  server.registerTool('antislop_house', {
    title: 'Look up a company’s design language', description: `The design systems of ${HOUSES.map((h) => h.name.split(',')[0]).join(', ')}: colours light and dark, type, corners, motion, what each is known for, its lazy copy, and what to do instead. Use when someone asks for “Apple style”, “like Google” and so on, then pass the id as house to antislop_direct.`,
    inputSchema: z.object({ id: z.enum(HOUSES.map((h) => h.id)).optional().describe('Leave out to list them') }), annotations: readOnly,
  }, async ({ id }) => text(id ? houseText(house(id)) : HOUSES.map((h) => `${h.id}: ${h.name}. ${h.says}`).join('\n')));

  server.registerTool('antislop_component', {
    title: 'Get a finished part', description: `Working parts with all their states, keyboard use, motion and reduced motion, dressed only by the tokens antislop_direct prints. ${components().length} of them: first find (“compare prices”, “choose a size”), then take one by id before writing your own; replace its sample content.`,
    inputSchema: z.object({ find: z.string().max(120).optional().describe('What people do with it, in a few words. Gives the parts that fit, with their ids'), id: z.string().max(60).optional().describe('The part itself. Leave out both for the kinds there are'), as: z.enum(FORMS).optional().describe('The framework of the project: the part comes as component files for it, with ids of its own per copy and a clean stop. Leave out for plain HTML'), js: z.boolean().optional().describe('With react or solid: plain JavaScript, no types') }), annotations: readOnly,
  }, async ({ find, id, as, js }) => (id && !as ? say : text)(!id && find ? findText(find) : id && as ? portText([port(id, as, { js })]) : id ? component(id).src + picturesNote(component(id)) : kindsText()));

  server.registerTool('antislop_board', {
    title: 'Draw the directions',
    description: `Draws the same dealt directions as real first screens with your real words, so they can be compared by eye. Send the same brief as antislop_direct. ${local ? 'Returns a picture when a browser is available, otherwise HTML.' : 'Returns one HTML document to save or show.'}`,
    inputSchema: z.object({ ...Brief, content: z.object({ name: z.string().max(80), claim: z.array(z.string().max(80)).min(1).max(4).describe('The headline, broken into lines by sense'), lede: z.string().max(300), action: z.string().max(60), picture: z.string().max(160).describe('What the photograph would show'), facts: z.array(z.tuple([z.string().max(60), z.string().max(40)])).max(8).describe('[label, value] pairs. Only true ones') }).partial().describe('Real content. Gaps are filled with visible placeholders') }),
    annotations: readOnly,
  }, async ({ content, ...b }) => {
    const r = direct(b, project?.readLog() ?? []); const html = boardHtml(r, content);
    if (project) { const png = await project.picture(html).catch(() => null); if (png) return { content: [{ type: 'text', text: r.directions.map((d) => `${d.n}. ${d.voice.display}, ${d.ground.name}, ${d.composition.name}`).join('\n') }, { type: 'image', data: png, mimeType: 'image/png' }] }; }
    return say(html);
  });

  server.registerTool('antislop_lint', {
    title: 'Check source code',
    description: `Reads interface source (HTML, CSS, JSX, TSX, Vue, Svelte, Astro) and reports three things: what is broken for a real person, how far it has drifted toward generated defaults, and how far toward the anti-slop costume. Does not render. ${local ? 'Give code, or paths in the project. Prefer antislop_look when the page can be opened.' : 'Give the code itself.'}`,
    inputSchema: z.object({ code: z.string().max(600_000).optional(), filename: z.string().max(200).default('page.html').describe('Sets the language by its extension'), ...(local ? { paths: z.array(z.string()).max(50).optional().describe('Files or folders to read instead of code') } : {}) }),
    annotations: readOnly,
  }, async ({ code, filename, paths }) => {
    if (paths?.length && project) return text(project.lint(paths));
    if (!code) throw new Error(local ? 'Give code or paths.' : 'Give the code to check.');
    const f = lintSource(code, filename); return text(report(f, filename, verdict(f)));
  });

  server.registerTool('antislop_rules', {
    title: 'Look up a rule',
    description: 'Explains rules: what gives it away, why, the fix, and when it is fine. Search by rule name, by family (default, costume, floor) or by any word.',
    inputSchema: z.object({ query: z.string().max(80).describe('For example eyebrow, costume, contrast') }), annotations: readOnly,
  }, async ({ query }) => {
    const q = query.toLowerCase().trim(); const exact = RULES.filter((r) => r.id === q || r.family === q || r.layer === q);
    const hit = exact.length ? exact : RULES.filter((r) => q.split(/\s+/).every((w) => `${r.id} ${r.tell} ${r.why} ${r.fix}`.toLowerCase().includes(w)));
    if (!hit.length) return text(`No rule mentions "${query}". Rules: ${ids(RULES)}`);
    return text(hit.map((r) => `${r.id} (${FAMILY[r.family]}${r.weight ? `, weight ${r.weight}` : ''})\n${r.tell}\nWhy: ${r.why}\nFix: ${r.fix}${r.earned ? `\nFine if: ${r.earned}` : ''}`).join('\n\n'));
  });

  server.registerTool('antislop_guide', {
    title: 'Read the guide',
    description: `Returns one chapter of the method. ${Object.entries(GUIDES).map(([k, [, d]]) => `${k}: ${d}`).join(' ')}`,
    inputSchema: z.object({ chapter: z.enum(Object.keys(GUIDES)) }), annotations: readOnly,
  }, async ({ chapter }) => say((local ? '' : chapterNote(TOOLS)) + guide(chapter)));

  if (project) {
    server.registerTool('antislop_look', {
      title: 'Look at the built page',
      description: 'Opens a file or address in a real browser at desktop and phone size, measures it, and returns the report with screenshots. Finds what source cannot show: real contrast, sideways scroll, text touching the edge, repeated layouts, colours as painted. Look at the pictures before the report. Needs Playwright.',
      inputSchema: z.object({ target: z.string().describe('File path or http(s) address, such as http://localhost:3000'), pictures: z.boolean().default(true), plain: z.string().max(4000).optional().describe('The facts a stranger needs, one a line: what it is, for whom, what they get, the price, the action. The report then says which cannot be seen without scrolling') }), annotations: { readOnlyHint: true, openWorldHint: true },
    }, async ({ target, pictures, plain }) => project.look(target, pictures, plain));
    server.registerTool('antislop_flow', {
      title: 'The way from a wish to a finished site', description: 'Eleven steps with a gate each: ask, collect, decide, idea, outline, parts, build, check, details, read, keep. Without arguments: where this project is, what is missing before the next step, and which question of real people is answered in which section. do: plan starts the outline (subject, pages) or shows it; parts holds the library against every section; give prints the brief for one worker (name: research, research/users, parts, home/prices, home, check, read); ok marks a section as looked at; try and keep test a part (name: a file or an id) and add it to the project’s library.',
      inputSchema: z.object({ do: z.enum(['where', 'plan', 'parts', 'give', 'ok', 'try', 'keep']).optional(), name: z.string().max(300).optional(), subject: z.string().max(400).optional(), pages: z.array(z.string().max(40)).max(20).optional() }), annotations: { readOnlyHint: false, openWorldHint: false },
    }, async (e) => text(await project.flow(e)));
    server.registerTool('antislop_keep', {
      title: 'Keep what works', description: 'For editing a page that already works. Call before the edit: it remembers every word, look and place, and presses each button to see what it does. Call again with after: true: it says what is broken now, and what changed that nobody asked for. Needs Playwright; buttons are pressed only on local pages, and nothing is sent.',
      inputSchema: z.object({ page: z.string().max(400).describe('Address or path of the page'), after: z.boolean().optional().describe('True after the edit'), asked: z.string().max(200).optional().describe('CSS selector of the part that was meant to change; several with commas'), words: z.string().max(400).optional().describe('Words that were meant to change wherever they are, such as an old price; several with |') }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    }, async ({ page, after, asked, words }) => text(await (after ? project.kept(page, asked, words) : project.keep(page))));
    server.registerTool('antislop_match', {
      title: 'Same product?', description: 'Lists every colour, typeface and corner on a page that is not in the project’s DESIGN.md, with where it is used and the nearest one that is. Use after adding a page to an existing product. Needs Playwright.',
      inputSchema: z.object({ page: z.string().max(400), file: z.string().max(200).optional().describe('Default DESIGN.md') }), annotations: { readOnlyHint: true, openWorldHint: true },
    }, async ({ page, file }) => text(await project.match(page, file)));
    server.registerTool('antislop_like', {
      title: 'Keep a reference', description: 'Keeps a site, company or picture the person likes: photographs it at desktop and phone size, reads its colours, type, corners and motion, and remembers which part to take. antislop_direct then uses it. With no name, lists what is kept, or what to ask the person. Needs Playwright.',
      inputSchema: z.object({ what: z.string().max(400).optional().describe('apple, youtube, an address, or a path to a picture'), take: z.string().max(80).optional().describe('colour, type, shape, motion, layout, feel; several with commas. Leave out for all'), why: z.string().max(300).optional().describe('What they said they like') }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    }, async (e) => project.like(e));
    server.registerTool('antislop_pictures', {
      title: 'Find a real picture', description: 'Finds photographs, museum objects, prints and space pictures that are free to use (CC0 or public domain) and returns them side by side to look at. Choose with your eyes, then call again with take to save the large one with its credit, and cut to lift the subject off its background. Use before drawing, generating or leaving a grey box.',
      inputSchema: z.object({ words: z.string().max(120).optional().describe('One to three plain words: “lighthouse”, “marble head”'), from: z.enum(['photos', 'commons', 'met', 'chicago', 'cleveland', 'nasa']).optional().describe('photos, commons: photographs. met, chicago, cleveland: museums. nasa: space'), take: z.string().max(200).optional().describe('An id from the last search'), as: z.string().max(60).optional().describe('File name for it'), cut: z.string().max(400).optional().describe('Path of a picture to cut out') }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    }, async (e) => project.pictures(e));
    server.registerTool('antislop_adopt', {
      title: 'Read a site’s theme', description: 'Opens any site or file and returns its theme by role: colours light and dark (repaired to be readable), type, corners, spacing and motion. Give save to keep it in the project, then use the name as house on the command line. Take the system, never the name, logo, words or pictures. Needs Playwright.',
      inputSchema: z.object({ target: z.string(), save: z.string().max(40).optional() }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    }, async ({ target, save }) => text(await project.adopt(target, save)));
    server.registerTool('antislop_stress', {
      title: 'Stress the page', description: 'Opens the page from 320 to 1920px, with long words, and with text at 200%, and lists what overflows, is cut off or collides. Run before calling a page done. Needs Playwright.',
      inputSchema: z.object({ target: z.string() }), annotations: { readOnlyHint: true, openWorldHint: true },
    }, async ({ target }) => text(await project.stress(target)));
    server.registerTool('antislop_checkup', {
      title: 'Check the finished website', description: 'The last step, once the website is complete. Opens every page of it at desktop and phone size and really uses every component: points, taps, tabs, opens and closes menus and dialogs, sends forms empty, moves sliders, follows links, loads pictures; then looks, stresses, and holds the site against what the person answered. Returns what to mend, worst first, and writes a report with pictures. Fix, then run again until nothing is left to mend. Needs Playwright; takes from ten seconds to a few minutes. Nothing is sent, and buttons on a live site are pressed only with mine: true.',
      inputSchema: z.object({ target: z.string().max(400).describe('Its address, such as http://localhost:3000, or its folder'), pages: z.number().int().min(1).max(60).optional().describe('Most pages to open; default 12'), mine: z.boolean().optional().describe('True when a live site belongs to the person and its buttons may be pressed'), as: z.tuple([z.string().max(120), z.string().max(120)]).optional().describe('Name and password of a practice account, to check the pages behind the sign-in as well. Never a real person’s account. An account the page itself prints is used without asking') }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    }, async (e) => project.checkup(e));
    server.registerTool('antislop_live', {
      title: 'Let them point at it', description: 'The person points at a part of their own running page, writes what should change, and sees the answer in the same place. “open” gives the address to hand them. “next” waits for what they ask and says what, which part, and in which file. “done” with one line tells them it is finished; “ways” puts two to five versions of the part on the page to flip through. Go round: next, change it, done, next. Only pages on this computer.',
      inputSchema: z.object({ do: z.enum(['open', 'next', 'done', 'ways']), target: z.string().max(400).optional().describe('open: a page, a folder, or the dev server, such as http://localhost:3000'), n: z.number().int().min(1).optional().describe('done, ways: the number of the request'), note: z.string().max(300).optional().describe('done: what is different now, one line'), files: z.array(z.string().max(400)).max(5).optional().describe('ways: files that hold only the part’s markup'), names: z.array(z.string().max(60)).max(5).optional().describe('ways: a short name for each') }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    }, async (e) => text(await project.live(e)));
    server.registerTool('antislop_log', {
      title: 'Remember a choice', description: 'Records which voice, ground, composition, move and hue a finished page used (.antislop/log.json in the project), so the next deal avoids them. With no page, lists what is recorded.',
      inputSchema: z.object({ page: z.string().max(120).optional(), voice: z.string().optional(), ground: z.string().optional(), colours: z.string().optional(), composition: z.string().optional(), move: z.string().optional(), hue: z.number().optional(), why: z.string().max(300).optional() }), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    }, async (e) => { if (e.page) { project.addLog(e); return text(`Logged ${e.page}.`); } const l = project.readLog(); return text(l.length ? JSON.stringify(l, null, 2) : 'Nothing logged in this project yet.'); });
  }

  for (const [k, [, description]] of Object.entries(GUIDES)) server.registerResource(`guide-${k}`, `antislop://guide/${k}`, { title: `Anti-slop: ${k}`, description, mimeType: 'text/markdown' }, async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: (local ? '' : chapterNote(TOOLS)) + guide(k) }] }));

  server.registerPrompt('design', { title: 'Design something new', description: 'Direction first, then build, then check by eye and by measurement.', argsSchema: z.object({ what: z.string().describe('What to design, for whom, and what they come to do') }) },
    async ({ what }) => ({ messages: [{ role: 'user', content: { type: 'text', text: `Design this: ${what}\n\nRead antislop_guide chapter "workflow" and follow it. Research the users and uses first${local ? ', or start from .antislop/research.md if it is there' : ''}. Then list the real material and ask me for the one missing thing that would help most, if any. Deal with antislop_direct, choose one direction and tell me why in a sentence, build it, then check it${local ? ' with antislop_look and antislop_stress' : ' with antislop_lint'} and fix what you find.` } }] }));
  server.registerPrompt('critique', { title: 'Critique a page', description: 'What is wrong, deepest problem first.', argsSchema: z.object({ target: z.string().describe(local ? 'File path or address' : 'The page: paste its code, or describe the attached screenshot') }) },
    async ({ target }) => ({ messages: [{ role: 'user', content: { type: 'text', text: `Critique this: ${target}\n\nRead antislop_guide chapter "critique". ${local ? 'Open it with antislop_look and judge the pictures before the report.' : 'Check any code with antislop_lint.'} Name the deepest problem first (idea, structure, surface or finish), then at most five changes in the order you would make them. Do not change anything yet.` } }] }));
  server.registerPrompt('improve', { title: 'Improve the kit for this model', description: 'Measure this model’s habits, change one thing, keep it only if it wins blind.', argsSchema: z.object({ problem: z.string().optional().describe('What has been going wrong, if you know') }) },
    async ({ problem }) => ({ messages: [{ role: 'user', content: { type: 'text', text: `Improve the anti-slop kit for the model you are.${problem ? ` What has been going wrong: ${problem}` : ''}\n\nRead antislop_guide chapter "improve" and follow it. Change one thing, prove it on briefs you did not use to find it, judged by someone who does not know which is which, and keep it only if it wins. Report the losses too.` } }] }));
  return server;
}
