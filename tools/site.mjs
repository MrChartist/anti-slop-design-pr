// What a search engine, a link preview or another machine sees of the site: the head of each page, one page for every kind of part,
// the map of the site and llms.txt. Written by build-guide.mjs, so all of it changes with the parts.
import { mark } from './brand.mjs';
import { direct, tokensCss } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';

export const SITE = 'https://mrchartist.github.io/anti-slop-design-pr/', REPO = 'https://github.com/MrChartist/anti-slop-design-pr';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replaceAll('</', '<\\/')}</script>`;
const MAKER = { '@type': 'Organization', '@id': `${SITE}#maker`, name: 'Mr. Chartist', url: 'https://mrchartist.com', logo: `${SITE}docs/img/brand/mrchartist.svg` };

// up: the way from the page to the folder the site stands in.
export const headOf = ({ path, title, say, up, kind, more = [], picture = 'docs/img/brand/share.jpg', shows = 'A wall of small pictures, one for each part, sorted by colour, with a lens over it' }) => {
  const b = `${up}docs/img/brand/`, url = SITE + path, site = { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: 'On Purpose', alternateName: 'Anti-slop design pro', inLanguage: 'en', publisher: { '@id': MAKER['@id'] } };
  const graph = kind === 'home' ? [site, MAKER, { '@type': 'SoftwareSourceCode', name: 'On Purpose', description: say, codeRepository: REPO, license: 'https://opensource.org/license/mit', programmingLanguage: ['HTML', 'CSS', 'JavaScript', 'Swift'], runtimePlatform: 'Node.js 20', author: { '@id': MAKER['@id'] }, isAccessibleForFree: true, image: SITE + picture }] : [site, MAKER, ...more];
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(say)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="${b}favicon.svg" type="image/svg+xml"><link rel="icon" href="${b}favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="${b}touch.png">
<link rel="manifest" href="${up}site.webmanifest">
<meta property="og:type" content="website"><meta property="og:site_name" content="On Purpose"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(say)}"><meta property="og:image" content="${SITE}${picture}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(shows)}">
<meta name="twitter:card" content="summary_large_image">
${ld({ '@context': 'https://schema.org', '@graph': graph })}`;
};

const look = direct({ subject: 'A guide to interface design', mode: 'persuade', material: ['words', 'data'], count: 1, pins: { voice: 'quiet', ground: 'daylight', hue: 235, accent: 255, colours: 'pair', shape: 'smooth', make: 'moulded' } }).directions[0];
const CSS = `${tokensCss(look)}*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--ground);color:var(--ink);font:1.0625rem/1.5 var(--font-body);--side:clamp(18px,4vw,64px)}a{color:inherit}:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:12px}h1,h2,p,ul{margin:0;padding:0}ul{list-style:none}img{display:block;width:100%;height:auto}
.b{position:sticky;top:10px;z-index:2;display:flex;align-items:center;gap:4px;width:max-content;max-width:calc(100% - 20px);margin:10px auto 0;padding:5px;border-radius:99px;background:var(--frost);-webkit-backdrop-filter:var(--frost-blur);backdrop-filter:var(--frost-blur);box-shadow:var(--frost-edge);font-weight:570;font-size:.9375rem}.b a{display:flex;align-items:center;gap:.5rem;padding:0 1rem;min-height:42px;border-radius:99px;text-decoration:none;white-space:nowrap}.b svg{width:22px;height:22px}.b a:last-child{background:var(--ink);color:var(--ground)}
main{padding:clamp(48px,8vw,112px) var(--side) 0}h1{font-family:var(--font-display);font-weight:var(--display-weight);letter-spacing:var(--display-tracking);line-height:1;font-size:clamp(2.75rem,7vw,6.500rem);text-wrap:balance}.l{font-size:clamp(1.125rem,1.6vw,1.4375rem);line-height:1.42;color:var(--muted);max-width:48ch;margin-top:1.1rem;text-wrap:pretty}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:clamp(28px,3vw,48px) clamp(16px,1.8vw,28px);margin-top:clamp(36px,5vw,72px)}.g li:first-child{grid-column:1/-1}.g a{text-decoration:none;display:grid;gap:.25rem}.g img{border-radius:20px;margin-bottom:.8rem;box-shadow:0 0 0 .5px color-mix(in oklab,var(--ink) 13%,transparent),0 18px 34px -22px color-mix(in oklab,var(--ink) 55%,transparent);transition:scale .3s}.g a:active img{scale:.985}.g h2{font-size:1.125rem;line-height:1.3;font-weight:620}.g p{color:var(--muted);line-height:1.45;max-width:52ch;text-wrap:pretty}
@media(min-width:60rem){.g li:first-child a{grid-template-columns:minmax(0,2fr) minmax(0,1fr);grid-template-rows:auto 1fr;gap:.35rem 2rem}.g li:first-child img{grid-row:1/3;border-radius:28px;margin:0}.g li:first-child h2{align-self:end;font-size:1.75rem;line-height:1.15;letter-spacing:-.015em}}
footer{margin-top:clamp(72px,9vw,140px);padding:clamp(36px,5vw,72px) var(--side) 48px;background:var(--ink);color:var(--ground);display:grid;gap:2rem}footer ul{display:flex;flex-wrap:wrap;gap:.35rem 1.4rem;max-width:80rem}footer li a{display:inline-block;padding:.3rem 0;text-underline-offset:.25em}footer [aria-current]{font-weight:700;text-decoration:none}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;
const logo = `<svg viewBox="0 0 100 100" aria-hidden="true">${mark({ small: true, chosen: 'var(--accent)' })}</svg>`;

