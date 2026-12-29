// The parts as the site shows them: each once, in the first group of the list that names it. The guide, its pictures and the pages for each kind are all built from this.
import { groups } from './list.mjs';
import { components } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

// The part each kind opens with, large and running: whole at a glance, full of life, and worth touching.
const SHOW = { navbar: 'nav-tint', phonebar: 'nav-tab-lens', moving: 'way-books', dropdowns: 'drop-map-pick', headers: 'head-ticket', waiting: 'empty-nest', filters: 'find-price', forms: 'form-date-moon', messages: 'say-glass-stack', small: 'tiny-tooltip-lens',
  asks: 'ask-doorbell-row', features: 'feature-explode', cards: 'card-clear', people: 'ppl-portrait-sitting', blocks: 'sec-map-sea', footers: 'foot-two-doors', backgrounds: 'ground-tidepool', clocks: 'clock-city-window', social: 'soc-like', media: 'media-queue-glass',
  chat: 'chat-voice-orb', data: 'dat-glass-bars', dashboards: 'dash-greenhouse', shop: 'shop-basket-real', accounts: 'acc-avatar-studio', live: 'move-tilt-gloss', pages: 'page-one-thing' };

export const shelves = () => {
  const have = new Set(components().map((c) => c.id)), shown = new Set();
  return groups().map((g) => ({ id: g.anchor, name: g.name.split(':')[0].split(', or')[0], say: g.lead, nav: g.nav, ids: [...new Set(g.rows.flatMap((r) => r.ids))].filter((id) => have.has(id) && !shown.has(id) && shown.add(id)) })).filter((g) => g.ids.length).map((g) => ({ ...g, show: g.ids.includes(SHOW[g.id]) ? SHOW[g.id] : g.ids[0] }));
};
