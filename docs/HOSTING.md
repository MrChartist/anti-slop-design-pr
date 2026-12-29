# Hosting the website

The site is finished files: `index.html`, `learn.html`, `parts/`, `docs/` and `skills/anti-slop-design-pro/assets/`. There is nothing to build on the host and no key to set. Every link inside is relative, so it runs in a folder, at the root of a domain, or opened from disk.

## GitHub Pages, free, website only

Repository, **Settings**, **Pages**. Source: *Deploy from a branch*. Branch: `main`, folder `/ (root)`. **Save**. A few minutes later it stands at <https://mrchartist.github.io/anti-slop-design-pr/>.

## Hostinger, with the connector

Its web hosting plans [run Node.js apps](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/), so the website and the connector can share one address on a plan you already pay for. We have started the entry file the way such hosts do, on our own machine, not on Hostinger itself.

1. In hPanel, add the subdomain as a website of its own, not as a folder of another one.
2. Choose Node.js web app, connect GitHub, pick this repository, branch `main`.
3. Framework: *Other*. Entry file: `server.mjs`. No build command.
4. Environment variable: `ALLOWED_HOSTS=design.example.com`, with your own address.

The website is at `/`, the [connector](CONNECTOR.md) at `/mcp`.

## Vercel, with the connector

[Import the repository](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMrChartist%2Fanti-slop-design-pr) and press Deploy. The website is at `/`, the [connector](CONNECTOR.md) at `/mcp`. The free plan is for [personal, non-commercial use](https://vercel.com/legal/terms); a business needs the paid one.

## Any other host

Upload the repository as it is, or run `docker build -t on-purpose . && docker run -p 8787:8787 -e ALLOWED_HOSTS=design.example.com on-purpose`. Netlify, Cloudflare Pages and an ordinary web server need no settings: leave the build command empty and publish the top folder.

## Your own domain

Search engines and link previews need the full address; everything else finds its own way. It is written in one place, `homepage` in `package.json`:

```bash
npm pkg set homepage=https://design.example.com/ && npm run build
```

Commit what changed. On GitHub Pages, also type the domain under Settings, Pages, Custom domain; on Vercel, under Settings, Domains.

## After it is up

1. Open the address on a phone and press three parts.
2. In Google Search Console, add the address and hand in `sitemap.xml`.
3. Paste the address into a chat: the picture with "Made on purpose" should appear.
