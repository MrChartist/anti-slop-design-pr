# In React, Vue, Svelte, Next, React Native, Flutter

The parts and tokens here are plain HTML, CSS and JavaScript, so they can go anywhere. Port the behaviour, in the project's own habits: read a neighbouring component first and match how it names, styles and tests. If the project has its own dialog, menu or select, keep theirs and take only the look.

## Tokens first

`antislop direct … --css 1 > tokens.css`, then `antislop tokens tailwind tokens.css` or `shadcn`. One place holds the values; everything else points there. In shadcn, `accent` is the tint behind a hovered row and your loud colour is `primary`: they are not the same word.

## Any framework that draws components

| In the part | In a component |
|---|---|
| `for (const s of document.querySelectorAll('.c-x'))` | one element, reached by a ref; nothing asks `document` |
| listeners on `window`, observers, `requestAnimationFrame`, intervals | started when it mounts, **all** stopped when it leaves. This is where ports leak |
| `s.style.setProperty('--x', …)` on every frame | keep it. Do not put a moving value in state: that redraws the tree sixty times a second |
| `id="part-1"` with `aria-controls`, `for` | an id made per copy (`useId`, `$props.id()`), or the second one on the page steals the first one's label |
| `<style>` with `.c-x` in front | a CSS module, scoped style or Tailwind layer. `@keyframes` names are global: keep the prefix |
| text in the markup | props, with the long, the empty and the one-word case tried |

## What the server draws

- The clock, random numbers, the width of the window and the saved theme differ on the server. Draw something true for everyone first (“Open 9 to 18”), then the live version after it mounts, in the same space so nothing jumps.
- The theme is set by one small script in the head, before the first paint. A theme set after mounting flashes white.
- The first screen's words and picture are in the HTML, visible without scripts. Never `opacity: 0` until something mounts.

## React and Next

- Parts with no movement or input stay server components; `'use client'` goes on the smallest piece that needs it, not on the page.
- `<dialog>` with `showModal()`, `popover` and `inert` work as they are. In React 18 `inert` has to be written `inert=""`; from 19 it is a boolean.
- `next/image`: the hero gets `priority` (in 16, `preload`) and a real `sizes`, otherwise phones load the desktop file. `next/font` gives a variable: point `--font-display` at it.
- An exit animation needs the element to stay for its length: CSS `@starting-style` with `transition-behavior: allow-discrete` covers popovers and dialogs without a library.

## Vue, Svelte, Astro

- Vue: `<Transition>` for one thing coming and going, `<TransitionGroup>` when a list closes its gap. Class names of the part under `<style scoped>`; children need `:deep()`.
- Svelte: `use:` actions or attachments carry the part's script almost unchanged, and give you the place to stop it. `transition:` respects nothing by itself: check `prefers-reduced-motion`.
- Astro: the part drops in as it is. Its script runs once; after a view transition listen for `astro:page-load`.

## React Native and Expo

There is no CSS. Bring the numbers: colours, sizes, radii, springs.

- Movement runs in Reanimated on the UI thread, with springs; scale a pressed control to about 0.97. Read `useReducedMotion`.
- 44pt on iOS and 48dp on Android at least, with `hitSlop` for small marks. `accessibilityRole` and `accessibilityLabel` on everything pressable.
- Text grows with the system setting. Do not turn `allowFontScaling` off; let rows get taller.
- Safe areas on every edge, the keyboard moving the field into view, the system's back gesture left alone.
- Glass: the platform's own material where it exists, a solid surface elsewhere. A blur over a scrolling list is expensive on older Android phones.
- Lists of any length are virtual lists. Lists people expect from the platform (settings, share, pick a date) use the platform's.

## Flutter

- `ThemeData` with your own `ColorScheme` and a `ThemeExtension` for what it has no word for. Untouched Material 3 purple is the Flutter version of the indigo gradient.
- `AnimatedContainer` and friends for small changes, a controller with a `SpringSimulation` for anything a finger throws. `MediaQuery.disableAnimationsOf(context)`.
- `BackdropFilter` inside `ClipRRect`, few and small. `Semantics` labels on anything drawn by hand.
- `SafeArea`, `TextScaler` respected, 48dp targets.

## Then check it as people get it

`look`, `stress` and `checkup` open whatever address runs, so point them at the dev server: `antislop checkup http://localhost:3000`. On a phone app, take screenshots of every screen at the largest text size, light and dark, and go through the finish list in SKILL.md with your eyes.
