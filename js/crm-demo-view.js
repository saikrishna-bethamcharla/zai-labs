/* CRM demo: the page a customer would open. It shows a made-up quote or invoice kept in this browser tab. */
(function () {
  'use strict';
  var main = document.getElementById('sheet'), db, id = +location.hash.slice(1);
  try { db = JSON.parse(sessionStorage.getItem('zl-crm-demo-4')); } catch (e) {}
  function put(p, tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return p.appendChild(e); }
  function money(n) { return '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function day(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function draw() {
    main.textContent = '';
    var r = db && db.docs && db.docs.filter(function (d) { return d.id === id; })[0];
    if (!r) {
      put(main, 'h1', '', 'This sample is not open');
      put(put(main, 'p', '', 'Open the '), 'a', '', 'CRM demo').href = 'crm-demo.html';
      main.lastChild.append(', choose Billing, then open a quote or invoice.');
      return;
    }
    var c = db.company, quote = r.kind === 'quote', n = new Date(), today = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    var left = r.total - r.paid, open = quote && r.status === 'Sent' && (!r.due || r.due >= today);
    document.title = 'Sample ' + r.kind + ' ' + r.number;
    put(put(main, 'div', 'bar'), 'button', '', 'Print or save as PDF').addEventListener('click', function () { window.print(); });
    var a = put(main, 'article');
    put(a, 'p', 'state', 'Sample from the CRM demo. Not a real ' + r.kind + '.');
    var state = r.status === 'Draft' ? 'Draft, not sent yet' : r.status !== 'Sent' ? r.status : quote ? (open ? '' : 'This quote has expired') : left <= 0 ? 'Paid in full' : '';
    if (state) put(a, 'p', 'state' + (state === 'Accepted' || state === 'Paid in full' ? ' is-good' : ''), state);
    var h = put(a, 'header'), who = put(put(h, 'div'), 'p', 'lines');
    put(who, 'strong', '', c.name);
    who.append('\n' + [c.address, c.cin && 'CIN ' + c.cin, [c.phone, c.email].filter(Boolean).join(', ')].filter(Boolean).join('\n'));
    var w = put(h, 'div', 'what'), dl;
    function row(p, k, v, cls) { var d = put(p, 'div', cls); put(d, 'dt', '', k); put(d, 'dd', '', v); }
    put(w, 'h1', '', quote ? 'Quote' : 'Invoice');
    dl = put(w, 'dl');
    row(dl, 'Number', r.number);
    row(dl, 'Date', day(r.issued));
    if (r.due) row(dl, quote ? 'Valid until' : 'Pay by', day(r.due));
    var to = put(a, 'section', 'to');
    put(to, 'h2', '', 'For');
    put(to, 'p', 'lines', [r.to.name, r.to.company, r.to.address].filter(Boolean).join('\n'));
    if (r.title) put(a, 'h2', 'title', r.title);
    var t = put(a, 'table'), hr = put(put(t, 'thead'), 'tr'), tb = put(t, 'tbody');
    ['Work', 'Quantity', 'Rate', 'Amount'].forEach(function (x) { put(hr, 'th', '', x).scope = 'col'; });
    r.items.forEach(function (i) { var tr = put(tb, 'tr'); [i.what, i.qty, money(i.rate), money(i.amount)].forEach(function (x) { put(tr, 'td', '', x); }); });
    var s = put(a, 'dl', 'sums');
    if (r.discount) { row(s, 'Subtotal', money(r.total + r.discount)); row(s, 'Discount', '−' + money(r.discount)); }
    row(s, 'Total', money(r.total), 'all');
    if (!quote && r.paid) { row(s, 'Paid', money(r.paid)); row(s, 'Still to pay', money(left), 'all'); }
    [['Notes', r.notes], ['How to pay', !quote && left > 0 && c.pay], ['Terms', c[quote ? 'quote_terms' : 'invoice_terms']]].forEach(function (x) {
      if (!x[1]) return;
      var b = put(a, 'section');
      put(b, 'h2', '', x[0]);
      put(b, 'p', 'lines', x[1]);
    });
    if (!open) return;
    var f = put(main, 'form', 'answer');
    put(f, 'h2', '', 'Your answer');
    put(f, 'label', '', 'Your name').htmlFor = 'name';
    var i = put(f, 'input'), acts = put(f, 'div');
    i.id = 'name';
    i.required = true;
    i.maxLength = 100;
    i.autocomplete = 'off';
    i.value = r.to.name;
    [['Accept this quote', 'Accepted', 'is-main'], ['Decline', 'Declined', '']].forEach(function (x) { var b = put(acts, 'button', x[2], x[0]); b.value = x[1]; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      r.status = e.submitter ? e.submitter.value : 'Accepted';
      try { sessionStorage.setItem('zl-crm-demo-4', JSON.stringify(db)); } catch (x) {}
      try { window.opener.ZLCRMDemoAnswer(id, r.status, i.value.trim()); } catch (x) {}   // the demo's own tab, if it is still open
      draw();
      window.scrollTo(0, 0);
    });
  }
  draw();
})();
