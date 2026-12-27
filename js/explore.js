/* Zai Labs — 3D map of services and work (PREVIEW).
   Plain canvas, no library. Each item is a real button, so it also works with a keyboard. */
(function () {
  'use strict';
  var stage = document.getElementById('explore');
  if (!stage) return;

  var GROUPS = {
    tech: { color: [116, 190, 236], light: [92, 184, 232], name: 'AI and software' },
    film: { color: [240, 160, 122], light: [242, 150, 112], name: 'Films and video' },
    brand: { color: [140, 208, 172], light: [112, 196, 158], name: 'Brand and marketing' },
    media: { color: [226, 202, 142], light: [228, 192, 108], name: 'Our channels' },
    work: { color: [164, 176, 196], light: [168, 178, 196], name: 'Our work' },
    core: { color: [241, 245, 249], name: 'Hyderabad, India' }
  };
  // Direction of each item on the globe, in degrees: [longitude, latitude].
  // Offers sit around their service; settle() then spaces everything evenly.
  var ITEMS = [
    { id: 'zai-labs', g: 'core', t: 'Zai Labs', at: [0, 0], d: 'One team for technology, films and marketing. Pick a group to see what we make.', url: 'about.html', cta: 'About us', to: ['technology', 'films', 'brand', 'channels'] },
    { id: 'technology', g: 'tech', hub: 1, t: 'AI and software', at: [0, 10], d: 'Websites, apps, business software and AI tools.', url: 'services.html', cta: 'See all services', to: ['ai-solutions', 'software', 'websites', 'mobile-apps'] },
    { id: 'films', g: 'film', hub: 1, t: 'Films and video', at: [115, 10], d: 'AI films, adverts, company videos and animation.', url: 'projects.html?c=films', cta: 'Watch our films', to: ['ai-films', 'commercials', 'corporate', 'whiteboard', 'motion'] },
    { id: 'brand', g: 'brand', hub: 1, t: 'Brand and marketing', at: [212, 10], d: 'How a business looks, and how people find it.', url: 'services.html', cta: 'See all services', to: ['branding', 'marketing'] },
    { id: 'channels', g: 'media', hub: 1, t: 'Our channels', at: [285, 10], d: 'The news, story and entertainment channels we run ourselves.', url: 'index.html#channels', cta: 'See our channels', to: ['ch-zai', 'ch-news', 'ch-info', 'ch-kikoo', 'ch-pandu', 'ch-telugu', 'ch-kathalu', 'ch-speed'] }
  ];
  function service(id, g, t, at, d, url, to, offers) {
    ITEMS.push({ id: id, g: g, svc: 1, t: t, at: at, d: d, url: url, cta: 'See ' + t, to: to.concat(offers.map(function (o, i) { return id + '-' + (i + 1); })) });
    offers.forEach(function (o, i) {
      var turn = (i / offers.length) * 6.283 + .6;
      ITEMS.push({ id: id + '-' + (i + 1), g: g, offer: 1, t: o[0], at: [at[0] + 17 * Math.cos(turn), at[1] + 15 * Math.sin(turn)], d: o[1], url: url, cta: 'See ' + t, to: [] });
    });
  }
  service('ai-solutions', 'tech', 'AI Solutions', [-32, 42], 'AI-powered apps, custom automation, brand characters, and voice and video in many languages.', 'ai-solutions.html', ['neo-belva'], [
    ['AI-powered apps', 'Tools for your team or customers, built around your own process.'],
    ['Automation workflows', 'Enquiries, documents and routine follow-ups handled with less manual work.'],
    ['Brand characters', 'A photorealistic face for your brand that stays the same in every video and belongs to you.'],
    ['Voice in many languages', 'One recording adapted to Telugu, Hindi, English and more, with matched lip movement.']]);
  service('software', 'tech', 'Software Development', [30, 44], 'Custom business software, internal portals, automation and cloud APIs.', 'software-development.html', ['crm-demo'], [
    ['Business applications', 'Software shaped around your process, for work that spreadsheets no longer handle.'],
    ['Internal portals', 'One secure place for staff to find records, approve requests and see reports.'],
    ['Automation', 'Data moved, documents created and reminders sent without anyone retyping them.'],
    ['APIs and databases', 'The connections between your website, app and existing systems, built to grow.']]);
  service('websites', 'tech', 'Website Development', [-26, -12], 'Corporate websites, online stores and custom web apps.', 'website-development.html', ['vasudha', 'pranic'], [
    ['Corporate websites', 'Products, facilities, careers, investor documents and compliance pages in one clear structure.'],
    ['Business websites', 'A focused site that explains what you do and brings enquiries by form, phone or WhatsApp.'],
    ['Online stores', 'Product pages, cart and checkout, planned around how your customers buy.'],
    ['Custom web apps', 'Booking, dashboards and internal tools that run in the browser.']]);
  service('mobile-apps', 'tech', 'Mobile Apps', [28, -10], 'Android, iOS and cross-platform apps in Flutter and React Native.', 'mobile-app-development.html', ['clinic-demo'], [
    ['Android and iOS apps', 'Native apps for when you need the full speed and features of the phone.'],
    ['Cross-platform apps', 'One Flutter or React Native codebase for both, which is often faster to build and update.'],
    ['App design', 'Screens and flows planned and tested as a prototype before any code is written.'],
    ['Backend and notifications', 'Accounts, data and push notifications, managed on the server.']]);
  service('ai-films', 'film', 'AI Films', [84, 40], 'AI short films, trailers, concept films and documentaries.', 'ai-films.html', ['door-1147'], [
    ['AI short films', 'A complete story with its own cast, world and sound.'],
    ['AI storytelling', 'Myth, history and biography told in scenes that would be costly to stage.'],
    ['Cinematic content', 'Trailers, series openers and micro-drama episodes.'],
    ['Concept films', 'A visual proof of your idea to show producers, investors or a team.']]);
  service('commercials', 'film', 'AI Commercial Videos', [140, 46], 'AI adverts, product videos, brand films and social reels.', 'ai-commercial-videos.html', ['neo-belva', 'abacus'], [
    ['AI advertisements', 'A scripted ad with generated scenes, voice and music, finished in 4K.'],
    ['Product videos', 'Close, tactile shots that show texture, use and the pack.'],
    ['Brand films', 'A longer story about who you are and why it matters.'],
    ['Social media videos', 'Vertical reels with several opening hooks, so you can test which one works.']]);
  service('corporate', 'film', 'Corporate Videos', [160, 0], 'Company profiles, product presentations and communication films.', 'corporate-videos.html', ['neo-belva'], [
    ['Company profile videos', 'Who you are, what you do and where you work, for your website, meetings and events.'],
    ['Product presentations', 'How a product works and who it is for, ready for sales teams to share.'],
    ['Corporate communication', 'Announcements, training and messages from leadership.']]);
  service('whiteboard', 'film', 'Whiteboard Animation', [76, -12], 'Hand-drawn animation for explainer, educational and company videos.', 'whiteboard-animation.html', ['abacus'], [
    ['Explainer videos', 'What your product does and why someone needs it, drawn as it is spoken.'],
    ['Educational videos', 'Lessons and concepts broken into small visual steps.'],
    ['Animated presentations', 'Strategy, process or training turned into something people will watch to the end.']]);
  service('motion', 'film', 'Motion Graphics', [116, -14], 'Title design, moving type, social animations and visual effects.', 'motion-graphics.html', ['abacus', 'door-1147'], [
    ['Title design', 'Openers, end cards and logo animations for films, channels and events.'],
    ['Kinetic typography', 'Words that move with the voice or music, so the message lands with the sound off.'],
    ['Social animations', 'Short promotional pieces for offers, launches and festivals.'],
    ['Visual effects', 'Compositing, clean-up and effects added to your footage.']]);
  service('branding', 'brand', 'Branding', [206, 38], 'Logo design, brand identity, product packaging and brochures.', 'branding.html', ['aura'], [
    ['Logo design', 'A mark that stays clear on a phone icon, a signboard and a product cap.'],
    ['Brand identity', 'Colours, type and rules for using them, so everything you publish looks like one company.'],
    ['Product packaging', 'Labels, bottles and boxes for a single product or a full range.'],
    ['Brochures', 'Printed and digital brochures that carry the same identity.']]);
  service('marketing', 'brand', 'Digital Marketing', [214, -10], 'Performance marketing, Google Ads, Meta Ads and YouTube campaigns.', 'digital-marketing.html', [], [
    ['Performance marketing', 'Campaigns planned around cost per enquiry or sale, and adjusted as results come in.'],
    ['Google Ads', 'Reach people while they are searching for what you sell.'],
    ['Meta Ads', 'Facebook and Instagram ads that open a WhatsApp or Messenger conversation with you.'],
    ['YouTube marketing', 'Video ads for new audiences, then follow-up ads for people who watched.']]);
  [
    ['ch-zai', 'Zai Labs Media', [262, 40], 'Our studio channel, with original productions, AI films and campaigns.', 'zai_labs'],
    ['ch-news', 'Zai.news', [290, 48], 'Daily news posters and short video updates.', 'zai.news'],
    ['ch-info', 'Zai Info', [312, 30], 'Science, history and wonders of the world.', 'zai_info'],
    ['ch-kikoo', 'Kikoo Entertainments', [258, 14], '3D animated rhymes, moral stories and music for children.', 'kikoo_kids_tv'],
    ['ch-pandu', 'Pandu Babuu', [306, 4], 'Lighthearted comedy and character sketches.', 'pandu__babuu'],
    ['ch-telugu', 'Telugu Kathalu', [264, -12], 'Children\u2019s stories, fables and Bhagavad Gita shlokas with AI animation.', 'telugu_kathalu_z'],
    ['ch-kathalu', 'zAI_Kathalu', [288, -20], 'Micro-dramas and short series made with generative AI.', 'zai_kathalu'],
    ['ch-speed', 'Speed Post', [312, -18], 'Quick news stories, viral trends and cultural moments.', 'speedpostnews']
  ].forEach(function (c) { ITEMS.push({ id: c[0], g: 'media', t: c[1], at: c[2], d: c[3], url: 'https://www.instagram.com/' + c[4] + '/', cta: 'Open on Instagram', out: 1, to: [] }); });
  [
    ['crm-demo', 'CRM demo', [36, 78], 'The CRM we built for our own enquiries. Try it with made-up leads.', 'crm-demo.html', 'Try the CRM'],
    ['clinic-demo', 'Clinic booking demo', [40, -48], 'Book a visit in the patient app and watch it appear on the staff dashboard. Sample data only.', 'clinic-booking-demo.html', 'Try the booking app'],
    ['vasudha', 'Vasudha Pharma', [-44, -52], 'A company website in English and Hindi for Vasudha Pharma Chem.', 'vasudha-pharma.html', 'Read the case study'],
    ['pranic', 'Pranic Healing', [0, -56], 'The website of the Pranic Healing AP and Telangana chapter, with courses and session booking.', 'project.html?p=pranic-healing', 'See the project'],
    ['neo-belva', 'Neo Belva', [180, 72], 'Kushi, a photorealistic AI character, and a brand film for a child development centre in Hyderabad.', 'neo-belva.html', 'Read the case study'],
    ['abacus', 'Abacus Campus', [106, -52], 'A promotional film that moves from pencil drawings to a real classroom.', 'project.html?p=abacus-campus', 'Watch the film'],
    ['door-1147', 'The Door at 11:47', [70, -46], 'A suspense-thriller micro-drama made with generative AI.', 'project.html?p=door-1147', 'Watch the trailer'],
    ['aura', 'Aura Organics', [205, -50], 'Logo, brand identity and packaging for a five-product wellness range.', 'aura-organics.html', 'Read the case study']
  ].forEach(function (p) { ITEMS.push({ id: p[0], g: 'work', t: p[1], at: p[2], d: p[3], url: p[4], cta: p[5], to: [] }); });

  // Preview only: ?look=light shows the same map on white.
  var light = new URLSearchParams(location.search).get('look') === 'light', BACK = light ? [255, 255, 255] : [3, 6, 13];
  if (light) { stage.parentNode.classList.add('is-light'); Object.keys(GROUPS).forEach(function (k) { if (GROUPS[k].light) GROUPS[k].color = GROUPS[k].light; }); }

  var root = document.documentElement, RAD = Math.PI / 180;
  var canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
  var layer = stage.querySelector('.ex-items'), panel = stage.querySelector('.ex-panel'), pauseBtn = stage.querySelector('.ex-pause');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var logo = new Image(); logo.src = 'assets/logo.webp';

  var byId = {}, links = [];
  ITEMS.forEach(function (n) {
    byId[n.id] = n; n.near = [];
    var a = n.at[0] * RAD, b = n.at[1] * RAD;
    n.r = n.g === 'core' ? 0 : n.hub ? .52 : 1;
    n.x = n.r * Math.cos(b) * Math.sin(a); n.y = -n.r * Math.sin(b); n.z = n.r * Math.cos(b) * Math.cos(a);
    n.hx = n.x; n.hy = n.y; n.hz = n.z;
    n.size = n.g === 'core' ? 27 : n.hub ? 17 : n.svc ? 14 : n.offer ? 8.5 : 10;
    n.glow = 1; n.shown = false;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ex-item' + (n.hub || n.g === 'core' ? ' is-hub' : n.svc ? ' is-svc' : '');
    var label = document.createElement('span'); label.textContent = n.t; btn.appendChild(label); btn.setAttribute('aria-label', n.t);
    if (n.offer || n.g === 'media' && !n.hub) btn.tabIndex = -1; // reached from their group's panel
    btn.addEventListener('click', function () { if (!moved) open(n); });
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hot = n; });
    btn.addEventListener('pointerleave', function () { if (hot === n) hot = null; });
    btn.addEventListener('focus', function () { if (btn.matches(':focus-visible')) { hot = n; if (!picked) face(n); } });
    btn.addEventListener('blur', function () { if (hot === n) hot = null; });
    layer.appendChild(btn); n.btn = btn; n.label = label;
  });
  // Push neighbours apart so the globe is evenly covered, while each keeps close to its place.
  (function settle() {
    var out = ITEMS.filter(function (n) { return n.r === 1; });
    for (var pass = 0; pass < 140; pass++) out.forEach(function (n) {
      var fx = (n.hx - n.x) * .05, fy = (n.hy - n.y) * .05, fz = (n.hz - n.z) * .05;
      out.forEach(function (m) {
        if (m === n) return;
        var dx = n.x - m.x, dy = n.y - m.y, dz = n.z - m.z, d = Math.max(.02, Math.sqrt(dx * dx + dy * dy + dz * dz));
        if (d < .44) { var push = (.44 - d) * .16 / d; fx += dx * push; fy += dy * push; fz += dz * push; }
      });
      var x = n.x + fx, y = n.y + fy, z = n.z + fz, len = Math.sqrt(x * x + y * y + z * z);
      n.x = x / len; n.y = y / len; n.z = z / len;
    });
  })();
  ITEMS.forEach(function (n, i) {
    n.to.forEach(function (id) {
      var m = byId[id], bend = n.r === 0 ? 1 : 1.06;
      n.near.push(m); m.near.push(n);
      links.push({ a: n, b: m, mx: (n.x + m.x) / 2 * bend, my: (n.y + m.y) / 2 * bend, mz: (n.z + m.z) / 2 * bend, off: (i * .37 + links.length * .23) % 1, glow: 1 });
    });
  });
  // Far-off specks that turn with the globe.
  var specks = [];
  for (var s = 0; s < 110; s++) {
    var u = Math.random() * 2 - 1, v = Math.random() * 6.283, q = Math.sqrt(1 - u * u), rr = 1.15 + Math.random() * .75;
    specks.push({ x: rr * q * Math.sin(v), y: rr * u, z: rr * q * Math.cos(v), s: .5 + Math.random() * 1.1 });
  }

  var title = null, W = 0, H = 0, R = 0, wide = 1, small = false;
  var yaw = .35, pitch = -.12, spin = 0, goalYaw = null, goalPitch = 0, zoom = 1, cx = 0, cy = 0, fresh = true;
  var leanX = 0, leanY = 0, wantX = 0, wantY = 0, hot = null, picked = null, opener = null, drag = null, moved = false, started = 0, last = 0, tick = 0, raf = 0, onScreen = true;

  function still() { return calm.matches || root.classList.contains('motion-paused'); }

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; small = W < 760;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wide = small ? .82 : Math.max(1, Math.min(1.26, W / H * .8));
    R = Math.min(H * (small ? .3 : .355), W * (small ? .37 : .36) / wide);
    var hb = document.querySelector('.ex-top p').getBoundingClientRect(), hs = stage.getBoundingClientRect();
    title = { l: 0, t: 0, r: hb.right - hs.left + 12, b: hb.bottom - hs.top + 12 };
    ITEMS.forEach(function (n) { n.lw = n.label.offsetWidth; n.lh = n.label.offsetHeight; });
    fresh = true; wake();
  }

  function face(n) {
    if (!n.r) { goalYaw = yaw; goalPitch = -.12; return; }
    // Turn the short way round, and stop a little to one side so the centre stays in view.
    var want = -Math.atan2(n.x, n.z) + .3, turn = (want - yaw) % 6.2832;
    if (turn > Math.PI) turn -= 6.2832; if (turn < -Math.PI) turn += 6.2832;
    goalYaw = yaw + turn; goalPitch = Math.max(-.75, Math.min(.75, Math.asin(n.y / n.r) * .8)); spin = 0; wake();
  }

  var out = {};
  function project(x, y, z) {
    var c = Math.cos(yaw + leanX), d = Math.sin(yaw + leanX), x1 = x * c + z * d, z1 = z * c - x * d;
    var e = Math.cos(pitch + leanY), f = Math.sin(pitch + leanY), y2 = y * e - z1 * f, z2 = y * f + z1 * e;
    var k = 2.05 / (2.05 - z2);
    out.x = cx + x1 * k * R * wide * zoom; out.y = cy + y2 * k * R * zoom; out.k = k; out.z = z2;
    return out;
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }
  function ease(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4); }

  function frame(now) {
    raf = 0;
    if (!onScreen) return;
    var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (!started) started = now;
    var quiet = still(), age = quiet ? 9 : (now - started) / 1000;
    var f = quiet || fresh ? 1 : 1 - Math.exp(-dt * 4.2);

    // Turning: towards a chosen item, by hand, or slowly by itself.
    if (goalYaw !== null) {
      yaw += (goalYaw - yaw) * (quiet ? 1 : f); pitch += (goalPitch - pitch) * (quiet ? 1 : f);
      if (Math.abs(goalYaw - yaw) < .002 && !picked) goalYaw = null;
    } else if (!drag) {
      yaw += spin * dt; spin *= Math.exp(-dt * 2.6);
      if (!quiet && !hot && !picked) yaw += dt * (.075 + 1.5 * Math.pow(Math.max(0, 1 - age / 2.6), 2));
    }
    var lf = quiet ? 1 : 1 - Math.exp(-dt * 2.4), still2 = quiet || picked || drag;
    leanX += ((still2 ? 0 : wantX) - leanX) * lf; leanY += ((still2 ? 0 : wantY) - leanY) * lf;
    // Make room for the panel.
    var open = !!picked;
    var tz = !open ? 1 : (picked.hub ? 1.18 : picked.r ? 1.32 : 1.05) * (small ? .85 : 1);
    var tx = W / 2 + (open || W < 1100 ? 0 : W * .035) - (open && !small ? Math.min(200, W * .16) : 0);
    var ty = H * .5 - (open && small ? H * .22 : 0);
    if (open && picked.r) {
      // Fly towards the item: bring it most of the way to the middle.
      var gx = cx, gy = cy, gz = zoom, wy = yaw, wp = pitch;
      cx = cy = 0; zoom = tz; yaw = goalYaw === null ? yaw : goalYaw; pitch = goalYaw === null ? pitch : goalPitch;
      project(picked.x, picked.y, picked.z); tx -= out.x * .8; ty -= out.y * .8;
      cx = gx; cy = gy; zoom = gz; yaw = wy; pitch = wp;
    }
    cx += (tx - cx) * f; cy += (ty - cy) * f; zoom += (tz - zoom) * f; fresh = false;

    ctx.clearRect(0, 0, W, H);
    var i, n, p, a;
    for (i = 0; i < specks.length; i++) {
      p = project(specks[i].x, specks[i].y, specks[i].z);
      a = (.08 + .22 * (p.z + 1.9) / 3.8) * ease(age / 1.5);
      ctx.fillStyle = (light ? 'rgba(120,140,170,' : 'rgba(170,190,215,') + (a * .8).toFixed(3) + ')';
      ctx.fillRect(p.x, p.y, specks[i].s * p.k, specks[i].s * p.k);
    }

    var focus = hot || picked;
    for (i = 0; i < ITEMS.length; i++) {
      n = ITEMS[i];
      var grow = ease((age - n.r * .25 - i * .008) / 1.9);
      p = project(n.x * grow, n.y * grow, n.z * grow);
      n.sx = p.x; n.sy = p.y; n.k = p.k; n.depth = p.z; n.grow = grow;
      var lit = !focus || n === focus || n === picked || focus.near.indexOf(n) > -1;
      n.glow += ((lit ? 1 : .16) - n.glow) * (quiet ? 1 : Math.min(1, dt * 9));
      n.lit = lit;
    }

    // Links: hairlines, with small dots travelling along those of the chosen item.
    var linkIn = ease((age - .9) / 1.4);
    for (i = 0; i < links.length; i++) {
      var l = links[i], A = l.a, B = l.b, on = focus && (A === focus || B === focus);
      l.glow += ((on ? .85 : focus ? .04 : .17) - l.glow) * (quiet ? 1 : Math.min(1, dt * 9));
      p = project(l.mx, l.my, l.mz);
      // Bend point for a curve that passes through the middle of the link.
      var qx = 2 * p.x - (A.sx + B.sx) / 2, qy = 2 * p.y - (A.sy + B.sy) / 2;
      var depth = on ? 1 : .3 + .7 * Math.max(0, Math.min(1, (p.z + 1) / 2));
      ctx.strokeStyle = rgba(light ? [40, 52, 72] : [196, 210, 230], l.glow * depth * linkIn); ctx.lineWidth = on ? 1 : .8;
      ctx.beginPath(); ctx.moveTo(A.sx, A.sy); ctx.quadraticCurveTo(qx, qy, B.sx, B.sy); ctx.stroke();
      if (quiet || !on) continue;
      for (var j = 0; j < 4; j++) {
        var t = (now / 4200 + l.off + j / 4) % 1; if (B === focus) t = 1 - t;
        var o = 1 - t, dx = o * o * A.sx + 2 * o * t * qx + t * t * B.sx, dy = o * o * A.sy + 2 * o * t * qy + t * t * B.sy;
        ctx.fillStyle = (light ? 'rgba(20,28,40,' : 'rgba(255,255,255,') + l.glow.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, 6.283); ctx.fill();
      }
    }

    // Items, far ones first.
    var order = ITEMS.slice().sort(function (m, o) { return m.depth - o.depth; });
    for (i = 0; i < order.length; i++) {
      n = order[i];
      var near = Math.max(0, Math.min(1, (n.depth + 1) / 2)), c = GROUPS[n.g].color;
      var rad = Math.max(.1, n.size * n.k * (small ? .6 : .92) * (.6 + .4 * zoom) * (n === focus ? 1.12 : 1) * Math.min(1, n.grow * 1.2));
      var strong = n === focus || n === picked ? 1 : focus && n.lit ? .9 : n.hub ? .55 : 0;
      a = Math.max(strong, .09 + .91 * Math.pow(near, 1.9)); n.rad = rad;
      if (n.g === 'core') {
        ctx.globalAlpha = Math.max(.35, n.glow) * Math.min(1, n.grow * 2);
        ctx.fillStyle = light ? '#fff' : '#060a12'; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad, 0, 6.283); ctx.fill();
        ctx.strokeStyle = light ? 'rgba(40,52,72,.3)' : 'rgba(196,210,230,.4)'; ctx.lineWidth = 1.2; ctx.stroke();
        if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, n.sx - rad * .66, n.sy - rad * .66, rad * 1.32, rad * 1.32);
        ctx.globalAlpha = 1;
      } else {
        // Flat and solid. Far items melt into the background and lose their edge, like a camera out of focus.
        var show = n.glow * a * Math.min(1, n.grow * 2), soft = strong || light ? 0 : Math.max(0, .5 - near) * .9;
        var haze = light ? 0 : (1 - a) * .62, fade = light ? show : show * (1 - a) * .55 + show, keep = Math.min(1, light ? show : Math.max(fade, n.glow * .16 * Math.min(1, n.grow * 2)));
        // On dark, distance also cools the colour, so orange and gold never turn brown.
        var tint = c.map(function (v, q) { v += ([92, 112, 156][q] - v) * haze; return Math.round(BACK[q] + (v - BACK[q]) * keep); }).join(',');
        if (soft > .03) {
          var g = ctx.createRadialGradient(n.sx, n.sy, rad * (1 - soft), n.sx, n.sy, rad * (1 + soft));
          g.addColorStop(0, 'rgb(' + tint + ')'); g.addColorStop(1, 'rgba(' + tint + ',0)'); ctx.fillStyle = g; rad *= 1 + soft;
        } else ctx.fillStyle = 'rgb(' + tint + ')';
        ctx.beginPath(); ctx.arc(n.sx, n.sy, rad, 0, 6.283); ctx.fill();
      }
      if (n === picked) { ctx.strokeStyle = rgba(c, .8); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad + 6, 0, 6.283); ctx.stroke(); }
      n.btn.style.transform = 'translate(' + n.sx.toFixed(1) + 'px,' + n.sy.toFixed(1) + 'px)';
      n.btn.style.zIndex = i + 1;
      var big = Math.max(.72, Math.min(1.5, n.k * (.75 + .25 * zoom))) * (small ? .82 : 1); if (focus && n.lit) big = Math.max(big, small ? .9 : 1);
      n.big = n === hot ? Math.max(big, 1) : big;
      n.label.style.bottom = (22 + n.rad + 5).toFixed(1) + 'px'; n.label.style.transform = 'scale(' + n.big.toFixed(3) + ')';
      n.btn.style.pointerEvents = n.depth < -.35 && !(focus && n.lit) ? 'none' : '';
      if (n.shown) n.label.style.opacity = (focus ? 1 : .22 + .78 * Math.pow(near, 1.4)).toFixed(2);
    }
    if (tick++ % 5 === 0) labels(focus, age);
    if (!quiet || goalYaw !== null && Math.abs(goalYaw - yaw) > .002 || drag || tick < 12) wake();
  }

  // Only show names that have room. The most important and nearest go first.
  function labels(focus, age) {
    var taken = [], list = ITEMS.slice();
    if (!picked && W >= 1100) taken.push(title); // keep names off the heading
    ITEMS.forEach(function (n) {
      n.rank = (n === hot ? 90 : 0) + (n === picked ? 60 : 0) + (focus && n.lit ? 20 : 0) + (n.g === 'core' ? 9 : n.hub ? 5 : n.svc ? 2.4 : 0) + n.depth * 2 + (n.shown ? 1.2 : 0);
    });
    list.sort(function (a, b) { return b.rank - a.rank; });
    list.forEach(function (n) {
      var w = n.lw * n.big, h = n.lh * n.big, x = n.sx - w / 2 - 3, y = n.sy - n.rad - 5 - h, r = { l: x, t: y, r: x + w + 6, b: y + h };
      var ok = age > 1.5 && r.l > 0 && r.r < W && r.t > 0 && (focus ? n.lit : n.depth > -.45 || n.g === 'core') && !taken.some(function (q) { return r.l < q.r && r.r > q.l && r.t < q.b && r.b > q.t; });
      // A nearer dot sitting on the name also hides it.
      if (ok && !focus) ok = !ITEMS.some(function (m) { return m !== n && m.rad > 9 && m.depth > n.depth && m.sx + m.rad > r.l && m.sx - m.rad < r.r && m.sy + m.rad > r.t && m.sy - m.rad < r.b; });
      if (n === hot && age > 1.5) ok = true;
      if (ok) taken.push(r);
      if (ok !== n.shown) { n.shown = ok; n.btn.classList.toggle('named', ok); if (!ok) n.label.style.opacity = 0; }
    });
  }

  function wake() { if (!raf && onScreen) raf = requestAnimationFrame(frame); }

  /* ---------- panel ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var ICON = { close: 'M6 6l12 12M18 6L6 18', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7' };
  function iconBtn(kind, name, fn) {
    var b = el('button', 'ex-icon'); b.type = 'button'; b.setAttribute('aria-label', name); b.title = name;
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICON[kind] + '"/></svg>';
    b.addEventListener('click', fn); return b;
  }
  function step(d) { open(ITEMS[(ITEMS.indexOf(picked) + d + ITEMS.length) % ITEMS.length], d > 0 ? 'Next' : 'Previous'); }
  function open(n, keep) {
    if (!picked) opener = n.btn;
    picked = n; hot = null; face(n);
    panel.textContent = ''; panel.hidden = false; document.body.classList.add('ex-open');
    var c = GROUPS[n.g].color; panel.style.setProperty('--c', 'rgb(' + c.join(',') + ')');
    var bar = el('div', 'ex-bar');
    bar.appendChild(iconBtn('prev', 'Previous', function () { step(-1); }));
    bar.appendChild(iconBtn('next', 'Next', function () { step(1); }));
    bar.appendChild(iconBtn('close', 'Close', close));
    var h = el('h2', '', n.t); h.tabIndex = -1;
    panel.appendChild(bar); panel.appendChild(h);
    if (n.t !== GROUPS[n.g].name) panel.appendChild(el('p', 'ex-group', GROUPS[n.g].name));
    panel.appendChild(el('p', '', n.d));
    var a = el('a', 'btn btn-primary', n.cta); a.href = n.url; if (n.out) { a.target = '_blank'; a.rel = 'noopener'; } panel.appendChild(a);
    var box = el('div', 'ex-near'); box.appendChild(el('h3', '', 'Connects to'));
    n.near.forEach(function (m) {
      var b = el('button', '', m.t); b.type = 'button'; b.style.setProperty('--c', 'rgb(' + GROUPS[m.g].color.join(',') + ')');
      b.addEventListener('click', function () { open(m); }); box.appendChild(b);
    });
    panel.appendChild(box); panel.scrollTop = 0;
    var target = keep ? panel.querySelector('[aria-label="' + keep + '"]') : h; target.focus({ preventScroll: true });
    link(n.id); tick = 0; wake();
  }
  function close() {
    if (!picked) return;
    var back = opener || picked.btn; picked = null; opener = null; goalYaw = null; spin = 0;
    panel.hidden = true; document.body.classList.remove('ex-open'); back.focus({ preventScroll: true }); hot = null;
    link(''); tick = 0; wake();
  }
  function link(id) {
    var u = new URL(location.href); if (id) u.searchParams.set('item', id); else u.searchParams.delete('item');
    history.replaceState(history.state, '', u);
  }
  stage.addEventListener('keydown', function (e) {
    if (!picked) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  /* ---------- a slight lean towards the mouse ---------- */
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var b = stage.getBoundingClientRect();
    wantX = ((e.clientX - b.left) / W - .5) * .22; wantY = -((e.clientY - b.top) / H - .5) * .16;
  });
  stage.addEventListener('pointerleave', function () { wantX = wantY = 0; });

  /* ---------- turning by hand ---------- */
  stage.addEventListener('pointerdown', function (e) {
    moved = false;
    if (e.button || e.target.closest('.ex-panel, .ex-pause')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp }; spin = 0;
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
      moved = true; goalYaw = null; stage.classList.add('is-turning');
    }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y, gap = Math.max(8, e.timeStamp - drag.t), k = 1 / (R * wide * 1.15);
    yaw += dx * k; if (e.pointerType === 'mouse') pitch = Math.max(-.85, Math.min(.85, pitch - dy * k));
    spin = Math.max(-3, Math.min(3, dx * k / gap * 1000));
    drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp; wake();
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (still() || e.timeStamp - drag.t > 90) spin = 0;
    drag = null; stage.classList.remove('is-turning'); wake();
    if (moved) setTimeout(function () { moved = false; }, 0);
  }
  window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* ---------- pause, size and visibility ---------- */
  function pauseText() { var off = root.classList.contains('motion-paused'); pauseBtn.textContent = off ? 'Play motion' : 'Pause motion'; pauseBtn.hidden = calm.matches; }
  pauseBtn.addEventListener('click', function () {
    var off = root.classList.toggle('motion-paused');
    try { localStorage.setItem('zl-motion', off ? 'paused' : 'playing'); } catch (e) {}
    document.dispatchEvent(new Event('zl-motion'));
  });
  document.addEventListener('zl-motion', function () { pauseText(); tick = 0; wake(); });
  calm.addEventListener('change', function () { pauseText(); tick = 0; wake(); });
  logo.onload = function () { tick = 0; wake(); };
  new ResizeObserver(function () { tick = 0; measure(); }).observe(stage);
  new IntersectionObserver(function (e) { onScreen = e[e.length - 1].isIntersecting; last = 0; wake(); }).observe(stage);
  if (document.fonts) document.fonts.ready.then(function () { tick = 0; measure(); });

  pauseText(); measure();
  var first = byId[new URLSearchParams(location.search).get('item')];
  if (first) open(first);
})();
