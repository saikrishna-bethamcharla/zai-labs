/* ============================================================
   ZAI LABS — Projects, driven from the Google Sheet
   Renders the Projects tab into the existing .projects-grid and
   plays films in an overlay player.

   Host-agnostic. Paste any of these into the sheet's Video cell:
     YouTube      https://youtu.be/AbC123dEf45
     Bunny Stream https://iframe.mediadelivery.net/embed/1234/uuid
     Vimeo        https://vimeo.com/123456789
     Direct file  https://cdn.example.com/reel.mp4   (or .m3u8)
   Switching host later is a cell edit, not a code change.

   >>> ONE EDIT: paste your Apps Script Web App URL below. <<<
   Same URL as js/contact-form.js.
   ============================================================ */

const ZL_CONTENT_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

(function () {
  'use strict';

  const grid = document.querySelector('.projects-grid');
  if (!grid) return;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- work out what kind of video link this is ---------- */
  function parseVideo(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;

    const yt = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (yt) return { kind: 'iframe', src: 'https://www.youtube.com/embed/' + yt[1] + '?autoplay=1&rel=0', poster: 'https://i.ytimg.com/vi/' + yt[1] + '/maxresdefault.jpg' };
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return { kind: 'iframe', src: 'https://www.youtube.com/embed/' + s + '?autoplay=1&rel=0', poster: 'https://i.ytimg.com/vi/' + s + '/maxresdefault.jpg' };

    // Bunny Stream — either the embed URL or the play URL
    const bunny = s.match(/mediadelivery\.net\/(?:embed|play)\/(\d+)\/([a-f0-9-]+)/i);
    if (bunny) return { kind: 'iframe', src: 'https://iframe.mediadelivery.net/embed/' + bunny[1] + '/' + bunny[2] + '?autoplay=true&preload=true', poster: '' };

    const vimeo = s.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) return { kind: 'iframe', src: 'https://player.vimeo.com/video/' + vimeo[1] + '?autoplay=1&title=0&byline=0&portrait=0', poster: '' };

    if (/\.(mp4|webm|mov|m3u8)(\?|$)/i.test(s) && /^https?:\/\//i.test(s)) return { kind: 'file', src: s, poster: '' };

    if (/^https:\/\//i.test(s)) {
      return { kind: 'iframe', src: s, poster: '' };   // any other secure embed URL
    }

    return null;
  }

  /* ---------- card markup, matching your existing classes ---------- */
  function card(p, i) {
    const v = parseVideo(p.video);
    const thumb = (p.thumb || (v && v.poster) || '').trim();
    const accent = ['orange', 'sky', 'cyan'][i % 3];
    const label = String(p.category || '').split(/\s+/).filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' · ');

    const visual = thumb
      ? `<div class="project-visual zl-has-thumb" data-accent="${accent}" style="background-image:url('${esc(thumb)}')">
           <span class="project-label">${esc(label)}</span>${v ? '<span class="zl-play" aria-hidden="true"></span>' : ''}
         </div>`
      : `<div class="project-visual" data-accent="${accent}">
           <span class="project-label">${esc(label)}</span>${v ? '<span class="zl-play" aria-hidden="true"></span>' : ''}
         </div>`;

    return `<article class="project-card glass reveal visible" data-category="${esc(p.category)}"${
      v ? ` data-kind="${v.kind}" data-src="${esc(v.src)}" data-title="${esc(p.title)}" role="button" tabindex="0"` : ''}>
      ${visual}
      <div class="project-body">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
      </div>
    </article>`;
  }

  /* ---------- overlay player ---------- */
  let lastFocus = null;

  function openPlayer(kind, src, title) {
    lastFocus = document.activeElement;

    const media = kind === 'file'
      ? `<video src="${esc(src)}" controls autoplay playsinline preload="metadata"></video>`
      : `<iframe src="${esc(src)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="${esc(title)}"></iframe>`;

    const m = document.createElement('div');
    m.className = 'zl-modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', title || 'Video');
    m.innerHTML = `<div class="zl-modal-inner">
        <button class="zl-close" aria-label="Close video">&times;</button>
        <div class="zl-frame">${media}</div>
      </div>`;

    document.body.appendChild(m);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => m.classList.add('on'));

    function close() {
      m.classList.remove('on');
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      setTimeout(() => { m.remove(); if (lastFocus) lastFocus.focus(); }, 260);
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { e.preventDefault(); m.querySelector('.zl-close').focus(); }
    }

    m.addEventListener('click', (e) => {
      if (!e.target.closest('.zl-frame')) close();
    });
    document.addEventListener('keydown', onKey);
    m.querySelector('.zl-close').focus();
  }

  /* ---------- category filters, rebound to the new cards ---------- */
  function wireFilters() {
    const btns = document.querySelectorAll('.filter-btn');
    if (!btns.length) return;
    const cards = grid.querySelectorAll('.project-card');
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const f = b.dataset.filter;
      cards.forEach(c => c.classList.toggle('hidden',
        !(f === 'all' || (c.dataset.category || '').split(/\s+/).includes(f))));
    }));
  }

  function wireCards() {
    grid.addEventListener('click', (e) => {
      const c = e.target.closest('.project-card[data-src]');
      if (c) openPlayer(c.dataset.kind, c.dataset.src, c.dataset.title);
    });
    grid.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const c = e.target.closest('.project-card[data-src]');
      if (c) { e.preventDefault(); openPlayer(c.dataset.kind, c.dataset.src, c.dataset.title); }
    });
  }

  /* ---------- load ---------- */
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(ZL_CONTENT_URL)) {
    console.warn('[zailabs] projects: ZL_CONTENT_URL not set — keeping the built-in cards.');
    return;
  }

  grid.setAttribute('aria-busy', 'true');

  fetch(ZL_CONTENT_URL + '?sheet=Projects')
    .then(r => r.json())
    .then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;   // sheet empty → keep existing cards
      grid.innerHTML = rows.map(card).join('');
      wireFilters();
      wireCards();
    })
    .catch(err => console.error('[zailabs] projects load failed', err))
    .finally(() => grid.removeAttribute('aria-busy'));
})();
