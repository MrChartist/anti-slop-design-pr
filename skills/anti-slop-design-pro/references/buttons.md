# Buttons

Written from `scripts/lib/makes.mjs`; change it there. `antislop buttons` lists the makes, `antislop buttons key` prints one, `antislop buttons sheet` prints every level in every state.

## What holds for all of them

- **Make it look pressable.** In an eye-tracking study with 71 people, pages where clickable things were flat or faint took 22% longer to use than the same pages where they stood out (Nielsen Norman Group, 2017). The tasks were short and wrong clicks were not counted, so take the direction, not the number. The cure is contrast, colour or depth; it does not have to be depth. [Source](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/)
- **One make for a page.** Buttons, switches and thumbs are made of the same thing. Cards, panels and labels are not, or the page says “press me” everywhere.
- **One main button in a view.** Second buttons may be several. If two things are both main, the page has not decided.
- **Name the result.** “Take ₹350”, not “Submit”. The label also says what is happening while it works and what happened after.
- **Six states, and you can tell them apart without colour.** Ready, under the pointer, going down, reached by keyboard, working, not yet. Going down has to show within a tenth of a second. [Source](https://www.nngroup.com/articles/button-states-communicate-interaction/)
- **“Not yet” says why.** Keep it reachable and readable, and let a press lead to what is missing. Grey on grey with no reason is a dead end. [Source](https://baymard.com/learn/button-design)
- **The width does not change.** Reserve room for the longest label. A button that shrinks while it works moves everything beside it.
- **Big enough for a thumb.** About 7 mm, 44px. A small one can look 32px and still catch a 44px press. The floor is 24px. [Source](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- **An outline is not required, a readable label is.** A button that has a label needs no border by the accessibility rules. It needs 4.5 to 1 for the words in every state and 3 to 1 for the focus ring. [Source](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- **An icon helps when it is known, or when there is no room.** Beside a word it speeds up finding. On its own it needs a name for screen readers, and people have to have learnt it. The same arrow after every label is noise.

The ones to leave: a violet-to-cyan pill with a coloured glow round it, a paper plane on every “Get started”, a dashed or rainbow outline to make the second button interesting, and a row of six different styles on one page. They look finished in a picture and they say nothing about which one to press.

## What it is made of

### Printed flat (`flat`)

Ink on the page. The colour alone says press me; the press shrinks it.

- For: Pages with few buttons and strong colour. Most big companies are here.
- Goes wrong: The second button is a thin outline among other outlines. Then nobody finds it: give it a make that stands up.

### A key (`key`)

Stands a little off the page, lit from above. It goes down when pressed and its shadow goes with it.

- For: Apps used all day, toolbars, anything with several second buttons on one screen.
- Goes wrong: Cards and panels get the same shadow. Then everything looks pressable, and nothing does.

### A block with a side (`block`)

You can see how thick it is. Pressing pushes it in until the side is gone.

- For: Games, learning, food, a till: places where pressing is the fun part, and thumbs are quick.
- Goes wrong: The side is black instead of a darker shade of the face, or it is offset to one corner. That is a costume.

### Lacquer (`lacquer`)

The main button is the darkest, shiniest thing on the page: one coat of the ink colour, with a window reflected in it.

- For: Calm pages where the accent is busy elsewhere, in the pictures or the chart.
- Goes wrong: There are three of them. One lacquered thing in a tray of pale ones is the whole idea.

### Lit from below (`lit`)

Light comes up from the lower edge in the button’s own colour, and floods when it is pressed.

- For: Dark pages, a player, a camera, a game lobby. One button, the one that starts it.
- Goes wrong: The light is a second hue, or it leaks out as a glow around the button. Light stays inside the glass.

### Moulded from the page (`moulded`)

Same material as what it lies in, pushed up from behind. Only light and shade draw it.

- For: One small set of controls on one calm mid-light surface: a thermostat, a player, a remote.
- Goes wrong: A whole page of it, or a pure white page, where the light side cannot show. The shape alone is faint, so the label must be full strength.

### Glass (`glass`)

You see what is behind, bent and softened, and a bright rim where the edge catches light.

- For: Only floating over a picture, a map or a video, where covering it would be a loss. Few, and round.
- Goes wrong: There is nothing behind it. On a plain page glass is a grey button with extra steps.

### Turned metal (`metal`)

Brushed, with a cut edge that catches the light. Heavy, exact, and the same in every theme.

- For: Instruments, audio, cameras, machines: where the real thing has metal knobs.
- Goes wrong: The product has never been near metal. Then it is a skin.

## In your own code

```css
/* your own button */
.button { background: var(--btn-sheen, linear-gradient(#0000, #0000)) var(--btn-bg, var(--accent)); color: var(--btn-ink, var(--accent-ink)); box-shadow: var(--btn-rest, none); backdrop-filter: var(--btn-blur, none); }
.button:hover { box-shadow: var(--btn-over, none); }
.button:active { box-shadow: var(--btn-down, none); translate: 0 var(--btn-drop, 1px); }
/* second buttons, switches and trays: the same with --key-bg, --key-ink, --key-sheen, --key-rest, --key-over, --key-down */
```
