<?php
/* Zai Labs CRM: emails about new enquiries.
   Who gets them is chosen in the CRM under Settings. Until that is saved, the list comes from
   zl-crm-alerts.php, next to the settings file and outside the website folder, because this code is public. */
declare(strict_types=1);
if (!defined('ZL_CRM')) { http_response_code(404); exit; }

const SITE = 'zailabs.co.in';
const ALERT_MAX = 5;

/** Stricter than email_ok(), because these values go into mail headers. */
function mail_ok(string $e): bool { return strlen($e) <= 190 && filter_var($e, FILTER_VALIDATE_EMAIL) !== false && preg_match('/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+$/D', $e) === 1; }

function alerts(): array {
    $s = setting('alerts');
    if (!is_array($s)) {
        $file = dirname(config_file()) . '/zl-crm-alerts.php';
        $to = is_file($file) ? require $file : preg_split('/[\s,;]+/', (string)(config()['notify_to'] ?? ''));
        $s = ['on' => true, 'to' => is_array($to) ? $to : []];
    }
    $to = array_values(array_filter((array)($s['to'] ?? []), fn($e) => is_string($e) && mail_ok($e)));
    return ['on' => !empty($s['on']), 'to' => array_slice($to, 0, ALERT_MAX), 'last' => setting('alert_last')];
}

/** Digits for a call or WhatsApp link. A 10-digit number is treated as Indian. */
function phone_digits(string $p): string {
    $d = preg_replace('/\D/', '', $p);
    if (str_starts_with(trim($p), '+')) return $d;
    $d = ltrim($d, '0');
    return strlen($d) === 10 ? '91' . $d : $d;
}

/** The look shared by every email. $inner is HTML that is already escaped. */
function mail_page(string $intro, string $title, array $acts, string $inner): string {
    $e = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"></head>'
        . '<body style="margin:0;padding:24px 12px;background:#f3f6f9;font-family:Arial,Helvetica,sans-serif;color:#14212e;font-size:16px;line-height:1.5">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px"><tr><td style="padding:28px 24px">'
        . ($intro !== '' ? '<p style="margin:0 0 4px;color:#526272">' . $e($intro) . '</p>' : '') . '<h1 style="margin:0 0 18px;font-size:22px;line-height:1.3">' . $e($title) . '</h1>' . ($acts ? '<p style="margin:0 0 14px">' : '');
    foreach ($acts as $k => $v) {
        $html .= '<a href="' . $e($v) . '" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border:1px solid #0b63a5;border-radius:8px;text-decoration:none;font-weight:bold;'
            . ($k === array_key_first($acts) ? 'background:#0b63a5;color:#ffffff' : 'background:#ffffff;color:#0b63a5') . '">' . $e($k) . '</a>';
    }
    return $html . ($acts ? '</p>' : '') . $inner . '</td></tr></table></body></html>';
}

/** Sends to each person separately, so one bad address does not stop the others. Returns the addresses that were refused. */
function send_mail(array $to, string $subject, string $text, string $html, string $reply = '', string $name = 'Zai Labs CRM', string $auto = 'auto-generated'): array {
    $from = (string)(config()['notify_from'] ?? '');
    if (!mail_ok($from)) $from = 'no-reply@' . SITE;
    $b = 'zl' . bin2hex(random_bytes(12));
    $head = ['From' => $name . ' <' . $from . '>', 'MIME-Version' => '1.0', 'Content-Type' => "multipart/alternative; boundary=\"$b\"", 'Auto-Submitted' => $auto];
    if (mail_ok($reply)) $head['Reply-To'] = $reply;
    $part = fn(string $type, string $s): string => "--$b\r\nContent-Type: $type; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($s));
    $body = $part('text/plain', $text) . $part('text/html', $html) . "--$b--\r\n";
    $subject = mb_encode_mimeheader(clean_text($subject, 150), 'UTF-8', 'B', "\r\n");
    $failed = [];
    foreach ($to as $addr) {
        try { $ok = @mail($addr, $subject, $body, $head, '-f' . $from); }
        catch (Throwable $x) { $ok = false; error_log('[zl-mail] ' . $x->getMessage()); }
        if (!$ok) $failed[] = $addr;
    }
    if ($failed) error_log('[zl-mail] the mail server refused ' . count($failed) . ' of ' . count($to) . ' emails');
    return $failed;
}

