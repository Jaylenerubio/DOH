/* Health insurance — Book a phone appointment (Standard and ABD sites).
   Pick a day in a week, then a 1-hour time on that day (design system:
   Appointment picker; days and times are each one radio group with a radio
   indicator). Edge cases (content doc v1.5):
     a day with no times   → "No times available for …" + Next available
     a week with no times  → "No times available for …" + Jump to next available week
     no times at all       → message; Skip is the only action
     time taken meanwhile  → "Appointment unavailable" pop-up, times refresh
   Book now → confirmation; Skip → best time to reach you. Demo data: HISched. */
(function () {
  'use strict';
  var EVENT_BUSY = '<svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="m480-318-78 79q-9 9-21 9t-21-9q-9-9-9-21.5t9-21.5l78-78-79-78q-9-9-9-21t9-21q9-9 21.5-9t21.5 9l78 78 78-79q9-9 21-9t21 9q9 9 9 21.5t-9 21.5l-78 78 79 78q9 9 9 21t-9 21q-9 9-21.5 9t-21.5-9l-78-78ZM180-80q-24 0-42-18t-18-42v-620q0-24 18-42t42-18h65v-28q0-13.6 9-22.8 9-9.2 23.02-9.2t23.5 9.2Q310-861.6 310-848v28h340v-28q0-13.6 9-22.8 9-9.2 23.02-9.2t23.5 9.2Q715-861.6 715-848v28h65q24 0 42 18t18 42v620q0 24-18 42t-42 18H180Zm0-60h600v-430H180v430Zm0-490h600v-130H180v130Zm0 0v-130 130Z"/></svg>';

  function init() {
    var store = window.HIStore, flow = window.HIFlow, S = window.HISched;
    var daysEl = document.getElementById('days'), bodyEl = document.getElementById('pickerBody');
    var rangeEl = document.getElementById('weekRange'), prev = document.getElementById('prevWeek'), next = document.getElementById('nextWeek');
    var box = document.getElementById('apptBox'), err = document.getElementById('stepError');
    var skip = document.getElementById('skipBtn'), book = document.getElementById('bookBtn');
    var dlg = document.getElementById('unavailable'), dlgBack = document.getElementById('unavailableBack');
    flow.progress('hi-book.html');

    var w = 0, day = null, slot = null, days = [];
    /* Coming back to this page: reopen the booked week, day and time. */
    var saved = store.get('appt');
    if (saved && saved.date) {
      for (var i = 0; i < S.WEEKS; i++) if (S.week(i).some(function (d) { return d.iso === saved.date; })) { w = i; day = saved.date; slot = saved.slot; }
    }

    function arrows() {
      [[prev, w === 0], [next, w === S.WEEKS - 1]].forEach(function (x) {
        if (x[1]) x[0].setAttribute('aria-disabled', 'true'); else x[0].removeAttribute('aria-disabled');
      });
    }
    /* Roving tabindex + arrow keys inside a radio group. */
    function keys(group) {
      group.addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        var items = Array.prototype.slice.call(group.querySelectorAll('[role="radio"]:not([aria-disabled="true"])'));
        var i = items.indexOf(document.activeElement); if (i < 0) return;
        e.preventDefault();
        var n = items[(i + step + items.length) % items.length]; n.focus(); n.click();
      });
    }
    function cur() { return days.filter(function (d) { return d.iso === day; })[0]; }
    function render(focusSel) {
      days = S.week(w);
      var open = days.filter(function (d) { return d.slots.length; });
      if (!S.anyOpen()) { day = null; slot = null; }
      else if (!open.length) { day = null; slot = null; }
      else if (!cur()) { day = open[0].iso; slot = null; }
      rangeEl.textContent = S.range(days);
      rangeEl.setAttribute('aria-label', 'Week of ' + S.range(days).replace('\u2013', ' to '));
      arrows();

      /* Days */
      daysEl.innerHTML = '';
      var weekOpen = open.length > 0;
      days.forEach(function (d) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'picker__day'; b.setAttribute('role', 'radio');
        var on = d.iso === day;
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.setAttribute('aria-label', d.weekday + ', ' + d.month + ' ' + d.date + (d.slots.length ? '' : ', no times available'));
        if (!weekOpen) b.setAttribute('aria-disabled', 'true');
        b.tabIndex = on || (!day && d === days[0]) ? 0 : -1;
        b.innerHTML = '<span class="picker__day-week" aria-hidden="true">' + d.weekday.slice(0, 3) + '</span><span class="picker__day-date" aria-hidden="true">' + d.date + '</span>';
        b.addEventListener('click', function () {
          if (b.getAttribute('aria-disabled') === 'true') return;
          if (day !== d.iso) { day = d.iso; slot = null; }
          A11y.clearStepError(err); render('.picker__day[aria-checked="true"]');
        });
        daysEl.appendChild(b);
      });

      /* Times or a message */
      bodyEl.innerHTML = '';
      var c = cur();
      if (!S.anyOpen()) {
        bodyEl.appendChild(msg('No times are available right now. An NYC Health enrollment counselor will call you within 3 business days, often sooner.'));
      } else if (!weekOpen) {
        var nw = S.nextOpenWeek(w);
        var m = msg('No times available for ' + S.range(days) + '.');
        if (nw > -1) {
          var j = linkBtn('Jump to next available week', function () { w = nw; day = null; slot = null; render('.picker__day[aria-checked="true"]'); });
          m.querySelector('.picker__msg-text').appendChild(document.createElement('br'));
          m.querySelector('.picker__msg-text').appendChild(j);
        }
        bodyEl.appendChild(m);
      } else if (c && !c.slots.length) {
        var after = days.filter(function (d) { return d.iso > c.iso && d.slots.length; })[0] || open[0];
        var m2 = msg('No times available for ' + c.weekday + ', ' + c.month + ' ' + c.date + '.');
        var t = m2.querySelector('.picker__msg-text');
        t.appendChild(document.createElement('br'));
        t.appendChild(document.createTextNode('Next available: '));
        t.appendChild(linkBtn(after.weekday + ', ' + after.month + ' ' + after.date, function () { day = after.iso; slot = null; render('.picker__day[aria-checked="true"]'); }));
        bodyEl.appendChild(m2);
      } else if (c) {
        var label = document.createElement('p');
        label.className = 'picker__label'; label.id = 'timesLabel';
        label.textContent = '1-hour appointments on ' + c.weekday + ', ' + c.month + ' ' + c.date;
        var grid = document.createElement('div');
        grid.className = 'picker__times'; grid.setAttribute('role', 'radiogroup'); grid.setAttribute('aria-labelledby', 'timesLabel');
        c.slots.forEach(function (h, i) {
          var s = document.createElement('button');
          s.type = 'button'; s.className = 'choice-card picker__slot'; s.setAttribute('role', 'radio');
          s.setAttribute('aria-checked', h === slot ? 'true' : 'false');
          s.tabIndex = h === slot || (slot == null && i === 0) ? 0 : -1;
          s.textContent = S.hour(h);
          s.addEventListener('click', function () { slot = h; A11y.clearStepError(err); render('.picker__slot[aria-checked="true"]'); showBox(); });
          grid.appendChild(s);
        });
        keys(grid);
        bodyEl.appendChild(label); bodyEl.appendChild(grid);
      }

      /* Your appointment */
      if (c && slot != null && c.slots.indexOf(slot) > -1) {
        document.getElementById('apptDay').textContent = S.longDate(c.iso);
        document.getElementById('apptTime').textContent = S.span(slot);
        box.hidden = false;
      } else { box.hidden = true; if (c && c.slots.indexOf(slot) === -1) slot = null; }

      /* Nothing to book anywhere: Skip is the only action, and it leads. */
      var noneLeft = !S.anyOpen();
      book.hidden = noneLeft;
      skip.className = 'btn ' + (noneLeft ? 'btn--primary' : 'btn--secondary');

      if (focusSel) { var f = document.querySelector(focusSel); if (f) f.focus(); }
    }
    /* After a time is chosen, bring "Your appointment" into view above the pinned footer. */
    function showBox() {
      if (box.hidden) return;
      setTimeout(function () {
        var f = document.querySelector('.step__footer'), limit = (f ? f.getBoundingClientRect().top : innerHeight) - 16;
        var r = box.getBoundingClientRect(); if (r.bottom <= limit) return;
        var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: r.bottom - limit, behavior: reduce ? 'auto' : 'smooth' });
      }, 30);
    }
    function msg(text) {
      var d = document.createElement('div'); d.className = 'picker__msg';
      d.innerHTML = '<span class="picker__msg-icon">' + EVENT_BUSY + '</span><p class="picker__msg-text"></p>';
      d.querySelector('.picker__msg-text').textContent = text;
      return d;
    }
    function linkBtn(text, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'link-btn'; b.textContent = text;
      b.addEventListener('click', fn); return b;
    }
    keys(daysEl);
    prev.addEventListener('click', function () { if (w > 0) { w--; day = null; slot = null; render(); } });
    next.addEventListener('click', function () { if (w < S.WEEKS - 1) { w++; day = null; slot = null; render(); } });
    daysEl.addEventListener('keydown', function (e) {
      if (e.key === 'PageUp' && w > 0) { e.preventDefault(); w--; day = null; slot = null; render('.picker__day[aria-checked="true"]'); }
      if (e.key === 'PageDown' && w < S.WEEKS - 1) { e.preventDefault(); w++; day = null; slot = null; render('.picker__day[aria-checked="true"]'); }
    });
    render();

    book.addEventListener('click', function () {
      var c = cur();
      if (!c || slot == null) { A11y.stepError(err, 'Choose a day and time, or select Skip.'); var f = document.querySelector('.picker__slot, .picker__day:not([aria-disabled="true"])'); if (f) f.focus(); return; }
      if (slot === S.TAKEN) {   /* demo: someone booked this time first */
        S.take(c.iso, slot); slot = null;
        if (dlg.showModal) dlg.showModal(); else { alert('Appointment unavailable. The time you selected is no longer available. Please choose a different time.'); render(); }
        return;
      }
      store.set('appt', { date: c.iso, slot: slot });
      store.set('time', '');
      window.location.href = 'hi-booked.html';
    });
    dlgBack.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () { render(); var l = document.getElementById('timesLabel'); var f = document.querySelector('.picker__slot'); if (f) f.focus(); else if (l) l.focus(); });
    skip.addEventListener('click', function () { store.set('appt', ''); window.location.href = 'hi-time.html'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
