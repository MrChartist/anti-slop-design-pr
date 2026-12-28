var Store = {
  read: function (key, fallback) {
    try {
      var raw = localStorage.getItem('hexley.' + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  },
  write: function (key, value) {
    try { localStorage.setItem('hexley.' + key, JSON.stringify(value)); return true; } catch (e) { return false; }
  },
  shipments: function () {
    var changes = Store.read('changes', {});
    return SAMPLE_SHIPMENTS.concat(Store.read('added', [])).map(function (s) {
      return Object.assign({}, s, changes[s.ref] || {});
    });
  },
  updateShipment: function (ref, change) {
    var changes = Store.read('changes', {});
    changes[ref] = Object.assign({}, changes[ref] || {}, change);
    return Store.write('changes', changes);
  }
};

var Format = {
  date: function (iso, long) {
    return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {
      weekday: 'short', day: 'numeric', month: long ? 'long' : 'short', timeZone: 'UTC'
    }).replace(',', '').replace('Sept ', 'Sep ').replace(/Sept$/, 'Sep');
  },
  shortDate: function (iso) {
    return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).replace('Sept', 'Sep');
  },
  number: function (n) { return Number(n).toLocaleString('en-GB'); },
  time: function (d) { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
};

function el(tag, attrs, children) {
  var node = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === 'text') node.textContent = attrs[k];
    else if (k === 'class') node.className = attrs[k];
    else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) node.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
  });
  (children || []).forEach(function (c) { node.append(c); });
  return node;
}

function badge(status) {
  return el('span', { class: 'badge badge-' + status, text: STATUS[status] });
}

function shipmentUrl(ref) { return 'shipment.html?ref=' + encodeURIComponent(ref); }

/* Messages at the foot of the screen */
var toastTimer;
function toast(message, action) {
  var region = document.getElementById('messages');
  clearTimeout(toastTimer);
  var box = el('div', { class: 'toast' }, [el('p', { text: message })]);
  if (action) {
    box.append(el('button', { type: 'button', class: 'toast-button', text: action.label, onclick: function () { region.replaceChildren(); action.run(); } }));
  }
  box.append(el('button', { type: 'button', class: 'toast-button', text: 'Close', onclick: function () { region.replaceChildren(); } }));
  region.replaceChildren(box);
  var wait = function () {
    toastTimer = setTimeout(function () {
      if (box.matches(':hover') || box.contains(document.activeElement)) wait();
      else if (box.isConnected) region.replaceChildren();
    }, 9000);
  };
  wait();
}

/* Dialogs */
var Dialogs = {
  open: function (dialog) {
    var opener = document.activeElement;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.onkeydown = function (event) {
      if (event.key !== 'Tab') return;
      var items = Array.prototype.filter.call(
        dialog.querySelectorAll('a[href], button, input, select, textarea'),
        function (n) { return !n.disabled && n.offsetParent !== null; }
      );
      var first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    dialog.onclose = function () {
      if (opener && opener.isConnected) opener.focus();
    };
  }
};
document.addEventListener('click', function (event) {
  var closer = event.target.closest('[data-close]');
  if (closer) closer.closest('dialog').close();
});

/* Form fields: each message sits under its own field */
var Fields = {
  error: function (input, message) {
    var note = document.getElementById(input.id + '-error');
    note.textContent = message || '';
    note.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  },
  check: function (rules) {
    var firstBad = null;
    rules.forEach(function (rule) {
      var input = document.getElementById(rule[0]);
      var message = rule[1](input.value.trim());
      Fields.error(input, message);
      if (message && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  },
  clear: function (form) {
    form.querySelectorAll('[aria-invalid]').forEach(function (i) { Fields.error(i, ''); });
  }
};
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function isSunday(iso) { return new Date(iso + 'T00:00:00Z').getUTCDay() === 0; }
function isPhone(v) { return /^[+()\d\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 10; }
function fillSelect(select, values) {
  values.forEach(function (v) { select.append(el('option', { value: v, text: v })); });
}

/* Menu on small screens */
(function () {
  var button = document.querySelector('.menu-button');
  var nav = document.getElementById('site-nav');
  function set(open) {
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }
  button.addEventListener('click', function () { set(button.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); button.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.site-header')) set(false);
  });
})();
