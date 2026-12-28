/* ============================================================
   ZAI LABS CRM — the dashboard
   A grid of widgets that each person can add, change, move and remove.
   Used by js/crm.js. The charts are plain HTML and SVG, with no library.
   ============================================================ */
window.ZLCRMDash = function (ui) {
  'use strict';
  var el = ui.el, put = ui.put, button = ui.button, DIMS = ui.dims;
  var SVG = 'http://www.w3.org/2000/svg';

  function add(n, l) { return n + (l.amount || 0); }
  function inStage(s) { return function (l) { return l.stage === s; }; }
  function count(s) { return function (list) { return list.filter(inStage(s)).length; }; }
  function value(s) { return function (list) { return list.filter(inStage(s)).reduce(add, 0); }; }
  function whole(n) { return n.toLocaleString('en-IN'); }
  // name, how to work it out (null: nothing to work out), how to write it, and whether the parts add up to a whole
  var MEASURES = {
    leads: ['Enquiries', function (list) { return list.length; }, whole, true],
    won: ['Projects won', count('Won'), whole, true],
    lost: ['Leads lost', count('Lost'), whole, true],
    wonvalue: ['Won value', value('Won'), ui.money, true],
    open: ['Quotes waiting for an answer', value('Quoted'), ui.money, true],
    rate: ['Win rate', function (list) { var w = count('Won')(list), l = count('Lost')(list); return w + l ? w / (w + l) * 100 : null; }, function (n) { return Math.round(n) + '%'; }],
    average: ['Average project value', function (list) { var w = list.filter(function (l) { return l.stage === 'Won' && l.amount; }); return w.length ? Math.round(w.reduce(add, 0) / w.length) : null; }, ui.money],
    days: ['Average days to win', function (list) {
      var w = list.filter(inStage('Won'));
      return w.length ? w.reduce(function (n, l) { return n + Math.max(0, gap(l.created_at, l.stage_at)); }, 0) / w.length : null;
    }, function (n) { return (Math.round(n * 10) / 10) + (n === 1 ? ' day' : ' days'); }]
  };
  var LISTS = { due: 'Follow-ups to do', recent: 'Latest enquiries', activity: 'Recent activity' };
  var LOOKS = { columns: 'Columns', line: 'Line', bars: 'Bars', donut: 'Donut', table: 'Table with all figures' };
  var SIZES = { 1: 'Small', 2: 'Medium', 4: 'Full width' };
  var PERIODS = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['month', 'This month'], ['last', 'Last month'],
    ['fy', 'This financial year'], ['year', 'This calendar year'], ['all', 'All time'], ['custom', 'Choose dates']];
  var STANDARD = [
    { t: 'number', m: 'leads', s: 1 }, { t: 'number', m: 'open', s: 1 }, { t: 'number', m: 'wonvalue', s: 1 }, { t: 'number', m: 'rate', s: 1 },
    { t: 'chart', m: 'leads', by: 'time', look: 'columns', s: 2 }, { t: 'chart', m: 'leads', by: 'stage', look: 'bars', s: 2 },
    { t: 'chart', m: 'leads', by: 'service', look: 'donut', s: 2 }, { t: 'list', w: 'due', s: 2 },
    { t: 'chart', m: 'wonvalue', by: 'source', look: 'table', s: 2 }, { t: 'list', w: 'activity', s: 2 }
  ];

  function gap(a, b) { return Math.round((ui.date(b) - ui.date(a)) / 864e5); }
  function shift(s, days) { var d = ui.date(s); d.setDate(d.getDate() + days); return ui.iso(d); }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- what is saved ---------- */
  function allowed(w) {   // the looks that suit a chart
    return w.by === 'time' ? ['columns', 'line', 'table'] : ['bars'].concat(MEASURES[w.m][3] ? ['donut'] : [], ['table']);
  }
  function good(w) {
    if (!w || !SIZES[w.s]) return false;
    if (w.t === 'number') return has(MEASURES, w.m);
    if (w.t === 'list') return has(LISTS, w.w);
    return w.t === 'chart' && has(MEASURES, w.m) && (w.by === 'time' || has(DIMS, w.by)) && allowed(w).indexOf(w.look) >= 0;
  }
  function state() {
    var p = ui.prefs(), d = p.dash;
    if (!d || !Array.isArray(d.widgets)) d = p.dash = { period: '90', from: '', to: '', service: '', source: '', widgets: copy(STANDARD) };
    if (!d.checked) { d.widgets = d.widgets.filter(good); Object.defineProperty(d, 'checked', { value: true }); }
    return d;
  }
  var editing = false, watcher = null, tip = null;

  /* ---------- dates ---------- */
  function range(d) {
    var now = ui.today(), y = +now.slice(0, 4), m = +now.slice(5, 7);
    function first(yy, mm) { return ui.iso(new Date(yy, mm - 1, 1)); }
    if (/^\d+$/.test(d.period)) return [shift(now, 1 - d.period), now];
    if (d.period === 'month') return [first(y, m), now];
    if (d.period === 'last') return [first(y, m - 1), shift(first(y, m), -1)];
    if (d.period === 'fy') return [first(m < 4 ? y - 1 : y, 4), now];
    if (d.period === 'year') return [first(y, 1), now];
    var old = ui.leads().reduce(function (a, l) { var s = l.created_at.slice(0, 10); return s < a ? s : a; }, now);
    if (d.period === 'custom') return [d.from || old, d.to && d.to >= (d.from || old) ? d.to : now];
    return [old, now];
  }
  function buckets(from, to) {
    var days = gap(from, to) + 1, out = [], a = from, b, x, name;
    while (a <= to && out.length < 400) {
      x = ui.date(a);
      if (days <= 31) { b = a; name = ui.nice(a); }
      else if (days <= 182) { b = shift(a, 6 - (x.getDay() + 6) % 7); name = 'Week of ' + ui.nice(a); }
      else if (days <= 1100) { b = ui.iso(new Date(x.getFullYear(), x.getMonth() + 1, 0)); name = x.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }); }
      else { b = x.getFullYear() + '-12-31'; name = String(x.getFullYear()); }
      if (b > to) b = to;
      out.push({ name: name, short: name.replace('Week of ', ''), from: a, to: b });
      a = shift(b, 1);
    }
    return out;
  }

  /* ---------- the figures ---------- */
  function groups(w, list, span) {
    if (w.by === 'time') return buckets(span[0], span[1]).map(function (b) {
      b.list = list.filter(function (l) { var s = l.created_at.slice(0, 10); return s >= b.from && s <= b.to; });
      b.where = { from: b.from, to: b.to };
      return b;
    });
    var d = DIMS[w.by], by = {}, names = d[2] ? d[2].slice() : [];
    names.forEach(function (n) { by[n] = []; });
    list.forEach(function (l) {
      var n = d[1](l);
      if (n == null) return;
      if (!has(by, n)) { by[n] = []; names.push(n); }
      by[n].push(l);
    });
    var out = names.map(function (n) { var is = {}; is[w.by] = n; return { name: n, list: by[n], where: { is: is, from: span[0], to: span[1] } }; });
    if (!d[2]) out.sort(function (a, b) { return (MEASURES[w.m][1](b.list) || 0) - (MEASURES[w.m][1](a.list) || 0) || b.list.length - a.list.length; });
    return out;
  }
  function openWhere(g) {
    var d = state(), is = Object.assign({}, g.where && g.where.is);
    if (d.service) is.service = d.service;
    if (d.source) is.source = d.source;
    ui.leadsWhere({ is: is, from: g.where.from, to: g.where.to });
  }

  /* ---------- the hover box ---------- */
  function showTip(host, x, y, title, text) {
    if (!tip) tip = el('div', 'crm-tip');
    tip.textContent = '';
    put(tip, el('strong', '', text));
    put(tip, el('span', '', title));
    put(host, tip);
    var half = tip.offsetWidth / 2;
    tip.style.left = Math.min(Math.max(x, half), host.clientWidth - half) + 'px';
    tip.style.top = Math.max(y - tip.offsetHeight - 8, -30) + 'px';
  }
  function hideTip() { if (tip) tip.remove(); }

  /* ---------- charts ---------- */
  function s(parent, tag, attrs, text) {
    var n = document.createElementNS(SVG, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return put(parent, n);
  }
  function topOf(max, wholeOnly) {   // a round number at or above max, and the step between lines
    var raw = max / 4, unit = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    var step = [1, 2, 2.5, 5, 10].map(function (k) { return k * unit; }).filter(function (k) { return k >= raw; })[0] || 1;
    if (wholeOnly) step = Math.max(1, Math.ceil(step));
    return [Math.max(step, Math.ceil(max / step - 1e-9) * step), step];
  }
  function brief(n, m) {
    if (m === 'rate') return Math.round(n) + '%';
    if (MEASURES[m][2] !== ui.money) return String(+n.toFixed(1));
    return '₹' + (n >= 1e7 ? +(n / 1e7).toFixed(1) + ' cr' : n >= 1e5 ? +(n / 1e5).toFixed(1) + ' lakh' : whole(n));
  }
  function timeChart(box, w, rows) {
    var M = MEASURES[w.m], vals = rows.map(function (g) { return M[1](g.list); });
    var host = put(box, el('div', 'crm-plot'));
    host.tabIndex = 0;
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', title(w) + '. Use the left and right arrow keys to read each value.');
    var say = put(host, el('span', 'crm-hide'));
    say.setAttribute('aria-live', 'polite');
    var at = -1, geo;
    function point(i, speak) {
      at = i;
      var words = vals[i] == null ? 'No data' : M[2](vals[i]);
      showTip(host, geo.x(i), geo.y(vals[i] || 0), rows[i].name, words);
      [].forEach.call(host.querySelectorAll('[data-i]'), function (n) { n.classList.toggle('is-on', +n.dataset.i === i); });
      if (speak) say.textContent = rows[i].name + ': ' + words;
    }
    function leave() { at = -1; hideTip(); [].forEach.call(host.querySelectorAll('.is-on'), function (n) { n.classList.remove('is-on'); }); }
    function draw(width) {
      var old = host.querySelector('svg');
      if (old) old.remove();
      hideTip();
      var H = 220, B = 26, T = 10, top = topOf(Math.max.apply(null, vals.map(function (v) { return v || 0; }).concat(1)), M[2] === whole);
      var marks = [];
      for (var v = 0; v <= top[0] + 1e-9; v += top[1]) marks.push(v);
      var L = Math.max.apply(null, marks.map(function (v) { return brief(v, w.m).length; })) * 7 + 12, W = width - L - 6, slot = W / rows.length;
      geo = { x: function (i) { return L + slot * (i + 0.5); }, y: function (v) { return T + (H - T - B) * (1 - v / top[0]); } };
      var svg = s(host, 'svg', { width: width, height: H, viewBox: '0 0 ' + width + ' ' + H, 'aria-hidden': 'true' });
      marks.forEach(function (v) {
        s(svg, 'line', { x1: L, x2: width - 6, y1: geo.y(v), y2: geo.y(v), 'class': v ? 'g-line' : 'g-base' });
        s(svg, 'text', { x: L - 8, y: geo.y(v) + 4, 'text-anchor': 'end' }, brief(v, w.m));
      });
      var wide = Math.max.apply(null, rows.map(function (g) { return g.short.length; })) * 7.2 + 14, every = Math.max(1, Math.ceil(wide / slot));
      rows.forEach(function (g, i) { if (i % every === 0) s(svg, 'text', { x: Math.max(geo.x(i), L + wide / 2 - 10), y: H - 6, 'text-anchor': 'middle' }, g.short); });
      if (w.look === 'line') {
        var path = '', pen = false;
        vals.forEach(function (v, i) { if (v == null) { pen = false; return; } path += (pen ? 'L' : 'M') + geo.x(i) + ' ' + geo.y(v); pen = true; });
        s(svg, 'path', { d: path, 'class': 'g-path' });
        vals.forEach(function (v, i) { if (v != null) s(svg, 'circle', { cx: geo.x(i), cy: geo.y(v), r: 4, 'class': 'g-dot' + (rows.length > 40 ? ' is-quiet' : ''), 'data-i': i }); });
      } else {
        var bw = Math.max(2, Math.min(36, slot * 0.68, slot - 2));
        vals.forEach(function (v, i) {
          if (!v) return;
          var x = geo.x(i) - bw / 2, y = geo.y(v), b = geo.y(0), r = Math.min(4, bw / 2, b - y);
          s(svg, 'path', { d: 'M' + x + ' ' + b + 'V' + (y + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + b + 'z', 'class': 'g-bar', 'data-i': i });
        });
      }
      svg.onpointermove = function (e) {
        var i = Math.floor((e.clientX - svg.getBoundingClientRect().left - L) / slot);
        if (i >= 0 && i < rows.length) { if (i !== at) point(i); } else leave();
      };
      svg.onpointerleave = leave;
      svg.onclick = function () { if (at >= 0 && rows[at].list.length && !editing) openWhere(rows[at]); };
    }
    host.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        point(Math.min(rows.length - 1, Math.max(0, at < 0 ? (e.key === 'ArrowRight' ? 0 : rows.length - 1) : at + (e.key === 'ArrowRight' ? 1 : -1))), true);
      } else if (e.key === 'Enter' && at >= 0 && rows[at].list.length && !editing) openWhere(rows[at]);
    });
    host.addEventListener('blur', leave);
    host.redraw = draw;
    draw(host.clientWidth || 400);
    if (watcher) watcher.observe(host);
  }
  function bars(box, w, rows) {
    var M = MEASURES[w.m], ul = put(box, el('ul', 'crm-bars')), cap = 10;
    var max = Math.max.apply(null, rows.map(function (g) { return M[1](g.list) || 0; }).concat(1e-9));
    rows.slice(0, cap).forEach(function (g) {
      var v = M[1](g.list), b = put(put(ul, el('li')), button('', '', function () { openWhere(g); }));
      b.disabled = editing || !g.list.length;
      put(b, el('span', '', g.name));
      put(put(b, el('span', 'crm-track')), el('i')).style.width = (v || 0) / max * 100 + '%';
      put(b, el('b', '', v == null ? 'No data' : M[2](v)));
    });
    if (rows.length > cap) put(box, el('p', 'crm-sub', (rows.length - cap) + ' more are not shown. Choose the table look to see them all.'));
  }
  // Each group keeps its colour whatever the filters are, because the order comes from all leads
  function colourOrder(by) {
    var all = groups({ by: by, m: 'leads' }, ui.leads(), ['', '9999']);
    return all.map(function (g) { return g.name; });
  }
  function donut(box, w, rows) {
    var M = MEASURES[w.m], order = colourOrder(w.by), parts = [], other = { name: 'Other', v: 0, c: 0 };
    rows.forEach(function (g) {
      var v = M[1](g.list), c = order.indexOf(g.name) + 1;
      if (!v) return;
      if (c >= 1 && c <= 5) parts.push({ name: g.name, v: v, c: c, g: g }); else other.v += v;
    });
    parts.sort(function (a, b) { return a.c - b.c; });
    if (other.v) parts.push(other);
    var sum = parts.reduce(function (n, p) { return n + p.v; }, 0);
    if (!sum) return put(box, el('p', 'crm-empty', 'Nothing to show for these dates.'));
    var wrap = put(box, el('div', 'crm-donut')), host = put(wrap, el('div', 'crm-ring'));
    var svg = s(host, 'svg', { viewBox: '0 0 160 160', width: 160, height: 160, 'aria-hidden': 'true' }), R = 64, round = 2 * Math.PI * R, at = 0;
    parts.forEach(function (p) {
      var len = p.v / sum * round, space = parts.length > 1 ? Math.min(2, len / 2) : 0;
      var arc = s(svg, 'circle', { cx: 80, cy: 80, r: R, 'class': 'g-arc', 'stroke-dasharray': (len - space) + ' ' + (round - len + space), 'stroke-dashoffset': -at, transform: 'rotate(-90 80 80)' });
      arc.style.stroke = 'var(--hue-' + p.c + ')';
      var mid = (at + len / 2) / round * 2 * Math.PI - Math.PI / 2;
      arc.addEventListener('pointerenter', function () { showTip(host, 80 + R * Math.cos(mid), 80 + R * Math.sin(mid), p.name, M[2](p.v) + ', ' + Math.round(p.v / sum * 100) + '%'); });
      arc.addEventListener('pointerleave', hideTip);
      if (p.g) arc.addEventListener('click', function () { if (!editing) openWhere(p.g); });
      at += len;
    });
    put(host, el('strong', '', brief(sum, w.m)));
    var ul = put(wrap, el('ul', 'crm-key-list'));
    parts.forEach(function (p) {
      var b = put(put(ul, el('li')), button('', '', function () { openWhere(p.g); }));
      b.disabled = editing || !p.g;
      put(b, el('i')).style.background = 'var(--hue-' + p.c + ')';
      put(b, el('span', '', p.name));
      put(b, el('b', '', M[2](p.v) + ' (' + Math.round(p.v / sum * 100) + '%)'));
    });
  }
  function figures(box, w, rows) {
    var wrap = put(box, el('div', 'crm-scroll')), table = put(wrap, el('table', 'crm-table')), hr = put(put(table, el('thead')), el('tr')), tb = put(table, el('tbody'));
    var cols = ['leads', 'won', 'rate', 'wonvalue'];
    if (cols.indexOf(w.m) < 0) cols.push(w.m);
    [w.by === 'time' ? 'When' : DIMS[w.by][0]].concat(cols.map(function (c) { return { leads: 'Leads', won: 'Won' }[c] || MEASURES[c][0]; })).forEach(function (h) { put(hr, el('th', '', h)).scope = 'col'; });
    rows.forEach(function (g) {
      var tr = put(tb, el('tr')), th = put(tr, el('th'));
      th.scope = 'row';
      if (g.list.length && !editing) put(th, button('crm-link', g.name, function () { openWhere(g); })); else th.textContent = g.name;
      cols.forEach(function (c) { var v = MEASURES[c][1](g.list); put(tr, el('td', '', v == null ? 'None yet' : MEASURES[c][2](v))); });
    });
  }

  /* ---------- widgets ---------- */
  function title(w) {
    if (w.t === 'number') return MEASURES[w.m][0];
    if (w.t === 'list') return LISTS[w.w];
    if (w.look === 'table') return w.by === 'time' ? 'Results over time' : 'Results by ' + DIMS[w.by][0].toLowerCase();
    return MEASURES[w.m][0] + (w.by === 'time' ? ' over time' : ' by ' + DIMS[w.by][0].toLowerCase());
  }
  function fill(box, w, now, before, span) {
    var M = MEASURES[w.m];
    if (w.t === 'number') {
      var v = M[1](now), old = before && M[1](before);
      put(box, el('p', 'crm-big', v == null ? 'No data yet' : M[2](v)));
      put(box, el('p', 'crm-sub', !before ? 'All time' : (old == null ? 'No data' : M[2](old)) + ' in the period before'));
    } else if (w.t === 'list') {
      if (w.w === 'activity') {
        var wait = put(box, el('p', 'crm-empty', 'Loading'));
        return ui.store.activity().then(function (r) {
          wait.remove();
          if (!r.activity.length) return put(box, el('p', 'crm-empty', 'No activity yet.'));
          var ul = put(box, el('ul', 'crm-feed'));
          r.activity.slice(0, 6).forEach(function (h) {
            var li = put(ul, el('li')), top = put(li, el('p'));
            put(top, button('crm-link', h.name, function () { ui.openLead(+h.lead_id); }));
            put(top, el('span', '', h.kind === 'note' ? 'Note: ' + h.body : h.body));
            put(li, el('span', 'crm-sub', ui.nice(h.created_at) + ', ' + ui.clock(h.created_at)));
          });
        }).catch(function (e) { wait.textContent = e.message; });
      }
      var d = state(), list = ui.leads().filter(function (l) { return (!d.service || DIMS.service[1](l) === d.service) && (!d.source || DIMS.source[1](l) === d.source); });
      if (w.w === 'due') list = list.filter(function (l) { return ui.active(l) && l.follow_up; }).sort(function (a, b) { return a.follow_up < b.follow_up ? -1 : a.follow_up > b.follow_up ? 1 : 0; });
      else list = list.slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
      if (!list.length) return put(box, el('p', 'crm-empty', w.w === 'due' ? 'No follow-ups planned.' : 'No enquiries yet.'));
      var rows = put(box, el('ul', 'crm-list'));
      list.slice(0, 4).forEach(function (l) { ui.row(rows, l, w.w === 'due' ? 'due' : 'new'); });
      if (list.length > 4) put(box, button('crm-link', 'See ' + (list.length - 4) + ' more', function () {
        ui.leadsWhere({ is: { service: d.service, source: d.source }, follow: w.w === 'due' ? 'planned' : '' }, w.w === 'due' ? 'follow_up' : 'created_at');
      }));
    } else {
      var g = groups(w, now, span);
      if (!now.length || !g.some(function (x) { return x.list.length; })) return put(box, el('p', 'crm-empty', 'Nothing to show for these dates.'));
      ({ columns: timeChart, line: timeChart, bars: bars, donut: donut, table: figures })[w.look](box, w, g);
    }
  }

  function show(main) {
    var d = state(), span = range(d);
    if (watcher) watcher.disconnect();
    watcher = window.ResizeObserver ? new ResizeObserver(function (list) {
      list.forEach(function (x) { var w = Math.round(x.contentRect.width); if (w && x.target.lastWidth !== w) { x.target.lastWidth = w; x.target.redraw(w); } });
    }) : null;
    function keep() { ui.save(); ui.redraw(); }

    var top = put(main, el('div', 'crm-filters crm-dash-top'));
    put(top, ui.select('Dates', PERIODS, d.period, function (v) { d.period = v; if (v === 'custom' && !d.from) { d.from = span[0]; d.to = span[1]; } keep(); }));
    if (d.period === 'custom') [['from', 'From'], ['to', 'to']].forEach(function (x) {
      var w = put(top, el('div', 'crm-date')), lab = put(w, el('label', '', x[1])), i = put(w, el('input'));
      i.type = 'date';
      i.id = lab.htmlFor = 'crm-dash-' + x[0];
      i.value = d[x[0]];
      i.addEventListener('change', function () { d[x[0]] = i.value; keep(); });
    });
    [['service', 'All services'], ['source', 'All sources']].forEach(function (x) {
      var have = ui.leads().map(DIMS[x[0]][1]).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
      if (d[x[0]] && have.indexOf(d[x[0]]) < 0) have.push(d[x[0]]);
      put(top, ui.select(DIMS[x[0]][0], [['', x[1]]].concat(have.map(function (v) { return [v, v]; })), d[x[0]], function (v) { d[x[0]] = v; keep(); }));
    });
    if (!ui.demo) put(top, button('crm-btn', 'Print or save as PDF', function () { window.print(); }));
    var edit = put(top, button('crm-btn' + (editing ? ' is-main' : ''), editing ? 'Done' : 'Customise', function () { editing = !editing; ui.redraw(); main.querySelector('.crm-edit-btn').focus(); }));
    edit.classList.add('crm-edit-btn');

    if (editing) {
      var help = put(main, el('div', 'crm-editing'));
      put(help, el('p', '', 'Drag a box to move it, or use its buttons. Changes are saved as you make them.'));
      put(help, button('crm-btn', 'Add a box', function () { form(null); }));
      put(help, button('crm-link', 'Go back to the standard dashboard', function () {
        var ask = ui.dialog('Go back to the standard dashboard?'), row;
        put(ask, el('p', '', 'This removes your own layout. Your leads are not affected.'));
        row = put(ask, el('div', 'crm-dialog-acts'));
        put(row, button('crm-btn', 'Keep mine', function () { ask.close(); }));
        put(row, button('crm-btn is-main', 'Use the standard one', function () { ask.close(); d.widgets = copy(STANDARD); keep(); }));
        ask.showModal();
      }));
    }
    put(main, el('p', 'crm-range', ui.nice(span[0]) + ' to ' + ui.nice(span[1]) + '. Figures count the enquiries received on these dates.'));

    function within(a, b) {
      return ui.leads().filter(function (l) {
        var got = l.created_at.slice(0, 10);
        return got >= a && got <= b && (!d.service || DIMS.service[1](l) === d.service) && (!d.source || DIMS.source[1](l) === d.source);
      });
    }
    var now = within(span[0], span[1]), before = d.period === 'all' ? null : within(shift(span[0], -gap(span[0], span[1]) - 1), shift(span[0], -1));
    var grid = put(main, el('div', 'crm-grid' + (editing ? ' is-editing' : ''))), held = -1;
    if (!d.widgets.length) put(grid, el('p', 'crm-empty', 'Your dashboard is empty. Choose Customise, then Add a box.'));
    d.widgets.forEach(function (w, i) {
      var box = put(grid, el('section', 'crm-widget is-' + w.s + ' is-' + w.t)), head = put(box, el('h2', '', title(w)));
      box.setAttribute('aria-label', head.textContent);
      if (editing) {
        var tools = put(box, el('div', 'crm-widget-tools'));
        var act = function (text, fn, off) { var b = put(tools, button('crm-link', text, fn)); b.disabled = !!off; b.setAttribute('aria-label', text + ': ' + title(w)); return b; };
        act('Earlier', function () { go(i, i - 1, 0); }, !i);
        act('Later', function () { go(i, i + 1, 1); }, i === d.widgets.length - 1);
        act('Change', function () { form(w); });
        act('Remove', function () { d.widgets.splice(i, 1); keep(); ui.tell(title(w) + ' removed'); main.querySelector('.crm-edit-btn').focus(); }).classList.add('is-bad');
        box.draggable = true;
        box.addEventListener('dragstart', function (e) { held = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', title(w)); box.classList.add('is-moving'); });
        box.addEventListener('dragend', function () { held = -1; box.classList.remove('is-moving'); });
        box.addEventListener('dragover', function (e) { if (held >= 0 && held !== i) { e.preventDefault(); box.classList.add('is-over'); } });
        box.addEventListener('dragleave', function (e) { if (!box.contains(e.relatedTarget)) box.classList.remove('is-over'); });
        box.addEventListener('drop', function (e) { if (held < 0) return; e.preventDefault(); go(held, i); });
      }
      fill(box, w, now, before, span);
    });
    function go(from, to, tool) {
      d.widgets.splice(to, 0, d.widgets.splice(from, 1)[0]);
      keep();
      if (tool == null) return;
      var set = main.querySelectorAll('.crm-widget')[to].querySelectorAll('.crm-widget-tools button'), b = set[tool].disabled ? set[1 - tool] : set[tool];
      b.focus();
    }

    /* add or change one box */
    function form(w) {
      var v = w ? copy(w) : { t: 'chart', m: 'leads', by: 'service', look: 'bars', s: 2 };
      var box = ui.dialog(w ? 'Change this box' : 'Add a box'), f = put(box, el('form', 'crm-form')), fields = put(f, el('div', 'crm-form'));
      function field(id, label, options, value, fn) {
        var p = put(fields, el('div')), lab = put(p, el('label', '', label)), x = put(p, ui.select(label, options, value, function (n) { fn(n); paint(); fields.querySelector('#crm-w-' + id).focus(); }));
        x.removeAttribute('aria-label');
        x.id = lab.htmlFor = 'crm-w-' + id;
      }
      function pairs(o, keys) { return (keys || Object.keys(o)).map(function (k) { return [k, Array.isArray(o[k]) ? o[k][0] : o[k]]; }); }
      function paint() {
        fields.textContent = '';
        field('type', 'Show', [['number', 'One number'], ['chart', 'A chart or table'], ['list', 'A list']], v.t, function (n) {
          v = n === 'number' ? { t: n, m: v.m || 'leads', s: 1 } : n === 'list' ? { t: n, w: 'due', s: 2 } : { t: n, m: v.m || 'leads', by: 'service', look: 'bars', s: 2 };
        });
        if (v.t === 'list') field('list', 'List', pairs(LISTS), v.w, function (n) { v.w = n; });
        else field('figure', 'Figure', pairs(MEASURES), v.m, function (n) { v.m = n; });
        if (v.t === 'chart') {
          field('by', 'Split by', [['time', 'Date received']].concat(pairs(DIMS)), v.by, function (n) { v.by = n; });
          var can = allowed(v);
          if (can.indexOf(v.look) < 0) v.look = can[0];
          field('look', 'Look', pairs(LOOKS, can), v.look, function (n) { v.look = n; });
        }
        field('size', 'Size', pairs(SIZES), v.s, function (n) { v.s = +n; });
      }
      paint();
      var acts = put(f, el('div', 'crm-dialog-acts'));
      put(acts, button('crm-btn', 'Cancel', function () { box.close(); }));
      put(acts, el('button', 'crm-btn is-main', w ? 'Save' : 'Add')).type = 'submit';
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (w) d.widgets[d.widgets.indexOf(w)] = v;
        else if (d.widgets.length >= 30) return ui.tell('That is the most boxes a dashboard can hold. Remove one first.', true);
        else d.widgets.push(v);
        box.close();
        keep();
        ui.tell(w ? 'Saved' : title(v) + ' added');
        if (!w) { var all = main.querySelectorAll('.crm-widget'); all[all.length - 1].scrollIntoView({ block: 'nearest' }); }
      });
      box.showModal();
    }
  }
  return { show: show };
};
