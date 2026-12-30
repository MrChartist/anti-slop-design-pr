// The type of website decides how it is shown. Not every page wants the future: a court, a sweet shop, a studio and a trading
// desk each have a manner of their own. First the type, then the manner, and only then an idea inside it.
import { tradesOf } from './world.mjs';
import { isService, useOf } from './uses.mjs';

/** `new`: how far from the familiar it may go, 0 to 3. `want`: what the dealer may choose from when the person named no look. */
export const MANNERS = [
  { id: 'service', name: 'Clear and dependable', new: 0, for: 'government, banks, hospitals, travel, power, weather',
    is: 'Light, calm, official without being stiff. Search and the main tasks first. Familiar order, superb finish.',
    first: 'search, the six to eight main tasks with the fact people ask next, what is already running', pictures: 'one quiet photograph of the real place, behind or beside', type: 'one plain family with every language they need', move: 'only in answer to a press',
    leave: 'A clever object, a dark ground, a slogan where the tasks should be.', study: 'GOV.UK, Service NSW, Apple Support, Revolut help',
    want: { grounds: ['white-ink', 'pale', 'daylight'], shapes: ['soft', 'smooth', 'eased'], makes: ['flat', 'moulded', 'key'], schemes: ['one', 'pair', 'neighbours'], motions: ['still', 'answers-only'], classes: ['grotesk', 'humanist', 'grotesk-variable'], tags: ['civic', 'plain'] } },
  { id: 'trust', name: 'Calm and professional', new: 1, for: 'clinics, insurance, wealth, accountants, consultants, companies that sell to companies',
    is: 'Composed, precise, warm enough to call. Real people and real places, clear offers, proof that can be checked.',
    first: 'what they do for whom, how it starts, one real photograph, one action', pictures: 'their own rooms, people and work, in daylight', type: 'a precise sans, or a quiet serif for the headings only', move: 'short and damped',
    leave: 'Handshakes, round figures nobody can check, three equal icon cards.', study: 'One Medical, Wise, McKinsey, Stripe Atlas',
    want: { grounds: ['white-ink', 'pale', 'daylight', 'grey-card'], shapes: ['soft', 'smooth', 'eased'], makes: ['flat', 'moulded', 'glass'], schemes: ['one', 'pair', 'neighbours'], motions: ['answers-only', 'one-entrance'], classes: ['grotesk', 'humanist', 'grotesk-variable', 'serif-text'], tags: ['plain', 'health'] } },
  { id: 'tool', name: 'Exact instrument', new: 2, for: 'dashboards, trading desks, admin, developer tools, anything open all day',
    is: 'Dense but calm. The data is the picture. Everything the job needs is at rest on the screen and answers at once.',
    first: 'the thing they work on, large, with its controls where the trade has them', pictures: 'none: real data, drawn well', type: 'a sans with figures of one width', move: 'only what the data moves',
    leave: 'Four equal number tiles, a greeting, glow behind nothing.', study: 'TradingView, Linear, Figma, Bloomberg',
    want: { grounds: ['grey-card', 'console', 'daylight', 'white-ink', 'pale'], shapes: ['tool', 'eased', 'smooth'], makes: ['flat', 'key', 'glass'], motions: ['still', 'answers-only'], classes: ['grotesk', 'technical', 'grotesk-variable'], tags: ['tool', 'data'] } },
  { id: 'launch', name: 'Futuristic', new: 3, for: 'AI, software launches, phones, electric cars, chips, robots, space',
    is: 'A step ahead. The product fills the room, controls float as glass, light and depth mean something.',
    first: 'the product itself doing its one thing, live', pictures: 'the product, large, in one light, sharp at 4K', type: 'one exact sans, two weights, sizes far apart', move: 'one long move that explains, then still',
    leave: 'Black with neon edges, a glowing ball, a grid floor, a purple gradient.', study: 'Apple product pages, Nothing, Rivian, Arc',
    want: { grounds: ['deep', 'mid', 'daylight', 'pale', 'black-stage'], shapes: ['smooth', 'soft', 'pill-and-plate'], makes: ['glass', 'moulded', 'lit'], classes: ['grotesk', 'grotesk-variable', 'technical', 'grotesk-wide'], tags: ['product', 'photo'] } },
  { id: 'shop', name: 'Full, bright shop', new: 1, for: 'shops with many things, groceries, marketplaces, classifieds',
    is: 'The goods are the design: many, well lit, all photographed alike, each with its price. Search and shelves people know. Fast.',
    first: 'search, the shelves, real things with real prices, delivery to where I am', pictures: 'every product cut out clean on the same soft ground', type: 'a friendly plain sans; the price is the loudest thing on a card', move: 'into the basket, and back',
    leave: 'A carousel of banners. Or one art object where a hundred things should be.', study: 'Apple Store, IKEA, Muji, Blinkit',
    want: { grounds: ['white-ink', 'pale', 'daylight', 'grey-card'], shapes: ['soft', 'smooth', 'pill-and-plate'], makes: ['moulded', 'key', 'flat'], motions: ['answers-only'], tags: ['product', 'home'] } },
  { id: 'warm', name: 'Warm and real', new: 1, for: 'cafes, bakeries, small hotels, farms, makers, salons, family businesses',
    is: 'You can smell it. Their own photographs in their own light, few words in their own voice, hours and price without looking for them.',
    first: 'the real thing or place, close, with open hours, where, and book or order', pictures: 'large, theirs, a little imperfect', type: 'something with a hand in it for the name, plain for the rest', move: 'little',
    leave: 'A stock photograph under a dark layer. Cream paper with a thin serif.', study: 'Tartine, Ace Hotel, Hiut Denim',
    want: { grounds: ['mid', 'pale', 'two-ground', 'daylight', 'white-ink'], shapes: ['soft', 'eased', 'thick'], makes: ['key', 'flat', 'moulded', 'block'], motions: ['answers-only', 'one-entrance'], tags: ['food', 'craft', 'warm', 'home'] } },
  { id: 'classic', name: 'Classic', new: 0, for: 'law, heritage, fine watches and jewellery, weddings, universities, museums, religion, wine',
    is: 'The older manner, done superbly: symmetry, fine letters, margins, one ornament with a reason. It looks as if it had always been there.',
    first: 'the name, one great picture or none, one sentence', pictures: 'few, formal, uncropped', type: 'a real text serif with small capitals and old figures, set with care', move: 'hardly any: a slow fade is enough',
    leave: 'Glass, bounce, pills, big rounded cards. Fake gold.', study: 'Hermès, Aesop, The Morgan, Patek Philippe',
    want: { grounds: ['white-ink', 'mid', 'pale', 'deep'], shapes: ['square', 'eased'], makes: ['flat', 'metal'], schemes: ['one', 'pair'], motions: ['still', 'answers-only'], classes: ['serif-text', 'humanist'], tags: ['read', 'culture'] } },
  { id: 'read', name: 'Good to read', new: 1, for: 'news, magazines, blogs, recipes, encyclopedias, documentation',
    is: 'Built round the line of text. Clear rank between stories, captions written for their pictures, ways on at the end.',
    first: 'the lead story or the answer, then the next three by weight', pictures: 'reporting, with a caption and a name', type: 'a text face made for the screen, 18px and up, 60 to 75 characters', move: 'none while reading',
    leave: 'A wall of equal cards, pop-ups, a bar that follows the finger.', study: 'The Guardian, Rest of World, Stripe Docs, NYT Cooking',
    want: { grounds: ['white-ink', 'pale', 'mid', 'daylight'], shapes: ['square', 'eased'], makes: ['flat'], schemes: ['one', 'pair', 'neighbours'], motions: ['still', 'answers-only'], classes: ['serif-text', 'serif-heavy', 'humanist', 'slab', 'grotesk'], tags: ['publishing', 'read', 'news'] } },
  { id: 'play', name: 'Playful', new: 2, for: 'children, casual games, toys, snacks, language learning, parties',
    is: 'Big, round, quick to laugh. Strong colours with a job each, characters drawn by one hand, every press gets an answer.',
    first: 'something to do at once', pictures: 'one illustrator, one world; or the product flying about', type: 'round or heavy, large, few words', move: 'bouncy, on touch',
    leave: 'Grey text, long sentences, confetti on everything.', study: 'Duolingo, Lego, Toca Boca, Haribo',
    want: { grounds: ['field', 'two-ground', 'pale', 'mid'], shapes: ['thick', 'pill-and-plate', 'soft'], makes: ['block', 'key', 'moulded'], schemes: ['chord', 'full', 'neighbours'], motions: ['one-entrance', 'answers-only'], classes: ['rounded', 'display-heavy', 'variable-width', 'slab'], tags: ['play', 'kids', 'food'] } },
  { id: 'stage', name: 'A show', new: 3, for: 'studios, artists, film, music, fashion, festivals, sport, big games',
    is: 'The work takes the whole stage and the interface steps back. This is where a surprising idea belongs.',
    first: 'the work, full, moving if it moves', pictures: 'everything, edge to edge', type: 'with a character of its own, very large or very small', move: 'staged, once, and it can be skipped',
    leave: 'A name in huge grey letters on black. A cursor that lags.', study: 'A24, Nike, Teenage Engineering, a small studio you admire',
    want: { grounds: ['black-stage', 'field', 'deep', 'two-ground', 'white-ink'], tags: ['film', 'music', 'event', 'bold', 'photo'] } },
];

