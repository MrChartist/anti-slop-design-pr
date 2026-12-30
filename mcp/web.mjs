// Web-standard handler for the hosted connector. Works anywhere that speaks fetch.
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from './server.mjs';
export const handler = createMcpHandler(() => createServer(), { onerror: (e) => console.error('mcp:', e.message) });
