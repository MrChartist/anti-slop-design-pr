# iPhone apps

Twelve small apps and one catalogue, written in SwiftUI for iOS 26 with Apple's own glass, controls and motion. No outside packages.

| App | What it is | The idea it is built on |
|---|---|---|
| Tides | when one can walk out | the sea covers the screen as far as it covers the beach |
| Loaf | cooking with floury hands | one step fills the screen, its timers call you even when the phone is locked |
| Night Line | night buses | the bus comes nearer on a dark street |
| Aloud | sound for sleeping | an old radio dial; every sound is made by the phone, none is recorded |
| Cabinet | a small museum | a finger is the lamp, and real relief answers it |
| Lamp | lights at home | the floor plan; light falls through the doors |
| Even | who owes whom | two people on one beam |
| Post | letters that take a day | write, fold, seal, wait |
| Hut | mountain huts | drag to walk the path, the hut one comes to fills the sky |
| Green | plants | one plant a day; hold to pour |
| Margin | reading | step back from the page and the notes stand beside their lines |
| Pace | running against last week | the edge of the phone is the track |
| **Parts** | 106 native parts | one file each, with every kind and state, ready to copy |

## Open them

On a Mac with Xcode 26 or later:

1. Open `ios/OnPurpose.xcodeproj`.
2. Choose an app in the bar at the top, choose an iPhone beside it, press Run.
3. On your own iPhone: under *Signing & Capabilities* choose your team, and change `com.example.onpurpose` to a name of your own.

The watch app is *PartsWatch* in the same list: choose it, choose a watch, press Run.

## Copy a part

Every file in `Apps/Parts/<group>/` has two halves. The upper one, below `MARK: The part`, stands on its own: copy it into any SwiftUI project. The lower one shows it in use.

## How they are checked

- `shoot.sh OUT [App…]` compiles the apps on a Mac, opens every screen named in `app.json` on a simulated iPhone, by day, by night and at large text, and takes a picture. GitHub does the same on every push (`.github/workflows/ios.yml`).
- A screen is opened with `-screen <name>`, and `-now <time>` sets the clock.
- `node tools/ios-project.mjs` writes the Xcode project again after an app was added. `node tools/ios-icons.mjs` draws the icons.

What a simulated phone cannot show: how a press feels, how loud a sound is, how fast it runs in the hand, how it is to use with VoiceOver by ear. That needs a real iPhone.

Pictures and texts, with their makers: [CREDITS.md](CREDITS.md). Data in the apps is made up.