// Every trade in assets/world.json, by the manner its visitors expect. What stands nowhere here is found by the kind of page.
const TRADES = {
  service: 'bank neobank money-transfer pensions stock-exchange insurance insurance-compare hospital doctor-booking telemedicine diagnostics online-pharmacy flights airline airport trains buses public-transport visa maps ride-hailing courier weather emergency government-services city tax-office courts elections embassy open-data standards electric-utility water-utility telecom broadband oil-gas recycling blood-donation charity broker microfinance jobs event-tickets travel-booking matrimony property-portal scholarships exam-prep',
  trust: 'business-payments lending wealth budgeting accounting-software crowdfunding venture investor-relations conglomerate buy-now-pay-later card-rewards dentist mental-health medical-devices pharma biotech elder-care womens-health vet skin-clinic estate-agent property-developer construction home-services plumber cleaning moving home-security coworking student-housing property-management childcare funeral recruitment consulting accountant legal-tech pr-agency translation research-lab market-research trade-fair franchise speaker freight shipping-line machinery power-tools components 3d-printing steel mining chemicals packaging paper textiles glass-ceramics cement elevators hvac doors-windows equipment-rental agritech farm-machinery seeds solar wind nuclear climate satellite-internet environment-ngo world-body trade-union wholesale car-rental car-service car-parts trucks used-cars tutoring driving-school school hr-software healthcare-software restaurant-software defence dairy fishing forestry printing online-courses',
  tool: 'charting crypto-exchange crypto-wallet classroom-software developer-tools cloud-hosting databases analytics crm project-management notes design-tools video-editing email-marketing help-desk erp seo-tools domains status-page data-warehouse shop-platform password-manager calendar-booking cloud-storage e-signature messaging live-scores fantasy-sports',
  launch: 'ai-assistant ai-media ai-coding cybersecurity vpn no-code site-builder browser operating-system open-source video-meetings phones computers audio cameras appliances electronics-shop one-product smart-home fitness-app car-maker electric-car motorcycles ev-charging bikes-scooters-share aerospace space space-agency drones robotics semiconductors batteries',
  shop: 'marketplace quick-commerce grocery fashion furniture diy pet-shop sports-gear outdoor-gear department-store beauty eyewear books toys resale-fashion refurbished classifieds stationery supplements print-on-demand coupons price-compare subscription-box rent-things mattresses kitchens paint household-goods personal-care luggage food-delivery meal-kits stock-photos sneakers instruments lighting bicycles',
  warm: 'handmade flowers coffee chocolate restaurant cafe bakery table-booking recipes catering brewery small-hotel holiday-homes tours camping gym meditation spa diet-app salon-booking architect interior-design gardening event-planning tattoo repair-shop community farm flowers-growers pet-adoption hotel-chain tourism-board cruise dating',
  classic: 'luxury jewellery watches auctions art-market wine fine-dining weddings religion museum gallery library publisher heritage university law-firm yachts journals astrology',
  read: 'finance-news news magazine newsletter encyclopedia api-docs radio podcasts',
  play: 'snack-brand drinks-brand fast-food theme-park mobile-games comics kids zoo language-learning learn-coding',
  stage: 'music-streaming video-streaming video-sharing live-streaming social-network photo-sharing film-studio cinema game-studio esports sports-league sports-club theatre musician festival tv-channel music-school portfolio design-studio ad-agency photographer freelance',
};
const OF = new Map(Object.entries(TRADES).flatMap(([m, l]) => l.split(' ').map((t) => [t, m])));
const KINDS = { market: 'tool', dashboard: 'tool', table: 'tool', settings: 'tool', agent: 'tool', docs: 'read', article: 'read', portfolio: 'stage', video: 'stage', event: 'stage', service: 'service', product: 'shop', listing: 'shop', checkout: 'shop', local: 'warm', landing: 'launch', mobile: 'tool' };
// In their own words. The older manner is asked for as often as the new one; both are answers.
const SAID = [['tool', /\b(admin (?:panel|area|tool|dashboard)|back ?office|control panel|internal tool)\b/i], ['classic', /\b(classic(?:al)?|traditional|old[- ]?(?:style|fashioned|er)|vintage|timeless|heritage|formal|royal|wedding|law ?firm|solicitors?|barristers?)\b/i], ['launch', /\b(futuristic|start-?up|smart ?watch(?:es)?|wearables?|next[- ]gen\w*|sci-?fi|cutting[- ]edge|a step ahead)\b/i], ['play', /\b(playful|for (?:kids|children|toddlers)|fun and|kindergarten|party game|puzzle game|casual game)\b/i], ['stage', /\b(cinematic|immersive|art piece|film festival|games? studio|comedians?|stand-?up comedy|live (?:music|jazz)|concerts?|gigs?|night ?club|jazz)\b/i], ['trust', /\b((?:stock|share) market (?:course|learning|class)\w*|corporate|b2b|professional services|real[- ]estate|property developer|insurance broker)\b/i]];

