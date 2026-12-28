# iPhone apps: every app, screen and native part

Real SwiftUI, not pictures of apps. Everything here is built and run on a simulated iPhone before it is called done.
Rules for all of it are in [`references/apple.md`](../skills/anti-slop-design-pro/references/apple.md).

**How it is laid out**

- `ios/OnPurpose.xcodeproj` opens in Xcode. Every app is its own target: choose one and run it.
- `ios/Kit` is shared by all of them: colour, type, glass, motion, touch feedback, and the native parts of section 2.
- `ios/Apps/<Name>` is one app. It needs only its own folder and `Kit`, so it can be lifted into another project.
- `ios/shoot.sh` builds the apps and photographs every listed screen, light and dark, with normal and very large text.

**Done means:** it builds without errors, opens without a crash, reads well in light and dark, holds at the very large text size, every control has a name for VoiceOver, and somebody has looked at its pictures.

State: `to do`, `written` (the code is there, not yet looked at), `built` (compiles and opens), `finished` (also looked at in all four ways).

## 1. Whole apps

Each app has one idea that could only be its own. None is a recolour of another. All names, places and figures are samples.

| No. | App | The one idea | Screens | State |
|---|---|---|---|---|
| 1 | **Tides** | The day is a sea level. Drag along the day: the water on the screen rises and falls with it, and the light turns | today, the week, one beach, all beaches, warn me, first start, no signal, settings | finished |
| 2 | **Loaf** | Cooking with floury hands: one step fills the screen, the elbow is enough, timers live on the Lock Screen | recipes, one recipe, step by step, timers, shopping, how it went, first start, empty | finished |
| 3 | **Night Line** | The next bus is the size of its urgency. The ride counts stops, not minutes | where to, departures, on the way, get off now, saved places, ticket, late or cancelled, settings | finished |
| 4 | **Hut** | Booking a place to sleep by the walk to it, not by stars | huts on the path, one hut, choose nights, who comes, pay, the booking, door code offline, past stays | finished |
| 5 | **Cabinet** | A museum in the pocket: an object fills the screen, turn it, light it, hear it | rooms, one object, light it, listen, my shelf, tickets, first start, search | finished |
| 6 | **Aloud** | A radio you use without looking: the whole screen is the dial | tune, now playing, saved, sleep timer, one programme, search, in the car, no signal | finished |
| 7 | **Even** | Money between friends told in sentences, settled in one go | who owes what, add by speaking, one friend, a trip, settle, receipts, first start, empty | finished |
| 8 | **Lamp** | A home is a floor plan with real light in it. Touch the room, not a list | the house, one room, one lamp, scenes, away, who is home, add a lamp, a lamp is lost | finished |
| 9 | **Green** | Plants ask for one thing a day, and nothing else | today, one plant, add by photograph, a year of leaves, it looks ill, rooms by light, on holiday, empty | finished |
| 10 | **Margin** | Reading where your notes stand beside the line they belong to | shelf, page, note beside a line, all notes, type and light, search in book, finished, first start | finished |
| 11 | **Pace** | A run told by the next thing you will feel, not by twenty figures | ready, running, paused, the run, the week, a route, watch face, first start | finished |
| 12 | **Post** | Letters that take a day to arrive, on purpose | desk, write, choose paper, on its way, arrived, one friend, drawer, first start | finished |

12 apps, 96 screens. Each also gets, where it earns it: a Home Screen widget, a Lock Screen widget, a Live Activity, a control for Control Centre, and an iPad layout.

## 2. Native parts

Each works in any SwiftUI app. "System" means Apple's own control is used and only dressed, which is always tried first.

### A. Ground and finish
| No. | Part | Kinds and states |
|---|---|---|
| A1 | Colour set | one accent and its pair, light, dark, higher contrast |
| A2 | Type set | all text styles, wide and condensed cuts, serif, rounded, numbers that hold still |
| A3 | Glass on photographs | clear, regular, tinted, dimmed below; older systems fall back |
| A4 | Glass that joins and parts | two controls meet, one splits in three |
| A5 | Soft key | raised, pressed, off, large text |
| A6 | Paper | sheets with true shadows, lifted by a finger |
| A7 | Corners | nested, following the screen's own |
| A8 | Moving colour ground | slow mesh of colour, still when motion is reduced |
| A9 | Photograph under text | shade measured from the picture itself |
| A10 | Touch feedback set | done, warning, detent, weight |

### B. Buttons
| No. | Part | Kinds and states |
|---|---|---|
| B1 | Main button | rest, pressed, working, done, failed, off |
| B2 | Glass button | prominent, plain, round, over a photograph |
| B3 | Hold to do it | ring, fill, let go early |
| B4 | Slide to do it | start, half way, let go, done |
| B5 | Button that becomes its result | send to sent, buy to receipt |
| B6 | Add, with a count inside | none, one, many, last one |
| B7 | Floating action | one, opens to four, hides on scroll |
| B8 | Undo that runs out | bar, ring, by shaking |
| B9 | Menu button | short press acts, long press offers |
| B10 | Sign in and pay | system buttons, right sizes |

### C. Getting around
| No. | Part | Kinds and states |
|---|---|---|
| C1 | Tab bar | three to five, shrinks on scroll, with search, badge |
| C2 | Bar above the tabs | now playing, a running timer, small and full |
| C3 | Title that shrinks | large, inline, over a photograph |
| C4 | Toolbar | one action, groups, overflow, while selecting |
| C5 | Zoom into a thing | card to page and back by dragging |
| C6 | Pages side by side | dots, peeking edge, last one |
| C7 | Section jumper | pills that follow the scroll |
| C8 | Side list for iPad | two and three columns, folded |
| C9 | Search | in the bar, as a tab, suggestions, nothing found |
| C10 | Way back | where am I, back to top, back two steps |