const kindPage = (g, all, part) => {
  const path = `parts/${g.id}.html`, n = g.ids.length, title = [`${g.name}: ${n} free HTML parts to copy | On Purpose`, `${g.name}: ${n} free HTML parts | On Purpose`, `${g.name}: ${n} free parts | On Purpose`].find((t) => t.length <= 62) || `${g.name} | On Purpose`, say = `${g.name}: ${n} working parts in plain HTML and CSS, or as React, Vue, Svelte, Solid and Astro components. Free to copy, light and dark.`, pic = (id, i) => `docs/guide/${i ? 'p' : 'lead'}/${id}.avif`;
  const more = [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'On Purpose', item: SITE }, { '@type': 'ListItem', position: 2, name: g.name, item: SITE + path }] }, { '@type': 'CollectionPage', name: g.name, url: SITE + path, isPartOf: { '@id': `${SITE}#site` }, mainEntity: { '@type': 'ItemList', numberOfItems: n, itemListElement: g.ids.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: part(id).title, url: `${SITE}#part-${id}` })) } }];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${headOf({ path, title, say, up: '../', more })}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${esc(look.voice.css)}">
<style>${CSS}</style></head><body>
<nav class="b" aria-label="On Purpose"><a href="../index.html">${logo}On Purpose</a><a href="../index.html#${g.id}">Open them live</a></nav>
<main><h1>${g.name}</h1><p class="l">${g.say}</p>
<ul class="g">${g.ids.map((id, i) => { const c = part(id); return `<li id="${id}"><a href="../index.html#part-${id}"><img src="../${pic(id, i)}" width="${i ? 640 : 1280}" height="${i ? 427 : 853}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async" alt="${esc(c.scene || c.title)}"><h2>${esc(c.title)}</h2><p>${esc(`For ${c.use.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())}.`.replace(/\.\.$/, '.'))}</p></a></li>`; }).join('')}</ul></main>
<footer><nav aria-label="Every kind of part"><ul>${all.map((o) => `<li><a href="${o.id}.html"${o === g ? ' aria-current="page"' : ''}>${o.name}</a></li>`).join('')}</ul></nav><p>Free, MIT. <a href="${REPO}">GitHub</a>. Made by <a href="https://mrchartist.com">Mr. Chartist</a>.</p></footer>
</body></html>
`;
};

export const sitePages = ({ shelves, families, part }) => {
  const count = shelves.reduce((a, g) => a + g.ids.length, 0), out = Object.fromEntries(shelves.map((g) => [`parts/${g.id}.html`, kindPage(g, shelves, part)]));
  // Old links keep working, with the place in the page they point at.
  out['docs/guide.html'] = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>On Purpose</title><link rel="canonical" href="${SITE}"><script>location.replace('../index.html' + location.hash)</script><meta http-equiv="refresh" content="1;url=../index.html"></head><body><p><a href="../index.html">The guide has moved to the first page</a></p></body></html>\n`;
  out['404.html'] = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Nothing here | On Purpose</title><link rel="icon" href="${SITE}docs/img/brand/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${esc(look.voice.css)}"><style>${CSS}main{min-height:80vh;display:grid;align-content:center;justify-items:start}main a{margin-top:2rem;display:inline-block;padding:.9rem 1.5rem;border-radius:99px;background:var(--ink);color:var(--ground);text-decoration:none;font-weight:600}</style></head><body><main><h1>Nothing was put here</h1><p class="l">Not on purpose, anyway. All ${count} parts are on the first page.</p><a href="${SITE}">See them all</a></main></body></html>\n`;
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...shelves.map((g) => `parts/${g.id}.html`)].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  out['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;
  out['site.webmanifest'] = `${JSON.stringify({ name: 'On Purpose', short_name: 'On Purpose', description: 'Interface parts and a design guide', start_url: './index.html', scope: './', display: 'standalone', background_color: '#f2f6f9', theme_color: '#f2f6f9', icons: [{ src: 'docs/img/brand/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'docs/img/brand/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'docs/img/brand/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] })}\n`;
  out['llms.txt'] = `# On Purpose

> A free design kit for AI coding agents, and a library of ${count} working interface parts. It asks who the page is for, studies the sites of that trade, deals directions, gives tested parts, then opens the finished page and measures it. MIT.

Use it in a project: \`npx github:MrChartist/anti-slop-design-pr init\`
As an MCP server: \`npx -y github:MrChartist/anti-slop-design-pr mcp\`
One part, dressed in your tokens: \`npx github:MrChartist/anti-slop-design-pr component <id>\`, or \`--as react|vue|svelte|solid|astro|element\`

## The kit

- [The method, for an agent](https://raw.githubusercontent.com/MrChartist/anti-slop-design-pr/main/skills/anti-slop-design-pro/SKILL.md): how a page is made, step by step
- [README](${REPO}#readme): every command and tool
- [How it compares](${REPO}/blob/main/docs/COMPARE.md): blind rounds against other kits, the lost ones included
- [Hosting the connector](${REPO}/blob/main/docs/CONNECTOR.md)

## Parts by kind

${families.map(([n, l]) => `${l.map((g) => `- [${g.name}](${SITE}parts/${g.id}.html): ${g.ids.length} parts. ${g.say}`).join('\n')}`).join('\n')}
`;
  return out;
};
