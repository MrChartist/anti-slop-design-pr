// Real pictures you are allowed to use. Six open collections, no keys, public domain or CC0 only by default,
// and the credit is written down at the moment the picture is taken, because nobody goes back for it later.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const UA = { 'user-agent': 'on-purpose-design-kit/1.0' };
const nap = (ms) => new Promise((r) => { setTimeout(r, ms); });
// These are free services shared by everyone. When one says "too many questions", wait as long as it asks, once, then say so.
const get = async (url, again = true) => { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) }); if (r.status === 429 && again) { await nap(Math.min(40, Number(r.headers.get('retry-after')) || 15) * 1000); return get(url, false); } if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`); const d = await r.json(); if (d?.error) throw new Error(`${new URL(url).host}: ${d.error.info || d.error.code || 'could not search'}`); return d; };
const q = encodeURIComponent;

// Wikimedia only makes pictures in certain widths, and asks people to use those.
const wiki = (url, w, has) => { const m = /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(.\/..)\/(.+)$/.exec((url || '').split('?')[0]); return !m ? null : w >= has ? m[0] : `${m[1]}/thumb/${m[2]}/${m[3]}/${w}px-${m[3]}`; };

export const SOURCES = {
  photos: { say: 'photographs people gave away (StockSnap, Flickr, Wikimedia and others, through Openverse)', async find(words, n, o) {
    const r = await get(`https://api.openverse.org/v1/images/?q=${q(words)}&license=${o.credit ? 'cc0,pdm,by' : 'cc0,pdm'}&page_size=${Math.min(20, n)}&page=${o.page || 1}${o.wide ? '&aspect_ratio=wide' : ''}${o.from ? `&source=${q(o.from)}` : ''}&size=large&mature=false`);
    return r.results.map((x) => ({ id: `photos:${x.id}`, title: x.title || 'Untitled', by: x.creator || 'unknown', licence: x.license === 'by' ? `CC BY ${x.license_version}` : x.license === 'cc0' ? 'CC0' : 'Public domain', page: x.foreign_landing_url, small: wiki(x.url, 330, x.width) || x.thumbnail, large: wiki(x.url, 1920, x.width) || x.url, w: x.width, h: x.height, from: x.source })); } },
  commons: { say: 'photographs on Wikimedia Commons marked CC0', async find(words, n, o) {
    const r = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=${Math.min(40, n * 2)}&gsroffset=${((o.page || 1) - 1) * n * 2}&gsrsearch=${q(`${words} haswbstatement:P275=Q6938433 filetype:bitmap filew:>1800`)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=330`);
    const plain = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
    return Object.values(r.query?.pages || {}).sort((a, b) => a.index - b.index).map((x) => [x, x.imageinfo?.[0]]).filter(([, i]) => i && /CC0|public domain/i.test(i.extmetadata?.LicenseShortName?.value) && (!o.wide || i.width > i.height)).slice(0, n)
      .map(([x, i]) => ({ id: `commons:${x.pageid}`, title: x.title.replace(/^File:|\.\w+$/g, ''), by: plain(i.extmetadata.Artist?.value).slice(0, 80) || 'unknown', licence: 'CC0', page: `https://commons.wikimedia.org/w/index.php?curid=${x.pageid}`, small: i.thumburl, large: wiki(i.url, 1920, i.width) || i.url, w: i.width, h: i.height, from: 'Wikimedia Commons' }));
  } },
  met: { say: 'The Met, New York: sculpture, armour, costume, prints', async find(words, n) {
    const r = await get(`https://collectionapi.metmuseum.org/public/collection/v1.1/search?hasImages=true&isPublicDomain=true&limit=${n * 2}&q=${q(words)}`), all = await Promise.all((r.objectIDs || []).slice(0, n * 2).map((id) => get(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`).catch(() => null)));
    return all.filter((x) => x?.isPublicDomain && x.primaryImage).slice(0, n).map((x) => ({ id: `met:${x.objectID}`, title: `${x.title}, ${x.objectDate}`, by: x.artistDisplayName || x.culture || 'unknown maker', licence: 'CC0', page: x.objectURL, small: x.primaryImageSmall, large: x.primaryImage, from: 'The Metropolitan Museum of Art' })); } },
  chicago: { say: 'Art Institute of Chicago: paintings, prints, textiles', async find(words, n) {
    const r = await get(`https://api.artic.edu/api/v1/artworks/search?q=${q(words)}&query[term][is_public_domain]=true&limit=${n}&fields=id,title,artist_title,date_display,image_id,thumbnail`);
    return r.data.filter((x) => x.image_id).map((x) => ({ id: `chicago:${x.id}`, title: `${x.title}, ${x.date_display}`, by: x.artist_title || 'unknown maker', licence: 'CC0', page: `https://www.artic.edu/artworks/${x.id}`, small: `https://www.artic.edu/iiif/2/${x.image_id}/full/400,/0/default.jpg`, large: `https://www.artic.edu/iiif/2/${x.image_id}/full/1686,/0/default.jpg`, w: x.thumbnail?.width, h: x.thumbnail?.height, from: 'Art Institute of Chicago' })); } },
  cleveland: { say: 'Cleveland Museum of Art: large, sharp files of everything', async find(words, n) {
    const r = await get(`https://openaccess-api.clevelandart.org/api/artworks/?q=${q(words)}&cc0=1&has_image=1&limit=${n}`);
    return r.data.map((x) => ({ id: `cleveland:${x.id}`, title: `${x.title}, ${x.creation_date}`, by: x.creators?.[0]?.description || x.culture?.[0] || 'unknown maker', licence: 'CC0', page: x.url, small: x.images?.web?.url, large: x.images?.print?.url || x.images?.web?.url, w: +x.images?.print?.width, h: +x.images?.print?.height, from: 'The Cleveland Museum of Art' })); } },
  nasa: { say: 'NASA: planets, the Earth from above, people in suits', async find(words, n) {
    const r = await get(`https://images-api.nasa.gov/search?media_type=image&page_size=${n}&q=${q(words)}`);
    return r.collection.items.slice(0, n).map((x) => { const d = x.data[0], s = x.links?.find((l) => l.rel === 'preview')?.href; return { id: `nasa:${d.nasa_id}`, title: d.title, by: d.photographer || d.secondary_creator || d.center || 'NASA', licence: 'Public domain (NASA; not for implying they endorse you)', page: `https://images.nasa.gov/details/${q(d.nasa_id)}`, small: s, large: s?.replace(/~(thumb|small|medium)/, '~large'), full: s?.replace(/~(thumb|small|medium)/, '~orig'), from: 'NASA' }; }).filter((x) => x.small); } },
};

export async function findPictures(words, { from = 'photos', n = 12, ...o } = {}) {
  const names = from === 'all' ? Object.keys(SOURCES) : from.split(','), bad = names.find((x) => !SOURCES[x]); if (bad) throw new Error(`No source called ${bad}. There are: ${Object.keys(SOURCES).join(', ')}, or all.`);
  const got = await Promise.allSettled(names.map((s) => SOURCES[s].find(words, n, { ...o, from: o.site })));
  // The photograph search allows few questions a minute. Ask the other one rather than come back with nothing.
  if (from === 'photos' && !got[0].value?.length) { try { const more = await SOURCES.commons.find(words, n, o); if (more.length) return { found: more, failed: [] }; } catch (e) { return { found: [], failed: [got[0].reason && `photos: ${got[0].reason.message}`, `commons: ${e.message}`].filter(Boolean) }; } }
  return { found: got.flatMap((g) => g.value || []), failed: got.map((g, i) => g.reason && `${names[i]}: ${g.reason.message}`).filter(Boolean) };
}

const HOME = '.antislop/pictures', slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'picture';
const list = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : []);
const bytes = async (url, max = 40e6) => { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`); const type = r.headers.get('content-type') || ''; if (!/^image\/(jpeg|png|webp|tiff)/.test(type)) throw new Error(`That was ${type || 'not a picture'}, not a picture.`); const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw new Error(`That picture is ${Math.round(b.length / 1e6)} MB.`); return { b, ext: /png/.test(type) ? 'png' : /webp/.test(type) ? 'webp' : /tiff/.test(type) ? 'tif' : 'jpg' }; };

/** Search, keep the small copies and one page of them side by side, so whoever chooses is choosing with their eyes. */
export async function searchPictures(words, o = {}) {
  const r = await findPictures(words, o), name = slug(`${words}-${o.from || 'photos'}`), dir = join(HOME, name); mkdirSync(dir, { recursive: true });
  const queue = r.found.map((x, i) => [x, i]); await Promise.all([1, 2, 3].map(async () => { while (queue.length) { const [x, i] = queue.shift(); try { const { b, ext } = await bytes(x.small); x.file = `${i + 1}.${ext}`; writeFileSync(join(dir, x.file), b); } catch { /* shown without a picture */ } } }));
  const found = r.found.filter((x) => x.file), esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`); writeFileSync(join(dir, 'found.json'), JSON.stringify(found, null, 1));
  writeFileSync(join(dir, 'sheet.html'), `<!doctype html><meta charset="utf-8"><title>${esc(words)}</title><style>body{margin:12px;background:#777;font:600 13px/1.3 system-ui;color:#fff}main{display:flex;flex-wrap:wrap;gap:8px}figure{margin:0}img{display:block;height:210px;max-width:420px;object-fit:cover}</style><main>${found.map((x, i) => `<figure><img src="${x.file}" alt=""><figcaption>${i + 1}. ${esc(x.title.slice(0, 44))}</figcaption></figure>`).join('')}</main>`);
  return { dir, found, failed: r.failed };
}
/** Fetch the large one, put it with the page's own files, and write the credit next to it. */
export async function takePicture(which, { as, to = 'pictures', in: folder } = {}) {
  const sets = folder ? [folder] : existsSync(HOME) ? (await import('node:fs')).readdirSync(HOME).map((d) => join(HOME, d)) : [], all = sets.flatMap((d) => list(join(d, 'found.json'))), x = all.find((p) => p.id === which) || (folder && all[+which - 1]); if (!x) throw new Error(`Nothing called ${which} in the last searches. Search first: antislop pictures "mountain lake"`);
  let got, why; for (const u of [x.large, x.full].filter(Boolean)) try { got = await bytes(u); break; } catch (e) { why = e.message; } if (!got) throw new Error(`Could not fetch it (${why}). Its page: ${x.page}`);
  const name = `${slug(as || x.title)}.${got.ext}`; mkdirSync(to, { recursive: true }); writeFileSync(join(to, name), got.b); const f = join(to, 'credits.json'), credits = list(f).filter((c) => c.file !== name); credits.push({ file: name, title: x.title, by: x.by, licence: x.licence, page: x.page, from: x.from }); writeFileSync(f, `${JSON.stringify(credits, null, 2)}\n`); return { ...x, file: join(to, name), size: got.b.length };
}
/** Cut the subject out. The model that does it well is a separate program, so this runs it when it is there and says how to get it when not. */
export async function cutPicture(file, { to } = {}) {
  if (!existsSync(file)) throw new Error(`No file at ${file}`); const { spawnSync } = await import('node:child_process'), out = to || file.replace(/\.\w+$/, '-cut.png'), args = ['i', '-m', 'birefnet-general-lite', file, out]; if (file.startsWith('-') || out.startsWith('-')) throw new Error('A file name cannot start with a dash.');
  for (const [cmd, pre] of [['rembg', []], ['uvx', ['--from', 'rembg[cpu,cli]', 'rembg']]]) { const r = spawnSync(cmd, [...pre, ...args], { encoding: 'utf8', timeout: 900000 }); if (r.error?.code === 'ENOENT') continue; if (r.status) throw new Error((r.stderr || '').trim().split('\n').pop() || `${cmd} stopped with ${r.status}`); return out; }
  throw new Error('Cutting needs rembg (MIT), which is not here. Install it with: pip install "rembg[cpu,cli]"   The first cut also fetches its model, about 220 MB. A plain sky or a plain wall can be keyed out with an SVG mask instead.');
}
export const picturesText = (r, words) => [r.found.length ? `${r.found.length} for “${words}”, all free to use. Look at them before choosing: ${join(r.dir, 'sheet.html')}` : `Nothing for “${words}”. Fewer, plainer words work better; or another collection: --from ${Object.keys(SOURCES).join(' | ')}`, '', ...r.found.map((x, i) => `${String(i + 1).padStart(3)}. ${x.title.slice(0, 70)}  ${x.w ? `${x.w}×${x.h}  ` : ''}${x.licence.split(' (')[0]}, ${x.from}\n     antislop pictures take ${x.id} --as <name>`), ...(r.failed.length ? ['', ...r.failed.map((f) => `Not answered: ${f}${/429/.test(f) ? ' (too many questions in a minute; wait and ask again)' : ''}`)] : [])].join('\n');
