// First screens. Read off about a hundred that people had saved because they liked them (December 2026), grouped by the one idea
// each is built on, not by how it is styled. Under the styling there were about a dozen ideas; most of the rest was one layout, repeated.
import { component, components } from './components.mjs';
const H = (id, name, o) => ({ id, name, ...o });

export const HEROES = [
  H('behind', 'The words stand behind something real', { part: 'hero-peak', uses: ['local', 'event', 'booking'], need: 'one photograph with a clear outline against a plain sky or wall',
    why: 'Overlap is the oldest sign of depth there is. The words stop being a caption and become part of the place.',
    build: 'Three layers from one picture: the photograph, the words, the same photograph with the sky taken out. Place all three from the same numbers so they never slip. Measure the headline to the width.',
    fails: 'The outline hides so much that the word cannot be read. Cover the lower half of two letters, never a whole one.', find: ['mountain lake', 'lighthouse', 'bridge fog', 'lone tree hill'] }),
  H('between', 'One thing passes through the letters', { part: 'hero-drift', uses: ['event', 'local', 'portfolio'], need: 'one creature, cloth or object cut out with a soft edge',
    why: 'It is in front of one letter and behind the next, so the eye has to believe it is there.',
    build: 'The cut-out twice, once behind the words and once in front, the front one masked to the half that should come forward. Move both together. Take the ground colour from the photograph the thing came out of.',
    fails: 'A hard cut edge, or light that comes from a different side than the page suggests.', find: ['jellyfish', 'koi fish', 'parrot', 'silk fabric'] }),
  H('stare', 'One object, worth staring at', { part: 'hero-cast', uses: ['product', 'local', 'portfolio'], need: 'a sharp cut-out of one object, larger than feels polite',
    why: 'A single thing at that size says you know what matters here.',
    build: 'Flat colour ground, two short words either side at different heights, the object over their inner edges. Give the visitor one way to look closer.',
    fails: 'A stock photograph of a stranger. Use the thing, the maker’s own hands, or nobody.', find: ['met: marble head', 'met: violin', 'camera', 'bread'] }),
  H('near', 'It comes nearer when asked', { part: 'hero-planet', uses: ['event', 'product', 'docs'], need: 'one very large, very sharp picture',
    why: 'The visitor makes the reveal happen, so it is theirs.',
    build: 'Three or four named distances as radio buttons, one picture, one scale. Say in a sentence what is seen at each.',
    fails: 'The picture goes soft at the closest step. Check it at twice the size you show.', find: ['nasa: saturn', 'nasa: mars', 'watch movement macro'] }),
  H('enter', 'The whole screen is a picture you can enter', { part: 'hero-painting', uses: ['article', 'event', 'local'], need: 'a picture with four things in it worth finding, 2400px wide or more',
    why: 'It rewards staying, which almost nothing on a first screen does.',
    build: 'Full-bleed picture, a short headline where the picture is quiet, and buttons named after what they fly to. One sentence each, true and new.',
    fails: 'Captions that describe what anyone can see. Say what they could not know.', find: ['chicago: landscape', 'cleveland: harbour', 'city from above'] }),
  H('ring', 'Standing inside the collection', { part: 'hero-ring', uses: ['listing', 'portfolio', 'product'], need: 'eight to twenty pictures of one kind, same shape',
    why: 'It shows there is a lot, and that each one is good, at the same moment.',
    build: 'A curved wall seen from inside: the ones at the edges are nearer and turned. Drag with momentum, stop square. Name the one in front.',
    fails: 'Fewer than eight, or pictures of different kinds. Then a plain row is better.', find: ['cleveland: botanical print', 'chicago: poster', 'met: textile'] }),
  H('doors', 'A row of doors, one always open', { part: 'hero-strips', uses: ['listing', 'booking', 'local'], need: 'six to ten full pictures that survive being cut to a sliver',
    why: 'Every option is on the first screen and none of them is a menu item.',
    build: 'Strips that share the width; the chosen one takes most of it. On a phone they stack as slivers. The picture inside never slides.',
    fails: 'One option matters more than the rest; then it should simply be bigger.', find: ['mountain lake', 'interior room', 'market food'] }),
  H('round', 'Real things standing round the words', { part: 'hero-objects', uses: ['listing', 'local', 'event'], need: 'seven or more objects cut out, lit from about the same side',
    why: 'Nothing explains a place full of things like the things.',
    build: 'Objects on a half-circle, words in the middle, one soft shadow under each. Turning it brings the next to the top and names it.',
    fails: 'Icons, logos or app tiles on the circle. That version has been made thousands of times.', find: ['met: teapot', 'met: shoes', 'met: helmet', 'met: folding fan'] }),
  H('in-place', 'The product standing where it is used', { part: 'hero-field', uses: ['landing', 'dashboard'], need: 'a photograph of the real place with something in front that can overlap the window',
    why: 'It answers who it is for before anyone reads a word.',
    build: 'Back photograph, a live piece of the product, then grass, tools or a table edge cut from the same photograph over its lower edge. The window works.',
    fails: 'The place is only pretty. If the user does not stand there, use another idea.', find: ['poppies sky', 'workbench tools', 'kitchen counter', 'boat deck'] }),
  H('steps', 'Stills that run', { part: 'hero-gallop', uses: ['event', 'article', 'portfolio'], need: 'eight to twenty-four frames of one action from one place',
    why: 'The visitor sets the speed, so they look at it properly.',
    build: 'One strip of frames, moved in steps, with a speed control that goes down to nothing and a way to step by hand.',
    fails: 'A video would do. Use this only when slowing down shows something.', find: ['met: muybridge', 'your own phone, burst mode'] }),
  H('ask', 'The first screen is the question', { part: 'hero-ask', uses: ['booking', 'landing', 'checkout', 'local'], need: 'a service that can answer from one line, and one quiet close-up',
    why: 'They came with something in mind. This is the only layout that lets them say it.',
    build: 'A question as the headline, one field, two or three examples that fill it in, an answer on the same screen. The picture has a calm side and the words sit on it.',
    fails: 'The field leads to a sign-up. Answer first.', find: ['flower macro', 'fabric close up', 'fruit close up'] }),
  H('threshold', 'One light in a dark place', { uses: ['event', 'local'], need: 'a real photograph of a doorway, a window or a lamp at night with room around it',
    why: 'The eye goes to the light by itself, so the words can be small.',
    build: 'Let the photograph be mostly dark. Words small, low, in the dark part. One warm colour, taken from the light, for the one action.',
    fails: 'A tiny figure in front of a glowing slab, for software. It was everywhere this year.', find: ['doorway light night', 'window evening', 'tunnel light'] }),
  H('through', 'The picture is inside the letters', { uses: ['event', 'portfolio', 'article'], need: 'one very short word and a picture that is recognised from pieces',
    why: 'The word and the picture arrive together.',
    build: 'A heavy, wide typeface, one word, background-clip on text, and the same picture carrying on in the panel beside or below so the letters look like holes.',
    fails: 'Thin type, or more than eight letters. Keep plain text underneath for when the picture is late.', find: ['ocean waves', 'crowd', 'forest canopy'] }),
  H('works', 'The machine, with the lid off', { uses: ['docs', 'landing', 'dashboard'], need: 'a real process with five to eight named steps',
    why: 'People who will have to run it want to see how it fits together.',
    build: 'Photograph or draw the real parts from one angle, join them with lines that carry something through, and let a press stop it at any step.',
    fails: 'Boxes with nothing written on them joined by glowing wires.', find: ['met: clock movement', 'workshop tools flat lay'] }),
];

