/* Shared store for the Health insurance answers — one JSON object in
   sessionStorage ('nyc.hi'). Fields (v1.5, content doc "All Content – HART Connector"):
     need      lost | new | renew | info
     coverage  medicaid | essential | chp | qhp | medicare | emergency | employer | unsure   (Renew only)
     access    blind | disability | none        (accommodations; skipped for CCC paths)
     time      morning | afternoon | anytime    (best time to reach you)
     appt      { date: 'YYYY-MM-DD', slot: 9..17 }   (booked phone appointment)
   HIFlow holds the routing:
     Lost Medicaid / Get new / Renew → Accommodations → Review
     Information only, or Renew + Employer-sponsored → Review (Consumer Contact Center)
     After review: blind / low vision or CCC → Best time to reach you → "We'll be in touch"
                   another disability or none → Book a phone appointment → "confirmed"
                   (Skip → Best time to reach you) */
window.HIStore = (function () {
  'use strict';
  var KEY = 'nyc.hi';
  function all() { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function get(k) { var v = all()[k]; return v == null ? '' : v; }
  function set(k, v) {
    var o = all();
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) delete o[k]; else o[k] = v;
    try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  return { all: all, get: get, set: set };
})();

window.HIFlow = (function () {
  'use strict';
  var S = window.HIStore;
  var LABELS = {
    need: { lost: 'I lost my Medicaid and want to re-enroll', 'new': 'Get new health insurance', renew: 'Renew current health insurance', info: 'Information on health insurance only' },
    coverage: { medicaid: 'Medicaid', essential: 'Essential Plan', chp: 'Child Health Plus', qhp: 'Qualified Health Plans', medicare: 'Medicare', emergency: 'Emergency Medicaid', employer: 'Employer-sponsored plan', unsure: 'I\u2019m not sure' },
    access: { blind: 'I\u2019m blind or have low vision', disability: 'I have another disability', none: 'No, none of the above' },
    time: { morning: 'Morning (9 a.m. to 12 p.m.)', afternoon: 'Afternoon (1 p.m. to 4 p.m.)', anytime: 'Anytime' }
  };
  /* Consumer Contact Center paths skip the accommodations question. */
  function skipsAccess(o) { o = o || S.all(); return o.need === 'info' || (o.need === 'renew' && o.coverage === 'employer'); }
  function asksCoverage(o) { o = o || S.all(); return o.need === 'renew'; }
  /* Scheduling is offered to Standard and ABD sites only. */
  function books(o) { o = o || S.all(); return !skipsAccess(o) && (o.access === 'disability' || o.access === 'none'); }
  function total(o) { return skipsAccess(o) ? 3 : 4; }
  function step(page, o) {
    var skip = skipsAccess(o);
    return { 'hi.html': 1, 'hi-access.html': 2, 'hi-review.html': skip ? 2 : 3, 'hi-book.html': 4, 'hi-time.html': skip ? 3 : 4 }[page] || 1;
  }
  function afterNeed(o) { return skipsAccess(o) ? 'hi-review.html' : 'hi-access.html'; }
  function afterReview(o) { return books(o) ? 'hi-book.html' : 'hi-time.html'; }
  /* Segmented progress bar: completed segments up to this page. Re-drawn when an
     answer changes the path (e.g. "Information only" drops a step). */
  function progress(page) {
    var bar = document.querySelector('.step__progress .progress'); if (!bar) return;
    var n = total(), k = Math.min(step(page), n);
    bar.innerHTML = '';
    for (var i = 1; i <= n; i++) { var s = document.createElement('span'); s.className = 'progress__seg' + (i <= k ? ' is-complete' : ''); bar.appendChild(s); }
    bar.setAttribute('aria-valuemax', String(n)); bar.setAttribute('aria-valuenow', String(k)); bar.setAttribute('aria-label', 'Step ' + k + ' of ' + n);
  }
  function phone() {
    var c = {}; try { c = JSON.parse(sessionStorage.getItem('nyc.contact') || '{}'); } catch (e) {}
    var d = String(c.phone || '').replace(/\D/g, '');
    if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : (c.phone || 'your phone number');
  }
  return { LABELS: LABELS, skipsAccess: skipsAccess, asksCoverage: asksCoverage, books: books, total: total, step: step, afterNeed: afterNeed, afterReview: afterReview, progress: progress, phone: phone };
})();

/* Demo schedule for the phone appointment picker (prototype only: the real
   times come from the OHIS scheduler). Weeks start next Monday:
     week 1 open, with Wednesday fully booked ("Next available")
     week 2 fully booked ("Jump to next available week")
     weeks 3–4 open
   3 p.m. always fails on Book now (someone else just took it) to show the
   "Appointment unavailable" pop-up. 'nyc.demo.sched' = 'none' empties every
   week ("No times are available right now"). */
window.HISched = (function () {
  'use strict';
  var WEEKS = 4, SLOTS = [9, 10, 11, 13, 14, 15, 16, 17], TAKEN = 15;
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function firstMonday() {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var add = ((8 - t.getDay()) % 7) || 7;        /* next Monday, never today */
    t.setDate(t.getDate() + add); return t;
  }
  function removed() { try { return JSON.parse(sessionStorage.getItem('nyc.hi.gone') || '[]'); } catch (e) { return []; } }
  function none() { try { return sessionStorage.getItem('nyc.demo.sched') === 'none'; } catch (e) { return false; } }
  /* Open slots for a weekday in week w (0-based) and day index i (0 = Monday). */
  function slots(w, i, dateIso) {
    if (none() || w === 1 || (w === 0 && i === 2)) return [];
    var gone = removed();
    return SLOTS.filter(function (h, j) {
      if ((i + j + w) % 7 === 3 && h !== TAKEN) return false;   /* a few booked slots, so days differ */
      return gone.indexOf(dateIso + ':' + h) === -1;
    });
  }
  function week(w) {
    var m = firstMonday(); m.setDate(m.getDate() + w * 7);
    return DAYS.map(function (name, i) {
      var d = new Date(m); d.setDate(m.getDate() + i);
      var id = iso(d);
      return { iso: id, weekday: name, date: d.getDate(), month: MONTHS[d.getMonth()], slots: slots(w, i, id) };
    });
  }
  function weekHas(w) { return week(w).some(function (d) { return d.slots.length; }); }
  function nextOpenWeek(from) { for (var w = from + 1; w < WEEKS; w++) if (weekHas(w)) return w; return -1; }
  function anyOpen() { for (var w = 0; w < WEEKS; w++) if (weekHas(w)) return true; return false; }
  function range(days) {
    var a = days[0], b = days[days.length - 1];
    return a.month === b.month ? a.month + ' ' + a.date + ' to ' + b.date : a.month + ' ' + a.date + ' to ' + b.month + ' ' + b.date;   /* "to", per the NYC content style guide */
  }
  function hour(h) { var ap = h < 12 ? 'a.m.' : 'p.m.'; var x = h % 12 || 12; return x + ' ' + ap; }
  function span(h) { return hour(h) + ' to ' + hour(h + 1); }
  function longDate(dateIso, year) {
    var d = parse(dateIso);
    return d.toLocaleDateString('en-US', year ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' } : { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function take(dateIso, h) { var g = removed(); g.push(dateIso + ':' + h); try { sessionStorage.setItem('nyc.hi.gone', JSON.stringify(g)); } catch (e) {} }
  return { WEEKS: WEEKS, TAKEN: TAKEN, week: week, weekHas: weekHas, nextOpenWeek: nextOpenWeek, anyOpen: anyOpen, range: range, hour: hour, span: span, longDate: longDate, parse: parse, take: take };
})();
