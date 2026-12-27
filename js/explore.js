/* Zai Labs — 3D map of services and work (PREVIEW).
   Plain canvas, no library. Each item is a real button, so it also works with a keyboard. */
(function () {
  'use strict';
  var stage = document.getElementById('explore');
  if (!stage) return;

  // lon and lat place an item on the globe in degrees; r is its distance from the centre.
  var GROUPS = {
    tech: { color: [56, 189, 248], name: 'AI and software' },
    film: { color: [255, 125, 66], name: 'Films and video' },
    brand: { color: [110, 231, 168], name: 'Brand and marketing' },
    work: { color: [214, 222, 234], name: 'Our work' },
    core: { color: [241, 245, 249], name: 'Hyderabad, India' }
  };
  var ITEMS = [
    { id: 'zai-labs', g: 'core', t: 'Zai Labs', r: 0, lon: 0, lat: 0, d: 'One team for technology, films and marketing. Pick a group to see what we make.', url: 'about.html', cta: 'About us', to: ['technology', 'films', 'brand'] },

    { id: 'technology', g: 'tech', hub: 1, t: 'AI and software', r: .6, lon: 0, lat: 4, d: 'Websites, apps, business software and AI tools.', url: 'services.html', cta: 'See all services', to: ['ai-solutions', 'software', 'websites', 'mobile-apps'] },
    { id: 'ai-solutions', g: 'tech', t: 'AI Solutions', r: 1, lon: -36, lat: 26, d: 'AI-powered apps, custom automation, brand characters, and voice and video in many languages.', url: 'ai-solutions.html', cta: 'See AI Solutions', to: ['neo-belva'] },
    { id: 'software', g: 'tech', t: 'Software Development', r: 1, lon: 6, lat: 40, d: 'Custom business software, internal portals, automation and cloud APIs.', url: 'software-development.html', cta: 'See Software Development', to: ['crm-demo'] },
    { id: 'websites', g: 'tech', t: 'Website Development', r: 1, lon: -16, lat: -26, d: 'Corporate websites, online stores and custom web apps.', url: 'website-development.html', cta: 'See Website Development', to: ['vasudha', 'pranic'] },
    { id: 'mobile-apps', g: 'tech', t: 'Mobile Apps', r: 1, lon: 38, lat: -4, d: 'Android, iOS and cross-platform apps in Flutter and React Native.', url: 'mobile-app-development.html', cta: 'See Mobile Apps', to: ['clinic-demo'] },

    { id: 'films', g: 'film', hub: 1, t: 'Films and video', r: .6, lon: 122, lat: 6, d: 'AI films, adverts, company videos and animation.', url: 'projects.html?c=films', cta: 'Watch our films', to: ['ai-films', 'commercials', 'corporate', 'whiteboard', 'motion'] },
    { id: 'ai-films', g: 'film', t: 'AI Films', r: 1, lon: 94, lat: 32, d: 'AI short films, trailers, concept films and documentaries.', url: 'ai-films.html', cta: 'See AI Films', to: ['door-1147'] },
    { id: 'commercials', g: 'film', t: 'AI Commercial Videos', r: 1, lon: 134, lat: 46, d: 'AI adverts, product videos, brand films and social reels.', url: 'ai-commercial-videos.html', cta: 'See AI Commercials', to: ['neo-belva', 'abacus'] },
    { id: 'corporate', g: 'film', t: 'Corporate Videos', r: 1, lon: 166, lat: 14, d: 'Company profiles, product presentations and communication films.', url: 'corporate-videos.html', cta: 'See Corporate Videos', to: ['neo-belva'] },
    { id: 'whiteboard', g: 'film', t: 'Whiteboard Animation', r: 1, lon: 112, lat: -28, d: 'Hand-drawn animation for explainer, educational and company videos.', url: 'whiteboard-animation.html', cta: 'See Whiteboard Animation', to: ['abacus'] },
    { id: 'motion', g: 'film', t: 'Motion Graphics', r: 1, lon: 150, lat: -14, d: 'Title design, moving type, social animations and visual effects.', url: 'motion-graphics.html', cta: 'See Motion Graphics', to: ['abacus', 'door-1147'] },

    { id: 'brand', g: 'brand', hub: 1, t: 'Brand and marketing', r: .6, lon: 244, lat: 0, d: 'How a business looks, and how people find it.', url: 'services.html', cta: 'See all services', to: ['branding', 'marketing'] },
    { id: 'branding', g: 'brand', t: 'Branding', r: 1, lon: 230, lat: 26, d: 'Logo design, brand identity, product packaging and brochures.', url: 'branding.html', cta: 'See Branding', to: ['aura'] },
    { id: 'marketing', g: 'brand', t: 'Digital Marketing', r: 1, lon: 268, lat: 12, d: 'Performance marketing, Google Ads, Meta Ads and YouTube campaigns.', url: 'digital-marketing.html', cta: 'See Digital Marketing', to: [] },

    { id: 'crm-demo', g: 'work', t: 'CRM demo', r: 1, lon: 46, lat: 62, d: 'The CRM we built for our own enquiries. Try it with made-up leads.', url: 'crm-demo.html', cta: 'Try the CRM', to: [] },
    { id: 'clinic-demo', g: 'work', t: 'Clinic booking demo', r: 1, lon: 62, lat: -32, d: 'Book a visit in the patient app and watch it appear on the staff dashboard. Sample data only.', url: 'clinic-booking-demo.html', cta: 'Try the booking app', to: [] },
    { id: 'vasudha', g: 'work', t: 'Vasudha Pharma', r: 1, lon: -48, lat: -46, d: 'A company website in English and Hindi for Vasudha Pharma Chem.', url: 'vasudha-pharma.html', cta: 'Read the case study', to: [] },
    { id: 'pranic', g: 'work', t: 'Pranic Healing', r: 1, lon: 18, lat: -60, d: 'The website of the Pranic Healing AP and Telangana chapter, with courses and session booking.', url: 'project.html?p=pranic-healing', cta: 'See the project', to: [] },
    { id: 'neo-belva', g: 'work', t: 'Neo Belva', r: 1, lon: 194, lat: 48, d: 'Kushi, a photorealistic AI character, and a brand film for a child development centre in Hyderabad.', url: 'neo-belva.html', cta: 'Read the case study', to: [] },
    { id: 'abacus', g: 'work', t: 'Abacus Campus', r: 1, lon: 142, lat: -56, d: 'A promotional film that moves from pencil drawings to a real classroom.', url: 'project.html?p=abacus-campus', cta: 'Watch the film', to: [] },
    { id: 'door-1147', g: 'work', t: 'The Door at 11:47', r: 1, lon: 80, lat: 4, d: 'A suspense-thriller micro-drama made with generative AI.', url: 'project.html?p=door-1147', cta: 'Watch the trailer', to: [] },
    { id: 'aura', g: 'work', t: 'Aura Organics', r: 1, lon: 220, lat: -30, d: 'Logo, brand identity and packaging for a five-product wellness range.', url: 'aura-organics.html', cta: 'Read the case study', to: [] }
  ];

  var root = document.documentElement, RAD = Math.PI / 180;
  var canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
  var layer = stage.querySelector('.ex-items'), panel = stage.querySelector('.ex-panel'), pauseBtn = stage.querySelector('.ex-pause');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var logo = new Image(); logo.src = 'assets/logo.webp';

  var byId = {}, links = [];
  ITEMS.forEach(function (n) {
    byId[n.id] = n; n.near = [];
    var a = n.lon * RAD, b = n.lat * RAD;
    n.x = n.r * Math.cos(b) * Math.sin(a); n.y = -n.r * Math.sin(b); n.z = n.r * Math.cos(b) * Math.cos(a);
    n.size = n.g === 'core' ? 30 : n.hub ? 17 : n.g === 'work' ? 7.5 : 11;
    n.glow = 1; n.shown = false;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'ex-item' + (n.hub || n.g === 'core' ? ' is-hub' : '');
    var label = document.createElement('span'); label.textContent = n.t; btn.appendChild(label); btn.setAttribute('aria-label', n.t);
    btn.addEventListener('click', function () { if (!moved) open(n); });
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hot = n; });
    btn.addEventListener('pointerleave', function () { if (hot === n) hot = null; });
    btn.addEventListener('focus', function () { if (btn.matches(':focus-visible')) { hot = n; if (!picked) face(n); } });
    btn.addEventListener('blur', function () { if (hot === n) hot = null; });
    layer.appendChild(btn); n.btn = btn; n.label = label;
  });
  ITEMS.forEach(function (n, i) {
    n.to.forEach(function (id) {
      var m = byId[id], k = 1.1, bend = n.r === 0 ? 1 : k;
      n.near.push(m); m.near.push(n);
      links.push({ a: n, b: m, mx: (n.x + m.x) / 2 * bend, my: (n.y + m.y) / 2 * bend, mz: (n.z + m.z) / 2 * bend, off: (i * .37 + links.length * .23) % 1, glow: 1 });
    });
  });
  // Far-off specks that turn with the globe.
  var specks = [];
  for (var s = 0; s < 170; s++) {
    var u = Math.random() * 2 - 1, v = Math.random() * 6.283, q = Math.sqrt(1 - u * u), rr = 1.15 + Math.random() * .75;
    specks.push({ x: rr * q * Math.sin(v), y: rr * u, z: rr * q * Math.cos(v), s: .5 + Math.random() * 1.1 });
  }

  var W = 0, H = 0, R = 0, wide = 1, small = false;
  var yaw = .35, pitch = -.12, spin = 0, goalYaw = null, goalPitch = 0, zoom = 1, cx = 0, cy = 0, fresh = true;
  var hot = null, picked = null, opener = null, drag = null, moved = false, started = 0, last = 0, tick = 0, raf = 0, onScreen = true;

  function still() { return calm.matches || root.classList.contains('motion-paused'); }

  function measure() {
    W = stage.clientWidth; H = stage.clientHeight; small = W < 760;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wide = Math.max(small ? .74 : 1, Math.min(1.75, W / H * .82));
    R = Math.min(H * (small ? .33 : .355), W * .33 / wide);
    ITEMS.forEach(function (n) { n.lw = n.label.offsetWidth; n.lh = n.label.offsetHeight; });
    fresh = true; wake();
  }

  function face(n) {
    if (!n.r) { goalYaw = yaw; goalPitch = -.12; return; }
    // Turn the short way round, and stop a little to one side so the centre stays in view.
    var want = -n.lon * RAD + .42, turn = (want - yaw) % 6.2832;
    if (turn > Math.PI) turn -= 6.2832; if (turn < -Math.PI) turn += 6.2832;
    goalYaw = yaw + turn; goalPitch = Math.max(-.75, Math.min(.75, -n.lat * RAD * .7)); spin = 0; wake();
  }

  var out = {};
  function project(x, y, z) {
    var c = Math.cos(yaw), d = Math.sin(yaw), x1 = x * c + z * d, z1 = z * c - x * d;
    var e = Math.cos(pitch), f = Math.sin(pitch), y2 = y * e - z1 * f, z2 = y * f + z1 * e;
    var k = 2.9 / (2.9 - z2);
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
      if (!quiet && !hot && !picked) yaw += dt * .11;
    }
    // Make room for the panel.
    var open = !!picked;
    var tx = W / 2 - (open && !small ? Math.min(200, W * .16) : 0);
    var ty = H * (small ? .47 : .485) - (open && small ? H * .2 : 0);
    var tz = open ? (small ? .72 : 1.12) : 1;
    cx += (tx - cx) * f; cy += (ty - cy) * f; zoom += (tz - zoom) * f; fresh = false;

    ctx.clearRect(0, 0, W, H);
    var i, n, p, a;
    for (i = 0; i < specks.length; i++) {
      p = project(specks[i].x, specks[i].y, specks[i].z);
      a = (.14 + .34 * (p.z + 1.9) / 3.8) * ease(age / 1.5);
      ctx.fillStyle = 'rgba(148,190,230,' + a.toFixed(3) + ')';
      ctx.fillRect(p.x, p.y, specks[i].s * p.k, specks[i].s * p.k);
    }

    var focus = hot || picked;
    for (i = 0; i < ITEMS.length; i++) {
      n = ITEMS[i];
      var grow = ease((age - n.r * .35 - i * .03) / 1.1);
      p = project(n.x * grow, n.y * grow, n.z * grow);
      n.sx = p.x; n.sy = p.y; n.k = p.k; n.depth = p.z; n.grow = grow;
      var lit = !focus || n === focus || n === picked || focus.near.indexOf(n) > -1;
      n.glow += ((lit ? 1 : .2) - n.glow) * (quiet ? 1 : Math.min(1, dt * 9));
      n.lit = lit;
    }

    // Links, with light running along them.
    var linkIn = ease((age - .7) / 1.2);
    for (i = 0; i < links.length; i++) {
      var l = links[i], A = l.a, B = l.b, on = focus && (A === focus || B === focus);
      l.glow += ((on ? 1 : focus ? .12 : .42) - l.glow) * (quiet ? 1 : Math.min(1, dt * 9));
      p = project(l.mx, l.my, l.mz);
      // Bend point for a curve that passes through the middle of the link.
      var qx = 2 * p.x - (A.sx + B.sx) / 2, qy = 2 * p.y - (A.sy + B.sy) / 2;
      var depth = .45 + .55 * Math.max(0, Math.min(1, (p.z + 1) / 2)), col = GROUPS[(A.g === 'core' ? B : A).g].color;
      ctx.strokeStyle = rgba(col, l.glow * depth * linkIn); ctx.lineWidth = on ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(A.sx, A.sy); ctx.quadraticCurveTo(qx, qy, B.sx, B.sy); ctx.stroke();
      if (quiet || linkIn < .9) continue;
      for (var j = 0; j < (on ? 3 : 1); j++) {
        var t = (now / (on ? 1900 : 5200) + l.off + j / 3) % 1; if (focus && B === focus) t = 1 - t;
        var o = 1 - t, dx = o * o * A.sx + 2 * o * t * qx + t * t * B.sx, dy = o * o * A.sy + 2 * o * t * qy + t * t * B.sy;
        ctx.fillStyle = rgba(on ? [255, 255, 255] : col, Math.sin(t * Math.PI) * Math.min(1, l.glow * 1.7) * depth);
        ctx.beginPath(); ctx.arc(dx, dy, on ? 2.3 : 1.5, 0, 6.283); ctx.fill();
      }
    }

    // Items, far ones first.
    var order = ITEMS.slice().sort(function (m, o) { return m.depth - o.depth; });
    for (i = 0; i < order.length; i++) {
      n = order[i];
      var near = Math.max(0, Math.min(1, (n.depth + 1) / 2)), c = GROUPS[n.g].color;
      var rad = Math.max(.1, n.size * n.k * (small ? .8 : 1) * (n === focus ? 1.18 : 1) * Math.min(1, n.grow * 1.2));
      a = n.glow * (.42 + .58 * near) * Math.min(1, n.grow * 2); n.rad = rad;
      var halo = ctx.createRadialGradient(n.sx, n.sy, rad * .6, n.sx, n.sy, rad * 2.7);
      halo.addColorStop(0, rgba(c, a * (n === focus ? .5 : n.hub || n.size === 11 ? .26 : .12))); halo.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad * 2.7, 0, 6.283); ctx.fill();
      if (n.g === 'core') {
        ctx.globalAlpha = Math.max(.3, a) * Math.min(1, n.grow * 2);
        ctx.fillStyle = '#060c16'; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad, 0, 6.283); ctx.fill();
        ctx.strokeStyle = 'rgba(148,190,230,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
        if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, n.sx - rad * .66, n.sy - rad * .66, rad * 1.32, rad * 1.32);
        ctx.globalAlpha = 1;
      } else {
        // A dark base first, so links behind do not show through.
        ctx.fillStyle = 'rgba(2,4,10,' + Math.min(1, n.grow * 2).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad, 0, 6.283); ctx.fill();
        var ball = ctx.createRadialGradient(n.sx - rad * .35, n.sy - rad * .4, rad * .05, n.sx, n.sy, rad);
        ball.addColorStop(0, rgba([Math.min(255, c[0] + 90), Math.min(255, c[1] + 70), Math.min(255, c[2] + 60)], a));
        ball.addColorStop(.55, rgba(c, a)); ball.addColorStop(1, rgba([c[0] * .5 | 0, c[1] * .5 | 0, c[2] * .55 | 0], a));
        ctx.fillStyle = ball; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad, 0, 6.283); ctx.fill();
      }
      if (n === picked) { ctx.strokeStyle = rgba(c, .9); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(n.sx, n.sy, rad + 6, 0, 6.283); ctx.stroke(); }
      n.btn.style.transform = 'translate(' + n.sx.toFixed(1) + 'px,' + n.sy.toFixed(1) + 'px)';
      n.btn.style.zIndex = i + 1;
      n.label.style.top = (22 + rad + 5).toFixed(1) + 'px';
      if (n.shown) n.label.style.opacity = (n.lit ? .66 + .34 * near : .3).toFixed(2);
    }
    if (tick++ % 5 === 0) labels(focus, age);
    if (!quiet || goalYaw !== null && Math.abs(goalYaw - yaw) > .002 || drag || tick < 12) wake();
  }

  // Only show names that have room. The most important and nearest go first.
  function labels(focus, age) {
    var taken = [], list = ITEMS.slice();
    ITEMS.forEach(function (n) {
      n.rank = (n === hot ? 90 : 0) + (n === picked ? 60 : 0) + (focus && n.lit ? 20 : 0) + (n.g === 'core' ? 9 : n.hub ? 5 : 0) + n.depth * 2 + (n.shown ? 1.2 : 0);
    });
    list.sort(function (a, b) { return b.rank - a.rank; });
    list.forEach(function (n) {
      var x = n.sx - n.lw / 2 - 4, y = n.sy + n.rad + 4, r = { l: x, t: y, r: x + n.lw + 8, b: y + n.lh + 2 };
      var ok = age > .9 && r.l > 0 && r.r < W && r.b < H && !taken.some(function (q) { return r.l < q.r && r.r > q.l && r.t < q.b && r.b > q.t; });
      // A nearer dot sitting on the name also hides it.
      if (ok && n !== hot && n !== picked) ok = !ITEMS.some(function (m) { return m !== n && m.sx + m.rad > r.l && m.sx - m.rad < r.r && m.sy + m.rad > r.t && m.sy - m.rad < r.b; });
      if (n === hot && age > .9) ok = true;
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
    var a = el('a', 'btn btn-primary', n.cta); a.href = n.url; panel.appendChild(a);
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
