/* Zai Labs — server-side checks for the enquiry form.

   The website cannot enforce these: a bot can post straight to the
   Apps Script URL. To switch them on:
   1. Open the Google Sheet, then Extensions > Apps Script.
   2. Add a new script file and paste this whole file into it.
   3. In your existing doPost(e), replace the line that parses the request
      (JSON.parse(e.postData.contents)) with:

        var check = zlGuard(e);
        if (!check.ok) return zlReply(check);
        var data = check.data;

      Then keep using data.name, data.email and so on.
   4. Deploy > Manage deployments > Edit > Version: New version > Deploy.
      Editing that deployment keeps the same URL. */

var ZL_LIMITS = { name: 100, company: 120, email: 254, phone: 30, service: 80, details: 4000, source_page: 60 };
var ZL_MAX_PER_EMAIL = 3;    // per 10 minutes
var ZL_MAX_TOTAL = 30;       // per 10 minutes, across all visitors

function zlGuard(e) {
  var raw = e && e.postData && e.postData.contents;
  if (!raw || raw.length > 10000) return { ok: false, error: 'Invalid request.' };

  var input;
  try { input = JSON.parse(raw); } catch (err) { return { ok: false, error: 'Invalid request.' }; }
  if (!input || typeof input !== 'object') return { ok: false, error: 'Invalid request.' };
  if (input.website) return { ok: false, error: 'Rejected.' };   // hidden field only bots fill in

  var data = {};
  Object.keys(ZL_LIMITS).forEach(function (key) {
    data[key] = String(input[key] == null ? '' : input[key]).trim().slice(0, ZL_LIMITS[key]);
  });
  if (!data.name || !data.service || data.details.length < 10 ||
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email)) {
    return { ok: false, error: 'Please check the form and try again.' };
  }

  if (!zlAllow('all', ZL_MAX_TOTAL) || !zlAllow('email:' + data.email.toLowerCase(), ZL_MAX_PER_EMAIL)) {
    return { ok: false, error: 'Too many enquiries. Please try again later.' };
  }

  // A leading apostrophe makes Sheets store the value as text, not a formula.
  Object.keys(data).forEach(function (key) {
    if (/^[=+\-@\t\r]/.test(data[key])) data[key] = "'" + data[key];
  });
  return { ok: true, data: data };
}

function zlAllow(key, max) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return false;
  try {
    var cache = CacheService.getScriptCache();
    var id = 'zl:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key));
    var slot = Math.floor(Date.now() / 600000);
    var count = Number(cache.get(id + slot) || 0);
    if (count >= max) return false;
    cache.put(id + slot, String(count + 1), 600);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function zlReply(result) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: result.ok, error: result.error }))
    .setMimeType(ContentService.MimeType.JSON);
}
