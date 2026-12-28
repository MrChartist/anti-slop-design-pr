(function () {
  const STEPS = ['treatment', 'person', 'time', 'details', 'check'];
  const TITLES = ['Treatment', 'Person', 'Day and time', 'Your details', 'Check'];
  const $ = id => document.getElementById(id);
  const blank = () => ({ treatment: '', person: '', date: '', time: '', details: {}, done: null });
  const state = Object.assign(blank(), MM.store.get(sessionStorage, 'mm-booking', {}));
  const save = () => MM.store.set(sessionStorage, 'mm-booking', state);
  const fields = ['name', 'email', 'phone', 'note'];
  let month = null, dropped = '';

  // a link from another page may already name the treatment or the person
  const asked = new URLSearchParams(location.search);
  if (asked.has('treatment') || asked.has('person')) {
    if (state.done) Object.assign(state, blank());
    if (MM.treatment(asked.get('treatment'))) state.treatment = asked.get('treatment');
    if (MM.person(asked.get('person'))) state.person = asked.get('person');
    tidy();
    save();
    history.replaceState(null, '', location.pathname + '#' + (asked.has('treatment') && state.treatment ? 'person' : 'treatment'));
  }

  // drop choices that no longer fit the ones before them
  function tidy() {
    const t = MM.treatment(state.treatment);
    if (t && state.person && state.person !== 'any' && !t.who.includes(state.person)) {
      dropped = MM.person(state.person).name + ' does not do this treatment. Please pick someone else.';
      state.person = '';
    }
    if (state.date && t && state.person && !MM.free(state.treatment, state.person, state.date).includes(state.time)) {
      state.date = '';
      state.time = '';
    }
  }

  function given() {
    if (state.person !== 'any') return MM.person(state.person);
    const who = MM.treatment(state.treatment).who;
    return MM.person(who.find(p => MM.free(state.treatment, p, state.date).includes(state.time)) || who[0]);
  }

  const checks = {
    name: v => (v.trim() ? '' : 'Please give your name.'),
    email: v => (!v.trim() ? 'We need an email address for the confirmation.' : isEmail(v.trim()) ? '' : 'This address is not complete. It should look like sam@post.example.'),
    phone: v => (!v.trim() ? 'We need a phone number in case the time has to move.' : isPhone(v.trim()) ? '' : 'This number looks too short or has letters in it.'),
    note: () => ''
  };
  const ready = {
    treatment: () => Boolean(state.treatment),
    person: () => Boolean(state.person),
    time: () => Boolean(state.date && state.time),
    details: () => fields.every(f => !checks[f](state.details[f] || '')) && Boolean(state.details.agree),
    check: () => false
  };
  const firstOpen = () => STEPS.find(s => !ready[s]());

  function go(step) {
    if (location.hash === '#' + step) show(); else location.hash = step;
  }

  let shown = null;
  function show() {
    let step = location.hash.slice(1);
    if (state.done) step = 'done';
    else if (!STEPS.includes(step)) step = 'treatment';
    else if (STEPS.indexOf(step) > STEPS.indexOf(firstOpen())) step = firstOpen();
    if (location.hash.slice(1) !== step) history.replaceState(null, '', '#' + step);
    document.querySelectorAll('.step').forEach(s => { s.hidden = s.id !== 'step-' + step; });
    document.querySelectorAll('.answer').forEach(a => answer(a, ''));
    const at = STEPS.indexOf(step);
    $('progress').hidden = at < 0;
    [...$('progress').children].forEach((li, i) => {
      li.classList.toggle('past', i < at);
      if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    document.title = (at < 0 ? 'Your visit is booked' : `Step ${at + 1} of 5: ${TITLES[at]}`) + ' | Molar & Murmur';
    draw[step]();
    soFar(step);
    if (shown !== null) {
      $('booking').scrollIntoView();
      document.querySelector('#step-' + step + ' h2').focus({ preventScroll: true });
    }
    shown = step;
  }

  function soFar(step) {
    $('sofar').hidden = step === 'check' || step === 'done';
    const t = MM.treatment(state.treatment);
    $('so-treatment').textContent = t ? t.name + ', ' + MM.price(t.price) : 'Not chosen yet';
    $('so-person').textContent = state.person === 'any' ? 'Whoever is free first' : state.person ? MM.person(state.person).name : 'Not chosen yet';
    $('so-time').textContent = state.date ? MM.long(state.date) + (state.time ? ' at ' + state.time : '') : 'Not chosen yet';
  }

  const draw = {
    treatment() {
      ['teeth', 'ears'].forEach(area => {
        $('pick-' + area).innerHTML = MM.treatments.filter(t => t.area === area).map(t =>
          `<label class="pick"><input type="radio" name="treatment" value="${t.id}"${state.treatment === t.id ? ' checked' : ''}><b>${t.name}</b><span>${MM.price(t.price)}</span><small>${t.minutes} minutes</small></label>`).join('');
      });
    },
    person() {
      const t = MM.treatment(state.treatment);
      $('person-for').textContent = 'These people do: ' + t.name + '.';
      const any = t.who.length > 1 ? [{ id: 'any', name: 'Whoever is free first', role: 'Shows the most times' }] : [];
      $('pick-person').innerHTML = any.concat(t.who.map(MM.person)).map(p =>
        `<label class="pick"><input type="radio" name="person" value="${p.id}"${state.person === p.id ? ' checked' : ''}><b>${p.name}</b><small>${p.role}</small></label>`).join('');
      if (dropped) { answer($('person-answer'), dropped, true); dropped = ''; }
    },
    time() {
      const start = state.date || (MM.firstFree(state.treatment, state.person, 1)[0] || { date: MM.key(MM.today()) }).date;
      const d = MM.day(start);
      month = new Date(d.getFullYear(), d.getMonth(), 1);
      calendar();
      slots();
    },
    details() {
      fields.forEach(f => { $(f).value = state.details[f] || ''; setError($(f), ''); });
      $('agree').checked = Boolean(state.details.agree);
      setError($('agree'), '');
    },
    check() {
      const t = MM.treatment(state.treatment), p = given();
      $('re-treatment').textContent = t.name + ', ' + t.minutes + ' minutes';
      $('re-price').textContent = MM.price(t.price);
      $('re-person').textContent = p.name + (state.person === 'any' ? ' (free at this time)' : '');
      $('re-time').textContent = MM.long(state.date) + ' at ' + state.time;
      $('re-details').textContent = '';
      fields.forEach(f => {
        const v = (state.details[f] || '').trim();
        if (v) { const b = document.createElement('span'); b.style.display = 'block'; b.textContent = v; $('re-details').append(b); }
      });
    },
    done() {
      const v = state.done;
      $('done-ref').textContent = v.ref;
      $('done-what').textContent = MM.treatment(v.treatment).name + ' with ' + MM.person(v.person).name;
      $('done-when').textContent = MM.long(v.date) + ' at ' + v.time;
      $('done-mail').textContent = v.email;
    }
  };

  function calendar() {
    const y = month.getFullYear(), m = month.getMonth(), days = new Date(y, m + 1, 0).getDate();
    const lead = (month.getDay() + 6) % 7, now = MM.key(MM.today());
    $('month').textContent = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    const cells = Array(lead).fill('<td></td>');
    for (let i = 1; i <= days; i++) {
      const k = MM.key(new Date(y, m, i)), n = MM.free(state.treatment, state.person, k).length;
      cells.push(n
        ? `<td><button type="button" class="day" data-date="${k}" aria-pressed="${k === state.date}" aria-label="${MM.long(k)}, ${n} free ${n === 1 ? 'time' : 'times'}">${i}</button></td>`
        : `<td${k === now ? ' class="today"' : ''}>${i}</td>`);
    }
    while (cells.length % 7) cells.push('<td></td>');
    let html = '';
    for (let i = 0; i < cells.length; i += 7) html += '<tr>' + cells.slice(i, i + 7).join('') + '</tr>';
    $('days').innerHTML = html;
    const first = MM.today(), last = MM.plus(first, MM.LAST);
    $('earlier').setAttribute('aria-disabled', String(new Date(y, m, 1) <= first));
    $('later').setAttribute('aria-disabled', String(new Date(y, m + 1, 1) > last));
  }

  function slots() {
    $('slot-box').hidden = !state.date;
    $('slot-none').hidden = Boolean(state.date);
    if (!state.date) return;
    $('slot-day').textContent = 'Free times on ' + MM.long(state.date);
    $('slots').innerHTML = MM.free(state.treatment, state.person, state.date).map(s =>
      `<label class="slot"><input type="radio" name="slot" value="${s}"${s === state.time ? ' checked' : ''}><span>${s}</span></label>`).join('');
  }

  const turn = n => { month = new Date(month.getFullYear(), month.getMonth() + n, 1); calendar(); };
  $('earlier').addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') !== 'true') turn(-1); });
  $('later').addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') !== 'true') turn(1); });
  $('days').addEventListener('click', e => {
    const b = e.target.closest('.day');
    if (!b) return;
    state.date = b.dataset.date;
    if (!MM.free(state.treatment, state.person, state.date).includes(state.time)) state.time = '';
    save();
    document.querySelectorAll('.day').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    slots();
    soFar('time');
    answer($('time-answer'), '');
  });
  $('slots').addEventListener('change', e => {
    state.time = e.target.value;
    save();
    soFar('time');
    answer($('time-answer'), '');
  });

  $('step-treatment').addEventListener('change', e => { state.treatment = e.target.value; tidy(); save(); soFar('treatment'); answer($('treatment-answer'), ''); });
  $('step-person').addEventListener('change', e => { state.person = e.target.value; tidy(); save(); soFar('person'); answer($('person-answer'), ''); });

  fields.forEach(f => {
    $(f).addEventListener('input', () => {
      state.details[f] = $(f).value;
      save();
      if ($(f).hasAttribute('aria-invalid')) setError($(f), checks[f]($(f).value));
    });
  });
  $('agree').addEventListener('change', () => {
    state.details.agree = $('agree').checked;
    save();
    if ($('agree').checked) setError($('agree'), '');
  });

  const missing = {
    treatment: 'Please choose a treatment first.',
    person: 'Please choose who you would like to see.',
    time: () => (state.date ? 'Please choose a time as well.' : 'Please choose a day in the calendar first.')
  };
  function next(step) {
    const open = firstOpen();
    go(STEPS.indexOf(open) > STEPS.indexOf(step) ? open : STEPS[STEPS.indexOf(step) + 1]);
  }
  document.querySelectorAll('.step form').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const step = form.closest('.step').id.slice(5);
    if (step === 'details') {
      const bad = fields.filter(f => !setError($(f), checks[f]($(f).value)));
      if (!setError($('agree'), $('agree').checked ? '' : 'We can only book the visit if we may keep these details.')) bad.push('agree');
      if (bad.length) {
        answer($('details-answer'), bad.length === 1 ? 'One field still needs a look.' : bad.length + ' fields still need a look.', true);
        $(bad[0]).focus();
        return;
      }
    } else if (!ready[step]()) {
      const text = missing[step];
      answer($(step + '-answer'), typeof text === 'function' ? text() : text, true);
      return;
    }
    next(step);
  }));

  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => go(b.dataset.back)));
  document.querySelectorAll('[data-change]').forEach(b => b.addEventListener('click', () => {
    go(b.dataset.change);
  }));

  $('book').addEventListener('click', () => {
    const p = given();
    const letters = 'BCDFGHJKLMNPQRSTVWXZ';
    const ref = 'MM-' + letters[Math.floor(Math.random() * 20)] + letters[Math.floor(Math.random() * 20)] + Math.floor(100 + Math.random() * 900);
    const visit = { ref, treatment: state.treatment, person: p.id, date: state.date, time: state.time, email: state.details.email.trim() };
    const mine = MM.store.get(localStorage, 'mm-booked', []);
    mine.push({ id: ref, treatment: visit.treatment, person: visit.person, date: visit.date, time: visit.time, status: 'booked' });
    MM.store.set(localStorage, 'mm-booked', mine);
    Object.assign(state, blank(), { done: visit });
    save();
    history.replaceState(null, '', '#done');
    show();
  });

  $('again').addEventListener('click', () => { Object.assign(state, blank()); save(); go('treatment'); });
  $('ics').addEventListener('click', () => {
    const v = state.done, t = MM.treatment(v.treatment), at = MM.day(v.date), [h, m] = v.time.split(':').map(Number);
    const stamp = min => MM.key(at).replace(/-/g, '') + 'T' + MM.clock(min).replace(':', '') + '00';
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Molar and Murmur//Visits//EN', 'BEGIN:VEVENT', 'UID:' + v.ref + '@molarmurmur.example',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp(h * 60 + m), 'DTEND:' + stamp(h * 60 + m + t.minutes),
      'SUMMARY:' + t.name + ' at Molar & Murmur', 'LOCATION:4 Tanner’s Steps\\, Quillmere', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
    a.download = 'visit-' + v.ref + '.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    answer($('ics-answer'), 'Saved as ' + a.download + '. Open it to add the visit to your calendar.');
  });

  window.addEventListener('hashchange', () => { if (location.hash !== '#main') show(); });
  show();
}());
