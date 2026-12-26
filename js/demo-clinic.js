/* ============================================================
   ZAI LABS — Clinic booking demo
   Runs only in the visitor's browser. Every booking is sample data
   made here, and nothing typed is sent anywhere.
   ============================================================ */
(function () {
  'use strict';
  var app = document.getElementById('clinicDemo');
  if (!app) return;

  var STORE = 'zl-clinic-demo';
  var SERVICES = [
    { id: 'gen', name: 'General check-up', mins: 20 },
    { id: 'den', name: 'Dental check-up', mins: 30 },
    { id: 'phy', name: 'Physiotherapy', mins: 30 },
    { id: 'spe', name: 'Speech therapy', mins: 30 },
    { id: 'ski', name: 'Skin consultation', mins: 20 }
  ];
  var SLOTS = ['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'];
  var STATUS = ['Booked', 'Arrived', 'Done', 'Missed', 'Cancelled'];
  var NAMES = ['Anitha R.', 'Suresh K.', 'Farah S.', 'Vikram T.', 'Lakshmi P.', 'Joseph M.', 'Divya N.', 'Ravi B.', 'Meena G.', 'Imran A.',
    'Kavya D.', 'Harish V.', 'Sunita J.', 'Arjun C.', 'Padma L.', 'Naveen Y.', 'Rekha S.', 'Tarun W.'];

  /* ---------- dates ---------- */
  function iso(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function date(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function say(s, opts) { return date(s).toLocaleDateString('en-IN', opts); }
  function longDay(s) { return say(s, { weekday: 'long', day: 'numeric', month: 'long' }); }
  function clock(t) {
    var h = +t.slice(0, 2);
    return (h % 12 || 12) + ':' + t.slice(3) + (h < 12 ? ' am' : ' pm');
  }
  function openDays() {
    var out = [], d = new Date();
    d.setHours(0, 0, 0, 0);
    while (out.length < 6) {
      if (d.getDay() !== 0) out.push(iso(d));   // closed on Sunday
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  function isPast(day, time) {
    var now = new Date(), today = iso(now);
    return day < today || (day === today && time <= ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2));
  }

  /* ---------- data ---------- */
  var DAYS = openDays();
  var db;
  function service(id) { return SERVICES.filter(function (s) { return s.id === id; })[0]; }
  function sample() {
    var seed = 7, id = 1040, rows = [];
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    DAYS.forEach(function (day, n) {
      SERVICES.forEach(function (s, k) {
        SLOTS.forEach(function (t) {
          if (rnd() > 0.34 - n * 0.045 - k * 0.02) return;
          var past = isPast(day, t);
          rows.push({ id: ++id, day: day, time: t, svc: s.id, name: NAMES[Math.floor(rnd() * NAMES.length)],
            phone: String(1000 + Math.floor(rnd() * 9000)), status: past ? (rnd() < 0.88 ? 'Done' : 'Missed') : 'Booked' });
        });
      });
    });
    return { from: DAYS[0], next: id + 1, rows: rows };
  }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(db)); } catch (e) {} }
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(STORE));
      if (s && s.from === DAYS[0] && Array.isArray(s.rows)) return s;
    } catch (e) {}
    return sample();
  }
  function taken(svc, day, time) {
    return db.rows.some(function (b) { return b.svc === svc && b.day === day && b.time === time && b.status !== 'Cancelled'; });
  }

  /* ---------- small helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  }
  function put(parent, child) { parent.appendChild(child); return child; }

  /* ============================================================
     PATIENT APP
     ============================================================ */
  var phone = app.querySelector('.cd-screen');
  var pick;
  function resetPick() { pick = { step: 'service', svc: '', day: '', time: '', name: '', phone: '', done: null }; }

  function drawPhone(moveFocus) {
    phone.textContent = '';
    var steps = { service: chooseService, time: chooseTime, details: enterDetails, done: confirmed };
    var title = steps[pick.step]();
    phone.scrollTop = 0;
    if (moveFocus) title.focus({ preventScroll: true });
  }
  function go(step) { pick.step = step; drawPhone(true); }
  function screenHead(text, back) {
    var h = el('h3', 'cd-title', text);
    h.tabIndex = -1;
    if (back) put(phone, button('cd-back', 'Back', function () { go(back); }));
    return put(phone, h);
  }

  function chooseService() {
    var h = screenHead('What do you need?');
    var list = put(phone, el('ul', 'cd-services'));
    SERVICES.forEach(function (s) {
      var b = button('', '', function () {
        pick.svc = s.id;
        pick.time = '';
        pick.day = DAYS.filter(function (d) { return SLOTS.some(function (t) { return !isPast(d, t) && !taken(s.id, d, t); }); })[0] || DAYS[0];
        go('time');
      });
      add(b, el('strong', '', s.name), el('span', '', s.mins + ' minutes'));
      add(list, add(el('li'), b));
    });
    return h;
  }

  function chooseTime() {
    var h = screenHead('Pick a day and time', 'service');
    put(phone, el('p', 'cd-sub', service(pick.svc).name + ', ' + service(pick.svc).mins + ' minutes'));
    var days = put(phone, el('div', 'cd-days'));
    days.setAttribute('role', 'group');
    days.setAttribute('aria-label', 'Day');
    var times = put(phone, el('div', 'cd-times'));
    DAYS.forEach(function (d) {
      var b = button('', '', function () {
        pick.day = d;
        pick.time = '';
        days.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        drawTimes();
      });
      b.setAttribute('aria-pressed', String(d === pick.day));
      b.setAttribute('aria-label', longDay(d));
      add(b, el('span', '', say(d, { weekday: 'short' })), el('strong', '', say(d, { day: 'numeric' })));
      add(days, b);
    });
    function drawTimes() {
      times.textContent = '';
      [['Morning', '00', '13'], ['Evening', '13', '24']].forEach(function (part) {
        put(times, el('h4', '', part[0]));
        var row = put(times, el('div', 'cd-slots'));
        SLOTS.filter(function (t) { return t >= part[1] && t < part[2]; }).forEach(function (t) {
          var b = button('', clock(t), function () { pick.time = t; go('details'); });
          if (isPast(pick.day, t) || taken(pick.svc, pick.day, t)) {
            b.disabled = true;
            b.setAttribute('aria-label', clock(t) + ', not available');
          }
          add(row, b);
        });
      });
    }
    drawTimes();
    return h;
  }

  function enterDetails() {
    var h = screenHead('Your details', 'time');
    put(phone, el('p', 'cd-sub', service(pick.svc).name + '. ' + longDay(pick.day) + ', ' + clock(pick.time)));
    var form = put(phone, el('form', 'cd-form'));
    form.noValidate = true;
    function field(id, label, type, max) {
      var l = el('label', '', label), i = el('input'), err = el('p', 'cd-error');
      l.htmlFor = i.id = 'cd-' + id;
      i.type = type;
      i.maxLength = max;
      i.value = pick[id];
      i.autocomplete = 'off';
      err.id = i.id + '-error';
      i.addEventListener('input', function () { pick[id] = i.value; err.textContent = ''; i.removeAttribute('aria-invalid'); });
      add(form, add(el('div'), l, i, err));
      return { input: i, fail: function (m) {
        err.textContent = m;
        i.setAttribute('aria-invalid', 'true');
        i.setAttribute('aria-describedby', err.id);
      } };
    }
    var name = field('name', 'Name', 'text', 40);
    var tel = field('phone', 'Phone number', 'tel', 16);
    put(form, el('p', 'cd-hint', 'This is a demo, so any made-up name and number will do.'));
    var ok = put(form, el('button', 'cd-main', 'Confirm booking'));
    ok.type = 'submit';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var badName = !pick.name.trim(), badTel = pick.phone.replace(/\D/g, '').length < 8;
      if (badName) name.fail('Enter a name.');
      if (badTel) tel.fail('Enter at least 8 digits.');
      if (badName || badTel) return (badName ? name : tel).input.focus();
      if (taken(pick.svc, pick.day, pick.time)) return go('time');
      var b = { id: db.next++, day: pick.day, time: pick.time, svc: pick.svc, name: pick.name.trim(),
        phone: pick.phone.replace(/\D/g, '').slice(-4), status: 'Booked' };
      db.rows.push(b);
      pick.done = b.id;
      save();
      go('done');
      showBooking(b, 'New booking: ' + b.name + ', ' + clock(b.time));
    });
    return h;
  }

  function confirmed() {
    var b = db.rows.filter(function (x) { return x.id === pick.done; })[0];
    var off = b.status === 'Cancelled';
    put(phone, el('span', 'cd-tick' + (off ? ' is-off' : ''))).setAttribute('aria-hidden', 'true');
    var h = screenHead(off ? 'Booking cancelled' : 'You’re booked');
    var dl = put(phone, el('dl', 'cd-ticket'));
    [['Service', service(b.svc).name], ['Day', longDay(b.day)], ['Time', clock(b.time)], ['Name', b.name], ['Booking number', 'C' + b.id]].forEach(function (r) {
      add(dl, add(el('div'), el('dt', '', r[0]), el('dd', '', r[1])));
    });
    put(phone, button('cd-main cd-jump', 'See it on the staff side', function () { side('staff'); }));
    if (!off) put(phone, button('cd-plain', 'Cancel this booking', function () {
      b.status = 'Cancelled';
      save();
      drawPhone(true);
      showBooking(b, 'Cancelled by patient: ' + b.name);
    }));
    put(phone, button('cd-plain', 'Book another visit', function () { resetPick(); drawPhone(true); }));
    return h;
  }

  /* ============================================================
     STAFF DASHBOARD
     ============================================================ */
  var body = app.querySelector('.cd-body');
  var notice = app.querySelector('.cd-notice');
  var tabs = Array.prototype.slice.call(app.querySelectorAll('.cd-tabs button'));
  var view = 'day', viewDay = DAYS[0], hot = 0, search = '';

  function rowsFor(day) {
    return db.rows.filter(function (b) { return b.day === day; }).sort(function (a, b) {
      return a.time < b.time ? -1 : a.time > b.time ? 1 : a.id - b.id;
    });
  }
  function count(rows, status) { return rows.filter(function (b) { return b.status === status; }).length; }

  function drawStaff() {
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.view === view)); });
    body.textContent = '';
    ({ day: dayView, people: peopleView, report: reportView })[view]();
  }
  function scrollToHot() {
    var row = body.querySelector('.is-hot'), box = body.querySelector('.cd-rows');
    if (row && box) box.scrollTop = Math.max(0, row.offsetTop - 60);
  }
  function showBooking(b, text) {
    view = 'day';
    viewDay = b.day;
    hot = b.id;
    notice.textContent = text;
    drawStaff();
    scrollToHot();
  }
  function table(box, heads) {
    var t = put(box, el('table')), hr = el('tr');
    heads.forEach(function (x) { put(hr, el('th', '', x)).scope = 'col'; });
    add(t, add(el('thead'), hr));
    return put(t, el('tbody'));
  }
  function region(name) {
    var box = put(body, el('div', 'cd-rows'));
    box.tabIndex = 0;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', name);
    return box;
  }

  function dayView() {
    var top = put(body, el('div', 'cd-bar'));
    var label = put(top, el('label', '', 'Day')), select = put(top, el('select'));
    label.htmlFor = select.id = 'cd-day';
    DAYS.forEach(function (d) {
      var o = put(select, el('option', '', longDay(d)));
      o.value = d;
      o.selected = d === viewDay;
    });
    select.addEventListener('change', function () { viewDay = select.value; hot = 0; drawStaff(); body.querySelector('#cd-day').focus(); });
    var sums = put(body, el('p', 'cd-sums'));
    function sum() {
      var r = rowsFor(viewDay), live = r.length - count(r, 'Cancelled');
      sums.textContent = live + (live === 1 ? ' booking' : ' bookings') + ', ' + count(r, 'Arrived') + ' waiting, ' + count(r, 'Done') + ' done, ' + count(r, 'Missed') + ' missed';
    }
    sum();

    var rows = rowsFor(viewDay);
    if (!rows.length) return put(body, el('p', 'cd-empty', 'No bookings yet for this day. Make one in the patient app.'));
    var tb = table(region('Bookings'), ['Time', 'Patient', 'Service', 'Status']);
    tb.parentNode.className = 'cd-day-table';
    rows.forEach(function (b) {
      var tr = put(tb, el('tr', b.id === hot ? 'is-hot' : ''));
      put(tr, el('td', 'cd-time', clock(b.time)));
      add(put(tr, el('td')), el('strong', '', b.name), el('span', 'cd-tel', 'Phone ending ' + b.phone), el('span', 'cd-svc', service(b.svc).name));
      put(tr, el('td', '', service(b.svc).name));
      var cell = put(tr, el('td')), st = put(cell, el('select'));
      st.setAttribute('aria-label', 'Status for ' + b.name + ' at ' + clock(b.time));
      STATUS.forEach(function (s) { put(st, el('option', '', s)).selected = s === b.status; });
      tr.dataset.status = b.status;
      st.addEventListener('change', function () {
        b.status = tr.dataset.status = st.value;
        save();
        sum();
        if (pick.done === b.id && pick.step === 'done') drawPhone(false);
      });
    });
  }

  function peopleView() {
    var top = put(body, el('div', 'cd-bar'));
    var label = put(top, el('label', '', 'Find a patient')), input = put(top, el('input'));
    label.htmlFor = input.id = 'cd-find';
    input.type = 'search';
    input.value = search;
    input.autocomplete = 'off';
    var box = region('Patients');
    function list() {
      box.textContent = '';
      var people = Object.create(null);
      db.rows.forEach(function (b) {
        if (b.status === 'Cancelled') return;
        var key = b.name.toLowerCase(), p = people[key] || (people[key] = { name: b.name, n: 0, next: null });
        p.n++;
        if (b.status === 'Booked' && (!p.next || b.day + b.time < p.next.day + p.next.time)) p.next = b;
      });
      var keys = Object.keys(people).filter(function (k) { return k.indexOf(search.trim().toLowerCase()) !== -1; }).sort();
      if (!keys.length) return put(box, el('p', 'cd-empty', 'No patient matches that name.'));
      var tb = table(box, ['Patient', 'Visits', 'Next visit']);
      keys.forEach(function (k) {
        var p = people[k];
        add(tb, add(el('tr'), add(el('td'), el('strong', '', p.name)), el('td', '', p.n),
          el('td', '', p.next ? say(p.next.day, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + clock(p.next.time) : 'None booked')));
      });
    }
    input.addEventListener('input', function () { search = input.value; list(); });
    list();
  }

  function reportView() {
    var live = db.rows.filter(function (b) { return b.status !== 'Cancelled'; });
    var wrap = put(body, el('div', 'cd-report'));
    // One colour and a number on every bar, so no legend or tooltip is needed
    function bars(title, rows) {
      var fig = put(wrap, el('div'));
      put(fig, el('h3', '', title));
      var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat(1));
      var list = put(fig, el('ul', 'cd-bars'));
      rows.forEach(function (r) {
        var bar = el('i');
        bar.style.width = (r[1] / max * 100) + '%';
        add(list, add(el('li'), el('span', '', r[0]), add(el('span', 'cd-track'), bar), el('b', '', r[1])));
      });
    }
    bars('Bookings by day', DAYS.map(function (d) {
      return [say(d, { weekday: 'short', day: 'numeric' }), live.filter(function (b) { return b.day === d; }).length];
    }));
    bars('Bookings by service', SERVICES.map(function (s) {
      return [s.name, live.filter(function (b) { return b.svc === s.id; }).length];
    }).sort(function (a, b) { return b[1] - a[1]; }));
    put(body, el('p', 'cd-foot', live.length + ' bookings over six open days. Cancelled bookings are not counted.'));
  }

  tabs.forEach(function (t) { t.addEventListener('click', function () { view = t.dataset.view; hot = 0; drawStaff(); }); });

  /* ---------- on small screens, one side shows at a time ---------- */
  var switches = Array.prototype.slice.call(app.querySelectorAll('.cd-switch button'));
  function side(which) {
    app.dataset.side = which;
    switches.forEach(function (s) { s.setAttribute('aria-pressed', String(s.dataset.side === which)); });
    if (which === 'staff') scrollToHot();
    var top = app.getBoundingClientRect().top;
    if (top < 90) window.scrollBy({ top: top - 90, behavior: 'instant' });
    switches.filter(function (s) { return s.dataset.side === which; })[0].focus({ preventScroll: true });
  }
  switches.forEach(function (s) { s.addEventListener('click', function () { side(s.dataset.side); }); });

  app.querySelector('.cd-reset').addEventListener('click', function () {
    db = sample();
    save();
    view = 'day'; viewDay = DAYS[0]; hot = 0; search = '';
    notice.textContent = 'Sample data restored';
    resetPick();
    drawPhone(false);
    drawStaff();
  });

  db = load();
  resetPick();
  drawPhone(false);
  drawStaff();
})();
