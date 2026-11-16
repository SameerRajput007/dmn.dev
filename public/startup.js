/* Blocking, same-origin startup: permitted by the existing script-src policy. */
(() => {
  try {
    document.documentElement.dataset.theme = localStorage.getItem('dmn-scroll-theme') === 'dark' ? 'dark' : 'light';
  } catch { document.documentElement.dataset.theme = 'light'; }
  // A native #root link remains usable when modules fail or JavaScript is disabled.
  // Choosing the semantic fallback must not later be replaced by a delayed app boot.
  document.addEventListener('click', event => {
    if (event.target.closest?.('#startup-access')) window.dmnSemanticOnly = true;
  });
})();
