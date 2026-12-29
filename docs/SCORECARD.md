# The scorecard

Ten points in each column, each for something anybody can check. No points for taste, and none for a promise. We score ourselves by the same list as everyone else, and again after every round of work.

**Pages made with it.** The mark for “would you put it live” in the blind test ([COMPARE.md](COMPARE.md)). Measured, never argued. Of the newest round a kit was in: three pages, for UI UX Pro Max two of them, and for taste-skill three of an older round.

**Ready parts.** 2: any finished parts at all. 4: more than a hundred. 6: more than five hundred. +1: each was opened, pressed and tabbed through before it went in. +1: they work without installing anything. +1: they come as components for the big frameworks. +1: native parts for phones.

**Checks.** +1 each: reads the source; opens the page and measures it; phone and computer; keyboard; forms really sent; every page of a site in one run; only what a change added; notes beside the changed line; a picture of each fault; mends by itself what has one answer.

**Reach.** +1 each: installs with one command; more than ten assistants; a check after each edit in five or more of them; an MCP server; more than ten frameworks explained; more than twenty; a start page in five or more languages; in ten or more; versioned releases with a changelog; a guide to look at without downloading.

**Working together.** +1 each: asks the person first; shows looks to choose from; names real sites to study; takes references the person likes; versions side by side; picking a part in the running page; leaves alone what works; learns from corrections; the finished work is read by fresh eyes; publishes tests it lost.

## Where everyone stands

29 December 2026. Read from the full repositories, file by file; “?” means that we cannot say.

| | Pages | Ready parts | Checks | Reach | Working together |
|---|---|---|---|---|---|
| **On Purpose** | **8.8** | **10** | **10** | **8** | **10** |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 6.2 | 2 | 5 | 7 | 6 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 6.4 | 0 | 8 | 6 | 8 |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | 5.1 | 7 | 6 | 4 | 6 |
| [ui-craft](https://github.com/educlopez/ui-craft) | ? | 2 | 6 | 4 | 7 |
| [hallmark](https://github.com/Nutlope/hallmark) | ? | 3 | 5 | 2 | 5 |
| [frontend-design](https://github.com/anthropics/skills) | 7.0 | 0 | 0 | ? | 1 |

In pages we were behind Impeccable a round ago: 7.4 against 7.7, five pages, everybody's first try. The new figures are kinder to us than that: on two of the three pages ours was a later try, after reading what the judges had written, and on the crypto page it was the sixth, while the others stood there with their first. On the one page that was new for everyone it was 8.7 against 7.0 and 6.0. What cost us marks each time, and what we changed, is in [COMPARE.md](COMPARE.md).

We wrote the list, so it asks for what we think matters, and that favours us. In Reach two things are still missing: a release on GitHub with its number (1.1.0 is on `main`, not yet released), and a guide to look at without downloading. A full column means that each thing on the list is there. It does not mean that it is perfect, and for the parts and the checks we can show how far from perfect.

Every one of the 929 parts was looked at again on 28 and 29 December 2026, and 718 were mended; the 218 that still looked weakest or oldest went round a second time. The people who did it were AI workers who marked their own work, 8.28 before and 8.99 after in the first round, so read those figures as “better than it was”, not as a grade. A few are still below nine: a ceramic button, a rope switch, a page of open jobs. What is not a matter of taste is measured: every part is pressed, tabbed and tapped by `npm run test:parts`.

## How much the checks really find

Four small websites, forty faults hidden in each: [eval/checks](../eval/checks/). A tool gets a point for a fault it names, half a point for coming near. Marked by a reader who had the reports under letters and knew none of the tools. “False” is what it complained of in the copy where nothing is wrong.

| Site | On Purpose | Ours, one round of work earlier | Impeccable's detector |
|---|---|---|---|
| theatre, never seen before | **21** of 40, 2 false | 11, 4 false | 3.5, 3 false |
| clinic, never seen before | **15.5** of 40, 9 false | 7.5, 11 false | 1.5, 1 false |

So on a site it has never met, `checkup` finds between a third and a half of what is wrong. The rest still needs a person.

Then we studied what it missed and mended it. After that the numbers go up, and they are worth less, because we knew the answers: office went from 12.5 to 38.5, shop from 18.5 to 23 in its first round and further since. The false alarms in the four clean copies were traced one by one to their causes.

**What is unfair about it.** We ordered the sites, and wrote the brief for the people who made them. We had been adding checks of behaviour just before, and the faults are mostly of that kind. Impeccable's detector looks for something else, the look of a machine, in the source and on the page; three of forty is no verdict on what it is made for. Its engine, version 0.1.56, was run as its readme says. The checking scripts of the other kits we only read.
