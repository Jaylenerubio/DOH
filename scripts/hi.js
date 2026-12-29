/* Health insurance — question pages (hi.html, hi-access.html, hi-time.html).
   Single-select choice cards saved to HIStore. On hi.html "Renew current
   health insurance" reveals "What kind of health insurance do you currently
   have?". The progress bar follows the path the answers set (HIFlow). */
(function () {
  'use strict';
  /* Vercel serves clean URLs (/hi, not /hi.html): normalise to the file name. */
  function page() { var p = (location.pathname.split('/').pop() || 'hi').replace(/\.html$/, ''); return p + '.html'; }
  function init() {
    var store = window.HIStore, flow = window.HIFlow, here = page();
    var groups = Array.prototype.slice.call(document.querySelectorAll('.qgroup'));
    var cont = document.getElementById('continueBtn'), back = document.getElementById('backBtn');
    if (!groups.length || !cont) return;
    function list(g) { return g.querySelector('.qgroup__list, .qgroup__chips, .qgroup__row'); }
    function sync() {
      var cov = document.querySelector('.qgroup[data-field="coverage"]');
      if (cov) {
        var show = flow.asksCoverage();
        cov.hidden = !show;
        if (!show && store.get('coverage')) { store.set('coverage', ''); restore(); }
      }
      flow.progress(here);
    }
    function restore() {
      groups.forEach(function (g) {
        var v = store.get(g.getAttribute('data-field'));
        Array.prototype.forEach.call(g.querySelectorAll('.choice-card'), function (c) {
          c.setAttribute('aria-checked', v && c.getAttribute('data-value') === v ? 'true' : 'false');
        });
      });
    }
    groups.forEach(function (g) {
      var field = g.getAttribute('data-field');
      var cards = Array.prototype.slice.call(g.querySelectorAll('.choice-card'));
      cards.forEach(function (c) {
        c.addEventListener('click', function () {
          var wasHidden = (function () { var cov = document.querySelector('.qgroup[data-field="coverage"]'); return cov && cov.hidden; })();
          cards.forEach(function (x) { x.setAttribute('aria-checked', x === c ? 'true' : 'false'); });
          store.set(field, c.getAttribute('data-value'));
          A11y.clearGroupError(list(g));
          sync();
          /* Revealed follow-up: say so, so a screen reader user knows there's one more question. */
          var cov = document.querySelector('.qgroup[data-field="coverage"]');
          if (field === 'need' && cov && wasHidden && !cov.hidden && A11y.announce) A11y.announce('One more question below.');
        });
      });
    });
    restore(); sync();
    window.addEventListener('pageshow', function () { restore(); sync(); });

    cont.addEventListener('click', function () {
      var first = null;
      groups.forEach(function (g) {
        if (g.hidden) return;
        if (!store.get(g.getAttribute('data-field'))) { A11y.groupError(list(g), 'Selection required'); if (!first) first = list(g).querySelector('.choice-card'); }
        else A11y.clearGroupError(list(g));
      });
      if (first) { first.focus(); return; }
      if (here === 'hi.html') window.location.href = flow.afterNeed();
      else if (here === 'hi-access.html') window.location.href = 'hi-review.html';
      else if (here === 'hi-time.html') { store.set('appt', ''); window.location.href = 'hi-next.html'; }
    });
    if (back) back.addEventListener('click', function () {
      if (history.length > 1) history.back(); else window.location.href = here === 'hi.html' ? 'dashboard.html' : 'hi.html';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
