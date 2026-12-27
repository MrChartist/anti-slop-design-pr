// The parts: finished behaviour that takes its whole appearance from the dealt tokens, so it never becomes a house style.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { direct, tokensFile } from './direct.mjs';

// Two places, because the MCP server is bundled into one file that sits elsewhere.
const DIR = ['../../assets/components/', '../skills/anti-slop-design-pro/assets/components/'].map((p) => new URL(p, import.meta.url)).find((u) => existsSync(u));
const FIELDS = ['id', 'title', 'use', 'not', 'motion', 'keys', 'picture', 'scene'];
const PICTURES = DIR && new URL('../pictures/', DIR);
let all;
/** Every part with its header fields and its html (header comment removed). */
export function components() {
  return (all ??= readdirSync(DIR).filter((f) => f.endsWith('.html')).sort().map((f) => {
    const src = readFileSync(new URL(f, DIR), 'utf8'), head = /^<!--\n([\s\S]*?)\n-->\n/.exec(src);
    if (!head) throw new Error(`${f} has no header comment.`);
    const c = Object.fromEntries(FIELDS.map((k) => [k, (new RegExp(`^${k}: (.+)$`, 'm').exec(head[1]) || [])[1]]));
    return { ...c, src, html: src.slice(head[0].length) };
  }));
}
export const component = (id) => { const c = components().find((x) => x.id === id); if (!c) throw new Error(`No part called "${id}". Parts: ${components().map((x) => x.id).join(', ')}`); return c; };
export const listText = () => components().map((c) => `${c.id}  ${c.title}\n  use:    ${c.use}\n  not:    ${c.not}\n  motion: ${c.motion}`).join('\n\n');

/** The picture files a part needs, by name, and where they are on this disk. */
export const picturesOf = (c) => [...new Set(c.html.match(/pictures\/[\w-]+\.(?:webp|mp4)/g) || [])].map((p) => ({ name: p.slice(9), path: decodeURIComponent(new URL(p.slice(9), PICTURES).pathname) }));
/** Where the pictures of a part lie, said once, for whoever takes only its markup. */
export const picturesNote = (c) => { const l = PICTURES ? picturesOf(c) : []; return l.length ? `<!-- Its pictures are free to use (credits.json beside them). Copy into ./pictures/, or put your own there:\n${l.map((p) => `     ${p.path}`).join('\n')}\n-->` : ''; };
/** The same markup with its pictures inside it, for a page that has to stand alone. */
export const withPictures = (html) => html.replace(/pictures\/([\w-]+\.(webp|mp4))/g, (all, f, t) => `data:${t === 'mp4' ? 'video/mp4' : 'image/webp'};base64,${readFileSync(new URL(f, PICTURES)).toString('base64')}`);

/** One page holding the chosen parts, dressed in one dealt direction. */
export function componentsPage(ids, brief = {}) {
  const d = direct({ subject: 'A repair shop that fixes bicycles the same day for people who ride to work', mode: 'operate', material: ['data', 'words'], count: 1, ...brief }).directions[0];
  const list = ids?.length ? ids.map(component) : components();
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Parts in ${d.voice.display}</title>
<style>
${tokensFile(d)}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:var(--text-2)/1.5 var(--font-body);padding:var(--space-4) max(var(--space-3),4vw) var(--space-6)}
main{display:grid;gap:var(--space-6);max-width:68rem}main:has(>.whole){margin-inline:auto}
main>section{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--space-3);align-content:start}
.about{margin:0;color:var(--muted);max-width:60ch}
main>.whole{margin-inline:calc(50% - 50vw)}main>.whole>.about{padding-inline:max(var(--space-3),4vw)}
body>h1{font:var(--display-weight) var(--text-4)/1.05 var(--font-display);font-stretch:var(--display-stretch);letter-spacing:var(--display-tracking);margin:0 0 var(--space-5)}
</style></head><body>
<h1>${list.length === 1 ? list[0].title : `${list.length} parts, one set of tokens`}</h1>
<main>
${list.map((c) => `<section id="part-${c.id}"${/^(hero|page)-/.test(c.id) ? ' class="whole"' : ''}><p class="about"><b>${c.title}.</b> For ${c.use}.</p>\n<div>\n${withPictures(c.html)}</div></section>`).join('\n')}
</main></body></html>`;
}
