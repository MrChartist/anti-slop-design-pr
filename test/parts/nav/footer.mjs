const h=(p)=>p.textContent('.c-foot h3'), first=(p)=>p.textContent('.c-foot .ways li:first-child a'); const Z={timezoneId:'Europe/London'};
const fits=(p)=>p.evaluate(()=>{const a=document.querySelector('.c-foot .ways li:first-child a'),r=document.querySelector('.c-foot .reach'),c=getComputedStyle(r);return a.scrollWidth<=r.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)+1});
export default ({PH})=>[
['open',{...Z,clock:'2026-06-10T10:00:00Z',permissions:['clipboard-read','clipboard-write']},async({p,ok,w,k,shot,active,act})=>{ ok(await h(p),/until 6 pm today$/.test(await h(p))); ok('number first',await first(p)==='01632 960 118'); ok('fits',await fits(p)); await p.click('.c-foot .ways li:first-child button'); await p.waitForTimeout(80); ok('copied',await p.textContent('.c-foot .ways li:first-child button')==='Copied'&&await act(()=>navigator.clipboard.readText())==='01632 960 118'); await p.focus('.c-foot .do'); await k('Tab'); ok('tab order',/960/.test(await active())); await k('Tab'); ok('then copy',/Copied|Copy/.test(await active())); await k('Tab'); ok('then the other',/boats@/.test(await active())); }],
['evening',{...Z,clock:'2026-06-10T19:00:00Z'},async({p,ok,shot})=>{ ok(await h(p),/after 9 am tomorrow$/.test(await h(p))); ok('writing first',/boats@/.test(await first(p))); ok('fits',await fits(p)); await shot('shut'); }],
['sunday night',{...Z,clock:'2026-06-14T19:00:00Z'},async({p,ok})=>ok(await h(p),/on Tuesday$/.test(await h(p)))],
['monday',{...Z,clock:'2026-06-15T10:00:00Z'},async({p,ok})=>ok(await h(p),/tomorrow$/.test(await h(p)))],
['early',{...Z,clock:'2026-06-10T05:00:00Z'},async({p,ok})=>ok(await h(p),/9 am today$/.test(await h(p)))],
['far away',{timezoneId:'Asia/Kolkata',clock:'2026-06-10T10:00:00Z'},async({p,ok})=>ok(await h(p),/our time$/.test(await h(p)))],
['phone',{...PH,...Z,clock:'2026-06-10T19:00:00Z'},async({p,ok,shot})=>{ ok('fits',await fits(p)); await shot('m'); ok('targets',await p.$$eval('.c-foot a,.c-foot button',x=>x.filter(e=>e.offsetParent).every(e=>e.getBoundingClientRect().height>=44))); }],
];
