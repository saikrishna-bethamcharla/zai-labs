/* ============================================================
   ZAI LABS — sends an enquiry
   Used by the contact form and the chat assistant. Each enquiry
   goes to our own CRM (enquiry.php).
   ============================================================ */
const ZL_CRM = new URL('../enquiry.php', document.currentScript.src).href;

window.ZL_SEND = function (lead) {
  'use strict';
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 30000);
  // keepalive lets it finish if the visitor leaves the page
  return fetch(ZL_CRM, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), signal: stop.signal, keepalive: true })
    .then(res => res.json().then(out => {
      if (!res.ok || !out || out.ok === false) throw new Error((out && out.error) || 'Rejected.');
    }))
    .finally(() => clearTimeout(timer));
};
