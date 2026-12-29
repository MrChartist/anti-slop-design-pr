// What the connector says. The kit's texts are written for a project, where a command line, a browser and a folder of
// notes are there. Reached through a connector none of that exists, so every line is turned into the tools that do.
const FREE = 'Wikimedia Commons, The Met or NASA (free to use, CC0 or public domain)';
const pins = (s) => `{ ${s.split(',').map((p) => p.split('=')).filter(([k]) => k !== 'make').map(([k, v]) => `${k}: ${/^[\d.]+$/.test(v) ? v : `"${v}"`}`).join(', ')} }`;
const TURN = [
  [/^.*antislop component all.*\n?/gm, ''], [/^.*antislop direct "…" --pin.*\n?/gm, ''],
  [/A site they like also goes into: antislop like.*/g, 'Remember the sites they like, and what they like in each: it goes into the brief as well.'],
  [/antislop like "([^"]+)" --for (\w+)/g, 'write down what to take from each and what to leave, such as the $2 of $1'],
  [/They told you \(\.antislop\/brief\.json\);/g, 'They told you;'],
  [/--house (\S+) --pin (\S+)/g, (_, h, p) => `house: "${h}", pins: ${pins(p)}`], [/--pin (\S+)/g, (_, p) => `pins: ${pins(p)}`],
  [/antislop sites (?:"([^"]+)"|([\w-]+))/g, (_, a, b) => `antislop_sites trade: "${a ?? b}"`], [/--in ([A-Z]{2})/g, 'country: "$1"'],
  [/antislop use ([\w-]+)/g, 'antislop_use kind: "$1"'], [/antislop hero (<id>|[\w-]+)/g, 'antislop_hero name: "$1"'], [/`antislop hero`/g, 'antislop_hero'],
  [/antislop buttons ([\w-]+)/g, 'antislop_buttons name: "$1"'], [/antislop component find "([^"]+)"/g, 'antislop_component find: "$1"'], [/antislop component ([\w-]+)/g, 'antislop_component id: "$1"'], [/`antislop component`/g, 'antislop_component'], [/`antislop buttons`/g, 'antislop_buttons'], [/antislop sites\b/g, 'antislop_sites'],
  [/read its site: antislop adopt.*/g, 'open its site and take the colours, type, corners and motion from there.'],
  [/`antislop direct … --css 1 > tokens\.css`/g, 'antislop_direct with css: 1, saved as tokens.css'],
  [/`antislop pictures "<the thing>"` looks through collections that give their pictures away\./g, `Search ${FREE} for the thing itself.`], [/ \(`antislop pictures cut`\)/g, ''],
  [/a real picture: antislop pictures "…"/g, `a real picture: ${FREE}`], [/antislop pictures ("[^"]+")/g, 'search $1 in a free collection'], [/`antislop look`/g, 'Look at it at desktop and phone size'],
];
export const hosted = (t) => TURN.reduce((s, [a, b]) => s.replace(a, b), t);

export const INSTRUCTIONS = 'Design direction, working parts and checks for anything a person will look at. For a new website, first ask (antislop_ask): what kind of site, for whom, which looks they love, and one to three sites or pictures they like (Apple, Google, YouTube, any) with the part of each they like. Then find out who uses this, for what, and what five real examples do: antislop_sites names who to study in their trade, antislop_use says what each kind of page owes its visitor. No design before that. New page: antislop_guide workflow, write three directions of your own out of physical things in the subject\'s world, then antislop_direct as a challenger with their answers, take working parts from antislop_component, build, look at it at desktop and phone size, and check the code with antislop_lint. Existing page: start with the check. “Like Apple” or any company: antislop_house, then house in antislop_direct. Colours: as many as the subject needs, never one by default. The rules record old habits, not a limit. Three looks to avoid: the generated default, the cream-serif-terracotta costume that replaced it, and the poster of flat bright blocks with one wide heavy sans. The person\'s own wishes beat every rule here except the floor. Opening pages in a browser, the full checkup and keeping notes in a project need the kit itself: https://github.com/MrChartist/anti-slop-design-pr';

// The chapters are left as written, with one note on top: rewriting them would leave gaps in the method.
export const chapterNote = (tools) => `Read through the connector. The tools here are ${tools.join(', ')}. The chapter also names commands (antislop …), files in .antislop/ and tools that open a browser; those come with the kit installed in a project (https://github.com/MrChartist/anti-slop-design-pr). Without it: use the tool of the same name if there is one, keep notes in the conversation, and look at the page yourself at desktop and phone size.\n\n`;
