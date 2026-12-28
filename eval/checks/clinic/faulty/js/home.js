(function () {
  const now = new Date(), minutes = now.getHours() * 60 + now.getMinutes(), d = now.getDay();
  const open = MM.hours[d], status = document.getElementById('status');
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  if (open && minutes >= open[0] && minutes < open[1]) {
    status.textContent = 'Open now, until ' + MM.clock(open[1]);
    status.classList.add('open');
  } else {
    let next = 0;
    while (!MM.hours[(d + next) % 7] || (next === 0 && minutes >= MM.hours[d][0])) next++;
    const when = next === 0 ? 'today' : next === 1 ? 'tomorrow' : 'on ' + names[(d + next) % 7];
    status.textContent = 'Closed now, open again ' + when + ' at ' + MM.clock(MM.hours[(d + next) % 7][0]);
  }
  status.hidden = false;
  const row = document.querySelector('.hours tr[data-day="' + d + '"]');
  row.classList.add('now');
  row.querySelector('th').append(' (today)');

  const form = document.getElementById('callback'), reply = document.getElementById('callback-answer');
  const name = document.getElementById('cb-name'), phone = document.getElementById('cb-phone'), time = document.getElementById('cb-time');
  const checkName = () => setError(name, name.value.trim() ? '' : 'Please tell us your name.');
  const checkPhone = () => setError(phone, !phone.value.trim() ? 'We need a phone number to ring you back.' : isPhone(phone.value.trim()) ? '' : 'This number looks too short or has letters in it.');
  name.addEventListener('input', () => name.hasAttribute('aria-invalid') && checkName());
  phone.addEventListener('input', () => phone.hasAttribute('aria-invalid') && checkPhone());
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = [checkName(), checkPhone()];
    if (ok.includes(false)) {
      answer(reply, 'Not sent yet. Please look at the marked field.', true);
      (ok[0] ? phone : name).focus();
      return;
    }
    answer(reply, 'Thank you, ' + name.value.trim() + '. We will ring ' + phone.value.trim() + ' ' + time.value + '.');
    form.reset();
  });
}());
