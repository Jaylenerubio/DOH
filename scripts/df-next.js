/* Dollar For intake — "What's next" (terminal step).
   - Fills [HOSPITAL NAME] from the shared store.
   - Chains to the next selected pillar (Pillars.wireHandoff).
   - "Open client record" has no destination yet. */
(function () {
  'use strict';
  function init() {
    var hospital = window.DFStore ? DFStore.get('hospital') : '';
    if (hospital) Array.prototype.forEach.call(document.querySelectorAll('[data-hospital]'), function (el) { el.textContent = hospital; });
    /* Demo PIN for the Dollar For application (the real one comes from Dollar For).
       Same key the dashboard card reads, so both show the same PIN. */
    var pin = ''; try { pin = sessionStorage.getItem('nyc.df.pin') || ''; if (!pin) { pin = String(1000 + Math.floor(Math.random() * 9000)); sessionStorage.setItem('nyc.df.pin', pin); } } catch (e) { pin = '2109'; }
    var pinEl = document.getElementById('dfPin');
    if (pinEl) { pinEl.textContent = pin; pinEl.setAttribute('data-copy', pin); var b = pinEl.parentNode.querySelector('.copy-field__btn'); if (b) b.setAttribute('aria-label', 'Copy PIN ' + pin); }
    if (window.Pillars) Pillars.wireHandoff('hospital-bills');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
