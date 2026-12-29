/* Health insurance hand-offs (content doc v1.5):
     hi-next.html   — "We'll be in touch" (no appointment, or Consumer Contact Center)
     hi-booked.html — "Your phone appointment is confirmed"
   Fills the client's phone number and the booked appointment, builds the
   Add to calendar links (Google, Outlook, Apple .ics), and marks the program
   sent (Pillars.wireHandoff → "Back to dashboard" link on top, no footer). */
(function () {
  'use strict';
  function pad(n) { return ('0' + n).slice(-2); }
  function init() {
    var store = window.HIStore, flow = window.HIFlow, S = window.HISched;
    Array.prototype.forEach.call(document.querySelectorAll('[data-phone]'), function (el) { el.textContent = flow.phone(); });

    var appt = store.get('appt');
    var booked = document.querySelector('.hi-booked');
    if (booked) {
      /* Opened without a booking (e.g. a stale link): show "We'll be in touch" instead. */
      if (!appt || !appt.date) { window.location.replace('hi-next.html' + location.search); return; }
      document.getElementById('apptDate').textContent = S.longDate(appt.date, true);
      document.getElementById('apptStart').textContent = S.hour(appt.slot);

      var d = S.parse(appt.date), y = d.getFullYear(), m = pad(d.getMonth() + 1), dd = pad(d.getDate());
      var start = y + m + dd + 'T' + pad(appt.slot) + '0000', end = y + m + dd + 'T' + pad(appt.slot + 1) + '0000';
      var title = 'Phone appointment with an NYC Health enrollment counselor';
      var details = 'An NYC Health enrollment counselor will call you at ' + flow.phone() + '. To reschedule or cancel, call 866-INSURED (866-467-8733).';
      var isoStart = y + '-' + m + '-' + dd + 'T' + pad(appt.slot) + ':00:00', isoEnd = y + '-' + m + '-' + dd + 'T' + pad(appt.slot + 1) + ':00:00';
      document.getElementById('calGoogle').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) +
        '&dates=' + start + '/' + end + '&ctz=America/New_York&details=' + encodeURIComponent(details) + '&location=' + encodeURIComponent('Phone call');
      document.getElementById('calOutlook').href = 'https://outlook.live.com/calendar/0/deeplink/compose?subject=' + encodeURIComponent(title) +
        '&startdt=' + encodeURIComponent(isoStart) + '&enddt=' + encodeURIComponent(isoEnd) + '&body=' + encodeURIComponent(details) + '&location=' + encodeURIComponent('Phone call');
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NYC Health//HART Connector prototype//EN', 'BEGIN:VEVENT',
        'UID:' + appt.date + '-' + appt.slot + '@hart-connector.prototype', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
        'DTSTART;TZID=America/New_York:' + start, 'DTEND;TZID=America/New_York:' + end,
        'SUMMARY:' + title, 'DESCRIPTION:' + details.replace(/,/g, '\\,'), 'LOCATION:Phone call', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      document.getElementById('calApple').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);

      var btn = document.getElementById('calBtn'), menu = document.getElementById('calMenu');
      function close(focusBtn) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focusBtn) btn.focus(); }
      btn.addEventListener('click', function () {
        var open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) menu.querySelector('a').focus();
      });
      menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) setTimeout(function () { close(false); }, 0); });
      document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.cal-add')) close(false); });
    }
    if (window.Pillars) Pillars.wireHandoff('medicaid');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
