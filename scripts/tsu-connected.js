/* =========================================================================
   TSU intake — "Get connected" (completion). "Back to dashboard" goes home.
   ========================================================================= */
(function () {
  'use strict';
  function init() {
    // Completed application: show it as a "Submitted" card on the dashboard.
    if (window.submitProgram) window.submitProgram('anti-eviction');

    /* Placeholder number: the Call button does nothing until TSU shares its number. */
    var call = document.getElementById('tsuCall');
    if (call) call.addEventListener('click', function (e) { e.preventDefault(); });
    if (window.Pillars) Pillars.wireHandoff('anti-eviction');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
