<?php
/* Zai Labs CRM: the data behind the screens. Signed-in people only. */
declare(strict_types=1);
define('ZL_CRM', 1);
require __DIR__ . '/lib/boot.php';
require __DIR__ . '/lib/alert.php';
require __DIR__ . '/lib/work.php';

headers_private();
set_exception_handler(function (Throwable $e) {
    error_log('[zl-crm] ' . $e->getMessage());
    reply_json(['ok' => false, 'error' => 'Something went wrong. Nothing was changed.'], 500);
});

if (!config()) reply_json(['ok' => false, 'error' => 'The CRM is not set up yet.'], 503);
start_session();
$me = current_user();
if (!$me) reply_json(['ok' => false, 'error' => 'Please sign in again.', 'signin' => true], 401);
upgrade();
$me = current_user();   // again, now that the account has every column

$do = (string)($_GET['do'] ?? '');
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
const OWNER_ONLY = ['backup', 'delete', 'bulk_delete', 'import', 'limits', 'alerts', 'alert_test', 'mail_settings', 'company', 'templates', 'team_add', 'team_link', 'team_change'];

function fail(string $msg, int $status = 422): never { reply_json(['ok' => false, 'error' => $msg], $status); }
function lead(int $id): array {
    $r = q('SELECT * FROM crm_leads WHERE id = ?', [$id])->fetch();
    if (!$r) fail('This lead no longer exists.', 404);
    return $r;
}
function history(int $id): array {
    return q('SELECT kind, body, author, created_at FROM crm_history WHERE lead_id = ? ORDER BY id DESC', [$id])->fetchAll();
}
function note_change(int $id, string $kind, string $body, string $author): void {
    q('INSERT INTO crm_history (lead_id, kind, body, author, created_at) VALUES (?, ?, ?, ?, ?)', [$id, $kind, $body, $author, now()]);
}

if (in_array($do, OWNER_ONLY, true) && !is_owner($me)) fail('Only an owner can do that.', 403);

