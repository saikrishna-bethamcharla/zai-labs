/* Zai Labs CRM: connects the screens in js/crm.js to the server, and adds Settings. */
(function () {
  'use strict';
  var root = document.getElementById('crm');
  var csrf = document.querySelector('meta[name="csrf"]').content;

  function call(action, data, query) {
    var post = data !== undefined;
    return fetch('api.php?do=' + action + (query || ''), {
      method: post ? 'POST' : 'GET',
      headers: post ? { 'Content-Type': 'application/json', 'X-CSRF': csrf } : {},
      body: post ? JSON.stringify(data) : undefined,
      cache: 'no-store'
    }).catch(function () { throw new Error('No connection. Nothing was saved.'); }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (out) {
        if (out.signin) { location.reload(); throw new Error('Please sign in again.'); }
        if (!res.ok || !out.ok) throw new Error(out.error || 'That did not work. Please try again.');
        return out;
      });
    });
  }
  var store = {
    all: function () { return call('all'); },
    history: function (id) { return call('history', undefined, '&id=' + id); },
    save: function (id, patch) { return call('save', { id: id, patch: patch }); },
    add: function (lead) { return call('add', lead); },
    note: function (id, body) { return call('note', { id: id, body: body }); },
    limits: function (days) { return call('limits', days); },
    remove: function (id) { return call('delete', { id: id }); },
    bulk: function (ids, patch) { return inParts(ids, function (part) { return call('bulk', { ids: part, patch: patch }); }); },
    removeMany: function (ids) { return inParts(ids, function (part) { return call('bulk_delete', { ids: part }); }); },
    prefs: function (p) { return call('prefs', { prefs: p }); },
    activity: function () { return call('activity'); },
    work: function (action, data) { return call(action, data); }
  };

  // The server takes up to 500 leads at a time
  function inParts(ids, send) {
    var out = { leads: [] };
    return (function next(at) {
      if (at >= ids.length) return Promise.resolve(out);
      return send(ids.slice(at, at + 500)).then(function (r) { out.leads = out.leads.concat(r.leads || []); return next(at + 500); });
    })(0);
  }

  /* ---------- reading a CSV file from Google Sheets ---------- */
  function parseCsv(text) {
    var rows = [], row = [], cell = '', quoted = false;
    text = text.replace(/^\ufeff/, '');
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
  }
  var FIELDS = [
    ['created_at', 'Date received', /date|time|received|submitted/i], ['name', 'Name', /^(full |your |client |customer )?name/i], ['company', 'Company', /company|organi|business/i],
    ['email', 'Email', /mail/i], ['phone', 'Phone', /phone|mobile|whatsapp|number/i], ['service', 'Service', /service/i],
    ['details', 'Project details', /detail|message|project|requirement|description/i], ['source_page', 'Page', /page|source/i]
  ];
  function pad(n) { return ('0' + n).slice(-2); }
  function readDate(s, dayFirst) {
    s = s.trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else {
      m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(am|pm)?)?/i);
      if (!m) return '';
      d = dayFirst ? +m[1] : +m[2]; mo = dayFirst ? +m[2] : +m[1]; y = +m[3];
    }
    var h = +(m[4] || 0);
    if (m[7]) h = h % 12 + (/pm/i.test(m[7]) ? 12 : 0);
    var t = new Date(y, mo - 1, d);
    if (t.getMonth() !== mo - 1 || t.getDate() !== d || h > 23) return '';
    return y + '-' + pad(mo) + '-' + pad(d) + ' ' + pad(h) + ':' + (m[5] || '00') + ':' + (m[6] || '00');
  }
  // The website used to put these answers at the top of the project details
  function splitDetails(r) {
    var map = { 'Budget': 'budget', 'Needed': 'timeline', 'Reply by': 'reply_by', 'Found us through': 'source' };
    var lines = (r.details || '').replace(/\r\n?/g, '\n').split('\n'), n = 0, m;
    while (n < lines.length) {
      if ((m = lines[n].match(/^(Budget|Needed|Reply by|Found us through): (.+)$/))) r[map[m[1]]] = m[2];
      else if (lines[n] !== 'Sent from the chat assistant') break;
      n++;
    }
    if (n) r.details = lines.slice(n).join('\n').trim();
    return r;
  }

  var opened = {};
  function settings(ui) {
    var el = ui.el, put = ui.put, owner = ui.work.get().me.owner;
    function block(title, text) {
      var s = put(ui.main, el('details', 'crm-block crm-fold'));
      put(put(s, el('summary')), el('h2', '', title));
      s.open = !!opened[title];
      s.addEventListener('toggle', function () { opened[title] = s.open; });
      if (text) put(s, el('p', 'crm-help', text));
      return s;
    }

    if (owner) ownerSettings(ui, block);
    account(ui, block);
  }
  function ownerSettings(ui, block) {
    var el = ui.el, put = ui.put;
    /* email alerts */
    var al = block('Email alerts', 'Each new enquiry from the website is emailed to these people, with the customer’s contact details and project. Replying to the email writes to the customer.');
    var af = put(al, el('form', 'crm-form'));
    af.noValidate = true;
    call('alerts').then(function (r) {
      var onLab = put(af, el('label', 'crm-check')), on = put(onLab, el('input'));
      on.type = 'checkbox';
      on.checked = r.alerts.on;
      put(onLab, el('span', '', 'Send an email for each new enquiry'));
      var w = put(af, el('div')), l = put(w, el('label', '', 'Send to, one address on each line, up to 5')), to = put(w, el('textarea'));
      to.id = l.htmlFor = 'crm-alert-to';
      to.rows = 3;
      to.spellcheck = false;
      to.value = r.alerts.to.join('\n');
      var last = put(af, el('p', 'crm-hint'));
      function paint(a) {
        last.textContent = !a.last ? 'No alert has been sent yet.' : a.last.failed.length ? 'Last alert, ' + when(a.last.at) + ': the mail server refused ' + a.last.failed.join(', ') + '.'
          : 'Last alert left the server ' + when(a.last.at) + '. If it is not in the inbox, look in Spam.';
      }
      function when(s) { return ui.nice(s) + ' at ' + ui.clock(s); }
      function list() { return to.value.split(/[\s,;]+/).filter(Boolean); }
      function saveAlerts() { return call('alerts', { on: on.checked, to: list() }).then(function (x) { to.value = x.alerts.to.join('\n'); paint(x.alerts); }); }
      paint(r.alerts);
      var acts = put(af, el('div', 'crm-acts'));
      put(acts, el('button', 'crm-btn is-main', 'Save')).type = 'submit';
      var test = put(acts, ui.button('crm-btn', 'Save and send a test email', function () {
        test.disabled = true;
        saveAlerts().then(function () { return call('alert_test', {}); }).then(function (x) { paint(x.alerts); ui.tell('Test email sent to ' + x.alerts.to.length + (x.alerts.to.length === 1 ? ' address' : ' addresses')); })
          .catch(ui.failed).then(function () { test.disabled = false; });
      }));
      af.addEventListener('submit', function (e) { e.preventDefault(); saveAlerts().then(function () { ui.tell('Saved'); }).catch(ui.failed); });
    }).catch(function (e) { put(af, el('p', 'crm-empty', e.message)); });

    function form(parent) { var f = put(parent, el('form', 'crm-form')); f.noValidate = true; return f; }
    function field(f, id, label, value, rows) {
      var w = put(f, el('div')), l = put(w, el('label', '', label)), i = put(w, el(rows ? 'textarea' : 'input'));
      if (rows) i.rows = rows;
      i.id = l.htmlFor = 'crm-s-' + id;
      i.value = value || '';
      i.autocomplete = 'off';
      return i;
    }
    function check(f, label, on) { var l = put(f, el('label', 'crm-check')), i = put(l, el('input')); i.type = 'checkbox'; i.checked = on; put(l, el('span', '', label)); return i; }
    function saveButton(f) { put(f, el('button', 'crm-btn is-main', 'Save')).type = 'submit'; }

    /* automatic emails */
    var au = block('Automatic emails', 'The reply goes to each person who sends an enquiry, at most once a day. Use {name} and {service} where those words should appear. Their answers go to your company email.'), af = form(au);
    call('mail_settings').then(function (r) {
      var on = check(af, 'Reply to each new enquiry', r.mail.auto.on), sub = field(af, 'auto-sub', 'Subject', r.mail.auto.subject), text = field(af, 'auto-text', 'Message', r.mail.auto.text, 9);
      var day = check(af, 'Email me a plan for the day each morning, when something is due', r.mail.daily);
      saveButton(af);
      af.addEventListener('submit', function (e) { e.preventDefault(); call('mail_settings', { auto: on.checked, subject: sub.value, text: text.value, daily: day.checked }).then(function () { ui.tell('Saved'); }).catch(ui.failed); });
    }).catch(function (e) { put(af, el('p', 'crm-empty', e.message)); });

    /* company details */
    var co = block('Company details on quotes and invoices', 'These appear on every quote and invoice, including ones you have already sent.'), cf = form(co), c = ui.work.get().company, get = {};
    [['name', 'Company name'], ['address', 'Address', 3], ['cin', 'CIN'], ['phone', 'Phone'], ['email', 'Email'], ['pay', 'How to pay (bank account or UPI, shown on invoices)', 4], ['quote_terms', 'Terms on quotes', 4], ['invoice_terms', 'Terms on invoices', 3]]
      .forEach(function (x) { get[x[0]] = field(cf, 'co-' + x[0], x[1], c[x[0]], x[2]); });
    saveButton(cf);
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {};
      Object.keys(get).forEach(function (k) { v[k] = get[k].value; });
      ui.work.send('company', v).then(function () { ui.tell('Saved'); }).catch(ui.failed);
    });

    /* message templates */
    var te = block('Message templates', 'Choose one when you press WhatsApp or Email on a lead. {name}, {service} and {company} are filled in for you.'), tf = form(te), rows = [];
    var box = put(tf, el('div', 'crm-form'));
    function template(t) {
      var w = put(box, el('fieldset', 'crm-template')), n = 'tp' + Math.random().toString(36).slice(2), r = { name: field(w, n, 'Name', t.name), text: field(w, n + 't', 'Message', t.text, 4) };
      put(w, ui.button('crm-link is-bad', 'Remove', function () { rows.splice(rows.indexOf(r), 1); w.remove(); })).setAttribute('aria-label', 'Remove template ' + t.name);
      rows.push(r);
      return r;
    }
    ui.work.get().templates.forEach(template);
    put(tf, ui.button('crm-link', 'Add a template', function () { template({ name: '', text: '' }).name.focus(); }));
    saveButton(tf);
    tf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (rows.some(function (r) { return !r.name.value.trim() || !r.text.value.trim(); })) return ui.tell('Give each template a name and a message.', true);
      ui.work.send('templates', { list: rows.map(function (r) { return { name: r.name.value, text: r.text.value }; }) }).then(function () { ui.tell('Saved'); }).catch(ui.failed);
    });

    /* team */
    var tm = block('Team', 'Members can work with leads, quotes, invoices and projects. Only owners can delete leads, download backups and change these settings.'), ul = put(tm, el('ul', 'crm-views')), mine = ui.work.get().me.id;
    function shareLink(name, link) {
      var d = ui.dialog('Send this link to ' + name);
      put(d, el('p', '', 'They open it to choose their own password. It works once, for 7 days. Send it only to them.'));
      var i = put(d, el('input'));
      i.readOnly = true;
      i.value = link;
      i.setAttribute('aria-label', 'Link for ' + name);
      var acts = put(d, el('div', 'crm-dialog-acts'));
      put(acts, ui.button('crm-btn is-main', 'Copy link', function () { navigator.clipboard.writeText(link).then(function () { ui.tell('Link copied'); }, function () { i.select(); }); }));
      put(acts, ui.button('crm-btn', 'Done', function () { d.close(); }));
      d.showModal();
    }
    ui.work.get().team.forEach(function (p) {
      var li = put(ul, el('li')), who = put(li, el('span', 'crm-person')), acts = put(li, el('span', 'crm-person-acts'));
      put(who, el('strong', '', p.name));
      put(who, el('small', '', p.email + ', ' + (p.role === 'owner' ? 'owner' : 'member') + (!p.active ? ', no access' : p.waiting ? ', has not chosen a password yet' : '')));
      if (p.id === mine) return put(acts, el('span', '', 'You'));
      function change(patch, said) { ui.work.send('team_change', Object.assign({ id: p.id }, patch)).then(function () { ui.tell(said); }).catch(ui.failed); }
      if (p.active) {
        put(acts, ui.button('crm-link', p.waiting ? 'New link' : 'Reset password', function () { ui.work.send('team_link', { id: p.id }).then(function (r) { shareLink(p.name, r.link); }).catch(ui.failed); }));
        put(acts, ui.button('crm-link', p.role === 'owner' ? 'Make member' : 'Make owner', function () { change({ role: p.role === 'owner' ? 'member' : 'owner' }, 'Access changed'); }));
        put(acts, ui.button('crm-link is-bad', 'Remove access', function () { change({ active: false }, p.name + ' can no longer sign in'); }));
      } else put(acts, ui.button('crm-link', 'Let in again', function () { change({ active: true }, p.name + ' can sign in again'); }));
    });
    var pf = form(tm), pn = field(pf, 'p-name', 'Name'), pe = field(pf, 'p-email', 'Email');
    pe.type = 'email';
    put(pf, el('button', 'crm-btn', 'Add a person')).type = 'submit';
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = pn.value.trim();
      ui.work.send('team_add', { name: name, email: pe.value, role: 'member' }).then(function (r) { shareLink(name, r.link); }).catch(ui.failed);
    });

    /* import */
    var imp = block('Import from Google Sheets', 'In the Sheet, choose File, Download, Comma-separated values (.csv). Then choose that file here. Importing the same file twice does not create duplicates.');
    var lab = put(imp, el('label', '', 'CSV file')), file = put(imp, el('input'));
    file.type = 'file';
    file.accept = '.csv,text/csv';
    file.id = lab.htmlFor = 'crm-csv';
    var map = put(imp, el('div', 'crm-map'));
    file.addEventListener('change', function () {
      map.textContent = '';
      if (!file.files[0]) return;
      file.files[0].text().then(function (text) {
        var rows = parseCsv(text), heads = rows.shift() || [];
        if (!rows.length) return ui.tell('That file has no rows to import.', true);
        var used = {}, pick = {};
        var cols = [['', 'Not in the file']].concat(heads.map(function (h, i) { return [i, h.trim() || 'Column ' + (i + 1)]; }));
        put(map, el('p', 'crm-help', rows.length + ' rows found. Check that each item uses the right column.'));
        FIELDS.forEach(function (f) {
          var hit = heads.findIndex(function (h, i) { return !used[i] && f[2].test(h.trim()); });
          if (hit >= 0) used[hit] = 1;
          var w = put(map, el('div')), l = put(w, el('label', '', f[1]));
          var s = put(w, ui.select(f[1], cols, hit < 0 ? '' : hit, function () { preview(); }));
          s.id = l.htmlFor = 'crm-map-' + f[0];
          pick[f[0]] = s;
        });
        // 25/12/2026 can only be day first. If every date is unclear, assume the Indian order.
        var col = pick.created_at.value, monthFirst = col !== '' && rows.some(function (r) { var m = (r[col] || '').match(/^\d{1,2}[\/.-](\d{1,2})[\/.-]\d{4}/); return m && +m[1] > 12; });
        var ow = put(map, el('div')), ol = put(ow, el('label', '', 'Dates are written'));
        var order = put(ow, ui.select('Dates are written', [['d', 'Day first, 25/12/2026'], ['m', 'Month first, 12/25/2026']], monthFirst ? 'm' : 'd', function () { preview(); }));
        order.id = ol.htmlFor = 'crm-map-order';
        var gw = put(map, el('div')), gl = put(gw, el('label', '', 'Put them in stage'));
        var stage = put(gw, ui.select('Put them in stage', ['New', 'Contacted', 'Quoted', 'Won', 'Lost'].map(function (s) { return [s, s]; }), 'Contacted', function () {}));
        stage.id = gl.htmlFor = 'crm-map-stage';
        var peek = put(map, el('p', 'crm-help'));
        function read(r) {
          var out = {};
          FIELDS.forEach(function (f) { var c = pick[f[0]].value; out[f[0]] = c === '' ? '' : String(r[c] || '').replace(/^'(?=[=+\-@])/, ''); });
          out.created_at = readDate(out.created_at, order.value === 'd');
          return splitDetails(out);
        }
        function preview() {
          var a = read(rows[0]), undated = pick.created_at.value === '' ? 0 : rows.filter(function (r) { return !read(r).created_at; }).length;
          peek.textContent = 'First row: ' + [a.name || 'no name', a.email || 'no email', a.service || 'no service', a.created_at ? 'received ' + a.created_at.slice(0, 16) : 'no date'].join(', ') + '.' +
            (undated ? ' ' + undated + ' rows have a date I cannot read. They will get today’s date.' : '');
        }
        preview();
        var goBtn = put(map, ui.button('crm-btn is-main', 'Import ' + rows.length + ' rows', function () {
          goBtn.disabled = true;
          var sum = { added: 0, same: 0, bad: 0 }, all = rows.map(read), at = 0, into = stage.value;
          (function next() {
            if (at >= all.length) {
              map.textContent = '';
              file.value = '';
              put(map, el('p', 'crm-help', sum.added + ' leads imported. ' + sum.same + ' were already here. ' + sum.bad + ' had no name or email and were skipped.'));
              store.all().then(function () { ui.tell('Import finished'); });
              needsRefresh = true;
              return;
            }
            call('import', { stage: into, rows: all.slice(at, at + 200) }).then(function (r) {
              at += 200;
              ['added', 'same', 'bad'].forEach(function (k) { sum[k] += r[k]; });
              ui.tell('Importing: ' + Math.min(at, all.length) + ' of ' + all.length);
              next();
            }).catch(function (e) { goBtn.disabled = false; ui.failed(new Error(e.message + ' ' + sum.added + ' leads were imported before this. You can run it again safely.')); });
          })();
        }));
        var needsRefresh = false;
        document.querySelector('.crm-tabs').addEventListener('click', function () { if (needsRefresh) { needsRefresh = false; ui.refresh().catch(ui.failed); } });
      });
    });

    /* backup */
    var bak = block('Backup', 'Downloads every lead, note and change as one file. Keep it somewhere private, because it holds customer details.');
    var a = put(bak, el('a', 'crm-btn', 'Download backup'));
    a.href = 'api.php?do=backup';

  }
  function account(ui, block) {
    var el = ui.el, put = ui.put;
    var acc = block('Password', 'Changing it signs you out on your other devices.');
    var f = put(acc, el('form', 'crm-form'));
    function pw(id, label, auto) {
      var w = put(f, el('div')), l = put(w, el('label', '', label)), i = put(w, el('input'));
      i.type = 'password';
      i.id = l.htmlFor = id;
      i.autocomplete = auto;
      i.maxLength = 72;
      i.required = true;
      window.ZLEye(i);
      return i;
    }
    var cur = pw('crm-pw', 'Current password', 'current-password'), next = pw('crm-pw2', 'New password, at least 12 characters', 'new-password');
    next.minLength = 12;
    put(f, el('button', 'crm-btn', 'Change password')).type = 'submit';
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      call('password', { current: cur.value, next: next.value }).then(function () { f.reset(); ui.tell('Password changed'); }).catch(ui.failed);
    });
    var out = block('Sign out', 'Signed in as ' + root.dataset.user + '.');
    put(out, ui.button('crm-btn', 'Sign out', function () { document.getElementById('signout').submit(); }));
  }

  window.ZLCRM(root, store, { tools: settings, work: true });
})();
