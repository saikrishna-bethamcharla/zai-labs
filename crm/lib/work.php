<?php
/* Zai Labs CRM: quotes, invoices, tasks, the team, and the texts that belong to them. */
declare(strict_types=1);
if (!defined('ZL_CRM')) { http_response_code(404); exit; }

const QUOTE_MOVES = ['Draft' => ['Sent'], 'Sent' => ['Accepted', 'Declined', 'Cancelled'], 'Declined' => ['Accepted'], 'Accepted' => ['Cancelled']];
const INVOICE_MOVES = ['Draft' => ['Sent'], 'Sent' => ['Cancelled']];
const COMPANY = [
    'name' => 'Zai Labs Private Limited',
    'address' => "#401, Ayyappa Towers, PH-VI, HIG Plot No. 163, 164, 165,\nKPHB, Kukatpally, Hyderabad, Telangana 500072, India",
    'cin' => 'U62013TS2026PTC218803', 'phone' => '+91 78953 67999', 'email' => 'zailabsmedia@gmail.com', 'pay' => '',
    'quote_terms' => 'This quote covers only the work listed above. Anything extra is agreed and priced separately.',
    'invoice_terms' => 'Please mention the invoice number with your payment.',
];
const COMPANY_MAX = ['name' => 120, 'address' => 400, 'cin' => 30, 'phone' => 30, 'email' => 190, 'pay' => 600, 'quote_terms' => 1500, 'invoice_terms' => 1500];
const TEMPLATES = [
    ['name' => 'First reply', 'text' => "Hi {name}, this is Zai Labs. Thank you for your enquiry about {service}. When is a good time to talk about it?"],
    ['name' => 'Quote follow-up', 'text' => "Hi {name}, this is Zai Labs. Did you get a chance to look at our quote for {service}? I am happy to answer any questions."],
    ['name' => 'Payment reminder', 'text' => "Hi {name}, this is Zai Labs. A quick reminder about the pending payment for {service}. Please ignore this if you have already paid."],
    ['name' => 'Thank you', 'text' => "Hi {name}, thank you for working with Zai Labs on {service}. If you were happy with it, we would be grateful if you told a friend about us."],
];

function company(): array {
    $s = setting('company');
    return array_merge(COMPANY, array_intersect_key(is_array($s) ? $s : [], COMPANY));
}
function templates(): array { $s = setting('templates'); return is_array($s) ? $s : TEMPLATES; }
function is_owner(array $me): bool { return ($me['role'] ?? 'owner') === 'owner'; }

