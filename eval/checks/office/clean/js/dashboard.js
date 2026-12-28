(function () {
  var shipments = Store.shipments();
  var byWindow = function (a, b) { return a.window < b.window ? -1 : a.window > b.window ? 1 : 0; };
  var dueToday = shipments.filter(function (s) { return s.deliver === TODAY; }).sort(byWindow);
  var late = shipments.filter(function (s) { return s.status === 'late'; });
  var noDriver = shipments.filter(function (s) { return !s.driver && s.status !== 'delivered'; });

  var last14 = DELIVERED.slice(-14);
  var onTime = last14.reduce(function (t, d) { return t + d.onTime; }, 0);
  var all = last14.reduce(function (t, d) { return t + d.onTime + d.late; }, 0);

  document.getElementById('figure-due').textContent = dueToday.length;
  document.getElementById('figure-late').textContent = late.length;
  document.getElementById('figure-driver').textContent = noDriver.length;
  document.getElementById('figure-ontime').textContent = Math.round(onTime / all * 100) + '%';

  /* Loads somebody has to act on */
  var attention = document.getElementById('attention-list');
  shipments.filter(function (s) { return s.why && s.status !== 'delivered'; }).forEach(function (s) {
    attention.append(el('li', {}, [
      el('a', { class: 'attention-item', href: shipmentUrl(s.ref) }, [
        el('span', { class: 'attention-top' }, [el('span', { class: 'attention-name', text: s.consignee }), badge(s.status)]),
        el('span', { class: 'attention-why', text: s.why })
      ])
    ]));
  });

  /* Due today */
  var rows = document.getElementById('due-rows');
  dueToday.forEach(function (s) {
    rows.append(el('tr', { role: 'row' }, [
      el('th', { scope: 'row', role: 'rowheader', 'data-label': 'Reference' }, [el('a', { href: shipmentUrl(s.ref), text: s.ref })]),
      el('td', { role: 'cell', class: 'cell-consignee', 'data-label': 'Consignee' }, [el('span', { text: s.consignee + ', ' + s.town })]),
      el('td', { role: 'cell', 'data-label': 'Time slot', class: 'nowrap', text: s.window }),
      el('td', { role: 'cell', 'data-label': 'Driver', text: s.driver || 'None yet' }),
      el('td', { role: 'cell', 'data-label': 'Status' }, [badge(s.status)])
    ]));
  });

  /* Chart */
  var holder = document.getElementById('chart');
  var days = 14;
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function drawChart() {
    var data = DELIVERED.slice(-days);
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    var label = rem * 0.8125;
    var width = Math.max(holder.clientWidth, 240), height = 264 + label;
    var left = label * 3.2, bottom = label * 2.2, top = label;
    var plotW = width - left - 4, plotH = height - top - bottom;
    var max = 60;
    var y = function (v) { return top + plotH - v / max * plotH; };
    var root = svg('svg', { width: width, height: height, viewBox: '0 0 ' + width + ' ' + height, role: 'img', 'aria-labelledby': 'chart-title chart-summary' });

    var defs = svg('defs', {});
    var hatch = svg('pattern', { id: 'hatch', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    hatch.append(svg('rect', { width: 5, height: 5, class: 'late-ground' }), svg('rect', { width: 2.5, height: 5, class: 'late-line' }));
    defs.append(hatch);
    root.append(defs);

    for (var v = 0; v <= max; v += 20) {
      root.append(svg('line', { x1: left, x2: width - 4, y1: y(v), y2: y(v), class: v === 0 ? 'axis' : 'grid' }));
      root.append(svg('text', { x: left - 8, y: y(v) + label * 0.35, 'text-anchor': 'end', class: 'tick' }, v + ' t'));
    }

    var slot = plotW / data.length;
    var bar = Math.min(slot * 0.68, 40);
    var every = Math.ceil(label * 4 / slot);
    data.forEach(function (d, i) {
      var x = left + slot * i + (slot - bar) / 2;
      var g = svg('g', { class: 'day' });
      g.append(svg('title', {}, Format.date(d.date) + ': ' + d.onTime + ' t on time, ' + d.late + ' t late'));
      g.append(svg('rect', { x: left + slot * i, y: top, width: slot, height: plotH, fill: 'transparent' }));
      if (d.onTime) g.append(svg('rect', { x: x, y: y(d.onTime), width: bar, height: y(0) - y(d.onTime), class: 'bar-ontime' }));
      if (d.late) g.append(svg('rect', { x: x, y: y(d.onTime + d.late), width: bar, height: y(d.onTime) - y(d.onTime + d.late) - 1.5, class: 'bar-late' }));
      root.append(g);
      if ((data.length - 1 - i) % every === 0) {
        root.append(svg('text', { x: Math.min(left + slot * (i + 0.5), width - label * 1.6), y: height - label * 0.6, 'text-anchor': 'middle', class: 'tick' }, Format.shortDate(d.date)));
      }
    });
    holder.replaceChildren(root);
  }

  function describe() {
    var data = DELIVERED.slice(-days);
    var a = data.reduce(function (t, d) { return t + d.onTime; }, 0);
    var b = data.reduce(function (t, d) { return t + d.late; }, 0);
    document.getElementById('chart-summary').textContent =
      Format.shortDate(data[0].date) + ' to ' + Format.shortDate(data[data.length - 1].date) + ': ' +
      Format.number(a + b) + ' tonnes in ' + days + ' days, ' + b + ' of them late. No deliveries on Sundays.';
    var body = document.getElementById('chart-rows');
    body.replaceChildren();
    data.slice().reverse().forEach(function (d) {
      body.append(el('tr', {}, [
        el('th', { scope: 'row', text: Format.date(d.date) }),
        el('td', { class: 'num', text: d.onTime }),
        el('td', { class: 'num', text: d.late })
      ]));
    });
  }

  document.querySelectorAll('[data-days]').forEach(function (button) {
    button.addEventListener('click', function () {
      days = Number(button.dataset.days);
      document.querySelectorAll('[data-days]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === button));
      });
      describe();
      drawChart();
    });
  });

  describe();
  drawChart();
  var seen = holder.clientWidth;
  new ResizeObserver(function () {
    if (holder.clientWidth !== seen) { seen = holder.clientWidth; drawChart(); }
  }).observe(holder);

  document.getElementById('refresh').addEventListener('click', function () {
    toast('Checked at ' + Format.time(new Date()) + '. Nothing has changed.');
  });
})();