if (!$post) {
    if ($do === 'all') {
        $rows = q('SELECT * FROM crm_leads ORDER BY created_at DESC, id DESC LIMIT 10000')->fetchAll();
        reply_json(['ok' => true, 'leads' => array_map('lead_out', $rows), 'limits' => limits(), 'prefs' => setting('ui:' . $me['id']) ?: null, 'work' => work($me)]);
    }
    if ($do === 'history') reply_json(['ok' => true, 'history' => history((int)($_GET['id'] ?? 0))]);
    if ($do === 'activity') reply_json(['ok' => true, 'activity' => q('SELECT h.lead_id, l.name, h.kind, h.body, h.author, h.created_at FROM crm_history h
        JOIN crm_leads l ON l.id = h.lead_id ORDER BY h.id DESC LIMIT 20')->fetchAll()]);
    if ($do === 'alerts') reply_json(['ok' => true, 'alerts' => alerts()]);
    if ($do === 'mail_settings') reply_json(['ok' => true, 'mail' => mail_settings()]);
    if ($do === 'backup') {
        audit('Downloaded a backup', $me['name']);
        header('Content-Type: application/sql; charset=utf-8');
        header('Content-Disposition: attachment; filename="zailabs-crm-' . date('Y-m-d') . '.sql"');
        backup_sql(function (string $s) { echo $s; });
        exit;
    }
    fail('Unknown request.', 404);
}

if (!csrf_ok($_SERVER['HTTP_X_CSRF'] ?? null)) fail('Please reload the page and try again.', 403);
$raw = file_get_contents('php://input', false, null, 0, 3000001);
if (strlen($raw) > 3000000) fail('That is too much at once.', 413);
$in = json_decode($raw, true);
if (!is_array($in)) fail('Unknown request.', 400);

const EDITABLE = ['name', 'company', 'email', 'phone', 'service', 'details', 'budget', 'timeline', 'source'];

/** Checks the wanted changes and saves them with a history line for each. Run it inside a transaction. */
function change_lead(int $id, array $patch, string $author): void {
    $old = lead($id);
    $set = [];
    $notes = [];
    foreach (EDITABLE as $k) {
        if (!array_key_exists($k, $patch)) continue;
        $v = clean_text($patch[$k], FIELD_MAX[$k], $k === 'details');
        if ($k === 'name' && $v === '') fail('Enter a name.');
        if ($k === 'email' && $v !== '' && !email_ok($v)) fail('Check the email address.');
        if ($v !== $old[$k]) { $set[$k] = $v; $notes['edit'] = 'Contact or project details edited'; }
    }
    if (array_key_exists('stage', $patch)) {
        if (!in_array($patch['stage'], STAGES, true)) fail('Choose a stage from the list.');
        if ($patch['stage'] !== $old['stage']) {
            $set['stage'] = $patch['stage'];
            $set['stage_at'] = now(); $notes[] = 'Moved from ' . $old['stage'] . ' to ' . $patch['stage'];
            if ($old['stage'] === 'Lost') $set['lost_reason'] = '';
        }
    }
    if (array_key_exists('priority', $patch) && $patch['priority'] !== $old['priority']) {
        if (!in_array($patch['priority'], PRIORITIES, true)) fail('Choose a priority from the list.');
        $set['priority'] = $patch['priority'];
        $notes[] = 'Priority set to ' . $patch['priority'];
    }
    if (array_key_exists('lost_reason', $patch) && $patch['lost_reason'] !== $old['lost_reason']) {
        if ($patch['lost_reason'] !== '' && !in_array($patch['lost_reason'], LOST_REASONS, true)) fail('Choose a reason from the list.');
        $set['lost_reason'] = $patch['lost_reason'];
        $notes[] = $patch['lost_reason'] === '' ? 'Lost reason cleared' : 'Lost because: ' . $patch['lost_reason'];
    }
    if (array_key_exists('owner_id', $patch)) {
        $who = person_id($patch['owner_id']);
        if ($who !== ($old['owner_id'] === null ? null : (int)$old['owner_id'])) {
            $set['owner_id'] = $who;
            $notes[] = $who ? 'Assigned to ' . q('SELECT name FROM crm_users WHERE id = ?', [$who])->fetchColumn() : 'No longer assigned to anyone';
        }
    }
    if (array_key_exists('project', $patch) && $patch['project'] !== $old['project']) {
        if (!in_array($patch['project'], PROJECT_STATES, true)) fail('Choose a project status from the list.');
        $set['project'] = $patch['project'];
        $notes[] = 'Project is now ' . strtolower($patch['project']);
    }
    if (array_key_exists('deadline', $patch)) {
        $d = (string)($patch['deadline'] ?? '');
        if ($d !== '' && !valid_date($d)) fail('Choose a valid date.');
        if ($d !== (string)$old['deadline']) { $set['deadline'] = $d ?: null; $notes[] = $d === '' ? 'Deadline cleared' : 'Deadline set for ' . date('j M Y', strtotime($d)); }
    }
    if (array_key_exists('amount', $patch)) {
        $a = $patch['amount'];
        if ($a !== null && (!is_numeric($a) || $a < 0 || $a > 9999999999)) fail('Enter the quote as a number.');
        $a = $a === null ? null : number_format((float)$a, 2, '.', '');
        if ($a !== $old['amount']) { $set['amount'] = $a; $notes[] = $a === null ? 'Quote removed' : 'Quote set to ₹' . rtrim(rtrim($a, '0'), '.'); }
    }
    if (array_key_exists('follow_up', $patch)) {
        $d = (string)($patch['follow_up'] ?? '');
        if ($d !== '' && !valid_date($d)) fail('Choose a valid date.');
        if ($d !== (string)$old['follow_up']) {
            $set['follow_up'] = $d === '' ? null : $d;
            $notes[] = $d === '' ? 'Follow-up cleared' : 'Follow-up set for ' . date('j M Y', strtotime($d));
        }
    }
    if ($set) {
        $set['updated_at'] = now();
        q('UPDATE crm_leads SET ' . implode(', ', array_map(fn($k) => "$k = ?", array_keys($set))) . ' WHERE id = ?', [...array_values($set), $id]);
        foreach ($notes as $n) note_change($id, 'change', $n, $author);
    }
}
function ids(array $in): array {
    $ids = array_values(array_unique(array_filter(is_array($in['ids'] ?? null) ? $in['ids'] : [], fn($i) => is_int($i) && $i > 0)));
    if (!$ids || count($ids) > 500) fail('Choose between 1 and 500 leads.');
    return $ids;
}

switch ($do) {
    case 'add':
        $f = clean_fields($in, EDITABLE);
        if ($f['name'] === '') fail('Enter a name.');
        if ($f['email'] !== '' && !email_ok($f['email'])) fail('Check the email address.');
        $id = insert_lead($f + ['channel' => 'manual']);
        note_change($id, 'change', 'Added by hand', $me['name']);
        reply_json(['ok' => true, 'lead' => lead_out(lead($id))]);

    case 'save':
        $id = (int)($in['id'] ?? 0);
        db()->beginTransaction();
        change_lead($id, is_array($in['patch'] ?? null) ? $in['patch'] : [], $me['name']);
        db()->commit();
        reply_json(['ok' => true, 'lead' => lead_out(lead($id)), 'history' => history($id)]);

    case 'bulk':
        $ids = ids($in);
        $patch = array_intersect_key(is_array($in['patch'] ?? null) ? $in['patch'] : [], array_flip(['stage', 'priority', 'follow_up', 'owner_id']));
        if (!$patch) fail('Choose what to change.');
        db()->beginTransaction();   // all of them change, or none
        foreach ($ids as $id) change_lead($id, $patch, $me['name']);
        db()->commit();
        reply_json(['ok' => true, 'leads' => array_map(fn($id) => lead_out(lead($id)), $ids)]);

    case 'bulk_delete':
        $ids = ids($in);
        q('DELETE FROM crm_leads WHERE id IN (' . implode(',', $ids) . ')');   // whole numbers, checked in ids()
        audit('Deleted ' . count($ids) . ' leads', $me['name']);
        reply_json(['ok' => true]);

    case 'prefs':   // this person's dashboard and saved views
        $p = $in['prefs'] ?? null;
        if (!is_array($p) || strlen((string)json_encode($p, JSON_UNESCAPED_UNICODE)) > 30000) fail('That is too much to save. Remove a widget or a view first.');
        set_setting('ui:' . $me['id'], $p);
        reply_json(['ok' => true]);

    case 'alerts':
        $to = array_values(array_unique(array_filter(array_map(fn($e) => clean_text($e, 254), is_array($in['to'] ?? null) ? $in['to'] : []))));
        if (count($to) > ALERT_MAX) fail('Use up to ' . ALERT_MAX . ' addresses.');
        foreach ($to as $e) if (!mail_ok($e)) fail("Check this address: $e");
        if (!empty($in['on']) && !$to) fail('Add at least one address.');
        set_setting('alerts', ['on' => !empty($in['on']), 'to' => $to]);
        audit('Email alerts changed', $me['name']);
        reply_json(['ok' => true, 'alerts' => alerts()]);

    case 'alert_test':
        if (!allow('alert-test:' . $me['id'], 5, 15)) fail('Too many tests. Wait 15 minutes.', 429);
        $to = alerts()['to'];
        if (!$to) fail('Save at least one address first.');
        $failed = send_alert(['id' => 0, 'name' => 'Asha Rao', 'company' => 'Sample Bakery', 'email' => '', 'phone' => '', 'reply_by' => 'WhatsApp', 'service' => 'Website Development',
            'budget' => 'Not sure yet', 'timeline' => 'Within a month', 'source' => 'Google', 'channel' => 'form', 'source_page' => 'contact.html', 'created_at' => now(),
            'details' => 'This is made-up text. In a real alert, the customer’s own words appear here, with buttons to call, email or WhatsApp them.'], $to, true);
        if ($failed) fail('The mail server refused: ' . implode(', ', $failed), 502);
        reply_json(['ok' => true, 'alerts' => alerts()]);

    case 'note':
        $id = (int)($in['id'] ?? 0);
        lead($id);
        $body = clean_text($in['body'] ?? '', 4000, true);
        if ($body === '') fail('Write a note first.');
        note_change($id, 'note', $body, $me['name']);
        reply_json(['ok' => true, 'history' => history($id)]);

    case 'delete':
        $id = (int)($in['id'] ?? 0);
        lead($id);
        q('DELETE FROM crm_leads WHERE id = ?', [$id]);
        audit("Deleted lead $id", $me['name']);   // no personal details kept
        reply_json(['ok' => true]);

    case 'import':
        $rows = $in['rows'] ?? null;
        if (!is_array($rows) || count($rows) > 500) fail('Unknown request.', 400);
        $stage = in_array($in['stage'] ?? '', STAGES, true) ? $in['stage'] : 'New';
        $added = $same = $bad = 0;
        db()->beginTransaction();
        foreach ($rows as $r) {
            if (!is_array($r)) { $bad++; continue; }
            $f = clean_fields($r, array_keys(FIELD_MAX));
            $when = clean_text($r['created_at'] ?? '', 19);
            $t = DateTime::createFromFormat('!Y-m-d H:i:s', $when);
            if (!$t || $t->format('Y-m-d H:i:s') !== $when) $when = '';
            if ($f['name'] === '' && $f['email'] === '') { $bad++; continue; }
            if ($f['name'] === '') $f['name'] = $f['email'];
            $hash = hash('sha256', json_encode([$when, mb_strtolower($f['email']), $f['name'], $f['phone'], $f['details']]));
            if (q('SELECT 1 FROM crm_leads WHERE import_hash = ?', [$hash])->fetch()) { $same++; continue; }
            insert_lead($f + ['channel' => 'import', 'stage' => $stage, 'stage_at' => now(), 'created_at' => $when ?: now(), 'import_hash' => $hash]);
            $added++;
        }
        audit("Imported $added leads", $me['name']);
        db()->commit();
        reply_json(['ok' => true, 'added' => $added, 'same' => $same, 'bad' => $bad]);

    case 'limits':
        $new = [];
        foreach (array_keys(LIMITS) as $s) {
            $d = $in[$s] ?? null;
            if (!is_int($d) || $d < 0 || $d > 365) fail('Enter whole days, from 0 to 365.');
            $new[$s] = $d;
        }
        q("INSERT INTO crm_settings (k, v) VALUES ('limits', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [json_encode($new)]);
        reply_json(['ok' => true, 'limits' => limits()]);

    case 'password':
        if (!allow('pw:' . $me['id'], 5, 15)) fail('Too many tries. Wait 15 minutes.', 429);
        if (!password_verify((string)($in['current'] ?? ''), $me['pass_hash'])) fail('Your current password is not right.');
        $new = (string)($in['next'] ?? '');
        if (mb_strlen($new) < 12 || strlen($new) > 72) fail('Use 12 to 72 characters.');
        q('UPDATE crm_users SET pass_hash = ?, epoch = epoch + 1 WHERE id = ?', [password_hash($new, PASSWORD_BCRYPT, ['cost' => 12]), $me['id']]);
        $_SESSION['epoch'] = (int)$me['epoch'] + 1;   // other devices are signed out, this one stays
        forget('pw:' . $me['id']);
        audit('Password changed', $me['name']);
        reply_json(['ok' => true]);
}
handle_work($do, $in, $me);
fail('Unknown request.', 404);
