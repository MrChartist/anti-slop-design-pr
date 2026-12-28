(function () {
  var list = document.querySelector('.cards');
  var cards = Array.from(list.children);
  var search = document.querySelector('#search');
  var sort = document.querySelector('#sort');
  var chips = Array.from(document.querySelectorAll('.chip'));
  var found = document.querySelector('.found');
  var none = document.querySelector('.none');
  var kind = 'all';

  function show() {
    var words = search.value.trim().toLowerCase();
    var count = 0;
    cards.forEach(function (card) {
      var ok = (kind === 'all' || card.dataset.kind === kind) && card.textContent.toLowerCase().includes(words);
      card.hidden = !ok;
      if (ok) count++;
    });
    found.textContent = count === 1 ? '1 brush' : count + ' brushes';
    none.hidden = count > 0;
  }

  search.addEventListener('input', show);
  search.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      show();
    }
  });

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      kind = chip.dataset.kind;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip); });
      show();
    });
  });

  sort.addEventListener('change', function () {
    var order = cards.slice();
    if (sort.value === 'low') order.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
    if (sort.value === 'high') order.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
    order.forEach(function (card) { list.append(card); });
  });

  document.querySelector('.clear').addEventListener('click', function () {
    search.value = '';
    chips[0].click();
    search.focus();
  });

  var guide = document.querySelector('.guide');
  document.querySelector('.guide-open').addEventListener('click', function () { guide.showModal(); });
  guide.querySelector('.guide-close').addEventListener('click', function () { guide.classList.remove('open'); });
})();
