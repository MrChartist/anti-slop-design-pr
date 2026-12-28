# Forty faults in each

How good is a check? Hide faults, and count what it finds. Here are four small websites, each twice: `clean`, and `faulty` with forty faults of the kinds real sites have. `key.json` says what and where each one is.

| | What it is |
|---|---|
| `office` | a working screen: tables, charts, settings |
| `shop` | a shop: filters, basket, checkout |
| `theatre` | programme, seats, booking |
| `clinic` | treatments, a booking in five steps, costs, an area behind a sign-in |

```
node eval/checks/run.mjs clinic
```

runs `checkup` over both copies and writes what it said about each. A fault found in the clean copy too is no find: it is a false alarm, and those are counted as strictly as the finds.

**How an exam goes.** The site is made by somebody who works from a brief and does not know what our checks look for. The kit is frozen before we open it. Every tool goes over both copies. [Someone who knows none of the tools](MARK.md) gets the reports under letters, with the key, and gives a point, half a point or nothing for each fault. Only then do we look, learn, and mend. From that day on the site is an exercise and no longer an exam: a score on a site we have studied says little, and we mark it as such.

The results, including the bad ones, are in [docs/SCORECARD.md](../../docs/SCORECARD.md).

Names, people, prices and pictures are invented. The drawings were made for this; the typefaces are under the Open Font License (the licence lies beside them).
