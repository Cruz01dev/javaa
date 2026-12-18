(function () {
  var tema = null;
  try { tema = localStorage.getItem('tema'); } catch (e) {}
  if (!tema) {
    tema = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  document.documentElement.setAttribute('data-tema', tema);
})();
