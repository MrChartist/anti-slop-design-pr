(function () {
  var form = document.querySelector('.order');
  var lines = document.querySelector('.lines');
  var delivery = document.querySelector('.post-only');
  var POST = 495;
  var discount = 0;

  function drawBasket() {
    var basket = Shop.readBasket();
    var goods = 0;
    lines.innerHTML = '';
    basket.forEach(function (item) {
      var brush = window.BRUSHES[item.id];
      if (!brush) return;
      goods += brush.price * item.qty;
      var li = document.createElement('li');
      li.className = 'item';
      li.innerHTML =
        '<img src="img/' + item.id + '-1.jpg" alt="" width="64" height="48">' +
        '<span class="item-name">' + brush.name + '</span>' +
        '<span class="item-price">' + Shop.money(brush.price * item.qty) + '</span>' +
        '<span class="item-more"><span>' + item.qty + ' × ' + Shop.money(brush.price) + '</span>' +
        '<button type="button" class="remove">' +
        '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>' +
        '</button></span>';
      li.querySelector('.remove').addEventListener('click', function () {
        Shop.saveBasket(Shop.readBasket().filter(function (l) { return l.id !== item.id; }));
        drawBasket();
        var status = document.querySelector('.basket-status');
        status.textContent = brush.name + ' removed.';
        document.querySelector('#basket-title').focus();
      });
      lines.append(li);
    });

    var empty = goods === 0;
    document.querySelector('.when-full').hidden = empty;
    document.querySelector('.when-empty').hidden = !empty;
    form.hidden = empty;

    var off = Math.round(goods * discount);
    var post = form.elements.how.value === 'post' ? POST : 0;
    document.querySelector('.sum-goods').textContent = Shop.money(goods);
    document.querySelector('.sum-off').textContent = Shop.money(-off);
    document.querySelectorAll('.off-row').forEach(function (el) { el.hidden = !off; });
    document.querySelector('.sum-post').textContent = post ? Shop.money(post) : 'Free';
    document.querySelector('.sum-total').textContent = Shop.money(goods - off + post);
    document.querySelector('.place').textContent = 'Place order, ' + Shop.money(goods - off + post);
  }

  form.querySelectorAll('[name="how"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      delivery.hidden = form.elements.how.value !== 'post';
      drawBasket();
    });
  });

  document.querySelector('.voucher').addEventListener('submit', function (e) {
    e.preventDefault();
    var box = document.querySelector('#code');
    var answer = document.querySelector('.voucher .answer');
    var code = box.value.trim().toUpperCase();
    if (code === 'MENDED') {
      discount = .1;
      answer.textContent = 'Thank you. 10% is taken off the brushes.';
    } else {
      discount = 0;
      answer.textContent = code ? 'We do not know the code ' + code + '. Please check it against your repair receipt.' : 'Type the code from your repair receipt first.';
    }
    drawBasket();
  });

  function goodPostcode(value) {
    return /^[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2}$/.test(value);
  }

  function check() {
    var f = form.elements;
    var problems = [];
    function test(input, ok, text) {
      Shop.setError(input, ok ? '' : text);
      if (!ok) problems.push(input);
    }
    test(f.name, f.name.value.trim(), 'Please tell us your name.');
    test(f.email, Shop.goodEmail(f.email.value), 'Please type a full email address, such as name@example.com.');
    test(f.phone, !f.phone.value.trim() || f.phone.value.replace(/\D/g, '').length >= 10, 'This number looks too short. Please check it, or leave it empty.');
    if (f.how.value === 'post') {
      test(f.street, f.street.value.trim(), 'Please give the house number and street.');
      test(f.town, f.town.value.trim(), 'Please give the town.');
      test(f.postcode, goodPostcode(f.postcode.value), 'Please give a full postcode, such as TB4 7QX.');
    }
    return problems;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var problems = check();
    var note = form.querySelector('.form-error');
    note.textContent = '';
    if (problems.length) {
      note.textContent = problems.length === 1 ? 'One answer above needs another look.' : problems.length + ' answers above need another look.';
      delivery.querySelectorAll('.input').forEach(function (el) { el.value = ''; });
      problems[0].focus();
      return;
    }
    var name = form.elements.name.value.trim();
    var total = document.querySelector('.sum-total').textContent;
    document.querySelector('.checkout').hidden = true;
    document.querySelector('.intro').hidden = true;
    var done = document.querySelector('.done');
    done.hidden = false;
    done.querySelector('.done-name').textContent = name;
    done.querySelector('.done-total').textContent = total;
    done.querySelector('h1').focus();
    Shop.saveBasket([]);
  });

  drawBasket();
})();
