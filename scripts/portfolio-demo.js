/* =========================================================================
   PORTFOLIO BUILD ONLY (branch "portfolio"). Not part of the product.
   Adds a thin bar to every page so someone clicking through the prototype
   (e.g. inside a Framer embed) can:
     - see it is a prototype with sample data
     - skip onboarding and land on a sample client's dashboard
     - jump straight to the edge cases (sign-in codes, de-duplication,
       appointment booking)
   and shows a hint on code screens: any 6 digits work, 000000 is wrong.
   All data is fake and lives in sessionStorage for this tab only.
   ========================================================================= */
(function () {
  'use strict';
  var DEMO = { firstName: 'Ana', lastName: 'Lopez', dob: '03/15/1988', zip: '10457', phone: '917-555-2222', email: 'ana@example.com' };
  var NEW = { firstName: 'Jordan', lastName: 'Rivera', dob: '07/02/1991', zip: '11226', phone: '646-555-0142', email: '' };
  function set(k, v) { try { sessionStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} }
  function clear() { try { sessionStorage.clear(); } catch (e) {} }
  function go(p) { window.location.href = '/' + p; }

  /* A sample client with one program already sent (Hospital bills). */
  function seedClient() {
    clear();
    set('nyc.channel', 'self'); set('nyc.language', 'en'); set('nyc.contact', DEMO); set('nyc.contactMethod', 'text');
    set('nyc.recordId', 'NYC-2026-104877');
    set('nyc.programs', ['hospital-bills', 'financial-help']);
    set('nyc.completed', ['hospital-bills']);
    set('nyc.completed.hospital-bills', new Date(Date.now() - 3 * 864e5).toISOString());
    set('nyc.df', { hospital: 'NYC Health + Hospitals/Bellevue', billMonth: 'August', billYear: '2026', amount: '3,240', household: '3', state: 'New York', city: 'New York' });
    set('nyc.df.pin', '2109');
  }
  function seedNew() { clear(); set('nyc.channel', 'self'); set('nyc.language', 'en'); set('nyc.contact', NEW); }
  /* Health insurance answers that lead to booking (Standard site). */
  function seedBooking() { seedClient(); set('nyc.hi', { need: 'new', access: 'none' }); }

  var CASES = [
    { group: 'Text-message code' },
    { t: 'Wrong code', d: 'Enter 000000 to see the tries left.', run: function () { seedNew(); go('verify.html'); } },
    { t: 'Expired code', d: 'Enter any 6 digits. The code is already past its 5 minutes.', run: function () { seedNew(); go('verify.html?demo=expired'); } },
    { t: 'Locked out after 5 tries', d: 'A 1-hour countdown.', run: function () { seedNew(); set('nyc.lockedUntil', String(Date.now() + 3600e3)); go('locked.html'); } },
    { t: 'Wait to resend', d: 'Resend opens after 0:30.', run: function () { seedNew(); go('verify.html'); } },
    { group: 'Accounts' },
    { t: 'Returning number', d: 'A new sign-up with a number we know: Welcome back, or Not you? Create an account.', run: function () { clear(); set('nyc.channel', 'self'); set('nyc.language', 'en'); set('nyc.contact', DEMO); go('returning.html'); } },
    { t: 'Number already linked', d: 'They chose Create an account but kept the same number. Select Continue.', run: function () { clear(); set('nyc.channel', 'self'); set('nyc.language', 'en'); set('nyc.contact', DEMO); set('nyc.dedupSeen', '1'); go('contact.html'); } },
    { t: 'Sign in with no account', d: 'Enter any name other than Ana Lopez, then select Continue.', run: function () { clear(); set('nyc.language', 'en'); go('signin.html'); } },
    { group: 'Health insurance appointment' },
    { t: 'Day with no times', d: 'Wednesday in the first week. Shows the next available day.', run: function () { seedBooking(); go('hi-book.html'); } },
    { t: 'Week with no times', d: 'Go to the second week. Jump to the next available week.', run: function () { seedBooking(); go('hi-book.html'); } },
    { t: 'Time just taken', d: 'Pick 3 p.m., then Book now.', run: function () { seedBooking(); go('hi-book.html'); } },
    { t: 'No times at all', d: 'Skip is the only way forward.', run: function () { seedBooking(); set('nyc.demo.sched', 'none'); go('hi-book.html'); } }
  ];

  var CSS = '' +
    '.pf-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;padding:6px 16px;background:#191919;color:#fff;font:400 14px/20px "Public Sans",system-ui,sans-serif}' +
    '.pf-bar__label{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}' +
    '.pf-bar__dot{width:8px;height:8px;border-radius:50%;background:#F2C94C;flex:0 0 auto}' +
    '.pf-bar__actions{display:flex;gap:4px 16px;flex-wrap:wrap}' +
    '.pf-bar button{min-height:32px;padding:0;border:0;background:none;color:#fff;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.pf-bar button:focus-visible,.pf-sheet button:focus-visible{outline:2px solid #F2C94C;outline-offset:2px;border-radius:2px}' +
    '.pf-sheet{width:min(calc(100vw - 32px),440px);max-height:calc(100dvh - 48px);padding:24px;border:0;border-radius:24px;color:#191919;font:400 16px/24px "Public Sans",system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.2)}' +
    '.pf-sheet::backdrop{background:rgba(0,0,0,.45)}' +
    '.pf-sheet__head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}' +
    '.pf-sheet h2{margin:0;font:600 22px/30px "Public Sans",system-ui,sans-serif}' +
    '.pf-sheet__close{flex:0 0 auto;width:44px;height:44px;margin:-8px -8px 0 0;border:0;border-radius:50%;background:#F4F4F4;cursor:pointer;display:grid;place-items:center}' +
    '.pf-sheet__intro{margin:8px 0 0;color:#565656}' +
    '.pf-sheet h3{margin:20px 0 8px;font:600 14px/20px "Public Sans",system-ui,sans-serif;color:#565656;text-transform:uppercase;letter-spacing:.04em}' +
    '.pf-sheet ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
    '.pf-case{display:block;width:100%;padding:12px 16px;border:1px solid #8A8A8A;border-radius:12px;background:#fff;text-align:start;font:inherit;color:inherit;cursor:pointer}' +
    '.pf-case:hover{background:#F4F4F4}' +
    '.pf-case strong{display:block;font-weight:600}' +
    '.pf-case span{display:block;color:#565656;font-size:14px;line-height:20px}' +
    '.pf-embedded .pf-bar{padding-top:18px}' +
    '.pf-hint{margin:8px 0 0;padding:8px 12px;border:1px dashed #8A8A8A;border-radius:8px;background:#FFFBEA;font:400 14px/20px "Public Sans",system-ui,sans-serif;color:#191919}';

  function el(tag, attrs, html) { var n = document.createElement(tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; }

  function sheet() {
    var d = el('dialog', { 'class': 'pf-sheet', 'aria-labelledby': 'pfTitle' });
    var html = '<div class="pf-sheet__head"><h2 id="pfTitle">Try an edge case</h2><button class="pf-sheet__close" type="button" aria-label="Close"><svg width="24" height="24" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M480-438 270-228q-9 9-21 9t-21-9q-9-9-9-21t9-21l210-210-210-210q-9-9-9-21t9-21q9-9 21-9t21 9l210 210 210-210q9-9 21-9t21 9q9 9 9 21t-9 21L522-480l210 210q9 9 9 21t-9 21q-9 9-21 9t-21-9L480-438Z"/></svg></button></div>' +
      '<p class="pf-sheet__intro">Each one opens the screen with sample data. Nothing here is real.</p>';
    var open = false;
    CASES.forEach(function (c, i) {
      if (c.group) { if (open) html += '</ul>'; html += '<h3>' + c.group + '</h3><ul>'; open = true; return; }
      html += '<li><button class="pf-case" type="button" data-case="' + i + '"><strong>' + c.t + '</strong><span>' + c.d + '</span></button></li>';
    });
    html += '</ul>';
    d.innerHTML = html;
    d.querySelector('.pf-sheet__close').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-case]'); if (b) { CASES[+b.getAttribute('data-case')].run(); return; }
      if (e.target === d) d.close();   /* click on the backdrop */
    });
    return d;
  }

  function init() {
    if (document.querySelector('.pf-bar')) return;
    var style = el('style', {}); style.textContent = CSS; document.head.appendChild(style);
    /* Inside the portfolio embed (a rounded phone frame), give the bar room below the frame's corners. */
    var embedded = false; try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
    if (embedded) document.documentElement.classList.add('pf-embedded');
    var bar = el('aside', { 'class': 'pf-bar', 'aria-label': 'Prototype controls' },
      '<span class="pf-bar__label"><span class="pf-bar__dot" aria-hidden="true"></span>Prototype &middot; sample data</span>' +
      '<span class="pf-bar__actions"><button type="button" data-pf="dash">Skip to dashboard</button><button type="button" data-pf="cases" aria-haspopup="dialog">Try an edge case</button></span>');
    var skip = document.querySelector('.skip-link, .nyco-skip-link, a[href="#main"], a[href="#main-content"]');
    if (skip && skip.parentNode === document.body) skip.insertAdjacentElement('afterend', bar); else document.body.insertBefore(bar, document.body.firstChild);
    var d = sheet(); document.body.appendChild(d);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pf]'); if (!b) return;
      if (b.getAttribute('data-pf') === 'dash') { seedClient(); go('dashboard.html'); }
      else if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    });

    /* Code screens: say how the demo code works. */
    var code = document.getElementById('code');
    if (code && code.classList.contains('signin__code')) {
      var hint = el('p', { 'class': 'pf-hint', id: 'pfHint' }, '<strong>Demo:</strong> enter any 6 digits. 000000 is a wrong code.');
      var lab = code.closest('label') || code;
      lab.insertAdjacentElement('afterend', hint);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
