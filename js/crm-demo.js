/* ============================================================
   ZAI LABS — CRM demo
   The same screens as the real CRM, with made-up leads kept in this
   browser tab. It has no connection to any real enquiry.
   ============================================================ */
(function () {
  'use strict';
  var root = document.getElementById('crmDemo');
  if (!root || !window.ZLCRM) return;
  var STORE = 'zl-crm-demo-3';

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
      { id: db.next++, channel: channel, stage: 'New', priority: 'Normal', lost_reason: '', amount: null, follow_up: '', stage_at: stamp(new Date()), created_at: stamp(new Date()) });
    db.leads.unshift(l);
    db.history[l.id] = [];
    if (note) log(l.id, 'change', note);
    return l;
  }

  var store = {
    all: function () { return done({ leads: db.leads, limits: db.limits, prefs: db.prefs }); },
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
      return done({});
    }
  };

  var EXTRA = [
    { name: 'Anil Kapadia', company: 'Kapadia Sweets', email: 'anil@example.com', phone: '+91 00000 20001', service: 'AI Commercial Videos', details: 'A festive video for our sweet boxes, in Hindi and Telugu.', budget: 'Under ₹50,000', timeline: 'As soon as possible', reply_by: 'WhatsApp', source: 'instagram.com', source_page: 'contact.html' },
    { name: 'Meera Pillai', company: 'Pillai & Sons', email: 'meera@example.com', phone: '+91 00000 20002', service: 'Website Development', details: 'Our website is ten years old and does not work on phones.', budget: '₹50,000 to ₹2 lakh', timeline: 'In 1 to 3 months', reply_by: 'Phone call', source: 'google.com', source_page: 'website-development.html' }
  ], turn = 0;

  window.ZLCRM(root, store, {
    demo: true,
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