export const manner = (id) => { const m = MANNERS.find((x) => x.id === String(id).toLowerCase().trim()); if (!m) throw new Error(`No manner called "${id}". There are: ${MANNERS.map((x) => x.id).join(', ')}.`); return m; };
/** The manner a website of this type asks for, why, and the nearest other one. */
export function mannerOf(text, { trade, kind, said } = {}) {
  if (said) return { ...manner(said), why: 'they chose it', other: null };
  const t = String(text || ''), u = useOf(t), line = trade || tradesOf(t, 1)[0]?.id, name = trade ? tradesOf(trade, 1)[0]?.name : line && tradesOf(t, 1)[0].name;
  const by = [], add = (id, why) => { if (id && !by.some((x) => x.id === id)) by.push({ id, why }); };
  for (const [id, re] of SAID) if (re.test(t)) add(id, `they say “${re.exec(t)[0].toLowerCase()}”`);
  const page = kind || u?.id; if (/\b(?:landing page|launch(?:es|ing)?)\b/i.test(t) && OF.get(line) === 'tool') add('launch', 'it is the page that introduces it'); if (['market', 'dashboard', 'table', 'settings', 'docs'].includes(page)) add(KINDS[page], 'of what people do on this page');
  if (page === 'local' && /\b(?:repair|mend|restor)/i.test(t)) add('warm', 'it is a workshop people go to'); if (page === 'local' && !['service', 'trust', 'classic', 'play'].includes(OF.get(line))) add('warm', 'it is a place people go to');
  if (OF.get(line) === 'shop') add('shop', `the trade is ${name.toLowerCase()}`);
  if (isService(t)) add('service', 'people depend on it');
  if (line) add(OF.get(line), `the trade is ${name.toLowerCase()}`);
  if (page) add(KINDS[page], 'of the kind of page');
  add('trust', 'nothing else is known yet: ask'); const [first, second] = by;
  return { ...manner(first.id), why: first.why, ...(by.length === 1 && first.why.startsWith('nothing') && { want: {} }), other: second && second.why !== 'nothing else is known yet: ask' ? second.id : null };
}

