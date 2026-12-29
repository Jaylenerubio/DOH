/* Health insurance — Review your information. Rows follow the path:
   "What kind of health insurance…" only for Renew; "Do you need any
   accommodations?" unless the answers route to the Consumer Contact Center.
   Edits stay on this page (Edit → Done, review-edit.js); a row revealed by an
   edit shows "Needs an answer". Continue → scheduler or best time to reach you. */
(function () {
  'use strict';
  var IDS = ['need', 'coverage', 'access'];
  function init() {
    var store = window.HIStore, flow = window.HIFlow;
    function row(id) { return document.querySelector('[data-row="' + id + '"]'); }
    function sync() {
      var o = store.all();
      var showCov = flow.asksCoverage(o), showAcc = !flow.skipsAccess(o);
      if (!showCov && o.coverage) store.set('coverage', '');
      row('coverage').hidden = !showCov;
      row('access').hidden = !showAcc;
      [['coverage', showCov], ['access', showAcc]].forEach(function (x) {
        var el = document.getElementById(x[0]);
        if (!x[1]) { el.value = ''; A11y.clearGroupError(el); }
        else if (!el.value && document.querySelector('.review-card.is-editing, .review-card[data-editing]')) A11y.groupError(el, 'Needs an answer');
      });
      flow.progress('hi-review.html');
    }
    IDS.forEach(function (id) {
      var el = document.getElementById(id);
      el.value = store.get(id);
      el.addEventListener('change', function () { store.set(id, el.value); if (el.value) A11y.clearGroupError(el); sync(); });
    });
    sync();

    var back = document.getElementById('backBtn');
    if (back) back.addEventListener('click', function () {
      if (history.length > 1) history.back(); else window.location.href = 'hi.html';
    });
    var cont = document.getElementById('continueBtn');
    if (cont) cont.addEventListener('click', function () {
      if (cont.getAttribute('aria-disabled') === 'true') return;
      var missing = IDS.filter(function (id) { return !row(id).hidden && !document.getElementById(id).value; });
      IDS.forEach(function (id) { A11y.clearGroupError(document.getElementById(id)); });
      if (missing.length) {
        missing.forEach(function (id) { A11y.groupError(document.getElementById(id), 'Selection required'); });
        document.getElementById(missing[0]).focus(); return;
      }
      window.location.href = flow.afterReview();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
