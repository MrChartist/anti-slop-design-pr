// Vercel function. The same stateless handler as mcp/http.mjs.
import { handler } from '../mcp/web.mjs';
const serve = (request) => handler.fetch(request);
export const GET = serve; export const POST = serve; export const DELETE = serve;
