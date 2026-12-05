/* Tax credits — results pages. Eligible / maybe / claimed: "File now" opens GetYourRefund (a link in the
   page). Ineligible: records the outcome. */
(function () {
  'use strict';
  function init() {
    var key = 'tax-credits';
    var inel = /eitc-ineligible/.test(location.pathname);
    Pillars.markCompleted(key); Pillars.markOutcome(key, inel ? 'ineligible' : 'eligible');
    var home = 'dashboard.html';
    Array.prototype.forEach.call(document.querySelectorAll('#nextPillarBtn, #recordBtn'), function (b) {
      b.addEventListener('click', function () { window.location.href = home; });
    });
    /* "File now" is the footer's one button; "Back to dashboard" moves above the title (see Pillars.addBackLink). */
    var rec = document.getElementById('recordBtn');
    if (rec && !inel && Pillars.addBackLink) { rec.hidden = true; Pillars.addBackLink(); }
    /* Not eligible: no partner action, so the top-left link is the only control and the footer goes. */
    if (inel && Pillars.addBackLink) {
      Pillars.addBackLink();
      var nb = document.getElementById('nextPillarBtn'), ft = nb && nb.closest('.step__footer');
      if (ft) ft.hidden = true;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
