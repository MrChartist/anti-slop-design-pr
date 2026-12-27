// What a button is made of. A make is a handful of custom properties, solved from the project's own tokens,
// so every part that has a button wears it and none of them brings its own colour.

const mix = (a, n, b) => `color-mix(in oklab,${a},${b} ${n}%)`;
// Shadows are never neutral grey: they are the page, much darker.
const sh = (n) => `color-mix(in srgb,color-mix(in oklab,var(--ground) 22%,#000) ${n}%,transparent)`;
const li = (n) => `rgb(255 255 255/${n / 100})`;
const line = `0 0 0 1px color-mix(in oklab,var(--ink) 20%,transparent)`;
// The lit side of a pale or a dark surface: that surface, a step lighter, so dark pages do not get white glows.
const lift = (n) => `oklch(from var(--surface) min(1,calc(l + ${n})) c h)`;

/** Every property a make may set. What it leaves out goes back to the plain one. */
export const MAKE_VARS = ['btn-clip', 'btn-in', 'btn-drop', 'btn-bg', 'btn-ink', 'btn-sheen', 'btn-rest', 'btn-over', 'btn-down', 'btn-blur', 'key-bg', 'key-sheen', 'key-rest', 'key-over', 'key-down', 'key-edge', 'key-ink', 'bare-bg'];

