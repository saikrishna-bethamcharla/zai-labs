<?php
/* Zai Labs CRM: a quote or invoice, opened by a customer from a private link. Nothing else is reachable from here. */
declare(strict_types=1);
define('ZL_CRM', 1);
require __DIR__ . '/lib/boot.php';
require __DIR__ . '/lib/alert.php';
require __DIR__ . '/lib/work.php';

const VER = '20270115';
headers_private();
header('Content-Type: text/html; charset=UTF-8');
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function sheet(string $title, string $body): never {
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' . h($title) . '</title><meta name="robots" content="noindex, nofollow">'
        . '<link rel="icon" href="../assets/favicon-32.png" sizes="32x32"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        . '<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600&family=Inter:wght@400;600&display=swap" rel="stylesheet">'
        . '<link rel="stylesheet" href="../css/crm-view.css?v=' . VER . '"><script src="../js/crm-view.js?v=' . VER . '" defer></script></head><body><main>' . $body . '</main></body></html>';
    exit;
}
set_exception_handler(function (Throwable $e) {
    error_log('[zl-view] ' . $e->getMessage());
    http_response_code(500);
    sheet('Not available', '<h1>This page is not available right now</h1><p>Please try again in a few minutes.</p>');
});

$t = is_string($_GET['t'] ?? null) ? $_GET['t'] : '';
$r = config() && preg_match('/^[0-9a-f]{40}$/', $t) ? q('SELECT * FROM crm_docs WHERE token = ?', [$t])->fetch() : false;
if (!$r) { http_response_code(404); sheet('Not found', '<h1>We could not find this page</h1><p>Check that you opened the full link, or ask us to send it again.</p>'); }

$quote = $r['kind'] === 'quote';
$open = $quote && $r['status'] === 'Sent' && ($r['due'] === null || $r['due'] >= date('Y-m-d'));
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $yes = ($_POST['answer'] ?? '') === 'yes';
    $name = clean_text($_POST['name'] ?? '', 100);
    if (!allow('view:' . ip(), 20, 15)) $error = 'Too many tries. Wait 15 minutes.';
    elseif (!$open) $error = 'This quote can no longer be answered here.';
    elseif ($name === '') $error = 'Enter your name.';
    else {
        db()->beginTransaction();
        $ok = doc_move($r, $yes ? 'Accepted' : 'Declined', $name . ' (customer)');
        db()->commit();
        if ($ok) {
            try {
                $a = alerts();
                $say = "$name " . ($yes ? 'accepted' : 'declined') . " quote {$r['number']} for " . money((float)$r['total']) . '.';
                $url = 'https://' . SITE . '/crm/' . ($r['lead_id'] ? '#lead-' . $r['lead_id'] : '');
                if ($a['to']) send_mail($a['to'], 'Quote ' . ($yes ? 'accepted: ' : 'declined: ') . $r['number'], "$say\n\n$url\n", mail_page('', 'Quote ' . ($yes ? 'accepted' : 'declined'), ['Open in the CRM' => $url], '<p style="margin:0">' . h($say) . '</p>'));
            } catch (Throwable $x) { error_log('[zl-view] ' . $x->getMessage()); }
        }
        header('Location: view.php?t=' . $t, true, 303);
        exit;
    }
}

$c = company();
$d = json_decode($r['body'], true);
$day = fn(string $s) => date('j F Y', strtotime($s));
$left = round($r['total'] - $r['paid'], 2);
$state = ['Draft' => 'Draft, not sent yet', 'Accepted' => 'Accepted', 'Declined' => 'Declined', 'Cancelled' => 'Cancelled'][$r['status']] ?? ($quote ? ($open ? '' : 'This quote has expired') : ($left <= 0 ? 'Paid in full' : ''));
$b = '<div class="bar"><button type="button" id="print">Print or save as PDF</button></div><article>'
    . ($state ? '<p class="state' . (in_array($state, ['Accepted', 'Paid in full'], true) ? ' is-good' : '') . '">' . $state . '</p>' : '')
    . '<header><div><img src="../assets/logo.webp" alt="" width="52" height="52"><p><strong>' . h($c['name']) . '</strong><br>' . nl2br(h($c['address'])) . '<br>'
    . ($c['cin'] !== '' ? 'CIN ' . h($c['cin']) . '<br>' : '') . h(implode(', ', array_filter([$c['phone'], $c['email']]))) . '</p></div>'
    . '<div class="what"><h1>' . ($quote ? 'Quote' : 'Invoice') . '</h1><dl><div><dt>Number</dt><dd>' . h($r['number']) . '</dd></div><div><dt>Date</dt><dd>' . $day($r['issued']) . '</dd></div>'
    . ($r['due'] ? '<div><dt>' . ($quote ? 'Valid until' : 'Pay by') . '</dt><dd>' . $day($r['due']) . '</dd></div>' : '') . '</dl></div></header>'
    . '<section class="to"><h2>For</h2><p>' . implode('<br>', array_filter([$d['to']['name'] !== '' ? '<strong>' . h($d['to']['name']) . '</strong>' : '', h($d['to']['company']), nl2br(h($d['to']['address']))])) . '</p></section>'
    . ($d['title'] !== '' ? '<h2 class="title">' . h($d['title']) . '</h2>' : '')
    . '<table><thead><tr><th scope="col">Work</th><th scope="col">Quantity</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead><tbody>';
foreach ($d['items'] as $i) $b .= '<tr><td>' . nl2br(h($i['what'])) . '</td><td>' . (float)$i['qty'] . '</td><td>' . money((float)$i['rate']) . '</td><td>' . money((float)$i['amount']) . '</td></tr>';
$b .= '</tbody></table><dl class="sums">';
if ($d['discount'] > 0) $b .= '<div><dt>Subtotal</dt><dd>' . money($r['total'] + $d['discount']) . '</dd></div><div><dt>Discount</dt><dd>−' . money((float)$d['discount']) . '</dd></div>';
$b .= '<div class="all"><dt>Total</dt><dd>' . money((float)$r['total']) . '</dd></div>';
if (!$quote && $r['paid'] > 0) $b .= '<div><dt>Paid</dt><dd>' . money((float)$r['paid']) . '</dd></div><div class="all"><dt>Still to pay</dt><dd>' . money($left) . '</dd></div>';
$b .= '</dl><p class="fine">GST is not charged.</p>';
if ($d['notes'] !== '') $b .= '<section><h2>Notes</h2><p>' . nl2br(h($d['notes'])) . '</p></section>';
if (!$quote && $c['pay'] !== '' && $left > 0 && $r['status'] !== 'Cancelled') $b .= '<section><h2>How to pay</h2><p>' . nl2br(h($c['pay'])) . '</p></section>';
$terms = $c[$quote ? 'quote_terms' : 'invoice_terms'];
if ($terms !== '') $b .= '<section><h2>Terms</h2><p>' . nl2br(h($terms)) . '</p></section>';
$b .= '</article>';
if ($open) $b .= '<form method="post" class="answer"><h2>Your answer</h2>' . ($error ? '<p class="error" role="alert">' . h($error) . '</p>' : '') . '<label for="name">Your name</label><input id="name" name="name" required maxlength="100" autocomplete="name" value="' . h(clean_text($_POST['name'] ?? '', 100)) . '">'
    . '<div><button name="answer" value="yes" class="is-main">Accept this quote</button><button name="answer" value="no">Decline</button></div></form>';
elseif ($error) $b .= '<p class="error" role="alert">' . h($error) . '</p>';
sheet(($quote ? 'Quote ' : 'Invoice ') . $r['number'] . ', ' . $c['name'], $b);
