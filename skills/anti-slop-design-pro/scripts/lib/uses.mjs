// What each common kind of screen is for: the visitor's questions, what the first screen owes them, good solutions that differ,
// what goes wrong, and whose work to study. From published usability research and a read of about 200 shipped screens (December 2026).
// `sure` says how good the evidence is. The order of the questions is this kit's own judgement everywhere: nobody has tested it.
import { isMarket } from './market.mjs';

const N = 'https://www.nngroup.com/articles/', B = 'https://baymard.com/';
const U = (id, name, re, o) => ({ id, name, re, ...o });

export const USES = [
  U('landing', 'Software or product landing page', /\b(landing|saas|homepage|home page|launch|waitlist|marketing (?:site|page))\b|\b(app|tool|software|platform|plugin|extension|api) (?:for|that|which)\b/i, {
    asks: ['What is it?', 'Is it for me?', 'What does it do? Show me', 'What does it cost?', 'Can I trust it?', 'How do I try it?'],
    first: 'what it does in plain words, who for, the product itself doing it, one action, and the price or the way to it', later: 'depth, integrations, questions and answers',
    ways: ['The product is the argument: they use a small piece of it, or copy the install line, right there.', 'Words one side, one large real picture of the product the other.', 'Tabs by the visitor’s job, each swapping the picture.'],
    best: 'The product picture holds believable, dated data. The second action is a quiet link, never a second filled button.', leave: 'Gradient behind a centred headline, a pill above it, two equal buttons, a row of logos.',
    trips: [['No price: people buying for work put it first, and some leave', `${N}show-price/`], ['The answer is below the fold, or the fold looks like the end. 57% of viewing time is spent above it', `${N}scrolling-and-attention/`], ['“Get started” drops them into a sign-up before they know what it is', `${N}get-started/`]],
    states: ['someone already signed in', 'slow or missing hero picture', 'not available where they are'], study: ['Linear', 'Stripe', 'Framer', 'Vercel', 'Notion'], sure: 'guidance' }),
  U('local', 'Local business', /\b(clinic|dentist|salon|groom(?:er|ing)|launderette|barber|restaurant|café|cafe|bakery|workshop|garage|repair|plumber|studio|gym|school|vet|choir|museum|club|florist|hotel|care home|nursery|tailor)\b/i, {
    asks: ['Do you do what I need?', 'Where are you?', 'Are you open now?', 'What does it cost?', 'How do I book or call?'],
    first: 'name and trade, area, today’s hours, price or menu, and call or book', later: 'the story, the people, the gallery',
    ways: ['Lead with the thing made or served, priced, as a list people can read.', 'Lead with now: open until, next free time, what is left today.', 'Lead with the place: map, door, parking, how to find it.'],
    best: 'The phone number is a button on a phone, with the hours beside it.', leave: 'A stock photo under a dark layer, “Welcome to”, three icons, a carousel of praise.',
    trips: [['The menu or price list is a PDF', `${N}pdf-unfit-for-human-consumption/`], ['The phone number is hard to find; most people in the contact page study wanted to ring', `${N}contact-us-pages/`]],
    states: ['closed now, and when it opens', 'holiday hours', 'fully booked', 'moved'], study: ['Fresha', 'Zocdoc', 'OpenTable', 'three good ones in the same town'], sure: 'thin' }),
  U('product', 'Product page in a shop', /\b(product page|shop|store|e-?commerce|buy|sell(?:s|ing)?|merch|sneakers?|lamps?|furniture)\b/i, {
    asks: ['What is it exactly, and how big?', 'What does it cost in all?', 'When does it arrive?', 'Can I send it back?', 'What did others find?'],
    first: 'a large picture, name, price, the options as buttons, add to bag, delivery and returns in a line', later: 'specifications, all reviews',
    ways: ['A dense buying column: every option, date and stock figure in view.', 'Almost nothing but the photograph, details behind small links.', 'How to buy is the choice: once or regularly, each with its saving.'],
    best: 'Sold-out sizes stay, struck through. Delivery is a date, not “fast”. The chosen option is also written in words.', leave: 'Countdown, stacked trust badges, tabs that hide the returns.',
    trips: [['No buttons for size: 57% of shops', `${B}research-articles/current-state-ecommerce-product-page-ux`], ['Nothing shows how big it is, though 42% of people tried to tell from the pictures', `${B}research-articles/current-state-ecommerce-product-page-ux`], ['No total cost near Buy: 67% of shops', `${B}research-articles/current-state-ecommerce-product-page-ux`]],
    states: ['sold out, and when it returns', 'this combination does not exist', 'no reviews yet'], study: ['Nike', 'Selfridges', 'Zara', 'Apple'], sure: 'tested' }),
  U('listing', 'Listing with filters', /\b(listing|catalogue|catalog|collection|browse|marketplace|directory|filters?)\b/i, {
    asks: ['Is what I want here?', 'Can I narrow it?', 'How do these differ?'], first: 'what this is a list of, how many, sort, filters, and the first real items', later: 'everything about each item',
    ways: ['Filters in a rail that stays.', 'Filters in a drawer whose button says how many results are left.', 'A row of filter buttons with the applied ones beneath.'],
    best: 'Each option has its count; empty ones are grey, not gone; each applied filter can be taken off by itself.', leave: 'A badge on every card, an Apply button with no number.',
    trips: [['Essential filters missing: 51% of shops', `${B}research-articles/current-state-product-list-and-filtering`], ['No list of what is applied: 20%', `${B}research-articles/current-state-product-list-and-filtering`]],
    states: ['nothing matches', 'filters kept on going back', 'one item', 'thousands'], study: ['Klarna', 'Faire', 'lululemon', 'Airbnb'], sure: 'tested' }),
  U('checkout', 'Checkout', /\b(checkout|cart|basket|payment page|pay(?:ing)?)\b/i, {
    asks: ['What is the total?', 'Must I register?', 'When will it come?', 'Is it safe?', 'Did it work?'], first: 'the total with every cost in it, buying as a guest, where they are in the steps', later: 'making an account, after the order',
    ways: ['One page of stacked parts, saved choices first.', 'Steps that fold into a line with Edit when done.', 'One confirm: everything filled in, the sum, Pay.'],
    best: 'The button says the act and the sum. A field that seems nosy says why.', leave: 'A wall of padlocks, a promo box fighting the Pay button.',
    trips: [['Extra costs: 40% of those who gave up for a reason; a forced account, 18%', `${B}blog/cart-abandonment-rate`], ['14.9 fields on average where 7 or 8 would do', `${B}blog/cart-abandonment-rate`], ['Only optional fields marked: 32% missed a required one', `${B}research-articles/current-state-of-checkout-ux`]],
    states: ['card declined, everything kept', 'pressed twice', 'price or stock changed', 'was I charged?'], study: ['Shop', 'Uber Eats', 'Depop', 'Stripe'], sure: 'tested' }),
  U('booking', 'Booking a time', /\b(book(?:ing|s)?|appointment|reserv\w*|schedule a|slots?|lessons?)\b/i, {
    asks: ['Which service?', 'When is there room?', 'How much, how long, with whom?', 'Can I change it?', 'Is it confirmed?'], first: 'what is booked, the price, how long, and the next free times', later: 'their details, asked last',
    ways: ['A month with that day’s times beside it.', 'A strip of days over times grouped by morning and afternoon.', 'When there are few, no calendar: list the three free times.'],
    best: 'Only days with room look pressable. The chosen time is said in words beside the button, with the cancelling rule.', leave: 'A date field, then a menu that says nothing is free.',
    trips: [['The calendar hides which days are free, so people press many before finding one', `${B}blog/tours-and-experiences-launch`]],
    states: ['nothing free: the next one, a waiting list, a phone number', 'taken while they typed', 'another time zone', 'change and cancel'], study: ['Calendly', 'Airbnb', 'Fresha', 'Zocdoc'], sure: 'guidance' }),
  U('pricing', 'Pricing page', /\b(pricing|plans?|subscription tiers?)\b/i, {
    asks: ['What would I pay?', 'What do I get?', 'Which one is mine?', 'What else will be added?', 'Can I stop?'], first: 'the prices, how often they are paid, the main difference between plans, an action for each', later: 'the full comparison',
    ways: ['Ask how much they use and show the price of that.', 'One table: plans across, differences down, nothing repeated.', 'One plan, large, and the exceptions in a line.'],
    best: 'How often it is paid sits right under the number; the trial terms sit beside the button.', leave: 'Three equal cards with a glowing middle and “Most popular”.',
    trips: [['No price, or “contact us”', `${N}show-price/`], ['The plans do not say how they differ', `${N}explicit-differences/`], ['More than about five options in one comparison', `${N}comparison-tables/`]],
    states: ['their currency and tax', 'the plan they are on', 'over the limit', 'going down a plan'], study: ['Vercel', 'Framer', 'Webflow', 'OpenTable'], sure: 'guidance' }),
  U('signup', 'Sign-up, sign-in and first run', /\b(sign[- ]?(?:up|in)|log[- ]?in|onboarding|register|welcome flow)\b/i, {
    asks: ['Why now?', 'What must I give?', 'How soon do I get what I came for?', 'Can I skip this?'], first: 'the fewest fields, the other way in, and what happens next', later: 'profile, preferences, any tour',
    ways: ['Email first; the system knows whether they are new.', 'Let them use it, and ask when there is something to save.', 'One question a screen, each with “not sure”.'],
    best: 'Password rules show while typing. The code screen says where the code went and when they can ask again.', leave: 'A mascot, confetti and twenty questions before any use.',
    trips: [['App tutorials did not help: 91% finished after reading, 94% after skipping', `${N}mobile-tutorials/`], ['Rules shown only after the mistake', `${N}checklist-registration-login/`]],
    states: ['already has an account', 'the code never came', 'the link ran out', 'half finished yesterday'], study: ['Duolingo', 'Mimo', 'YNAB', 'Coursera'], sure: 'tested' }),
  U('market', 'Trading screen', /\b(trad(?:er|ers|ing)|crypto\w*|stocks?|brokers?|exchange|forex|futures|order book|watchlist)\b/i, {
    asks: ['How am I doing?', 'What is in danger?', 'What is the price doing?', 'Who is stronger, buyers or sellers?', 'How do I get in or out, and what can it cost me?'], first: 'the price chart of what they hold, large, with their entry, stop and liquidation on it; buy and sell in reach; every open position with result and room left', later: 'news, the whole market list, account history',
    ways: ['The chart is the page: orders are placed and stops are pulled on it.', 'The positions lead, the worst first, and the chart follows the one they choose.', 'The two sides lead: buyers and sellers face each other on one price axis, the chart grows out of it.'],
    best: 'Colour does the work: one pair for buy and sell, up and down, everywhere, and nothing else wears it. The ticket says what it can lose before the button is pressed.', leave: 'Black with neon green and a glow, twelve small panels, a coin ticker running along the top.',
    trips: [['Red and green alone: 5 to 8 in 100 men cannot tell them apart well. Hollow candles for up and solid for down hold without colour', 'https://developer.android.com/stories/apps/futu'], ['Red means up in China, Japan and Taiwan', 'https://www.benzinga.com/general/education/21/10/23258001/did-you-know-you-dont-want-to-be-in-the-green-if-youre-trading-in-china-japan-or-taiwan'], ['Rings, gauges and areas are read less exactly than lengths', `${N}dashboards-preattentive/`]],
    states: ['no position yet', 'prices have stopped coming', 'order partly filled', 'refused, and why', 'market closed'], study: ['TradingView', 'Kraken Pro', 'Robinhood', 'Groww'], sure: 'thin' }),
  U('dashboard', 'Dashboard', /\b(dashboard|analytics|metrics|kpis?|monitor(?:ing)?|overview screen|positions)\b/i, {
    asks: ['Is anything wrong?', 'Compared with what?', 'Why?', 'What do I do?'], first: 'what needs them, the few numbers that matter each with its comparison, and how fresh it is', later: 'exploring',
    ways: ['The numbers are tabs over one large chart.', 'No cards: hairlines, one row of figures, one chart, ranked lists.', 'A list of what needs doing, worst first, each with its evidence and its button.'],
    best: 'An unfinished day is drawn dashed. A sentence says what the number means. “Not known” is said, not shown as zero.', leave: 'Four equal cards, a ring and a gauge; curves smoothed past the data.',
    trips: [['Rings, gauges and areas are read less exactly than lengths', `${N}dashboards-preattentive/`], ['An empty panel that could mean none, loading or broken', `${N}empty-state-interface-design/`]],
    states: ['stale', 'partly loaded', 'first day, no data', 'not allowed to see it'], study: ['Plausible', 'Mixpanel', 'Amplitude', 'Vercel'], sure: 'guidance' }),
  U('table', 'Dense table or admin tool', /\b(admin|back ?office|table of|crm|inventory|orders? (?:list|screen)|internal tool|spreadsheet)\b/i, {
    asks: ['Where is the one I need?', 'How do these compare?', 'Change this one', 'Change all of these'], first: 'the name column first, filters and what is applied, how many rows', later: 'rare columns',
    ways: ['Saved views, or counts by status that act as filters.', 'Rows grouped with totals for what is filtered.', 'A tight expert grid with a query line.'],
    best: 'Editing opens beside the table, so the other rows stay in view. Numbers line up right. “Select all 340” is offered after selecting the page.', leave: 'A coloured pill in every column; stripes, borders and shadows together.',
    trips: [['Editing in a box over the rows people need to look at', `${N}data-tables/`], ['Filters or hidden columns that do not announce themselves', `${N}data-tables/`]],
    states: ['half of a bulk change failed', 'someone else changed it', 'very long values', 'nothing matches'], study: ['Stripe', 'Mercury', 'YNAB', 'Neon'], sure: 'guidance' }),
  U('settings', 'Settings and long forms', /\b(settings|preferences|profile page|application form|forms?|survey|questionnaire)\b/i, {
    asks: ['Why do you ask?', 'What is required?', 'Did it save?', 'Can I undo it?'], first: 'what this is for, what they will need, the first question', later: 'advanced things',
    ways: ['One question a page, for something done once.', 'Rows that show the current value with Edit at the end.', 'Edit in place, with Save and Cancel beside the field.'],
    best: 'It says who a change affects and shows an example inside the choice.', leave: 'One Save for ten unrelated things; a long column of switches.',
    trips: [['Checking before they have finished typing', `${B}research-articles/inline-form-validation`], ['A switch that also needs Save', `${N}toggle-switch-guidelines/`], ['Optional questions slowed each step by 5 to 30%', `${B}research-articles/current-state-of-checkout-ux`]],
    states: ['saving, saved, not saved', 'leaving with changes', 'disabled, and why'], study: ['GOV.UK', 'WeTransfer', 'Coda', 'Airbnb'], sure: 'tested' }),
  U('mobile', 'Home screen of a phone app', /\b(mobile app|phone app|ios app|android app|app home|companion app)\b/i, {
    asks: ['What needs me?', 'Where is the thing I always do?', 'How do I get elsewhere?'], first: 'one number, question or task that leads, and labelled tabs', later: 'offers, features',
    ways: ['Status first: how things stand, then what to do.', 'Place and time first: where you are, what is near, how soon.', 'A grid of the few things people come for.'],
    best: 'A notice sits where it changes the decision, not in a stack at the top.', leave: 'Banner on banner, floating badges, a pop-up over the feed.',
    trips: [['Main places hidden behind a menu button', `${N}hamburger-menus/`], ['A tour before any use', `${N}mobile-app-onboarding/`]],
    states: ['offline', 'first run', 'very large text', 'permission refused'], study: ['Apple Health', 'Monarch', 'Wolt', 'Swiggy'], sure: 'thin' }),
  U('agent', 'AI chat or agent', /\b(chat ?bot|chat|assistant|agent|copilot|prompt|llm|ai (?:tool|app|that|which))\b/i, {
    asks: ['What can it do?', 'How do I ask?', 'Is it working?', 'Can I trust this?', 'What will it do for me, and can I stop it?'], first: 'the box, a few real things to ask, and what it can reach', later: 'the full trace',
    ways: ['Work folded into one-line steps, results in a panel beside.', 'The plan first, with Edit and Start.', 'No chat: the result in the page, changed by controls.'],
    best: 'Questions back come as choices with Skip. “Waiting for you” looks unlike “working”. Send becomes Stop.', leave: 'Sparkles, joking loading lines, a spinner that says nothing.',
    trips: [['An explanation makes people accept wrong answers more (83% against 78% with none); sources alone, less (68%)', 'https://arxiv.org/html/2502.08554v1'], ['People do not know what to type', `${N}prompt-controls-genai/`]],
    states: ['stopped halfway', 'a tool failed', 'refused', 'cannot be undone: ask first'], study: ['Claude', 'Perplexity', 'Gemini', 'n8n'], sure: 'thin' }),
  U('docs', 'Documentation', /\b(docs|documentation|api reference|manual|help cent(?:er|re)|knowledge base)\b/i, {
    asks: ['Is this my version?', 'How do I do this?', 'Show me the code', 'Why does it fail?'], first: 'search, version, the shortest working start, tasks by name', later: 'concepts, linked where they matter',
    ways: ['By task, with the finished code first.', 'By object, with everything about it on one page.', 'Side by side: the words and the running example.'],
    best: 'Copied code runs as it is.', leave: 'A hero and three cards in front of the search box.',
    trips: [['Placeholders that break the copied example', 'https://sigdoc.acm.org/cdq/how-developers-use-api-documentation-an-observation-study/'], ['Two sections that sound alike', 'https://sigdoc.acm.org/cdq/how-developers-use-api-documentation-an-observation-study/']],
    states: ['nothing found', 'an old version', 'withdrawn'], study: ['Stripe', 'MDN', 'Vercel', 'GOV.UK Design System'], sure: 'tested' }),
  U('portfolio', 'Portfolio', /\b(portfolio|freelanc\w*|photographer|illustrator|architect|personal (?:site|website))\b/i, {
    asks: ['What do you do?', 'Show me work like mine', 'Which part was yours?', 'How do I reach you?'], first: 'what they do, three to five pieces large, how to reach them', later: 'the life story',
    ways: ['One piece fills the screen; the next is one step away.', 'An index: everything as a list, each line opening its picture.', 'The site is itself a piece of the work.'],
    best: 'Every piece says what the person did and what came of it.', leave: 'A cursor that follows, a giant name, “crafting digital experiences”.',
    trips: [['Final pictures with no role or reasons', `${N}ux-design-portfolios/`], ['The template is louder than the work', `${N}ux-design-portfolios/`]],
    states: ['a locked project', 'a missing picture', 'seen on a phone'], study: ['three people in the same trade, one of them outside software'], sure: 'guidance' }),
  U('article', 'Article or story', /\b(article|blog|magazine|essay|story|newsletter|journal|news)\b/i, {
    asks: ['Is this what I came for?', 'What is the answer?', 'Where is my part?', 'Can I trust it?'], first: 'headline, the answer in a sentence, who and when, and the text beginning', later: 'everything not the text',
    ways: ['Text first, pictures where they prove something.', 'One picture leads and the words walk through it.', 'Short parts, each with its own finding as the heading.'],
    best: 'Headings that say the finding, so someone skimming still learns it.', leave: 'A giant stock photo, reading time, a progress bar, a sign-up box over line three.',
    trips: [['People read about a fifth of the words', `${N}how-little-do-users-read/`], ['A contents list that follows along often goes unseen', `${N}table-of-contents/`]],
    states: ['coming back to where they were', 'updated, and when', 'printed'], study: ['The New York Times', 'The Pudding', 'Medium'], sure: 'tested' }),
  U('event', 'Event page', /\b(event|festival|conference|concert|meet-?up|exhibition|tickets?|workshop day)\b/i, {
    asks: ['What is it?', 'When, and where?', 'What does it cost in all?', 'Is there room?', 'How do I get there?'], first: 'name, date, time, place, the full price, and the way in', later: 'biographies, sponsors',
    ways: ['The programme is the page: times down, places across.', 'The poster, then the facts as a ticket.', 'By night or day: choose when, see who.'],
    best: 'The price has the fees in it from the start.', leave: 'A countdown clock and round portraits.',
    trips: [['Fees that appear late annoy and cost trust. One large experiment found that hiding them sold more; do not', `${B}research-articles/event-ticketing-ux-research-launch`]],
    states: ['sold out', 'moved or cancelled', 'already over', 'finding the ticket again'], study: ['Eventbrite', 'Posh', 'one festival outside your country'], sure: 'guidance' }),
  U('service', 'Charity or public service', /\b(charity|donat\w*|non-?profit|ngo|council|government|public service|benefit claim|library)\b/i, {
    asks: ['Is this for me?', 'What do I need?', 'How long will it take?', 'Where does the money go?', 'What happens next?'], first: 'what it does, for whom, what they need, start or give', later: 'history, full rules',
    ways: ['Ask two questions and tell them whether it applies.', 'One thing done, shown in full, and what the next gift does.', 'The task as a plain numbered list.'],
    best: 'Not eligible still leads somewhere.', leave: 'A sad photograph, a round of statistics, a pulsing heart.',
    trips: [['Only 4% of charities said how gifts are used; on 17% people could not find how to give (2009)', `${N}donation-usability/`], ['Long rules up front instead of questions', 'https://design-system.service.gov.uk/patterns/check-a-service-is-suitable']],
    states: ['not eligible, and where to go', 'save and return', 'the reference number', 'by phone or on paper'], study: ['GOV.UK', 'charity: water', 'a small local one'], sure: 'guidance' }),
  U('video', 'Video, music or a feed', /\b(video|stream(?:ing)?|music|podcast|playlist|channel|feed|social|watch(?:ing)?)\b/i, {
    asks: ['Is there something I want?', 'How long is it?', 'Who made it?', 'What is next?'], first: 'the things themselves, each with its picture, title, maker and length', later: 'comments, details',
    ways: ['A wall of equal pictures and almost no interface.', 'One thing playing, the next beside it.', 'Shelves by reason: carry on, new, because you liked.'],
    best: 'The interface has no colour of its own, so the pictures have it all. The player answers the keyboard.', leave: 'Dark glass, neon edges and a fake waveform.',
    trips: [['Anything that plays by itself for over five seconds needs a way to stop', `${N}homepage-design-principles/`]],
    states: ['nothing watched yet', 'removed', 'slow connection', 'where they stopped'], study: ['YouTube', 'Spotify', 'Netflix', 'Tubi'], sure: 'thin' }),
  U('done', 'Success, empty and error states', /\b(confirmation|receipt|empty state|error (?:page|state)|404|success (?:page|screen))\b/i, {
    asks: ['Did it work?', 'What exactly?', 'What happens now?', 'Can I undo it?'], first: 'the state in words, the details repeated, the reference, the next thing to do', later: 'anything you want to sell',
    ways: ['A receipt to keep.', 'A list of next things: calendar, way there, change, cancel.', 'A line of stages: paid, being checked, ready.'],
    best: 'It says “sent”, not “confirmed”, when that is the truth. A money error says whether they were charged.', leave: 'Confetti and a tick with no details; “Something went wrong” and OK.',
    trips: [['Losing what they typed', `${N}errors-forms-design-guidelines/`]],
    states: ['partly worked', 'still pending', 'worked twice'], study: ['Airbnb', 'Trip.com', 'Cash App', 'Attio'], sure: 'guidance' }),
];