/* ---------- quotes and invoices ---------- */
function financial_year(string $date): string {
    $y = (int)substr($date, 0, 4) - ((int)substr($date, 5, 2) < 4 ? 1 : 0);
    return sprintf('%02d-%02d', $y % 100, ($y + 1) % 100);
}
function money(float $n): string {   // Indian grouping: 12,34,567
    [$w, $d] = explode('.', number_format($n, 2, '.', ''));
    if (strlen($w) > 3) $w = preg_replace('/\B(?=(\d\d)+$)/', ',', substr($w, 0, -3)) . ',' . substr($w, -3);
    return '₹' . $w . ($d === '00' ? '' : '.' . $d);
}
function doc_url(array $r): string {
    return (is_local() ? 'http://' . preg_replace('/[^a-z0-9.:-]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost') : 'https://' . SITE) . '/crm/view.php?t=' . $r['token'];
}
function doc_out(array $r): array {
    return ['id' => (int)$r['id'], 'lead_id' => $r['lead_id'] === null ? null : (int)$r['lead_id'], 'kind' => $r['kind'], 'number' => $r['number'], 'status' => $r['status'],
        'total' => (float)$r['total'], 'paid' => (float)$r['paid'], 'issued' => $r['issued'], 'due' => $r['due'] ?? '', 'payments' => json_decode($r['payments'], true) ?: [], 'url' => doc_url($r)]
        + (json_decode($r['body'], true) ?: []);
}
/** Checks what was typed and works out the total here, never in the browser. */
function clean_doc(array $in): array {
    $to = is_array($in['to'] ?? null) ? $in['to'] : [];
    $body = ['to' => ['name' => clean_text($to['name'] ?? '', 100), 'company' => clean_text($to['company'] ?? '', 120), 'address' => clean_text($to['address'] ?? '', 400, true)],
        'title' => clean_text($in['title'] ?? '', 120), 'items' => [], 'notes' => clean_text($in['notes'] ?? '', 1500, true)];
    if ($body['to']['name'] === '' && $body['to']['company'] === '') fail('Enter who it is for.');
    $sum = 0;
    foreach (array_slice(is_array($in['items'] ?? null) ? $in['items'] : [], 0, 40) as $i) {
        if (!is_array($i)) continue;
        $what = clean_text($i['what'] ?? '', 300, true);
        $qty = $i['qty'] ?? null;
        $rate = $i['rate'] ?? null;
        if ($what === '' && !$rate) continue;
        if ($what === '') fail('Describe each line.');
        if (!is_numeric($qty) || $qty <= 0 || $qty > 99999 || !is_numeric($rate) || $rate < 0 || $rate > 999999999) fail('Check the quantity and rate of “' . mb_substr($what, 0, 40) . '”.');
        $qty = round((float)$qty, 2);
        $rate = round((float)$rate, 2);
        $body['items'][] = ['what' => $what, 'qty' => $qty, 'rate' => $rate, 'amount' => round($qty * $rate, 2)];
        $sum += (int)round($qty * $rate * 100);
    }
    if (!$body['items']) fail('Add at least one line.');
    $off = $in['discount'] ?? 0;
    if (!is_numeric($off) || $off < 0 || round($off * 100) > $sum) fail('The discount cannot be more than the total.');
    $body['discount'] = round((float)$off, 2);
    $total = ($sum - (int)round($off * 100)) / 100;
    if ($total <= 0 || $total > 9999999999) fail('The total must be more than zero.');
    $issued = (string)($in['issued'] ?? '');
    $due = (string)($in['due'] ?? '');
    if (!valid_date($issued)) fail('Choose the date.');
    if ($due !== '' && (!valid_date($due) || $due < $issued)) fail('The second date must be on or after the first.');
    return [$body, $total, $issued, $due === '' ? null : $due];
}
function doc_row(int $id, bool $lock = false): array {
    $r = q('SELECT * FROM crm_docs WHERE id = ?' . ($lock ? ' FOR UPDATE' : ''), [$id])->fetch();
    if (!$r) fail('This document no longer exists.', 404);
    return $r;
}
/** Each financial year starts again from 001, for example INV/26-27/004. */
function doc_create(string $kind, ?int $lead, array $d): int {
    [$body, $total, $issued, $due] = $d;
    $fy = financial_year($issued);
    for ($try = 0; ; $try++) {
        $seq = 1 + (int)q('SELECT MAX(seq) FROM crm_docs WHERE kind = ? AND fy = ?', [$kind, $fy])->fetchColumn();
        try {
            q('INSERT INTO crm_docs (lead_id, kind, fy, seq, number, token, status, body, total, issued, due, payments, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                [$lead, $kind, $fy, $seq, ($kind === 'quote' ? 'QUO/' : 'INV/') . $fy . '/' . sprintf('%03d', $seq), bin2hex(random_bytes(20)), 'Draft', json_encode($body, JSON_UNESCAPED_UNICODE), $total, $issued, $due, '[]', now(), now()]);
            return (int)db()->lastInsertId();
        } catch (PDOException $e) { if ($e->getCode() !== '23000' || $try > 4) throw $e; }   // someone took that number a moment ago
    }
}
function lead_line(?int $id, string $body, string $author): void {
    if ($id) q('INSERT INTO crm_history (lead_id, kind, body, author, created_at) VALUES (?, ?, ?, ?, ?)', [$id, 'change', $body, $author, now()]);
}
function move_lead(?int $id, string $stage, string $author): void {
    $old = $id ? q('SELECT stage FROM crm_leads WHERE id = ?', [$id])->fetchColumn() : false;
    if ($old === false || $old === $stage) return;
    q("UPDATE crm_leads SET stage = ?, lost_reason = '', stage_at = ?, updated_at = ? WHERE id = ?", [$stage, now(), now(), $id]);
    lead_line($id, "Moved from $old to $stage", $author);
}
/** Changes the status and what follows from it. Run it inside a transaction. False when someone else changed it first. */
function doc_move(array $r, string $to, string $author): bool {
    if (q('UPDATE crm_docs SET status = ?, updated_at = ? WHERE id = ? AND status = ?', [$to, now(), $r['id'], $r['status']])->rowCount() !== 1) return false;
    $lead = $r['lead_id'] === null ? null : (int)$r['lead_id'];
    lead_line($lead, ucfirst($r['kind']) . " {$r['number']} (" . money((float)$r['total']) . ') ' . ($to === 'Sent' ? 'marked as sent' : strtolower($to)), $author);
    if ($r['kind'] === 'quote' && $lead) {
        if ($to === 'Sent' || $to === 'Accepted') q('UPDATE crm_leads SET amount = ?, updated_at = ? WHERE id = ?', [$r['total'], now(), $lead]);
        $stage = q('SELECT stage FROM crm_leads WHERE id = ?', [$lead])->fetchColumn();
        if ($to === 'Sent' && in_array($stage, ['New', 'Contacted'], true)) move_lead($lead, 'Quoted', $author);
        if ($to === 'Accepted') move_lead($lead, 'Won', $author);
    }
    return true;
}

/* ---------- everything the screens need ---------- */
function person_out(array $u): array {
    return ['id' => (int)$u['id'], 'name' => $u['name'], 'email' => $u['email'], 'role' => $u['role'], 'active' => (bool)$u['active'], 'waiting' => $u['pass_hash'] === ''];
}
function team(array $me): array {
    $all = array_map('person_out', q('SELECT * FROM crm_users ORDER BY id')->fetchAll());
    return is_owner($me) ? $all : array_map(fn($p) => ['id' => $p['id'], 'name' => $p['name'], 'active' => $p['active']], $all);
}
function tasks(): array {
    return array_map(fn($t) => ['id' => (int)$t['id'], 'lead_id' => (int)$t['lead_id'], 'title' => $t['title'], 'due' => $t['due'] ?? '', 'done' => $t['done_at'] !== null, 'owner_id' => $t['owner_id'] === null ? null : (int)$t['owner_id']],
        q('SELECT * FROM crm_tasks ORDER BY done_at IS NOT NULL, due IS NULL, due, id LIMIT 5000')->fetchAll());
}
function work(array $me): array {
    return ['docs' => array_map('doc_out', q('SELECT * FROM crm_docs ORDER BY id DESC LIMIT 5000')->fetchAll()), 'tasks' => tasks(), 'team' => team($me),
        'me' => ['id' => (int)$me['id'], 'owner' => is_owner($me)], 'company' => company(), 'templates' => templates()];
}

/* ---------- requests from the screens ---------- */
function person_id(mixed $v): ?int {
    if ($v === null || $v === '' || $v === 0) return null;
    if (!is_int($v) || !q('SELECT 1 FROM crm_users WHERE id = ? AND active = 1', [$v])->fetch()) fail('Choose a person from the list.');
    return $v;
}
function invite(int $id): string {
    $t = bin2hex(random_bytes(24));
    q('UPDATE crm_users SET invite_hash = ?, invite_until = ? WHERE id = ?', [hash('sha256', $t), date('Y-m-d H:i:s', time() + 7 * 86400), $id]);
    return (is_local() ? 'http://' . preg_replace('/[^a-z0-9.:-]/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost') : 'https://' . SITE) . '/crm/?invite=' . $t;
}
function handle_work(string $do, array $in, array $me): void {
    $id = (int)($in['id'] ?? 0);
    $done = fn(array $more = []) => reply_json(['ok' => true, 'work' => work($me)] + $more);
    $lead_now = fn(?string $lead) => $lead === null ? [] : ['lead' => lead_out(lead((int)$lead))];
    switch ($do) {
        case 'doc_save':
            $d = clean_doc($in);
            db()->beginTransaction();
            if ($id) {
                $r = doc_row($id, true);
                if ($r['status'] !== 'Draft') fail('Only a draft can be edited. Make a copy instead.');
                if (financial_year($d[2]) !== $r['fy']) fail('This number belongs to another financial year. Keep the date in the same year, or start a new one.');
                q('UPDATE crm_docs SET body = ?, total = ?, issued = ?, due = ?, updated_at = ? WHERE id = ?', [json_encode($d[0], JSON_UNESCAPED_UNICODE), $d[1], $d[2], $d[3], now(), $id]);
            } else {
                $kind = ($in['kind'] ?? '') === 'invoice' ? 'invoice' : 'quote';
                $lead = (int)($in['lead_id'] ?? 0);
                lead($lead);
                $id = doc_create($kind, $lead, $d);
                lead_line($lead, ucfirst($kind) . ' ' . doc_row($id)['number'] . ' drafted', $me['name']);
            }
            db()->commit();
            $done(['id' => $id]);
        case 'doc_status':
            db()->beginTransaction();
            $r = doc_row($id, true);
            $to = (string)($in['status'] ?? '');
            if (!in_array($to, ($r['kind'] === 'quote' ? QUOTE_MOVES : INVOICE_MOVES)[$r['status']] ?? [], true)) fail('That change is not possible from ' . strtolower($r['status']) . '.');
            if ($to === 'Cancelled' && $r['paid'] > 0) fail('Remove its payments first.');
            doc_move($r, $to, $me['name']);
            db()->commit();
            $done($lead_now($r['lead_id'] === null ? null : (string)$r['lead_id']));
        case 'doc_delete':
            if (q("DELETE FROM crm_docs WHERE id = ? AND status = 'Draft'", [$id])->rowCount() !== 1) fail('Only a draft can be deleted. Cancel it instead.');
            $done();
        case 'doc_pay':
        case 'doc_unpay':
            db()->beginTransaction();
            $r = doc_row($id, true);
            if ($r['kind'] !== 'invoice' || $r['status'] !== 'Sent') fail('Payments go on an invoice that has been sent.');
            $list = json_decode($r['payments'], true) ?: [];
            if ($do === 'doc_pay') {
                $a = $in['amount'] ?? null;
                $on = (string)($in['on'] ?? '');
                if (!is_numeric($a) || $a <= 0) fail('Enter the amount as a number.');
                if (round((float)$a, 2) > round($r['total'] - $r['paid'], 2)) fail('That is more than the ' . money($r['total'] - $r['paid']) . ' still to pay.');
                if (!valid_date($on) || $on > date('Y-m-d')) fail('Choose the date it was paid.');
                $list[] = ['amount' => round((float)$a, 2), 'on' => $on, 'how' => clean_text($in['how'] ?? '', 80)];
                $line = money((float)$a) . " received for {$r['number']}";
            } else {
                $i = $in['index'] ?? null;
                if (!is_int($i) || !isset($list[$i])) fail('This payment no longer exists.', 404);
                $line = money((float)$list[$i]['amount']) . " payment removed from {$r['number']}";
                array_splice($list, $i, 1);
            }
            q('UPDATE crm_docs SET payments = ?, paid = ?, updated_at = ? WHERE id = ?', [json_encode($list, JSON_UNESCAPED_UNICODE), array_sum(array_column($list, 'amount')), now(), $id]);
            lead_line($r['lead_id'] === null ? null : (int)$r['lead_id'], $line, $me['name']);
            db()->commit();
            $done();

        case 'task_save':
            $title = clean_text($in['title'] ?? '', 200);
            $due = (string)($in['due'] ?? '');
            if ($title === '') fail('Write what needs doing.');
            if ($due !== '' && !valid_date($due)) fail('Choose a valid date.');
            $who = person_id($in['owner_id'] ?? null);
            if ($id) q('UPDATE crm_tasks SET title = ?, due = ?, owner_id = ? WHERE id = ?', [$title, $due ?: null, $who, $id]);
            else {
                $lead = (int)($in['lead_id'] ?? 0);
                lead($lead);
                q('INSERT INTO crm_tasks (lead_id, title, due, owner_id, created_at) VALUES (?, ?, ?, ?, ?)', [$lead, $title, $due ?: null, $who, now()]);
            }
            $done();
        case 'task_done':
            $t = q('SELECT * FROM crm_tasks WHERE id = ?', [$id])->fetch();
            if (!$t) fail('This task no longer exists.', 404);
            q('UPDATE crm_tasks SET done_at = ? WHERE id = ?', [!empty($in['done']) ? now() : null, $id]);
            if (!empty($in['done']) && $t['done_at'] === null) lead_line((int)$t['lead_id'], 'Task done: ' . $t['title'], $me['name']);
            $done();
        case 'task_delete':
            q('DELETE FROM crm_tasks WHERE id = ?', [$id]);
            $done();

        case 'company':
            $new = [];
            foreach (COMPANY_MAX as $k => $max) $new[$k] = clean_text($in[$k] ?? '', $max, in_array($k, ['address', 'pay', 'quote_terms', 'invoice_terms'], true));
            if ($new['name'] === '' || !mail_ok($new['email'])) fail('Enter the company name and a valid email address.');
            set_setting('company', $new);
            audit('Company details changed', $me['name']);
            $done();
        case 'templates':
            $new = [];
            foreach (array_slice(is_array($in['list'] ?? null) ? $in['list'] : [], 0, 20) as $t) {
                $n = clean_text($t['name'] ?? '', 60);
                $x = clean_text($t['text'] ?? '', 1500, true);
                if ($n !== '' && $x !== '') $new[] = ['name' => $n, 'text' => $x];
            }
            set_setting('templates', $new);
            $done();
        case 'mail_settings':
            $a = ['on' => !empty($in['auto']), 'subject' => clean_text($in['subject'] ?? '', 120), 'text' => clean_text($in['text'] ?? '', 2000, true)];
            if ($a['subject'] === '' || $a['text'] === '') fail('Write the subject and the message.');
            set_setting('autoreply', $a);
            set_setting('daily', ['on' => !empty($in['daily'])]);
            audit('Automatic emails changed', $me['name']);
            reply_json(['ok' => true, 'mail' => mail_settings()]);

        case 'team_add':
            $name = clean_text($in['name'] ?? '', 100);
            $email = mb_strtolower(clean_text($in['email'] ?? '', 190));
            if ($name === '' || !mail_ok($email)) fail('Enter a name and a valid email address.');
            if (q('SELECT 1 FROM crm_users WHERE email = ?', [$email])->fetch()) fail('Someone already uses that email address.');
            q("INSERT INTO crm_users (email, name, pass_hash, role, active, created_at) VALUES (?, ?, '', ?, 1, ?)", [$email, $name, ($in['role'] ?? '') === 'owner' ? 'owner' : 'member', now()]);
            $new = (int)db()->lastInsertId();
            audit("Added $name to the team", $me['name']);
            $link = invite($new);
            $done(['link' => $link]);
        case 'team_link':
        case 'team_change':
            $u = q('SELECT * FROM crm_users WHERE id = ?', [$id])->fetch();
            if (!$u) fail('This person no longer exists.', 404);
            if ($id === (int)$me['id']) fail('You cannot change your own account here.');
            if ($do === 'team_link') {
                if (!$u['active']) fail('Let this person in again first.');
                audit('New sign-in link for ' . $u['name'], $me['name']);
                $link = invite($id);
                $done(['link' => $link]);
            }
            $role = ($in['role'] ?? $u['role']) === 'owner' ? 'owner' : 'member';
            $on = array_key_exists('active', $in) ? (int)!empty($in['active']) : (int)$u['active'];
            q('UPDATE crm_users SET role = ?, active = ?, epoch = epoch + 1, invite_hash = IF(? = 1, invite_hash, NULL) WHERE id = ?', [$role, $on, $on, $id]);
            audit(($on ? 'Changed access for ' : 'Removed access for ') . $u['name'], $me['name']);
            $done();
    }
}
