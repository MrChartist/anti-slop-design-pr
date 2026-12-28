# Held against the other kits

December 2026. The marks out of ten are in [SCORECARD.md](SCORECARD.md). We read the open kits people install for the same job, listed where each is better, and let four of them build the same three pages as ours for judges who did not know whose was whose.

## The blind test

Three briefs: a landing page (Quorum, meeting notes), a local shop (Halden Cycles) and a working screen (Coldline, a cold store at night). Five builders: this kit, [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [taste-skill](https://github.com/Leonxlnx/taste-skill), Anthropic's [frontend-design](https://github.com/anthropics/skills), and one with no kit at all. One model built all fifteen pages, one attempt each. Three judges got the pages under letters, shuffled anew for each page and each judge, used them live at two sizes and marked them from 1 to 10.

Nine rankings, three judges by three pages:

| Built with | First | Second | Third | Fourth | Last | Mean place | Clear | Own | Made | Works | Brief | Would ship |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **On Purpose** | 5 | 3 | 1 | 0 | 0 | **1.6** | 9.3 | 8.0 | 8.7 | 8.9 | 8.9 | 8.4 |
| frontend-design | 1 | 4 | 3 | 1 | 0 | 2.4 | 8.8 | 8.3 | 8.1 | 8.6 | 8.7 | 7.7 |
| no kit | 2 | 1 | 4 | 2 | 0 | 2.7 | 8.8 | 8.0 | 7.6 | 7.7 | 8.7 | 7.3 |
| UI UX Pro Max | 1 | 1 | 1 | 5 | 1 | 3.4 | 8.7 | 5.9 | 7.3 | 8.6 | 8.7 | 6.6 |
| taste-skill | 0 | 0 | 0 | 1 | 8 | 4.9 | 7.1 | 6.3 | 6.2 | 7.3 | 7.4 | 5.1 |

Page by page, the mean place of each:

| | Landing page | Local shop | Working screen |
|---|---|---|---|
| **On Purpose** | 2.0 | 1.3 | 1.3 |
| frontend-design | 1.7 | 2.7 | 3.0 |
| no kit | 2.3 | 2.0 | 3.7 |
| UI UX Pro Max | 4.3 | 4.0 | 2.0 |
| taste-skill | 4.7 | 5.0 | 5.0 |

Ours lost the landing page to frontend-design, narrowly, and was first on the other two. In "own", whether a page could only be about its subject, frontend-design was ahead of us.

![The landing page, five times](img/compare-a.jpg)
![The working screen, five times](img/compare-c.jpg)

**What it does not show.** The judges are AI agents, not people. We ran it ourselves, and wrote the briefs. Three pages are few, and a place more or less is noise. The builder without a kit did well: a strong model needs less help than it did, and a kit earns its place only where it adds something. Impeccable is not in this test. Its detector we did run, against forty hidden faults in each of two websites: [SCORECARD.md](SCORECARD.md). Everything needed to run it again, or against us, is in [eval/blind](../eval/blind/).

**What ours was marked down for, and what we did.**

| Said by the judges | Done |
|---|---|
| The glossy pencil lies beside the headline and explains nothing | The method now asks that the thing does its job in front of the reader, with this page as the example |
| On the phone the price tags lose their words: bare €95, €38 | `checkup` finds it: “on the phone it says only €95; on a computer it says Full service €95” |
| The form says “we have you down” when nothing was sent | Named in the finishing pass |
| A line in the table climbs into the next row | Named in the finishing pass and in the chart guide |
| The headline is a whole sentence, four to six lines | Named in the finishing pass |
| (of another page) after sending, the answer opens below the screen | `checkup` fills in and sends every form and says so. In seven of our own parts it found forms that answered off the screen or not at all; all are mended |

## Where others are better, or were

| Kit | What it has that we lacked | Now |
|---|---|---|
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 194 kinds of product, each with a style and colours | We list 330 trades with real sites to study in each. Every address was tried; the ones that would not open for a machine say so. We do not hand out a style for a trade: that is how a trade comes to look the same |
| | Guidance for 23 stacks | Twenty-six in `references/frameworks.md`, SwiftUI in `references/apple.md` |
| | A table of which chart for which data | `references/charts.md` |
| | A readme in 13 languages | A start page in sixteen, the rest in English |
| [Impeccable](https://github.com/pbakaus/impeccable) | Findings as SARIF and as notes on the changed line | `lint --as sarif`, `--as github`, `--since main` |
| | A check after each edit in six tools (taste-skill: three) | Set up for eleven: `init --for cursor,gemini,copilot`. Written from their documentation, not yet run inside each one ([docs/ASSISTANTS.md](ASSISTANTS.md)) |
| | Picking a part in the running app and trying versions of it | Here since 1.1.0: `live`. Click a part, write what should change, or flip through three versions in place |
| [hallmark](https://github.com/Nutlope/hallmark) | A reviewer who did not build it; tokens for Tailwind, shadcn and DTCG | `references/critique.md`; `antislop tokens` |
| | A test anyone can run | [eval/blind](../eval/blind/) |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Tools for your own photographs; a changelog; releases | `antislop pictures frame shop.jpg`: how it is cut on phone and computer, where words can stand, how dark it has to be there. Changelog yes. **No releases yet** |
| [oil](https://github.com/oil-oil/oil-ui) | Several real versions side by side with the page you have today | `antislop compare` |
| [ui-craft](https://github.com/educlopez/ui-craft) | A score, and only the new findings | `--since`. No single score: a number invites chasing it |
| [gesso](https://github.com/Gesso-Build/skills), [unprompted](https://github.com/mocasus/unprompted) | Mending faults by itself | `antislop fix` mends what has only one right answer, and shows every line first. The rest needs a decision |
| [apple-design-skill](https://github.com/dickwu/apple-design-skill) | Apple's guidelines, page by page | One chapter in our words, twelve SwiftUI apps and 106 native parts to look at |

## What we found nowhere else

From reading files and readmes, so something may have escaped us.

- `ask` shows one screen drawn in every look, to press; the answers bind every later step, and the finished site is held against them.
- `checkup` uses a whole finished site as a visitor would, walks a booking to its last step, does the sums again, and reports with pictures. (taste-skill also tabs through a page, sends its forms and crops a picture of each fault, one page at a time.)
- 1,006 parts with no dependencies, each opened, pressed and tabbed through in a browser before it was let in, and each to be had for React, Vue, Svelte, Solid, Astro or as a custom element. (taste-skill has 339 finished sections and some hundred smaller pieces, as plain HTML.)
- 330 trades with the sites worth studying in each, from the whole world and from India.
- Native iPhone apps and parts, photographed on a simulated iPhone.
- Two meters: one for the look of a machine, one for the costume put on to hide it.
- Published tests that include the rounds we lost: [eval/RESULTS.md](../eval/RESULTS.md).
