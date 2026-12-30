# What each kind of screen is for

Written from `scripts/lib/uses.mjs`; change it there. One at a time: `antislop use booking`.

From published usability research and about 200 shipped screens, read in December 2026. The order of the questions is this kit's own judgement: nobody has tested it. No study was found in which decorative or scrolling motion helped any of these; motion here earns its place by explaining.

**Across all of them.** One main action in view. Say what happens before they press: the sum, the date, the fee. Give size to the number or the choice, and keep labels quiet but readable. Say the choice back in words beside the button. Keep what is unavailable in view, marked, with the reason. Keep what they typed through every error. Ask late, ask little, allow "not sure". Separate with space and thin lines before boxes and shadows.

## Software or product landing page (`landing`)

- **They ask:** What is it? Is it for me? What does it do? Show me What does it cost? Can I trust it? How do I try it?
- **First screen:** what it does in plain words, who for, the product itself doing it, one action, and the price or the way to it. *Can wait:* depth, integrations, questions and answers.
- **Three good ways:** (1) The product is the argument: they use a small piece of it, or copy the install line, right there. (2) Words one side, one large real picture of the product the other. (3) Tabs by the visitor’s job, each swapping the picture.
- **The best:** The product picture holds believable, dated data. The second action is a quiet link, never a second filled button.
- **The look to leave:** Gradient behind a centred headline, a pill above it, two equal buttons, a row of logos.
- **Goes wrong:** No price: people buying for work put it first, and some leave ([source](https://www.nngroup.com/articles/show-price/)). The answer is below the fold, or the fold looks like the end. 57% of viewing time is spent above it ([source](https://www.nngroup.com/articles/scrolling-and-attention/)). “Get started” drops them into a sign-up before they know what it is ([source](https://www.nngroup.com/articles/get-started/)).
- **Forgotten states:** someone already signed in; slow or missing hero picture; not available where they are.
- **Study:** Linear, Stripe, Framer, Vercel, Notion.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Local business (`local`)

- **They ask:** Do you do what I need? Where are you? Are you open now? What does it cost? How do I book or call?
- **First screen:** name and trade, area, today’s hours, price or menu, and call or book. *Can wait:* the story, the people, the gallery.
- **Three good ways:** (1) Lead with the thing made or served, priced, as a list people can read. (2) Lead with now: open until, next free time, what is left today. (3) Lead with the place: map, door, parking, how to find it.
- **The best:** The phone number is a button on a phone, with the hours beside it.
- **The look to leave:** A stock photo under a dark layer, “Welcome to”, three icons, a carousel of praise.
- **Goes wrong:** The menu or price list is a PDF ([source](https://www.nngroup.com/articles/pdf-unfit-for-human-consumption/)). The phone number is hard to find; most people in the contact page study wanted to ring ([source](https://www.nngroup.com/articles/contact-us-pages/)).
- **Forgotten states:** closed now, and when it opens; holiday hours; fully booked; moved.
- **Study:** Fresha, Zocdoc, OpenTable, three good ones in the same town.
- *Thin: little proper research exists. Your own look at real examples counts for more.*

## Product page in a shop (`product`)

- **They ask:** What is it exactly, and how big? What does it cost in all? When does it arrive? Can I send it back? What did others find?
- **First screen:** a large picture, name, price, the options as buttons, add to bag, delivery and returns in a line. *Can wait:* specifications, all reviews.
- **Three good ways:** (1) A dense buying column: every option, date and stock figure in view. (2) Almost nothing but the photograph, details behind small links. (3) How to buy is the choice: once or regularly, each with its saving.
- **The best:** Sold-out sizes stay, struck through. Delivery is a date, not “fast”. The chosen option is also written in words.
- **The look to leave:** Countdown, stacked trust badges, tabs that hide the returns.
- **Goes wrong:** No buttons for size: 57% of shops ([source](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux)). Nothing shows how big it is, though 42% of people tried to tell from the pictures ([source](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux)). No total cost near Buy: 67% of shops ([source](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux)).
- **Forgotten states:** sold out, and when it returns; this combination does not exist; no reviews yet.
- **Study:** Nike, Selfridges, Zara, Apple.
- *Tested: studies with numbers.*

## Listing with filters (`listing`)

- **They ask:** Is what I want here? Can I narrow it? How do these differ?
- **First screen:** what this is a list of, how many, sort, filters, and the first real items. *Can wait:* everything about each item.
- **Three good ways:** (1) Filters in a rail that stays. (2) Filters in a drawer whose button says how many results are left. (3) A row of filter buttons with the applied ones beneath.
- **The best:** Each option has its count; empty ones are grey, not gone; each applied filter can be taken off by itself.
- **The look to leave:** A badge on every card, an Apply button with no number.
- **Goes wrong:** Essential filters missing: 51% of shops ([source](https://baymard.com/research-articles/current-state-product-list-and-filtering)). No list of what is applied: 20% ([source](https://baymard.com/research-articles/current-state-product-list-and-filtering)).
- **Forgotten states:** nothing matches; filters kept on going back; one item; thousands.
- **Study:** Klarna, Faire, lululemon, Airbnb.
- *Tested: studies with numbers.*

## Checkout (`checkout`)

- **They ask:** What is the total? Must I register? When will it come? Is it safe? Did it work?
- **First screen:** the total with every cost in it, buying as a guest, where they are in the steps. *Can wait:* making an account, after the order.
- **Three good ways:** (1) One page of stacked parts, saved choices first. (2) Steps that fold into a line with Edit when done. (3) One confirm: everything filled in, the sum, Pay.
- **The best:** The button says the act and the sum. A field that seems nosy says why.
- **The look to leave:** A wall of padlocks, a promo box fighting the Pay button.
- **Goes wrong:** Extra costs: 40% of those who gave up for a reason; a forced account, 18% ([source](https://baymard.com/blog/cart-abandonment-rate)). 14.9 fields on average where 7 or 8 would do ([source](https://baymard.com/blog/cart-abandonment-rate)). Only optional fields marked: 32% missed a required one ([source](https://baymard.com/research-articles/current-state-of-checkout-ux)).
- **Forgotten states:** card declined, everything kept; pressed twice; price or stock changed; was I charged?.
- **Study:** Shop, Uber Eats, Depop, Stripe.
- *Tested: studies with numbers.*

## Booking a time (`booking`)

- **They ask:** Which service? When is there room? How much, how long, with whom? Can I change it? Is it confirmed?
- **First screen:** what is booked, the price, how long, and the next free times. *Can wait:* their details, asked last.
- **Three good ways:** (1) A month with that day’s times beside it. (2) A strip of days over times grouped by morning and afternoon. (3) When there are few, no calendar: list the three free times.
- **The best:** Only days with room look pressable. The chosen time is said in words beside the button, with the cancelling rule.
- **The look to leave:** A date field, then a menu that says nothing is free.
- **Goes wrong:** The calendar hides which days are free, so people press many before finding one ([source](https://baymard.com/blog/tours-and-experiences-launch)).
- **Forgotten states:** nothing free: the next one, a waiting list, a phone number; taken while they typed; another time zone; change and cancel.
- **Study:** Calendly, Airbnb, Fresha, Zocdoc.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Pricing page (`pricing`)

- **They ask:** What would I pay? What do I get? Which one is mine? What else will be added? Can I stop?
- **First screen:** the prices, how often they are paid, the main difference between plans, an action for each. *Can wait:* the full comparison.
- **Three good ways:** (1) Ask how much they use and show the price of that. (2) One table: plans across, differences down, nothing repeated. (3) One plan, large, and the exceptions in a line.
- **The best:** How often it is paid sits right under the number; the trial terms sit beside the button.
- **The look to leave:** Three equal cards with a glowing middle and “Most popular”.
- **Goes wrong:** No price, or “contact us” ([source](https://www.nngroup.com/articles/show-price/)). The plans do not say how they differ ([source](https://www.nngroup.com/articles/explicit-differences/)). More than about five options in one comparison ([source](https://www.nngroup.com/articles/comparison-tables/)).
- **Forgotten states:** their currency and tax; the plan they are on; over the limit; going down a plan.
- **Study:** Vercel, Framer, Webflow, OpenTable.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Sign-up, sign-in and first run (`signup`)

- **They ask:** Why now? What must I give? How soon do I get what I came for? Can I skip this?
- **First screen:** the fewest fields, the other way in, and what happens next. *Can wait:* profile, preferences, any tour.
- **Three good ways:** (1) Email first; the system knows whether they are new. (2) Let them use it, and ask when there is something to save. (3) One question a screen, each with “not sure”.
- **The best:** Password rules show while typing. The code screen says where the code went and when they can ask again.
- **The look to leave:** A mascot, confetti and twenty questions before any use.
- **Goes wrong:** App tutorials did not help: 91% finished after reading, 94% after skipping ([source](https://www.nngroup.com/articles/mobile-tutorials/)). Rules shown only after the mistake ([source](https://www.nngroup.com/articles/checklist-registration-login/)).
- **Forgotten states:** already has an account; the code never came; the link ran out; half finished yesterday.
- **Study:** Duolingo, Mimo, YNAB, Coursera.
- *Tested: studies with numbers.*

## Trading screen (`market`)

- **They ask:** How am I doing? What is in danger? What is the price doing? Who is stronger, buyers or sellers? How do I get in or out, and what can it cost me?
- **First screen:** the price chart of what they hold, large, with their entry, stop and liquidation on it; buy and sell in reach; every open position with result and room left. *Can wait:* news, the whole market list, account history.
- **Three good ways:** (1) The chart is the page: orders are placed and stops are pulled on it. (2) The positions lead, the worst first, and the chart follows the one they choose. (3) The two sides lead: buyers and sellers face each other on one price axis, the chart grows out of it.
- **The best:** Colour does the work: one pair for buy and sell, up and down, everywhere, and nothing else wears it. The ticket says what it can lose before the button is pressed.
- **The look to leave:** Black with neon green and a glow, twelve small panels, a coin ticker running along the top.
- **Goes wrong:** Red and green alone: 5 to 8 in 100 men cannot tell them apart well. Hollow candles for up and solid for down hold without colour ([source](https://developer.android.com/stories/apps/futu)). Red means up in China, Japan and Taiwan ([source](https://www.benzinga.com/general/education/21/10/23258001/did-you-know-you-dont-want-to-be-in-the-green-if-youre-trading-in-china-japan-or-taiwan)). Rings, gauges and areas are read less exactly than lengths ([source](https://www.nngroup.com/articles/dashboards-preattentive/)).
- **Forgotten states:** no position yet; prices have stopped coming; order partly filled; refused, and why; market closed.
- **Study:** TradingView, Kraken Pro, Robinhood, Groww.
- *Thin: little proper research exists. Your own look at real examples counts for more.*

## Dashboard (`dashboard`)

- **They ask:** Is anything wrong? Compared with what? Why? What do I do?
- **First screen:** what needs them, the few numbers that matter each with its comparison, and how fresh it is. *Can wait:* exploring.
- **Three good ways:** (1) The numbers are tabs over one large chart. (2) No cards: hairlines, one row of figures, one chart, ranked lists. (3) A list of what needs doing, worst first, each with its evidence and its button.
- **The best:** An unfinished day is drawn dashed. A sentence says what the number means. “Not known” is said, not shown as zero.
- **The look to leave:** Four equal cards, a ring and a gauge; curves smoothed past the data.
- **Goes wrong:** Rings, gauges and areas are read less exactly than lengths ([source](https://www.nngroup.com/articles/dashboards-preattentive/)). An empty panel that could mean none, loading or broken ([source](https://www.nngroup.com/articles/empty-state-interface-design/)).
- **Forgotten states:** stale; partly loaded; first day, no data; not allowed to see it.
- **Study:** Plausible, Mixpanel, Amplitude, Vercel.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Dense table or admin tool (`table`)

- **They ask:** Where is the one I need? How do these compare? Change this one Change all of these
- **First screen:** the name column first, filters and what is applied, how many rows. *Can wait:* rare columns.
- **Three good ways:** (1) Saved views, or counts by status that act as filters. (2) Rows grouped with totals for what is filtered. (3) A tight expert grid with a query line.
- **The best:** Editing opens beside the table, so the other rows stay in view. Numbers line up right. “Select all 340” is offered after selecting the page.
- **The look to leave:** A coloured pill in every column; stripes, borders and shadows together.
- **Goes wrong:** Editing in a box over the rows people need to look at ([source](https://www.nngroup.com/articles/data-tables/)). Filters or hidden columns that do not announce themselves ([source](https://www.nngroup.com/articles/data-tables/)).
- **Forgotten states:** half of a bulk change failed; someone else changed it; very long values; nothing matches.
- **Study:** Stripe, Mercury, YNAB, Neon.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Settings and long forms (`settings`)

- **They ask:** Why do you ask? What is required? Did it save? Can I undo it?
- **First screen:** what this is for, what they will need, the first question. *Can wait:* advanced things.
- **Three good ways:** (1) One question a page, for something done once. (2) Rows that show the current value with Edit at the end. (3) Edit in place, with Save and Cancel beside the field.
- **The best:** It says who a change affects and shows an example inside the choice.
- **The look to leave:** One Save for ten unrelated things; a long column of switches.
- **Goes wrong:** Checking before they have finished typing ([source](https://baymard.com/research-articles/inline-form-validation)). A switch that also needs Save ([source](https://www.nngroup.com/articles/toggle-switch-guidelines/)). Optional questions slowed each step by 5 to 30% ([source](https://baymard.com/research-articles/current-state-of-checkout-ux)).
- **Forgotten states:** saving, saved, not saved; leaving with changes; disabled, and why.
- **Study:** GOV.UK, WeTransfer, Coda, Airbnb.
- *Tested: studies with numbers.*

## Home screen of a phone app (`mobile`)

- **They ask:** What needs me? Where is the thing I always do? How do I get elsewhere?
- **First screen:** one number, question or task that leads, and labelled tabs. *Can wait:* offers, features.
- **Three good ways:** (1) Status first: how things stand, then what to do. (2) Place and time first: where you are, what is near, how soon. (3) A grid of the few things people come for.
- **The best:** A notice sits where it changes the decision, not in a stack at the top.
- **The look to leave:** Banner on banner, floating badges, a pop-up over the feed.
- **Goes wrong:** Main places hidden behind a menu button ([source](https://www.nngroup.com/articles/hamburger-menus/)). A tour before any use ([source](https://www.nngroup.com/articles/mobile-app-onboarding/)).
- **Forgotten states:** offline; first run; very large text; permission refused.
- **Study:** Apple Health, Monarch, Wolt, Swiggy.
- *Thin: little proper research exists. Your own look at real examples counts for more.*

## AI chat or agent (`agent`)

- **They ask:** What can it do? How do I ask? Is it working? Can I trust this? What will it do for me, and can I stop it?
- **First screen:** the box, a few real things to ask, and what it can reach. *Can wait:* the full trace.
- **Three good ways:** (1) Work folded into one-line steps, results in a panel beside. (2) The plan first, with Edit and Start. (3) No chat: the result in the page, changed by controls.
- **The best:** Questions back come as choices with Skip. “Waiting for you” looks unlike “working”. Send becomes Stop.
- **The look to leave:** Sparkles, joking loading lines, a spinner that says nothing.
- **Goes wrong:** An explanation makes people accept wrong answers more (83% against 78% with none); sources alone, less (68%) ([source](https://arxiv.org/html/2502.08554v1)). People do not know what to type ([source](https://www.nngroup.com/articles/prompt-controls-genai/)).
- **Forgotten states:** stopped halfway; a tool failed; refused; cannot be undone: ask first.
- **Study:** Claude, Perplexity, Gemini, n8n.
- *Thin: little proper research exists. Your own look at real examples counts for more.*

## Documentation (`docs`)

- **They ask:** Is this my version? How do I do this? Show me the code Why does it fail?
- **First screen:** search, version, the shortest working start, tasks by name. *Can wait:* concepts, linked where they matter.
- **Three good ways:** (1) By task, with the finished code first. (2) By object, with everything about it on one page. (3) Side by side: the words and the running example.
- **The best:** Copied code runs as it is.
- **The look to leave:** A hero and three cards in front of the search box.
- **Goes wrong:** Placeholders that break the copied example ([source](https://sigdoc.acm.org/cdq/how-developers-use-api-documentation-an-observation-study/)). Two sections that sound alike ([source](https://sigdoc.acm.org/cdq/how-developers-use-api-documentation-an-observation-study/)).
- **Forgotten states:** nothing found; an old version; withdrawn.
- **Study:** Stripe, MDN, Vercel, GOV.UK Design System.
- *Tested: studies with numbers.*

## Portfolio (`portfolio`)

- **They ask:** What do you do? Show me work like mine Which part was yours? How do I reach you?
- **First screen:** what they do, three to five pieces large, how to reach them. *Can wait:* the life story.
- **Three good ways:** (1) One piece fills the screen; the next is one step away. (2) An index: everything as a list, each line opening its picture. (3) The site is itself a piece of the work.
- **The best:** Every piece says what the person did and what came of it.
- **The look to leave:** A cursor that follows, a giant name, “crafting digital experiences”.
- **Goes wrong:** Final pictures with no role or reasons ([source](https://www.nngroup.com/articles/ux-design-portfolios/)). The template is louder than the work ([source](https://www.nngroup.com/articles/ux-design-portfolios/)).
- **Forgotten states:** a locked project; a missing picture; seen on a phone.
- **Study:** three people in the same trade, one of them outside software.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Article or story (`article`)

- **They ask:** Is this what I came for? What is the answer? Where is my part? Can I trust it?
- **First screen:** headline, the answer in a sentence, who and when, and the text beginning. *Can wait:* everything not the text.
- **Three good ways:** (1) Text first, pictures where they prove something. (2) One picture leads and the words walk through it. (3) Short parts, each with its own finding as the heading.
- **The best:** Headings that say the finding, so someone skimming still learns it.
- **The look to leave:** A giant stock photo, reading time, a progress bar, a sign-up box over line three.
- **Goes wrong:** People read about a fifth of the words ([source](https://www.nngroup.com/articles/how-little-do-users-read/)). A contents list that follows along often goes unseen ([source](https://www.nngroup.com/articles/table-of-contents/)).
- **Forgotten states:** coming back to where they were; updated, and when; printed.
- **Study:** The New York Times, The Pudding, Medium.
- *Tested: studies with numbers.*

## Event page (`event`)

- **They ask:** What is it? When, and where? What does it cost in all? Is there room? How do I get there?
- **First screen:** name, date, time, place, the full price, and the way in. *Can wait:* biographies, sponsors.
- **Three good ways:** (1) The programme is the page: times down, places across. (2) The poster, then the facts as a ticket. (3) By night or day: choose when, see who.
- **The best:** The price has the fees in it from the start.
- **The look to leave:** A countdown clock and round portraits.
- **Goes wrong:** Fees that appear late annoy and cost trust. One large experiment found that hiding them sold more; do not ([source](https://baymard.com/research-articles/event-ticketing-ux-research-launch)).
- **Forgotten states:** sold out; moved or cancelled; already over; finding the ticket again.
- **Study:** Eventbrite, Posh, one festival outside your country.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Charity or public service (`service`)

- **They ask:** Is this for me? What do I need? How long will it take? Where does the money go? What happens next?
- **First screen:** what it does, for whom, what they need, start or give. *Can wait:* history, full rules.
- **Three good ways:** (1) Ask two questions and tell them whether it applies. (2) One thing done, shown in full, and what the next gift does. (3) The task as a plain numbered list.
- **The best:** Not eligible still leads somewhere.
- **The look to leave:** A sad photograph, a round of statistics, a pulsing heart.
- **Goes wrong:** Only 4% of charities said how gifts are used; on 17% people could not find how to give (2009) ([source](https://www.nngroup.com/articles/donation-usability/)). Long rules up front instead of questions ([source](https://design-system.service.gov.uk/patterns/check-a-service-is-suitable)).
- **Forgotten states:** not eligible, and where to go; save and return; the reference number; by phone or on paper.
- **Study:** GOV.UK, charity: water, a small local one.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*

## Video, music or a feed (`video`)

- **They ask:** Is there something I want? How long is it? Who made it? What is next?
- **First screen:** the things themselves, each with its picture, title, maker and length. *Can wait:* comments, details.
- **Three good ways:** (1) A wall of equal pictures and almost no interface. (2) One thing playing, the next beside it. (3) Shelves by reason: carry on, new, because you liked.
- **The best:** The interface has no colour of its own, so the pictures have it all. The player answers the keyboard.
- **The look to leave:** Dark glass, neon edges and a fake waveform.
- **Goes wrong:** Anything that plays by itself for over five seconds needs a way to stop ([source](https://www.nngroup.com/articles/homepage-design-principles/)).
- **Forgotten states:** nothing watched yet; removed; slow connection; where they stopped.
- **Study:** YouTube, Spotify, Netflix, Tubi.
- *Thin: little proper research exists. Your own look at real examples counts for more.*

## Success, empty and error states (`done`)

- **They ask:** Did it work? What exactly? What happens now? Can I undo it?
- **First screen:** the state in words, the details repeated, the reference, the next thing to do. *Can wait:* anything you want to sell.
- **Three good ways:** (1) A receipt to keep. (2) A list of next things: calendar, way there, change, cancel. (3) A line of stages: paid, being checked, ready.
- **The best:** It says “sent”, not “confirmed”, when that is the truth. A money error says whether they were charged.
- **The look to leave:** Confetti and a tick with no details; “Something went wrong” and OK.
- **Goes wrong:** Losing what they typed ([source](https://www.nngroup.com/articles/errors-forms-design-guidelines/)).
- **Forgotten states:** partly worked; still pending; worked twice.
- **Study:** Airbnb, Trip.com, Cash App, Attio.
- *Guidance: mostly expert advice, little of it measured. Check it with a real user.*
