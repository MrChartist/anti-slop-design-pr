# Judge these pages

Several designers each built the same pages from `BRIEFS.md`. In each folder (`a/`, `b/`, …) they are called P, Q, R and so on. The letters were shuffled for each page, so P in `a` is not P in `b`.

For each page: open the brief, then `desk-first.jpg`, `phone-first.jpg`, then `desk-01.jpg` onward and `phone-01.jpg` onward (the page a screen at a time). Open every picture yourself. Then use the page: `live/index.html` in Chromium with Playwright (`require('playwright')` works from any directory; `chromium.launch()` needs no options): press the main controls, send the form empty and filled, try the keyboard, at desktop and phone size, and take pictures of what happens. Judge what you see, not the code. Keep your own files in a new folder `mine/` here. Look at nothing outside this folder.

Give each page a mark from 1 to 10 for each:
- `clear`: a stranger knows in five seconds what this is, whether it is for them, and what to do
- `own`: it could only be this subject; it does not look like the pages everyone gets from a template or a machine
- `now`: the way it is shown is new: put beside the best products of this year it looks ahead of them, not like the older format (a page with boxes on it, thin rules, printed-chart looks) and not like the tired future (black, neon, glowing ball)
- `made`: finish: alignment, spacing, type, pictures, nothing broken or stranded, desktop and phone
- `works`: controls answer, forms help, states are there, a keyboard gets everywhere
- `brief`: does what was asked, invents nothing
- `ship`: would you put it live for a paying client

Use the whole scale; two pages may not have the same `ship`. For each page also write one sentence with the best thing and one with the worst, both concrete.

Write `result.json`: {"a":{"P":{"clear":7,"own":6,"now":5,"made":8,"works":7,"brief":9,"ship":7,"good":"…","bad":"…"},…},"b":{…},"c":{…}} and finish with your ranking for each page and one line why the first beats the second.
