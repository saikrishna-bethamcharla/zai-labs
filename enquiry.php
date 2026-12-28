<?php
/* Zai Labs: saves an enquiry from the contact form or the chat into the CRM.
   Until the CRM is set up it answers 503. */
declare(strict_types=1);
define('ZL_CRM', 1);
require __DIR__ . '/crm/lib/boot.php';
require __DIR__ . '/crm/lib/alert.php';
require __DIR__ . '/crm/lib/work.php';

set_exception_handler(function (Throwable $e) {
    error_log('[zl-enquiry] ' . $e->getMessage());
    reply_json(['ok' => false, 'error' => 'Not saved.'], 500);
});

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Allow: POST'); reply_json(['ok' => false, 'error' => 'Send a POST request.'], 405); }
if (!config()) reply_json(['ok' => false, 'error' => 'Not set up.'], 503);

// Browsers send Origin with every POST, so other websites cannot use this form
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && strcasecmp((string)preg_replace('#^https?://#', '', $origin), $_SERVER['HTTP_HOST'] ?? '') !== 0) {
    reply_json(['ok' => false, 'error' => 'Rejected.'], 403);
}

$raw = file_get_contents('php://input', false, null, 0, 30001);
$in = strlen($raw) > 30000 ? null : json_decode($raw, true);
if (!is_array($in)) reply_json(['ok' => false, 'error' => 'Invalid request.'], 400);
if (!empty($in['website'])) reply_json(['ok' => false, 'error' => 'Rejected.'], 400);   // hidden field only bots fill in

$f = clean_fields($in, array_keys(FIELD_MAX));
if ($f['name'] === '' || $f['service'] === '' || mb_strlen($f['details']) < 10 || !email_ok($f['email'])) {
    reply_json(['ok' => false, 'error' => 'Please check the form and try again.'], 422);
}
if (!allow('enquiry-ip:' . ip(), 10, 10) || !allow('enquiry:' . mb_strtolower($f['email']), 4, 10) || !allow('enquiry-all', 60, 10)) {
    reply_json(['ok' => false, 'error' => 'Too many enquiries. Please try again later.'], 429);
}

$f['channel'] = ($in['channel'] ?? '') === 'chat' ? 'chat' : 'form';
$id = insert_lead($f);

// The visitor gets the answer first, so a slow mail server never keeps them waiting
ignore_user_abort(true);
send_json(['ok' => true]);
if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
elseif (function_exists('litespeed_finish_request')) litespeed_finish_request();
alert_new_lead($id);
auto_reply($id);
