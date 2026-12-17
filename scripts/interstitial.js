/* Shared interstitial timing: fade in (200ms) → hold (~1s) → fade out (200ms)
   → navigate. Reduced-motion users get the hold with no fades. */
window.Interstitial = (function () {
  'use strict';
  var FADE = 200, HOLD = 1000;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show() {
    var el = document.querySelector('.interstitial');
    if (el) requestAnimationFrame(function () { el.classList.add('is-visible'); });
  }
  /* The page we move to is not a click-through, so a screen reader would not
     announce it. Leave a note; the next page moves focus to its main heading
     (A11y.focusPendingTitle). */
  /* While this screen holds, fetch the next page and its styles, scripts and
     logo so the browser already has them when we navigate. */
  function warm(url) {
    if (!window.fetch || !window.DOMParser) return;
    function pre(href, as) {
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; if (as) l.as = as; document.head.appendChild(l);
    }
    fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      if (!html) return;
      var d = new DOMParser().parseFromString(html, 'text/html');
      pre(url, 'document');
      d.querySelectorAll('link[rel="stylesheet"][href^="styles/"]').forEach(function (n) { pre(n.getAttribute('href'), 'style'); });
      d.querySelectorAll('script[src^="scripts/"]').forEach(function (n) { pre(n.getAttribute('src'), 'script'); });
      d.querySelectorAll('img[src^="assets/"]').forEach(function (n) { pre(n.getAttribute('src'), 'image'); });
    }).catch(function () {});
  }
  /* opts.cover: hand this screen to the next page (dashboard.html) so it opens
     already showing it, builds itself underneath, then dissolves the cover away.
     No fade to white, no half-built page. The text is copied without ids or live-region roles. */
  function go(url, hold, opts) {
    var el = document.querySelector('.interstitial');
    var cover = !!(opts && opts.cover) && !!el;
    try {
      sessionStorage.setItem('nyc.focusTitle', '1');
      if (cover) sessionStorage.setItem('nyc.cover', el.innerHTML.replace(/\s(id|role|aria-live)="[^"]*"/g, ''));
    } catch (e) { cover = false; }
    if (cover) warm(url);
    window.setTimeout(function () {
      if (cover) { window.location.replace(url); return; }
      if (el) el.classList.add('is-leaving');
      window.setTimeout(function () { window.location.replace(url); }, reduce ? 0 : FADE);
    }, hold == null ? HOLD : hold);
  }
  return { show: show, go: go, FADE: FADE, HOLD: HOLD };
})();