/** A service people depend on: there professional and easy is the idea, and references/service.md leads. */
const SERVICE = /\b(govern\w*|gov|ministry|municipal\w*|council|public service|passports?|visas?|licen[cs]e(?:s| renewal)|driving licen[cs]e|vehicle registration|tax(?:es)? (?:office|portal|returns?|filing|department)|benefits? (?:office|claim)|courts?|police|(?:net|online|retail|mobile)[- ]?banking|(?:a|the|my|our|national|savings|retail|high[- ]street) bank|bank(?:'s|’s)? (?:web ?site|home ?page|app)|insur(?:ance|er)|hospitals?|health (?:service|portal)|pharmacy chain|rail(?:way|ways|road)?s?|airlines?|airports?|public transport|road transport|bus company|electricity|power company|water (?:board|company)|utility|post office|postal|courier|parcel (?:service|tracking)|weather (?:service|office|site|web ?site)|national weather|amazon|flipkart|marketplace|department store|(?:shop|store|site) (?:that|which) sells everything|sells everything|classifieds?|craigslist)\b|\.gov\b/i;
export const isService = (text) => SERVICE.test(text) && !/\b(game|poster|exhibition|museum of|short film|art piece|tennis courts?|power bank|food bank)\b/i.test(text);
export const SERVICE_NOTE = `People depend on this one, so professional and easy is the idea (references/service.md, before anything else):
  - their needs before any drawing: every entry of today's menus written down, the ten things people come for, the presses each takes today; grouped by what people want, two presses to each at most, nothing lost
  - a redesign is still them: their name, their colour, what their pictures show, every section of their page come back, better; what goes, goes with a reason (antislop needs check)
  - at least half of the first screen is something they can use: one large search, the most used services of each group by name, what is already running, help; what every service needs (state, city, language) asked once
  - calm comes from order, not from hiding and not from boxes: well-set lists, one accent, one grid, air between groups
  - no object as a joke or a costume, no slider for a date or an exact amount, no strong yellow or red as a ground
  - light, one real photograph of the real place in good light, their own colour, one family of icons, soft surfaces, one grid
  - what is new makes the job itself shorter, and looks like part of the service`;

/** The kind a sentence describes, the most telling word first. null when none does. */
export function useOf(text) {
  if (isMarket(text) && /\b(dashboard|terminal|screen|desk|app|platform|portfolio|positions|watchlist|tool)\b/i.test(text) && !/\blanding\b/i.test(text)) return USES.find((u) => u.id === 'market');
  const own = /\b(checkout|pricing|dashboard|onboarding|portfolio|documentation|docs|booking|settings|landing)\b/i.exec(text); if (own) { const place = /landing/i.test(own[0]) && USES.find((u) => ['local', 'event'].includes(u.id) && u.re.test(text) && !/\b(app|software|saas|tool|platform|plugin|api)\b/i.test(text)), hit = place || USES.find((u) => u.re.test(own[0])); if (hit) return hit; } // “a landing page for a bakery” is about the bakery
  if (/\b(?:repair|mend|restor)(?:s|er|ers|ing)?\b/i.test(text) && !/\b(?:app|software|saas|manual|spare parts)\b/i.test(text)) return USES.find((u) => u.id === 'local'); // a shop that mends things sells no product
  return USES.map((u) => [text.match(new RegExp(u.re, 'gi'))?.length || 0, u]).filter(([n]) => n).sort((a, b) => b[0] - a[0])[0]?.[1] || null;
}
export function use(id) {
  const q = String(id).toLowerCase().trim(), hit = USES.find((u) => u.id === q) || useOf(q); if (hit) return hit;
  throw new Error(`No use called "${id}". Known: ${USES.map((u) => u.id).join(', ')}.`);
}

const SURE = { tested: 'Tested: studies with numbers.', guidance: 'Guidance: mostly expert advice, little of it measured. Check it with a real user.', thin: 'Thin: little proper research exists. Your own look at real examples counts for more.' };
export const useText = (u) => [`${u.name}`, `  they ask       ${u.asks.join('  ')}`, `  first screen   ${u.first}`, `  can wait       ${u.later}`, '', '  three good ways, all different', ...u.ways.map((w, i) => `    ${i + 1}. ${w}`), `  what the best do   ${u.best}`, `  the look to leave  ${u.leave}`, '', '  what goes wrong', ...u.trips.map(([t, l]) => `    - ${t} (${l})`), `  states people forget   ${u.states.join('; ')}`, `  study          ${u.study.join(', ')}`, '', `  ${SURE[u.sure]}`].join('\n');
export const usesList = () => `${USES.map((u) => `${u.id.padEnd(10)} ${u.name}`).join('\n')}\n\nOne in full: antislop use booking`;
/** For references/uses.md. */
export const usesDoc = () => `# What each kind of screen is for\n\nWritten from \`scripts/lib/uses.mjs\`; change it there. One at a time: \`antislop use booking\`.\n\nFrom published usability research and about 200 shipped screens, read in December 2026. The order of the questions is this kit's own judgement: nobody has tested it. No study was found in which decorative or scrolling motion helped any of these; motion here earns its place by explaining.\n\n**Across all of them.** One main action in view. Say what happens before they press: the sum, the date, the fee. Give size to the number or the choice, and keep labels quiet but readable. Say the choice back in words beside the button. Keep what is unavailable in view, marked, with the reason. Keep what they typed through every error. Ask late, ask little, allow "not sure". Separate with space and thin lines before boxes and shadows.\n\n${USES.map((u) => `## ${u.name} (\`${u.id}\`)\n\n- **They ask:** ${u.asks.join(' ')}\n- **First screen:** ${u.first}. *Can wait:* ${u.later}.\n- **Three good ways:** ${u.ways.map((w, i) => `(${i + 1}) ${w}`).join(' ')}\n- **The best:** ${u.best}\n- **The look to leave:** ${u.leave}\n- **Goes wrong:** ${u.trips.map(([t, l]) => `${t} ([source](${l}))`).join('. ')}.\n- **Forgotten states:** ${u.states.join('; ')}.\n- **Study:** ${u.study.join(', ')}.\n- *${SURE[u.sure]}*`).join('\n\n')}\n`;
