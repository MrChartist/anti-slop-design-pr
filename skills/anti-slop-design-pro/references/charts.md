# Charts

A chart is a sentence about numbers. Write the sentence first; if you cannot, use a table.

## Which form

| What they must do | Draw | Not |
|---|---|---|
| read one value | the number, large, with what it is compared with in words | a gauge, a ring, a chart with one bar |
| see change over time | a line; columns when each period stands alone (sales a day) | an area for several series, a smoothed curve |
| compare things | bars lying down, longest first, names on the left | a pie; columns with slanted names |
| see one against the rest | everything grey, one in colour, its name beside it | a colour for each |
| see parts of a whole | one bar cut in parts, up to five; more: ranked bars | a donut, two donuts side by side |
| see distance from a target | bars going both ways from the target line | red and green numbers alone |
| compare then and now | two dots and a line between, one row each | a second axis |
| find a pattern in days or hours | a grid of tinted cells, one hue | twenty-four lines |
| see how two measures move together | two small charts, one above the other, same time axis | two scales in one chart: the crossing point is an accident |
| look up exact values | a table, with a small line in the row if the trend matters | labels on every point |
| read a price | candles or a line, last price marked on the axis, volume below and quiet | a filled glowing curve |

More than four lines: small copies of the same chart, same scale, one each.

## How to draw it

- **The title says what happened**, not what is measured: “Room 6 has been warming since 02:10”. Under it, small: the measure, the unit, the period.
- **Names beside the lines**, at their end, in ink with a coloured mark. A legend makes people match colours by memory. More than three entries and the form is wrong: three blind judges put a clever chart of ours fourth of five because it needed seven.
- Bars start at zero. A line may start elsewhere, and then the axis shows where.
- Three to five horizontal lines, thin and pale. No frame, no vertical lines, no shadow, no depth.
- Round numbers on the axis, the unit once. Times in the reader's own zone, said out loud.
- A line is 2px. Bars are thick enough to compare and never fat; the gap is smaller than the bar.
- Today is not finished: draw it dashed or hatched, and say so. A gap in the data is a gap in the line, not a slope and not a zero.
- A small line in a table row stays inside its row. One room that runs away makes every other line flat or climbs into its neighbour: hold the row's scale, cut the line at its edge with a mark, and let the figure say how far it went.
- On a phone a chart keeps its words. If they do not fit, drop marks, not names.
- Figures line up right, in digits of equal width. As many decimals as change a decision.
- Colour: one hue from pale to dark for more and less; two hues from a grey middle for above and below; separate hues only for separate things, in the same order everywhere. A thing keeps its colour when others are filtered away. Red and green always come with a sign or a word.
- Dark version: the same hues chosen again for the dark ground, not turned around.

## When people touch it

- Pointing anywhere finds the nearest moment, not only the 6px dot. One line, one card with every series in it, on the side where there is room.
- A finger covers what it points at: put the readout above the chart, and let a drag move it while the page keeps scrolling up and down.
- Arrow keys step through the points, and the value is read out. The chart has a name, one sentence of what it shows, and “Show as a table”.
- Changing the period moves the marks to their new places in 300ms or less, so the eye can follow. Live data does not move the scale on every tick.

## Honest

- Say where the numbers come from and when they were read. Stale data looks stale.
- Sample data says it is a sample, adds up, and has the bad day in it.
- If the chart makes a small change look large, write the change in words beside it.

Working ones, with keyboard and tables: `antislop component` and look for `dat-` and `dash-`.
