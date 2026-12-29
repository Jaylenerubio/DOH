/* Copy field: the Copy button puts the value on the clipboard and shows
   "Copied" for a moment. Call buttons (<a class="copy-field__call">) are
   plain tel: links and are left alone. */
(function () {
  'use strict';
  function wire(field) {
    var text = field.querySelector('.copy-field__text');
    var btn = field.querySelector('.copy-field__btn');
    if (!text || !btn || btn.tagName === 'A' || btn.__copy) return;
    btn.__copy = true;
    var timer = null;
    btn.addEventListener('click', function () {
      var value = text.getAttribute('data-copy') || text.textContent.trim();
      function done() {
        btn.textContent = 'Copied'; btn.classList.add('is-copied'); btn.setAttribute('aria-label', 'Copied');
        if (window.A11y && A11y.announce) A11y.announce(value + ' copied');
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-copied'); btn.setAttribute('aria-label', 'Copy ' + value); }, 1400);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(done, done); else done();
    });
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('.copy-field'), wire); }
  window.CopyField = { wire: wire, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
