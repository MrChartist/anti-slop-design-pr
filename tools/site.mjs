// What a search engine, a link preview or another machine sees of the site: the head of each page, one page for every kind of part,
// the map of the site and llms.txt. Written by build-guide.mjs, so all of it changes with the parts.
import { readFileSync } from 'node:fs';
import { bar, foot, windows } from './guide/shell.mjs';

// The address the site stands at: "homepage" in package.json. Change it there, then npm run build.
export const SITE = `${JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).homepage.replace(/\/+$/, '')}/`, REPO = 'https://github.com/MrChartist/anti-slop-design-pr';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replaceAll('</', '<\\/')}</script>`;
const MAKER = { '@type': 'Organization', '@id': `${SITE}#maker`, name: 'Mr. Chartist', url: 'https://mrchartist.com', logo: `${SITE}docs/img/brand/mrchartist.svg`, sameAs: ['https://github.com/MrChartist', 'https://www.youtube.com/mr_chartist', 'https://x.com/Mr_Chartist', 'https://www.linkedin.com/in/rohit-mrchartist/'] };

// up: the way from the page to the folder the site stands in.
export const headOf = ({ path, title, say, up, kind, more = [], picture = 'docs/img/brand/share.jpg', shows = 'The words Made on purpose in a room with two curved rows of interface parts' }) => {
  const b = `${up}docs/img/brand/`, url = SITE + path, site = { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: 'On Purpose', alternateName: 'Anti-slop design pro', inLanguage: 'en', publisher: { '@id': MAKER['@id'] } };
  const graph = kind === 'home' ? [site, MAKER, { '@type': 'SoftwareSourceCode', name: 'On Purpose', description: say, codeRepository: REPO, license: 'https://opensource.org/license/mit', programmingLanguage: ['HTML', 'CSS', 'JavaScript', 'Swift'], runtimePlatform: 'Node.js 20', author: { '@id': MAKER['@id'] }, isAccessibleForFree: true, image: SITE + picture }, { '@type': 'VideoObject', name: 'On Purpose, the launch film', description: 'What the design kit does, its parts, its checks and the blind test against other kits, in two minutes. Music, no speech.', thumbnailUrl: `${SITE}docs/film/poster.webp`, contentUrl: `${SITE}docs/film/on-purpose.mp4`, uploadDate: '2026-12-30T00:00:00Z', duration: 'PT2M5S', publisher: { '@id': MAKER['@id'] } }] : [site, MAKER, ...more];
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(say)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="${b}favicon.svg" type="image/svg+xml"><link rel="icon" href="${b}favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="${b}touch.png">
<link rel="manifest" href="${up}site.webmanifest">
<meta property="og:type" content="website"><meta property="og:site_name" content="On Purpose"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(say)}"><meta property="og:image" content="${SITE}${picture}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(shows)}">
<meta name="twitter:card" content="summary_large_image">
${ld({ '@context': 'https://schema.org', '@graph': graph })}`;
};

// A page for one kind: its best part running, then a picture of each, which runs when pressed. The last row is always full.
const kindPage = (g, { all, part, doc, shows, families }) => {
  const path = `parts/${g.id}.html`, n = g.ids.length, title = [`${g.name}: ${n} free HTML parts to copy | On Purpose`, `${g.name}: ${n} free HTML parts | On Purpose`, `${g.name}: ${n} free parts | On Purpose`].find((t) => t.length <= 62) || `${g.name} | On Purpose`, say = `${g.name}: ${n} working parts in plain HTML and CSS, or as React, Vue, Svelte, Solid and Astro components. Free to copy, light and dark.`, lead = shows(g), rest = g.ids.filter((id) => id !== lead), k = all.indexOf(g), next = [all[(k + all.length - 1) % all.length], all[(k + 1) % all.length]];
  const more = [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'On Purpose', item: SITE }, { '@type': 'ListItem', position: 2, name: g.name, item: SITE + path }] }, { '@type': 'CollectionPage', name: g.name, url: SITE + path, isPartOf: { '@id': `${SITE}#site` }, mainEntity: { '@type': 'ItemList', numberOfItems: n, itemListElement: g.ids.map((id, i) => ({ '@type': 'ListItem', position: i + 1, name: part(id).title, url: `${SITE}${path}#part-${id}` })) } }];
  const use = (c) => esc(`For ${c.use.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())}.`.replace(/\.\.$/, '.'));
  return doc({ up: '../', head: headOf({ path, title, say, up: '../', more }), body: `${bar({ up: '../', here: 'kind' })}
<main id="main" class="kind among">
<section class="k-top"><h1>${g.name}</h1><p>${g.say}</p></section>
<div class="room play" id="lead" role="region" aria-label="${esc(part(lead).title)}, running" data-kind="${g.id}" data-shows="${lead}" data-title="${esc(part(lead).title)}" style="background-image:url(../docs/guide/p/${lead}.avif)"></div>
<div class="p-say"><div><h2>${esc(part(lead).title)}</h2><p>${use(part(lead))}</p></div><div class="p-do"><a class="go" href="#part-${lead}" data-part="${lead}">Open it large</a><button type="button" class="go second" data-take="npx github:MrChartist/anti-slop-design-pr#kit component ${lead}">Copy the command</button></div></div>
<ul class="tiles r4-${rest.length % 4} r3-${rest.length % 3} r2-${rest.length % 2}">${rest.map((id) => { const c = part(id); return `<li><a href="#part-${id}" data-part="${id}"><img src="../docs/guide/p/${id}.avif" width="640" height="427" loading="lazy" decoding="async" alt="${esc(c.scene || c.title)}"><h3>${esc(c.title)}</h3><p>${use(c)}</p></a></li>`; }).join('')}</ul>
<nav class="onward" aria-label="Other kinds">${next.map((o, i) => `<a href="${o.id}.html"><img src="../docs/guide/p/${shows(o)}.avif" width="640" height="427" loading="lazy" decoding="async" alt=""><span><small>${i ? 'Next' : 'Before'}</small><b>${o.name}</b></span></a>`).join('')}</nav>
</main>
${foot({ up: '../', families, here: g.id })}
${windows()}` });
};

