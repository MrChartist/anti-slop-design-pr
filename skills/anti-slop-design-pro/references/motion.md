# Motion

Good motion is an answer. Something was pressed, picked, moved or finished, and the screen says so in the shortest way that is still understood. Generated motion is a costume: everything fades up on scroll, everything grows on hover, numbers count to themselves. It answers nobody.

Every recipe below uses the dealt tokens (`--ease-out`, `--ease-move`, `--spring`, `--t-press`, `--t-small`, `--t-panel`, `--t-spring`), so it takes the character of the direction or company you are working in. See them run, beside the lazy version of each, in the guide, https://mrchartist.github.io/anti-slop-design-pr/#motion.

## 1. Which question does it answer?

| Question | Motion that answers it |
|---|---|
| Did it hear me? | the control itself, at once: press, tick, colour |
| Where did this come from? | it grows out of what opened it |
| Where did it go? | it travels to where it now lives |
| What changed? | only the changed part moves, once |
| Is it still working? | something true and steady |
| Can I pull this? | it follows the finger exactly |
| What is this thing? | the thing itself turns, opens, runs |

No question, no motion. "It feels alive" is not a question anybody asked.

## 2. How often will they see it?

A hundred times a day, or by keyboard: none. Tens of times: under 150ms. Now and then: 150 to 300ms. Once, at a first visit or a finished piece of work: here is the budget. The same animation is a pleasure the first time and a toll the fiftieth.

## 3. Judge it by when it answers

Length is the wrong number. What a person feels is **when it is half done**. A 400ms move on a curve that starts fast answers sooner than a 200ms one that starts slowly.

| | Half done by |
|---|---|
| press, hover, toggle | 70ms |
| menu, tooltip, tab | 110ms |
| dialog, sheet, a card opening | 140ms |
| a whole page changing | 200ms |

`ease-in` fails this almost always, which is why it feels like lag. `look` measures it on your controls and names the late ones.

## 4. Curves

- **Arriving or answering:** starts fast, lands softly. `--ease-out`.
- **Moving from one place to another on screen:** slow, fast, slow. `--ease-move`.
- **Leaving:** the same way it came, in about two thirds of the time. People have already decided.
- **Fading or changing colour:** plain, short, no overshoot. A colour cannot bounce.
- **Under a finger:** no curve. It is where the finger is.
- **Let go:** a spring, starting at the speed the finger had.

**Springs.** Describe one by how fast it is and how much it overshoots. No overshoot for things you asked for (a menu, a page). A little, 3 to 8 percent, for things you threw, dropped or finished. More than that is a toy, which is right for a toy. In CSS a spring is a `linear()` curve, and `--spring` with `--t-spring` is one; in script, use the library's spring and set its damping ratio near 0.85 to 1.

## 5. Choreography

- **One leader.** One thing moves first and furthest. What depends on it follows 20 to 40ms behind, travelling less. Everything else holds still, and stillness is what makes the leader visible.
- **Stagger short lists only,** 20 to 40ms apart, with the whole group finished in 300ms. Past eight items, bring them in together.
- **Near things move less.** A tooltip travels 4px, a menu 8, a sheet its own height.
- **Same thing, same object.** If the thumbnail becomes the picture on the next page, move that one element. Do not fade one out and another in.
- **Things keep their physics.** If the sheet comes from below, it leaves below. If next is to the left once, it is to the left always.

## 6. It must be interruptible

People change their minds in the middle. A transition or a spring turns round from where it is; a keyframe animation jumps back to its start. So: transitions for anything a person can reverse, keyframes only for things that run by themselves. Test it by clicking twice, fast, and by pressing Escape half way.

Never make someone wait for an animation to end before the next click works.

## 7. Recipes

**Press.** The oldest and best one.

```css
.button { transition: scale var(--t-press) var(--ease-out), background-color var(--t-press); }
.button:active { scale: .97; }
```

**Open from the thing that opened it.** Set the origin, start near full size, and let CSS handle both directions.

```css
[popover] { transform-origin: var(--from, top left); opacity: 0; scale: .96;
  transition: opacity var(--t-small), scale var(--t-small) var(--ease-out), display var(--t-small) allow-discrete, overlay var(--t-small) allow-discrete; }
[popover]:popover-open { opacity: 1; scale: 1; }
@starting-style { [popover]:popover-open { opacity: 0; scale: .96; } }
```

