/* ============================================================
   ZAI LABS CRM — quotes, invoices, projects, tasks and messages
   Used by js/crm.js in the real CRM. The server works out every total.
   ============================================================ */
window.ZLCRMWork = function (ui) {
  'use strict';
  var el = ui.el, put = ui.put, button = ui.button, money = ui.money, nice = ui.nice, today = ui.today;
  var W = { docs: [], tasks: [], team: [], me: { owner: true }, company: {}, templates: [] };
  var show = { kind: '', state: 'open', project: 'Active' };

  function send(action, data) {
    return ui.store.work(action, data).then(function (r) {
      if (r.work) W = r.work;
      if (r.lead) ui.swap(r.lead);
      ui.redraw();
      return r;
    });
  }
  function people() { return W.team.filter(function (p) { return p.active; }); }
  function person(id) { return (W.team.filter(function (p) { return p.id === id; })[0] || {}).name || ''; }
  function peopleOptions() { return [['', 'Nobody']].concat(people().map(function (p) { return [p.id, p.name]; })); }
  function docsOf(l) { return W.docs.filter(function (d) { return d.lead_id === l.id; }); }
  function doc(id) { return W.docs.filter(function (d) { return d.id === id; })[0]; }
  function left(d) { return Math.round((d.total - d.paid) * 100) / 100; }
  function unpaid(d) { return d.kind === 'invoice' && d.status === 'Sent' && left(d) > 0; }
  function late(d) { return unpaid(d) && d.due && d.due < today(); }
  function expired(d) { return d.kind === 'quote' && d.status === 'Sent' && d.due && d.due < today(); }
  function state(d) {
    if (d.kind === 'invoice' && d.status === 'Sent') return left(d) <= 0 ? 'Paid' : late(d) ? 'Overdue' : d.paid ? 'Part paid' : 'Unpaid';
    return expired(d) ? 'Expired' : d.status;
  }
  function badge(d) {
    var s = state(d), look = { Paid: 'won', Accepted: 'won', Overdue: 'late', Expired: 'late', Sent: 'quoted', Unpaid: 'quoted', 'Part paid': 'quoted', Cancelled: 'lost', Declined: 'lost' }[s] || 'contacted';
    return el('span', 'crm-stage is-' + look, s);
  }
  function word(d) { return d.kind === 'quote' ? 'Quote' : 'Invoice'; }

  /* ---------- small form helpers ---------- */
  var count = 0;
  function field(parent, label, input) {
    var w = put(parent, el('div')), lab = put(w, el('label', '', label));
    put(w, input);
    input.removeAttribute('aria-label');
    input.id = lab.htmlFor = 'crm-k-' + (++count);
    return input;
  }
  function text(value, max, type) { var i = el('input'); i.type = type || 'text'; i.value = value == null ? '' : value; if (max) i.maxLength = max; i.autocomplete = 'off'; return i; }
  function area(value, max, rows) { var t = el('textarea'); t.value = value || ''; t.maxLength = max; t.rows = rows; return t; }
  function amount(v) { v = String(v).replace(/[₹,\s]/g, ''); return /^\d+(\.\d{1,2})?$/.test(v) ? +v : NaN; }
  function ends(d, f, yes) {
    var err = put(f, el('p', 'crm-alert')), acts = put(f, el('div', 'crm-dialog-acts'));
    err.hidden = true;
    err.setAttribute('role', 'alert');
    put(acts, button('crm-btn', 'Cancel', function () { d.close(); }));
    var ok = put(acts, el('button', 'crm-btn is-main', yes));
    ok.type = 'submit';
    return { fail: function (m) { ok.disabled = false; err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'nearest' }); }, busy: function () { ok.disabled = true; err.hidden = true; } };
  }
  function sure(title, words, yes, fn) {
    var d = ui.dialog(title);
    put(d, el('p', '', words));
    var acts = put(d, el('div', 'crm-dialog-acts'));
    put(acts, button('crm-btn', 'Go back', function () { d.close(); }));
    put(acts, button('crm-btn is-main', yes, function () { d.close(); fn(); }));
    d.showModal();
  }

  /* ---------- writing to a customer ---------- */
  function message(l, how, words, topic) {
    var d = ui.dialog('Message ' + l.name), f = put(d, el('div', 'crm-form')), digits = ui.phone(l.phone);
    var ways = [];
    if (digits.length >= 8) ways.push(['whatsapp', 'WhatsApp']);
    if (l.email) ways.push(['email', 'Email']);
    if (!ways.length) put(f, el('p', 'crm-alert', 'This lead has no phone number or email. Copy the message instead.'));
    if (!ways.some(function (w) { return w[0] === how; })) how = ways.length ? ways[0][0] : '';
    if (ways.length > 1) field(f, 'Send with', ui.select('Send with', ways, how, function (v) { how = v; link(); }));
    function filled(t) { return t.replace(/\{name\}/g, l.name.split(' ')[0]).replace(/\{service\}/g, l.service && l.service !== 'Other' ? l.service : 'your project').replace(/\{company\}/g, l.company || l.name); }
    if (words == null) {
      var list = W.templates;
      if (list.length) field(f, 'Start from', ui.select('Start from', list.map(function (t, i) { return [i, t.name]; }).concat([['', 'An empty message']]), 0, function (v) { box.value = v === '' ? '' : filled(list[v].text); link(); }));
      words = list.length ? filled(list[0].text) : '';
    }
    var box = field(f, 'Message', area(words, 3000, 8));
    box.addEventListener('input', link);
    var acts = put(f, el('div', 'crm-dialog-acts'));
    put(acts, button('crm-btn', 'Copy', function () { navigator.clipboard.writeText(box.value).then(function () { ui.tell('Message copied'); }, function () { box.select(); ui.tell('Press Ctrl and C to copy.', true); }); }));
    var a = ways.length ? put(acts, el('a', 'crm-btn is-main')) : null;
    if (a) a.addEventListener('click', function () { setTimeout(function () { d.close(); }, 50); });
    function link() {
      if (!a) return;
      a.textContent = how === 'whatsapp' ? 'Open in WhatsApp' : 'Open in email';
      a.href = how === 'whatsapp' ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(box.value)
        : 'mailto:' + encodeURIComponent(l.email).replace('%40', '@') + '?subject=' + encodeURIComponent(topic || 'Your enquiry to Zai Labs') + '&body=' + encodeURIComponent(box.value.replace(/\n/g, '\r\n'));
      if (how === 'whatsapp') { a.target = '_blank'; a.rel = 'noopener'; } else a.removeAttribute('target');
    }
    link();
    d.showModal();
  }

  /* ---------- making and changing a quote or invoice ---------- */
  function editor(l, kind, from, id) {
    var isQ = kind === 'quote', base = from || { to: { name: l.name, company: l.company, address: '' }, title: '', items: [{ what: l.service && l.service !== 'Other' ? l.service : '', qty: 1, rate: l.amount || '' }], discount: 0, notes: '' };
    var d = ui.dialog((id ? 'Edit ' : 'New ') + kind);
    d.classList.add('is-wide');
    var f = put(d, el('form', 'crm-form')), two = put(f, el('div', 'crm-two'));
    f.noValidate = true;
    var name = field(two, 'Customer name', text(base.to.name, 100)), comp = field(two, 'Company (optional)', text(base.to.company, 120));
    var addr = field(f, 'Address (optional)', area(base.to.address, 400, 2)), title = field(f, 'Project title (optional)', text(base.title, 120));
    put(f, el('h3', 'crm-same', 'Work'));
    var list = put(f, el('div', 'crm-lines')), rows = [];
    function line(i) {
      var r = { box: put(list, el('div', 'crm-line')) };
      r.what = field(r.box, 'Description', area(i.what, 300, 1));
      r.qty = field(r.box, 'Quantity', text(i.qty, 8));
      r.rate = field(r.box, 'Rate (₹)', text(i.rate, 14));
      r.qty.inputMode = r.rate.inputMode = 'decimal';
      r.sum = put(r.box, el('output'));
      put(r.box, button('crm-link is-bad', 'Remove', function () { if (rows.length < 2) return ui.tell('Keep at least one line.', true); rows.splice(rows.indexOf(r), 1); r.box.remove(); sum(); })).setAttribute('aria-label', 'Remove this line');
      rows.push(r);
      return r;
    }
    base.items.forEach(line);
    put(f, button('crm-link', 'Add a line', function () { line({ what: '', qty: 1, rate: '' }).what.focus(); sum(); })).classList.add('crm-start');
    var three = put(f, el('div', 'crm-two'));
    var off = field(three, 'Discount in ₹ (optional)', text(base.discount || '', 14)), total = put(put(three, el('div')), el('output', 'crm-big'));
    var issued = field(three, 'Date', text(id ? from.issued : today(), 0, 'date')), due = field(three, isQ ? 'Valid until' : 'Pay by', text(id ? from.due : ui.plus(isQ ? 15 : 7), 0, 'date'));
    var notes = field(f, 'Notes for the customer (optional)', area(base.notes, 1500, 2));
    var end = ends(d, f, id ? 'Save changes' : 'Save draft');
    function sum() {
      var n = rows.reduce(function (n, r) {
        var a = amount(r.qty.value) * amount(r.rate.value);
        r.sum.textContent = isNaN(a) ? '' : money(a);
        return n + (isNaN(a) ? 0 : Math.round(a * 100) / 100);
      }, 0) - (amount(off.value) || 0);
      total.textContent = 'Total ' + money(Math.max(0, n));
    }
    f.addEventListener('input', sum);
    sum();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = rows.filter(function (r) { return !r.what.value.trim() || !(amount(r.qty.value) > 0) || isNaN(amount(r.rate.value)); })[0];
      if (bad) { end.fail('Each line needs a description, a quantity and a rate.'); return (!bad.what.value.trim() ? bad.what : !(amount(bad.qty.value) > 0) ? bad.qty : bad.rate).focus(); }
      if (off.value.trim() && isNaN(amount(off.value))) { end.fail('Enter the discount as a number.'); return off.focus(); }
      end.busy();
      send('doc_save', { id: id || 0, lead_id: l.id, kind: kind, to: { name: name.value, company: comp.value, address: addr.value }, title: title.value, notes: notes.value,
        items: rows.map(function (r) { return { what: r.what.value, qty: amount(r.qty.value), rate: amount(r.rate.value) }; }), discount: off.value.trim() ? amount(off.value) : 0, issued: issued.value, due: due.value })
        .then(function (r) { d.close(); ui.tell('Draft saved'); open(r.id); }).catch(function (x) { end.fail(x.message); });
    });
    d.showModal();
  }

  /* ---------- one quote or invoice ---------- */
  function open(id) {
    var x = doc(id), l = x && ui.byId(x.lead_id);
    if (!x) return ui.tell('This document no longer exists.', true);
    var d = ui.dialog(word(x) + ' ' + x.number), top = put(d, el('p', 'crm-doc-top'));
    put(top, badge(x));
    put(top, el('strong', '', money(x.total)));
    put(top, el('span', '', (x.to.company || x.to.name) + ', ' + nice(x.issued) + (x.due ? (x.kind === 'quote' ? ', valid until ' : ', pay by ') + nice(x.due) : '')));
    if (x.kind === 'invoice' && x.paid) put(d, el('p', '', money(x.paid) + ' received, ' + money(left(x)) + ' still to pay.'));
    var acts = put(d, el('div', 'crm-acts'));
    function redo() { d.close(); open(id); }
    function act(text, fn, main) { return put(acts, button('crm-btn' + (main ? ' is-main' : ''), text, fn)); }
    function status(to, said) { return send('doc_status', { id: id, status: to }).then(function () { ui.tell(said); redo(); }).catch(ui.failed); }
    function share() {
      var q = x.kind === 'quote';
      message(l, 'whatsapp', 'Hi ' + (x.to.name || l.name).split(' ')[0] + ', here is ' + (q ? 'our quote' : 'your invoice') + ' for ' + money(q ? x.total : left(x) || x.total) + (x.title ? ' for ' + x.title : '') + ':\n' + x.url +
        (q ? '\n\nYou can accept it on that page. Please ask if anything is unclear.' : '') + '\n\nZai Labs', word(x) + ' ' + x.number + ' from Zai Labs');
    }
    var see = put(acts, el('a', 'crm-btn', 'View or save as PDF'));
    see.href = x.url;
    see.target = '_blank';
    see.rel = 'noopener';
    if (x.status === 'Draft') {
      act('Send to customer', function () {
        sure('Send ' + x.number + '?', 'It cannot be edited after this. Next, you choose WhatsApp or email.', 'Continue', function () {
          send('doc_status', { id: id, status: 'Sent' }).then(function () { x = doc(id); d.close(); if (l) share(); else open(id); }).catch(ui.failed);
        });
      }, true);
      if (l) act('Edit', function () { d.close(); editor(l, x.kind, x, id); });
      act('Delete draft', function () { sure('Delete ' + x.number + '?', 'This draft will be gone for good.', 'Delete draft', function () { send('doc_delete', { id: id }).then(function () { d.close(); ui.tell('Draft deleted'); }).catch(ui.failed); }); });
    } else {
      if (l && x.status === 'Sent' && !(x.kind === 'invoice' && !left(x))) act('Send again', function () { d.close(); share(); });
      if (x.kind === 'quote') {
        if (x.status === 'Sent' || x.status === 'Declined') act('Mark as accepted', function () { status('Accepted', 'Quote accepted'); });
        if (x.status === 'Sent') act('Mark as declined', function () { status('Declined', 'Quote declined'); });
        if (l && (x.status === 'Accepted' || x.status === 'Sent')) act('Make an invoice', function () { d.close(); editor(l, 'invoice', Object.assign({}, x, { items: x.items, notes: '' })); }, x.status === 'Accepted');
      }
      if (l) act('Copy to a new draft', function () { d.close(); editor(l, x.kind, x); });
      if ((x.status === 'Sent' || x.status === 'Accepted') && !x.paid) act('Cancel it', function () { sure('Cancel ' + x.number + '?', 'The customer’s page will show it as cancelled. This cannot be undone.', 'Cancel ' + word(x).toLowerCase(), function () { status('Cancelled', word(x) + ' cancelled'); }); });
    }
    if (x.kind === 'invoice' && x.payments.length) {
      put(d, el('h3', 'crm-same', 'Payments'));
      var ul = put(d, el('ul', 'crm-views'));
      x.payments.forEach(function (p, i) {
        var li = put(ul, el('li'));
        put(li, el('span', '', money(p.amount) + ' on ' + nice(p.on) + (p.how ? ', ' + p.how : '')));
        if (x.status === 'Sent') put(li, button('crm-link is-bad', 'Remove', function () { sure('Remove this payment?', money(p.amount) + ' will count as unpaid again.', 'Remove payment', function () { send('doc_unpay', { id: id, index: i }).then(redo).catch(ui.failed); }); }));
      });
    }
    if (unpaid(x)) {
      put(d, el('h3', 'crm-same', 'Record a payment'));
      var f = put(d, el('form', 'crm-form')), two = put(f, el('div', 'crm-two'));
      f.noValidate = true;
      var a = field(two, 'Amount (₹)', text(left(x), 14)), on = field(two, 'Received on', text(today(), 0, 'date')), how = field(f, 'How it was paid (optional)', text('', 80));
      a.inputMode = 'decimal';
      how.placeholder = 'UPI, bank transfer or cash';
      put(f, el('button', 'crm-btn', 'Save payment')).type = 'submit';
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!(amount(a.value) > 0)) { ui.tell('Enter the amount as a number.', true); return a.focus(); }
        send('doc_pay', { id: id, amount: amount(a.value), on: on.value, how: how.value }).then(function () { ui.tell('Payment saved'); redo(); }).catch(ui.failed);
      });
    }
    put(put(d, el('div', 'crm-dialog-acts')), button('crm-btn', 'Close', function () { d.close(); }));
    d.showModal();
  }

  /* ---------- tasks ---------- */
  function taskRow(ul, t, named) {
    var li = put(ul, el('li')), lab = put(li, el('label', 'crm-check')), i = put(lab, el('input')), l = ui.byId(t.lead_id);
    i.type = 'checkbox';
    i.checked = t.done;
    i.addEventListener('change', function () { send('task_done', { id: t.id, done: i.checked }).then(function () { ui.tell(i.checked ? 'Task done' : 'Task open again'); }).catch(function (e) { i.checked = t.done; ui.failed(e); }); });
    var w = put(lab, el('span', t.done ? 'is-done' : '', t.title)), more = [t.due && !t.done ? ui.due(t.due) : '', people().length > 1 ? person(t.owner_id) : ''].filter(Boolean).join(', ');
    if (more) put(w, el('small', !t.done && t.due && t.due < today() ? 'is-late' : '', more));
    if (named && l) put(li, button('crm-link', l.name, function () { ui.openLead(l.id); }));
    else put(li, button('crm-link', 'Edit', function () { taskForm(l, t); })).setAttribute('aria-label', 'Edit task: ' + t.title);
  }
  function taskForm(l, t) {
    var d = ui.dialog(t ? 'Edit task' : 'New task'), f = put(d, el('form', 'crm-form'));
    f.noValidate = true;
    var what = field(f, 'What needs doing', text(t && t.title, 200)), due = field(f, 'By (optional)', text(t && t.due, 0, 'date')), who = t ? t.owner_id : null;
    if (people().length > 1) field(f, 'Who does it', ui.select('Who does it', peopleOptions(), who || '', function (v) { who = +v || null; }));
    if (t) put(f, button('crm-link is-bad', 'Delete task', function () { d.close(); send('task_delete', { id: t.id }).then(function () { ui.tell('Task deleted'); }).catch(ui.failed); })).classList.add('crm-start');
    var end = ends(d, f, t ? 'Save' : 'Add task');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!what.value.trim()) { end.fail('Write what needs doing.'); return what.focus(); }
      end.busy();
      send('task_save', { id: t ? t.id : 0, lead_id: l.id, title: what.value, due: due.value, owner_id: who }).then(function () { d.close(); ui.tell('Task saved'); }).catch(function (x) { end.fail(x.message); });
    });
    d.showModal();
    what.focus();
  }
  function tasksOf(l) { return W.tasks.filter(function (t) { return t.lead_id === l.id; }); }

  /* ---------- parts of other screens ---------- */
  function today_(main) {
    var due = W.tasks.filter(function (t) { return !t.done && t.due && t.due <= today(); }), owed = W.docs.filter(late);
    if (due.length) {
      var s = put(main, el('section', 'crm-block'));
      put(s, el('h2', '', 'Tasks due (' + due.length + ')'));
      var ul = put(s, el('ul', 'crm-tasks'));
      due.forEach(function (t) { taskRow(ul, t, true); });
    }
    if (owed.length) {
      var o = put(main, el('section', 'crm-block'));
      put(o, el('h2', '', 'Payments overdue (' + owed.length + ')'));
      docTable(o, owed);
    }
  }
  function lead(side, l) {
    if (l.stage === 'Won') {
      var p = put(side, el('div', 'crm-plan'));
      field(p, 'Project', ui.select('Project', ['Active', 'On hold', 'Finished'].map(function (x) { return [x, x]; }), l.project, function (v) { ui.change(l, { project: v }); }));
      var dl = field(p, 'Deadline', text(l.deadline, 0, 'date'));
      dl.addEventListener('change', function () { if (dl.value || !dl.validity.badInput) ui.change(l, { deadline: dl.value }); });
    }
    put(side, el('h3', 'crm-same', 'Quotes and invoices'));
    var ul = put(side, el('ul', 'crm-views'));
    docsOf(l).forEach(function (d) {
      var li = put(ul, el('li'));
      put(li, button('crm-link', word(d) + ' ' + d.number, function () { open(d.id); }));
      put(li, el('span', '', money(d.total)));
      put(li, badge(d));
    });
    var a = put(side, el('div', 'crm-acts'));
    put(a, button('crm-btn', 'New quote', function () { editor(l, 'quote'); }));
    put(a, button('crm-btn', 'New invoice', function () { editor(l, 'invoice'); }));
    put(side, el('h3', 'crm-same', 'Tasks'));
    var tl = put(side, el('ul', 'crm-tasks'));
    tasksOf(l).forEach(function (t) { taskRow(tl, t); });
    put(side, button('crm-link', 'Add a task', function () { taskForm(l); }));
  }

  /* ---------- the Projects screen ---------- */
  function projects(main) {
    var top = put(main, el('div', 'crm-filters'));
    put(top, ui.select('Project status', [['Active', 'Active projects'], ['On hold', 'On hold'], ['Finished', 'Finished'], ['', 'All projects']], show.project, function (v) { show.project = v; ui.redraw(); }));
    var list = ui.leads().filter(function (l) { return l.stage === 'Won' && (!show.project || l.project === show.project); })
      .sort(function (a, b) { return (a.deadline || '9') < (b.deadline || '9') ? -1 : 1; });
    if (!list.length) return put(main, el('p', 'crm-empty', 'No projects here. A lead becomes a project when you move it to Won.'));
    var grid = put(main, el('div', 'crm-grid crm-projects'));
    list.forEach(function (l) {
      var box = put(grid, el('section', 'crm-widget is-2')), h = put(box, el('h2')), all = tasksOf(l), done = all.filter(function (t) { return t.done; }).length;
      put(h, button('crm-link', l.company || l.name, function () { ui.openLead(l.id); })).dataset.id = l.id;
      put(box, el('p', 'crm-sub', [l.service || 'No service chosen', people().length > 1 && l.owner_id ? person(l.owner_id) : ''].filter(Boolean).join(', ')));
      var bits = put(box, el('p', 'crm-bits'));
      if (l.project !== 'Finished' && l.deadline) put(bits, el('span', l.deadline < today() ? 'is-late' : '', 'Deadline ' + (l.deadline < today() ? ui.due(l.deadline) : nice(l.deadline))));
      if (all.length) put(bits, el('span', '', done + ' of ' + all.length + ' tasks done'));
      var owed = docsOf(l).filter(unpaid).reduce(function (n, d) { return n + left(d); }, 0);
      if (owed) put(bits, el('span', '', money(owed) + ' to collect'));
      if (all.length) { var bar = put(put(box, el('div', 'crm-track crm-progress')), el('i')); bar.style.width = done / all.length * 100 + '%'; }
      var ul = put(box, el('ul', 'crm-tasks'));
      all.filter(function (t) { return !t.done; }).slice(0, 5).forEach(function (t) { taskRow(ul, t); });
      if (all.length - done > 5) put(box, button('crm-link', 'See ' + (all.length - done - 5) + ' more', function () { ui.openLead(l.id); }));
      put(box, button('crm-link', 'Add a task', function () { taskForm(l); }));
    });
  }

  /* ---------- the Billing screen ---------- */
  function docTable(parent, list) {
    var t = put(put(parent, el('div', 'crm-scroll')), el('table', 'crm-table crm-docs')), hr = put(put(t, el('thead')), el('tr')), tb = put(t, el('tbody'));
    ['Number', 'Customer', 'Date', 'Valid until or pay by', 'Status', 'Total', 'To pay'].forEach(function (h) { put(hr, el('th', '', h)).scope = 'col'; });
    list.forEach(function (d) {
      var tr = put(tb, el('tr')), th = put(tr, el('th'));
      th.scope = 'row';
      put(th, button('crm-link', d.number, function () { open(d.id); }));
      put(tr, el('td', '', d.to.company || d.to.name));
      put(tr, el('td', '', nice(d.issued)));
      put(tr, el('td', '', d.due ? nice(d.due) : ''));
      put(put(tr, el('td')), badge(d));
      put(tr, el('td', '', money(d.total)));
      put(tr, el('td', '', unpaid(d) ? money(left(d)) : ''));
    });
  }
  function billing(main) {
    function total(list, f) { return list.reduce(function (n, d) { return n + f(d); }, 0); }
    var owed = W.docs.filter(unpaid), over = W.docs.filter(late), wait = W.docs.filter(function (d) { return state(d) === 'Sent'; }), month = today().slice(0, 7);
    var got = total(W.docs, function (d) { return d.payments.reduce(function (n, p) { return n + (p.on.slice(0, 7) === month ? p.amount : 0); }, 0); });
    var grid = put(main, el('div', 'crm-grid crm-money'));
    [['To collect', total(owed, left), owed.length + (owed.length === 1 ? ' invoice' : ' invoices')], ['Overdue', total(over, left), over.length + (over.length === 1 ? ' invoice' : ' invoices')],
      ['Received this month', got, 'All payments'], ['Quotes waiting', total(wait, function (d) { return d.total; }), wait.length + (wait.length === 1 ? ' quote' : ' quotes')]].forEach(function (x) {
      var b = put(grid, el('section', 'crm-widget is-1 is-number'));
      put(b, el('h2', '', x[0]));
      put(b, el('p', 'crm-big', money(x[1])));
      put(b, el('p', 'crm-sub', x[2]));
    });
    var top = put(main, el('div', 'crm-filters'));
    put(top, ui.select('Show', [['', 'All types'], ['quote', 'Quotes'], ['invoice', 'Invoices']], show.kind, function (v) { show.kind = v; ui.redraw(); }));
    put(top, ui.select('Status', [['open', 'Open ones'], ['all', 'All of them'], ['Draft', 'Drafts'], ['Overdue', 'Overdue'], ['Paid', 'Paid'], ['Accepted', 'Accepted']], show.state, function (v) { show.state = v; ui.redraw(); }));
    put(top, button('crm-btn is-main', 'New quote', function () { choose('quote'); }));
    put(top, button('crm-btn', 'New invoice', function () { choose('invoice'); }));
    var closed = ['Paid', 'Declined', 'Cancelled', 'Accepted'];
    var list = W.docs.filter(function (d) { var s = state(d); return (!show.kind || d.kind === show.kind) && (show.state === 'all' || (show.state === 'open' ? closed.indexOf(s) < 0 : s === show.state)); });
    if (!list.length) return put(main, el('p', 'crm-empty', W.docs.length ? 'Nothing here. Choose another status.' : 'No quotes or invoices yet. Choose New quote to make the first one.'));
    docTable(main, list);
  }
  function choose(kind) {
    var all = ui.leads().filter(function (l) { return l.stage !== 'Lost'; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (!all.length) return ui.tell('Add a lead first. Each quote and invoice belongs to one.', true);
    var d = ui.dialog('Who is the ' + kind + ' for?'), f = put(d, el('form', 'crm-form')), id = all[0].id;
    field(f, 'Customer', ui.select('Customer', all.map(function (l) { return [l.id, l.name + (l.company ? ', ' + l.company : '')]; }), id, function (v) { id = +v; }));
    ends(d, f, 'Continue');
    f.addEventListener('submit', function (e) { e.preventDefault(); d.close(); editor(ui.byId(id), kind); });
    d.showModal();
  }

  return {
    set: function (w) { W = w; }, get: function () { return W; }, send: send, people: people, person: person, peopleOptions: peopleOptions,
    message: message, today: today_, lead: lead, projects: projects, billing: billing
  };
};