export const DEFAULT_HERO = 'The one to notice in your own work: a small pill, a centred line of eight words or so, a grey sentence, two buttons side by side, then a row of company logos. About half of the hundred were this, over a different background each time. A good picture carried some of them. It is not forbidden; it is what you get when nobody chose.';

export const hero = (id) => { const h = HEROES.find((x) => x.id === id || x.part === id || x.part === `hero-${id}`); if (!h) throw new Error(`No first screen called “${id}”. There are: ${HEROES.map((x) => x.id).join(', ')}.`); return h; };
export const heroesFor = (use) => HEROES.filter((h) => h.uses.includes(use));
const have = (h) => (h.part && components().some((c) => c.id === h.part) ? h.part : null);
export const heroesList = () => `${HEROES.map((h) => `${h.id.padEnd(10)} ${h.name}${have(h) ? `  (${h.part})` : ''}`).join('\n')}\n\nOne in full: antislop hero behind     How to make one nobody has: antislop hero new`;
export const heroText = (h) => [h.name, `  why it works   ${h.why}`, `  you need       ${h.need}`, `  how            ${h.build}`, `  goes wrong     ${h.fails}`, `  pictures       ${h.find.map((f) => { const [s, w] = f.includes(': ') ? f.split(': ') : ['photos', f]; return `antislop pictures "${w}"${s === 'photos' ? '' : ` --from ${s}`}`; }).join('\n                 ')}`, ...(have(h) ? [`  working one    antislop component ${h.part}     its keys: ${component(h.part).keys}`] : ['  working one    none yet: build it from the lines above'])].join('\n');

