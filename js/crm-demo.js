/* ============================================================
   ZAI LABS — CRM demo
   The same screens as the real CRM, with made-up leads kept in this
   browser tab. It has no connection to any real enquiry.
   ============================================================ */
(function () {
  'use strict';
  var root = document.getElementById('crmDemo');
  if (!root || !window.ZLCRM) return;
  var STORE = 'zl-crm-demo-4';   // js/crm-demo-view.js reads it too

  function pad(n) { return ('0' + n).slice(-2); }
  function stamp(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00'; }
  function ago(days, h, m) { var d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, m, 0, 0); return stamp(d); }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + n); return stamp(d).slice(0, 10); }

  // name, company, service, details, budget, stage, quote, follow-up in days, received days ago, channel
  var SAMPLE = [
    ['Asha Rao', 'Marigold Bakery', 'Website Development', 'We take cake orders by phone and lose track of them. We want a website where customers can choose a cake and a pickup time.', '₹50,000 to ₹2 lakh', 'New', null, null, 0, 'form'],
    ['Kiran Joshi', '', 'AI Commercial Videos', 'Two short videos for a new filter coffee brand. One for Instagram and one for the shop screen.', 'Not sure yet', 'New', null, null, 1, 'chat'],
    ['Neha Kulkarni', 'Bluebell Preschool', 'Whiteboard Animation', 'A one-minute video that explains our admission process to parents.', 'Under ₹50,000', 'New', null, null, 1, 'form'],
    ['Rahul Menon', 'Coastline Tours', 'Mobile App Development', 'An app for our guides to see their trips for the day and mark guests as picked up.', '₹2 lakh to ₹5 lakh', 'Contacted', null, 0, 4, 'form'],
    ['Zoya Khan', 'Threadwork Studio', 'Branding & Creative Design', 'New logo, labels and boxes for a handmade clothing line. Launch is planned before the festival season.', '₹50,000 to ₹2 lakh', 'Quoted', 85000, -2, 9, 'form'],
    ['Prakash Iyer', 'Iyer Hardware', 'Software Development', 'Stock and billing for three shops. We use notebooks now.', '₹2 lakh to ₹5 lakh', 'Quoted', 320000, 0, 12, 'form'],
    ['Maya Fernandes', 'Lotus Yoga', 'Digital Marketing', 'We want more people in our morning classes.', 'Under ₹50,000', 'Contacted', null, 2, 6, 'chat'],
    ['Dev Malhotra', 'Northgate Realty', 'Corporate Presentation Videos', 'A company film to show investors. We have drone footage of two sites.', '₹50,000 to ₹2 lakh', 'Quoted', 140000, 3, 15, 'form'],
    ['Sara Thomas', 'Greenleaf Pharmacy', 'Website Development', 'A simple website with our branches, timings and a WhatsApp button.', 'Under ₹50,000', 'Won', 45000, null, 34, 'form'],
    ['Imtiaz Ali', 'Spice Route Kitchen', 'AI Commercial Videos', 'Launch video for our new lunch menu.', '₹50,000 to ₹2 lakh', 'Won', 60000, null, 48, 'chat'],
    ['Latha Reddy', 'Reddy Diagnostics', 'Software Development', 'Patients should get their reports by message instead of coming back to collect them.', 'Above ₹5 lakh', 'Won', 540000, null, 70, 'form'],
    ['Om Prakash', '', 'Advanced Motion Graphics', 'Titles for a short film.', 'Under ₹50,000', 'Lost', 30000, null, 41, 'form'],
    ['Tara Singh', 'Singh Motors', 'Digital Marketing', 'Ads for our monthly service offer.', 'Not sure yet', 'Lost', null, null, 82, 'form'],
    ['Gopal Nair', 'Nair Textiles', 'Branding & Creative Design', 'A brochure for a trade fair.', 'Under ₹50,000', 'Won', 28000, null, 101, 'manual'],
    ['Ritu Sharma', 'Ritu’s Kitchen Classes', 'Website Development', 'Online booking for weekend cooking classes.', '₹50,000 to ₹2 lakh', 'Contacted', null, null, 8, 'form'],
    ['Joel Mathew', 'Harbour Logistics', 'AI Solutions', 'We answer the same delivery questions all day and want to automate the replies.', '₹2 lakh to ₹5 lakh', 'Won', 210000, null, 125, 'form'],
    ['Farida Sheikh', 'Pearl Dental', 'Mobile App Development', 'Appointment reminders for our patients.', 'Not sure yet', 'Lost', 250000, null, 96, 'chat'],
    ['Vivek Chandra', 'Orbit Coaching', 'Long Form AI Films', 'A ten-minute film about the history of our city for our students.', '₹2 lakh to ₹5 lakh', 'Contacted', null, 1, 5, 'form']
  ];
  /* ---------- quotes, invoices, tasks and the team ---------- */
  function year(date) { var p = date.split('-'), y = +p[0] - (+p[1] < 4 ? 1 : 0); return ('0' + y % 100).slice(-2) + '-' + ('0' + (y + 1) % 100).slice(-2); }
  function addDoc(out, kind, l, v) {
    var fy = year(v.issued), seq = 1 + out.docs.reduce(function (n, d) { return d.kind === kind && year(d.issued) === fy ? Math.max(n, +d.number.slice(-3)) : n; }, 0), id = out.docNext++;
    out.docs.unshift(Object.assign({ id: id, lead_id: l.id, kind: kind, number: (kind === 'quote' ? 'QUO/' : 'INV/') + fy + '/' + ('00' + seq).slice(-3), status: 'Draft', paid: 0, payments: [],
      url: 'crm-demo-document.html#' + id, link: 'https://example.com/' + kind + '/' + (1000 + id * 37) }, v));
    return id;
  }
  function samples(out) {
    var by = {};
    out.leads.forEach(function (l) { l.owner_id = [1, 2, 3][l.id % 3]; l.project = 'Active'; l.deadline = ''; by[l.name] = l; });
    Object.assign(out, { docs: [], tasks: [], docNext: 1, taskNext: 1, me: { id: 1, owner: true },
      team: [['You', 'you@example.com', 'owner'], ['Divya', 'divya@example.com', 'member'], ['Arjun', 'arjun@example.com', 'member']].map(function (p, i) { return { id: i + 1, name: p[0], email: p[1], role: p[2], active: true, waiting: false }; }),
      company: { name: 'Sample Studio', address: '12 Example Street,\nHyderabad, Telangana', cin: '', phone: '+91 00000 00000', email: 'hello@example.com', pay: 'Your bank account or UPI details appear here.', quote_terms: 'This quote covers only the work listed above. Anything extra is agreed and priced separately.', invoice_terms: 'Please mention the invoice number with your payment.' },
      mail: { auto: { on: true, subject: 'We have your enquiry', text: 'Hi {name},\n\nThank you for writing to Sample Studio. We have your enquiry about {service} and will reply soon.\n\nSample Studio' }, daily: true },
      templates: [['First reply', 'Hi {name}, this is Sample Studio. Thank you for your enquiry about {service}. When is a good time to talk about it?'], ['Quote follow-up', 'Hi {name}, this is Sample Studio. Did you get a chance to look at our quote for {service}? I am happy to answer any questions.'], ['Thank you', 'Hi {name}, thank you for working with Sample Studio on {service}.']].map(function (t) { return { name: t[0], text: t[1] }; }) });
    // kind, customer, issued, due (days from today), status, lines [work, rate], payments [amount, days ago]
    [['quote', 'Latha Reddy', -62, -47, 'Accepted', [['Report delivery software', 480000], ['Staff training and three months of support', 60000]]],
      ['invoice', 'Joel Mathew', -90, -83, 'Sent', [['Automatic replies for delivery questions', 210000]], [[210000, 84]]],
      ['invoice', 'Latha Reddy', -55, -48, 'Sent', [['Report delivery software, first half', 270000]], [[270000, 50]]],
      ['invoice', 'Imtiaz Ali', -20, -6, 'Sent', [['Launch video for the lunch menu', 60000]], [[25000, 12]]],
      ['invoice', 'Sara Thomas', -12, -5, 'Sent', [['Website with branch pages', 38000], ['WhatsApp button and contact form', 7000]], [[45000, 4]]],
      ['quote', 'Zoya Khan', -7, 5, 'Sent', [['Logo and colours', 45000], ['Clothing labels', 15000], ['Box design', 25000]]],
      ['quote', 'Prakash Iyer', -4, 11, 'Sent', [['Stock and billing software', 280000], ['Setup in three shops', 40000]]],
      ['invoice', 'Latha Reddy', -1, 6, 'Sent', [['Report delivery software, second half', 270000]]],
      ['quote', 'Dev Malhotra', 0, 15, 'Draft', [['Company film for investors', 140000]]]].forEach(function (d) {
      var l = by[d[1]], items = d[5].map(function (i) { return { what: i[0], qty: 1, rate: i[1], amount: i[1] }; }), pays = (d[6] || []).map(function (p) { return { amount: p[0], on: day(-p[1]), how: 'Bank transfer' }; });
      addDoc(out, d[0], l, { to: { name: l.name, company: l.company, address: '' }, title: '', items: items, discount: 0, notes: '', total: items.reduce(function (n, i) { return n + i.amount; }, 0), issued: day(d[2]), due: day(d[3]), status: d[4], payments: pays, paid: pays.reduce(function (n, p) { return n + p.amount; }, 0) });
    });
    [['Latha Reddy', 20], ['Imtiaz Ali', 4], ['Sara Thomas', null, 'Finished'], ['Gopal Nair', null, 'Finished'], ['Joel Mathew', 34]].forEach(function (p) { if (p[1]) by[p[0]].deadline = day(p[1]); by[p[0]].project = p[2] || 'Active'; });
    [['Latha Reddy', 'Agree the report format', -30, 1, 1], ['Latha Reddy', 'Build the message sending', -8, 2, 1], ['Latha Reddy', 'Test with one branch', 0, 2], ['Latha Reddy', 'Train the front desk', 14, 1], ['Imtiaz Ali', 'Send the first cut', -2, 3], ['Imtiaz Ali', 'Add the menu prices', 3, 3],
      ['Joel Mathew', 'Collect the common questions', -40, 1, 1], ['Joel Mathew', 'Review one week of replies', 5, 2], ['Sara Thomas', 'Publish the website', -9, 2, 1]].forEach(function (t) {
      out.tasks.push({ id: out.taskNext++, lead_id: by[t[0]].id, title: t[1], due: day(t[2]), owner_id: t[3], done: !!t[4] });
    });
  }
  function fresh() {
    var out = { next: SAMPLE.length + 1, leads: [], history: {}, limits: { New: 1, Contacted: 4, Quoted: 7 } };
    SAMPLE.forEach(function (s, i) {
      var id = SAMPLE.length - i, t = ago(s[8], 9 + i % 9, (i * 17) % 60);
      out.leads.push({ id: id, name: s[0], company: s[1], email: s[0].toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', phone: '+91 00000 ' + (10000 + i * 137),
        service: s[2], details: s[3], budget: s[4], timeline: ['Within a month', 'No fixed date', 'In 1 to 3 months'][i % 3], reply_by: ['WhatsApp', 'Email', 'Phone call'][i % 3],
        source: s[9] === 'manual' ? 'Referral' : ['google.com', '', 'instagram.com', 'Referral'][i % 4], source_page: s[9] === 'manual' ? '' : 'contact.html', channel: s[9], stage: s[5], amount: s[6], follow_up: s[7] === null ? '' : day(s[7]),
        priority: i % 5 === 3 ? 'High' : i % 7 === 5 ? 'Low' : 'Normal', lost_reason: s[5] === 'Lost' ? ['Price', 'No reply', 'Timing'][i % 3] : '',
        stage_at: s[5] === 'New' ? t : ago(Math.floor(s[8] * 0.7), 10, 0), created_at: t });
      var h = out.history[id] = [];
      if (s[5] !== 'New') h.unshift({ kind: 'change', body: 'Moved from New to Contacted', author: 'Demo user', created_at: t });
      if (s[5] === 'Quoted' || s[5] === 'Won') h.unshift({ kind: 'note', body: 'Called and agreed the scope. They would like to see a sample first.', author: 'Demo user', created_at: t });
      if (s[6]) h.unshift({ kind: 'change', body: 'Quote set to ₹' + s[6].toLocaleString('en-IN'), author: 'Demo user', created_at: t });
      if (s[5] === 'Won' || s[5] === 'Lost') h.unshift({ kind: 'change', body: 'Moved from Quoted to ' + s[5], author: 'Demo user', created_at: t });
    });
    out.leads.sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    samples(out);
    out.day = day(0);
    return out;
  }
  var db;
  try { db = JSON.parse(sessionStorage.getItem(STORE)); } catch (e) {}
  if (!db || db.day !== day(0) || !Array.isArray(db.leads)) db = fresh();
  function done(out) {
    try { sessionStorage.setItem(STORE, JSON.stringify(db)); } catch (e) {}
    return Promise.resolve(JSON.parse(JSON.stringify(out)));
  }
  function find(id) { return db.leads.filter(function (l) { return l.id === id; })[0]; }
  function log(id, kind, body) { (db.history[id] = db.history[id] || []).unshift({ kind: kind, body: body, author: 'You', created_at: stamp(new Date()) }); }
  function nice(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function create(v, channel, note) {
    var l = Object.assign({ company: '', email: '', phone: '', service: '', details: '', budget: '', timeline: '', reply_by: '', source: '', source_page: '' }, v,
      { id: db.next++, channel: channel, stage: 'New', priority: 'Normal', lost_reason: '', owner_id: null, project: 'Active', deadline: '', amount: null, follow_up: '', stage_at: stamp(new Date()), created_at: stamp(new Date()) });
    db.leads.unshift(l);
    db.history[l.id] = [];
    if (note) log(l.id, 'change', note);
    return l;
  }

  /* The same rules as the real CRM, which checks them on the server. */
  function work() { return { docs: db.docs, tasks: db.tasks, team: db.team, me: db.me, company: db.company, templates: db.templates }; }
  function person(id) { return db.team.filter(function (p) { return p.id === id; })[0]; }
  function money(n) { return '₹' + n.toLocaleString('en-IN'); }
  function round(n) { return Math.round(n * 100) / 100; }
  function fail(m) { throw new Error(m); }
  function move(d, to, who) {
    var l = find(d.lead_id), word = d.kind === 'quote' ? 'Quote ' : 'Invoice ';
    d.status = to;
    if (!l) return;
    db.history[l.id].unshift({ kind: 'change', body: word + d.number + ' (' + money(d.total) + ') ' + (to === 'Sent' ? 'marked as sent' : to.toLowerCase()), author: who, created_at: stamp(new Date()) });
    if (d.kind !== 'quote') return;
    if (to === 'Sent' || to === 'Accepted') l.amount = d.total;
    if (to === 'Sent' && (l.stage === 'New' || l.stage === 'Contacted')) store.save(l.id, { stage: 'Quoted' });
    if (to === 'Accepted') store.save(l.id, { stage: 'Won' });
  }
  function doWork(action, v) {
    v = v ? JSON.parse(JSON.stringify(v)) : v;
    var d = v && db.docs.filter(function (x) { return x.id === v.id; })[0], out = {}, link = 'https://example.com/sample-link-only';
    if (action === 'mail_settings') { if (v) db.mail = { auto: { on: v.auto, subject: v.subject, text: v.text }, daily: v.daily }; return done({ mail: db.mail }); }
    if (action === 'doc_save') {
      if (!v.to.name.trim() && !v.to.company.trim()) fail('Enter who it is for.');
      if (!v.issued) fail('Choose the date.');
      if (v.due && v.due < v.issued) fail('The second date must be on or after the first.');
      var items = v.items.map(function (i) { return { what: i.what, qty: i.qty, rate: i.rate, amount: round(i.qty * i.rate) }; }), sum = round(items.reduce(function (n, i) { return n + i.amount; }, 0));
      if (v.discount > sum) fail('The discount cannot be more than the total.');
      if (sum - v.discount <= 0) fail('The total must be more than zero.');
      var body = { to: v.to, title: v.title, items: items, discount: v.discount, notes: v.notes, total: round(sum - v.discount), issued: v.issued, due: v.due };
      if (d) Object.assign(d, body); else { v.id = addDoc(db, v.kind, find(v.lead_id), body); log(v.lead_id, 'change', (v.kind === 'quote' ? 'Quote ' : 'Invoice ') + db.docs[0].number + ' drafted'); }
      out.id = v.id;
    } else if (action === 'doc_status') { move(d, v.status, 'You'); if (find(d.lead_id)) out.lead = find(d.lead_id); }
    else if (action === 'doc_delete') db.docs.splice(db.docs.indexOf(d), 1);
    else if (action === 'doc_pay' || action === 'doc_unpay') {
      if (action === 'doc_pay') {
        if (v.amount > round(d.total - d.paid)) fail('That is more than the ' + money(round(d.total - d.paid)) + ' still to pay.');
        if (!v.on || v.on > day(0)) fail('Choose the date it was paid.');
        d.payments.push({ amount: v.amount, on: v.on, how: v.how });
        if (find(d.lead_id)) log(d.lead_id, 'change', money(v.amount) + ' received for ' + d.number);
      } else d.payments.splice(v.index, 1);
      d.paid = round(d.payments.reduce(function (n, p) { return n + p.amount; }, 0));
    } else if (/^task_/.test(action)) {
      var t = db.tasks.filter(function (x) { return x.id === v.id; })[0];
      if (action === 'task_delete') db.tasks.splice(db.tasks.indexOf(t), 1);
      else if (action === 'task_done') { t.done = v.done; if (v.done) log(t.lead_id, 'change', 'Task done: ' + t.title); }
      else if (t) Object.assign(t, { title: v.title, due: v.due, owner_id: v.owner_id });
      else db.tasks.push({ id: db.taskNext++, lead_id: v.lead_id, title: v.title, due: v.due, owner_id: v.owner_id, done: false });
      db.tasks.sort(function (a, b) { return a.done - b.done || ((a.due || '9') < (b.due || '9') ? -1 : 1); });
    } else if (action === 'company') { if (!v.name.trim()) fail('Enter the company name and a valid email address.'); db.company = v; }
    else if (action === 'templates') db.templates = v.list;
    else if (action === 'team_add') {
      if (!v.name || !/^\S+@\S+\.\S+$/.test(v.email)) fail('Enter a name and a valid email address.');
      db.team.push({ id: db.team.length + 1, name: v.name, email: v.email, role: 'member', active: true, waiting: true });
      out.link = link;
    } else if (action === 'team_link') out.link = link;
    else if (action === 'team_change') Object.assign(person(v.id), v);
    out.work = work();
    return done(out);
  }
  // The sample document page calls this when someone accepts or declines there.
  window.ZLCRMDemoAnswer = function (id, to, name) {
    var d = db.docs.filter(function (x) { return x.id === id; })[0];
    if (!d || d.status !== 'Sent' || (to !== 'Accepted' && to !== 'Declined')) return;
    move(d, to, String(name).slice(0, 100) + ' (customer)');
    done({});
    if (reload) reload();
  };

  var reload, store = {
    all: function () { return done({ leads: db.leads, limits: db.limits, prefs: db.prefs, work: work() }); },
    history: function (id) { return done({ history: db.history[id] || [] }); },
    save: function (id, patch) {
      var l = find(id), edited = false;
      Object.keys(patch).forEach(function (k) {
        var v = patch[k], old = l[k];
        if (v === old) return;
        l[k] = v;
        if (k === 'stage') { l.stage_at = stamp(new Date()); if (old === 'Lost') l.lost_reason = ''; }
        if (k === 'stage') log(id, 'change', 'Moved from ' + old + ' to ' + v);
        else if (k === 'amount') log(id, 'change', v == null ? 'Quote removed' : 'Quote set to ₹' + v.toLocaleString('en-IN'));
        else if (k === 'follow_up') log(id, 'change', v ? 'Follow-up set for ' + nice(v) : 'Follow-up cleared');
        else if (k === 'priority') log(id, 'change', 'Priority set to ' + v);
        else if (k === 'lost_reason') log(id, 'change', v ? 'Lost because: ' + v : 'Lost reason cleared');
        else if (k === 'owner_id') log(id, 'change', v ? 'Assigned to ' + person(v).name : 'No longer assigned to anyone');
        else if (k === 'project') log(id, 'change', 'Project is now ' + v.toLowerCase());
        else if (k === 'deadline') log(id, 'change', v ? 'Deadline set for ' + nice(v) : 'Deadline cleared');
        else edited = true;
      });
      if (edited) log(id, 'change', 'Contact or project details edited');
      return done({ lead: l, history: db.history[id] });
    },
    add: function (v) { return done({ lead: create(v, 'manual', 'Added by hand') }); },
    note: function (id, body) { log(id, 'note', body); return done({ history: db.history[id] }); },
    limits: function (days) { db.limits = days; return done({ limits: days }); },
    prefs: function (p) { db.prefs = p; return done({}); },
    activity: function () {
      var all = [];
      db.leads.forEach(function (l) { (db.history[l.id] || []).forEach(function (h) { all.push(Object.assign({ lead_id: l.id, name: l.name }, h)); }); });
      all.sort(function (a, b) { return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0; });
      return done({ activity: all.slice(0, 20) });
    },
    bulk: function (ids, patch) { ids.forEach(function (id) { store.save(id, patch); }); return done({ leads: ids.map(find) }); },
    removeMany: function (ids) { ids.forEach(function (id) { store.remove(id); }); return done({}); },
    remove: function (id) {
      db.leads = db.leads.filter(function (l) { return l.id !== id; });
      delete db.history[id];
      db.tasks = db.tasks.filter(function (t) { return t.lead_id !== id; });
      db.docs.forEach(function (d) { if (d.lead_id === id) d.lead_id = null; });
      return done({});
    },
    work: function (action, data) { try { return doWork(action, data); } catch (e) { return Promise.reject(e); } }
  };

  var EXTRA = [
    { name: 'Anil Kapadia', company: 'Kapadia Sweets', email: 'anil@example.com', phone: '+91 00000 20001', service: 'AI Commercial Videos', details: 'A festive video for our sweet boxes, in Hindi and Telugu.', budget: 'Under ₹50,000', timeline: 'As soon as possible', reply_by: 'WhatsApp', source: 'instagram.com', source_page: 'contact.html' },
    { name: 'Meera Pillai', company: 'Pillai & Sons', email: 'meera@example.com', phone: '+91 00000 20002', service: 'Website Development', details: 'Our website is ten years old and does not work on phones.', budget: '₹50,000 to ₹2 lakh', timeline: 'In 1 to 3 months', reply_by: 'Phone call', source: 'google.com', source_page: 'website-development.html' }
  ], turn = 0;

  window.ZLCRM(root, store, {
    demo: true,
    work: true,
    ready: function (refresh) { reload = refresh; },
    tools: function (ui) { ui.work.settings(ui, ui.work.folds(ui)); },
    title: 'Sample CRM',
    extra: { label: 'Send a test enquiry', run: function (refresh) { var l = create(Object.assign({}, EXTRA[turn++ % EXTRA.length]), 'form'); done({}); refresh(l.id); } }
  });

  var reset = document.getElementById('crmReset');
  if (reset) reset.addEventListener('click', function () {
    try { sessionStorage.removeItem(STORE); } catch (e) {}
    history.replaceState(null, '', location.pathname);
    location.reload();
  });
})();
