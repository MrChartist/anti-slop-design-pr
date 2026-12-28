(function () {
  var root = document.documentElement;
  var store = {
    get: function (key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set: function (key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  };

  function money(pence) {
    return (pence < 0 ? '−' : '') + '£' + (Math.abs(pence) / 100).toFixed(2);
  }

  function readBasket() {
    var saved = store.get('tolley-basket');
    if (saved === null) return [{ id: 'yard', qty: 1 }, { id: 'nail', qty: 2 }];
    try { return JSON.parse(saved); } catch (e) { return []; }
  }

  function showCount() {
    var count = readBasket().reduce(function (sum, line) { return sum + line.qty; }, 0);
    document.querySelectorAll('.basket-count').forEach(function (el) { el.textContent = count; });
  }

  function saveBasket(lines) {
    store.set('tolley-basket', JSON.stringify(lines));
    showCount();
  }

  function addToBasket(id, qty) {
    var lines = readBasket();
    var line = lines.find(function (l) { return l.id === id; });
    if (line) line.qty += qty; else lines.push({ id: id, qty: qty });
    saveBasket(lines);
    say(qty + ' × ' + window.BRUSHES[id].name + ' added to your basket.');
  }

  var toastTimer;
  function say(text) {
    var toast = document.querySelector('.toast');
    if (!toast) return;
    toast.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.textContent = ''; }, 6000);
  }

  function goodEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function setError(input, text) {
    var box = document.getElementById(input.id + '-error');
    box.textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  window.Shop = { money: money, readBasket: readBasket, saveBasket: saveBasket, addToBasket: addToBasket, goodEmail: goodEmail, setError: setError };

  showCount();

  // menu on small screens
  var menuButton = document.querySelector('.menu-button');
  var nav = document.querySelector('.nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', open);
  }
  menuButton.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuButton.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.top')) setMenu(false);
  });

  // light and dark
  var themeButton = document.querySelector('.theme-button');
  function isDark() {
    return root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function labelTheme() { themeButton.textContent = isDark() ? 'Light colours' : 'Dark colours'; }
  themeButton.addEventListener('click', function () {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    store.set('tolley-theme', root.dataset.theme);
    labelTheme();
  });
  labelTheme();

  document.querySelectorAll('[data-add]').forEach(function (button) {
    button.addEventListener('click', function () { addToBasket(button.dataset.add, 1); });
  });
})();
