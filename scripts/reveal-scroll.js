/* After an answer, bring the next question into view.
   Choosing an option can reveal a follow-up question, and on short screens the
   next question often sits under the pinned Back / Continue bar. When the next
   question isn't visible enough, the page scrolls just far enough to show its
   label and first option above the bar. Never scrolls up, never steals focus.
   Respects prefers-reduced-motion. Loaded on every page; does nothing where
   there are no question groups. */
(function () {
  'use strict';
  var BLOCKS = 'main fieldset, main .qgroup, main .field, main .tsu-options';
  function visible(el) { return !!(el && !el.hidden && el.offsetParent !== null && el.getClientRects().length); }
  function blocks() {
    var all = Array.prototype.slice.call(document.querySelectorAll(BLOCKS)).filter(visible);
    /* Outermost blocks only (a .field inside a fieldset is part of that question). */
    return all.filter(function (b) { return !all.some(function (o) { return o !== b && o.contains(b); }); });
  }
  function footerTop() {
    var f = document.querySelector('.step__footer:not([hidden]), .lang-page__footer:not([hidden])');
    if (!f || !visible(f)) return window.innerHeight;
    var r = f.getBoundingClientRect();
    return Math.min(window.innerHeight, r.top);
  }
  function settle(from) {
    var list = blocks(); if (!list.length) return;
    var cur = null;
    list.forEach(function (b) { if (b.contains(from)) cur = b; });
    if (!cur) return;
    var i = list.indexOf(cur), next = list[i + 1]; if (!next) return;
    var r = next.getBoundingClientRect(), limit = footerTop() - 16;
    var want = r.top + Math.min(r.height, 150);          /* label + first option */
    if (want <= limit) return;                            /* already in view */
    var delta = Math.min(want - limit, r.top - 24);      /* never push the next question's top off screen */
    if (delta <= 0) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: delta, behavior: reduce ? 'auto' : 'smooth' });
  }
  function later(t) { setTimeout(function () { settle(t); }, 60); }   /* after the page's own handler reveals anything */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('main .choice-card, main .option-card, main .chip, main [role="radio"], main [role="checkbox"]');
    if (t) later(t);
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('main') && (t.type === 'checkbox' || t.type === 'radio' || t.tagName === 'SELECT')) later(t);
  });
})();
