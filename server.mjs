// The entry file for hosts that start a Node app by its file (Hostinger, cPanel, Plesk): the website at /, the connector at /mcp.
// PORT and HOST are read when the host gives them; ALLOWED_HOSTS=your.address keeps it to that name.
import { start } from './mcp/http.mjs';

start(undefined, process.env.HOST || '0.0.0.0');