// A second button with a face of its own needs its own ink too, whatever it is standing on.
const M = (id, name, o) => ({ id, name, ...o, set: { ...(o.set['key-bg'] && { 'key-ink': 'var(--ink)' }), ...o.set } });
export const MAKES = [
  M('flat', 'Printed flat', { tags: ['civic', 'news', 'publishing', 'plain'], deal: true,
    says: 'Ink on the page. The colour alone says press me; the press shrinks it.',
    use: 'Pages with few buttons and strong colour. Most big companies are here.',
    fails: 'The second button is a thin outline among other outlines. Then nobody finds it: give it a make that stands up.',
    set: {} }),
  M('key', 'A key', { tags: ['tool', 'product', 'retail', 'home', 'service'], deal: true,
    says: 'Stands a little off the page, lit from above. It goes down when pressed and its shadow goes with it.',
    use: 'Apps used all day, toolbars, anything with several second buttons on one screen.',
    fails: 'Cards and panels get the same shadow. Then everything looks pressable, and nothing does.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '1.5px',
      'btn-sheen': `linear-gradient(${li(17)},transparent 26%,transparent 74%,rgb(0 0 0/.12))`,
      'btn-rest': `inset 0 1px 0 ${li(34)},inset 0 -1px 0 rgb(0 0 0/.2),0 1px 1px ${sh(30)},0 3px 5px -1px ${sh(24)},0 9px 14px -8px ${sh(38)}`,
      'btn-over': `inset 0 1px 0 ${li(44)},inset 0 -1px 0 rgb(0 0 0/.2),0 1px 1px ${sh(30)},0 5px 9px -2px ${sh(28)},0 14px 20px -9px ${sh(42)}`,
      'btn-down': `inset 0 2px 5px rgb(0 0 0/.34),inset 0 0 0 1px rgb(0 0 0/.14),0 0 0 ${sh(0)}`,
      'key-bg': 'var(--surface)', 'key-edge': 'transparent', 'key-sheen': `linear-gradient(${lift(0.05)},transparent 30%,transparent 72%,${sh(5)})`,
      'key-rest': `inset 0 1px 0 ${lift(0.14)},${line},0 1px 1px ${sh(16)},0 3px 5px -1px ${sh(15)},0 9px 14px -8px ${sh(26)}`,
      'key-over': `inset 0 1px 0 ${lift(0.2)},${line},0 1px 1px ${sh(16)},0 5px 9px -2px ${sh(18)},0 14px 20px -9px ${sh(30)}`,
      'key-down': `inset 0 2px 5px ${sh(26)},${line}` } }),
  M('block', 'A block with a side', { tags: ['play', 'food', 'event', 'kids', 'sport', 'bold'], deal: true,
    says: 'You can see how thick it is. Pressing pushes it in until the side is gone.',
    use: 'Games, learning, food, a till: places where pressing is the fun part, and thumbs are quick.',
    fails: 'The side is black instead of a darker shade of the face, or it is offset to one corner. That is a costume.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '4px',
      'btn-rest': `0 5px 0 ${mix('var(--accent)', 34, '#000')}`, 'btn-over': `0 5px 0 ${mix('var(--accent)', 34, '#000')}`, 'btn-down': `0 1px 0 ${mix('var(--accent)', 34, '#000')}`,
      'key-bg': 'var(--surface)', 'key-edge': mix('var(--surface)', 34, 'var(--ink)'),
      'key-rest': `0 5px 0 ${mix('var(--surface)', 34, 'var(--ink)')}`, 'key-over': `0 5px 0 ${mix('var(--surface)', 34, 'var(--ink)')}`, 'key-down': `0 1px 0 ${mix('var(--surface)', 34, 'var(--ink)')}` } }),
  M('lacquer', 'Lacquer', { tags: ['fashion', 'property', 'music', 'night', 'culture', 'product'], deal: true,
    says: 'The main button is the darkest, shiniest thing on the page: one coat of the ink colour, with a window reflected in it.',
    use: 'Calm pages where the accent is busy elsewhere, in the pictures or the chart.',
    fails: 'There are three of them. One lacquered thing in a tray of pale ones is the whole idea.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '1.5px', 'btn-bg': 'var(--ink)', 'btn-ink': 'var(--ground)',
      'btn-sheen': `radial-gradient(120% 60% at 50% -22%,color-mix(in oklab,var(--ground) 46%,transparent),transparent 72%)`,
      'btn-rest': `inset 0 1px 0 color-mix(in oklab,var(--ground) 42%,transparent),inset 0 -2px 3px rgb(0 0 0/.35),0 2px 3px ${sh(30)},0 8px 14px -5px ${sh(44)}`,
      'btn-over': `inset 0 1px 0 color-mix(in oklab,var(--ground) 60%,transparent),inset 0 -2px 3px rgb(0 0 0/.35),0 2px 3px ${sh(30)},0 12px 20px -6px ${sh(50)}`,
      'btn-down': `inset 0 3px 6px rgb(0 0 0/.6),0 1px 0 ${sh(10)}`,
      'key-bg': 'var(--surface)', 'key-edge': 'transparent',
      'key-rest': `${line},0 1px 2px ${sh(12)}`, 'key-over': `${line},0 3px 7px -1px ${sh(20)}`, 'key-down': `${line},inset 0 2px 4px ${sh(22)}` } }),
  M('lit', 'Lit from below', { tags: ['night', 'music', 'event', 'travel', 'tech'], deal: true,
    says: 'Light comes up from the lower edge in the button’s own colour, and floods when it is pressed.',
    use: 'Dark pages, a player, a camera, a game lobby. One button, the one that starts it.',
    fails: 'The light is a second hue, or it leaks out as a glow around the button. Light stays inside the glass.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '1px',
      'btn-sheen': `radial-gradient(64% 46% at 50% 108%,${mix('var(--accent)', 78, '#fff')},transparent)`,
      'btn-rest': `inset 0 0 0 1px ${mix('var(--accent)', 22, '#fff')},inset 0 1px 0 ${li(26)},0 6px 14px -8px ${sh(70)}`,
      'btn-over': `inset 0 0 0 1.5px ${mix('var(--accent)', 55, '#fff')},inset 0 1px 0 ${li(40)},0 8px 18px -8px ${sh(76)}`,
      'btn-down': `inset 0 0 0 1.5px ${mix('var(--accent)', 70, '#fff')},inset 0 -7px 8px -5px ${mix('var(--accent)', 80, '#fff')}`,
      'key-bg': `color-mix(in oklab,var(--surface),var(--ink) 5%)`, 'key-edge': 'transparent',
      'key-rest': `inset 0 0 0 1px color-mix(in oklab,var(--ink) 26%,transparent),inset 0 -5px 7px -6px color-mix(in oklab,var(--ink) 60%,transparent)`,
      'key-over': `inset 0 0 0 1px color-mix(in oklab,var(--ink) 55%,transparent),inset 0 -6px 8px -5px color-mix(in oklab,var(--ink) 80%,transparent)`,
      'key-down': `inset 0 0 0 1.5px var(--ink)` } }),
  M('moulded', 'Moulded from the page', { tags: ['home', 'health', 'audio'],
    says: 'Same material as what it lies in, pushed up from behind. Only light and shade draw it.',
    use: 'One small set of controls on one calm mid-light surface: a thermostat, a player, a remote.',
    fails: 'A whole page of it, or a pure white page, where the light side cannot show. The shape alone is faint, so the label must be full strength.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '0px',
      'btn-sheen': `linear-gradient(145deg,${li(14)},transparent 40%,transparent 62%,rgb(0 0 0/.1))`,
      'btn-rest': `inset 1px 1px 1px ${li(38)},inset -1px -1px 1px rgb(0 0 0/.18),-3px -3px 7px ${lift(0.075)},4px 5px 10px ${sh(30)}`,
      'btn-over': `inset 1px 1px 1px ${li(46)},inset -1px -1px 1px rgb(0 0 0/.18),-4px -4px 9px ${lift(0.075)},6px 7px 14px ${sh(34)}`,
      'btn-down': `inset 3px 3px 7px rgb(0 0 0/.34),inset -2px -2px 5px ${li(16)}`,
      'key-bg': `color-mix(in oklab,var(--surface),var(--ink) 3%)`, 'key-edge': 'color-mix(in oklab,var(--ink) 12%,transparent)',
      'key-rest': `inset 1px 1px 1px ${lift(0.12)},-3px -3px 7px ${lift(0.075)},4px 5px 10px ${sh(22)}`,
      'key-over': `inset 1px 1px 1px ${lift(0.16)},-4px -4px 9px ${lift(0.075)},6px 7px 14px ${sh(28)}`,
      'key-down': `inset 3px 3px 7px ${sh(28)},inset -3px -3px 6px ${lift(0.07)}` } }),
  M('glass', 'Glass', { tags: [],
    says: 'You see what is behind, bent and softened, and a bright rim where the edge catches light.',
    use: 'Only floating over a picture, a map or a video, where covering it would be a loss. Few, and round.',
    fails: 'There is nothing behind it. On a plain page glass is a grey button with extra steps.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '1px', 'btn-blur': 'blur(14px) saturate(1.5)', 'bare-bg': 'color-mix(in srgb,var(--surface) 95%,transparent)', 'btn-bg': 'color-mix(in srgb,var(--accent) 90%,transparent)',
      'btn-sheen': `linear-gradient(${li(20)},transparent 24%)`,
      'btn-rest': `inset 0 1px 1px ${li(70)},inset 0 0 0 1px ${li(24)},inset 0 -5px 8px -6px ${li(50)},0 4px 14px -4px ${sh(40)}`,
      'btn-over': `inset 0 1px 1px ${li(85)},inset 0 0 0 1px ${li(40)},inset 0 -6px 9px -5px ${li(65)},0 6px 18px -4px ${sh(46)}`,
      'btn-down': `inset 0 2px 5px rgb(0 0 0/.3),inset 0 0 0 1px ${li(40)}`,
      'key-bg': 'color-mix(in srgb,var(--surface) 80%,transparent)', 'key-edge': 'transparent', 'key-sheen': `linear-gradient(${li(26)},transparent 26%)`,
      'key-rest': `inset 0 1px 1px ${li(85)},inset 0 0 0 1px ${li(34)},inset 0 -5px 8px -6px ${li(70)},0 4px 14px -4px ${sh(36)}`,
      'key-over': `inset 0 1px 1px #fff,inset 0 0 0 1px ${li(55)},inset 0 -6px 9px -5px ${li(85)},0 6px 18px -4px ${sh(42)}`,
      'key-down': `inset 0 2px 5px ${sh(30)},inset 0 0 0 1px ${li(50)}` } }),
  M('metal', 'Turned metal', { tags: ['hardware', 'audio', 'watch', 'transport'],
    says: 'Brushed, with a cut edge that catches the light. Heavy, exact, and the same in every theme.',
    use: 'Instruments, audio, cameras, machines: where the real thing has metal knobs.',
    fails: 'The product has never been near metal. Then it is a skin.',
    set: { 'btn-clip': 'none', 'btn-in': '-1px', 'btn-drop': '1px', 'btn-bg': '#c9cccf', 'btn-ink': '#16181a',
      'btn-sheen': `linear-gradient(97deg,rgb(255 255 255/.6),transparent 22%,rgb(0 0 0/.07) 38%,rgb(255 255 255/.5) 56%,transparent 74%,rgb(0 0 0/.1)),repeating-linear-gradient(90deg,rgb(0 0 0/.035) 0 1px,transparent 1px 3px)`,
      'btn-rest': `inset 0 1px 0 #fff,inset 0 0 0 1px rgb(0 0 0/.26),0 1px 0 ${li(30)},0 3px 6px -1px ${sh(44)}`,
      'btn-over': `inset 0 1px 0 #fff,inset 0 0 0 1px rgb(0 0 0/.4),0 1px 0 ${li(30)},0 5px 10px -2px ${sh(50)}`,
      'btn-down': `inset 0 2px 4px rgb(0 0 0/.42),inset 0 0 0 1px rgb(0 0 0/.36)`,
      'key-bg': '#35383b', 'key-edge': 'transparent', 'key-sheen': `linear-gradient(${li(10)},transparent 30%)`,
      'key-rest': `inset 0 1px 0 ${li(28)},inset 0 0 0 1px rgb(0 0 0/.6),0 3px 6px -1px ${sh(44)}`,
      'key-over': `inset 0 1px 0 ${li(44)},inset 0 0 0 1px rgb(0 0 0/.6),0 5px 10px -2px ${sh(50)}`,
      'key-down': `inset 0 3px 6px rgb(0 0 0/.7),inset 0 0 0 1px rgb(0 0 0/.6)`, 'key-ink': '#f3f4f5' } }),
];

