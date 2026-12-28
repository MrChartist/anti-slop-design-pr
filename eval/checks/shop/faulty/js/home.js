(function () {
  var form = document.querySelector('.news form');
  var email = form.querySelector('#news-email');
  var answer = form.querySelector('.answer');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    answer.textContent = '';
    answer.textContent = 'Thank you, you are on the list. Please check your inbox.';
    form.reset();
  });
})();