const HOW = ['stay with what people know; all the new goes into the finish and into making the job shorter', 'a familiar page, and one thing in it that is new', 'known controls, and one new way of showing what matters', 'go far: this visitor came to be shown something'];
export const mannerText = (m) => [`${m.name} (${m.id})${m.why ? `, because ${m.why}` : ''}`, `  ${m.is}`, `  first screen  ${m.first}`, `  pictures      ${m.pictures}`, `  letters       ${m.type}`, `  movement      ${m.move}`, `  how new       ${HOW[m.new]}`, `  leave out     ${m.leave}`, `  look at       ${m.study}`, m.other && `  or else       ${manner(m.other).name.toLowerCase()} (antislop manner ${m.other})`].filter(Boolean).join('\n');
/** The short form that goes into every builder's brief. */
export const mannerLine = (m) => `Manner: ${m.name}. ${m.is} First screen: ${m.first}. New: ${HOW[m.new]}. Leave out: ${m.leave}`;
export const mannersList = () => `${MANNERS.map((m) => `${m.id.padEnd(9)} ${m.name}: ${m.for}`).join('\n')}\n\nWhich one is it? antislop manner "a law firm in Pune"`;
export const mannersDoc = () => `# First the type of website, then its manner\n\nWritten from \`scripts/lib/manner.mjs\`; change it there. For one website: \`antislop manner "a law firm in Pune"\`.\n\nOne look for every site is slop too, however new it is. A person who wants to pay a road tax, choose a ring, watch a trailer or check a price came with different hopes, and each trade has taught its visitors what to expect. So before any idea: what type of website is this, and which manner do its visitors trust? The manner says how far from the familiar the page may go. The idea, the letters and the colours are then found inside it.\n\nWhat the person asks for comes first. A bank that wants to look like the future gets it; then the first screen still owes its visitors what the bank’s manner says.\n\nTwo manners at once? One leads, for the whole site. A shop page inside a studio’s site stays the studio’s, with the shop’s shelves.\n\n${MANNERS.map((m) => `## ${m.name} (\`${m.id}\`)\n\n*For ${m.for}.* ${m.is}\n\n- **First screen:** ${m.first}\n- **Pictures:** ${m.pictures}\n- **Letters:** ${m.type}\n- **Movement:** ${m.move}\n- **How new:** ${HOW[m.new]}\n- **Leave out:** ${m.leave}\n- **Look at:** ${m.study}`).join('\n\n')}\n\n## Is it the right one?\n\n- Put the page between two well-loved sites of its trade. It belongs there, and it is the finest of the three.\n- Show it with the name covered. A stranger names the type of website within three seconds.\n- Two sites made with this kit for two different trades do not look like sisters.\n`;
export const TRADE_MANNERS = OF;
