/* ============================================================
   ZAI LABS CRM — the screens
   Used by the real CRM (crm/app.js talks to the server) and by the
   public demo (js/crm-demo.js keeps made-up leads in the browser).
   All lead text is written with textContent, never as HTML.
   ============================================================ */
window.ZLCRM = function (root, store, opts) {
  'use strict';
  opts = opts || {};

  var STAGES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];
  var SERVICES = ['Website Development', 'Software Development', 'Mobile App Development', 'AI Solutions', 'AI Commercial Videos',
    'Long Form AI Films', 'Corporate Presentation Videos', 'Whiteboard Animation', 'Advanced Motion Graphics',
    'Branding & Creative Design', 'Digital Marketing', 'Other'];
  var CHANNELS = { form: 'Contact form', chat: 'Chat assistant', manual: 'Added by hand', import: 'Imported' };

  var SOURCES = ['Google', 'Instagram', 'Facebook', 'LinkedIn', 'YouTube', 'WhatsApp', 'Referral', 'Phone call', 'Walk-in', 'Event'];
  var UNKNOWN = 'Direct or unknown';

  var PRIORITIES = ['High', 'Normal', 'Low'];
  var REASONS = ['Price', 'No reply', 'Chose someone else', 'Timing', 'Not a fit', 'Other'];
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var TIMES = ['Morning (6 to 12)', 'Afternoon (12 to 5)', 'Evening (5 to 9)', 'Night (9 to 6)'];

  var leads = [], limits = {}, view = 'today', open = 0, shown = 100;
  var prefs = {}, filter = blank(), sort = { by: 'created_at', down: true }, picked = {}, more = false;
  function blank() { return { text: '', is: {}, from: '', to: '', follow: '' }; }
  var MODE = opts.demo ? 'zl-crm-demo-mode' : 'zl-crm-mode', mode = opts.demo ? 'board' : 'list';
  try { mode = localStorage.getItem(MODE) || mode; } catch (e) {}

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function put(parent, child) { parent.appendChild(child); return child; }
  function button(cls, text, fn) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function pad(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return iso(new Date()); }
  function plus(days) { var d = new Date(); d.setDate(d.getDate() + days); return iso(d); }
  function date(s) { var p = s.slice(0, 10).split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function nice(s) {
    var d = date(s), o = { day: 'numeric', month: 'short' };
    if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return d.toLocaleDateString('en-IN', o);
  }
  function due(s) {
    var gap = Math.round((date(s) - date(today())) / 864e5);
    return gap === 0 ? 'Today' : gap === 1 ? 'Tomorrow' : gap === -1 ? 'Yesterday' : gap < 0 ? -gap + ' days late' : nice(s);
  }
  function followText(l) {
    var t = due(l.follow_up);
    return /late$/.test(t) ? t : 'Follow up ' + (/^\d/.test(t) ? t : t.toLowerCase());
  }
  function money(n) { return '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function active(l) { return l.stage !== 'Won' && l.stage !== 'Lost'; }
  // Days in this stage, when that is too long and no follow-up is planned. Otherwise 0.
  function stuck(l) {
    var days = Math.round((date(today()) - date(l.stage_at)) / 864e5);
    return active(l) && !l.follow_up && limits[l.stage] > 0 && days >= limits[l.stage] ? days : 0;
  }
  function waited(n, l) { return n + (n === 1 ? ' day in ' : ' days in ') + l.stage; }
  // "google.com" and "google / ads / diwali" are both Google
  function sourceOf(l) {
    var s = l.source.split(' / ')[0].trim().toLowerCase().replace(/^(www|m|l|lm|out)\./, '');
    if (!s) return UNKNOWN;
    var known = [[/^google\b|\.google\./, 'Google'], [/^(instagram|ig)\b/, 'Instagram'], [/^(facebook|fb)\b/, 'Facebook'], [/^(linkedin|lnkd)\b/, 'LinkedIn'],
      [/^(youtube|youtu)\b/, 'YouTube'], [/^(whatsapp|wa|web\.whatsapp|api\.whatsapp)\b/, 'WhatsApp'], [/^bing\b/, 'Bing'], [/^(chatgpt|chat\.openai)\b/, 'ChatGPT']]
      .filter(function (k) { return k[0].test(s); })[0];
    if (known) return known[1];
    return SOURCES.filter(function (x) { return x.toLowerCase() === s; })[0] || s;
  }
  // Every way leads can be split up: name, the group a lead belongs to, and the order of the groups when it is fixed
  var DIMS = {
    stage: ['Stage', function (l) { return l.stage; }, STAGES],
    service: ['Service', function (l) { return l.service || 'Not decided'; }],
    source: ['Source', sourceOf],
    priority: ['Priority', function (l) { return l.priority; }, PRIORITIES],
    budget: ['Budget', function (l) { return l.budget || 'Not given'; }],
    timeline: ['Needed', function (l) { return l.timeline || 'Not given'; }],
    channel: ['Came from', function (l) { return CHANNELS[l.channel] || l.channel; }],
    weekday: ['Day of the week', function (l) { return DAYS[(date(l.created_at).getDay() + 6) % 7]; }, DAYS],
    daytime: ['Time of day', function (l) { var h = +l.created_at.slice(11, 13); return TIMES[h < 6 || h >= 21 ? 3 : h < 12 ? 0 : h < 17 ? 1 : 2]; }, TIMES],
    lost_reason: ['Lost reason', function (l) { return l.stage === 'Lost' ? l.lost_reason || 'No reason given' : null; }]
  };
  if (opts.work) DIMS.owner = ['Assigned to', function (l) { return l.owner_id ? work.person(l.owner_id) || 'Someone else' : 'Nobody'; }];
  function owner() { return !work || work.get().me.owner; }
  function savePrefs() { return store.prefs(prefs).catch(failed); }
  function byId(id) { return leads.filter(function (l) { return l.id === id; })[0]; }
  function swap(l) { leads = leads.map(function (x) { return x.id === l.id ? l : x; }); }

  /* ---------- frame ---------- */
  root.textContent = '';
  root.classList.add('crm');
  var bar = put(root, el('div', 'crm-bar'));
  put(bar, el('strong', 'crm-logo', opts.title || 'Zai Labs CRM'));
  var nav = put(bar, el('div', 'crm-tabs'));
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Screens');
  var TABS = [['today', 'Today'], ['leads', 'Leads']].concat(opts.work ? [['projects', 'Projects'], ['billing', 'Billing']] : [], [['dashboard', 'Dashboard'], ['tools', 'Settings']]);
  var tabs = TABS.map(function (t) {
    var b = put(nav, button('', t[1], function () { view = t[0]; openLead(0); }));
    b.dataset.view = t[0];
    return b;
  });
  if (opts.extra) put(bar, button('crm-btn', opts.extra.label, function () { opts.extra.run(refresh); }));
  put(bar, button('crm-btn is-main', 'Add lead', function () { editLead(null); }));
  var status = put(root, el('p', 'crm-status'));
  status.setAttribute('role', 'status');
  var body = put(root, el('div', 'crm-body'));
  var main = put(body, el('div', 'crm-main'));
  var side = put(body, el('section', 'crm-side'));
  side.setAttribute('aria-label', 'Lead');

  var hush;
  function tell(text, bad) {
    status.textContent = text;
    status.className = 'crm-status is-on' + (bad ? ' is-bad' : '');
    clearTimeout(hush);
    hush = setTimeout(function () { status.className = 'crm-status'; }, bad ? 9000 : 3500);
  }
  function failed(err) { tell(err && err.message || 'That did not work. Please try again.', true); }

  /* ---------- opening a lead (the address keeps it, so Back works on a phone) ---------- */
  function openLead(id) {
    var want = id ? '#lead-' + id : '';
    if (location.hash !== want) {
      if (want) location.hash = want;
      else if (/^#lead-/.test(location.hash)) history.pushState(null, '', location.pathname + location.search);
    }
    show(id);
  }
  function fromHash() { var m = location.hash.match(/^#lead-(\d+)$/); return m ? +m[1] : 0; }
  function follow() { var id = fromHash(); if (id !== open) show(id); }
  window.addEventListener('hashchange', follow);
  window.addEventListener('popstate', follow);

  function show(id) {
    var was = open;
    open = byId(id) ? id : 0;
    if (id && !open) tell('That lead no longer exists.', true);
    draw();
    if (open && open !== was) {
      side.querySelector('h2').focus({ preventScroll: true });
      if (matchMedia('(max-width: 1000px)').matches && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    if (!open && was) {
      var row = main.querySelector('[data-id="' + was + '"]');
      if (row) row.focus({ preventScroll: true });
    }
  }
  // Where each screen was scrolled to. On a phone the list is hidden while a lead is open, so it is only read when visible.
  var place = {}, drawn = '';
  function notePlace() {
    if (!drawn || !main.clientWidth) return;
    var b = main.querySelector('.crm-board');
    place[drawn] = { top: main.scrollTop, across: b ? b.scrollLeft : 0, downs: b ? [].map.call(b.querySelectorAll('ul'), function (u) { return u.scrollTop; }) : [] };
  }
  function draw() {
    notePlace();
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.view === view)); });
    root.classList.toggle('has-open', !!open);
    main.textContent = '';
    main.classList.remove('is-board');
    ({ today: todayView, leads: leadsView, dashboard: function () { dash.show(main); }, tools: toolsView, projects: function () { work.projects(main); }, billing: function () { work.billing(main); } })[view]();
    drawn = view + (view === 'leads' ? mode : '');
    var spot = place[drawn] || { top: 0, across: 0, downs: [] };
    main.scrollTop = spot.top;
    var board = main.querySelector('.crm-board');
    if (board) {
      board.scrollLeft = spot.across;
      [].forEach.call(board.querySelectorAll('ul'), function (u, i) { u.scrollTop = spot.downs[i] || 0; });
    }
    // Redrawing the same lead keeps the scroll position and a half-written note
    var same = open && side.dataset.id === String(open), at = side.scrollTop, note = side.querySelector('textarea');
    var words = same && note ? note.value : '';
    side.textContent = '';
    side.dataset.id = open;
    if (!open) return;
    leadView(byId(open));
    side.querySelector('textarea').value = words;
    side.scrollTop = same ? at : 0;
  }

  /* ---------- lists ---------- */
  function row(list, l, mode) {
    var b = put(put(list, el('li')), button('crm-row', '', function () { openLead(l.id); }));
    b.dataset.id = l.id;
    if (l.id === open) b.setAttribute('aria-current', 'true');
    var who = put(b, el('span', 'crm-who'));
    put(who, el('strong', '', l.name));
    put(who, el('span', '', [l.company, l.service].filter(Boolean).join(', ') || 'No service chosen'));
    put(b, el('span', 'crm-stage is-' + l.stage.toLowerCase(), l.stage));
    var when = put(b, el('span', 'crm-when'));
    if (mode === 'due' || (mode === 'all' && l.follow_up && active(l))) {
      put(when, el('span', l.follow_up < today() ? 'is-late' : '', mode === 'all' ? followText(l) : due(l.follow_up)));
    } else if (stuck(l)) put(when, el('span', 'is-late', waited(stuck(l), l)));
    else put(when, el('span', '', nice(l.created_at)));
    put(b, el('span', 'crm-amount', l.amount == null ? '' : money(l.amount)));
  }
  function section(title, items, mode, empty) {
    var s = put(main, el('section', 'crm-block'));
    put(s, el('h2', '', title + (items.length ? ' (' + items.length + ')' : '')));
    if (!items.length) return put(s, el('p', 'crm-empty', empty));
    var ul = put(s, el('ul', 'crm-list'));
    items.forEach(function (l) { row(ul, l, mode); });
  }
  function todayView() {
    var now = today();
    section('Follow up now', leads.filter(function (l) { return active(l) && l.follow_up && l.follow_up <= now; })
      .sort(function (a, b) { return a.follow_up < b.follow_up ? -1 : a.follow_up > b.follow_up ? 1 : 0; }), 'due', 'Nothing is due today.');
    if (work) work.today(main);
    section('Waiting too long', leads.filter(function (l) { return l.stage !== 'New' && stuck(l); })
      .sort(function (a, b) { return stuck(b) - stuck(a); }), 'new', 'No lead is stuck. Leads show here when they stay in a stage too long with no follow-up planned.');
    section('New enquiries', leads.filter(function (l) { return l.stage === 'New'; }), 'new', 'No new enquiries. Each one shows here until you move it to another stage.');
    var week = plus(7);
    section('Next 7 days', leads.filter(function (l) { return active(l) && l.follow_up > now && l.follow_up <= week; })
      .sort(function (a, b) { return a.follow_up < b.follow_up ? -1 : 1; }), 'due', 'No follow-ups planned.');
  }

  function matching() {
    var t = filter.text.trim().toLowerCase(), digits = t.replace(/\D/g, ''), now = today(), week = plus(7);
    var is = Object.keys(filter.is).filter(function (k) { return filter.is[k] && DIMS[k] && !(k === 'stage' && mode === 'board'); });
    return leads.filter(function (l) {
      if (is.some(function (k) { return DIMS[k][1](l) !== filter.is[k]; })) return false;
      var got = l.created_at.slice(0, 10), f = l.follow_up;
      if (filter.from && got < filter.from || filter.to && got > filter.to) return false;
      if (filter.follow && (!active(l) || !(filter.follow === 'none' ? !f : filter.follow === 'planned' ? f : filter.follow === 'late' ? f && f < now : filter.follow === 'today' ? f === now : f >= now && f <= week))) return false;
      if (!t) return true;
      return [l.name, l.company, l.email, l.service, l.details].join(' ').toLowerCase().indexOf(t) !== -1 ||
        (digits.length > 3 && l.phone.replace(/\D/g, '').indexOf(digits) !== -1);
    });
  }
  // Column title, what to sort by, and whether the first press sorts from the top down
  var COLS = {
    name: ['Name', function (l) { return l.name; }],
    stage: ['Stage', function (l) { return STAGES.indexOf(l.stage); }],
    priority: ['Priority', function (l) { return PRIORITIES.indexOf(l.priority); }],
    service: ['Service', function (l) { return l.service; }],
    source: ['Source', function (l) { var s = sourceOf(l); return s === UNKNOWN ? '' : s; }],
    created_at: ['Received', function (l) { return l.created_at; }, true],
    follow_up: ['Follow up', function (l) { return active(l) ? l.follow_up : ''; }],
    amount: ['Quote', function (l) { return l.amount; }, true]
  };
  function sorted(list) {
    var get = COLS[sort.by][1], way = sort.down ? -1 : 1;
    return list.slice().sort(function (a, b) {
      var x = get(a), y = get(b), nx = x === '' || x == null, ny = y === '' || y == null;
      if (nx || ny) return nx && ny ? 0 : nx ? 1 : -1;   // empty ones stay at the end either way
      var c = typeof x === 'number' ? x - y : x.localeCompare(y, 'en', { sensitivity: 'base', numeric: true });
      return c * way || (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0);
    });
  }
  function select(label, options, value, fn) {
    var s = el('select');
    s.setAttribute('aria-label', label);
    options.forEach(function (o) {
      var x = put(s, el('option', '', o[1]));
      x.value = o[0];
      x.selected = String(o[0]) === String(value);
    });
    s.addEventListener('change', function () { fn(s.value); });
    return s;
  }
  function leadsView() {
    var tools = put(main, el('div', 'crm-filters'));
    var find = put(tools, el('input'));
    find.type = 'search';
    find.placeholder = 'Search name, company, phone or project';
    find.setAttribute('aria-label', 'Search leads');
    find.value = filter.text;
    function pick(k, all, into) {
      var d = DIMS[k], have = (d[2] || leads.map(d[1])).filter(function (v, i, a) { return v != null && a.indexOf(v) === i; });
      if (!d[2]) have.sort();
      if (filter.is[k] && have.indexOf(filter.is[k]) < 0) have.push(filter.is[k]);
      put(into, select(d[0], [['', all]].concat(have.map(function (v) { return [v, v]; })), filter.is[k] || '', function (v) { filter.is[k] = v; changed(); }));
    }
    if (mode === 'list') pick('stage', 'All stages', tools);
    pick('service', 'All services', tools);
    pick('source', 'All sources', tools);
    var moreBtn = put(tools, button('crm-btn', 'More filters', function () { more = !more; draw(); main.querySelector('.crm-more-btn').focus(); }));
    moreBtn.classList.add('crm-more-btn');
    moreBtn.setAttribute('aria-expanded', String(more));
    var how = put(tools, el('div', 'crm-switch'));
    how.setAttribute('role', 'group');
    how.setAttribute('aria-label', 'Show leads as');
    [['list', 'List'], ['board', 'Board']].forEach(function (x) {
      var b = put(how, button('', x[1], function () { setMode(x[0]); main.querySelector('.crm-switch [aria-pressed="true"]').focus(); }));
      b.setAttribute('aria-pressed', String(mode === x[0]));
    });
    if (more) {
      var extra = put(main, el('div', 'crm-filters crm-more'));
      pick('priority', 'Any priority', extra);
      put(extra, select('Follow-up', [['', 'Any follow-up'], ['late', 'Overdue'], ['today', 'Due today'], ['week', 'In the next 7 days'], ['planned', 'Any date planned'], ['none', 'None planned']], filter.follow, function (v) { filter.follow = v; changed(); }));
      pick('budget', 'Any budget', extra);
      if (work && work.people().length > 1) pick('owner', 'Assigned to anyone', extra);
      [['from', 'Received from'], ['to', 'to']].forEach(function (x) {
        var w = put(extra, el('div', 'crm-date')), lab = put(w, el('label', '', x[1])), i = put(w, el('input'));
        i.type = 'date';
        i.id = lab.htmlFor = 'crm-got-' + x[0];
        i.value = filter[x[0]];
        i.addEventListener('change', function () { filter[x[0]] = i.value; changed(); });
      });
    }
    var chips = put(main, el('div', 'crm-chips'));
    var out = put(main, el('div', 'crm-out'));
    main.classList.toggle('is-board', mode === 'board');
    find.addEventListener('input', function () { filter.text = find.value; changed(); });
    function changed() { shown = 100; list(); }

    // Saved views, and any filter that has no box of its own on screen
    function paintChips() {
      chips.textContent = '';
      var views = prefs.views || [];
      if (views.length) put(chips, select('Saved views', [['', 'Saved views']].concat(views.map(function (v, i) { return [i, v.name]; })), '', function (i) {
        var v = views[i];
        if (!v) return;
        filter = Object.assign(blank(), JSON.parse(JSON.stringify(v.filter)));
        filter.is = Object.assign({}, filter.is);   // the server sends an empty one back as a list
        sort = COLS[v.sort.by] ? { by: v.sort.by, down: !!v.sort.down } : sort;
        shown = 100;
        draw();
        tell('Showing ' + v.name);
      }));
      var shownBoxes = ['stage', 'service', 'source'].concat(more ? ['priority', 'budget'].concat(work && work.people().length > 1 ? 'owner' : []) : []);
      function chip(text, off) {
        var b = put(chips, button('crm-chip', text, function () { off(); shown = 100; draw(); }));
        b.setAttribute('aria-label', 'Remove filter: ' + text);
      }
      Object.keys(filter.is).forEach(function (k) {
        if (filter.is[k] && DIMS[k] && shownBoxes.indexOf(k) < 0) chip(DIMS[k][0] + ': ' + filter.is[k], function () { filter.is[k] = ''; });
      });
      if (!more && filter.follow) chip('Follow-up: ' + { late: 'overdue', today: 'due today', week: 'next 7 days', planned: 'planned', none: 'none planned' }[filter.follow], function () { filter.follow = ''; });
      if (!more && (filter.from || filter.to)) chip('Received ' + (filter.from ? 'from ' + nice(filter.from) + (filter.to ? ' ' : '') : '') + (filter.to ? 'to ' + nice(filter.to) : ''), function () { filter.from = filter.to = ''; });
      if (filtering()) {
        put(chips, button('crm-link', 'Clear filters', function () { filter = blank(); shown = 100; draw(); }));
        put(chips, button('crm-link', 'Save this view', saveView));
      }
      if (views.length) put(chips, button('crm-link', 'Edit views', editViews));
    }
    function list() {
      paintChips();
      out.textContent = '';
      var hits = sorted(matching()), sum = hits.reduce(function (n, l) { return n + (l.amount || 0); }, 0);
      var line = put(out, el('div', 'crm-count'));
      put(line, el('p', '', (hits.length === 1 ? '1 lead' : hits.length + ' leads') + (sum ? ', quotes worth ' + money(sum) : '')));
      if (hits.length) put(line, button('crm-link', 'Export to a spreadsheet', function () { exportCsv(hits); }));
      if (!hits.length) return put(out, el('p', 'crm-empty', leads.length ? 'No lead matches. Try fewer words or clear a filter.' : 'No leads yet. Enquiries from your website will appear here.'));
      if (mode === 'board') return boardView(out, hits);
      tableView(out, hits, list);
    }
    list();
  }
  function filtering() { return !!(filter.text.trim() || filter.from || filter.to || filter.follow || Object.keys(filter.is).some(function (k) { return filter.is[k]; })); }
  function saveView() {
    var d = dialog('Save this view'), f = put(d, el('form', 'crm-form'));
    put(f, el('p', 'crm-hint', 'Keeps the filters and the sorting, so you can open them again in one step.'));
    var w = put(f, el('div')), lab = put(w, el('label', '', 'Name')), i = put(w, el('input'));
    i.id = lab.htmlFor = 'crm-view-name';
    i.maxLength = 40;
    i.required = true;
    i.autocomplete = 'off';
    var acts = put(f, el('div', 'crm-dialog-acts'));
    put(acts, button('crm-btn', 'Cancel', function () { d.close(); }));
    put(acts, el('button', 'crm-btn is-main', 'Save view')).type = 'submit';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = i.value.trim();
      if (!name) return;
      prefs.views = (prefs.views || []).filter(function (v) { return v.name !== name; }).concat({ name: name, filter: JSON.parse(JSON.stringify(filter)), sort: { by: sort.by, down: sort.down } }).slice(-20);
      d.close();
      savePrefs();
      draw();
      tell('View saved');
    });
    d.showModal();
  }
  function editViews() {
    var d = dialog('Saved views'), ul = put(d, el('ul', 'crm-views'));
    prefs.views.forEach(function (v) {
      var li = put(ul, el('li'));
      put(li, el('span', '', v.name));
      put(li, button('crm-link is-bad', 'Delete', function () {
        prefs.views = prefs.views.filter(function (x) { return x !== v; });
        li.remove();
        savePrefs();
        if (!prefs.views.length) d.close();
      })).setAttribute('aria-label', 'Delete view ' + v.name);
    });
    put(put(d, el('div', 'crm-dialog-acts')), button('crm-btn is-main', 'Done', function () { d.close(); }));
    d.addEventListener('close', draw);
    d.showModal();
  }

  /* ---------- the table: press a column title to sort, tick rows to change many at once ---------- */
  function tableView(out, hits, again) {
    var ids = {};
    hits.forEach(function (l) { ids[l.id] = 1; });
    Object.keys(picked).forEach(function (id) { if (!ids[id]) delete picked[id]; });

    var order = put(out, el('div', 'crm-order'));   // only on narrow screens, where the column titles are hidden
    put(order, select('Sort by', Object.keys(COLS).map(function (k) { return [k, 'Sort by ' + COLS[k][0].toLowerCase()]; }), sort.by, function (k) { sort = { by: k, down: !!COLS[k][2] }; again(); }));
    put(order, button('crm-btn', sort.down ? 'Descending' : 'Ascending', function () { sort.down = !sort.down; again(); out.querySelector('.crm-order .crm-btn').focus(); }));

    var bulk = put(out, el('div', 'crm-bulk'));
    var table = put(out, el('table', 'crm-leads')), hr = put(put(table, el('thead')), el('tr')), tb = put(table, el('tbody'));
    table.setAttribute('aria-label', 'Leads');
    function tick(cell, label, on, fn) {
      var lab = put(cell, el('label', 'crm-tick')), i = put(lab, el('input'));
      i.type = 'checkbox';
      i.checked = on;
      i.setAttribute('aria-label', label);
      i.addEventListener('change', function () { fn(i.checked); });
      return i;
    }
    var boxes = [], all = tick(put(hr, el('th', 'c-tick')), 'Select all ' + hits.length + ' leads', false, function (on) {
      picked = {};
      if (on) hits.slice(0, 500).forEach(function (l) { picked[l.id] = 1; });
      boxes.forEach(function (b) { b[1].checked = !!picked[b[0]]; });
      paintBulk();
    });
    Object.keys(COLS).forEach(function (k) {
      var th = put(hr, el('th', 'c-' + k)), on = sort.by === k;
      th.scope = 'col';
      if (on) th.setAttribute('aria-sort', sort.down ? 'descending' : 'ascending');
      put(th, button(on ? 'is-on' + (sort.down ? ' is-down' : '') : '', COLS[k][0], function () {
        sort = { by: k, down: sort.by === k ? !sort.down : !!COLS[k][2] };
        again();
        out.querySelector('th.c-' + k + ' button').focus();
      }));
    });
    hits.slice(0, shown).forEach(function (l) {
      var tr = put(tb, el('tr', l.id === open ? 'is-open' : ''));
      boxes.push([l.id, tick(put(tr, el('td', 'c-tick')), 'Select ' + l.name, !!picked[l.id], function (on) { if (on) picked[l.id] = 1; else delete picked[l.id]; paintBulk(); })]);
      var who = put(tr, el('td', 'c-name')), b = put(who, button('', l.name, function () { openLead(l.id); }));
      b.dataset.id = l.id;
      if (l.id === open) b.setAttribute('aria-current', 'true');
      if (l.company) put(who, el('span', '', l.company));
      if (l.service) put(who, el('span', 'crm-narrow', l.service));
      put(put(tr, el('td', 'c-stage')), el('span', 'crm-stage is-' + l.stage.toLowerCase(), l.stage));
      put(tr, el('td', 'c-priority' + (l.priority === 'High' ? ' is-high' : ''), l.priority));
      put(tr, el('td', 'c-service', l.service || 'Not decided'));
      put(tr, el('td', 'c-source', sourceOf(l)));
      put(tr, el('td', 'c-created_at', nice(l.created_at)));
      var n = stuck(l), fu = put(tr, el('td', 'c-follow_up'));
      if (active(l) && l.follow_up) put(fu, el('span', l.follow_up < today() ? 'is-late' : '', due(l.follow_up)));
      else if (n) put(fu, el('span', 'is-late', waited(n, l)));
      put(tr, el('td', 'c-amount', l.amount == null ? '' : money(l.amount)));
      tr.addEventListener('click', function (e) { if (!e.target.closest('button, label, input') && !String(getSelection())) openLead(l.id); });
    });
    if (hits.length > shown) put(out, button('crm-btn crm-showmore', 'Show more', function () { shown += 200; again(); }));

    function paintBulk() {
      var list = Object.keys(picked).map(Number), n = list.length;
      all.checked = n > 0 && n === Math.min(hits.length, 500);
      all.indeterminate = n > 0 && !all.checked;
      bulk.textContent = '';
      bulk.classList.toggle('is-on', !!n);
      if (!n) return;
      put(bulk, el('strong', '', n + ' selected'));
      function apply(patch, what) {
        store.bulk(list, patch).then(function (r) {
          r.leads.forEach(swap);
          picked = {};
          draw();
          tell(n + (n === 1 ? ' lead ' : ' leads ') + what);
        }).catch(failed);
      }
      put(bulk, select('Move selected leads to a stage', [['', 'Move to']].concat(STAGES.map(function (s) { return [s, s]; })), '', function (v) { if (v) apply({ stage: v }, 'moved to ' + v); }));
      put(bulk, select('Set the priority of selected leads', [['', 'Priority']].concat(PRIORITIES.map(function (s) { return [s, s]; })), '', function (v) { if (v) apply({ priority: v }, 'set to ' + v.toLowerCase() + ' priority'); }));
      put(bulk, select('Set a follow-up for selected leads', [['', 'Follow up'], ['1', 'Tomorrow'], ['3', 'In 3 days'], ['7', 'Next week'], ['0', 'Clear']], '', function (v) { if (v) apply({ follow_up: v === '0' ? '' : plus(+v) }, v === '0' ? 'cleared' : 'planned for ' + nice(plus(+v))); }));
      if (work && work.people().length > 1) put(bulk, select('Assign selected leads', [['', 'Assign to']].concat(work.people().map(function (p) { return [p.id, p.name]; }), [['0', 'Nobody']]), '', function (v) { if (v) apply({ owner_id: +v || null }, 'assigned'); }));
      put(bulk, button('crm-btn', 'Export', function () { exportCsv(hits.filter(function (l) { return picked[l.id]; })); }));
      if (owner()) put(bulk, button('crm-link is-bad', 'Delete', function () { removeMany(list); }));
    }
    paintBulk();
  }
  function removeMany(list) {
    var what = list.length === 1 ? '1 lead' : list.length + ' leads', d = dialog('Delete ' + what + '?');
    put(d, el('p', '', 'This removes them with their notes and history. It cannot be undone.'));
    var row = put(d, el('div', 'crm-dialog-acts'));
    put(row, button('crm-btn', 'Keep them', function () { d.close(); }));
    put(row, button('crm-btn is-danger', 'Delete ' + what, function () {
      store.removeMany(list).then(function () {
        d.close();
        leads = leads.filter(function (x) { return list.indexOf(x.id) < 0; });
        picked = {};
        openLead(0);
        tell(what + ' deleted');
      }).catch(function (e) { d.close(); failed(e); });
    }));
    d.showModal();
  }

  /* ---------- the board: drag a card to another stage, or open it and choose the stage ---------- */
  function setMode(m) {
    mode = m;
    try { localStorage.setItem(MODE, m); } catch (e) {}
    draw();
  }
  function boardView(out, hits) {
    var board = put(out, el('div', 'crm-board')), CAP = 50;
    STAGES.forEach(function (s) {
      var mine = hits.filter(function (l) { return l.stage === s; });
      function rank(l) { return active(l) && (stuck(l) || (l.follow_up && l.follow_up <= today())) ? 0 : 1; }
      mine.sort(function (a, b) { return rank(a) - rank(b) || (a.stage_at < b.stage_at ? 1 : a.stage_at > b.stage_at ? -1 : 0); });
      var col = put(board, el('section', 'crm-col')), head = put(col, el('div', 'crm-col-head'));
      col.setAttribute('aria-label', s);
      put(head, el('h3', '', s + ' (' + mine.length + ')'));
      var sum = mine.reduce(function (n, l) { return n + (l.amount || 0); }, 0);
      put(head, el('span', '', sum ? money(sum) : ''));
      var ul = put(col, el('ul'));
      mine.slice(0, CAP).forEach(function (l) { card(ul, l); });
      if (mine.length > CAP) put(col, button('crm-link', 'Show all ' + mine.length + ' in the list', function () { filter.is.stage = s; setMode('list'); }));

      var depth = 0;   // dragenter and dragleave also fire for the cards inside
      function over(e) { if (drag && byId(drag) && byId(drag).stage !== s) { e.preventDefault(); return true; } }
      col.addEventListener('dragenter', function (e) { depth++; if (over(e)) col.classList.add('is-over'); });
      col.addEventListener('dragover', function (e) { if (over(e)) e.dataTransfer.dropEffect = 'move'; });
      col.addEventListener('dragleave', function () { if (--depth <= 0) { depth = 0; col.classList.remove('is-over'); } });
      col.addEventListener('drop', function (e) {
        depth = 0;
        col.classList.remove('is-over');
        if (!over(e)) return;
        var id = drag;
        drag = 0;
        move(byId(id), s);
      });
    });
  }
  var drag = 0;
  function card(ul, l) {
    // A link, because browsers can drag links but not all of them can drag buttons
    var a = put(put(ul, el('li')), el('a', 'crm-card'));
    a.href = '#lead-' + l.id;
    a.draggable = true;
    a.dataset.id = l.id;
    if (l.id === open) a.setAttribute('aria-current', 'true');
    put(a, el('strong', '', l.name));
    put(a, el('span', '', [l.company, l.service].filter(Boolean).join(', ') || 'No service chosen'));
    var foot = put(a, el('span', 'crm-card-foot')), n = stuck(l);
    if (active(l) && l.follow_up) put(foot, el('span', l.follow_up < today() ? 'is-late' : '', followText(l)));
    else put(foot, el('span', n ? 'is-late' : '', n ? 'Waiting ' + n + (n === 1 ? ' day' : ' days') : 'Since ' + nice(l.stage_at)));
    if (l.amount != null) put(foot, el('b', '', money(l.amount)));
    a.addEventListener('dragstart', function (e) {
      drag = l.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', l.name);
      a.classList.add('is-moving');
    });
    a.addEventListener('dragend', function () { drag = 0; a.classList.remove('is-moving'); });
  }
  function move(l, s) {
    swap(Object.assign({}, l, { stage: s, stage_at: today() }));   // shown at once, put back if saving fails
    draw();
    store.save(l.id, { stage: s }).then(function (r) {
      swap(r.lead);
      draw();
      tell(l.name + ' moved to ' + s);
    }).catch(function (e) { swap(l); draw(); failed(e); });
  }

  /* ---------- one lead ---------- */
  function phoneDigits(p) {
    var d = p.replace(/\D/g, '');
    if (/^\s*\+/.test(p)) return d;
    d = d.replace(/^0+/, '');
    return d.length === 10 ? '91' + d : d;   // an Indian number without its country code
  }
  function change(l, patch) {
    return store.save(l.id, patch).then(function (r) {
      swap(r.lead);
      if (open === l.id) { draw(); paintHistory(r.history); }
      tell('Saved');
    }).catch(function (e) { draw(); failed(e); });
  }
  function leadView(l) {
    put(side, button('crm-back', 'Back to list', function () { openLead(0); }));
    var h = put(side, el('h2', '', l.name));
    h.tabIndex = -1;
    if (l.company) put(side, el('p', 'crm-company', l.company));

    var acts = put(side, el('div', 'crm-acts'));
    function act(text, href, label, how) {
      if (work && how) return put(acts, button('crm-btn', text, function () { work.message(l, how); }));
      var a = put(acts, el('a', 'crm-btn', text));
      if (opts.demo) {
        a.href = '#';
        a.addEventListener('click', function (e) { e.preventDefault(); tell(label); });
      } else {
        a.href = href;
        if (/^https/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
      }
    }
    var d = phoneDigits(l.phone);
    if (d.length >= 8) {
      act('WhatsApp', 'https://wa.me/' + d + '?text=' + encodeURIComponent('Hi ' + l.name.split(' ')[0] + ', this is Zai Labs. Thank you for your enquiry' + (l.service ? ' about ' + l.service : '') + '.'), 'In the real CRM, this opens a WhatsApp chat with the customer.', 'whatsapp');
      act('Call', 'tel:+' + d, 'In the real CRM, this calls the customer.');
    }
    if (l.email) act('Email', 'mailto:' + encodeURIComponent(l.email).replace('%40', '@') + '?subject=' + encodeURIComponent('Your enquiry to Zai Labs'), 'In the real CRM, this starts an email to the customer.', 'email');

    var stages = put(side, el('div', 'crm-stages'));
    stages.setAttribute('role', 'group');
    stages.setAttribute('aria-label', 'Stage');
    STAGES.forEach(function (s) {
      var b = put(stages, button('', s, function () { if (s !== l.stage) change(l, { stage: s }).then(function () { var on = side.querySelector('.crm-stages [aria-pressed="true"]'); if (on) on.focus(); }); }));
      b.setAttribute('aria-pressed', String(s === l.stage));
    });

    if (stuck(l)) put(side, el('p', 'crm-waiting', waited(stuck(l), l) + ' with no follow-up planned.'));

    var plan = put(side, el('div', 'crm-plan'));
    var fu = put(plan, el('div'));
    var fl = put(fu, el('label', '', 'Follow up on')), fi = put(fu, el('input'));
    fi.type = 'date';
    fi.id = fl.htmlFor = 'crm-follow';
    fi.value = l.follow_up;
    fi.addEventListener('change', function () { if (fi.value !== l.follow_up && (fi.value || !fi.validity.badInput)) change(l, { follow_up: fi.value }); });
    var quick = put(fu, el('div', 'crm-quick'));
    [['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7]].forEach(function (x) { put(quick, button('', x[0], function () { change(l, { follow_up: plus(x[1]) }); })); });
    if (l.follow_up) put(quick, button('', 'Clear', function () { change(l, { follow_up: '' }); }));
    var am = put(plan, el('div'));
    var al = put(am, el('label', '', 'Quote (₹)')), ai = put(am, el('input'));
    ai.id = al.htmlFor = 'crm-amount';
    ai.inputMode = 'decimal';
    ai.autocomplete = 'off';
    ai.value = l.amount == null ? '' : Number(l.amount).toLocaleString('en-IN', { maximumFractionDigits: 2 });
    ai.addEventListener('change', function () {
      var v = ai.value.replace(/[₹,\s]/g, '');
      if (v !== '' && !/^\d+(\.\d{1,2})?$/.test(v)) return tell('Enter the quote as a number, such as 45000.', true);
      change(l, { amount: v === '' ? null : +v });
    });

    function choose(id, label, options, value, fn) {
      var w = put(plan, el('div')), lab = put(w, el('label', '', label)), s = put(w, select(label, options, value, fn));
      s.removeAttribute('aria-label');
      s.id = lab.htmlFor = id;
    }
    choose('crm-priority', 'Priority', PRIORITIES.map(function (p) { return [p, p]; }), l.priority, function (v) { change(l, { priority: v }); });
    if (work && work.people().length > 1) choose('crm-owner', 'Assigned to', work.peopleOptions(), l.owner_id || '', function (v) { change(l, { owner_id: +v || null }); });
    if (l.stage === 'Lost') choose('crm-reason', 'Why it was lost', [['', 'Not noted']].concat(REASONS.map(function (p) { return [p, p]; })), l.lost_reason, function (v) { change(l, { lost_reason: v }); });

    var facts = put(side, el('dl', 'crm-facts'));
    [['Service', l.service], ['Email', l.email], ['Phone', l.phone], ['Budget', l.budget], ['Needed', l.timeline], ['Reply by', l.reply_by],
      ['Found us through', l.source && sourceOf(l) !== l.source ? sourceOf(l) + ' (' + l.source + ')' : l.source], ['Came from', (CHANNELS[l.channel] || l.channel) + (l.source_page ? ', ' + l.source_page : '')], ['Received', nice(l.created_at) + ', ' + clock(l.created_at)]]
      .forEach(function (f) {
        if (!f[1]) return;
        var x = put(facts, el('div'));
        put(x, el('dt', '', f[0]));
        put(x, el('dd', '', f[1]));
      });
    if (l.details) put(side, el('p', 'crm-details', l.details));
    var mail = l.email.toLowerCase(), tail = d.slice(-10);
    var same = leads.filter(function (x) { return x.id !== l.id && (mail && x.email.toLowerCase() === mail || tail.length === 10 && phoneDigits(x.phone).slice(-10) === tail); });
    if (same.length) {
      put(side, el('h3', 'crm-same', 'Other enquiries from this customer'));
      var sl = put(side, el('ul', 'crm-list'));
      same.forEach(function (x) { row(sl, x, 'all'); });
    }
    var minor = put(side, el('div', 'crm-minor'));
    put(minor, button('crm-link', 'Edit details', function () { editLead(l); }));
    if (owner()) put(minor, button('crm-link is-bad', 'Delete lead', function () { removeLead(l); }));

    if (work) work.lead(side, l);
    put(side, el('h3', 'crm-same crm-notes', 'Notes and history'));
    var form = put(side, el('form', 'crm-note'));
    var nl = put(form, el('label', '', 'Add a note')), ta = put(form, el('textarea'));
    ta.id = nl.htmlFor = 'crm-note';
    ta.rows = 3;
    ta.maxLength = 4000;
    put(form, el('button', 'crm-btn', 'Save note')).type = 'submit';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ta.value.trim()) return ta.focus();
      store.note(l.id, ta.value.trim()).then(function (r) {
        ta.value = '';
        if (open === l.id) paintHistory(r.history);
        tell('Note saved');
      }).catch(failed);
    });
    put(side, el('ul', 'crm-history'));
    store.history(l.id).then(function (r) { if (open === l.id) paintHistory(r.history); }).catch(failed);
  }
  function clock(s) {
    var h = +s.slice(11, 13);
    return (h % 12 || 12) + ':' + s.slice(14, 16) + (h < 12 ? ' am' : ' pm');
  }
  function paintHistory(items) {
    var ul = side.querySelector('.crm-history');
    if (!ul) return;
    ul.textContent = '';
    if (!items.length) put(ul, el('li', 'crm-empty', 'No notes yet.'));
    items.forEach(function (n) {
      var li = put(ul, el('li', n.kind === 'note' ? 'is-note' : ''));
      put(li, el('p', '', n.body));
      put(li, el('span', '', [n.author, nice(n.created_at) + ', ' + clock(n.created_at)].filter(Boolean).join(', ')));
    });
  }

  /* ---------- windows for adding, editing and deleting ---------- */
  function dialog(title) {
    var d = el('dialog', 'crm-dialog');
    put(d, el('h2', '', title)).id = 'crm-dialog-title';
    d.setAttribute('aria-labelledby', 'crm-dialog-title');
    d.addEventListener('close', function () { d.remove(); });
    put(root, d);
    return d;
  }
  function editLead(l) {
    var d = dialog(l ? 'Edit details' : 'Add a lead');
    var f = put(d, el('form', 'crm-form'));
    f.noValidate = true;
    var get = {};
    function field(key, label, make) {
      var w = put(f, el('div')), lab = put(w, el('label', '', label)), i = put(w, make());
      i.id = lab.htmlFor = 'crm-f-' + key;
      if (l && l[key]) i.value = l[key];
      get[key] = i;
      return i;
    }
    function text(type, max) { return function () { var i = el('input'); i.type = type; i.maxLength = max; i.autocomplete = 'off'; return i; }; }
    field('name', 'Name', text('text', 100));
    field('company', 'Company (optional)', text('text', 120));
    field('phone', 'Phone (optional)', text('tel', 30));
    field('email', 'Email (optional)', text('email', 254));
    field('service', 'Service', function () {
      var list = SERVICES.slice();
      if (l && l.service && list.indexOf(l.service) < 0) list.push(l.service);
      return select('Service', [['', 'Not decided']].concat(list.map(function (s) { return [s, s]; })), l ? l.service : '', function () {});
    }).removeAttribute('aria-label');
    field('source', 'Found us through', function () {
      var list = SOURCES.slice(), now = l ? l.source : '';
      if (now && list.indexOf(now) < 0) list.unshift(now);
      return select('Found us through', [['', 'Not known']].concat(list.map(function (s) { return [s, s]; })), now, function () {});
    }).removeAttribute('aria-label');
    field('details', 'Project (optional)', function () { var t = el('textarea'); t.rows = 4; t.maxLength = 5000; return t; });
    var err = put(f, el('p', 'crm-alert'));
    err.hidden = true;
    err.setAttribute('role', 'alert');
    var row = put(f, el('div', 'crm-dialog-acts'));
    put(row, button('crm-btn', 'Cancel', function () { d.close(); }));
    var ok = put(row, el('button', 'crm-btn is-main', l ? 'Save' : 'Add lead'));
    ok.type = 'submit';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {};
      Object.keys(get).forEach(function (k) { v[k] = get[k].value.trim(); });
      var bad = !v.name ? ['name', 'Enter a name.'] : v.email && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v.email) ? ['email', 'Use the format name@company.com.'] : null;
      if (bad) { err.textContent = bad[1]; err.hidden = false; return get[bad[0]].focus(); }
      ok.disabled = true;
      (l ? store.save(l.id, v) : store.add(v)).then(function (r) {
        d.close();
        if (l) swap(r.lead); else leads.unshift(r.lead);
        if (l) draw(); else openLead(r.lead.id);
        tell(l ? 'Saved' : 'Lead added');
      }).catch(function (e2) { ok.disabled = false; err.textContent = e2.message; err.hidden = false; });
    });
    d.showModal();
    get.name.focus();
  }
  function removeLead(l) {
    var d = dialog('Delete ' + l.name + '?');
    put(d, el('p', '', 'This removes the lead with its notes and history. It cannot be undone.'));
    var row = put(d, el('div', 'crm-dialog-acts'));
    put(row, button('crm-btn', 'Keep it', function () { d.close(); }));
    put(row, button('crm-btn is-danger', 'Delete lead', function () {
      store.remove(l.id).then(function () {
        d.close();
        leads = leads.filter(function (x) { return x.id !== l.id; });
        openLead(0);
        tell('Lead deleted');
      }).catch(function (e) { d.close(); failed(e); });
    }));
    d.showModal();
  }

  /* ---------- quotes, invoices, projects, tasks and messages (js/crm-work.js) ---------- */
  var work = opts.work && window.ZLCRMWork({
    el: el, put: put, button: button, select: select, dialog: dialog, tell: tell, failed: failed, openLead: openLead, money: money, nice: nice, due: due, today: today, plus: plus,
    phone: phoneDigits, byId: byId, swap: swap, change: change, store: store, demo: opts.demo, leads: function () { return leads; }, redraw: function () { draw(); }
  });

  /* ---------- dashboard (js/crm-dash.js) ---------- */
  var dash = window.ZLCRMDash({
    el: el, put: put, button: button, select: select, dialog: dialog, row: row, tell: tell, failed: failed, openLead: openLead,
    money: money, nice: nice, clock: clock, iso: iso, date: date, today: today, active: active, dims: DIMS, demo: opts.demo, store: store,
    leads: function () { return leads; }, prefs: function () { return prefs; }, save: savePrefs, redraw: function () { draw(); },
    leadsWhere: function (f, by) { if (by) sort = { by: by, down: !!COLS[by][2] }; filter = Object.assign(blank(), f); mode = 'list'; shown = 100; view = 'leads'; openLead(0); }
  });

  /* ---------- export ---------- */
  function exportCsv(list) {
    var cols = [['Received', 'created_at'], ['Name', 'name'], ['Company', 'company'], ['Email', 'email'], ['Phone', 'phone'], ['Service', 'service'], ['Details', 'details'],
      ['Budget', 'budget'], ['Needed', 'timeline'], ['Reply by', 'reply_by'], ['Found us through', 'source'], ['Stage', 'stage'], ['Priority', 'priority'], ['Lost reason', 'lost_reason'], ['In stage since', 'stage_at'], ['Quote', 'amount'], ['Follow up', 'follow_up']];
    function cell(v) {
      v = v == null ? '' : String(v);
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;   // stops spreadsheets running it as a formula
      return '"' + v.replace(/"/g, '""') + '"';
    }
    var csv = '\ufeff' + [cols.map(function (c) { return cell(c[0]); })].concat(list.map(function (l) { return cols.map(function (c) { return cell(l[c[1]]); }); }))
      .map(function (r) { return r.join(','); }).join('\r\n');
    var a = el('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'leads-' + today() + '.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    tell(list.length + ' leads exported');
  }
  function toolsView() {
    var look = put(main, el('section', 'crm-block'));
    put(look, el('h2', '', 'Appearance')).id = 'crm-look';
    var set = put(look, el('div', 'crm-theme'));
    set.setAttribute('role', 'radiogroup');
    set.setAttribute('aria-labelledby', 'crm-look');
    [['light', 'Light'], ['dark', 'Dark'], ['device', 'Match this device']].forEach(function (x) {
      var lab = put(set, el('label')), i = put(lab, el('input'));
      i.type = 'radio';
      i.name = 'crm-theme';
      i.value = x[0];
      i.checked = window.ZLCRMTheme.get() === x[0];
      i.addEventListener('change', function () { window.ZLCRMTheme.set(x[0]); });
      put(lab, el('span', '', x[1]));
    });

    if (owner()) limitsForm();
    if (opts.tools) opts.tools({ main: main, el: el, put: put, button: button, select: select, tell: tell, failed: failed, refresh: refresh, today: today, nice: nice, clock: clock, dialog: dialog, work: work, redraw: draw });
  }
  function limitsForm() {
    var wait = put(main, el('section', 'crm-block'));
    put(wait, el('h2', '', 'Waiting too long'));
    put(wait, el('p', 'crm-help', 'Point out a lead when it has been in a stage for this many days and has no follow-up date. Use 0 for never.'));
    var f = put(wait, el('form', 'crm-limits')), get = {};
    f.noValidate = true;
    Object.keys(limits).forEach(function (s) {
      var w = put(f, el('div')), lab = put(w, el('label', '', s)), i = put(w, el('input'));
      i.type = 'number';
      i.min = 0;
      i.max = 365;
      i.id = lab.htmlFor = 'crm-limit-' + s.toLowerCase();
      i.value = limits[s];
      get[s] = i;
    });
    put(f, el('button', 'crm-btn', 'Save days')).type = 'submit';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {}, bad = null;
      Object.keys(get).forEach(function (s) { v[s] = Number(get[s].value); if (!bad && !/^\d{1,3}$/.test(get[s].value) || v[s] > 365) bad = bad || get[s]; });
      if (bad) { tell('Enter whole days, from 0 to 365.', true); return bad.focus(); }
      store.limits(v).then(function (r) { limits = r.limits; tell('Saved'); }).catch(failed);
    });
  }

  function refresh(id) {
    return store.all().then(function (r) {
      leads = r.leads;
      limits = r.limits;
      if (work && r.work) work.set(r.work);
      if (r.prefs && !Array.isArray(r.prefs)) prefs = r.prefs;
      if (id) { view = 'today'; openLead(id); } else draw();
    });
  }

  /* ---------- start ---------- */
  if (opts.ready) opts.ready(function () {
    root.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    refresh();
  });
  refresh().then(function () { if (fromHash()) show(fromHash()); }).catch(function (e) { main.textContent = ''; put(main, el('p', 'crm-empty', e.message)); });
  // Look for new enquiries when you come back to this tab
  if (!opts.demo) document.addEventListener('visibilitychange', function () {
    if (document.hidden || root.querySelector('dialog') || view === 'tools' || side.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    var note = side.querySelector('textarea');
    if (!note || !note.value) refresh().catch(function () {});
  });
};
