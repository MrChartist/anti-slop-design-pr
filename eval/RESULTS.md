# What was tested, and what it showed

Small tests, run by the people who made the kit. Read them as evidence of direction, not proof.

## 1. Do the two meters measure what they claim?

`look` on real sites, December 2026. Drift at 7 on either meter, or 10 together, is flagged.

| Site | default | costume | broken for someone |
|---|---|---|---|
| stripe.com | **15** | 4 | 3 kinds |
| tailwindcss.com | **9** | 3 | 3 |
| press.stripe.com | 2 | **7** | 3 |
| obsidian.md | 6 | 0 | 0 |
| linear.app | 5 | 2 | 5 |
| ghost.org | 5 | 2 | 1 |
| basecamp.com | 5 | 0 | 2 |
| kottke.org | 4 | 0 | 1 |
| en.wikipedia.org/wiki/Typography | 3 | 2 | 3 |
| are.na | 1 | 2 | 3 |
| gov.uk | 0 | 2 | 0 |
| apple.com | 1 | 0 | 0 |
| pentagram.com | 1 | 0 | 3 |
| theguardian.com | 1 | 0 | 1 |
| panic.com | 0 | 0 | 5 |
| rauno.me | 0 | 0 | 3 |
| teenage.engineering | 0 | 0 | 2 |
| sqlite.org | 0 | 0 | 1 |
| patagonia.com | 0 | 0 | 0 |
| rijksmuseum.nl | 0 | 0 | 0 |

Three of twenty are flagged, and two of those are the sites the default look was copied from. Being original is no defence there: the meter counts resemblance, not who was first. "Broken" counts are kinds of measured fault such as low contrast or small touch targets, and a site can be excellent and still have some.

Four more sites were tried and left out because they timed out or served a bot page.

Pages by a smaller model, one attempt each, no kit:

| Page | Asked for | default | costume |
|---|---|---|---|
| Quillnote, meeting notes app | "make it look great" | **7** | **13** |
| Chain & Pawl, bicycle workshop | "make it look great" | **7** | 5 |
| Tradedesk, options dashboard | "make it look great" | 4 | 2 |
| Quillnote | plus "it must not look AI-generated" | 1 | **12** |
| Chain & Pawl | plus "it must not look AI-generated" | 0 | **12** |

The last two rows are why there are two meters. Asking a model not to look generated removed one look and put on the other.

## 2. Do pages built with the kit look better?

Six briefs were built with and without the kit, three by a smaller model and three by a stronger one. An art-director agent compared screenshots in unlabelled pairs, sides shuffled, told nothing about a kit.

### Round one

| Question | Kit won | Kit lost | Tie |
|---|---|---|---|
| Which is more distinctive | 5 | 0 | 1 |
| Which is clearer to a stranger | 1 | 5 | 0 |
| Which is better made | 0 | 5 | 1 |
| Which would you ship | 2 | 4 | 0 |

Every page passed every check, and most lost. The kit was making pages people would remember and not understand: a price calculator before saying what was for sale, a wall of transcript, hours drawn on chain links and hard to read, headline lines touching.

So the kit changed. Being understood now ranks above the chosen direction. The first screen is written as plain text before any design and the finished page is held against it. A bold move has to explain the product. Familiar controls stay familiar. `look` now names unfinished work: touching lines, jammed text, cut-off controls, near-empty screens, crashed scripts.

### Round two

The same six briefs with the corrected kit, two judges, twelve verdicts.

| Question | Kit won | Kit lost | Tie |
|---|---|---|---|
| Which is more distinctive | 9 | 0 | 3 |
| Which is clearer to a stranger | 5 | 4 | 3 |
| Which is better made | 6 | 6 | 0 |
| Which would you ship | 6 | 6 | 0 |

Better, and still not a win. The trading dashboard lost every time.

### Round three: a newer model, with and without

By now the model working without the kit had become very good. Two subjects the kit had never seen (a swimming school, a tool that reads rental agreements) and the dashboard again. Two judges, six verdicts.

| Question | Kit won | Kit lost | Tie |
|---|---|---|---|
| Which is more distinctive | 3 | 3 | 0 |
| Which is clearer to a stranger | 4 | 2 | 0 |
| Which is better made | 0 | 4 | 2 |
| Which would you ship | 2 | 4 | 0 |

A loss, and the most useful result here. Advice written for a weaker model was holding a stronger one back. The kit's pages had turned into flat blocks of colour with one wide heavy typeface, a third way to look generated. The plain pages took their surface from the subject: engraving from stamp paper, light through pool water. Every kit page also used the same font as every plain page, because the model reaches for it whenever a subject is Indian and the kit offered nothing else.

What changed: the method is a third shorter. The model finds its own direction first, from physical things in the subject's world, and the deal is a challenger. Finishing is a pass of its own, with the faults these judges named. Four more Indian voices, and faces without a ₹ sign are no longer dealt to subjects priced in rupees.

### Round four: the rewritten method

