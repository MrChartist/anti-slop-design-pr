(function () {
  const $ = id => document.getElementById(id);
  const what = $('what'), many = $('many'), member = $('member'), share = $('share'), limit = $('limit'), months = $('months');
  MM.treatments.filter(t => t.price > 0).forEach(t => what.add(new Option(t.name + ', ' + MM.money(t.price), t.id)));
  what.value = 'crown';

  const pence = n => Math.round(n * 100) / 100;

  // equal payments in whole pence; the first one takes up the rest
  function payments(total, n) {
    const each = Math.floor(total * 100 / n + 1e-6) / 100;
    return { first: pence(total - each * (n - 1)), each };
  }

  function draw() {
    const manyOk = setError(many, /^[1-6]$/.test(many.value.trim()) ? '' : 'Please give a whole number from 1 to 6.');
    const limitOk = setError(limit, /^\d+(\.\d{1,2})?$/.test(limit.value.trim()) ? '' : 'Please give an amount in pounds, for example 600.');
    $('share-out').textContent = share.value + '%';
    share.setAttribute('aria-valuetext', share.value + ' percent');
    const n = Number(months.value);
    $('months-out').textContent = n === 1 ? '1 month' : n + ' months';
    months.setAttribute('aria-valuetext', $('months-out').textContent);
    $('result').hidden = $('pictures').hidden = !(manyOk && limitOk);
    $('no-result').hidden = manyOk && limitOk;
    if (!manyOk || !limitOk) return;

    const full = MM.treatment(what.value).price * Number(many.value);
    const off = member.checked ? pence(full * 0.1) : 0;
    const cost = pence(full - off);
    const wanted = pence(cost * Number(share.value) / 100);
    const theirs = Math.min(wanted, Number(limit.value));
    const mine = pence(cost - theirs);

    $('mine').textContent = MM.money(mine);
    $('line-full').textContent = MM.money(full);
    $('line-off').textContent = off ? '−' + MM.money(off) : '£0';
    $('line-theirs').textContent = theirs ? '−' + MM.money(theirs) : '£0';
    $('line-mine').textContent = MM.money(mine);
    $('capped').hidden = theirs >= wanted;

    const pay = payments(mine, n);
    $('plan').textContent = n === 1 ? 'One payment of ' + MM.money(mine) + '.'
      : pay.first === pay.each ? n + ' payments of ' + MM.money(pay.each) + '.'
      : 'First ' + MM.money(pay.first) + ', then ' + (n - 1) + (n === 2 ? ' payment of ' : ' payments of ') + MM.money(pay.each) + '.';

    $('bar-mine').style.width = mine / cost * 100 + '%';
    $('bar-theirs').style.width = theirs / cost * 100 + '%';
    $('key-mine').textContent = 'You ' + MM.money(mine);
    $('key-theirs').textContent = 'Insurer ' + MM.money(theirs);
    chart(mine, pay, n);
    $('book-this').href = 'appointment.html?treatment=' + what.value;
  }

  function chart(total, pay, n) {
    const box = $('chart'), w = Math.max(220, box.clientWidth), h = 170, foot = 26, head = 22, gap = n > 12 ? 2 : 4;
    const step = w / n, every = Math.ceil(34 / step), now = MM.today();
    let bars = '';
    for (let i = 0; i < n; i++) {
      const left = pence(Math.max(0, total - pay.first - pay.each * i));
      const tall = total ? left / total * (h - foot - head) : 0;
      bars += `<rect x="${(i * step + gap / 2).toFixed(1)}" y="${(h - foot - tall).toFixed(1)}" width="${Math.min(step - gap, 60).toFixed(1)}" height="${tall.toFixed(1)}" rx="3"/>`;
      if (i % every === 0) {
        const name = new Date(now.getFullYear(), now.getMonth() + 1 + i, 1).toLocaleDateString('en-GB', { month: 'short' }).slice(0, 3);
        bars += `<text x="${(i * step + gap / 2).toFixed(1)}" y="${h - 7}">${name}</text>`;
      }
    }
    const start = pence(Math.max(0, total - pay.first));
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Still to pay after each month: ${MM.money(start)} after the first month, nothing after month ${n}.">
      <text x="0" y="14">${MM.money(start)} left after month 1</text><line x1="0" x2="${w}" y1="${h - foot}" y2="${h - foot}"/>${bars}</svg>`;
  }

  [what, many, member, share, limit, months].forEach(f => f.addEventListener('input', draw));
  $('calc').addEventListener('submit', e => e.preventDefault());
  let width = 0;
  new ResizeObserver(() => { if ($('chart').clientWidth !== width) { width = $('chart').clientWidth; draw(); } }).observe($('chart'));
  draw();
}());
