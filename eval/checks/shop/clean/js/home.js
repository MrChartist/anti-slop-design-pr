(function () {
  var form = document.querySelector('.news form');
  var email = form.querySelector('#news-email');
  var answer = form.querySelector('.answer');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    answer.textContent = '';
    if (!Shop.goodEmail(email.value)) {
      Shop.setError(email, 'Please type a full email address, such as name@example.com.');
      email.focus();
      return;
    }
    Shop.setError(email, '');
    answer.textContent = 'Thank you. ' + email.value.trim() + ' looks right, but this is a demonstration shop, so it has not been stored and no letter will come.';
    form.reset();
  });
})();
