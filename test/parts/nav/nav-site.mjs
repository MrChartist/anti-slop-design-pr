const off=()=>+getComputedStyle(document.querySelector('.c-site header')).translate.split(' ')[1]?.replace('px','')||parseFloat(getComputedStyle(document.querySelector('.c-site header')).translate.split(' ')[1])||0;
export default ({PH})=>[
['wide',{},async({p,ok,w,k,act,active,shot})=>{
 ok('all links fit, no More',!(await p.isVisible('.c-site .more'))); const fr=await p.locator('.c-site').boundingBox(); await p.mouse.move(fr.x+fr.width/2,fr.y+fr.height/2); /* hover() would scroll the frame itself */ await p.mouse.wheel(0,20); await w(40); const a=await act(off); ok(`follows one to one ${a}`,a<=-10); 
 await w(400); ok(`near the top it comes back ${await act(off)}`,Math.abs(await act(off))<1); await p.mouse.wheel(0,200); await w(400); ok(`hidden while reading ${await act(off)}`,await act(off)<-50);
 await p.mouse.wheel(0,-20); await w(40); const c=await act(off); ok(`returns with the scroll ${c}`,c>-60&&c<0.1); await w(400); ok('settles open',Math.abs(await act(off))<1);
 await p.mouse.wheel(0,150); await w(400); await p.focus('.c-site .bar a >> nth=1'); await w(300); ok('focus brings it back',Math.abs(await act(off))<1); ok('and leaves the reader where they were',await act(()=>document.querySelector('.c-site').scrollTop)>100);
 await k('Enter'); ok('current moves',(await p.getAttribute('.c-site .bar a >> nth=1','aria-current'))==='page'); ok('one current',await p.locator('.c-site [aria-current]').count()===1); }],
['phone',PH,async({p,ok,w,k,act,active,shot})=>{
 ok('More shown',await p.isVisible('.c-site .more')); ok('two links stay',await p.locator('.c-site .bar>li:not(.more)').count()>=2);
 await p.tap('.c-site .more button'); await w(300); ok('panel open',await p.isVisible('.c-site .rest a >> nth=0')); await shot('open'); const n=await p.locator('.c-site .rest li').count();
 await p.tap('.c-site .rest li:last-child a'); await w(200); ok('picked one is now in the bar',(await p.textContent('.c-site .bar [aria-current]')).startsWith('Parties')); ok('panel shut',!(await p.isVisible('.c-site .rest a >> nth=0'))); ok('still one current',await p.locator('.c-site [aria-current]').count()===1);
 ok('targets 44',await p.$$eval('.c-site header a,.c-site header button',x=>x.filter(e=>e.checkVisibility({visibilityProperty:true})).every(e=>e.getBoundingClientRect().height>=44)));
 await p.tap('.c-site .more button'); await p.tap('.c-site .more button'); await w(300); ok('fast twice closes',!(await p.isVisible('.c-site .rest a >> nth=0')));
 await p.focus('.c-site .more button'); await k('Enter'); await w(250); await k('Tab'); ok(`tab goes in: ${await active()}`,await act(()=>!!document.activeElement.closest('.rest'))); await k('Escape'); ok('escape returns',await active()==='More'); await k('Enter','Shift+Tab'); 
 await p.tap('.c-site .more button').catch(()=>{}); await p.tap('.c-site .page h2'); await w(250); ok('outside closes',!(await p.isVisible('.c-site .rest a >> nth=0')));
 await p.setViewportSize({width:900,height:844}); await w(300); await p.click('.c-site .more button'); await w(250); await shot('mid'); await p.setViewportSize({width:1240,height:844}); await w(300); ok('wider: all back in order',(await p.$$eval('.c-site .bar>li:not(.more) a',x=>x.map(e=>e.firstChild.textContent.trim()).join()))==='Swim times,Prices,Lessons,Find us,Parties'); }],
['calm',{...PH,reducedMotion:'reduce'},async({p,ok,w,k})=>{ await p.tap('.c-site .more button'); ok('opens at once',await p.isVisible('.c-site .rest a >> nth=0')); }],
];
