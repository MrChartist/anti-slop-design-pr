// Two to five versions beside each other, live, so a person can choose with their eyes. The one that exists now stands among them:
// "better" means better than that.
import { existsSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pageFonts } from './askpage.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function comparePage(pages, { now, from = process.cwd() } = {}) {
  const all = [...(now ? [{ at: now, now: true }] : []), ...pages.map((at) => ({ at }))]; if (all.length > 5) throw new Error('Five is the most a person can compare. Leave out the weakest first.');
  let n = 0; const list = all.map((x) => { let src = x.at; if (!/^https?:/.test(src)) { let f = resolve(src); if (!existsSync(f)) throw new Error(`Nothing at ${src}`); if (statSync(f).isDirectory()) f = join(f, 'index.html'); src = relative(from, f).split('\\').join('/').split('/').map(encodeURIComponent).join('/').replace(/%2E%2E/g, '..'); } return { ...x, src, name: x.now ? 'Now' : 'ABCDE'[n++] }; });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Which one?</title><meta name="description" content="Versions of the same page, side by side, to choose from.">
<style>
${pageFonts()}
:root{color-scheme:light dark;--ground:light-dark(#e9eceb,#101514);--card:light-dark(#fff,#1b2220);--ink:light-dark(#13201d,#edf3f1);--soft:light-dark(#4a5a56,#a9b8b4);--line:light-dark(#c3ceca,#35403d);--mark:light-dark(#0c6b58,#5fd6b8);--on:light-dark(#fff,#0b1916);--spring:cubic-bezier(.2,.9,.25,1.15)}
*{box-sizing:border-box}body{margin:0;background:var(--ground);color:var(--ink);font:400 17px/1.5 AskPage,system-ui,sans-serif;padding-bottom:32px}
header{display:flex;flex-wrap:wrap;gap:16px 32px;align-items:end;justify-content:space-between;padding:36px clamp(16px,3vw,40px) 24px}
h1{font-size:clamp(34px,4.6vw,60px);line-height:1;letter-spacing:-.035em;font-weight:680;margin:0}header p{margin:10px 0 0;color:var(--soft);max-width:52ch}
fieldset{border:0;margin:0;padding:5px;display:flex;border-radius:99px;background:light-dark(#d6dddb,#080b0a)}legend{position:absolute;clip-path:inset(50%)}
input{accent-color:var(--mark)}.hide{position:absolute;opacity:0;width:1px;height:1px}
fieldset span{display:block;padding:10px 20px;min-height:44px;border-radius:99px;cursor:pointer;font-weight:600}fieldset :checked+span{background:var(--card);box-shadow:0 1px 2px rgb(0 0 0/.2),0 4px 10px -4px rgb(0 0 0/.3)}
:focus-visible,.hide:focus-visible+*{outline:3px solid var(--mark);outline-offset:3px}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,600px),1fr));gap:28px;padding:0 clamp(16px,3vw,40px)}
article{min-width:0}.view{position:relative;overflow:hidden;border-radius:22px;corner-shape:squircle;background:var(--card);box-shadow:0 0 0 1px var(--line);height:var(--h);transition:box-shadow .2s}
article:has(.pick:checked) .view{box-shadow:0 0 0 4px var(--mark)}
iframe{border:0;width:var(--w);height:calc(var(--h)/var(--k));transform:scale(var(--k));transform-origin:0 0;display:block;background:#fff}
.under{display:flex;gap:8px 20px;align-items:center;justify-content:space-between;padding:12px 4px 0}.under label{display:flex;gap:12px;align-items:center;font-size:22px;font-weight:640;min-height:44px;cursor:pointer}.pick{width:24px;height:24px;margin:0}.under a{color:inherit;text-underline-offset:.25em;padding:10px 0}
body.phone main{grid-template-columns:repeat(auto-fit,minmax(300px,390px));justify-content:center}
form{max-width:720px;margin:48px auto 0;padding:0 16px}form label{font-weight:600}textarea{width:100%;font:inherit;color:inherit;margin:8px 0 14px;padding:14px 16px;border:1.5px solid var(--line);border-radius:14px;background:var(--card)}
button{font:inherit;font-weight:650;border:0;border-radius:99px;min-height:52px;padding:0 26px;background:var(--mark);color:var(--on);cursor:pointer;transition:scale .3s var(--spring)}button:hover{filter:brightness(1.08)}button:active{scale:.97}
output{margin-left:14px;color:var(--soft)}@media (prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body>
<header><div><h1>Which one?</h1><p>They are all live: scroll and press inside them. ${now ? '“Now” is what you have today. ' : ''}Choose one, and say what you would take from the others.</p></div>
<fieldset><legend>Seen on</legend><label><input class="hide" type="radio" name="size" value="1280" checked><span>Computer</span></label><label><input class="hide" type="radio" name="size" value="390"><span>Phone</span></label></fieldset></header>
<main>${list.map((x) => `<article><div class="view"><iframe src="${esc(x.src)}" title="Version ${x.name}"></iframe></div><div class="under"><label><input class="pick" type="radio" name="pick" value="${x.name}">${x.name === 'Now' ? 'Now' : `Version ${x.name}`}</label><a href="${esc(x.src)}" target="_blank" rel="noopener" aria-label="Open alone: ${x.name === 'Now' ? 'the present one' : `version ${x.name}`}">Open alone</a></div></article>`).join('\n')}</main>
<form><label for="why">Why, and what would you take from the others?</label><textarea id="why" rows="3"></textarea><button>Copy my answer</button><output role="status"></output></form>
<script>
const view = [...document.querySelectorAll('.view')], fit = () => { const w = Number(document.querySelector('[name=size]:checked').value), phone = w === 390; document.body.classList.toggle('phone', phone); for (const v of view) { const k = v.clientWidth / w; v.style.cssText = '--w:' + w + 'px;--k:' + k + ';--h:' + Math.round((phone ? 844 : 800) * k) + 'px'; } };
fit(); addEventListener('resize', fit); for (const i of document.querySelectorAll('[name=size]')) i.addEventListener('change', fit);
document.querySelector('form').addEventListener('submit', async (e) => { e.preventDefault(); const out = document.querySelector('output'), p = document.querySelector('.pick:checked'); if (!p) { out.textContent = 'Choose one first.'; document.querySelector('.pick').focus(); return; } const t = 'I choose ' + (p.value === 'Now' ? 'what we have now' : 'version ' + p.value) + '. ' + document.querySelector('#why').value.trim(); try { await navigator.clipboard.writeText(t); out.textContent = 'Copied. Paste it in the chat.'; } catch { const a = document.querySelector('#why'); a.value = t; a.select(); out.textContent = 'Copy the text above, then paste it in the chat.'; } });
</script></body></html>`;
}
