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
