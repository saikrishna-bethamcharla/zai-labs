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

    const behind = document.querySelectorAll('main, footer, .wa-float, .scroll-top');
    const setMenu = (open) => {
      mobile.classList.toggle('open', open);
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      mobile.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
      // Keep keyboard focus inside the open menu
      behind.forEach(el => { el.inert = open; });
    };

    toggle.addEventListener('click', () => setMenu(!mobile.classList.contains('open')));
    mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobile.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    // The menu button disappears at 920px, so never leave the menu open there
    window.matchMedia('(min-width: 920px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  // Pause / play every looping animation on the site
  const root = document.documentElement;
  const motionBtns = document.querySelectorAll('[data-motion-toggle]');
  const labelMotion = () => {
    const paused = root.classList.contains('motion-paused');
    motionBtns.forEach(b => { b.textContent = paused ? 'Play animations' : 'Pause animations'; });
  };
  motionBtns.forEach(b => b.addEventListener('click', () => {
    const paused = root.classList.toggle('motion-paused');
    try { localStorage.setItem('zl-motion', paused ? 'paused' : 'playing'); } catch (e) {}
    labelMotion();
    document.dispatchEvent(new Event('zl-motion'));
  }));
  labelMotion();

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
      btns.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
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

      raf = root.classList.contains('motion-paused') ? null : requestAnimationFrame(frame);
    }

    function start() {
      size();
      spawn();
      frame();
    }

    document.addEventListener('zl-motion', () => { if (!raf && particles) frame(); });
    window.addEventListener('resize', () => { size(); spawn(); if (!raf) frame(); });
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
