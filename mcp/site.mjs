// The website from the same address as the connector: / is the guide, /mcp the server. Only the site's own files, never the rest of the folder.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const ROOT = new URL('../', import.meta.url), TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.avif': 'image/avif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const OURS = /^(?:(?:index|learn|404)\.html|robots\.txt|sitemap\.xml|llms\.txt|site\.webmanifest|parts\/[a-z-]+\.html|docs\/guide\.html|docs\/guide\/(?:[a-z]+\/)?[\w-]+\.(?:js|css|avif)|docs\/film\/[\w-]+\.(?:mp4|webp)|docs\/img\/(?:[\w-]+\/)?[\w-]+\.(?:webp|png|svg|jpg)|skills\/anti-slop-design-pro\/assets\/pictures\/[\w-]+\.(?:webp|mp4))$/;
const packed = new Map(), ways = { br: (b) => brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } }), gzip: gzipSync };
const there = (name) => OURS.test(name) && existsSync(new URL(name, ROOT));
// The mark tells the page that a connector runs beside it, so it can offer the address.
const read = (file, html) => (html ? Buffer.from(readFileSync(file, 'utf8').replace('<html ', '<html data-served ')) : readFileSync(file));

// True when it answered.
export function site(req, res, path) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  let name = path === '/' ? 'index.html' : path.slice(1), code = 200;
  if (!there(name)) {
    // An address typed by hand: /learn, /parts, /parts/clocks/.
    const bare = name.replace(/\/+$/, ''), to = bare === 'parts' || bare === 'index' ? '/' : there(`${bare}.html`) ? `/${bare}.html` : '';
    if (to) { res.writeHead(301, { location: to, 'cache-control': 'public, max-age=3600' }); res.end(); return true; }
    // People get the page that helps them on, programs a short answer.
    if (name.startsWith('.well-known/') || !/text\/html/.test(req.headers.accept || '')) return false;
    name = '404.html'; code = 404;
  }
  const file = fileURLToPath(new URL(name, ROOT)), type = TYPES[extname(name)], info = statSync(file), tag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`;
  // Pages, styles and scripts are asked about on each visit, so a new page never meets an old style. Pictures stay for a week.
  const keep = /html|css|javascript/.test(type) ? 'no-cache' : /image|video/.test(type) ? 'public, max-age=604800' : 'public, max-age=3600';
  const head = { 'content-type': type, etag: tag, 'cache-control': keep, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
  const text = /html|css|javascript|svg|xml|plain|json/.test(type); if (text) head.vary = 'accept-encoding';
  if (code === 200 && req.headers['if-none-match'] === tag) { res.writeHead(304, head); res.end(); return true; }
  if (text) {
    const takes = req.headers['accept-encoding'] || '', way = /\bbr\b/.test(takes) ? 'br' : /\bgzip\b/.test(takes) ? 'gzip' : '', key = `${name} ${way}`;
    let had = packed.get(key); if (had?.tag !== tag) { const raw = read(file, /html/.test(type)); had = { tag, body: way ? ways[way](raw) : raw }; packed.set(key, had); }
    res.writeHead(code, { ...head, ...(way && { 'content-encoding': way }), 'content-length': had.body.length }); res.end(req.method === 'HEAD' ? undefined : had.body); return true;
  }
  // A film asks for its pieces.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''), from = range ? +range[1] : 0, to = range && range[2] ? Math.min(+range[2], info.size - 1) : info.size - 1; if (from > to) { res.writeHead(416, { 'content-range': `bytes */${info.size}` }); res.end(); return true; }
  res.writeHead(range ? 206 : 200, { ...head, 'accept-ranges': 'bytes', 'content-length': to - from + 1, ...(range && { 'content-range': `bytes ${from}-${to}/${info.size}` }) }); if (req.method === 'HEAD') res.end(); else createReadStream(file, { start: from, end: to }).pipe(res); return true;
}
