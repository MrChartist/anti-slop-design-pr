(function () {
  var id = new URLSearchParams(location.search).get('id') || 'yard';
  var brush = window.BRUSHES[id];
  var main = document.querySelector('main');

  if (!brush) {
    document.title = 'Brush not found | Tolley Brushes';
    main.innerHTML = '<div class="wrap section"><h1>We do not have that brush</h1><p>The link may be old. All eight brushes we make are in the catalogue.</p><p><a class="button" href="catalogue.html">See all brushes</a></p></div>';
    document.querySelector('.buy-bar').remove();
    return;
  }

  // fill the page when it is not the yard broom
  if (id !== 'yard') {
    document.title = brush.name + ' | Tolley Brushes';
    main.querySelectorAll('[data-fill]').forEach(function (el) { el.textContent = brush[el.dataset.fill]; });
    document.querySelectorAll('[data-price]').forEach(function (el) { el.textContent = Shop.money(brush.price); });
  }

  var big = document.querySelector('.big-picture');
  var views = Array.from(document.querySelectorAll('.view'));
  function setView(n) {
    big.src = 'img/' + id + '-' + n + '.jpg';
    big.alt = brush.name + ', ' + ['whole brush', 'the bristles close up', 'the handle close up'][n - 1];
    views.forEach(function (v) { v.setAttribute('aria-pressed', v.dataset.view === String(n)); });
  }
  views.forEach(function (v) {
    v.querySelector('img').src = 'img/' + id + '-' + v.dataset.view + '.jpg';
    v.addEventListener('click', function () { setView(v.dataset.view); });
  });
  setView(1);

  // how many
  var form = document.querySelector('.buy');
  var amount = document.querySelector('#amount');
  function step(by) {
    var next = (parseInt(amount.value, 10) || 0) + by;
    amount.value = Math.min(20, Math.max(1, next));
    Shop.setError(amount, '');
  }
  document.querySelector('.less').addEventListener('click', function () { step(-1); });
  document.querySelector('.more').addEventListener('click', function () { step(1); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var qty = Number(amount.value);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      Shop.setError(amount, 'Please choose a whole number from 1 to 20.');
      amount.focus();
      return;
    }
    Shop.setError(amount, '');
    Shop.addToBasket(id, qty);
  });

  // copy link
  document.querySelector('.copy').addEventListener('click', function () {
    var answer = document.querySelector('.buy-extra .answer');
    function done(ok) { answer.textContent = ok ? 'The link is copied. Paste it wherever you like.' : 'Copying is blocked here. The link is: ' + location.href; }
    if (!navigator.clipboard) return done(false);
    navigator.clipboard.writeText(location.href).then(function () { done(true); }, function () { done(false); });
  });

  // tabs
  var tabs = Array.from(document.querySelectorAll('.tab'));
  var panels = Array.from(document.querySelectorAll('.panel'));
  function open(tab) {
    tabs.forEach(function (t) {
      t.setAttribute('aria-selected', t === tab);
      t.tabIndex = t === tab ? 0 : -1;
    });
    panels.forEach(function (p) { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { open(tab); });
    tab.addEventListener('keydown', function (e) {
      var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      var next = tabs[(to + tabs.length) % tabs.length];
      open(next);
      next.focus();
    });
  });
  open(tabs[0]);
})();