export const MAKE = [
  ['Say what is true only here', 'One sentence about this business that would be false for the next one: the stove, the 1669 violin, the room that shuts at two. No sentence, no first screen yet; go back to the research.'],
  ['Name the thing', 'The one physical thing in that sentence. A place, an object, a hand doing something, a plate, a page. If it is software, the thing is where it is used or what it changes, never a glow.'],
  ['Find it, really', '`antislop pictures "<the thing>"` looks through collections that give their pictures away. Look at twenty, not three. The owner’s own photograph beats all of them; ask for it. A made picture is allowed when it shows no real person, place or product as if it had been photographed, and the page says so where it matters.'],
  ['Write three, far apart', 'Three first screens from three different lines of `antislop hero`, one sentence each. Cross out the one you thought of first. If two would look alike with the colours removed, they are one.'],
  ['Take it apart', 'Cut the subject from its ground (`antislop pictures cut`), so something can pass behind. Take the ground colour from the picture. Two layers make depth; five make a mess.'],
  ['Give the visitor one thing to do', 'Turn it, open it, slow it, ask it, come closer. It must show something they could not see before. If it only decorates, leave it out.'],
  ['Set the words last', 'Four words or fewer, very large, or one plain sentence, small, where the picture is quiet. Never middling. Then one line of fact and one action named by its result.'],
  ['Look, at both sizes', '`antislop look`. On the phone it is a different picture, not a smaller one: crop again, move the words, check nothing covers a face or a whole letter.'],
  ['Ask the hard question', 'Cover the name. Could a competitor use this tomorrow? Then change the thing, not the styling, and go round again. Two rounds is normal.'],
];
export const makeText = () => [`A first screen nobody else has`, '', ...MAKE.map(([a, b], i) => `${i + 1}. ${a}\n   ${b}`), '', DEFAULT_HERO].join('\n');
export const heroesDoc = () => `# First screens\n\nWritten from \`scripts/lib/heroes.mjs\`; change it there. One at a time: \`antislop hero behind\`.\n\nRead off about a hundred first screens that people had saved because they liked them (December 2026). Grouped by idea, not by style. The ideas are free to use; the pictures, names and words in those designs are not, so every working one here uses its own subject and public-domain pictures (\`assets/pictures/CREDITS.md\`).\n\n${DEFAULT_HERO}\n\n## Make one nobody has\n\n${MAKE.map(([a, b], i) => `${i + 1}. **${a}.** ${b}`).join('\n')}\n\n${HEROES.map((h) => `## ${h.name} (\`${h.id}\`)\n\n${h.why}\n\n- **You need** ${h.need}.\n- **How.** ${h.build}\n- **Goes wrong.** ${h.fails}\n${h.part ? `- **Working one.** \`antislop component ${h.part}\`\n` : ''}`).join('\n')}`;
