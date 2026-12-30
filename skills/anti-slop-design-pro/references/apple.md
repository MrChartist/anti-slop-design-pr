# Apple platforms

For Swift and SwiftUI on iPhone, iPad and Mac, and for web pages that people open on them. `antislop lint` reads `.swift` files and finds most of section 2 and part of section 4.

## 1. The two generated apps

Measured over 12 unguided generated screens, 33 made with design skills and 346 screens from human projects:

- **The default app.** Of ten patterns below, unguided screens had seven each. Human code had almost none.
- **The costume app.** One skill brought those ten down to under one, and raised six new ones from almost none to more than three: near-black, spaced small capitals, a giant soft numeral, a glowing line, dots between words. Telling a model what to avoid gave it a uniform.

So: put the subject's real state on the screen, use the system's own parts, and spend character in one place.

## 2. Tells

**Default**

| Tell | Do instead | Fine when |
|---|---|---|
| a two-colour gradient card on top | the real object, or a plain `Section` | the gradient is data: sky, heat |
| three coloured stat tiles in a row | `LabeledContent` rows, or one figure that leads to an action | three measures people compare daily |
| emoji as icons | `Label("Portfolio", systemImage: …)` | reactions, the person's own words |
| a symbol on a pale square of its own colour | the bare symbol with `.foregroundStyle(.tint)` | a settings list, solid tiles |
| a button painted by hand | `.buttonStyle(.borderedProminent).controlSize(.large)` | one brand style that handles pressed and disabled |
| `ScrollView { VStack { Text("Title").font(.largeTitle)` | `NavigationStack { List … .navigationTitle("Title") }` | onboarding, a game, a camera |
| every row in its own grey box | `List` with `.insetGrouped` | a grid of real objects |
| shadows on content | nothing; ground and spacing separate | something that floats or is dragged |
| "Good morning, Alex" over invented numbers | open on the thing they came to do | the greeting says something true |

**Costume**

| Tell | Do instead | Fine when |
|---|---|---|
| spaced small capitals over each value | a `Section` header, or nothing | one instrument legend |
| `.preferredColorScheme(.dark)` for mood | semantic colours, both schemes | photo, video, night use |
| a 72-point rounded numeral | `.largeTitle` with `.monospacedDigit()` | read at arm's length: timer, pace |
| a line or marker glowing in its own colour | contrast | it depicts light |
| "3 left · 12 min · Easy" | a second line | one short line of facts |
| glass on cards and rows | glass only on what floats | controls over media |

## 3. Liquid Glass

It belongs to the layer that floats over content: tab bar, toolbar, sidebar, sheet, a small group of controls. System parts have it already, so **the first step is deletion**: opaque toolbar backgrounds, custom bar appearances, blur strips.

- `.glassEffect(.regular, in: .capsule)` after padding; `.interactive()` only on controls.
- Neighbours share a `GlassEffectContainer`. One `.glassProminent` action per view.
- Never on rows, cards, text blocks or page backgrounds, and never glass on glass.
- `.clear` only over photographs or video, with dimming beneath.
- Before version 26: one modifier with `if #available`, falling back to `.bordered`, `.borderedProminent` or `.regularMaterial`. Never imitate glass with blur, a white line and a shadow.

## 4. The floor

- **Every icon button has a name.** `Button("Add", systemImage: "plus") {}` with `.labelStyle(.iconOnly)`. Missing in 7 percent of shipped human screens; the most useful check here.
- **Text grows.** Text styles, not fixed sizes; `@ScaledMetric` for what stands beside text; `ViewThatFits` when a row gets too long. No fixed heights on text.
- **Tap targets** 44 by 44 points on iPhone, 28 by 28 on Mac.
- **Real controls.** `Button`, not `.onTapGesture`, or VoiceOver does not know it can be pressed.
- Swipes and drags have the same action in a menu or as an accessibility action.
- Reduce Motion: keep the answer, replace the travel with a fade.
- Never colour alone. Semantic colours or asset variants, so dark works.
- `ContentUnavailableView` for empty, a retry for failed.

## 5. Craft

- **Type, size over line:** large title 34/41, title 28/34, 22/28, 20/25, headline and body 17/22, callout 16/21, subheadline 15/20, footnote 13/18, caption 12/16 and 11/13. Mac body is 13/16. Rank with weight and `.secondary` before size.
- **Numbers that change:** `.monospacedDigit()` with `.contentTransition(.numericText(value:))`.
- **Corners:** inner is outer minus padding; on 26 let `ConcentricRectangle` do it.
- **Springs:** `.smooth` for things asked for, `.snappy` for small answers, `.bouncy` only after a throw. Pressed scale 0.97.
- **Haptics:** `.sensoryFeedback` on a finished thing, before a destructive one, and on your own detents. System controls have theirs.
- **Tabs** go to places and never act; five at most. **Sheets** one at a time, with detents and a grabber.
- **iPad** shows another level, not a wider phone: `NavigationSplitView`. Branch on size, not on the device.
- **Mac:** every command in the menu bar with its keys, a Settings scene, windows of any size.

## 6. Web pages on Apple devices

- `font-family: system-ui, -apple-system, sans-serif`. Never ship SF as a font file.
- Fields at 16px or more, or iPhone zooms in and stays there.
- `viewport-fit=cover` with `env(safe-area-inset-bottom)` on bars at the bottom.
- `100svh` for first screens, `100dvh` for app shells, `100vh` only as the fallback line before them.
- `:hover` inside `@media (hover: hover)`, or it sticks after a tap.
- Safari has no `prefers-reduced-transparency`, so blurred bars must be readable as they are.
- What came out differently in WebKit (seen side by side on this kit's own parts, December 2026; look again before relying on it):
  - `filter: drop-shadow()` or `blur()` on a shape inside an `<svg>` does nothing. Put it on the `<svg>`, or use a real `<filter>` with `filter: url(#id)`.
  - `mix-blend-mode` over something that moves can paint the layer as it is. Never let the words depend on a blend.
  - A floated `<legend>` still sits on the edge of its fieldset. `legend{display:contents}` and style a span inside it.
  - `overflow: clip visible` clipped both ways. Make the box taller instead.
  - An image at `height:100%` in a `1fr` grid row can grow over its neighbour. Use a flex column with `flex:1 1 0; min-height:0`.
  - A colour given with `var()` to a filter written in the page (`lighting-color`, `flood-color`) came out white or black. Let the filter make only shade and keep the colour in CSS, or write the filter from script.
  - Two stops of a hard-edged gradient both below 0% painted the first colour. Clamp them.
  - A font service may send fixed widths of a variable face, so in-between `font-stretch` values jump. Measure what was drawn.
- `color-scheme: light dark`, and the right `type`, `inputmode` and `autocomplete`.
- The clock and the battery belong to the page too. A page that is dark in both modes says so with `.preferredColorScheme(.dark)`; `.environment(\.colorScheme, .dark)` alone leaves a black clock on a black sky. The tint does not reach over a picture either: glass keys on a photograph take `.tint(.primary)`.
- Feeling at home comes from behaviour. A drawn phone, a fake status bar and SF Symbols on the web are imitation, and the last is not licensed.

Colours, corners and motion as tokens: `antislop direct "…" --house apple`, `ios` or `macos`.
