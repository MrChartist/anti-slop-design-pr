// The website from the same address as the connector: / is the guide, /mcp the server. Only the site's own files, never the rest of the folder.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = new URL('../', import.meta.url), TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.avif': 'image/avif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const OURS = /^(?:(?:index|learn|404)\.html|robots\.txt|sitemap\.xml|llms\.txt|site\.webmanifest|parts\/[a-z-]+\.html|docs\/guide\.html|docs\/guide\/(?:(?:p|lead|show)\/)?[\w-]+\.(?:js|css|avif)|docs\/img\/(?:[\w-]+\/)?[\w-]+\.(?:webp|png|svg|jpg)|skills\/anti-slop-design-pro\/assets\/pictures\/[\w-]+\.(?:webp|mp4))$/;
const packed = new Map();

// True when it answered.
export function site(req, res, path) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  const name = path === '/' ? 'index.html' : path.slice(1); if (!OURS.test(name)) return false; const file = fileURLToPath(new URL(name, ROOT)); if (!existsSync(file)) return false;
  const type = TYPES[extname(name)], text = /html|css|javascript|svg|xml|plain|json/.test(type), info = statSync(file), tag = `"${info.size.toString(36)}-${Math.round(info.mtimeMs).toString(36)}"`;
  const head = { 'content-type': type, etag: tag, 'cache-control': /html/.test(type) ? 'no-cache' : 'public, max-age=86400', 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); res.end(); return true; }
  if (text && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { const key = name + tag; if (!packed.has(key)) packed.set(key, gzipSync(readFileSync(file))); const b = packed.get(key); res.writeHead(200, { ...head, 'content-encoding': 'gzip', vary: 'accept-encoding', 'content-length': b.length }); res.end(req.method === 'HEAD' ? undefined : b); return true; }
  // A film asks for its pieces.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''), from = range ? +range[1] : 0, to = range && range[2] ? Math.min(+range[2], info.size - 1) : info.size - 1; if (from > to) { res.writeHead(416, { 'content-range': `bytes */${info.size}` }); res.end(); return true; }
  res.writeHead(range ? 206 : 200, { ...head, 'accept-ranges': 'bytes', 'content-length': to - from + 1, ...(range && { 'content-range': `bytes ${from}-${to}/${info.size}` }) }); if (req.method === 'HEAD') res.end(); else createReadStream(file, { start: from, end: to }).pipe(res); return true;
}
