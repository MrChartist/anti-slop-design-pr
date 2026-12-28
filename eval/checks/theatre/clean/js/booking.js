(function () {
  var form = document.getElementById('book');
  var MOST = 12, GROUP = 8, POST = 200;
  var KINDS = [['full', 'Full price'], ['conc', 'Concession'], ['young', 'Under 26']];
  var SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June'];
  var el = function (id) { return document.getElementById(id); };
  var dates = el('dates'), answer = el('answer'), done = el('done');

  function money(p) { return (p < 0 ? '\u2212' : '') + '\u00a3' + (Math.abs(p) / 100).toFixed(2); }
  function parts(day) {
    var a = day.split('-').map(Number);
    return { d: a[2], m: MONTHS[a[1] - 1], w: new Date(a[0], a[1] - 1, a[2]).getDay() };
  }
  function clock(t) {
    var a = t.split(':').map(Number);
    return (a[0] % 12 || 12) + (a[1] ? '.' + ('0' + a[1]).slice(-2) : '') + (a[0] < 12 ? ' am' : ' pm');
  }
  function current() { return SHOWS.filter(function (s) { return s.id === form.show.value; })[0]; }
  function chosen() {
    var pick = form.querySelector('[name="date"]:checked');
    return pick ? current().dates.filter(function (d) { return d.day === pick.value; })[0] : null;
  }
  function amount(kind) { return parseInt(el('n-' + kind).value, 10) || 0; }
  function tickets() { return KINDS.reduce(function (n, k) { return n + amount(k[0]); }, 0); }
  function how() { return form.querySelector('[name="how"]:checked').value; }

  function paintDates(want) {
    dates.textContent = '';
    current().dates.forEach(function (d) {
      var p = parts(d.day), label = document.createElement('label');
      var input = document.createElement('input'), text = document.createElement('span'), small = document.createElement('small');
      label.className = 'pick';
      input.type = 'radio'; input.name = 'date'; input.value = d.day;
      input.disabled = d.state === 'sold';
      if (d.day === want && !input.disabled) input.checked = true;
      text.textContent = SHORT[p.w] + ' ' + p.d + ' ' + p.m;
      small.textContent = clock(d.time) + (d.state === 'sold' ? ', sold out' : d.state === 'few' ? ', last few seats' : '') + (d.note ? ', ' + d.note.toLowerCase() : '');
      text.appendChild(small);
      label.appendChild(input);
      label.appendChild(text);
      dates.appendChild(label);
    });
    KINDS.forEach(function (k) { el('p-' + k[0]).textContent = money(current().prices[k[0]]); });
  }

  function dateText() {
    var d = chosen();
    if (!d) return '';
    var p = parts(d.day);
    return LONG[p.w] + ' ' + p.d + ' ' + p.m + ' 2027, ' + clock(d.time);
  }
  function lines() {
    var out = [], sum = 0;
    KINDS.forEach(function (k) {
      var n = amount(k[0]);
      if (n) { out.push([n + ' \u00d7 ' + k[1], n * current().prices[k[0]]]); sum += n * current().prices[k[0]]; }
    });
    if (tickets() >= GROUP) {
      var off = Math.round(sum / 10);
      out.push(['Group, 10% less', -off]);
      sum -= off;
    }
    if (how() === 'post') {
      out.push(['Post', POST]);
      sum += POST;
    }
    return { rows: out, total: sum };
  }
  function paintSum() {
    var all = lines(), list = el('sum-lines');
    el('sum-show').textContent = current().title;
    el('sum-date').textContent = dateText() || 'No date chosen yet';
    list.textContent = '';
    if (!all.rows.length) all.rows.push(['No tickets yet', 0]);
    all.rows.forEach(function (r) {
      var row = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd');
      a.textContent = r[0]; b.textContent = money(r[1]);
      row.appendChild(a); row.appendChild(b); list.appendChild(row);
    });
    el('sum-total').textContent = money(all.total);
  }
  function setAmount(kind, n) {
    var box = el('n-' + kind), others = tickets() - amount(kind);
    var want = isNaN(n) ? 0 : Math.max(0, n);
    var fits = Math.min(want, MOST - others);
    box.value = fits;
    el('tickets-error').textContent = fits < want ? 'You can ask for 12 tickets at most here. For more, please ring us.' : '';
    paintSum();
  }

  form.querySelectorAll('.step-btn').forEach(function (b) {
    b.addEventListener('click', function () { setAmount(b.dataset.kind, amount(b.dataset.kind) + Number(b.dataset.by)); changed(); });
  });
  KINDS.forEach(function (k) {
    el('n-' + k[0]).addEventListener('change', function () { setAmount(k[0], parseInt(this.value, 10)); });
  });
  form.show.addEventListener('change', function () { paintDates(); });

  function changed() {
    if (done.hidden) return;
    done.hidden = true;
    answer.textContent = 'You changed something, so please press the button again.';
  }
  form.addEventListener('input', function (e) {
    changed();
    if (e.target.getAttribute('aria-invalid')) House.fail(e.target, '');
    if (e.target.name === 'date') el('date-error').textContent = '';
    el('address').hidden = how() !== 'post';
  });
  form.addEventListener('change', paintSum);

  function check() {
    var wrong = [], v = function (id) { return el(id).value.trim(); };
    function must(id, text) { if (!House.fail(el(id), text)) wrong.push(el(id)); }
    el('date-error').textContent = chosen() ? '' : 'Please choose a date.';
    if (!chosen()) wrong.push(form.querySelector('[name="date"]:not(:disabled)'));
    if (tickets() === 0) { el('tickets-error').textContent = 'Please choose at least one ticket.'; wrong.push(el('n-full')); }
    if (how() === 'post') {
      must('street', v('street') ? '' : 'Please give the house number and street.');
      must('town', v('town') ? '' : 'Please give the town.');
      must('postcode', /^[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}$/i.test(v('postcode')) ? '' : 'Please give a UK postcode, such as HQ3 7TL.');
    }
    must('name', v('name') ? '' : 'Please give your name.');
    must('email', House.emailOk(v('email')) ? '' : v('email') ? 'This does not look complete. An address looks like name@place.org.' : 'Please give your e-mail, so that we can confirm.');
    must('phone', !v('phone') || v('phone').replace(/\D/g, '').length > 6 ? '' : 'This number looks too short.');
    must('agree', el('agree').checked ? '' : 'Please tick this box to go on.');
    return wrong;
  }

  function letter() {
    var all = lines(), v = function (id) { return el(id).value.trim(); };
    var out = [current().title, dateText(), ''];
    all.rows.forEach(function (r) { out.push(r[0] + ': ' + money(r[1])); });
    out.push('Total: ' + money(all.total), '', 'Seats: ' + form.querySelector('[name="where"]:checked').value);
    out.push(how() === 'post' ? 'By post to: ' + v('street') + ', ' + v('town') + ', ' + v('postcode').toUpperCase() : 'Collect at the desk');
    out.push('Name: ' + v('name'), 'E-mail: ' + v('email'));
    if (v('phone')) out.push('Phone: ' + v('phone'));
    if (v('needs')) out.push('Please note: ' + v('needs'));
    return out.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var wrong = check();
    done.hidden = true;
    if (wrong.length) {
      answer.textContent = wrong.length === 1 ? 'One thing is still missing. It is marked above.' : wrong.length + ' things are still missing. They are marked above.';
      wrong[0].focus();
      return;
    }
    var text = letter();
    answer.textContent = '';
    el('copy-answer').textContent = '';
    el('done-text').textContent = text;
    el('done-mail').href = House.mail('Tickets for ' + current().title, text);
    done.hidden = false;
    answer.textContent = 'Ready. Your request is just below.';
  });
  el('done-copy').addEventListener('click', function () {
    var say = el('copy-answer');
    House.copy(el('done-text').textContent).then(function () { say.textContent = 'Copied. Paste it into an e-mail to ' + House.post; },
      function () { say.textContent = 'Your browser did not let us copy. Please select the text above.'; });
  });

  var asked = new URLSearchParams(location.search);
  if (SHOWS.some(function (s) { return s.id === asked.get('show'); })) form.show.value = asked.get('show');
  paintDates(asked.get('date'));
  el('address').hidden = how() !== 'post';
  paintSum();
})();
