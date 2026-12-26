/* ============================================================
   ZAI LABS — Enquiry form
   Sends the form data in the background, then shows a
   confirmation panel. The visitor's email app is never opened.

   >>> ONE EDIT: paste your Apps Script Web App URL below. <<<
   ============================================================ */

const ZL_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxB040Ab2YwkmQ8i9TdUg1O0JnPZn7AkPlYdDJMmRDQNJ3PPVgekTpfv2zgkhcEsN986Q/exec';

(function () {
  'use strict';

  const form = document.getElementById('contactForm');
  if (!form) return;

  const btn = form.querySelector('.form-btn');
  const note = form.querySelector('.form-note');
  const noteDefault = note ? note.textContent : '';

  injectStyles();

  function setNote(msg, tone) {
    if (!note) return;
    note.innerHTML = msg;
    note.style.color = tone === 'bad' ? '#fca5a5' : '';
  }

  function trackLead(service) {
    if (typeof gtag !== 'function') return;
    // 'generate_lead' is GA4's standard lead event, so it shows up in
    // Reports > Engagement without any extra configuration.
    gtag('event', 'generate_lead', {
      form_name: 'contact_enquiry',
      service_required: service || 'unspecified',
      page_location: location.href
    });
  }

  function showSuccess(name) {
    const first = (name || '').split(' ')[0];
    const panel = document.createElement('div');
    panel.className = 'contact-form glass zl-success';
    panel.setAttribute('role', 'status');
    panel.innerHTML =
      '<span class="zl-tick" aria-hidden="true"></span>' +
      '<h3>Enquiry received' + (first ? ', ' + escapeHtml(first) : '') + '</h3>' +
      '<p>Thank you for reaching out to Zai Labs. Our team will review your requirement and ' +
      'reach out to you shortly — typically within hours or within a business day.</p>' +
      '<p class="zl-sub">A confirmation has been sent to your email. For anything urgent, ' +
      'write to <a href="mailto:zailabsmedia@gmail.com">zailabsmedia@gmail.com</a>.</p>' +
      '<button type="button" class="btn btn-primary zl-again">Send another enquiry</button>';

    form.replaceWith(panel);
    requestAnimationFrame(() => panel.classList.add('in'));

    panel.querySelector('.zl-again').addEventListener('click', () => {
      form.reset();
      btn.disabled = false;
      btn.textContent = 'Send Inquiry';
      setNote(noteDefault, 'ok');
      panel.replaceWith(form);
      form.querySelector('#name').focus();
    });
  }

  // Auto-select service from URL parameter (e.g., ?service=Software%20Development)
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const serviceParam = urlParams.get('service');
    if (serviceParam && form.elements['service']) {
      const select = form.elements['service'];
      for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].text.toLowerCase().indexOf(serviceParam.toLowerCase()) !== -1 ||
            select.options[i].value.toLowerCase().indexOf(serviceParam.toLowerCase()) !== -1) {
          select.selectedIndex = i;
          break;
        }
      }
    }
  } catch (err) {}

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    form.querySelectorAll('.form-group').forEach(g => g.classList.remove('error'));

    const el = (n) => form.elements[n];
    const val = (n) => {
      const e = el(n);
      return e && e.value != null ? String(e.value).trim() : '';
    };

    const data = {
      name: val('name'),
      company: val('company'),
      email: val('email'),
      phone: val('phone'),
      service: val('service'),
      details: val('details'),
      website: val('website'),
      source_page: location.pathname.split('/').pop() || 'index.html'
    };

    if (data.website) { showSuccess(data.name); return; }

    const bad = [];
    if (!data.name) bad.push('name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) bad.push('email');
    if (!data.service) bad.push('service');
    if (data.details.length < 10) bad.push('details');

    if (bad.length) {
      bad.forEach(n => {
        const g = el(n) && el(n).closest('.form-group');
        if (g) g.classList.add('error');
      });
      setNote('Please complete the highlighted fields.', 'bad');
      if (el(bad[0])) el(bad[0]).focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    setNote('', 'ok');

    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(ZL_ENDPOINT)) {
      btn.disabled = false;
      btn.textContent = 'Send Inquiry';
      setNote('Form endpoint not configured. Please email zailabsmedia@gmail.com.', 'bad');
      console.error('[zailabs] ZL_ENDPOINT is not a deployed /exec URL:', ZL_ENDPOINT);
      return;
    }

    const payload = JSON.stringify(data);

    try {
      // Preferred path: readable response, so real errors surface.
      // text/plain avoids a CORS preflight, which Apps Script does not answer.
      const res = await fetch(ZL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload
      });
      const out = await res.json().catch(() => null);
      if (out && out.ok === false) throw new Error(out.error || 'Rejected.');
      trackLead(data.service);
      showSuccess(data.name);
    } catch (err) {
      console.warn('[zailabs] readable POST failed, falling back to opaque send', err);
      try {
        // Fallback: Apps Script sometimes refuses the CORS response even though
        // it processes the request. no-cors still delivers the body; we just
        // cannot read the reply, so treat a clean send as success.
        await fetch(ZL_ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: payload
        });
        trackLead(data.service);
        showSuccess(data.name);
      } catch (err2) {
        console.error('[zailabs] enquiry failed', err2);
        btn.disabled = false;
        btn.textContent = 'Send Inquiry';
        var waMsg = encodeURIComponent('Hi Zai Labs,\nName: ' + data.name + (data.company ? ' (' + data.company + ')' : '') + '\nEmail: ' + data.email + '\nPhone: ' + (data.phone || 'N/A') + '\nService: ' + data.service + '\nDetails: ' + data.details);
        setNote('Could not send directly. Please <a href="https://wa.me/917895367999?text=' + waMsg + '" target="_blank" rel="noopener" style="color:#38bdf8;font-weight:600;text-decoration:underline">click here to send via WhatsApp</a> or email <a href="mailto:zailabsmedia@gmail.com" style="color:#38bdf8;text-decoration:underline">zailabsmedia@gmail.com</a>.', 'bad');
      }
    }
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function injectStyles() {
    if (document.getElementById('zl-form-css')) return;
    const el = document.createElement('style');
    el.id = 'zl-form-css';
    el.textContent = [
      '.zl-success{text-align:center;padding:52px 34px;opacity:0;transform:translateY(10px);',
      '  transition:opacity .5s cubic-bezier(.22,1,.36,1),transform .5s cubic-bezier(.22,1,.36,1)}',
      '.zl-success.in{opacity:1;transform:none}',
      '.zl-tick{display:block;width:62px;height:62px;margin:0 auto 22px;border-radius:50%;position:relative;',
      '  background:linear-gradient(135deg,rgba(255,107,44,.18),rgba(56,189,248,.14));',
      '  border:1px solid rgba(56,189,248,.45)}',
      '.zl-tick::after{content:"";position:absolute;left:21px;top:18px;width:16px;height:26px;',
      '  border-right:2.5px solid #38bdf8;border-bottom:2.5px solid #38bdf8;transform:rotate(45deg);',
      '  transform-origin:center;animation:zl-draw .45s .12s cubic-bezier(.22,1,.36,1) both}',
      '@keyframes zl-draw{from{opacity:0;transform:rotate(45deg) scale(.4)}to{opacity:1;transform:rotate(45deg) scale(1)}}',
      '.zl-success h3{font-family:"Outfit",system-ui,sans-serif;font-size:1.55rem;font-weight:600;',
      '  margin-bottom:12px;letter-spacing:-.01em}',
      '.zl-success p{color:#94a3b8;max-width:46ch;margin:0 auto 12px;line-height:1.7}',
      '.zl-success .zl-sub{font-size:.9rem;color:#64748b}',
      '.zl-success .zl-again{margin-top:20px}',
      '@media (prefers-reduced-motion:reduce){.zl-success,.zl-tick::after{transition:none;animation:none}}'
    ].join('\n');
    document.head.appendChild(el);
  }
})();
