const sel=(i)=>`.c-big .top>li:nth-child(${i})>button`; const exp=(p)=>p.$$eval('.c-big .top>li>button',x=>x.map(e=>e.ariaExpanded==='true'?1:0).join(''));
export default ({PH})=>[
['mouse',{},async({p,ok,w,k,act,active,shot})=>{
 await p.hover(sel(1)); await w(300); ok('hover alone does not open',await exp(p)==='000'); await p.click(sel(1)); await w(320); ok('click opens',await exp(p)==='100'); await shot('plants');
 const a=await p.locator(sel(1)).boundingBox(),b=await p.locator(sel(2)).boundingBox(); 
 await p.mouse.move(a.x+20,a.y+8); await p.mouse.move(b.x+10,a.y+36,{steps:0||12}); await p.mouse.move(b.x+60,a.y+120,{steps:8}); await w(300); ok('diagonal into the panel keeps it',await exp(p)==='100');
 await p.mouse.move(b.x+20,b.y+20); await p.mouse.move(b.x+24,b.y+20); await w(80); ok('moving along switches',await exp(p)==='010'); await w(300); await shot('goods');
 const h=await act(()=>getComputedStyle(document.querySelector('.c-big nav')).getPropertyValue('--c-big-h')); await p.hover(sel(3)); await w(400); ok('switches again',await exp(p)==='001'); await shot('year'); ok('edge moved',h!==await act(()=>getComputedStyle(document.querySelector('.c-big nav')).getPropertyValue('--c-big-h')));
 await p.click(sel(3)); await w(60); await p.click(sel(3)); await w(60); await p.click(sel(3)); await w(400); ok('fast clicks end closed',await exp(p)==='000'&&!(await p.isVisible('.c-big .year'))); 
 await p.click(sel(2)); await w(300); await p.mouse.click(500,(await p.locator('.c-big').boundingBox()).y+500); ok('veil closes',await exp(p)==='000'); }],
['keys',{},async({p,ok,w,k,act,active})=>{
 await p.focus(sel(1)); await k('Enter'); await w(50); ok('enter opens',await exp(p)==='100'); await k('Tab'); ok(`tab goes in: ${await active()}`,/Lavender/.test(await active())); await k('Shift+Tab'); ok('and back',await active()==='Plants');
 await k('ArrowRight'); ok('right switches',await exp(p)==='010'&&await active()==='Tools'); await k('ArrowDown'); ok(`down goes in: ${await active()}`,/Spades/.test(await active())); await k('Escape'); ok('escape returns',await active()==='Tools'&&await exp(p)==='000');
 await k('ArrowDown'); for(let i=0;i<8;i++)await k('Tab'); ok(`last link ${await active()}`,/Hoses/.test(await active())); await k('Tab'); ok(`then next name ${await active()}`,await active()==='Advice'); await k('Tab'); ok('visit',await active()==='Visit'); ok('closed behind',await exp(p)==='000'); await k('ArrowRight'); ok('wraps',await active()==='Plants');
 }],
['phone',PH,async({p,ok,w,k,act,shot})=>{ await p.tap(sel(1)); await w(320); ok('opens',await exp(p)==='100'); await shot('m1'); const r=await act(()=>{const e=document.querySelector('.c-big .sec.on'),f=document.querySelector('.c-big').getBoundingClientRect(),b=e.getBoundingClientRect();return [b.bottom-f.bottom,e.scrollHeight>e.clientHeight,b.width-f.width]}); ok(`inside frame ${r}`,r[0]<=1); await p.tap(sel(3)); await w(320); ok('switches',await exp(p)==='001'); await shot('m3'); await p.tap(sel(2)); await w(320); await shot('m2');
 ok('targets 44',await p.$$eval('.c-big a,.c-big button',x=>x.filter(e=>e.checkVisibility({visibilityProperty:true})).every(e=>e.getBoundingClientRect().height>=44))); }],
['calm',{reducedMotion:'reduce'},async({p,ok})=>{ await p.click(sel(1)); ok('at once',await p.isVisible('.c-big .light')); await p.click(sel(1)); ok('gone at once',!(await p.isVisible('.c-big .light'))); }],
];
