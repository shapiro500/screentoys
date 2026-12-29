(() => {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');
  function updateButton() {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  updateButton();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try { root.dataset.theme = localStorage.getItem('screen-toys-theme') === 'dark' ? 'dark' : 'light'; } catch (_) {}
    updateButton();
  });
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('screen-toys-theme', root.dataset.theme); } catch (_) {}
    updateButton();
  });
})();
