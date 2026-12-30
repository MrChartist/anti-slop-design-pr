# To do

What is done, what comes next, and what only the owner of the repository can press. Kept true with every change; how good each part is stands in [SCORECARD.md](SCORECARD.md).

## Only the owner can press these

- [x] **Put the website and the connector online.** Done on 29 December 2026: [onpurpose.mrchartist.com](https://onpurpose.mrchartist.com/), on Hostinger. Every push to `main` goes there by itself.
- [ ] **Let people report a danger in private.** Settings, Advanced Security: “Private vulnerability reporting” on, “Dependabot alerts” on, “Dependabot security updates” on. [SECURITY.md](../SECURITY.md) points there.
- [ ] **Guard the main branch.** Settings, Rules, Rulesets, New branch ruleset. Name `main`, Enforcement “Active”, Target branches: “Include default branch”. Tick only “Restrict deletions” and “Block force pushes”, then Create. Nobody can wipe the history any more. Do not tick “Require a pull request”: it would stop the updates that go straight to the website.
- [ ] **Let no stranger's code run by itself.** Settings, Actions, General, “Approval for running fork pull request workflows”: “Require approval for all external contributors”.
- [ ] **Publish release 1.1.0.** Releases, Draft a new release, tag `v1.1.0` on `main`, text from [CHANGELOG.md](../CHANGELOG.md). A workflow then adds the double-click install for Claude Desktop and the registry entry by itself.
- [ ] **Say what it is on GitHub.** The gear beside “About”: description “929 working UI parts and a design kit for AI coding agents: skill, MCP server, connector”, website `https://onpurpose.mrchartist.com`, topics `design-system`, `ui-components`, `mcp-server`, `agent-skills`, `claude-code`, `cursor`, `anti-slop`.
- [ ] **Link it from mrchartist.com.** Add On Purpose to the open source page there. A link from a site people already visit does more for search than any domain name.
- [ ] **Take the name on npm.** `on-purpose` was free on 29 December 2026. With an npm account: `npm login`, then the package under that name. Everybody could then type `npx on-purpose init`.
- [ ] **Enter it in the MCP registry**, after the release: Actions, “registry”, Run workflow ([what it does](CONNECTOR.md#in-the-mcp-registry)).
- [ ] **Tell Google.** In Search Console add `onpurpose.mrchartist.com` and hand in `https://onpurpose.mrchartist.com/sitemap.xml`.
- [ ] **Open the iPhone apps in Xcode** and try them on a real iPhone ([ios/](../ios/README.md)).

## Next

- [ ] Make a page for less. Ours are the best marked and the dearest: $10 to $17 a page against $3 to $7 for the others. Goal: half, with the marks held.
- [ ] Win a dashboard on the first try. On the crypto page we needed six.
- [ ] “Keeps to the brief”: 8.1, while others reach 9.0.
- [ ] A blind round judged by people, not only by AI agents.
- [ ] Our own pictures for the parts, made to order, beside the free ones from museums and archives.
- [ ] Run the assistants themselves. Their settings files are written from their documentation and tested, but only Claude Code was really used.

## Done

- [x] A launch film with its own music, on the website and in the README
- [x] The crypto dashboard: first with all three blind judges, 8.7 against 7.3, 7.0 and 5.7 ([how, and what is unfair about it](COMPARE.md))
- [x] 929 working parts, each opened, pressed and tabbed through, dressed by your colours, in seven frameworks
- [x] A README with the parts filmed in use and an answer to every question we could think of, and every line it tells you to type typed on Windows before it goes out
- [x] The guide: every part on one wall, a search that knows what a part does, a page for each of 31 kinds
- [x] Twelve iPhone apps and 106 native parts in SwiftUI, built and photographed on a simulated iPhone
- [x] Asked first, 330 trades to study, eleven steps from the wish to the finished site
- [x] A checkup of the whole site, three rounds of small things, repairs by a fresh small worker
- [x] Skill, MCP server, connector and kit for 20 assistants, from one command
- [x] The mark of On Purpose, from 16 pixels to a poster
