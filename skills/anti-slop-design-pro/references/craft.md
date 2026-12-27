# Craft

Numbers are starting points that hold up. Move them for a reason you can say.

## Type

- **Pick by how the page should speak**, then test on the real headline at the real size. A face that looks right in "The quick brown fox" can fail on your actual words, your currency sign, your second script. Check ₹ € and the accents you need before committing.
- **One family is a full answer** if it has width or optical-size range. Two is normal. Three needs an argument.
- Ratio: persuade pages 5:1 or more between the largest type and body. Skip steps; a scale where every size is used looks like a scale. Operate pages: three or four sizes in total, separated by weight and colour more than by size.
- Large type: tighten tracking to about -0.02 to -0.04em and leading to 0.9 to 1.05, more if a descender touches the line below. Small type: neither. Never add tracking to lowercase.
- Reading: 16 to 18px, 45 to 75 characters, leading 1.45 to 1.6. Longer lines need more leading. On a dark ground add leading, and compare one weight lighter: light text spreads and looks heavier than the same weight in black. Trust the screenshot.
- `text-wrap: balance` for headings, `pretty` for paragraphs. Then look: if a headline breaks badly, break it by sense yourself.
- Figures in columns: `font-variant-numeric: tabular-nums`, right-aligned, unit in the header.
- Load only the axes you use, `font-display: swap`, and give the fallback a matching `size-adjust` if the jump shows.


### Other scripts

Latin values break other scripts. Set these by `:lang()`, not for the whole page.

- **Set `lang` and `dir`** on the page and on any passage in another language. Fonts, line breaking, quotes and screen readers all follow it.
- **No letter-spacing on Arabic, Persian or Urdu, and none on Devanagari, Bengali and other joined scripts.** It cuts the joins. There are no capitals either, so `text-transform` does nothing: make a label with weight, size or colour.
- **More room between lines.** Marks stack above and below. Start at 1.7 for Devanagari and Arabic text and 1.25 for headings; Nastaliq needs 2 or more. Headings at 0.95 collide.
- **No false italics.** Arabic, Indic and East Asian scripts have no italic tradition. Use weight.
- **Match by eye, not by number.** Devanagari and Arabic look smaller than Latin at the same size. Pick a family drawn for both, or use `size-adjust` on one.
- **Chinese, Japanese, Korean:** 1.7 between lines, 25 to 40 characters a line, `line-break: strict`; for Korean `word-break: keep-all`. Name system fonts in the stack, since a full web font is several megabytes.
- **Right to left mirrors the layout, not everything.** Use `margin-inline`, `inset-inline`, `text-align: start`. Turn arrows that mean next and back; leave play buttons, clocks, ticks, logos and graphs. Numbers and phone numbers stay left to right: wrap them in `<bdi>`.
- **Test with real sentences.** Hindi and German run longer than English, Chinese much shorter. Check a native reader's version of the headline, not a machine's.

## Colour

- **Name the ground.** If all you can say is "off-white", decide again: either white, or enough colour that a person would name it.
- **Decide how many colours, then what each is for.** One is not safer than five and five is not livelier than one. The deal rolls it, and `--colours one|pair|neighbours|chord|full` sets it:

  | | What it is | Right when |
  |---|---|---|
  | one | everything steps back for a single colour | there is a single thing to say or do |
  | pair | two of equal importance, meeting at an edge | a place and a thing, before and after, us and you |
  | neighbours | three close on the wheel, far apart in lightness: red, pink, orange | mood, food, cloth, music; rich and never a rainbow |
  | chord | three unrelated, one for each kind of thing | where you are, what you do, what you get |
  | full | five: one deep, one bright, one pale, two strong | kinds that people sort by: lines, days, rooms, classes, makers |

