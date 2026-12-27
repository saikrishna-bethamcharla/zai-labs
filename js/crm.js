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

  var leads = [], view = 'today', open = 0, filter = { text: '', stage: '', service: '' }, shown = 100;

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
  function money(n) { return '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function active(l) { return l.stage !== 'Won' && l.stage !== 'Lost'; }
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
  var TABS = [['today', 'Today'], ['leads', 'Leads'], ['reports', 'Reports']].concat([['tools', 'Settings']]);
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
  function draw() {
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.view === view)); });
    root.classList.toggle('has-open', !!open);
    var top = main.scrollTop;
    main.textContent = '';
    ({ today: todayView, leads: leadsView, reports: reportsView, tools: toolsView })[view]();
    main.scrollTop = top;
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
      var d = put(when, el('span', l.follow_up < today() ? 'is-late' : '', due(l.follow_up)));
      if (mode === 'all') d.textContent = 'Follow up: ' + d.textContent.toLowerCase().replace(/^\d.*/, function () { return due(l.follow_up); });
    } else put(when, el('span', '', nice(l.created_at)));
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
    section('New enquiries', leads.filter(function (l) { return l.stage === 'New'; }), 'new', 'No new enquiries. Each one shows here until you move it to another stage.');
    var week = plus(7);
    section('Next 7 days', leads.filter(function (l) { return active(l) && l.follow_up > now && l.follow_up <= week; })
      .sort(function (a, b) { return a.follow_up < b.follow_up ? -1 : 1; }), 'due', 'No follow-ups planned.');
  }

  function matching() {
    var t = filter.text.trim().toLowerCase(), digits = t.replace(/\D/g, '');
    return leads.filter(function (l) {
      if (filter.stage && l.stage !== filter.stage) return false;
      if (filter.service && l.service !== filter.service) return false;
      if (!t) return true;
      return [l.name, l.company, l.email, l.service, l.details].join(' ').toLowerCase().indexOf(t) !== -1 ||
        (digits.length > 3 && l.phone.replace(/\D/g, '').indexOf(digits) !== -1);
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
    var used = SERVICES.concat(leads.map(function (l) { return l.service; })).filter(function (s, i, a) { return s && a.indexOf(s) === i; });
    put(tools, select('Stage', [['', 'All stages']].concat(STAGES.map(function (s) { return [s, s]; })), filter.stage, function (v) { filter.stage = v; list(); }));
    put(tools, select('Service', [['', 'All services']].concat(used.map(function (s) { return [s, s]; })), filter.service, function (v) { filter.service = v; list(); }));
    put(tools, button('crm-btn', 'Export', function () { exportCsv(matching()); }));
    var out = put(main, el('div'));
    find.addEventListener('input', function () { filter.text = find.value; shown = 100; list(); });
    function list() {
      out.textContent = '';
      var hits = matching();
      put(out, el('p', 'crm-count', hits.length === 1 ? '1 lead' : hits.length + ' leads'));
      if (!hits.length) return put(out, el('p', 'crm-empty', leads.length ? 'No lead matches. Try fewer words or another stage.' : 'No leads yet. Enquiries from your website will appear here.'));
      var ul = put(out, el('ul', 'crm-list'));
      hits.slice(0, shown).forEach(function (l) { row(ul, l, 'all'); });
      if (hits.length > shown) put(out, button('crm-btn', 'Show more', function () { shown += 200; list(); }));
    }
    list();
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
    function act(text, href, label) {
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
      act('WhatsApp', 'https://wa.me/' + d + '?text=' + encodeURIComponent('Hi ' + l.name.split(' ')[0] + ', this is Zai Labs. Thank you for your enquiry' + (l.service ? ' about ' + l.service : '') + '.'), 'In the real CRM, this opens a WhatsApp chat with the customer.');
      act('Call', 'tel:+' + d, 'In the real CRM, this calls the customer.');
    }
    if (l.email) act('Email', 'mailto:' + encodeURIComponent(l.email).replace('%40', '@') + '?subject=' + encodeURIComponent('Your enquiry to Zai Labs'), 'In the real CRM, this starts an email to the customer.');

    var stages = put(side, el('div', 'crm-stages'));
    stages.setAttribute('role', 'group');
    stages.setAttribute('aria-label', 'Stage');
    STAGES.forEach(function (s) {
      var b = put(stages, button('', s, function () { if (s !== l.stage) change(l, { stage: s }).then(function () { var on = side.querySelector('.crm-stages [aria-pressed="true"]'); if (on) on.focus(); }); }));
      b.setAttribute('aria-pressed', String(s === l.stage));
    });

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

    var facts = put(side, el('dl', 'crm-facts'));
    [['Service', l.service], ['Email', l.email], ['Phone', l.phone], ['Budget', l.budget], ['Needed', l.timeline], ['Reply by', l.reply_by],
      ['Found us through', l.source], ['Came from', (CHANNELS[l.channel] || l.channel) + (l.source_page ? ', ' + l.source_page : '')], ['Received', nice(l.created_at) + ', ' + clock(l.created_at)]]
      .forEach(function (f) {
        if (!f[1]) return;
        var x = put(facts, el('div'));
        put(x, el('dt', '', f[0]));
        put(x, el('dd', '', f[1]));
      });
    if (l.details) put(side, el('p', 'crm-details', l.details));
    var minor = put(side, el('div', 'crm-minor'));
    put(minor, button('crm-link', 'Edit details', function () { editLead(l); }));
    put(minor, button('crm-link is-bad', 'Delete lead', function () { removeLead(l); }));

    put(side, el('h3', '', 'Notes and history'));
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

  /* ---------- reports: one colour, with a number on every bar ---------- */
  function reportsView() {
    var won = leads.filter(function (l) { return l.stage === 'Won'; }), lost = leads.filter(function (l) { return l.stage === 'Lost'; });
    function total(list) { return list.reduce(function (n, l) { return n + (l.amount || 0); }, 0); }
    var quoted = leads.filter(function (l) { return l.stage === 'Quoted'; });
    var facts = put(main, el('dl', 'crm-totals'));
    [['Waiting for an answer', money(total(quoted)), quoted.length + (quoted.length === 1 ? ' quote' : ' quotes')],
      ['Won', money(total(won)), won.length + (won.length === 1 ? ' project' : ' projects')],
      ['Win rate', won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) + '%' : 'No data yet', won.length + ' won, ' + lost.length + ' lost']]
      .forEach(function (x) { var b = put(facts, el('div')); put(b, el('dt', '', x[0])); put(b, el('dd', '', x[1])); put(b, el('dd', 'crm-sub', x[2])); });
    var grid = put(main, el('div', 'crm-charts'));
    function bars(title, rows) {
      var s = put(grid, el('section'));
      put(s, el('h2', '', title));
      var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat(1)), ul = put(s, el('ul', 'crm-bars'));
      rows.forEach(function (r) {
        var li = put(ul, el('li'));
        put(li, el('span', '', r[0]));
        put(put(li, el('span', 'crm-track')), el('i')).style.width = r[1] / max * 100 + '%';
        put(li, el('b', '', r[1]));
      });
    }
    var months = [], now = new Date();
    for (var i = 5; i >= 0; i--) months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
    bars('Leads by month', months.map(function (m) {
      var key = iso(m).slice(0, 7);
      return [m.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }), leads.filter(function (l) { return l.created_at.slice(0, 7) === key; }).length];
    }));
    bars('Leads by stage', STAGES.map(function (s) { return [s, leads.filter(function (l) { return l.stage === s; }).length]; }));
    var by = {};
    leads.forEach(function (l) { var s = l.service || 'Not decided'; by[s] = (by[s] || 0) + 1; });
    bars('Leads by service', Object.keys(by).map(function (s) { return [s, by[s]]; }).sort(function (a, b) { return b[1] - a[1]; }));
  }

  /* ---------- export ---------- */
  function exportCsv(list) {
    var cols = [['Received', 'created_at'], ['Name', 'name'], ['Company', 'company'], ['Email', 'email'], ['Phone', 'phone'], ['Service', 'service'], ['Details', 'details'],
      ['Budget', 'budget'], ['Needed', 'timeline'], ['Reply by', 'reply_by'], ['Found us through', 'source'], ['Stage', 'stage'], ['Quote', 'amount'], ['Follow up', 'follow_up']];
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
    if (opts.tools) opts.tools({ main: main, el: el, put: put, button: button, select: select, tell: tell, failed: failed, refresh: refresh, today: today });
  }

  function refresh(id) {
    return store.all().then(function (r) {
      leads = r.leads;
      if (id) { view = 'today'; openLead(id); } else draw();
    });
  }

  /* ---------- start ---------- */
  refresh().then(function () { if (fromHash()) show(fromHash()); }).catch(function (e) { main.textContent = ''; put(main, el('p', 'crm-empty', e.message)); });
  // Look for new enquiries when you come back to this tab
  if (!opts.demo) document.addEventListener('visibilitychange', function () {
    if (document.hidden || root.querySelector('dialog') || view === 'tools' || side.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    var note = side.querySelector('textarea');
    if (!note || !note.value) refresh().catch(function () {});
  });
};
