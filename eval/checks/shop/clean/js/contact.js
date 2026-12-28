(function () {
  var form = document.querySelector('.write form');
  var answer = document.querySelector('.answer');
  var note = form.querySelector('.form-error');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var problems = [];
    answer.textContent = '';
    note.textContent = '';

    [
      [f.name, f.name.value.trim(), 'Please tell us your name.'],
      [f.email, Shop.goodEmail(f.email.value), 'Please type a full email address, such as name@example.com.'],
      [f.message, f.message.value.trim(), 'Please write your question here.']
    ].forEach(function (row) {
      Shop.setError(row[0], row[1] ? '' : row[2]);
      if (!row[1]) problems.push(row[0]);
    });

    if (problems.length) {
      note.textContent = problems.length === 1 ? 'One answer above needs another look.' : problems.length + ' answers above need another look.';
      problems[0].focus();
      return;
    }

    answer.textContent = 'Thank you, ' + f.name.value.trim() + '. Everything is filled in, and we would answer to ' + f.email.value.trim() + '. This is a demonstration shop, so the message has not been sent.';
    form.reset();
  });
})();
