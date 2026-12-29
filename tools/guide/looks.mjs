// Our own looks, and how one is dealt. The first is what the site wears before anybody chooses; the build prints it into every page.
import { direct } from '../../skills/anti-slop-design-pro/scripts/lib/direct.mjs';

export const OWN = [
  ['Still water', { voice: 'quiet', ground: 'daylight', hue: 235, accent: 255, colours: 'pair', shape: 'smooth', make: 'moulded' }],
  ['Lamp off', { voice: 'quiet', ground: 'deep', hue: 262, accent: 72, colours: 'pair', shape: 'smooth', make: 'lit' }],
  ['Ferry timetable', { voice: 'news-ticker', ground: 'daylight', hue: 215, accent: 25, colours: 'full', shape: 'square', make: 'flat' }],
  ['Bread by seven', { voice: 'bazaar-slab', ground: 'white-ink', hue: 28, accent: 205, colours: 'full', shape: 'thick', make: 'block' }],
  ['Twelve nights', { voice: 'fat-face', ground: 'field', hue: 350, accent: 145, colours: 'chord', shape: 'square', make: 'lacquer' }],
  ['River maps', { voice: 'broadsheet', ground: 'pale', hue: 155, accent: 250, colours: 'neighbours', shape: 'eased', make: 'key' }],
  ['Bike repair', { voice: 'shopfront', ground: 'two-ground', hue: 240, accent: 32, colours: 'pair', shape: 'thick', make: 'block' }],
  ['Late radio', { voice: 'expanded-sign', ground: 'deep', hue: 18, accent: 85, colours: 'neighbours', shape: 'pill-and-plate', make: 'lit' }],
  ['Object study', { voice: 'epi', ground: 'grey-card', hue: 150, accent: 35, colours: 'one', shape: 'square', make: 'flat' }],
];
export const SUBJECT = 'A guide to interface design for people who build with agents and want it to look like theirs';
export const deal = (pins, house) => direct({ subject: SUBJECT, mode: 'persuade', material: ['words', 'data'], count: 1, house, pins: { composition: 'index', move: 'type-acts', ...pins } }).directions[0];
