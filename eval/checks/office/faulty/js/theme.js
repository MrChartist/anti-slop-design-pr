(function () {
  var saved = null;
  try { saved = localStorage.getItem('hexley.theme'); } catch (e) { /* storage blocked: follow the device */ }
  if (saved === 'light' || saved === 'dark') {
    document.documentElement.setAttribute('data-theme', saved);
  }
})();