**Make room.** When an item is added, removed or sorted, the others slide to their new places. Measure, change, measure, play the difference.

```js
function reflow(items, change) {
  const from = new Map(items.map((e) => [e, e.getBoundingClientRect()]));
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const css = getComputedStyle(document.documentElement);
  for (const e of items) {
    const a = from.get(e), b = e.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top;
    if (x || y) e.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }],
      { duration: parseFloat(css.getPropertyValue('--t-spring')), easing: css.getPropertyValue('--spring').trim() });
  }
}
```

**Become the next page.** Name the picked element, change the page, remove the name.

```js
function open(card, show) {
  if (!document.startViewTransition) return show();
  card.style.viewTransitionName = 'picked';
  const t = document.startViewTransition(() => { card.style.viewTransitionName = ''; show(); detail.style.viewTransitionName = 'picked'; });
  t.finished.finally(() => { detail.style.viewTransitionName = ''; });
}
```

Between real pages, `@view-transition { navigation: auto }` in both and the same `view-transition-name` on the shared element.

**A sheet that follows the finger.** Track the pointer one to one. Past the edge, move a third as far. On release, go by speed first and distance second: faster than about 0.5px per ms closes it, otherwise more than half way does. Then spring from the current position.

**Numbers that change.** Set the new number at once, tabular figures, and mark the change with a brief ground colour. Never count up from zero: for a second every number shown is false.

**Open to its real height.** `interpolate-size: allow-keywords` with `height: auto`, or a grid row from `0fr` to `1fr`. Never a guessed `max-height`; the curve lies about where the end is.

**Scroll as the hand on the thing.** The one good use of scroll is to let it turn, open or run the subject: the hinge opens, the route draws, the day passes.

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .stage .part { animation: open linear both; animation-timeline: view(); animation-range: cover 20% cover 70%; }
  }
}
```

Never take over the speed or direction of the scroll. Never hide the words behind it.

**Waiting.** Under 200ms show nothing. From then on, the label on the pressed control changes. If a skeleton appears, keep it at least 400ms, or it flickers. Past ten seconds, name the real step.

**Finishing.** Rare, so spend here. One mark that belongs to the subject: the stamp lands, the tray slides in, the light goes green. Under 700ms, and it leaves something behind that is still there afterwards. Confetti belongs to nobody.

Working versions of all of these, with keyboard use and reduced motion: `antislop component`.

## 8. Reduced motion is a second design

Not an off switch. Keep every answer and drop the travel: a fade of the same length, a colour change, the finished drawing. Stop loops and parallax completely. The dealt tokens set all times to zero under `prefers-reduced-motion`; then add back a short fade where a change would otherwise be missed.

Anything that moves by itself for more than five seconds needs a visible way to stop it.

## 9. Keep it smooth

- Move `transform`, `translate`, `scale`, `rotate`, `opacity` and `clip-path`. Changing width, height, top or margin makes the browser lay out the page on every frame.
- Blur and large shadows are costly on phones. Cross-fade between two finished states instead.
- `will-change` just before and off again after. Not on everything.
- Test on a phone, or with the processor slowed four times. If it drops frames, make it smaller, not longer.

## 10. The lazy version, and the better one

| Generated | Why it fails | Instead |
|---|---|---|
| every section fades up as you scroll | the reader waits for text that was already there | text is simply there. One thing on the page moves, because it is the subject |
| every card lifts and grows on hover | says "I can be clicked" about things that cannot | only what acts answers, by its edge, colour or picture |
| headline types itself or splits into letters | slower than reading | set it well |
| numbers count up | false for a second, and nobody asked | the number, beside what it is compared to |
| blobs drift behind the text | movement with no cause pulls the eye off the words | a still picture of the thing |
| buttons that chase the pointer | the target moves away from the hand | a bigger target |
| a marquee of logos | cannot be read or stopped | a still row, or one sentence naming the best one |
| everything bounces | weight means nothing if all things weigh the same | overshoot only for what was thrown or dropped |
| the page slides when anything opens | the place is lost | the thing opens where it was asked for |

## 11. Check it

1. Slow everything to a tenth (browser tools, Animations). Look for jumps at the start and end, and for two things that should move together and do not.
2. Click fast, twice. Press Escape half way. Turn the phone.
3. Turn on reduced motion. Is every answer still there?
4. Record it and watch without sound or context. Can someone say what happened?
5. Take each motion out. If nobody would miss it, leave it out.
