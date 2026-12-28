(function () {
  const menu = document.querySelector('.menu'), nav = document.querySelector('.nav');
  function show(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', () => show(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { show(false); menu.focus(); }
  });
  document.addEventListener('click', e => {
    if (nav.classList.contains('open') && !e.target.closest('.top')) show(false);
  });

  // field checks shared by all forms: fill in or empty the line under a field
  window.setError = function (field, text) {
    const line = document.getElementById(field.id + '-error');
    line.textContent = text;
    if (text) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
    return !text;
  };
  window.isPhone = v => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, '').length >= 9 && v.replace(/\D/g, '').length <= 15;
  window.isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v);
  window.answer = function (box, text, bad) {
    box.classList.toggle('bad', Boolean(bad));
    box.textContent = text;
  };
}());
