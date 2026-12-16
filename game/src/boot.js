// Lantern Row — boot wiring. Reads optional demo parameters
// (?scene=2&found=3&hint=1, ?complete=1, ?victory=1, ?title=1) used to
// stage screenshots, then hands control to play.js.
(function () {
  'use strict';
  function boot() {
    var q = new URLSearchParams(window.location.search);
    window.LanternRow.startGame(q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