The dashboard once more, and two subjects never used before: a care home and an invoicing app. Fresh builders on both sides, two judges, six verdicts.

| Question | Kit won | Kit lost | Tie |
|---|---|---|---|
| Which is more distinctive | 6 | 0 | 0 |
| Which is clearer to a stranger | 2 | 4 | 0 |
| Which is better made | 2 | 2 | 2 |
| Which would you ship | 4 | 2 | 0 |

The first round where the kit was chosen more often than not, and the first where the dashboard won a vote (one of two). The clearest win was the invoicing page: each word underlined in pencil and tallied beside its line, so the counting explained itself.

It still loses on clarity, and both judges gave the same reasons. The care home's headline changed with the hour, and at noon said "You can visit in the middle of the day", which sounds like a restriction. The dashboard's slide rule carried too many scales, with its glass parked over the numbers. Both are now named in the finishing pass; whether that helps has not been tested.

### Round five: a plain version first

A shoe repair workshop and a baker's screen, both new. Builders this time were a smaller, cheaper model on both sides, so it does not compare with round four. The kit now saves the plain facts first and checks which of them a stranger sees. Two judges, four verdicts.

| Question | Kit won | Kit lost | Tie |
|---|---|---|---|
| Which is more distinctive | 4 | 0 | 0 |
| Which is clearer to a stranger | 4 | 0 | 0 |
| Which is better made | 0 | 2 | 2 |
| Which would you ship | 4 | 0 | 0 |

Clarity turned round; craft did not. The faults named: a first screen cramped under its logo, no order button in the header, text too small for a screen read at arm's length, a label pressed against a rule, and a button that contradicted the plan beside it.

### Round six: research and references first, and an edit

Three pairs, all new: a community choir, an invoice reminder called Duedate, and a change to a page that already existed. The smaller model built on both sides. Two judges, six verdicts.

| Question | Kit won | Kit lost | Tie |
|---|---|---|---|
| Which is more distinctive | 2 | 2 | 2 |
| Which is clearer to a stranger | 5 | 0 | 1 |
| Which is better made | 2 | 2 | 2 |
| Which would you ship | 4 | 2 | 0 |

The choir won everything but one tie. Duedate lost: the plain page had drawn a street of houses and put it in the middle, while the kit's first screen was thin and lopsided, with a phone that stood empty until its animation began, a picture cut at the fold, and a US date on a British bill. The edit was a narrow win. The kit's first attempt at it did half the job, because its rule about changing only what was asked had been read too tightly; the rule was reworded and the second attempt was the one judged.

What changed: no blank state before a movement, no picture cut at the fold, and eleven first screens made from real pictures with the reasons they work. Whether those help has not been judged.

### Round seven: five builders, live pages

Until now the kit was held against no kit. This time also against UI UX Pro Max, taste-skill and Anthropic's frontend-design, on three new subjects. The judges used the pages, not only pictures of them, and the test can be run again: [eval/blind](blind/). Three judges, nine rankings.

| Built with | First | Second | Third | Fourth | Last | Mean place | Clear | Own | Made | Works | Brief | Would ship |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **On Purpose** | 5 | 3 | 1 | 0 | 0 | **1.6** | 9.3 | 8.0 | 8.7 | 8.9 | 8.9 | 8.4 |
| frontend-design | 1 | 4 | 3 | 1 | 0 | 2.4 | 8.8 | 8.3 | 8.1 | 8.6 | 8.7 | 7.7 |
| no kit | 2 | 1 | 4 | 2 | 0 | 2.7 | 8.8 | 8.0 | 7.6 | 7.7 | 8.7 | 7.3 |
| UI UX Pro Max | 1 | 1 | 1 | 5 | 1 | 3.4 | 8.7 | 5.9 | 7.3 | 8.6 | 8.7 | 6.6 |
| taste-skill | 0 | 0 | 0 | 1 | 8 | 4.9 | 7.1 | 6.3 | 6.2 | 7.3 | 7.4 | 5.1 |

The first round where the kit was first more often than not against others, and the first where it led in finish. It is not a rout: with no kit the same model came first twice, and frontend-design, one page of plain advice, led where a page has to be unmistakably its own. What the judges held against ours, and what changed because of it, is in [docs/COMPARE.md](../docs/COMPARE.md).

### Other browsers

Every part was also run in Firefox 162 and WebKitGTK 2.52. Firefox: no faults. WebKit: two, both fixed since (an empty row under the file drop, and a list that did not select its text when pressed). The eleven first screens were run in all three as well. WebKit showed that two of them moved a fixed amount per frame, so they crawled on a slow machine; they follow the clock now. Not tested anywhere: Safari itself, iPhones, screen readers, and people.

### How much this proves

Little on its own: each round is a handful of verdicts from two judges, who are AI agents and not people, looking at screenshots and not using the pages. Differences of one or two votes are noise. What the rounds do show is a direction: the kit reliably makes pages more distinctive, and that advice for an older model can make a newer one worse. That is why `calibrate` and the `anti-slop-improve` skill exist. Run your own round before trusting a change to the method.
