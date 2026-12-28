(function () {
  document.querySelectorAll('.actor-head').forEach(function (head) {
    head.addEventListener('click', function () {
      var text = head.closest('.actor').querySelector('.actor-text');
      text.hidden = !text.hidden;
      head.setAttribute('aria-expanded', String(!text.hidden));
    });
  });

  var pics = [].slice.call(document.querySelectorAll('.pic'));
  var viewer = document.getElementById('viewer');
  var img = document.getElementById('viewer-img');
  var cap = document.getElementById('viewer-cap');
  var pos = document.getElementById('viewer-pos');
  var at = 0;

  function show(i) {
    at = (i + pics.length) % pics.length;
    var from = pics[at].querySelector('img');
    img.src = from.getAttribute('src');
    img.alt = from.alt;
    cap.textContent = pics[at].dataset.caption;
    pos.textContent = (at + 1) + ' of ' + pics.length;
  }
  pics.forEach(function (pic, i) {
    pic.addEventListener('click', function () {
      show(i);
      viewer.showModal();
    });
  });
  document.getElementById('viewer-next').addEventListener('click', function () { show(at + 1); });
  document.getElementById('viewer-prev').addEventListener('click', function () { show(at - 1); });
  document.getElementById('viewer-close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
})();
