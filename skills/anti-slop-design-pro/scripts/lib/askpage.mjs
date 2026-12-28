// The questions as a page: the same small screen drawn in every look, to click on. It gives back one line of text; nothing is sent anywhere.
import { existsSync, readFileSync } from 'node:fs';
import { LOOKS, MOVES_LIKED } from './ask.mjs';
import { trades } from './world.mjs';
import { USES } from './uses.mjs';

// Beside this file in the skill; one level elsewhere in the bundled server.
const DIR = ['../../assets/ask/', '../skills/anti-slop-design-pro/assets/ask/'].map((p) => new URL(p, import.meta.url)).find((d) => existsSync(d)), at = (f) => new URL(f, DIR), pic = (f) => `data:image/webp;base64,${readFileSync(at(`${f}.webp`)).toString('base64')}`;
const T = 'Two nights at the boathouse', P = 'Friday to Sunday, €180', B = 'Keep these dates', SITES = ['landing', 'local', 'product', 'booking', 'portfolio', 'article', 'docs', 'event', 'service', 'video', 'dashboard', 'agent', 'mobile'];
const hut = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-5 190 70 104l44 46 62-82 78 104 40-46 112 90v120H-5z" fill="#8fb7a6" stroke="#27303f" stroke-width="3" stroke-linejoin="round"/><path d="m148 104 28-38 30 40-16 8-12-8-14 9z" fill="#fffaf0" stroke="#27303f" stroke-width="3" stroke-linejoin="round"/><path d="M-5 214c60-9 120 6 180-1s150-8 230 1v90H-5z" fill="#5a9bc4" stroke="#27303f" stroke-width="3"/><path d="m214 172 52-34 54 33-4 40h-98z" fill="#c9793f" stroke="#27303f" stroke-width="3" stroke-linejoin="round"/><path d="m206 175 60-41 62 40" fill="none" stroke="#27303f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M256 211v-26h20v26M230 180h14v13h-14zM290 180h14v13h-14zM224 211v22M308 211v22M266 211v24" fill="#ffe9b8" stroke="#27303f" stroke-width="3" stroke-linejoin="round"/><path d="M34 243c12-5 22 5 34 0m24 20c12-5 22 5 34 0m-90 22c12-5 22 5 34 0m120-40c12-5 22 5 34 0" fill="none" stroke="#e9f5fb" stroke-width="3" stroke-linecap="round"/></svg>`;

const DRAW = (day, night) => ({
  next: ['n', `<img src="${day}" alt=""><i class="shade"></i><i class="t">Friday<br>to Sunday</i><i class="days">${['T', 'F', 'S', 'S', 'M'].map((d) => `<i>${d}</i>`).join('')}<i class="grab"></i></i><i class="b">€180</i>`],
  glass: ['g', `<img src="${day}" alt=""><i class="shade"></i><i class="pane"></i><i class="t">${T}</i><i class="p">Friday to Sunday<br>€180</i><i class="b">${B}</i>`],
  soft: ['s1', `<i class="tile"><img src="${day}" alt=""></i><i class="t">${T}</i><i class="p">Friday to Sunday<br>€180</i><i class="b">${B}</i><i class="sw"><i></i></i>`],
  quiet: ['q', `<i class="t">${T}</i><i class="p">${P}</i><img src="${day}" alt=""><i class="b">${B}</i>`],
  friendly: ['f', `<i class="c1"><img src="${day}" alt=""></i><i class="c2"><i>Fri–Sun</i></i><i class="c3"><i>€180</i></i><i class="t">Two nights at<br>the boathouse</i><i class="p">Bring a warm jumper</i><i class="b">${B}</i>`],
  bold: ['l', `<i class="t">Two nights<br>afloat</i><i class="ph"><img src="${day}" alt=""></i><i class="p">The boathouse<br>Fri to Sun, €180</i><i class="b">${B}</i>`],
  story: ['m', `<i class="ph"><img src="${day}" alt=""></i><i class="t"><i>Two nights at the boathouse</i></i><i class="p">Friday to Sunday, for a hundred and eighty euros.</i><i class="b">${B}</i>`],
  cinema: ['c', `<img src="${night}" alt=""><i class="shade"></i><i class="t">${T}</i><i class="p">Friday to Sunday<br>€180</i><i class="b">${B}</i>`],
  exact: ['x', `<i class="top"></i><i class="t">Boathouse, two nights</i>${[['Fri 5 to Sun 7', 'Taken', '€180'], ['Fri 12 to Sun 14', 'Free', '€180'], ['Fri 19 to Sun 21', 'Free', '€195'], ['Fri 26 to Sun 28', 'Free', '€195']].map((r, i) => `<i class="row${i === 1 ? ' on' : ''}" style="top:${16 + i * 13}%">${r.map((c) => `<i>${c}</i>`).join('')}</i>`).join('')}<kbd><i>K</i>to keep</kbd><i class="b">${B}</i>`],
  handmade: ['h', `${hut}<i class="t">Two nights at<br>the boathouse</i><i class="p">Friday to<br>Sunday, €180</i><i class="b">${B}</i>`],
  pictures: ['v', `<img src="${day}" alt=""><i class="shade"></i><i class="t">The boathouse</i><i class="b">€180</i>`],
  surprise: ['z', '<i class="t">?</i>'],
});
const DOTS = [['red', '#d9292b'], ['orange', '#f2701d'], ['yellow', '#f7cf2e'], ['green', '#1f8a4c'], ['teal', '#0e8c8c'], ['blue', '#1f5fe0'], ['navy', '#152a5e'], ['purple', '#7a3bd1'], ['pink', '#ee5fa0'], ['brown', '#7a4a2b'], ['black', '#111'], ['white', '#fff']];
const TICK = '<span class="tick" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 9.5 3.6 3.6 7.4-8"/></svg></span>';
const card = (type, name, value, cls, inside, title, say) => `<label class="look"><input class="hide" type="${type}" name="${name}" value="${value}"><span class="${cls}" aria-hidden="true">${inside}</span>${TICK}<b class="n">${title}</b>${say ? `<span class="d">${say}</span>` : ''}</label>`;
const chip = (type, name, value, t) => `<label><input class="hide" type="${type}" name="${name}" value="${value}"><span>${t}</span></label>`;
const cap = (s) => s[0].toUpperCase() + s.slice(1), dots = (k, never) => DOTS.map(([n, c]) => `<label title="${cap(n)}"><input class="hide" type="checkbox" name="${k}" value="${n}" aria-label="${never ? 'Never ' : ''}${n}"><span class="dot" style="background:${c}"></span></label>`).join('');

