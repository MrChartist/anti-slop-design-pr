(function () {
  var state = { month: 'all', kind: 'all' };
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  var shows = [].slice.call(document.querySelectorAll('.show'));
  var count = document.getElementById('count');
  var clear = document.getElementById('clear');
  var none = document.getElementById('none');

  function part(chip) { return chip.dataset.month ? 'month' : 'kind'; }

  function paintChips() {
    chips.forEach(function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset[part(chip)] === state[part(chip)]));
    });
  }
  function paintList() {
    var n = 0;
    shows.forEach(function (show) {
      var months = show.dataset.months.split(' ');
      var fits = (state.month === 'all' || months.indexOf(state.month) > -1) &&
        (state.kind === 'all' || show.dataset.kind === state.kind);
      show.hidden = !fits;
      if (fits) n++;
    });
    var all = state.month === 'all' && state.kind === 'all';
    count.textContent = all ? 'All ' + n + ' shows' : n + (n === 1 ? ' show' : ' shows') + ' of ' + shows.length;
    clear.hidden = all;
    none.hidden = n > 0;
  }
  function remember() {
    var q = [];
    if (state.month !== 'all') q.push('month=' + state.month);
    if (state.kind !== 'all') q.push('kind=' + state.kind);
    try { history.replaceState(null, '', location.pathname + (q.length ? '?' + q.join('&') : '')); } catch (e) { /* opened from disk */ }
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state[part(chip)] = chip.dataset[part(chip)];
      paintChips();
      paintList();
      remember();
    });
  });
  clear.addEventListener('click', function () {
    state.month = state.kind = 'all';
    paintChips();
    paintList();
    remember();
    chips[0].focus();
  });

  var asked = new URLSearchParams(location.search);
  ['month', 'kind'].forEach(function (k) {
    var v = asked.get(k);
    if (v && chips.some(function (c) { return c.dataset[k] === v; })) state[k] = v;
  });
  paintChips();
  paintList();

  document.querySelectorAll('.more-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
    });
  });
})();
