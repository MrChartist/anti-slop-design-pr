document.documentElement.classList.add('js');
try {
  const prefs = JSON.parse(localStorage.getItem('mm-prefs') || '{}');
  if (prefs.text && prefs.text !== 'normal') document.documentElement.dataset.text = prefs.text;
} catch (e) { /* storage switched off: normal text */ }
