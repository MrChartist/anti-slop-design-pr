# To do

What is done, what comes next, and what only the owner of the repository can press. Kept true with every change; how good each part is stands in [SCORECARD.md](SCORECARD.md).

## Only the owner can press these

- [ ] **Show the website.** Repository, Settings, Pages: source “Deploy from a branch”, branch `main`, folder `/ (root)`, Save ([every way to host it](HOSTING.md)). It then stands at `https://mrchartist.github.io/anti-slop-design-pr/`.
- [ ] **Let people report a danger in private.** Settings, Advanced Security: “Private vulnerability reporting” on, “Dependabot alerts” on. [SECURITY.md](../SECURITY.md) points there.
- [ ] **Publish release 1.1.0.** Releases, Draft a new release, tag `v1.1.0` on `main`, text from [CHANGELOG.md](../CHANGELOG.md). A workflow then adds the double-click install for Claude Desktop and the registry entry by itself.
- [ ] **Say what it is on GitHub.** The gear beside “About”: description “929 working UI parts and a design kit for AI coding agents: skill, MCP server, connector”, the website’s address, topics `design-system`, `ui-components`, `mcp-server`, `agent-skills`, `claude-code`, `cursor`, `anti-slop`.
- [ ] **Give the website and the connector one address.** A subdomain of mrchartist.com, set up in hPanel as a Node.js app from this repository ([four steps](HOSTING.md#hostinger-with-the-connector)). It then takes the place of GitHub Pages, and the address in `package.json` has to change with it.
- [ ] **Take the name on npm.** `on-purpose` was free on 29 December 2026. With an npm account: `npm login`, then the package under that name. Everybody could then type `npx on-purpose init`.
- [ ] **Enter it in the MCP registry**, after the release: [two commands](CONNECTOR.md#in-the-mcp-registry).
- [ ] **Tell Google.** In Search Console add the website’s address and hand in `sitemap.xml`.
- [ ] **Open the iPhone apps in Xcode** and try them on a real iPhone ([ios/](../ios/README.md)).

## Next

- [ ] Make a page for less. Ours are the best marked and the dearest: $12 to $35 a page against $3 to $7 for the others. Goal: half, with the marks held.
- [ ] Win the dashboard. On the crypto page frontend-design is still first, 7.7 to our 7.3.
- [ ] “Works” and “keeps to the brief”: 8.3 and 8.0, while others reach 8.8 and 9.0.
- [ ] A blind round judged by people, not only by AI agents.
- [ ] Our own pictures for the parts, made to order, beside the free ones from museums and archives.
- [ ] Run the assistants themselves. Their settings files are written from their documentation and tested, but only Claude Code was really used.

## Done

- [x] 929 working parts, each opened, pressed and tabbed through, dressed by your colours, in seven frameworks
- [x] A README with the parts filmed in use and an answer to every question we could think of, and every line it tells you to type typed on Windows before it goes out
- [x] The guide: every part on one wall, a search that knows what a part does, a page for each of 31 kinds
- [x] Twelve iPhone apps and 106 native parts in SwiftUI, built and photographed on a simulated iPhone
- [x] Asked first, 330 trades to study, eleven steps from the wish to the finished site
- [x] A checkup of the whole site, three rounds of small things, repairs by a fresh small worker
- [x] Skill, MCP server, connector and kit for 20 assistants, from one command
- [x] The mark of On Purpose, from 16 pixels to a poster
