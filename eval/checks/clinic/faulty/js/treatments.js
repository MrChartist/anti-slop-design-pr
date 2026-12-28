(function () {
  const list = document.getElementById('list'), found = document.getElementById('found'), clear = document.getElementById('clear');
  const search = document.getElementById('search'), who = document.getElementById('who'), sort = document.getElementById('sort');
  const chips = [...document.querySelectorAll('.chip')];
  const state = { words: '', area: 'all', who: 'all', sort: 'name' };
  const open = new Set();

  MM.people.forEach(p => who.add(new Option(p.name, p.id)));
  const asked = new URLSearchParams(location.search).get('area');
  if (asked === 'teeth' || asked === 'ears') state.area = asked;

  const order = {
    name: (a, b) => a.name.localeCompare(b.name),
    cheap: (a, b) => String(a.price).localeCompare(b.price),
    dear: (a, b) => String(b.price).localeCompare(a.price),
    short: (a, b) => a.minutes - b.minutes
  };

  function row(t) {
    const names = t.who.map(id => MM.person(id).name).join(', ');
    const shown = open.has(t.id);
    return `<li class="item" data-id="${t.id}">
      <div><h3>${t.name} <span class="tag ${t.area}">${t.area === 'teeth' ? 'Teeth' : 'Ears'}</span></h3><p class="short">${t.short}</p></div>
      <span class="mins">${t.minutes} minutes</span>
      <span class="price">${MM.price(t.price)}</span>
      <button type="button" class="btn line small fold" tabindex="-1" aria-expanded="${shown}" aria-controls="more-${t.id}">Details<span class="vh"> of ${t.name}</span></button>
      <div class="more" id="more-${t.id}"${shown ? '' : ' hidden'}><p>${t.more}</p><p>Done by ${names}.</p><p><a class="btn small" href="appointment.html?treatment=${t.id}">Book ${t.name.charAt(0).toLowerCase() + t.name.slice(1)}</a></p></div>
    </li>`;
  }

  function draw() {
    const words = state.words.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = MM.treatments.filter(t => {
      const text = (t.name + ' ' + t.short + ' ' + t.more).toLowerCase().replace(/’/g, "'");
      return (state.area === 'all' || t.area === state.area) && (state.who === 'all' || t.who.includes(state.who)) && words.every(w => text.includes(w.replace(/’/g, "'")));
    }).sort(order[state.sort]);
    list.innerHTML = hits.map(row).join('');
    list.hidden = !hits.length;
    document.getElementById('none').hidden = hits.length > 0;
    found.textContent = hits.length === MM.treatments.length ? `All ${hits.length} treatments` : `${hits.length} of ${MM.treatments.length} treatments`;
    clear.hidden = !state.words && state.area === 'all' && state.who === 'all';
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.area === state.area)));
  }

  search.addEventListener('input', () => { state.words = search.value.trim(); draw(); });
  who.addEventListener('change', () => { state.who = who.value; draw(); });
  sort.addEventListener('change', () => { state.sort = sort.value; draw(); });
  chips.forEach(c => c.addEventListener('click', () => { state.area = c.dataset.area; draw(); }));
  document.getElementById('tools').addEventListener('submit', e => e.preventDefault());
  clear.addEventListener('click', () => {
    search.value = '';
    who.value = 'all';
    state.who = 'all';
    state.area = 'all';
    draw();
    search.focus();
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('.fold');
    if (!b) return;
    const id = b.closest('.item').dataset.id, show = !open.has(id);
    if (show) open.add(id); else open.delete(id);
    b.setAttribute('aria-expanded', String(show));
    document.getElementById('more-' + id).hidden = !show;
  });

  document.getElementById('prices').innerHTML = MM.treatments.map(t => {
    const p = n => (t.price === 0 ? 'Free' : MM.money(n));
    const child = t.area === 'teeth' && !['checkup', 'filling', 'root', 'guard', 'first'].includes(t.id) || t.id === 'aids' ? 'Not offered' : p(t.price * 0.6);
    return `<tr><th scope="row">${t.name}</th><td>${t.minutes} min</td><td>${p(t.price)}</td><td>${p(t.price * 0.9)}</td><td>${child}</td></tr>`;
  }).join('');
  draw();
}());