export function askPage(brief) {
  const draw = DRAW(pic('day'), pic('night')), put = { FONTS: readFileSync(at('fonts.css'), 'utf8'),
    KINDS: SITES.map((id) => chip('radio', 'kind', id, USES.find((u) => u.id === id).name)).join('') + chip('radio', 'kind', 'other', 'Something else'),
    LOOKS: [...LOOKS, { id: 'surprise', name: 'Surprise me', say: 'show me something I would not have thought of' }].map((l) => card('checkbox', 'love', l.id, `frame ${draw[l.id][0]}`, draw[l.id][1], l.name, cap(l.say))).join(''),
    MOTION: Object.entries(MOVES_LIKED).map(([k, [n]], i) => card('radio', 'motion', k, `demo m${i + 1}`, '<i></i><i></i><i></i>', n)).join(''),
    THEMES: [['light', 'a', 'Light'], ['dark', 'b', 'Dark'], ['both', 'c', 'Both, following the device']].map(([v, c, n]) => card('radio', 'theme', v, `th ${c}`, '', n)).join(''), WORLD: JSON.stringify(trades().map((t) => [t.name, t.words, t.sites.slice(0, 8).map((s) => s.n)])).replace(/</g, '\\u003c'), TRADES: trades().map((t) => `<option>${t.name.replace(/&/g, '&amp;')}</option>`).join(''), LOVED: dots('colours'), HATED: dots('hate', true),
    SITES: [1, 2, 3].map((n) => `<div class="site"><input type="text" aria-label="Site or app ${n}" placeholder="${['Apple', 'A site from your own trade', 'Something quite different'][n - 1]}"><div class="chips">${['colour', 'type', 'shape', 'motion', 'layout', 'feel'].map((p, i) => chip('checkbox', `site${n}`, p, ['Colours', 'Letters', 'Shapes', 'Movement', 'Layout', 'The feel'][i])).join('')}</div></div>`).join(''),
    HAVE: [['photos', 'Photographs'], ['product', 'The product, or screens of it'], ['words', 'The text'], ['data', 'Prices, times, numbers'], ['logo', 'A logo'], ['video', 'Video']].map(([v, n]) => chip('checkbox', 'have', v, n)).join(''), HAD: JSON.stringify(brief || {}).replace(/</g, '\\u003c') };
  return readFileSync(at('ask.html'), 'utf8').replace(/\/\*([A-Z]+)\*\//g, (m, k) => put[k] ?? m);
}

export const pageFonts = () => { try { return readFileSync(at('fonts.css'), 'utf8').split('\n').filter((l) => /AskPage|SIL/.test(l)).join('\n'); } catch { return ''; } };
