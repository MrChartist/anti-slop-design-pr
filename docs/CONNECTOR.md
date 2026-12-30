# Hosting the connector

A connector is the MCP server at a public https address. The hosted form offers `antislop_ask`, `antislop_sites`, `antislop_use`, `antislop_direct`, `antislop_board`, `antislop_hero`, `antislop_buttons`, `antislop_house`, `antislop_component`, `antislop_lint`, `antislop_rules` and `antislop_guide`. It cannot open pages or read files: those tools exist only in the local server, so there is nothing on the host to expose.

## Vercel

[Import the repository](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMrChartist%2Fanti-slop-design-pr). No settings, no variables. The guide is at `https://<project>.vercel.app`, the connector at `https://<project>.vercel.app/mcp`. If the project has Deployment Protection on, turn it off for production or clients will meet a login page.

## Hostinger and other hosts that start one file

Entry file `server.mjs`. The steps are in [HOSTING.md](HOSTING.md#hostinger-with-the-connector).

## Any container host

```bash
docker build -t anti-slop . && docker run -p 8787:8787 -e ALLOWED_HOSTS=mcp.example.com anti-slop
```

| Variable | Meaning |
|---|---|
| `PORT`, `HOST` | Where to listen. Default 127.0.0.1:8787; the container uses 0.0.0.0 |
| `ALLOWED_HOSTS` | Host names to answer to, comma-separated. Set it whenever the server is public |
| `ANTISLOP_TOKEN` | If set, callers must send it as a bearer token. claude.ai custom connectors cannot send a fixed token, so leave it unset for those |

Put it behind https. `/` is the guide, `/mcp` the connector, and `/health` answers `{"ok":true}`.

## Add it

- **claude.ai**: Settings, Connectors, Add custom connector, paste `https://onpurpose.mrchartist.com/mcp`, or `https://your-host/mcp` for one of your own.
- **Claude Code**:

```bash
claude mcp add --transport http anti-slop https://onpurpose.mrchartist.com/mcp
```

## In the MCP registry

Publishing a release makes two files beside it: `anti-slop-design-pro.mcpb`, which Claude Desktop opens, and `server.json`, the entry for the [registry](https://github.com/modelcontextprotocol/registry). It names the hosted connector too. Only the owner of the repository can hand the entry in: after the release, Actions, “registry”, Run workflow. No key and no password; the registry knows the repository by GitHub’s own word.

Or by hand, with `server.json` downloaded, in its folder:

```bash
mcp-publisher login github
```

```bash
mcp-publisher publish
```

## On your own machine

```bash
npm ci && npm start
```

It answers only to localhost and refuses requests from web pages.
