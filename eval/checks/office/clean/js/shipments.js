(function () {
  var PER_PAGE = 10;
  var search = document.getElementById('search');
  var status = document.getElementById('status');
  var due = document.getElementById('due');
  var sortSelect = document.getElementById('sort');
  var rows = document.getElementById('rows');
  var count = document.getElementById('count');
  var empty = document.getElementById('empty');
  var tableBox = document.getElementById('table-box');
  var previous = document.getElementById('previous');
  var next = document.getElementById('next');

  var query = new URLSearchParams(location.search);
  search.value = query.get('q') || '';
  status.value = STATUS[query.get('status')] ? query.get('status') : '';
  due.value = ['today', 'later', 'past'].indexOf(query.get('due')) >= 0 ? query.get('due') : '';
  var sort = { key: 'deliver', down: false };
  var page = Math.max(1, parseInt(query.get('page'), 10) || 1);
  if (/^(ref|consignee|deliver|weight|status)-(up|down)$/.test(query.get('sort') || '')) {
    sort.key = query.get('sort').split('-')[0];
    sort.down = query.get('sort').split('-')[1] === 'down';
  }

  function value(s, key) {
    if (key === 'weight') return s.weight;
    if (key === 'status') return STATUS[s.status];
    return s[key].toLowerCase();
  }

  function found() {
    var words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return Store.shipments().filter(function (s) {
      var text = [s.ref, s.consignee, s.town, s.driver || ''].join(' ').toLowerCase();
      return words.every(function (w) { return text.indexOf(w) >= 0; }) &&
        (!status.value || s.status === status.value) &&
        (!due.value || (due.value === 'today' && s.deliver === TODAY) ||
          (due.value === 'later' && s.deliver > TODAY) || (due.value === 'past' && s.deliver < TODAY));
    }).sort(function (a, b) {
      var x = value(a, sort.key), y = value(b, sort.key);
      var order = x < y ? -1 : x > y ? 1 : (a.ref < b.ref ? -1 : 1);
      return sort.down ? -order : order;
    });
  }

  function row(s) {
    return el('tr', { role: 'row' }, [
      el('th', { scope: 'row', role: 'rowheader', class: 'cell-ref', 'data-label': 'Reference' }, [el('a', { href: shipmentUrl(s.ref), text: s.ref })]),
      el('td', { role: 'cell', class: 'cell-consignee', 'data-label': 'Consignee' }, [el('span', { text: s.consignee + ', ' + s.town })]),
      el('td', { role: 'cell', class: 'cell-due', 'data-label': 'Due', text: Format.date(s.deliver) }),
      el('td', { role: 'cell', class: 'cell-weight', 'data-label': 'Weight', text: Format.number(s.weight) + ' kg' }),
      el('td', { role: 'cell', class: 'cell-status', 'data-label': 'Status' }, [badge(s.status)])
    ]);
  }

  function render() {
    var list = found();
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = Math.min(page, pages);
    var start = (page - 1) * PER_PAGE;
    rows.replaceChildren.apply(rows, list.slice(start, start + PER_PAGE).map(row));

    empty.hidden = list.length > 0;
    tableBox.hidden = list.length === 0;
    count.textContent = list.length === 0 ? 'No loads found'
      : list.length === 1 ? '1 load'
      : list.length + ' loads, showing ' + (start + 1) + ' to ' + Math.min(start + PER_PAGE, list.length);

    document.getElementById('pager').hidden = pages === 1;
    document.getElementById('page-number').textContent = 'Page ' + page + ' of ' + pages;
    previous.disabled = page === 1;
    next.disabled = page === pages;

    document.querySelectorAll('[data-sort]').forEach(function (button) {
      var th = button.closest('th');
      if (button.dataset.sort === sort.key) th.setAttribute('aria-sort', sort.down ? 'descending' : 'ascending');
      else th.removeAttribute('aria-sort');
    });
    sortSelect.value = sort.key + '-' + (sort.down ? 'down' : 'up');

    var keep = new URLSearchParams();
    if (search.value.trim()) keep.set('q', search.value.trim());
    if (status.value) keep.set('status', status.value);
    if (due.value) keep.set('due', due.value);
    if (sort.key !== 'deliver' || sort.down) keep.set('sort', sortSelect.value);
    if (page > 1) keep.set('page', page);
    try { history.replaceState(null, '', location.pathname + (String(keep) ? '?' + keep : '')); } catch (e) { /* address bar stays as it was */ }
  }

  function startAgain() { page = 1; render(); }
  function clearFilters() {
    search.value = '';
    status.value = '';
    due.value = '';
    startAgain();
    search.focus();
  }

  search.addEventListener('input', startAgain);
  status.addEventListener('change', startAgain);
  due.addEventListener('change', startAgain);
  document.getElementById('filters').addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('clear').addEventListener('click', clearFilters);
  document.getElementById('clear-empty').addEventListener('click', clearFilters);

  document.querySelectorAll('[data-sort]').forEach(function (button) {
    button.addEventListener('click', function () {
      sort = { key: button.dataset.sort, down: sort.key === button.dataset.sort && !sort.down };
      startAgain();
    });
  });
  sortSelect.addEventListener('change', function () {
    var parts = sortSelect.value.split('-');
    sort = { key: parts[0], down: parts[1] === 'down' };
    startAgain();
  });

  function turn(by) {
    page += by;
    render();
    document.getElementById('list-title').focus();
    document.getElementById('list-title').scrollIntoView();
  }
  previous.addEventListener('click', function () { turn(-1); });
  next.addEventListener('click', function () { turn(1); });

  document.getElementById('export').addEventListener('click', function () {
    var list = found();
    var quote = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
    var lines = [['Reference', 'Consignee', 'Town', 'Due', 'Weight (kg)', 'Status']].concat(list.map(function (s) {
      return [s.ref, s.consignee, s.town, s.deliver, s.weight, STATUS[s.status]];
    }));
    var file = new Blob([lines.map(function (l) { return l.map(quote).join(','); }).join('\r\n')], { type: 'text/csv' });
    var link = el('a', { href: URL.createObjectURL(file), download: 'hexley-loads.csv' });
    document.body.append(link);
    link.click();
    link.remove();
    toast(list.length + (list.length === 1 ? ' load' : ' loads') + ' saved to hexley-loads.csv.');
  });

  /* New booking */
  var dialog = document.getElementById('booking-dialog');
  var form = document.getElementById('booking-form');
  document.querySelectorAll('[data-book]').forEach(function (b) {
    b.addEventListener('click', function () {
      form.reset();
      Fields.clear(form);
      Dialogs.open(dialog);
    });
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var ok = Fields.check([
      ['book-consignee', function (v) { return v ? '' : 'Enter who the load is for.'; }],
      ['book-town', function (v) { return v ? '' : 'Enter the town it goes to.'; }],
      ['book-date', function (v) { return !v ? 'Choose a delivery date.' : v < TODAY ? 'Choose 17 September 2026 or later.' : isSunday(v) ? 'Hexley does not deliver on Sundays. Choose another day.' : ''; }],
      ['book-weight', function (v) { return Number(v) > 0 && Number(v) <= 26000 ? '' : 'Enter a weight from 1 to 26,000 kg.'; }]
    ]);
    if (!ok) return;
    var added = Store.read('added', []);
    var consignee = document.getElementById('book-consignee').value.trim();
    var weight = Number(document.getElementById('book-weight').value);
    var shipment = {
      ref: 'HX-' + (20437 + added.length), consignee: consignee, town: document.getElementById('book-town').value.trim(),
      collect: TODAY, deliver: document.getElementById('book-date').value, window: WINDOWS[0], weight: weight,
      pallets: Math.max(1, Math.ceil(weight / 850)), driver: null, status: 'booked', bay: '1', goods: ['Mixed goods'], why: '',
      contact: 'Not given yet', email: '', phone: '', tracking: '4471 ' + (7000 + added.length) + ' 8105', instructions: '', notes: []
    };
    added.push(shipment);
    Store.write('added', added);
    dialog.close();
    render();
    toast(shipment.ref + ' booked for ' + consignee + ', due ' + Format.date(shipment.deliver) + '.');
  });

  render();
})();
