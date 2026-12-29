# Hosting the website

The site is finished files: `index.html`, `learn.html`, `parts/`, `docs/` and `skills/anti-slop-design-pro/assets/`. There is nothing to build on the host and no key to set. Every link inside is relative, so it runs in a folder, at the root of a domain, or opened from disk.

## Hostinger, with the connector

The website and the connector share one address, on a web or cloud hosting plan you may already have: [Hostinger runs Node.js apps](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) on all of them, as many as the plan has websites. Ours stands at [onpurpose.mrchartist.com](https://onpurpose.mrchartist.com/).

1. **Websites**, **Add website**, **I need a new site**, **Web app**.
2. Domain: your subdomain, for example `design.example.com`. It has to be a website of its own, not a folder of another one.
3. **Import your Git repository**, **Connect with GitHub**, pick this repository, **Next**.
4. Build settings: Framework preset **Other**, Node version **22.x**, Branch `main`, Package manager **npm**, Build command none, Entry file `server.mjs`. **Continue**, **Deploy**. Hostinger may fill in `mcp/http.mjs` as the entry file by itself: change it, that one is for your own computer.

No key and no variable is needed. Every push to `main` puts the new version online by itself. If a page does not open, look in **Runtime logs**. On 29 December 2026 we opened all 33 pages and called the connector at our own address there: no fault.

The website is at `/`, the [connector](CONNECTOR.md) at `/mcp`. `/health` answers `{"ok":true}`.

## GitHub Pages, free, website only

Repository, **Settings**, **Pages**. Source: *Deploy from a branch*. Branch: `main`, folder `/ (root)`. **Save**. A few minutes later it stands at `https://<you>.github.io/<repository>/`. A connector needs a running program, so Pages cannot carry it.

## Vercel, with the connector

[Import the repository](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMrChartist%2Fanti-slop-design-pr) and press Deploy. The website is at `/`, the [connector](CONNECTOR.md) at `/mcp`. The free plan is for [personal, non-commercial use](https://vercel.com/legal/terms); a business needs the paid one.

## Any other host

Upload the repository as it is, or run `docker build -t on-purpose . && docker run -p 8787:8787 -e ALLOWED_HOSTS=design.example.com on-purpose`. Netlify, Cloudflare Pages and an ordinary web server need no settings: leave the build command empty and publish the top folder.

## Your own domain

Search engines and link previews need the full address; everything else finds its own way. It is written in one place, `homepage` in `package.json`. Ours says `https://onpurpose.mrchartist.com/`; for a copy of your own:

```bash
npm pkg set homepage=https://design.example.com/ && npm run build
```

Commit what changed. On GitHub Pages, also type the domain under Settings, Pages, Custom domain; on Vercel, under Settings, Domains.

## After it is up

1. Open the address on a phone and press three parts.
2. In Google Search Console, add the address and hand in `sitemap.xml`.
3. Paste the address into a chat: the picture with "Made on purpose" should appear.
