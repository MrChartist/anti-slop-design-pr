// First-screen compositions. Each one is a working layout in container units, so the same code draws the
// thumbnail on a direction board and the full first screen of a page. `needs` is the material it cannot live without.
//
// render(c) gets: name, claim (array of short lines), lede, action, facts [[label, value]...], picture (what the picture shows).

const pic = (what, extra = '') => `<div class="pic" ${extra}><span>${what}</span></div>`;
const facts = (c, n = 4) => c.facts.slice(0, n);
const lines = (c) => c.claim.map((l) => `<span>${l}</span>`).join(' ');

export const COMPOSITIONS = [
  {
    id: 'edge-word', name: 'Edge word', modes: ['persuade', 'experience'], needs: ['words'],
    say: 'One word runs the full width and is cut by the bottom edge. Everything else is small and lives above it.',
    phone: 'Turn the word 90° or let it break into two stacked halves; never shrink it to fit.',
    fails: 'the word is the slogan. Use the name, the verb or the thing sold.',
    css: `.k{display:grid;grid-template-rows:auto 1fr;padding:3cqw 3cqw 0;overflow:hidden}.k .act{align-self:start}.k .top{display:grid;grid-template-columns:5fr 3fr;gap:4cqw}.k .top p{font-size:1.9cqw;max-width:34ch}.k .top .act{justify-self:end}.k .w{align-self:end;font-size:calc(23cqw*var(--fit));line-height:.72;margin:0 -0.06em -0.09em;white-space:nowrap}`,
    render: (c) => `<div class="top"><p>${c.claim.join(' ')}. ${c.lede}</p><a class="act">${c.action}</a></div><h1 class="d w">${c.name.split(' ')[0]}</h1>`,
  },
  {
    id: 'cut-field', name: 'Cut field', modes: ['persuade'], needs: ['photo', 'product'],
    say: 'Two grounds meet at an off-centre vertical cut. The picture straddles the seam; the claim stays on one side.',
    phone: 'The cut becomes horizontal at 38% height and the picture still crosses it.',
    fails: 'the split is 50/50 and the picture sits politely inside its half.',
    css: `.k{display:grid;grid-template-columns:7fr 5fr}.k .r{background:var(--field)}.k .l{padding:4cqw;display:flex;flex-direction:column;justify-content:space-between}.k h1{font-size:calc(7cqw*var(--fit))}.k h1 span{display:block}.k .pic{position:absolute;left:47cqw;top:12cqw;width:41cqw;height:33cqw}.k p{font-size:1.7cqw;max-width:26ch}`,
    render: (c) => `<div class="l"><h1 class="d">${lines(c)}</h1><div><p>${c.lede}</p><a class="act">${c.action}</a></div></div><div class="r"></div>${pic(c.picture)}`,
  },
  {
    id: 'price-board', name: 'Price board', modes: ['persuade'], needs: ['data'],
    say: 'The list of what you sell, at headline size, with its prices. No headline above it: the list is the headline.',
    phone: 'Same list, same order, two sizes down. It already is a phone layout.',
    fails: 'price is not the first question people have (most software), you invent one, or the list needs more than six lines to be true.',
    css: `.k{display:grid;grid-template-rows:auto 1fr auto;padding:3cqw}.k .bar{display:flex;justify-content:space-between;align-items:center;font-size:1.7cqw}.k ul{align-self:center;list-style:none}.k li{display:flex;justify-content:space-between;font-size:calc(6.6cqw*var(--fit));line-height:1.08}.k li b{font-weight:inherit;font-variant-numeric:tabular-nums}.k li:nth-child(1){color:var(--accent)}.k p{font-size:1.6cqw;max-width:48ch}`,
    render: (c) => `<div class="bar"><strong>${c.name}</strong><a class="act">${c.action}</a></div><ul class="d">${facts(c).map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><p>${c.lede}</p>`,
  },
  {
    id: 'bench', name: 'Bench', modes: ['persuade', 'operate'], needs: ['product'],
    say: 'The product fills the screen edge to edge and is already mid-task. The claim is a single line on its rail.',
    phone: 'One pane of the product at true size, never the whole window shrunk.',
    fails: 'the interface is a mock of a product that already exists. Capture the real one.',
    css: `.k{display:grid;grid-template-rows:auto 1fr}.k .rail{display:grid;grid-template-columns:1fr auto;align-items:end;gap:3cqw;padding:2.4cqw 3cqw}.k h1{font-size:calc(3.9cqw*var(--fit))}.k .app{margin:0 3cqw;background:var(--surface);display:grid;grid-template-columns:3fr 7fr 4fr;border-radius:var(--r2) var(--r2) 0 0;overflow:hidden}.k .app>*{padding:1.8cqw;font-size:1.35cqw}.k .app>:nth-child(2){background:var(--field);color:var(--field-ink)}.k .app i{display:flex;justify-content:space-between;font-style:normal;padding:.75cqw 0}.k .app>:nth-child(2){display:flex;flex-direction:column;justify-content:end;font-size:1.8cqw}.k .app b{display:block;font-size:calc(9cqw*var(--fit));line-height:1.05}`,
    render: (c) => `<div class="rail"><h1 class="d">${c.claim.join(' ')}</h1><a class="act">${c.action}</a></div><div class="app"><div>${facts(c, 6).map(([a]) => `<i>${a}</i>`).join('')}</div><div><b class="d">${facts(c)[0][1]}</b>${facts(c)[0][0]}</div><div>${facts(c, 6).map(([a, b]) => `<i><span>${a}</span><span>${b}</span></i>`).join('')}</div></div>`,
  },
  {
    id: 'low-corner', name: 'Low corner', modes: ['persuade', 'experience'], needs: ['photo'],
    say: 'One picture, edge to edge, untouched by overlays. Words sit in one corner on their own solid patch.',
    phone: 'Picture takes the top 70%; the patch docks to the bottom edge at full width.',
    fails: 'the picture needs a dark wash to make text readable. Then it is the wrong picture.',
    css: `.k .pic{position:absolute;inset:0}.k .patch{position:absolute;left:0;bottom:0;width:39cqw;background:var(--ground);padding:3cqw}.k h1{font-size:calc(4.6cqw*var(--fit))}.k p{font-size:1.55cqw;margin:1.4cqw 0;max-width:32ch}`,
    render: (c) => `${pic(c.picture)}<div class="patch"><h1 class="d">${c.claim.join(' ')}</h1><p>${c.lede}</p><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'stair', name: 'Stair', modes: ['persuade', 'experience', 'read'], needs: ['words'],
    say: 'The claim breaks into lines, and each line starts on its own column. A fact hangs in the space each step leaves.',
    phone: 'Three indents only (0, 2, 4 columns); facts move below, still indented to their line.',
    fails: 'the line breaks split a phrase. Break where a voice would.',
    css: `.k{padding:4cqw;display:flex;flex-direction:column;justify-content:space-between}.k h1{font-size:calc(9.4cqw*var(--fit))}.k h1 span{display:block;white-space:nowrap}.k h1 span:nth-child(2){margin-left:14cqw}.k h1 span:nth-child(3){margin-left:28cqw}.k .f{display:grid;grid-template-columns:14cqw 14cqw 1fr auto;align-items:end;font-size:1.6cqw}.k .f p{grid-column:3;max-width:36ch}`,
    render: (c) => `<h1 class="d">${lines(c)}</h1><div class="f"><p>${c.lede}</p><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'open-hours', name: 'Open hours', modes: ['persuade', 'operate'], needs: ['data'],
    say: 'Time is the layout: days or slots drawn to scale across the full width, free ones live. Booking starts on the first screen.',
    phone: 'One day per screen-width, swiped; the free slots stay thumb-size.',
    fails: 'availability is invented. Without a live source, show opening hours to scale and take a request.',
    css: `.k{padding:3cqw;display:grid;grid-template-rows:auto 1fr auto;gap:2cqw}.k h1{font-size:calc(5cqw*var(--fit));max-width:18ch}.k .g{display:grid;grid-template-columns:repeat(6,1fr);gap:.6cqw}.k .g div{display:grid;grid-template-rows:auto repeat(5,1fr);gap:.6cqw;font-size:1.4cqw}.k .g s{background:var(--surface);text-decoration:none;border-radius:var(--r1)}.k .g s.o{background:var(--accent)}.k .b{display:flex;justify-content:space-between;align-items:center;font-size:1.6cqw}`,
    render: (c) => `<h1 class="d">${c.claim.join(' ')}</h1><div class="g">${['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => `<div>${d}${[0, 1, 2, 3, 4].map((j) => `<s class="${(i * 3 + j * 2) % 5 === 0 ? 'o' : ''}"></s>`).join('')}</div>`).join('')}</div><div class="b"><span>${c.lede}</span><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'plan-view', name: 'Plan view', modes: ['persuade', 'read', 'experience'], needs: ['data', 'product'],
    say: 'A route, plan or system drawn large enough to be the picture. Labels on it replace the feature list.',
    phone: 'Follow one path through the drawing vertically; do not scale the map down.',
    fails: 'the diagram is generic boxes and arrows. It has to be this system, this street, this machine.',
    css: `.k svg{position:absolute;inset:0;width:100%;height:100%}.k .t{position:absolute;left:3cqw;top:3cqw;width:34cqw}.k h1{font-size:calc(5cqw*var(--fit))}.k .t p{font-size:1.55cqw;margin:1.2cqw 0 1.6cqw}.k .n{position:absolute;font-size:1.5cqw}.k .n b{display:block;font-size:2.7cqw}`,
    render: (c) => `<svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 88 H68 V46 H104 V22 H158" fill="none" stroke="var(--accent)" stroke-width="7"/><path d="M68 88 H128 V46" fill="none" stroke="var(--field)" stroke-width="7"/><circle cx="68" cy="67" r="5" fill="var(--ink)"/><circle cx="104" cy="34" r="5" fill="var(--ink)"/><circle cx="128" cy="67" r="5" fill="var(--ink)"/></svg><div class="t"><h1 class="d">${c.claim.join(' ')}</h1><p>${c.lede}</p><a class="act">${c.action}</a></div>${facts(c, 3).map(([a, b], i) => `<div class="n" style="left:${[47, 70, 84.5][i]}%;top:${[62, 31, 71][i]}%"><b class="d">${b}</b>${a}</div>`).join('')}`,
  },
  {
    id: 'two-states', name: 'Two states', modes: ['persuade', 'experience'], needs: ['photo', 'product'],
    say: 'The same thing twice, before and after your work, on one axis with a divider the visitor drags.',
    phone: 'Stacked, same crop, with a tap to swap; dragging a divider fights the scroll.',
    fails: 'the “before” is a straw man, or the two pictures are not the same thing.',
    css: `.k{display:grid;grid-template-rows:1fr auto}.k .p{display:grid;grid-template-columns:61fr 39fr;position:relative}.k .pic+.pic{background:var(--field);color:var(--field-ink)}.k .p:after{content:"";position:absolute;left:61%;top:0;bottom:0;width:.5cqw;background:var(--ink)}.k .b{display:grid;grid-template-columns:7fr 4fr auto;gap:3cqw;align-items:end;padding:2.4cqw 3cqw}.k h1{font-size:calc(4.6cqw*var(--fit))}.k p{font-size:1.5cqw}`,
    render: (c) => `<div class="p">${pic(c.picture + ', before')}${pic('after')}</div><div class="b"><h1 class="d">${c.claim.join(' ')}</h1><p>${c.lede}</p><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'contact-sheet', name: 'Contact sheet', modes: ['persuade', 'experience'], needs: ['photo'],
    say: 'Many small true pictures set tight, one enlarged across the grid. Range first, then the one you mean.',
    phone: 'Three across, the enlarged one full width, captions only on it.',
    fails: 'there are fewer than eight real pictures, or they are stock.',
    css: `.k{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(5,1fr);gap:.5cqw}.k .pic span{display:none}.k .pic.big{grid-area:2/3/5/7;background:var(--field);color:var(--field-ink)}.k .pic.big span{display:block}.k .t{grid-area:4/1/6/4;background:var(--ground);padding:2cqw;z-index:1;display:flex;flex-direction:column;justify-content:end;gap:1cqw;align-items:start}.k h1{font-size:calc(3.7cqw*var(--fit))}.k .t p{font-size:1.35cqw}`,
    render: (c) => `${pic(c.picture, 'data-b').replace('class="pic"', 'class="pic big"')}${Array.from({ length: 22 }, () => pic('')).join('')}<div class="t"><h1 class="d">${c.claim.join(' ')}</h1><p>${c.lede}</p><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'letter', name: 'Letter', modes: ['persuade', 'read'], needs: ['words'],
    say: 'No headline. The page opens mid-thought at large text size, one column left of centre, signed by a real person.',
    phone: 'Unchanged. That is the point of it.',
    fails: 'there is no one to sign it, or the prose is marketing with line breaks.',
    css: `.k{padding:6cqw 4cqw;display:grid;grid-template-columns:1fr 7fr 4fr}.k .c{grid-column:2;font-size:2.75cqw;line-height:1.36;align-self:center}.k .c .d{font-size:inherit;display:inline;line-height:inherit;letter-spacing:-.01em}.k .act{margin-top:2.4cqw}`,
    render: (c) => `<div class="c"><h1 class="d">${c.claim.join(' ')}.</h1> ${c.lede} ${facts(c, 3).map(([a, b]) => `${a}: ${b}.`).join(' ')}<br><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'number-in-line', name: 'Number in its sentence', modes: ['persuade', 'read'], needs: ['data'],
    say: 'One supplied figure, enormous, inside the sentence that makes it mean something. Text wraps around it.',
    phone: 'Figure takes the full width; the sentence resumes under it without a gap.',
    fails: 'the number was not supplied, or it is a statistic nobody asked about.',
    css: `.k{padding:4cqw;display:grid;grid-template-columns:auto 1fr;gap:0 3cqw;align-content:center}.k b{font-size:calc(24cqw*var(--fit));line-height:.8;grid-row:1/3;font-variant-numeric:lining-nums}.k h1{font-size:calc(4.3cqw*var(--fit));align-self:end;max-width:13ch}.k div{font-size:1.6cqw;padding-top:1.6cqw;max-width:34ch}.k .act{margin-top:1.6cqw}`,
    render: (c) => `<b class="d">${facts(c)[0][1]}</b><h1 class="d">${c.claim.join(' ')}</h1><div>${c.lede}<br><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'ask-first', name: 'Ask first', modes: ['persuade', 'operate'], needs: ['data', 'product'],
    say: 'The visitor’s own question is a control at headline size, and the answer changes beside it. The page sells by answering.',
    phone: 'Control and answer share one screen; the answer pins to the bottom while the input is open.',
    fails: 'the answer is “contact us”. If you cannot answer, do not ask.',
    css: `.k{display:grid;grid-template-columns:7fr 5fr}.k .q{padding:4cqw;align-self:center;font-size:calc(5.2cqw*var(--fit));line-height:1.16}.k .q u{text-decoration-thickness:.35cqw;text-underline-offset:.8cqw;color:var(--accent)}.k .a{background:var(--field);color:var(--field-ink);padding:4cqw 3cqw;display:flex;flex-direction:column;justify-content:end;gap:1.2cqw;font-size:1.6cqw}.k .a b{font-size:calc(10cqw*var(--fit));line-height:.9}`,
    render: (c) => `<h1 class="d q">I need a <u>${facts(c)[0][0].replace(/^[A-Z](?=[a-z])(?!\w*(?:ese|ish|ian|ean|ch|man|indi|abic)\b)/, (x) => x.toLowerCase())}</u> by <u>Friday</u></h1><div class="a on-field"><b class="d">${facts(c)[0][1]}</b><span>${c.lede}</span><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'index', name: 'Index', modes: ['read', 'experience', 'persuade'], needs: ['words', 'photo'],
    say: 'The page is its own contents list, set large. Hover or focus an entry and its picture or first line appears beside it.',
    phone: 'The list, with each entry’s picture inline at small size; nothing depends on hover.',
    fails: 'entries are departments. They should be things: projects, rooms, essays, parts.',
    css: `.k{padding:3cqw;display:grid;grid-template-columns:8fr 4fr;gap:3cqw}.k ol{list-style:none;align-self:end;font-size:calc(6cqw*var(--fit));line-height:1.02}.k ol :nth-child(2){color:var(--accent)}.k .s{display:flex;flex-direction:column;justify-content:space-between;font-size:1.5cqw}.k .pic{height:24cqw}`,
    render: (c) => `<ol class="d">${facts(c, 6).map(([a]) => `<li>${a}</li>`).join('')}</ol><div class="s"><p><strong>${c.name}.</strong> ${c.lede}</p>${pic(c.picture)}</div>`,
  },
  {
    id: 'triage', name: 'Triage', modes: ['operate'], needs: ['data'],
    say: 'The one thing that needs a decision comes first, with its reason and its buttons, in no more than two fifths of the screen. Every other row, the totals and the limits stay in view below it.',
    phone: 'The urgent item is the whole first screen; the rest is one tap away with a count.',
    fails: 'nothing is ever urgent. Then lead with the list.',
    css: `.k{display:grid;grid-template-rows:auto 1fr;gap:1cqw;padding:1.4cqw}.k .u{background:var(--field);color:var(--field-ink);padding:2.2cqw 2.4cqw;display:grid;grid-template-columns:1fr auto;align-items:end;gap:1cqw 3cqw}.k h1{font-size:calc(5cqw*var(--fit))}.k .u p{font-size:1.6cqw;margin-top:.8cqw}.k table{width:100%;border-collapse:collapse;background:var(--surface);font-size:1.6cqw}.k td{padding:.7cqw 2.4cqw;border-top:1px solid var(--line);font-variant-numeric:tabular-nums}.k td+td{text-align:right}.k tr:last-child td{font-weight:700}`,
    render: (c) => `<div class="u on-field"><div><h1 class="d">${c.claim.join(' ')}</h1><p>${facts(c)[0][0]}: ${facts(c)[0][1]}. ${c.lede}</p></div><a class="act">${c.action}</a></div><table>${facts(c, 9).map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`,
  },
  {
    id: 'one-table', name: 'One table', modes: ['operate', 'read'], needs: ['data'],
    say: 'A single full-width table that does everything: totals pinned, rows expand in place, the worst row sorts itself to the top.',
    phone: 'Each row becomes two lines: name and the one number that matters, then the rest muted.',
    fails: 'the columns do not support a comparison the user makes.',
    css: `.k{display:grid;grid-template-rows:auto 1fr}.k .h{display:flex;gap:4cqw;align-items:baseline;padding:2.4cqw 3cqw;font-size:1.6cqw}.k .h b{font-size:calc(4.4cqw*var(--fit))}.k .h .act{margin-left:auto}.k table{width:100%;border-collapse:collapse;font-size:1.6cqw;background:var(--surface);height:100%}.k td{padding:.9cqw 3cqw;border-top:1px solid var(--line);font-variant-numeric:tabular-nums}.k td+td{text-align:right}.k tr:first-child td{background:var(--field);color:var(--field-ink);font-size:2.5cqw}`,
    render: (c) => `<div class="h"><b class="d">${facts(c)[0][1]}</b><span>${c.claim.join(' ')}</span><a class="act">${c.action}</a></div><table>${[...facts(c, 6), ...facts(c, 3)].map(([a, b], i) => `<tr><td>${a}</td><td>${facts(c, 6)[(i + 2) % facts(c, 6).length][1]}</td><td>${b}</td></tr>`).join('')}</table>`,
  },
  {
    id: 'inspector', name: 'Inspector', modes: ['operate'], needs: ['data'],
    say: 'List on the left keeps its place; the selected record opens beside it. Arrow keys move, nothing navigates away.',
    phone: 'List, then record as a pushed view that returns to the same scroll position.',
    fails: 'users compare records. Then use the one table.',
    css: `.k{display:grid;grid-template-columns:4fr 9fr}.k .l{background:var(--surface);padding:1.6cqw 0;font-size:1.6cqw}.k .l div{padding:1.25cqw 2cqw;display:flex;justify-content:space-between}.k .l>:nth-child(2){background:var(--accent);color:var(--accent-ink)}.k .r{padding:3cqw;display:grid;align-content:space-between}.k h1{font-size:calc(5.4cqw*var(--fit))}.k .g{display:grid;grid-template-columns:repeat(3,auto);gap:2cqw;font-size:1.5cqw}.k .g b{display:block;font-size:2.8cqw}`,
    render: (c) => `<div class="l">${[...facts(c, 6), ...facts(c, 3)].map(([a, b]) => `<div><span>${a}</span><span>${b}</span></div>`).join('')}</div><div class="r"><h1 class="d">${facts(c)[1][0]}</h1><p style="font-size:1.7cqw;max-width:46ch">${c.lede}</p><div class="g">${facts(c, 3).map(([a, b]) => `<span><b class="d">${b}</b>${a}</span>`).join('')}</div><a class="act">${c.action}</a></div>`,
  },
  {
    id: 'now-line', name: 'Now line', modes: ['operate'], needs: ['data'],
    say: 'Time runs left to right and “now” is a fixed line. Work, orders or positions are bars against it; late things cross the line.',
    phone: 'Rotate it: time runs downward, now is a sticky row.',
    fails: 'duration does not matter to the decision.',
    css: `.k{padding:2.4cqw 3cqw;display:grid;grid-template-rows:auto 1fr}.k .h{display:flex;justify-content:space-between;align-items:end}.k h1{font-size:calc(4cqw*var(--fit))}.k .t{position:relative;margin-top:2cqw;display:grid;gap:.7cqw;font-size:1.5cqw}.k .t div{background:var(--surface);position:relative}.k .t i{position:absolute;top:0;bottom:0;font-style:normal;background:var(--field);color:var(--field-ink);padding:.9cqw 1.2cqw;border-radius:var(--r1);white-space:nowrap}.k .t div:nth-child(2) i{background:var(--accent);color:var(--accent-ink)}.k .t:after{content:"";position:absolute;left:58%;top:-1cqw;bottom:0;width:.3cqw;background:var(--ink)}`,
    render: (c) => `<div class="h"><h1 class="d">${c.claim.join(' ')}</h1><a class="act">${c.action}</a></div><div class="t">${facts(c, 6).map(([a, b], i) => `<div><i style="left:${[4, 22, 40, 12, 60, 31][i]}%;width:${[38, 46, 24, 30, 34, 22][i]}%">${a}, ${b}</i></div>`).join('')}</div>`,
  },
];

export const compositionById = (id) => COMPOSITIONS.find((c) => c.id === id);