/** The company systems have a make of their own. */
export const HOUSE_MAKE = { macos: 'key' };

export const make = (id) => { const m = MAKES.find((x) => x.id === id); if (!m) throw new Error(`No make called “${id}”. There are: ${MAKES.map((x) => x.id).join(', ')}.`); return m; };
/** The lines that go inside a rule. `all` also puts back what this make leaves out, for a make worn inside another. */
export const makeVars = (m, all) => MAKE_VARS.filter((v) => all || m.set[v]).map((v) => `  --${v}: ${m.set[v] ?? 'initial'};`).join('\n');
/** As a block of its own: on the root for a page, on an attribute for one part of it. */
export const makeCss = (m, where = ':root') => `/* Buttons: ${m.name.toLowerCase()} */\n${where} {\n${makeVars(m, where !== ':root')}\n}`;


export const BUTTON_RULES = [
  ['Make it look pressable', 'In an eye-tracking study with 71 people, pages where clickable things were flat or faint took 22% longer to use than the same pages where they stood out (Nielsen Norman Group, 2017). The tasks were short and wrong clicks were not counted, so take the direction, not the number. The cure is contrast, colour or depth; it does not have to be depth.', 'https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/'],
  ['One make for a page', 'Buttons, switches and thumbs are made of the same thing. Cards, panels and labels are not, or the page says “press me” everywhere.'],
  ['One main button in a view', 'Second buttons may be several. If two things are both main, the page has not decided.'],
  ['Name the result', '“Take ₹350”, not “Submit”. The label also says what is happening while it works and what happened after.'],
  ['Six states, and you can tell them apart without colour', 'Ready, under the pointer, going down, reached by keyboard, working, not yet. Going down has to show within a tenth of a second.', 'https://www.nngroup.com/articles/button-states-communicate-interaction/'],
  ['“Not yet” says why', 'Keep it reachable and readable, and let a press lead to what is missing. Grey on grey with no reason is a dead end.', 'https://baymard.com/learn/button-design'],
  ['The width does not change', 'Reserve room for the longest label. A button that shrinks while it works moves everything beside it.'],
  ['Big enough for a thumb', 'About 7 mm, 44px. A small one can look 32px and still catch a 44px press. The floor is 24px.', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
  ['An outline is not required, a readable label is', 'A button that has a label needs no border by the accessibility rules. It needs 4.5 to 1 for the words in every state and 3 to 1 for the focus ring.', 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html'],
  ['An icon helps when it is known, or when there is no room', 'Beside a word it speeds up finding. On its own it needs a name for screen readers, and people have to have learnt it. The same arrow after every label is noise.'],
];
export const LEAVE = 'The ones to leave: a violet-to-cyan pill with a coloured glow round it, a paper plane on every “Get started”, a dashed or rainbow outline to make the second button interesting, and a row of six different styles on one page. They look finished in a picture and they say nothing about which one to press.';

export const makesList = () => `${MAKES.map((m) => `${m.id.padEnd(9)} ${m.says}`).join('\n')}\n\nOne in full, with its CSS: antislop buttons key     Every state on one page: antislop buttons sheet\nIn a direction: antislop direct "…" --pin make=key`;
export const makeText = (m) => [m.name, `  ${m.says}`, `  for          ${m.use}`, `  goes wrong   ${m.fails}`, '', m.id === 'flat' ? 'Nothing to add: this is what every part does by itself.' : `Add after your tokens. Parts from \`antislop component\` wear it; your own button needs the lines below.\n\n${makeCss(m)}\n\n${OWN}`].join('\n');
export const OWN = `/* your own button */
.button { background: var(--btn-sheen, linear-gradient(#0000, #0000)) var(--btn-bg, var(--accent)); color: var(--btn-ink, var(--accent-ink)); box-shadow: var(--btn-rest, none); backdrop-filter: var(--btn-blur, none); }
.button:hover { box-shadow: var(--btn-over, none); }
.button:active { box-shadow: var(--btn-down, none); translate: 0 var(--btn-drop, 1px); }
/* second buttons, switches and trays: the same with --key-bg, --key-ink, --key-sheen, --key-rest, --key-over, --key-down */`;
export const buttonsDoc = () => `# Buttons\n\nWritten from \`scripts/lib/makes.mjs\`; change it there. \`antislop buttons\` lists the makes, \`antislop buttons key\` prints one, \`antislop buttons sheet\` prints every level in every state.\n\n## What holds for all of them\n\n${BUTTON_RULES.map(([a, b, l]) => `- **${a}.** ${b}${l ? ` [Source](${l})` : ''}`).join('\n')}\n\n${LEAVE}\n\n## What it is made of\n\n${MAKES.map((m) => `### ${m.name} (\`${m.id}\`)\n\n${m.says}\n\n- For: ${m.use}\n- Goes wrong: ${m.fails}`).join('\n\n')}\n\n## In your own code\n\n\`\`\`css\n${OWN}\n\`\`\`\n`;
