/* ZAI LABS v2 — High-Tech Interactions */

(function () {
  'use strict';

  // Always open page at the top (header) on refresh
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
  window.addEventListener('beforeunload', () => {
    window.scrollTo(0, 0);
  });

  // Loader — only lock the page when a loader is actually on it,
  // and never leave it locked if an asset is slow.
  const loader = document.getElementById('loader');
  if (loader) {
    document.body.style.overflow = 'hidden';
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      loader.classList.add('done');
      document.body.style.overflow = '';
    };
    window.addEventListener('load', () => setTimeout(release, 350));
    setTimeout(release, 2500);   // safety net
  }

  // Header
  const header = document.getElementById('header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile nav
  // Move nav-mobile outside header so backdrop-filter on .header.scrolled
  // doesn't create a containing block that clips the fixed overlay.
  const toggle = document.getElementById('navToggle');
  const mobile = document.getElementById('navMobile');
  if (toggle && mobile) {
    document.body.appendChild(mobile);

    toggle.addEventListener('click', () => {
      const open = mobile.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
      mobile.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobile.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobile.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobile.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  // Creative Cascading Scroll Reveals with Intelligent Grid Stagger
  const revealGrids = document.querySelectorAll(
    '.channels-grid, .services-grid, .projects-grid, .showcase-wall, .about-stats, .process-grid, .values-grid, .features-grid, .pd-feat-grid, .team-grid'
  );
  revealGrids.forEach(grid => {
    const items = grid.querySelectorAll('.reveal');
    items.forEach((item, idx) => {
      // Wave cascade stagger (0ms, 90ms, 180ms, 270ms)
      item.style.transitionDelay = `${(idx % 4) * 90}ms`;
    });
  });

  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  reveals.forEach(el => io.observe(el));

  // Project filter
  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      cards.forEach(c => {
        const cats = (c.dataset.category || '').split(/\s+/);
        c.classList.toggle('hidden', !(f === 'all' || cats.indexOf(f) > -1));
      });
    });
  });

  // Contact form: handled by js/contact-form.js (Google Sheets endpoint)

  // Hero canvas — denser high-tech spiderweb particle network
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w, h, particles, raf;
    const COUNT = window.innerWidth < 768 ? 35 : 85;
    const LINK = window.innerWidth < 768 ? 100 : 130;
    const mouse = { x: 0, y: 0, on: false };

    function size() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function spawn() {
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.6 + 0.5,
        hue: Math.random() > 0.45 ? 18 : 199
      }));
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);

      // ambient glow
      const g = ctx.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.38, w * 0.48);
      g.addColorStop(0, 'rgba(255,107,44,0.035)');
      g.addColorStop(0.45, 'rgba(56,189,248,0.02)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        if (mouse.on) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < 150) {
            const f = (150 - d) / 150;
            p.vx += (dx / d) * f * 0.3;
            p.vy += (dy / d) * f * 0.3;
          }
        }
        p.vx *= 0.996;
        p.vy *= 0.996;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 92%, 64%, 0.72)`;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            const alpha = 1 - d / LINK;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255,140,70,${alpha * 0.16})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(frame);
    }

    function start() {
      size();
      spawn();
      frame();
    }

    window.addEventListener('resize', () => { size(); spawn(); });
    canvas.addEventListener('mousemove', e => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.on = true;
    });
    canvas.addEventListener('mouseleave', () => { mouse.on = false; });
    canvas.addEventListener('touchmove', e => {
      if (e.touches[0]) {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - r.left;
        mouse.y = e.touches[0].clientY - r.top;
        mouse.on = true;
      }
    }, { passive: true });
    canvas.addEventListener('touchend', () => { mouse.on = false; });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      size();
      const g = ctx.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.38, w * 0.48);
      g.addColorStop(0, 'rgba(255,107,44,0.05)');
      g.addColorStop(0.5, 'rgba(56,189,248,0.025)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else {
      start();
    }
  }
})();


/* Scroll-to-top button — ensures button exists, appears after 260px scroll */
(function () {
  var THRESHOLD = 260;
  var btn = document.querySelector('.scroll-top');
  if (!btn) {
    btn = document.createElement('button');
    btn.className = 'scroll-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.setAttribute('title', 'Scroll to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>';
    document.body.appendChild(btn);
  }

  var shown = false;
  function check() {
    var visible = window.scrollY > THRESHOLD;
    if (visible !== shown) {
      shown = visible;
      btn.classList.toggle('visible', visible);
      btn.setAttribute('tabindex', visible ? '0' : '-1');
    }
  }
  window.addEventListener('scroll', check, { passive: true });
  check();

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* Video lightbox lives in js/work.js — it handles YouTube, Vimeo,
   .mp4 and Bunny links, captions and vertical films. Do not add a
   second [data-yt] handler here; they would both fire. */

/* ============================================================
   CHANNELS & CREATOR NETWORK INTERACTION
   ============================================================ */
(function initChannelCards() {
  document.querySelectorAll('.channel-card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      var href = card.getAttribute('href');
      if (!href || href === '#' || href.trim() === '') {
        e.preventDefault();
        var actionText = card.querySelector('.channel-card-action span');
        if (actionText) {
          var original = actionText.textContent;
          actionText.textContent = 'Link Coming Soon';
          setTimeout(function () {
            actionText.textContent = original;
          }, 2200);
        }
      }
    });
  });
})();

/* ============================================================
   AMBIENT SCROLL DEPTH & PARALLAX
   ============================================================ */
(function initScrollParallax() {
  const heroOrbs = document.querySelector('.hero-orbs');
  const channelsGlow = document.querySelector('.channels-ambient-glow');
  if (!heroOrbs && !channelsGlow) return;

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (heroOrbs && y < window.innerHeight * 1.6) {
      heroOrbs.style.transform = `translate3d(0, ${(y * 0.24).toFixed(1)}px, 0)`;
    }
    if (channelsGlow && channelsGlow.parentElement) {
      const rect = channelsGlow.parentElement.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (window.innerHeight - rect.top) * 0.08;
        channelsGlow.style.transform = `translate(-50%, ${offset.toFixed(1)}px)`;
      }
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
})();

/* ============================================================
   TEMPORARY CHRISTMAS / WINTER SNOW & FESTIVE SCENE
   Set ENABLE_CHRISTMAS_THEME = false to disable after holidays.
   ============================================================ */
(function initChristmasTheme() {
  var ENABLE_CHRISTMAS_THEME = true;
  if (!ENABLE_CHRISTMAS_THEME) return;

  document.body.classList.add('christmas-snow');

  // 1. Bottom Snowdrifts, Snow-Dusted Christmas Trees & Gift Accents
  var decor = document.createElement('div');
  decor.id = 'christmasDecor';
  decor.className = 'christmas-decor';
  decor.setAttribute('aria-hidden', 'true');
  decor.innerHTML =
    // Full-width subtle snow pile along the bottom edge
    '<svg class="christmas-ground-svg" viewBox="0 0 1440 44" preserveAspectRatio="none">' +
      '<defs>' +
        '<linearGradient id="snowGradBack" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="rgba(186,230,253,0.38)"/>' +
          '<stop offset="100%" stop-color="rgba(148,163,184,0.12)"/>' +
        '</linearGradient>' +
        '<linearGradient id="snowGradFront" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="rgba(241,247,255,0.92)"/>' +
          '<stop offset="100%" stop-color="rgba(203,225,248,0.78)"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<path d="M0,24 C180,10 340,32 540,22 C740,12 920,30 1120,20 C1280,12 1380,22 1440,18 L1440,44 L0,44 Z" fill="url(#snowGradBack)"/>' +
      '<path d="M0,30 C210,18 400,38 640,29 C860,21 1060,37 1260,27 C1350,23 1405,28 1440,26 L1440,44 L0,44 Z" fill="url(#snowGradFront)"/>' +
    '</svg>' +

    // Bottom-Left Corner: Snowbank + 2 Christmas Trees + Gift Box + Merry Christmas Signboard
    '<svg class="christmas-corner-left" viewBox="0 0 350 148" fill="none">' +
      '<defs>' +
        '<linearGradient id="pineDark" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#145343"/>' +
          '<stop offset="100%" stop-color="#07221c"/>' +
        '</linearGradient>' +
        '<linearGradient id="pineMid" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#1a6b56"/>' +
          '<stop offset="100%" stop-color="#0a2e25"/>' +
        '</linearGradient>' +
        '<linearGradient id="woodSign" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#5a341d"/>' +
          '<stop offset="100%" stop-color="#361d0e"/>' +
        '</linearGradient>' +
      '</defs>' +
      // Background small tree
      '<rect x="114" y="114" width="6" height="16" rx="1" fill="#4a2e1b"/>' +
      '<polygon points="117,52 94,86 140,86" fill="url(#pineDark)"/>' +
      '<polygon points="117,70 88,104 146,104" fill="url(#pineDark)"/>' +
      '<polygon points="117,86 82,122 152,122" fill="url(#pineDark)"/>' +
      // Snow caps on small tree
      '<path d="M117,52 L106,68 C111,71 114,67 117,69 C120,67 123,71 128,68 Z" fill="#e8f3ff"/>' +
      '<path d="M101,85 L88,104 C95,105 99,101 105,103 L112,86 Z" fill="#e8f3ff" opacity="0.85"/>' +
      // Main hero tree
      '<rect x="58" y="112" width="8" height="22" rx="1.5" fill="#5c3821"/>' +
      '<polygon points="62,24 34,64 90,64" fill="url(#pineMid)"/>' +
      '<polygon points="62,44 26,90 98,90" fill="url(#pineMid)"/>' +
      '<polygon points="62,68 18,120 106,120" fill="url(#pineMid)"/>' +
      // Snow dusting on main tree
      '<path d="M62,24 L49,43 C54,46 58,41 62,44 C66,41 70,46 75,43 Z" fill="#f1f7ff"/>' +
      '<path d="M44,62 L26,90 C34,91 40,86 47,89 L53,64 Z" fill="#e8f3ff" opacity="0.9"/>' +
      '<path d="M80,62 L98,90 C90,91 84,86 77,89 L71,64 Z" fill="#dbeafe" opacity="0.82"/>' +
      // Glowing star on top
      '<polygon class="xmas-star-glow" points="62,10 64.8,17.2 72.5,17.5 66.4,22.2 68.5,29.5 62,25.3 55.5,29.5 57.6,22.2 51.5,17.5 59.2,17.2" fill="#fbbf24"/>' +
      // Twinkling lights & ornaments
      '<circle class="xmas-twinkle-1" cx="55" cy="52" r="2.6" fill="#ff6b2c"/>' +
      '<circle class="xmas-twinkle-2" cx="72" cy="56" r="2.4" fill="#38bdf8"/>' +
      '<circle class="xmas-twinkle-3" cx="46" cy="78" r="2.8" fill="#fbbf24"/>' +
      '<circle class="xmas-twinkle-1" cx="65" cy="82" r="2.5" fill="#f43f5e"/>' +
      '<circle class="xmas-twinkle-2" cx="81" cy="80" r="2.4" fill="#38bdf8"/>' +
      '<circle class="xmas-twinkle-3" cx="38" cy="105" r="2.8" fill="#fbbf24"/>' +
      '<circle class="xmas-twinkle-1" cx="58" cy="108" r="2.6" fill="#38bdf8"/>' +
      '<circle class="xmas-twinkle-2" cx="78" cy="104" r="2.8" fill="#ff6b2c"/>' +
      '<circle class="xmas-twinkle-3" cx="117" cy="74" r="2.2" fill="#fbbf24"/>' +
      '<circle class="xmas-twinkle-1" cx="108" cy="96" r="2.2" fill="#f43f5e"/>' +
      '<circle class="xmas-twinkle-2" cx="127" cy="98" r="2.2" fill="#38bdf8"/>' +
      // Wrapped gift box nestled in snow
      '<rect x="86" y="114" width="18" height="15" rx="2" fill="#e11d48"/>' +
      '<rect x="93" y="114" width="4" height="15" fill="#fbbf24"/>' +
      '<rect x="86" y="119" width="18" height="3.5" fill="#fbbf24"/>' +
      '<path d="M95,114 C91,109 88,113 95,114 C102,113 99,109 95,114 Z" fill="#fbbf24"/>' +
      // Wooden "Merry Christmas" Signboard planted in the snow
      '<g class="xmas-sign-board">' +
        '<rect x="212" y="106" width="6" height="28" rx="1.5" fill="#3b2010"/>' +
        '<rect x="158" y="75" width="114" height="34" rx="6" fill="url(#woodSign)" stroke="#8b5a3c" stroke-width="1.3"/>' +
        '<rect x="161" y="78" width="108" height="28" rx="4" fill="none" stroke="rgba(251,191,36,0.28)" stroke-width="0.9"/>' +
        // Snow cap sitting on top of the signboard
        '<path d="M161,76 C174,71 190,78 208,73 C224,69 242,77 256,73 C263,71 268,74 270,76 C269,79 264,79 258,78 C244,81 228,76 212,79 C194,82 178,77 161,79 Z" fill="#f1f7ff"/>' +
        // Holly berry accent on signboard corner
        '<circle cx="168" cy="84" r="2.1" fill="#ef4444"/>' +
        '<circle cx="172" cy="86" r="1.8" fill="#ef4444"/>' +
        '<path d="M163,86 Q166,81 170,84 Q166,89 163,86 Z" fill="#16a34a"/>' +
        // "Merry Christmas" animated text
        '<text class="xmas-sign-text" x="216" y="96" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-size="11.5" font-weight="700" letter-spacing="0.03em">Merry Christmas</text>' +
      '</g>' +
      // Left corner snowbank mound covering tree & sign bases
      '<path d="M0,114 C40,108 82,122 135,124 C195,126 260,130 345,140 L350,148 L0,148 Z" fill="#e8f2ff"/>' +
      '<path d="M0,124 C50,120 110,132 185,134 C245,135 295,139 350,144 L350,148 L0,148 Z" fill="#f8fbff"/>' +
    '</svg>' +

    // Bottom-Right Corner: Snowbank + Snow-Dusted Pine Tree
    '<svg class="christmas-corner-right" viewBox="0 0 200 120" fill="none">' +
      '<rect x="136" y="88" width="7" height="18" rx="1.2" fill="#5c3821"/>' +
      '<polygon points="140,22 118,54 162,54" fill="#134e3f"/>' +
      '<polygon points="140,38 112,76 168,76" fill="#134e3f"/>' +
      '<polygon points="140,56 104,98 176,98" fill="#134e3f"/>' +
      '<path d="M140,22 L129,38 C134,40 137,37 140,39 C143,37 146,40 151,38 Z" fill="#f1f7ff"/>' +
      '<path d="M126,52 L112,76 C118,77 124,73 130,75 L135,54 Z" fill="#e2efff" opacity="0.88"/>' +
      '<polygon class="xmas-star-glow" points="140,10 142.2,15.8 148.5,16 143.6,19.8 145.2,25.8 140,22.4 134.8,25.8 136.4,19.8 131.5,16 137.8,15.8" fill="#fbbf24"/>' +
      '<circle class="xmas-twinkle-2" cx="134" cy="46" r="2.2" fill="#38bdf8"/>' +
      '<circle class="xmas-twinkle-1" cx="147" cy="50" r="2.2" fill="#ff6b2c"/>' +
      '<circle class="xmas-twinkle-3" cx="127" cy="68" r="2.4" fill="#fbbf24"/>' +
      '<circle class="xmas-twinkle-2" cx="151" cy="70" r="2.4" fill="#f43f5e"/>' +
      '<circle class="xmas-twinkle-1" cx="122" cy="88" r="2.4" fill="#38bdf8"/>' +
      '<circle class="xmas-twinkle-3" cx="146" cy="88" r="2.4" fill="#fbbf24"/>' +
      // Right corner snowbank mound
      '<path d="M0,110 C45,104 95,100 140,94 C168,90 186,86 200,88 L200,120 L0,120 Z" fill="#e8f2ff"/>' +
      '<path d="M0,114 C60,110 120,105 200,98 L200,120 L0,120 Z" fill="#f8fbff"/>' +
    '</svg>';

  document.body.appendChild(decor);

  // 2. Falling Snow Particle Canvas
  var canvas = document.createElement('canvas');
  canvas.id = 'snowCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var w = 0, h = 0, flakes = [], raf = null;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function spawnFlakes() {
    var count = w < 768 ? 42 : 85;
    flakes = [];
    for (var i = 0; i < count; i++) {
      var depth = Math.random(); // 0 = far/small, 1 = close/bright
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + depth * 1.9,
        vy: 0.35 + depth * 0.75,
        vx: (Math.random() - 0.5) * 0.25,
        swayAmp: 0.2 + Math.random() * 0.45,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + depth * 0.55
      });
    }
  }

  function draw() {
    if (reduced || document.hidden) {
      raf = null;
      return;
    }

    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += f.swayFreq;
      f.x += f.vx + Math.sin(f.phase) * f.swayAmp;
      f.y += f.vy;

      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(235, 244, 255, ' + f.alpha.toFixed(2) + ')';
      ctx.fill();
    }

    raf = requestAnimationFrame(draw);
  }

  function startSnow() {
    if (reduced) return;
    if (!raf) raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', function () {
    resize();
    spawnFlakes();
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) startSnow();
  });

  // 3. Falling snow clumps shedding from the top snow pile on every card
  function attachCardSnowShed() {
    if (reduced) return;
    var cards = document.querySelectorAll(
      '.cta-panel, .contact-form, .service-card, .project-card, .channel-card, .why-card, .founder-card, .pd-feat-card, .ai-compare-wrapper'
    );
    cards.forEach(function (card, idx) {
      if (card.querySelector('.xmas-card-shed')) return;
      var shed = document.createElement('span');
      shed.className = 'xmas-card-shed';
      shed.setAttribute('aria-hidden', 'true');

      // 3 flakes per card dripping from the overhanging snow mounds
      var spots = [16, 48, 78];
      spots.forEach(function (pct, sIdx) {
        var flake = document.createElement('span');
        flake.className = 'xmas-shed-flake';
        var size = (3 + ((idx + sIdx) % 3) * 1.1).toFixed(1);
        var dur = (3.6 + ((idx + sIdx * 2) % 4) * 0.7).toFixed(1);
        var delay = (((idx * 0.7 + sIdx * 1.4) % 4.5)).toFixed(2);
        flake.style.left = (pct + ((idx + sIdx) % 7) - 3) + '%';
        flake.style.width = size + 'px';
        flake.style.height = size + 'px';
        flake.style.setProperty('--shed-dur', dur + 's');
        flake.style.setProperty('--shed-delay', delay + 's');
        shed.appendChild(flake);
      });

      card.appendChild(shed);
    });
  }

  resize();
  spawnFlakes();
  startSnow();
  attachCardSnowShed();
  setTimeout(attachCardSnowShed, 350);
  setTimeout(attachCardSnowShed, 1000);
})();



