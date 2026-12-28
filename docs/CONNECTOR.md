# Hosting the connector

A connector is the MCP server at a public https address. The hosted form offers `antislop_ask`, `antislop_sites`, `antislop_use`, `antislop_direct`, `antislop_board`, `antislop_hero`, `antislop_buttons`, `antislop_house`, `antislop_component`, `antislop_lint`, `antislop_rules` and `antislop_guide`. It cannot open pages or read files: those tools exist only in the local server, so there is nothing on the host to expose.

## Vercel

Import the repository. No settings, no variables. The endpoint is `https://<project>.vercel.app/mcp`. If the project has Deployment Protection on, turn it off for production or clients will meet a login page.

## Any container host

```bash
docker build -t anti-slop . && docker run -p 8787:8787 -e ALLOWED_HOSTS=mcp.example.com anti-slop
```

| Variable | Meaning |
|---|---|
| `PORT`, `HOST` | Where to listen. Default 127.0.0.1:8787; the container uses 0.0.0.0 |
| `ALLOWED_HOSTS` | Host names to answer to, comma-separated. Set it whenever the server is public |
| `ANTISLOP_TOKEN` | If set, callers must send it as a bearer token. claude.ai custom connectors cannot send a fixed token, so leave it unset for those |

Put it behind https. `/health` answers `{"ok":true}`.

## Add it

- **claude.ai**: Settings, Connectors, Add custom connector, paste `https://your-host/mcp`.
- **Claude Code**:

```bash
claude mcp add --transport http anti-slop https://your-host/mcp
```

## On your own machine

```bash
npm ci && npm start
```

It answers only to localhost and refuses requests from web pages.