/** Subject, plain text and HTML for one lead. */
function alert_message(array $l, bool $test = false): array {
    $e = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $link = is_local() ? 'http://' . preg_replace('/[^a-z0-9.:-]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost') : 'https://' . SITE;
    $link .= '/crm/' . ($test ? '' : '#lead-' . (int)$l['id']);
    $channel = ['form' => 'Contact form', 'chat' => 'Chat assistant'][$l['channel']] ?? $l['channel'];
    $facts = array_filter([
        'Name' => $l['name'], 'Company' => $l['company'], 'Phone' => $l['phone'], 'Email' => $l['email'], 'Reply by' => $l['reply_by'],
        'Service' => $l['service'], 'Budget' => $l['budget'], 'Needed' => $l['timeline'], 'Found us through' => $l['source'],
        'Sent from' => $channel . ($l['source_page'] !== '' ? ', ' . $l['source_page'] : ''),
        'Received' => date('j M Y, g:i a', strtotime($l['created_at'])),
    ], fn($v) => $v !== '');
    $hi = 'Hi ' . strtok($l['name'], ' ') . ', this is Zai Labs. Thank you for your enquiry about ' . $l['service'] . '.';
    $d = phone_digits($l['phone']);
    $acts = [];
    if (strlen($d) >= 8) $acts += ['WhatsApp' => "https://wa.me/$d?text=" . rawurlencode($hi), 'Call' => "tel:+$d"];
    if (mail_ok($l['email'])) $acts['Email'] = 'mailto:' . $l['email'] . '?subject=' . rawurlencode('Your enquiry to Zai Labs');
    $acts['Open in the CRM'] = $link;

    $intro = $test ? 'This is a test. A real alert looks like this.' : 'A new enquiry has come in.';
    $text = "$intro\n\n";
    foreach ($facts as $k => $v) $text .= "$k: $v\n";
    $text .= "\nProject details:\n{$l['details']}\n\n";
    foreach ($acts as $k => $v) $text .= "$k: $v\n";

    $inner = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">';
    foreach ($facts as $k => $v) {
        $inner .= '<tr><td style="padding:8px 12px 8px 0;border-top:1px solid #d8e0e8;color:#526272;width:130px;vertical-align:top">' . $e($k)
            . '</td><td style="padding:8px 0;border-top:1px solid #d8e0e8;word-break:break-word">' . $e($v) . '</td></tr>';
    }
    $inner .= '</table><h2 style="margin:22px 0 6px;font-size:17px">Project details</h2><p style="margin:0;word-break:break-word">' . nl2br($e($l['details'])) . '</p>';
    $html = mail_page($intro, $l['name'] . ($l['company'] !== '' ? ', ' . $l['company'] : ''), $acts, $inner);

    return [($test ? 'Test alert: ' : 'New enquiry: ') . $l['name'] . ', ' . $l['service'], $text, $html];
}

/** Emails one lead to the team. Pressing Reply writes to the customer. */
function send_alert(array $l, array $to, bool $test = false): array {
    [$subject, $text, $html] = alert_message($l, $test);
    $failed = send_mail($to, $subject, $text, $html, $l['email']);
    set_setting('alert_last', ['at' => now(), 'sent' => count($to) - count($failed), 'failed' => $failed]);
    return $failed;
}

/* ---------- the automatic reply to a customer ---------- */
const AUTOREPLY = ['on' => true, 'subject' => 'We have your enquiry', 'text' => "Hi {name},\n\nThank you for writing to Zai Labs. We have your enquiry about {service} and will reply soon.\n\nTo add anything, reply to this email or message us on WhatsApp: https://wa.me/917895367999\n\nZai Labs\n+91 78953 67999"];
function mail_settings(): array {
    $a = setting('autoreply');
    $d = setting('daily');
    return ['auto' => array_merge(AUTOREPLY, is_array($a) ? $a : []), 'daily' => is_array($d) ? !empty($d['on']) : true];
}
/** Anyone can type anyone's address into the form. So this goes to an address once a day at most, and repeats
    nothing the visitor typed except a plain first name and a plain service name. */
function auto_reply(int $id): void {
    try {
        $a = mail_settings()['auto'];
        $l = q('SELECT * FROM crm_leads WHERE id = ?', [$id])->fetch();
        if (!$a['on'] || !$l || !mail_ok($l['email'])) return;
        if (!allow('auto:' . mb_strtolower($l['email']), 1, 1440) || !allow('auto-all', 100, 1440)) return;
        $first = strtok($l['name'], ' ');
        $swap = ['{name}' => preg_match('/^[\p{L}\p{M}]{1,25}$/u', $first) ? $first : 'there', '{service}' => preg_match('/^[A-Za-z][A-Za-z &]{1,40}$/', $l['service']) && $l['service'] !== 'Other' ? $l['service'] : 'your project'];
        $text = strtr($a['text'], $swap);
        $html = preg_replace('#https://[^\s<]+#', '<a href="$0" style="color:#0b63a5">$0</a>', nl2br(htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')));
        $failed = send_mail([$l['email']], strtr($a['subject'], $swap), $text, mail_page('', strtr($a['subject'], $swap), [], '<p style="margin:0">' . $html . '</p>'), company()['email'], 'Zai Labs', 'auto-replied');
        lead_line($id, $failed ? 'The automatic reply could not be sent' : 'Automatic reply sent', 'Website');
    } catch (Throwable $x) { error_log('[zl-mail] ' . $x->getMessage()); }
}

/** Called after an enquiry is saved. It never stops the enquiry, whatever goes wrong. */
function alert_new_lead(int $id): void {
    try {
        $a = alerts();
        if (!$a['on'] || !$a['to']) return;
        $l = q('SELECT * FROM crm_leads WHERE id = ?', [$id])->fetch();
        if ($l) send_alert($l, $a['to']);
    } catch (Throwable $x) { error_log('[zl-alert] ' . $x->getMessage()); }
}
