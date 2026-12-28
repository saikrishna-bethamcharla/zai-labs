<?php
/* Zai Labs CRM: emails about new enquiries.
   Who gets them is chosen in the CRM under Settings. Until that is saved, the list comes from
   zl-crm-alerts.php, next to the settings file and outside the website folder, because this code is public. */
declare(strict_types=1);
if (!defined('ZL_CRM')) { http_response_code(404); exit; }

const SITE = 'zailabs.co.in';
const ALERT_MAX = 5;

function setting(string $k): mixed {
    return json_decode((string)q('SELECT v FROM crm_settings WHERE k = ?', [$k])->fetchColumn(), true);
}
function set_setting(string $k, mixed $v): void {
    q('INSERT INTO crm_settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [$k, json_encode($v, JSON_UNESCAPED_UNICODE)]);
}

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

    $html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width"></head>'
        . '<body style="margin:0;padding:24px 12px;background:#f3f6f9;font-family:Arial,Helvetica,sans-serif;color:#14212e;font-size:16px;line-height:1.5">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px"><tr><td style="padding:28px 24px">'
        . '<p style="margin:0 0 4px;color:#526272">' . $e($intro) . '</p><h1 style="margin:0 0 18px;font-size:22px;line-height:1.3">' . $e($l['name'] . ($l['company'] !== '' ? ', ' . $l['company'] : '')) . '</h1><p style="margin:0 0 14px">';
    foreach ($acts as $k => $v) {
        $main = $k === array_key_first($acts);
        $html .= '<a href="' . $e($v) . '" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border:1px solid #0b63a5;border-radius:8px;text-decoration:none;font-weight:bold;'
            . ($main ? 'background:#0b63a5;color:#ffffff' : 'background:#ffffff;color:#0b63a5') . '">' . $e($k) . '</a>';
    }
    $html .= '</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">';
    foreach ($facts as $k => $v) {
        $html .= '<tr><td style="padding:8px 12px 8px 0;border-top:1px solid #d8e0e8;color:#526272;width:130px;vertical-align:top">' . $e($k)
            . '</td><td style="padding:8px 0;border-top:1px solid #d8e0e8;word-break:break-word">' . $e($v) . '</td></tr>';
    }
    $html .= '</table><h2 style="margin:22px 0 6px;font-size:17px">Project details</h2><p style="margin:0;word-break:break-word">' . nl2br($e($l['details'])) . '</p></td></tr></table></body></html>';

    return [($test ? 'Test alert: ' : 'New enquiry: ') . $l['name'] . ', ' . $l['service'], $text, $html];
}

/** Sends to each person separately, so one bad address does not stop the others. Returns the addresses that were refused. */
function send_alert(array $l, array $to, bool $test = false): array {
    [$subject, $text, $html] = alert_message($l, $test);
    $from = (string)(config()['notify_from'] ?? '');
    if (!mail_ok($from)) $from = 'no-reply@' . SITE;
    $b = 'zl' . bin2hex(random_bytes(12));
    $head = ['From' => 'Zai Labs CRM <' . $from . '>', 'MIME-Version' => '1.0', 'Content-Type' => "multipart/alternative; boundary=\"$b\"", 'Auto-Submitted' => 'auto-generated'];
    if (mail_ok($l['email'])) $head['Reply-To'] = $l['email'];   // pressing Reply writes to the customer
    $part = fn(string $type, string $s): string => "--$b\r\nContent-Type: $type; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($s));
    $body = $part('text/plain', $text) . $part('text/html', $html) . "--$b--\r\n";
    $subject = mb_encode_mimeheader(clean_text($subject, 150), 'UTF-8', 'B', "\r\n");
    $failed = [];
    foreach ($to as $addr) {
        try { $ok = @mail($addr, $subject, $body, $head, '-f' . $from); }
        catch (Throwable $x) { $ok = false; error_log('[zl-alert] ' . $x->getMessage()); }
        if (!$ok) $failed[] = $addr;
    }
    if ($failed) error_log('[zl-alert] the mail server refused ' . count($failed) . ' of ' . count($to) . ' alerts');
    set_setting('alert_last', ['at' => now(), 'sent' => count($to) - count($failed), 'failed' => $failed]);
    return $failed;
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