### D. Sheets and what appears on top
| No. | Part | Kinds and states |
|---|---|---|
| D1 | Sheet with stops | peek, half, full, over a live map |
| D2 | Sheet from its button | grows out of the thing pressed |
| D3 | Ask before harm | what will be lost, said plainly |
| D4 | Popover on iPad, sheet on iPhone | one source |
| D5 | Message that passes | done, with undo, failed, no signal |
| D6 | Long press preview | peek and actions |
| D7 | Coach mark | one tip, pointing, gone for good |
| D8 | Permission, asked first | why, not now, was refused |

### E. Lists and rows
| No. | Part | Kinds and states |
|---|---|---|
| E1 | Plain list | with picture, value, status, two lines |
| E2 | Row that opens in place | one open, several |
| E3 | Swipe actions | one, two, full swipe, same in the menu |
| E4 | Reorder | grab, lift, drop, with VoiceOver |
| E5 | Select many | start, count, act, cancel |
| E6 | Sections by day | headers that stick |
| E7 | Pull to refresh | own picture, says what is new |
| E8 | Loading list | shapes that match what comes |
| E9 | Empty | first time, cleared, no result |
| E10 | Failed | retry, what still works |

### F. Cards and pictures
| No. | Part | Kinds and states |
|---|---|---|
| F1 | Photograph card | title in glass, light and dark picture |
| F2 | Stack to throw through | yes, no, back |
| F3 | Wallet of cards | fanned, one out |
| F4 | Before and after | slide between |
| F5 | Shelf that scrolls sideways | snaps, peeks, turns slightly |
| F6 | Grid of photographs | pinch from year to day |
| F7 | One photograph | zoom, drag down to close, share |
| F8 | Object that turns | by finger, light follows |
| F9 | Ticket | front, back, tear off, code bright |
| F10 | Card with a live figure | rises, falls, stale |

### G. Fields and forms
| No. | Part | Kinds and states |
|---|---|---|
| G1 | Text field | rest, typing, right, wrong, off |
| G2 | Code from a message | fills itself, wrong, again |
| G3 | Amount pad | own keys, too much |
| G4 | Card number | spacing, brand, scan |
| G5 | Address | finds itself, by hand |
| G6 | Long form in steps | one question at a time, back, saved |
| G7 | Photograph picker | choose, camera, crop, refused |
| G8 | Speak it | listening, heard, fix a word |
| G9 | Signature | draw, clear, turn sideways |
| G10 | Sign in | passkey, Apple, email |

### H. Controls
| No. | Part | Kinds and states |
|---|---|---|
| H1 | Switch, segment, stepper | system, dressed |
| H2 | Thick slider | brightness, volume, with a symbol |
| H3 | Range | two ends, middle moves whole |
| H4 | Dial | detents you can feel |
| H5 | Wheel of values | one, two joined |
| H6 | Colour | swatches, by finger, from a photograph |
| H7 | Rating | half steps, without stars |
| H8 | Date and nights | one, range, not free |
| H9 | Time on a ring | sleep, start and end |
| H10 | Filter | chips, sheet, how many are left |

### I. Outside the app
| No. | Part | Kinds and states |
|---|---|---|
| I1 | Home Screen widget | small, medium, large, tinted, clear |
| I2 | Lock Screen widget | round, wide, one line |
| I3 | Live Activity | Lock Screen, running, late, ended |
| I4 | Dynamic Island | small, held open, two at once |
| I5 | Control Centre | switch, button, value |
| I6 | Notification | with picture, actions, grouped, quiet |
| I7 | Watch | a glance, crown, one tap |
| I8 | Siri and Shortcuts | ask, answer as a card |
| I9 | Share sheet | what others see when you send it |
| I10 | App icon | light, dark, tinted, in layers |

### J. Data
| No. | Part | Kinds and states |
|---|---|---|
| J1 | Line you can hold | figure under the finger, compare two |
| J2 | Bars | day, week, year, aim |
| J3 | Ring | one, three, past the aim |
| J4 | Year of days | dots, streak without shame |
| J5 | Map with places | clusters, chosen, route |
| J6 | Live figure | digits roll, up, down, old |
| J7 | Table on a phone | sorts, first column stays |
| J8 | Comparison | two things, only what differs |

### K. Moments
| No. | Part | Kinds and states |
|---|---|---|
| K1 | First start | shows the thing itself, no slides of promises |
| K2 | Choose a plan | what you get, honest price, restore |
| K3 | It worked | paid, sent, booked, each its own |
| K4 | Waiting | under a second, some seconds, minutes, in the background |
| K5 | No signal | what still works, when it was last right |
| K6 | Something broke | what, what now, tell us |
| K7 | Settings | system look, search, account, leave |
| K8 | What is new | one screen, once |
| K9 | Delete my account | easy to find, honest |
| K10 | Rate us | asked once, after something good |

11 groups, 106 parts, each with its kinds and states. All 106 are written, one file each, in `ios/Apps/Parts`. The watch (I7) is also a small app of its own in `ios/Watch/Parts`.

## 3. Order of work

1. The kit (A) and **Tides**, until both are finished: they set the level for the rest.
2. One app at a time, in the order above. Every app brings the native parts it needs into `Kit`.
3. What is still missing in section 2, group by group.
4. On a real iPhone, from a MacBook: touch, feedback in the hand, speed, VoiceOver by ear. None of this can be judged on a simulated phone.
