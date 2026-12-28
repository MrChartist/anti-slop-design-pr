(function () {
  const $ = id => document.getElementById(id);
  const SIZE = 5, MAX = 500;
  const EMAIL = 'juniper@post.example', PASSWORD = 'bluebird-7';
  const NAMES = { booked: 'Booked', attended: 'Attended', missed: 'Missed', cancelled: 'Cancelled' };

  // sample visits, counted in days from today and moved to a day on which the person works
  const seed = [
    ['v1', 47, '10:00', 'service', 'rafe', 'booked'], ['v2', 19, '09:15', 'crown', 'imke', 'booked'], ['v3', 6, '11:30', 'checkup', 'ansa', 'booked'],
    ['v4', -9, '14:30', 'filling', 'tobiah', 'attended'], ['v5', -31, '08:30', 'checkup', 'ansa', 'attended'], ['v6', -58, '15:15', 'hearing', 'perpetua', 'attended'],
    ['v7', -96, '10:45', 'wax', 'rafe', 'attended'], ['v8', -140, '09:15', 'guard', 'tobiah', 'cancelled'], ['v9', -183, '13:00', 'checkup', 'ansa', 'attended'],
    ['v10', -229, '16:00', 'root', 'imke', 'attended'], ['v11', -274, '11:30', 'tinnitus', 'perpetua', 'missed'], ['v12', -365, '09:15', 'checkup', 'ansa', 'attended']
  ];
  function build() {
    const edits = MM.store.get(sessionStorage, 'mm-edits', {});
    return seed.map(([id, days, time, treatment, person, status]) => {
      let d = MM.plus(MM.today(), days);
      while (!MM.person(person).days.includes(d.getDay()) || d.getDay() === 6) d = MM.plus(d, days < 0 ? -1 : 1);
      return { id, date: MM.key(d), time, treatment, person, status };
    }).concat(MM.store.get(localStorage, 'mm-booked', [])).map(v => Object.assign(v, edits[v.id]));
  }
  let visits = build(), page = 1, last = null, current = null;

  const future = v => MM.day(v.date) > MM.today();
  const words = v => MM.treatment(v.treatment).name + ' on ' + MM.long(v.date) + ' at ' + v.time;

  function draw() {
    const show = $('show').value;
    const all = visits.filter(v => show === 'all' || (show === 'next') === future(v)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const pages = Math.max(1, Math.ceil(all.length / SIZE));
    page = Math.min(page, pages);
    const start = (page - 1) * SIZE;
    const part = all.slice(page > 1 ? start + 1 : start, start + SIZE);
    $('rows').innerHTML = part.map(v => {
      const t = MM.treatment(v.treatment), can = v.status === 'booked' && future(v);
      return `<tr role="row" data-id="${v.id}"><td role="cell" data-label="When"><span>${MM.day(v.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '')}, ${v.time}</span></td>
        <td role="cell" data-label="Visit">${t.name}</td><td role="cell" data-label="With">${MM.person(v.person).name}</td>
        <td role="cell" data-label="Status"><span class="state ${v.status}">${NAMES[v.status]}</span></td>
        <td role="cell" data-label="Price" class="cost">${MM.price(t.price)}</td>
        <td role="cell" class="act">${can ? `<div class="row"><button type="button" class="btn line small" data-do="move">Change<span class="vh"> ${words(v)}</span></button><button type="button" class="btn stop small" data-do="cancel">Cancel<span class="vh"> ${words(v)}</span></button></div>` : ''}</td></tr>`;
    }).join('');
    $('range').textContent = all.length ? `Visits ${start + 1} to ${Math.min(start + SIZE, all.length)} of ${all.length}` : 'No visits here';
    $('newer').setAttribute('aria-disabled', String(page === 1));
    $('older').setAttribute('aria-disabled', String(page === pages));
  }
  const turn = (e, n) => { if (e.currentTarget.getAttribute('aria-disabled') !== 'true') { page += n; draw(); } };
  $('newer').addEventListener('click', e => turn(e, -1));
  $('older').addEventListener('click', e => turn(e, 1));
  $('show').addEventListener('change', () => { page = 1; draw(); });

  function edit(v, to) {
    Object.assign(v, to);
    const edits = MM.store.get(sessionStorage, 'mm-edits', {});
    edits[v.id] = { date: v.date, time: v.time, status: v.status };
    MM.store.set(sessionStorage, 'mm-edits', edits);
    draw();
  }
  function change(v, to, text) {
    edit(v, to);
    const before = { date: v.date, time: v.time, status: v.status };
    last = { v, before };
    note(text, true);
  }
  function note(text, undo) {
    $('note').textContent = '';
    const s = document.createElement('span');
    s.textContent = text;
    $('note').append(s);
    if (undo) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn line small';
      b.textContent = 'Undo';
      b.addEventListener('click', () => {
        edit(last.v, last.before);
        note('Undone. ' + words(last.v) + ' is booked as before.');
        $('note').focus();
      });
      $('note').append(b);
    }
  }

  const ask = $('ask'), move = $('move');
  const open = d => d.show();
  $('rows').addEventListener('click', e => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    current = visits.find(v => v.id === b.closest('tr').dataset.id);
    if (b.dataset.do === 'cancel') {
      $('ask-what').textContent = words(current) + ' with ' + MM.person(current.person).name + '. The time then becomes free for someone else.';
      open(ask);
    } else {
      $('move-what').textContent = 'Now: ' + words(current) + ' with ' + MM.person(current.person).name + '.';
      $('slot').innerHTML = '<option value="">Choose a new time</option>' + MM.firstFree(current.treatment, current.person, 12)
        .filter(s => s.date !== current.date || s.time !== current.time)
        .map(s => `<option value="${s.date} ${s.time}">${MM.long(s.date)} at ${s.time}</option>`).join('');
      setError($('slot'), '');
      open(move);
    }
  });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  const undoFocus = () => ($('note').querySelector('button') || $('note')).focus();
  $('ask-yes').addEventListener('click', () => {
    ask.close();
    change(current, { status: 'cancelled' }, 'Cancelled: ' + words(current) + '.');
    undoFocus();
  });
  $('move-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!setError($('slot'), $('slot').value ? '' : 'Please choose a new time first.')) { $('slot').focus(); return; }
    const [date, time] = $('slot').value.split(' ');
    move.close();
    change(current, { date, time }, 'Moved to ' + MM.long(date) + ' at ' + time + '.');
    undoFocus();
  });
  $('slot').addEventListener('change', () => { if ($('slot').value) setError($('slot'), ''); });

  // message
  const text = $('text');
  const count = () => { const left = MAX - text.value.length; $('count').textContent = left + (left === 1 ? ' character left' : ' characters left'); };
  const checkText = () => setError(text, text.value.trim() ? '' : 'Please write a few words first.');
  text.addEventListener('input', () => { count(); if (text.hasAttribute('aria-invalid')) checkText(); });
  $('message').addEventListener('submit', e => {
    e.preventDefault();
    if (!checkText()) { answer($('message-answer'), 'Not sent yet. The message is empty.', true); text.focus(); return; }
    answer($('message-answer'), 'Sent to ' + $('to').value + '. We answer within two working days.');
    text.value = '';
    count();
  });
  count();

  // settings
  const prefs = Object.assign({ email: true, sms: false, days: '1', text: 'normal' }, MM.store.get(localStorage, 'mm-prefs', {}));
  const switches = [...document.querySelectorAll('.switch')];
  const paint = b => { b.classList.toggle('on', prefs[b.dataset.pref]); b.setAttribute('aria-checked', String(prefs[b.dataset.pref])); };
  switches.forEach(b => {
    paint(b);
    b.addEventListener('click', () => { prefs[b.dataset.pref] = !prefs[b.dataset.pref]; b.classList.toggle('on', prefs[b.dataset.pref]); answer($('settings-answer'), ''); });
  });
  $('days').value = prefs.days;
  document.querySelector('[name=size][value=' + prefs.text + ']').checked = true;
  $('settings').addEventListener('change', () => answer($('settings-answer'), ''));
  $('settings').addEventListener('submit', e => {
    e.preventDefault();
    prefs.days = $('days').value;
    prefs.text = document.querySelector('[name=size]:checked').value;
    const kept = MM.store.set(localStorage, 'mm-prefs', prefs);
    if (prefs.text === 'normal') delete document.documentElement.dataset.text; else document.documentElement.dataset.text = prefs.text;
    answer($('settings-answer'), kept ? 'Settings saved.' : 'Your browser does not let us remember settings.', !kept);
  });

  // pretend sign-in
  const email = $('email'), pass = $('pass');
  function door(inside, move) {
    $('outside').hidden = inside;
    $('inside').hidden = !inside;
    document.title = (inside ? 'Your visits' : 'Sign in to your visits') + ' | Molar & Murmur';
    if (inside) draw();
    if (move) { window.scrollTo(0, 0); (inside ? $('hello') : $('sign-title')).focus({ preventScroll: true }); }
  }
  $('sign').addEventListener('submit', e => {
    e.preventDefault();
    const a = setError(email, !email.value.trim() ? 'Please type your email address.' : isEmail(email.value.trim()) ? '' : 'This address is not complete.');
    const b = setError(pass, pass.value ? '' : 'Please type your password.');
    if (!a || !b) { answer($('sign-answer'), ''); (a ? pass : email).focus(); return; }
    if (email.value.trim().toLowerCase() !== EMAIL || pass.value !== PASSWORD) {
      answer($('sign-answer'), 'That email and password do not go together. Use the ones shown for the practice account.', true);
      return;
    }
    answer($('sign-answer'), '');
    MM.store.set(sessionStorage, 'mm-in', true);
    form();
    door(true, true);
  });
  const form = () => { $('sign').reset(); pass.type = 'password'; $('peek').textContent = 'Show'; $('peek').setAttribute('aria-label', 'Show password'); };
  [email, pass].forEach(f => f.addEventListener('input', () => { if (f.hasAttribute('aria-invalid') && f.value) setError(f, ''); }));
  $('peek').addEventListener('click', () => {
    const hide = pass.type === 'text';
    pass.type = hide ? 'password' : 'text';
    $('peek').textContent = hide ? 'Show' : 'Hide';
    $('peek').setAttribute('aria-label', hide ? 'Show password' : 'Hide password');
  });
  $('out').addEventListener('click', () => { MM.store.drop(sessionStorage, 'mm-in'); door(false, true); });
  door(MM.store.get(sessionStorage, 'mm-in', false) === true);
}());
