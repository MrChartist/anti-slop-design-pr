(function () {
  var copy = document.getElementById('copy'), copied = document.getElementById('copied');
  copy.addEventListener('click', function () {
    var link = location.href.split('#')[0];
    House.copy(link).then(function () { copied.textContent = 'Copied.'; },
      function () { copied.textContent = 'Your browser did not let us copy. The address is ' + link; });
  });

  var more = document.getElementById('earlier-btn');
  var list = document.getElementById('earlier-list');
  if (more && list) {
    more.addEventListener('click', function () {
      list.hidden = !list.hidden;
      more.setAttribute('aria-expanded', String(!list.hidden));
      more.textContent = list.hidden ? 'Show earlier news' : 'Hide earlier news';
    });
  }

  var form = document.getElementById('letter'), field = document.getElementById('l-email'), answer = document.getElementById('l-answer');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    answer.textContent = '';
    var v = field.value.trim();
    if (!House.fail(field, /^[\w.+-]+@([\w-]+\.)+[a-z]{2,3}$/i.test(v) ? '' : v ? 'This is not a complete e-mail address.' : 'Please give your e-mail.')) { field.focus(); return; }
    var a = document.createElement('a');
    a.href = House.mail('One e-mail a month', 'Please send the monthly e-mail to ' + v);
    a.textContent = 'Open it in your e-mail and send it';
    answer.append('Your sign-up is written. ', a, '.');
  });
  field.addEventListener('input', function () { House.fail(field, ''); });
})();