- **A colour belongs to a kind of thing**, everywhere it appears. If Tuesday is orange on the calendar, Tuesday is orange on the ticket. Several colours with nothing to say are confetti, which is the generated version of colourful.
- **Use them large.** Three colours as three big shapes is a design. The same three as tags, dots and thin borders is a dashboard template. Give each a share: about 60, 25, 10 and the rest in crumbs.
- **Vary the lightness, not just the hue.** Five hues at one lightness is a colour picker. One nearly black, one nearly white, one very bright and two in between is a palette. Check it in grey: the order should survive.
- Tokens come in threes: `--color-2` is the fill, `--color-2-ink` reads on it, `--color-2-text` is the same colour made readable on the page. Never put a fill's colour straight into small text.
- Colour never carries meaning alone. Every coloured kind also has its name, a shape or a place.
- How much: decide the share before the shade. Colour as the page itself, colour as one large block, colour only on what acts. A little of everything is the default look.
- Mix in OKLCH. Hold hue, move lightness, and let chroma fall as you approach black or white. Shadows and greys take a trace of the ground's hue, or go fully neutral; pick one.
- Contrast is solved, not judged: 4.5:1 for text, 3:1 for large text, icons, borders of inputs and focus rings. Aim for 7:1 on long reading.
- State colours (`--good`, `--careful`, `--wrong`) come from their own set, never from the page's colours, and always travel with a word or a shape.
- Dark is a second design. Lift surfaces with lightness instead of shadow, drop chroma a little, avoid pure black behind long text. Build it when people will use this at night or beside other dark tools. Not as a mood.

## Space and structure

- Closeness is the hierarchy. The gap inside a group is at most half the gap around it. A heading sits nearer to what it introduces than to what it follows.
- Let section spacing differ. Even padding on every section is what makes a page feel like a stack of components.
- Separate with space first, alignment second, a change of ground third, a line fourth, a box last. A box means "this is one thing you can act on or move".
- Break the grid with one element, once, by a lot. Slightly off looks like a mistake.
- Corners by role: controls, plates and sheets each get a value. Nested corner = outer radius minus padding.
- Shadow means something floats: offset down, soft, low opacity, tinted toward the ground. Nothing on the page plane casts one.
- Optical beats mathematical: triangles, round shapes and text in buttons need a nudge. Trust the screenshot.

## Picture

In order of worth: a real photograph of the thing, the real product with real data, a chart of true numbers, a drawing of the specific object, large type. Then nothing. Abstract blobs, stock handshakes and icon grids are below nothing.

- One picture at full commitment beats six thumbnails. Crop close enough that the material shows.
- No photograph yet: leave a marked, correctly proportioned space with a caption that says exactly what to shoot, and tell the person. Never ship a grey box silently.
- Draw icons from one set at one weight, sized to the text they sit beside. An icon earns its place by helping someone find something faster.

## Motion

First ask how often this will be seen.

| Seen | Motion |
|---|---|
| a hundred times a day, or by keyboard | none |
| tens of times a day | barely: under 150ms, or none |
| now and then: a dialog, a drawer, a toast | 150 to 300ms |
| once: a first visit, a launch, a completion | here is where the delight budget goes |

Then what it is for. It must answer one of: where did this come from, where did it go, did my press register, is something still working. "It looks alive" is not on the list.

- Entering: ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`. Moving across the screen: ease-in-out, `cubic-bezier(0.77, 0, 0.175, 1)`. Never ease-in for something a person is waiting for. Leaving is quicker than arriving, about two thirds.
- Press feedback 100 to 160ms, scale about 0.97. Tooltips 125 to 200. Menus 150 to 250. Dialogs and drawers 200 to 400. Over 300 needs a reason.
- Start from 0.95 scale and transparent, never from zero. Grow from the thing that was pressed: set `transform-origin` to it.
- Anything a person can interrupt should be a transition or a spring, so it turns round mid-way. Keyframes restart.
- Move `transform` and `opacity`. Put hover movement behind `@media (hover: hover)`.
- Content is visible before any script runs. Animate from visible, or use `@starting-style`.
- `prefers-reduced-motion`: keep the fade, drop the travel. Do not strip feedback altogether.
- One authored moment per page. If the headline performs, the sections stay still.

This is the short version. Choreography, springs, gestures, scroll, page changes and ready recipes: `references/motion.md`.