export const sitePages = ({ shelves, families, part, doc, shows, chapters }) => {
  const count = shelves.reduce((a, g) => a + g.ids.length, 0), out = Object.fromEntries(shelves.map((g) => [`parts/${g.id}.html`, kindPage(g, { all: families.flatMap((f) => f[1]), part, doc, shows, families })]));
  // Old links keep working, with the place in the page they point at.
  out['docs/guide.html'] = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>On Purpose</title><link rel="canonical" href="${SITE}"><script>location.replace('../index.html' + location.hash)</script><meta http-equiv="refresh" content="1;url=../index.html"></head><body><p><a href="../index.html">The guide has moved to the first page</a></p></body></html>\n`;
  // Served for any address that does not exist, so its links are whole.
  out['404.html'] = doc({ up: SITE, head: `<meta name="robots" content="noindex"><title>Nothing here | On Purpose</title><link rel="icon" href="${SITE}docs/img/brand/favicon.svg" type="image/svg+xml">`, body: `${bar({ up: SITE, here: '404' })}
<main id="main" class="lost"><img src="${SITE}skills/anti-slop-design-pro/assets/pictures/island-1.webp" width="1600" height="1066" alt="A small island, alone in the sea"><div><h1>Nothing was put here</h1><p>Not on purpose, anyway. All ${count} parts are on the first page.</p><a class="go" href="${SITE}">See them all</a></div></main>
${windows()}` });
  /* It is shown at any address that does not exist, however deep, so it finds the folder the site stands in: the one in "homepage", the first one on GitHub Pages, or the top of any other domain. */
  const folder = new URL(SITE).pathname, home = `<base href="${folder}"><script>{ const at = location.pathname, own = '${folder}', b = document.querySelector('base'); b.href = (own !== '/' && at.startsWith(own)) || /\\.github\\.io$/.test(location.hostname) ? '/' + at.split('/')[1] + '/' : '/'; addEventListener('DOMContentLoaded', () => { for (const a of document.querySelectorAll('a[href^="#"]')) a.href = at + a.getAttribute('href'); }); }</script>`;
  out['404.html'] = out['404.html'].replaceAll(`href="${SITE}"`, 'href="./"').replaceAll(SITE, '').replace('<meta charset="utf-8">', (m) => `${m}\n${home}`);
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'learn.html', ...shelves.map((g) => `parts/${g.id}.html`)].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  out['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`;
  out['site.webmanifest'] = `${JSON.stringify({ name: 'On Purpose', short_name: 'On Purpose', description: 'Interface parts and a design guide', start_url: './index.html', scope: './', display: 'standalone', background_color: '#f2f6f9', theme_color: '#f2f6f9', icons: [{ src: 'docs/img/brand/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'docs/img/brand/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'docs/img/brand/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] })}\n`;
  out['llms.txt'] = `# On Purpose

> A free design kit for AI coding agents, and a library of ${count} working interface parts. It asks who the page is for, studies the sites of that trade, deals directions, gives tested parts, then opens the finished page and measures it. MIT.

Get the command: \`npm install -g https://github.com/MrChartist/anti-slop-design-pr/archive/kit.tar.gz\` (Node.js 22 or newer)
Use it in a project: \`on-purpose init\`
As an MCP server: \`npx -y github:MrChartist/anti-slop-design-pr#kit mcp\`
As a connector, nothing to install, no account: https://onpurpose.mrchartist.com/mcp
One part, dressed in your tokens: \`npx github:MrChartist/anti-slop-design-pr#kit component <id>\`, or \`--as react|vue|svelte|solid|astro|element\`

## The kit

- [The method, for an agent](https://raw.githubusercontent.com/MrChartist/anti-slop-design-pr/main/skills/anti-slop-design-pro/SKILL.md): how a page is made, step by step
- [Every command and tool](https://raw.githubusercontent.com/MrChartist/anti-slop-design-pr/main/docs/COMMANDS.md)
- [How it compares](${REPO}/blob/main/docs/COMPARE.md): blind rounds against other kits, the lost ones included
- [Hosting the connector](${REPO}/blob/main/docs/CONNECTOR.md)

- [What is worth knowing](${SITE}learn.html): ${chapters.map((c) => c[1].toLowerCase().replace('ux', 'UX')).join(', ')}

## Parts by kind

${families.map(([n, l]) => `${l.map((g) => `- [${g.name}](${SITE}parts/${g.id}.html): ${g.ids.length} parts. ${g.say}`).join('\n')}`).join('\n')}
`;
  return out;
};
