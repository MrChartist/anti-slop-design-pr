#!/usr/bin/env node
// Connector over Streamable HTTP at /mcp, and the website at /. Stateless, reads no files a caller names, stores nothing.
//   PORT, HOST            where to listen (default 127.0.0.1:8787)
//   ALLOWED_HOSTS         comma-separated names to answer to when HOST is not local
//   ANTISLOP_TOKEN        if set, callers must send it as a bearer token
import { createServer as createHttp } from 'node:http';
import { timingSafeEqual, createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { handler } from './web.mjs';
import { site } from './site.mjs';

const MOST = 1_000_000; // bytes in one message
const LOCAL = ['127.0.0.1', 'localhost', '[::1]'];
const hostOf = (o) => { try { return new URL(o).hostname; } catch { return ''; } }; // a sandboxed page sends the word null
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export function start(port = Number(process.env.PORT) || 8787, host = process.env.HOST || '127.0.0.1') {
  const allowed = (process.env.ALLOWED_HOSTS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const token = process.env.ANTISLOP_TOKEN; const mcp = toNodeHandler(handler, { maxRequestBodySize: MOST });
  const isLocal = LOCAL.includes(host) || host === '::1';
  const http = createHttp(async (req, res) => {
    const send = (code, body, h = {}) => { res.writeHead(code, { 'content-type': 'application/json', ...h }); res.end(JSON.stringify(body)); };
    const name = (req.headers.host || '').replace(/:\d+$/, '').toLowerCase(); const names = isLocal ? [...LOCAL, ...allowed] : allowed;
    const asked = (req.url || '/').split('?')[0], path = asked === '/mcp/' ? '/mcp' : asked;
    if (path === '/health') return send(200, { ok: true });
    // Without this a web page could rebind its own name to this machine and talk to the server.
    if (names.length && !names.includes(name)) return send(403, { error: 'This server does not answer to that host name. Set ALLOWED_HOSTS.' });
    if (path !== '/mcp') return site(req, res, path) || send(404, { error: 'The MCP endpoint is /mcp' });
    // Somebody opened the connector's address in a browser: show them where to paste it.
    if (req.method === 'GET' && /text\/html/.test(req.headers.accept || '')) { res.writeHead(302, { location: '/#connector', 'cache-control': 'no-store' }); return res.end(); }
    if (isLocal && req.headers.origin &&!LOCAL.includes(hostOf(req.headers.origin))) return send(403, { error: 'Cross-site requests are refused.' });
    // At a public address apps that run in a browser may call too: it is all public, and no cookie is ever read.
    if (!isLocal) {
      res.setHeader('access-control-allow-origin', '*'); res.setHeader('access-control-expose-headers', 'mcp-session-id, mcp-protocol-version, www-authenticate');
      if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-methods': 'POST, GET, DELETE, OPTIONS', 'access-control-allow-headers': req.headers['access-control-request-headers'] || 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id', 'access-control-max-age': '86400' }); return res.end(); }
    }
    if (token && !same(req.headers.authorization || '', `Bearer ${token}`)) return send(401, { error: 'Bearer token required.' }, { 'www-authenticate': 'Bearer' });
    // Too long: read it away first (up to a limit), then answer. An answer sent while the other side still talks is lost on Windows.
    const size = Number(req.headers['content-length']) || 0;
    if (size > MOST) { if (size > 20 * MOST) return req.destroy(); req.resume(); return req.on('end', () => send(413, { error: 'That message is too long: one megabyte at most.' })); }
    try { await mcp(req, res); } catch (e) { console.error(e); if (!res.headersSent) send(500, { error: 'Something failed on the server.' }); }
  });
  http.listen(port, host, () => { const at = `http://${host}:${http.address().port}`; console.error(`On Purpose is running. Open ${at}/ in your browser. The connector is at ${at}/mcp. Ctrl+C stops it.`); });
  return http;
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) start();
