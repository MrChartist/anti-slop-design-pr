(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var button = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  var main = document.getElementById('main');
  var foot = document.querySelector('.foot');
  var wide = window.matchMedia('(min-width: 901px)');

  function menu(open) {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
    [main, foot].forEach(function (part) {
      part.inert = open;
      if (open) part.setAttribute('aria-hidden', 'true');
      else part.removeAttribute('aria-hidden');
    });
  }
  button.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); button.focus(); }
  });
  wide.addEventListener('change', function () { if (nav.classList.contains('open')) menu(false); });

  window.House = {
    post: 'boxoffice@tallowhouse.example',
    emailOk: function (v) { return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v.trim()); },
    fail: function (input, text) {
      document.getElementById(input.id + '-error').textContent = text;
      if (text) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      return !text;
    },
    mail: function (subject, body) {
      return 'mailto:' + this.post + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    },
    copy: function (text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (ok, no) {
        var t = document.createElement('textarea');
        t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        var done = document.execCommand('copy'); t.remove();
        if (done) ok(); else no();
      });
    }
  };
})();
