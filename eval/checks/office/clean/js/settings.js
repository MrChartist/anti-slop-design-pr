(function () {
  var get = function (id) { return document.getElementById(id); };
  var form = get('settings-form');
  var answer = get('answer');

  var saved = Store.read('settings', {
    name: 'Hexley depot', phone: '01632 960 400', email: 'dispatch@hexley.example', invoice: 'HEX-FRT-26',
    lateText: true, daily: true, dailyTime: '07:00'
  });

  function fill() {
    get('depot-name').value = saved.name;
    get('depot-phone').value = saved.phone;
    get('depot-email').value = saved.email;
    get('invoice').value = saved.invoice;
    get('late-text').checked = saved.lateText;
    get('daily').checked = saved.daily;
    get('daily-time').value = saved.dailyTime;
    get('daily-time').disabled = !saved.daily;
  }
  fill();

  get('daily').addEventListener('change', function () { get('daily-time').disabled = !get('daily').checked; });
  form.addEventListener('input', function () { answer.textContent = 'Changes not saved yet.'; });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var ok = Fields.check([
      ['depot-name', function (v) { return v ? '' : 'Enter the name of the depot.'; }],
      ['depot-phone', function (v) { return isPhone(v) ? '' : 'Enter the number with its area code, for example 01632 960 400.'; }],
      ['depot-email', function (v) { return isEmail(v) ? '' : 'Enter an email address like dispatch@company.example.'; }],
      ['invoice', function (v) { return v.length <= 20 ? '' : 'Use 20 characters or fewer.'; }]
    ]);
    if (!ok) {
      answer.textContent = 'Not saved. Correct the marked fields and try again.';
      return;
    }
    saved = {
      name: get('depot-name').value.trim(), phone: get('depot-phone').value.trim(),
      email: get('depot-email').value.trim(), invoice: get('invoice').value.trim(),
      lateText: get('late-text').checked, daily: get('daily').checked, dailyTime: get('daily-time').value
    };
    Store.write('settings', saved);
    answer.textContent = 'Settings saved at ' + Format.time(new Date()) + '.';
  });

  /* Appearance: takes effect at once */
  var theme = document.documentElement.getAttribute('data-theme') || 'device';
  document.querySelectorAll('[name="theme"]').forEach(function (radio) {
    radio.checked = radio.value === theme;
    radio.addEventListener('change', function () {
      try {
        if (radio.value === 'device') localStorage.removeItem('hexley.theme');
        else localStorage.setItem('hexley.theme', radio.value);
      } catch (e) { /* the choice lasts until the page is closed */ }
      if (radio.value === 'device') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', radio.value);
    });
  });

  /* Out-of-hours contacts */
  var contacts = Store.read('contacts', [
    { id: 1, name: 'Ruth Calloway', role: 'Night supervisor', phone: '01632 960 731', order: 3 },
    { id: 2, name: 'Imran Qureshi', role: 'Driver', phone: '01632 960 764', order: 4 },
    { id: 3, name: 'Elin Sandoval', role: 'Depot manager', phone: '01632 960 702', order: 1 },
    { id: 4, name: 'Jonah Beck', role: 'Workshop', phone: '01632 960 758', order: 2 }
  ]);
  var list = get('contacts');
  var dialog = get('remove-dialog');
  var pending = null;

  function inOrder() { return contacts.slice().sort(function (a, b) { return a.order - b.order; }); }

  function renderContacts() {
    var ordered = inOrder();
    list.replaceChildren.apply(list, ordered.map(function (c, i) {
      return el('li', { 'data-id': c.id }, [
        el('div', {}, [
          el('p', { class: 'contact-name', text: c.name }),
          el('p', { class: 'quiet', text: c.role + ', ' + c.phone })
        ]),
        el('div', { class: 'contact-actions' }, [
          el('button', { type: 'button', class: 'button small', text: 'Move up', 'aria-label': 'Move up ' + c.name, disabled: i === 0, onclick: function () { moveUp(c); } }),
          el('button', { type: 'button', class: 'button small', text: 'Remove', 'aria-label': 'Remove ' + c.name, onclick: function () { askRemove(c); } })
        ])
      ]);
    }));
    get('no-contacts').hidden = ordered.length > 0;
  }

  function moveUp(c) {
    var ordered = inOrder();
    var above = ordered[ordered.indexOf(c) - 1];
    var swap = above.order;
    above.order = c.order;
    c.order = swap;
    Store.write('contacts', contacts);
    renderContacts();
    var buttons = list.querySelectorAll('[data-id="' + c.id + '"] button');
    (buttons[0].disabled ? buttons[1] : buttons[0]).focus();
    toast(c.name + ' is now number ' + (inOrder().indexOf(c) + 1) + ' to call.');
  }

  function askRemove(c) {
    pending = c;
    get('remove-name').textContent = c.name;
    Dialogs.open(dialog);
  }

  get('remove-yes').addEventListener('click', function () {
    var gone = pending;
    var before = contacts.slice();
    contacts = contacts.filter(function (c) { return c.id !== gone.id; });
    Store.write('contacts', contacts);
    dialog.close();
    renderContacts();
    get('contacts-title').focus();
    toast(gone.name + ' removed from the list.', {
      label: 'Undo',
      run: function () {
        contacts = before;
        Store.write('contacts', contacts);
        renderContacts();
        get('contacts-title').focus();
      }
    });
  });

  get('contact-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var ok = Fields.check([
      ['contact-new-name', function (v) { return v ? '' : 'Enter a name.'; }],
      ['contact-new-phone', function (v) { return isPhone(v) ? '' : 'Enter the number with its area code, for example 01632 960 731.'; }]
    ]);
    if (!ok) return;
    var name = get('contact-new-name').value.trim();
    contacts.push({
      id: contacts.reduce(function (m, c) { return Math.max(m, c.id); }, 0) + 1, name: name, role: 'Added by the office',
      phone: get('contact-new-phone').value.trim(), order: contacts.reduce(function (m, c) { return Math.max(m, c.order); }, 0) + 1
    });
    Store.write('contacts', contacts);
    renderContacts();
    event.target.reset();
    get('contact-new-name').focus();
    toast(name + ' added to the end of the list.');
  });

  renderContacts();
})();
