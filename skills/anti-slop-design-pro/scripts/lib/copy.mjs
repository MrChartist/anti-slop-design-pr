// Copy detectors, shared by the static and rendered engines. Input is visible text; output is { id, match }.
// Tuned for precision: a word that is literal in many trades (elevate, harness, craft) needs marketing company to fire.

const HYPE = /\b(seamless(?:ly)?|effortless(?:ly)?|supercharg\w+|turbocharg\w+|unleash\w*|game[- ]chang\w+|next[- ]generation|next[- ]level|revolutioni[sz]\w+|world[- ]class|best[- ]in[- ]class|industry[- ]leading|state[- ]of[- ]the[- ]art|future[- ]proof|blazing(?:ly)?[- ]fast|lightning[- ]fast|unlock (?:the|your|new|insights|growth|potential)|elevate your|empower(?:s|ing)? (?:your|teams?|people|businesses|you)|harness the|transform (?:the way|your|how)|take your [\w ]{2,30} to the next level|all[- ]in[- ]one (?:platform|solution|workspace)|in today['’]s (?:fast[- ]paced|digital)|say goodbye to|built for the modern|reimagined?|powered by ai)\b/gi;
const PROOF = /(?:\b(?:trusted|loved|used) by (?:over |more than )?[\d,.]+\s?[km]?\+?)|\b\d[\d,.]*\s?[km]?\+\s+(?:happy |active )?(?:teams|users|customers|companies|developers|businesses|creators|members|meetings|downloads)\b|\b99\.9+\s?%|\b\d+(?:\.\d)?x (?:faster|more|better|productiv\w+)\b|\b4\.[789](?:\s?\/\s?5|\s?(?:stars?|★)|\s+(?:average )?rating)/gi;
const CAST = /\b(jane doe|john doe|sarah chen|sarah johnson|sarah j\.|marcus (?:chen|johnson|rivera|webb)|alex (?:rivera|chen|morgan)|priya (?:sharma|patel|nair|raman|shah)|emily (?:chen|rodriguez)|david kim|michael chen|amara okafor|daniel okafor|elena (?:rodriguez|vasquez))\b|\b(acme(?: (?:inc|corp|co))?|globex|initech|northwind|hooli|contoso|umbrella corp|brightloop|halcyon)\b/gi;
const RESIDUE = /lorem ipsum dolor|\[(?:your|company|insert|name|placeholder|todo)[^\]]{0,40}\]|\{\{\s*[\w.]+\s*\}\}|(?:^|\s)\*\*[^*\n]{2,60}\*\*(?=\s|$)|\bTODO:|i hope this helps|as an ai language model/gi;
const TRIVIA = /\b(?:vol(?:ume)?\.?\s?0?\d{1,2}\b(?!\s?(?:ml|l)\b)|est(?:\.|d\.?|ablished)\s(?:in\s)?(?:1[89]|20)\d\d|batch (?:no\.?|#|n[°º])\s?\d+|edition (?:no\.?|n[°º]|0\d))|\bn[°º]\s?0\d\b|\d{1,2}(?:\.\d+)?°\s?(?:\d{1,2}['′]\s?)?[NS]\b[\s,·]+\d{1,3}(?:\.\d+)?°/gi;
const VIRTUE = /\b(honest(?:ly)?|quietly|thoughtful(?:ly)?|considered|intentional(?:ly)?|genuinely|lovingly|with (?:care|intention|love)|obsessively|calm(?:er)?)\b/gi;
const SIGNOFF = /\b(?:made|built|crafted|designed|coded|brewed) (?:with (?:care|love|♥|❤️?|coffee|\w+ )|by hand )\s?.{0,24}\b(?:in|by)\b/i;
const CONTRAST = /\bnot (?:just |only )?an? [\w ]{2,24}[.,;:—–-]+\s?(?:it['’]s |but )?an? [\w ]{2,24}|\bit['’]s not (?:just )?[\w ]{2,30}[,;.—–-]+\s?it['’]s\b|\b(?:without|minus) the (?:hassle|noise|clutter|fluff|friction|guesswork|busywork|chaos|headache|bloat|drama|jargon)\b|\bno (?:\w+ ){1,3}(?:, |\. )no (?:\w+ ?){1,3}(?:, |\. )(?:just|no)\b/gi;
const CTA = /^(get started(?: (?:for )?free|today|now)?|start (?:for )?free(?: trial)?|learn more|book a demo|request a demo|see how it works|try (?:it )?(?:for )?free|sign up(?: free)?|watch (?:the )?demo|explore(?: more)?|discover more|join (?:the )?waitlist)[\s→›>↗]*$/i;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2728}\u{26A1}\u{2B50}\u{2705}\u{274C}\u{1F680}]/u;

const all = (re, s) => [...s.matchAll(re)].map((m) => m[0].trim());

/** Whole-page prose checks. */
export function proseFindings(text) {
  const out = [];
  // A long article may use a word once without selling anything, so the count needed grows with length.
  const scale = Math.max(1, text.split(/\s+/).length / 1500);
  const add = (id, hits, min = 1) => { if (hits.length >= (id === 'residue' ? 1 : min * scale)) out.push({ id, count: hits.length, sample: [...new Set(hits)].slice(0, 4).join(' | ') }); };
  add('hype-copy', all(HYPE, text));
  add('proof-figure', all(PROOF, text));
  add('stock-cast', all(CAST, text));
  add('residue', all(RESIDUE, text));
  add('invented-trivia', all(TRIVIA, text));
  add('virtue-copy', all(VIRTUE, text), 2);
  add('contrast-frame', all(CONTRAST, text), 2);
  const s = SIGNOFF.exec(text);
  if (s) out.push({ id: 'footer-signoff', count: 1, sample: s[0].trim() });
  return out;
}

export const isStockCta = (s) => CTA.test(s.trim());
export const hasGluedArrow = (s) => /\S\s?[→➔➜↗›»]\s*$/.test(s.trim());
export const dotChain = (s) => (s.match(/\s[·•]\s/g) || []).length >= 2 && s.length < 160;
export const isFalseNumber = (s) => /^(?:0\d|no\.? ?0?\d|step 0?\d)[.\s/—–-]*$/i.test(s.trim());
export const isTwoBeat = (s) => /^[A-Z][^.!?]{2,34}[.!]\s+[A-Z][^.!?]{2,34}[.!]$/.test(s.trim());
export const leadsWithEmoji = (s) => { const t = s.trim(); return EMOJI.test([...t].slice(0, 2).join('')); };
export const onlyEmoji = (s) => { const t = s.trim(); return t.length > 0 && t.length <= 4 && EMOJI.test(t); };
export const hasSparkle = (s) => /\u2728/.test(s);
