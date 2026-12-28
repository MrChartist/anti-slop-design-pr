(function () {
  var today = document.querySelector('[data-day="' + new Date().getDay() + '"]');
  if (today) today.className = 'today';

  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  function pick(i) {
    tabs.forEach(function (t, n) {
      t.setAttribute('aria-selected', String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = n !== i;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      to = (to + tabs.length) % tabs.length;
      pick(to);
      tabs[to].focus();
    });
  });

  var form = document.getElementById('contact'), answer = document.getElementById('c-answer');
  var name = document.getElementById('c-name'), email = document.getElementById('c-email'), text = document.getElementById('c-text');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    answer.textContent = '';
    var wrong = [];
    var message = { name: name.value.trim(), email: email.value.trim(), text: text.value.trim() };
    var topic = form.topic.value;
    form.reset();
    if (!House.fail(name, message.name ? '' : 'Please give your name.')) wrong.push(name);
    if (!House.fail(email, House.emailOk(message.email) ? '' : message.email ? 'This is not a complete e-mail address.' : 'Please give your e-mail, so that we can answer.')) wrong.push(email);
    if (!House.fail(text, message.text ? '' : 'Please write a few words.')) wrong.push(text);
    if (wrong.length) { wrong[0].focus(); return; }
    var a = document.createElement('a');
    a.href = House.mail(topic, message.text + '\n\n' + message.name + '\n' + message.email);
    a.textContent = 'Open it in your e-mail and send it';
    answer.append('Your message is written. ', a, '.');
  });
  text.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    text.setRangeText('\t', text.selectionStart, text.selectionEnd, 'end');
  });
  [name, email, text].forEach(function (f) {
    f.addEventListener('input', function () { House.fail(f, ''); });
  });
})();
