/* ============================================================
   ZAI LABS — sends an enquiry
   Used by the contact form and the chat assistant. Each enquiry goes
   to the CRM (enquiry.php) and to the Google Sheet at the same time.
   It counts as received when either one confirms it.

   To stop using the Sheet, make ZL_SHEET empty: const ZL_SHEET = '';
   Do that only after the CRM has been running well for two weeks.
   ============================================================ */
const ZL_SHEET = 'https://script.google.com/macros/s/AKfycbxB040Ab2YwkmQ8i9TdUg1O0JnPZn7AkPlYdDJMmRDQNJ3PPVgekTpfv2zgkhcEsN986Q/exec';
const ZL_CRM = new URL('../enquiry.php', document.currentScript.src).href;

window.ZL_SEND = function (lead) {
  'use strict';
  function post(url, type, body) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 30000);
    // keepalive lets the second copy finish if the visitor leaves the page
    return fetch(url, { method: 'POST', headers: { 'Content-Type': type }, body: JSON.stringify(body), signal: stop.signal, keepalive: true })
      .then(res => res.json().then(out => {
        if (!res.ok || !out || out.ok === false) throw new Error((out && out.error) || 'Rejected.');
      }))
      .finally(() => clearTimeout(timer));
  }

  const jobs = [post(ZL_CRM, 'application/json', lead)];
  if (ZL_SHEET) {
    // The Sheet has no columns for these answers, so they go at the top of the details
    const top = [['Budget', lead.budget], ['Needed', lead.timeline], ['Reply by', lead.reply_by], ['Found us through', lead.source]]
      .filter(x => x[1]).map(x => x[0] + ': ' + x[1]);
    if (lead.channel === 'chat') top.push('Sent from the chat assistant');
    // text/plain avoids a CORS preflight, which Apps Script does not answer
    jobs.push(post(ZL_SHEET, 'text/plain;charset=utf-8', {
      name: lead.name, company: lead.company, email: lead.email, phone: lead.phone, service: lead.service,
      details: (top.length ? top.join('\n') + '\n\n' : '') + lead.details, website: '', source_page: lead.source_page
    }));
  }
  return Promise.any(jobs).catch(e => { throw (e.errors && e.errors[0]) || e; });
};
