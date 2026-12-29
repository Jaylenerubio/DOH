/* =========================================================================
   DEMO SITE ONLY. Not part of the product.
   A thin bar on every page that says this is the demo site and offers
   "Skip to dashboard": it loads a sample client (Ana Lopez, Hospital bills
   already sent) and opens the dashboard, so QA doesn't have to go through
   onboarding every time. All data is fake and lives in this tab only.
   ========================================================================= */
(function () {
  'use strict';
  var ANA = { firstName: 'Ana', lastName: 'Lopez', dob: '03/15/1988', zip: '10457', phone: '917-555-2222', email: 'ana@example.com' };
  function set(k, v) { try { sessionStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} }
  function seed() {
    try { sessionStorage.clear(); } catch (e) {}
    set('nyc.channel', 'self'); set('nyc.language', 'en'); set('nyc.contact', ANA); set('nyc.contactMethod', 'text');
    set('nyc.recordId', 'NYC-2026-104877');
    set('nyc.programs', ['hospital-bills', 'financial-help']);
    set('nyc.completed', ['hospital-bills']);
    set('nyc.completed.hospital-bills', new Date(Date.now() - 3 * 864e5).toISOString());
    set('nyc.df', { hospital: 'NYC Health + Hospitals/Bellevue', billMonth: 'August', billYear: '2026', amount: '3,240', household: '3', state: 'New York', city: 'New York' });
    set('nyc.df.pin', '2109');
  }
  var CSS = '.demo-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;padding:6px 16px;background:#191919;color:#fff;font:400 14px/20px "Public Sans",system-ui,sans-serif}' +
    '.demo-bar__label{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}' +
    '.demo-bar__dot{width:8px;height:8px;border-radius:50%;background:#F2C94C}' +
    '.demo-bar button{min-height:32px;padding:0;border:0;background:none;color:#fff;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.demo-bar button:focus-visible{outline:2px solid #F2C94C;outline-offset:2px;border-radius:2px}';
  function init() {
    if (document.querySelector('.demo-bar')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var bar = document.createElement('aside');
    bar.className = 'demo-bar'; bar.setAttribute('aria-label', 'Demo site');
    bar.innerHTML = '<span class="demo-bar__label"><span class="demo-bar__dot" aria-hidden="true"></span>Demo site &middot; sample data</span><button type="button">Skip to dashboard</button>';
    var skip = document.querySelector('.skip-link, .nyco-skip-link, a[href="#main"], a[href="#main-content"]');
    if (skip && skip.parentNode === document.body) skip.insertAdjacentElement('afterend', bar); else document.body.insertBefore(bar, document.body.firstChild);
    bar.querySelector('button').addEventListener('click', function () { seed(); window.location.href = '/dashboard.html'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
