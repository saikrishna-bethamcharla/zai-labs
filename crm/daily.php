<?php
/* Zai Labs CRM: the morning email. Only the hosting scheduler (cron) can run it.
   It is sent to the people who get enquiry alerts, and only when there is something to say. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('ZL_CRM', 1);
require __DIR__ . '/lib/boot.php';
require __DIR__ . '/lib/alert.php';
require __DIR__ . '/lib/work.php';

upgrade();
$to = alerts()['to'];
$day = date('Y-m-d');
if (!mail_settings()['daily'] || !$to) exit("Switched off, or nobody to send to.\n");
if (setting('daily_last') === $day) exit("Already sent today.\n");

$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$late = fn(string $d) => $d < $day ? 'late, was due ' . date('j M', strtotime($d)) : 'today';
$who = fn(array $r) => $r['name'] . ($r['company'] !== '' ? ', ' . $r['company'] : '');
$parts = [
    'New enquiries waiting' => array_map(fn($r) => [$r['id'], $who($r), $r['service'] ?: 'No service chosen', $r['phone'] ?: $r['email']],
        q("SELECT * FROM crm_leads WHERE stage = 'New' ORDER BY id DESC LIMIT 15")->fetchAll()),
    'Follow up today' => array_map(fn($r) => [$r['id'], $who($r), $late($r['follow_up']), $r['phone'] ?: $r['email']],
        q("SELECT * FROM crm_leads WHERE stage NOT IN ('Won', 'Lost') AND follow_up <= ? ORDER BY follow_up LIMIT 30", [$day])->fetchAll()),
    'Tasks' => array_map(fn($r) => [$r['lead_id'], $r['title'], $late($r['due']), $who($r)],
        q('SELECT t.lead_id, t.title, t.due, l.name, l.company FROM crm_tasks t JOIN crm_leads l ON l.id = t.lead_id WHERE t.done_at IS NULL AND t.due <= ? ORDER BY t.due LIMIT 30', [$day])->fetchAll()),
    'Unpaid invoices past their date' => array_map(fn($r) => [$r['lead_id'], $r['number'], money($r['total'] - $r['paid']) . ' to pay', 'due ' . date('j M', strtotime($r['due']))],
        q("SELECT * FROM crm_docs WHERE kind = 'invoice' AND status = 'Sent' AND paid < total AND due < ? ORDER BY due LIMIT 30", [$day])->fetchAll()),
];
$parts = array_filter($parts);
if (!$parts) exit("Nothing to report today.\n");
$text = '';
$html = '';
foreach ($parts as $title => $rows) {
    $text .= "$title\n";
    $html .= '<h2 style="margin:22px 0 4px;font-size:17px">' . $e($title) . ' (' . count($rows) . ')</h2>';
    foreach ($rows as [$id, $name, $what, $more]) {
        $text .= "- $name: $what" . ($more !== '' ? " ($more)" : '') . "\n";
        $html .= '<p style="margin:0;padding:8px 0;border-top:1px solid #d8e0e8">' . ($id ? '<a href="https://' . SITE . '/crm/#lead-' . (int)$id . '" style="color:#0b63a5;font-weight:bold">' . $e($name) . '</a>' : '<b>' . $e($name) . '</b>')
            . '<br><span style="color:#526272">' . $e($what . ($more !== '' ? ', ' . $more : '')) . '</span></p>';
    }
    $text .= "\n";
}
$title = 'Your day, ' . date('l j F');
$failed = send_mail($to, $title, $text . 'https://' . SITE . '/crm/', mail_page('', $title, ['Open the CRM' => 'https://' . SITE . '/crm/'], $html));
if (count($failed) < count($to)) set_setting('daily_last', $day);
echo 'Sent to ' . (count($to) - count($failed)) . ' of ' . count($to) . ".\n";
