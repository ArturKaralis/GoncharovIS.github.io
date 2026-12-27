(function () {
  'use strict';

  try {
    var saved = localStorage.getItem('site-theme');
    var theme = (saved === 'light' || saved === 'dark') ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    // Хранилище недоступно: тема остаётся светлой.
  }
})();
