const L=(i)=>`.c-thumb nav a:nth-child(${i})`, top=(p)=>p.evaluate(()=>document.querySelector('.c-thumb .place:not([hidden])').scrollTop), at=(p)=>p.evaluate(()=>{const n=document.querySelector('.c-thumb nav');return getComputedStyle(n,'::before').translate});
export default ({PH})=>[
['touch',PH,async({p,ok,w,act,shot})=>{ 
 await act(()=>document.querySelector('.c-thumb .place').scrollTo(0,300)); await w(300); ok('arrow offered',await act(()=>document.querySelector('.c-thumb nav a').classList.contains('far'))); ok('said too',/back to the top/.test(await p.textContent(L(1)))); await shot('far');
 await p.tap(L(4)); await w(250); ok('place changes',(await p.textContent('.c-thumb .place:not([hidden]) h2'))==='Wind after four'); ok('one shown',await p.locator('.c-thumb .place:visible').count()===1); ok('count gone once read',await p.locator('.c-thumb .n').count()===0); ok('current',await p.getAttribute(L(4),'aria-current')==='page'&&await p.locator('.c-thumb [aria-current]').count()===1); await shot('4');
 await p.tap(L(1)); await w(200); ok(`found where it was left ${await top(p)}`,await top(p)===300); await p.tap(L(1)); await w(700); ok('second tap goes to top',await top(p)===0); ok('arrow gone',!(await act(()=>document.querySelector('.far'))));
 for(const i of [2,5,3,1,5])await p.tap(L(i)); await w(250); ok('fast taps end right',(await p.textContent('.c-thumb .place:not([hidden]) h2'))==='Meera Pillai'&&(await at(p))!=='none');
 ok('targets',await p.$$eval('.c-thumb nav a',x=>x.every(e=>e.getBoundingClientRect().height>=44&&e.getBoundingClientRect().width>=44)));
 const h=()=>p.$eval('.c-thumb nav',e=>e.offsetHeight), a=await h(); await act(()=>document.querySelector('.c-thumb').style.setProperty('--c-thumb-safe','34px')); ok('safe area adds below',await h()===a+34); await shot('safe'); }],
['keys',{},async({p,ok,k,w})=>{ await p.focus(L(1)); await k('Tab','Enter'); ok('enter opens',await p.getAttribute(L(2),'aria-current')==='page'); await k('Shift+Tab','Enter'); await p.evaluate(()=>document.querySelector('.c-thumb .place').scrollTo(0,300)); await k('Enter'); await w(700); ok('enter again goes up',await top(p)===0); }],
['calm',{reducedMotion:'reduce'},async({p,ok})=>{ await p.evaluate(()=>document.querySelector('.c-thumb .place').scrollTo(0,300)); await p.click(L(1)); ok('up at once',await top(p)===0); }],
];
