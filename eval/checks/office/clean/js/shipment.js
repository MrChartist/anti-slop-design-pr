(function () {
  var ref = new URLSearchParams(location.search).get('ref') || SAMPLE_SHIPMENTS[0].ref;
  var get = function (id) { return document.getElementById(id); };
  function current() { return Store.shipments().find(function (s) { return s.ref === ref; }); }

  var shipment = current();
  if (!shipment) {
    document.title = 'Load not found | Hexley Freight Office';
    get('missing-ref').textContent = ref;
    get('missing').hidden = false;
    return;
  }
  get('shipment').hidden = false;

  function render() {
    var s = shipment = current();
    document.title = s.ref + ', ' + s.consignee + ' | Hexley Freight Office';
    get('crumb').textContent = s.ref;
    get('title').textContent = s.ref;
    get('for').textContent = s.consignee + ', ' + s.town;
    get('badge').replaceChildren(badge(s.status));
    get('why').textContent = s.why;
    get('why').hidden = !s.why || s.status === 'delivered';
    get('tracking').textContent = s.tracking;
    get('due').textContent = Format.date(s.deliver) + ', ' + s.window;
    get('driver').textContent = s.driver || 'None yet';
    get('weight').textContent = Format.number(s.weight) + ' kg on ' + s.pallets + (s.pallets === 1 ? ' pallet' : ' pallets');
    get('collect').textContent = Format.date(s.collect, true);
    get('deliver').textContent = Format.date(s.deliver, true);
    get('slot').textContent = s.window;
    get('bay').textContent = 'Bay ' + s.bay;
    get('instructions').textContent = s.instructions || 'None given';
    get('contact-name').textContent = s.contact;
    get('contact-email').replaceChildren(s.email ? el('a', { href: 'mailto:' + s.email, text: s.email }) : 'Not given yet');
    get('contact-phone').replaceChildren(s.phone ? el('a', { href: 'tel:' + s.phone.replace(/\s/g, ''), text: s.phone }) : 'Not given yet');
    get('hold').textContent = s.status === 'hold' ? 'Take off hold' : 'Put on hold';
    get('hold').hidden = s.status === 'delivered';
    get('delivered').hidden = s.status === 'delivered';
    get('email').hidden = !s.email;
    get('email').href = 'mailto:' + s.email + '?subject=' + encodeURIComponent('Your delivery ' + s.ref);

    var firstPallets = s.goods.length > 1 ? Math.max(1, Math.round(s.pallets * 0.6)) : s.pallets;
    var firstWeight = s.goods.length > 1 ? Math.round(s.weight * 0.6) : s.weight;
    get('goods-rows').replaceChildren.apply(get('goods-rows'), s.goods.map(function (g, i) {
      return el('tr', {}, [
        el('th', { scope: 'row', text: g }),
        el('td', { class: 'num', text: i ? (s.pallets - firstPallets || 'shared') : firstPallets }),
        el('td', { class: 'num', text: Format.number(i ? s.weight - firstWeight : firstWeight) })
      ]);
    }));
    get('goods-pallets').textContent = s.pallets;
    get('goods-weight').textContent = Format.number(s.weight);

    var steps = [[Format.date(s.collect, true), 'Booked in at the Hexley office']];
    if (s.status !== 'booked') steps.push([Format.date(s.collect, true), 'Collected' + (s.driver ? ' by ' + s.driver : '')]);
    if (s.status === 'late') steps.push([Format.date(TODAY, true), 'Running late. ' + s.why]);
    if (s.status === 'hold') steps.push([Format.date(TODAY, true), 'On hold. ' + s.why]);
    if (s.status === 'delivered') steps.push([Format.date(s.deliver, true), 'Delivered and signed for']);
    get('history').replaceChildren.apply(get('history'), steps.reverse().map(function (x) {
      return el('li', {}, [el('span', { class: 'history-date', text: x[0] }), el('span', { text: x[1] })]);
    }));

    get('papers').replaceChildren(
      el('li', {}, [el('span', { text: 'Delivery note ' + s.ref }), el('span', { class: 'quiet', text: 'Ready to print' })]),
      el('li', {}, [el('span', { text: 'Signed receipt' }), el('span', { class: 'quiet', text: s.status === 'delivered' ? 'On file' : 'Comes after delivery' })])
    );
    renderNotes();
  }

  function renderNotes() {
    get('notes').replaceChildren.apply(get('notes'), shipment.notes.map(function (n) {
      return el('li', {}, [el('p', { text: n.text }), el('p', { class: 'quiet', text: n.who + ', ' + n.when })]);
    }));
    get('no-notes').hidden = shipment.notes.length > 0;
    get('tab-notes').textContent = shipment.notes.length ? 'Notes (' + shipment.notes.length + ')' : 'Notes';
  }

  /* Tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function choose(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      get(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { choose(tab); });
    tab.addEventListener('keydown', function (event) {
      var to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      choose(tabs[to], true);
    });
  });

  /* More menu */
  var more = get('more');
  var menu = get('more-menu');
  function setMenu(open) {
    menu.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
  }
  more.addEventListener('click', function () { setMenu(menu.hidden); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.more')) setMenu(false); });
  document.querySelector('.more').addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); more.focus(); }
  });
  document.querySelector('.more').addEventListener('focusout', function (e) {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });
  get('print').addEventListener('click', function () { setMenu(false); more.focus(); window.print(); });
  get('delivered').addEventListener('click', function () {
    var before = shipment.status;
    Store.updateShipment(ref, { status: 'delivered' });
    setMenu(false);
    more.focus();
    render();
    toast(ref + ' marked as delivered.', {
      label: 'Undo',
      run: function () { Store.updateShipment(ref, { status: before }); render(); more.focus(); }
    });
  });
  get('hold').addEventListener('click', function () {
    var held = shipment.status === 'hold';
    Store.updateShipment(ref, held
      ? { status: shipment.heldFrom || 'booked', why: shipment.heldWhy || '' }
      : { status: 'hold', heldFrom: shipment.status, heldWhy: shipment.why, why: 'Put on hold by the office.' });
    setMenu(false);
    more.focus();
    render();
    toast(held ? ref + ' is moving again.' : ref + ' is on hold.');
  });

  /* Copy the tracking number */
  get('copy').addEventListener('click', function () {
    var number = shipment.tracking.replace(/\s/g, '');
    var done = function () { toast('Tracking number copied.'); };
    var byHand = function () {
      var box = el('textarea', { readonly: true, class: 'offscreen', 'aria-hidden': 'true' });
      box.value = number;
      document.body.append(box);
      box.select();
      var ok = document.execCommand('copy');
      box.remove();
      get('copy').focus();
      if (ok) done(); else toast('The number could not be copied. Select it and copy it by hand.');
    };
    if (navigator.clipboard) navigator.clipboard.writeText(number).then(done, byHand);
    else byHand();
  });

  /* Edit */
  var dialog = get('edit-dialog');
  var form = get('edit-form');
  fillSelect(get('edit-window'), WINDOWS);
  fillSelect(get('edit-bay'), BAYS);
  fillSelect(get('edit-driver'), DRIVERS);
  get('edit').addEventListener('click', function () {
    var s = shipment;
    get('edit-title').textContent = 'Edit ' + s.ref;
    get('edit-consignee').value = s.consignee;
    get('edit-email').value = s.email;
    get('edit-collect').value = s.collect;
    get('edit-deliver').value = s.deliver;
    get('edit-window').value = s.window;
    get('edit-bay').value = s.bay;
    get('edit-weight').value = s.weight;
    get('edit-pallets').value = s.pallets;
    get('edit-driver').value = s.driver || '';
    get('edit-instructions').value = s.instructions;
    Fields.clear(form);
    Dialogs.open(dialog);
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var ok = Fields.check([
      ['edit-consignee', function (v) { return v ? '' : 'Enter who the load is for.'; }],
      ['edit-email', function (v) { return !v || isEmail(v) ? '' : 'Enter an email address like goods-in@company.example.'; }],
      ['edit-collect', function (v) { return v ? '' : 'Choose a collection date.'; }],
      ['edit-deliver', function (v) {
        if (!v) return 'Choose a delivery date.';
        if (isSunday(v)) return 'Hexley does not deliver on Sundays. Choose another day.';
        if (v < get('edit-collect').value) return 'Delivery cannot be before collection. Choose a later date.';
        return '';
      }],
      ['edit-weight', function (v) { return Number(v) > 0 && Number(v) <= 26000 ? '' : 'Enter a weight from 1 to 26,000 kg.'; }],
      ['edit-pallets', function (v) { return /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 26 ? '' : 'Enter 1 to 26 pallets.'; }]
    ]);
    if (!ok) return;
    Store.updateShipment(ref, {
      consignee: get('edit-consignee').value.trim(), email: get('edit-email').value.trim(),
      collect: get('edit-collect').value, deliver: get('edit-deliver').value,
      window: get('edit-window').value, bay: get('edit-bay').value,
      weight: Number(get('edit-weight').value), pallets: Number(get('edit-pallets').value),
      driver: get('edit-driver').value || null, instructions: get('edit-instructions').value.trim()
    });
    render();
    dialog.close();
    toast('Changes to ' + ref + ' saved.');
  });

  /* Notes */
  var noteForm = get('note-form');
  var noteText = get('note-text');
  var noteButton = get('note-add');
  var saving = false;
  noteForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (saving) return;
    if (!Fields.check([['note-text', function (v) { return v ? '' : 'Write the note first.'; }]])) return;
    saving = true;
    noteButton.textContent = 'Adding\u2026';
    var text = noteText.value.trim();
    setTimeout(function () {
      var notes = shipment.notes.concat([{ who: 'Office', when: '17 Sep, ' + Format.time(new Date()), text: text }]);
      Store.updateShipment(ref, { notes: notes });
      shipment = current();
      renderNotes();
      noteText.value = '';
      noteButton.textContent = 'Add note';
      saving = false;
      toast('Note added.');
    }, 700);
  });

  render();
})();
