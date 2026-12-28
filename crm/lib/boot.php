<?php
/* Zai Labs CRM: settings, database, sessions and shared checks.
   Real settings live in zl-crm-config.php, one folder ABOVE the website
   folder, so they are never in the website zip or on GitHub. */
declare(strict_types=1);
if (!defined('ZL_CRM')) { http_response_code(404); exit; }

date_default_timezone_set('Asia/Kolkata');
ini_set('display_errors', '0');
ini_set('log_errors', '1');

const STAGES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];
// Days a lead may wait in a stage, with no follow-up planned, before the CRM points it out. 0 means never.
const LIMITS = ['New' => 1, 'Contacted' => 4, 'Quoted' => 7];
const SCHEMA = 4;   // raise it whenever upgrade() has something new to do
const PRIORITIES = ['High', 'Normal', 'Low'];
const PROJECT_STATES = ['Active', 'On hold', 'Finished'];
const LOST_REASONS = ['Price', 'No reply', 'Chose someone else', 'Timing', 'Not a fit', 'Other'];
const FIELD_MAX = ['name' => 100, 'company' => 120, 'email' => 254, 'phone' => 30, 'service' => 80, 'details' => 5000,
    'budget' => 60, 'timeline' => 60, 'reply_by' => 30, 'source' => 150, 'source_page' => 80];

/* ---------- settings and database ---------- */
function config_file(): string { return getenv('ZL_CRM_CONFIG') ?: dirname(__DIR__, 3) . '/zl-crm-config.php'; }
function config(): ?array {
    static $cfg = false;
    if ($cfg !== false) return $cfg;
    $file = config_file();
    $cfg = is_file($file) ? require $file : null;
    if (!is_array($cfg) || empty($cfg['db_name']) || empty($cfg['db_user']) || strlen($cfg['secret'] ?? '') < 24) $cfg = null;
    return $cfg;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = config();
    if (!$c) throw new RuntimeException('CRM settings are missing.');
    $dsn = 'mysql:host=' . ($c['db_host'] ?? 'localhost') . ';port=' . (int)($c['db_port'] ?? 3306) . ';dbname=' . $c['db_name'] . ';charset=utf8mb4';
    $pdo = new PDO($dsn, $c['db_user'], $c['db_pass'] ?? '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function q(string $sql, array $args = []): PDOStatement {
    $st = db()->prepare($sql);
    $st->execute($args);
    return $st;
}

function schema(): array {
    $end = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    return [
        'crm_users' => 'CREATE TABLE IF NOT EXISTS crm_users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, email VARCHAR(190) NOT NULL UNIQUE, name VARCHAR(100) NOT NULL,
            pass_hash VARCHAR(255) NOT NULL, totp VARCHAR(255) NULL, totp_last BIGINT NOT NULL DEFAULT 0,
            epoch INT NOT NULL DEFAULT 1, role VARCHAR(10) NOT NULL DEFAULT "owner", active TINYINT NOT NULL DEFAULT 1,
            invite_hash CHAR(64) NULL, invite_until DATETIME NULL, created_at DATETIME NOT NULL)' . $end,
        'crm_codes' => 'CREATE TABLE IF NOT EXISTS crm_codes (
            user_id INT UNSIGNED NOT NULL, hash CHAR(64) NOT NULL, PRIMARY KEY (user_id, hash))' . $end,
        'crm_hits' => 'CREATE TABLE IF NOT EXISTS crm_hits (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, k CHAR(64) NOT NULL, at INT UNSIGNED NOT NULL, KEY k_at (k, at), KEY at (at))' . $end,
        'crm_leads' => 'CREATE TABLE IF NOT EXISTS crm_leads (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, company VARCHAR(120) NOT NULL DEFAULT "",
            email VARCHAR(254) NOT NULL DEFAULT "", phone VARCHAR(30) NOT NULL DEFAULT "", service VARCHAR(80) NOT NULL DEFAULT "",
            details TEXT NOT NULL, budget VARCHAR(60) NOT NULL DEFAULT "", timeline VARCHAR(60) NOT NULL DEFAULT "",
            reply_by VARCHAR(30) NOT NULL DEFAULT "", source VARCHAR(150) NOT NULL DEFAULT "", source_page VARCHAR(80) NOT NULL DEFAULT "",
            channel VARCHAR(20) NOT NULL DEFAULT "form", stage VARCHAR(20) NOT NULL DEFAULT "New", priority VARCHAR(10) NOT NULL DEFAULT "Normal",
            lost_reason VARCHAR(40) NOT NULL DEFAULT "", owner_id INT UNSIGNED NULL,
            project VARCHAR(20) NOT NULL DEFAULT "Active", deadline DATE NULL, amount DECIMAL(12,2) NULL,
            follow_up DATE NULL, stage_at DATETIME NULL, import_hash CHAR(64) NULL UNIQUE, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
            KEY created (created_at))' . $end,
        'crm_history' => 'CREATE TABLE IF NOT EXISTS crm_history (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, lead_id INT UNSIGNED NOT NULL, kind VARCHAR(10) NOT NULL,
            body TEXT NOT NULL, author VARCHAR(100) NOT NULL DEFAULT "", created_at DATETIME NOT NULL, KEY lead (lead_id),
            CONSTRAINT crm_history_lead FOREIGN KEY (lead_id) REFERENCES crm_leads (id) ON DELETE CASCADE)' . $end,
        'crm_docs' => 'CREATE TABLE IF NOT EXISTS crm_docs (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, lead_id INT UNSIGNED NULL, kind VARCHAR(10) NOT NULL, fy CHAR(5) NOT NULL, seq INT UNSIGNED NOT NULL,
            number VARCHAR(30) NOT NULL, token CHAR(40) NOT NULL UNIQUE, status VARCHAR(12) NOT NULL, body MEDIUMTEXT NOT NULL, total DECIMAL(12,2) NOT NULL,
            paid DECIMAL(12,2) NOT NULL DEFAULT 0, issued DATE NOT NULL, due DATE NULL, payments TEXT NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL,
            UNIQUE KEY number_once (kind, fy, seq), KEY lead (lead_id),
            CONSTRAINT crm_docs_lead FOREIGN KEY (lead_id) REFERENCES crm_leads (id) ON DELETE SET NULL)' . $end,
        'crm_tasks' => 'CREATE TABLE IF NOT EXISTS crm_tasks (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, lead_id INT UNSIGNED NOT NULL, title VARCHAR(200) NOT NULL, due DATE NULL, owner_id INT UNSIGNED NULL,
            done_at DATETIME NULL, created_at DATETIME NOT NULL, KEY lead (lead_id),
            CONSTRAINT crm_tasks_lead FOREIGN KEY (lead_id) REFERENCES crm_leads (id) ON DELETE CASCADE)' . $end,
        'crm_log' => 'CREATE TABLE IF NOT EXISTS crm_log (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, author VARCHAR(100) NOT NULL DEFAULT "", body VARCHAR(255) NOT NULL, created_at DATETIME NOT NULL)' . $end,
        'crm_settings' => 'CREATE TABLE IF NOT EXISTS crm_settings (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, k VARCHAR(40) NOT NULL UNIQUE, v TEXT NOT NULL)' . $end,
    ];
}
function install(): void { foreach (schema() as $sql) db()->exec($sql); }
/** Brings a database made by an older version of the CRM up to date. Does nothing when it already is. */
function upgrade(): void {
    $has = fn(string $c, string $t = 'crm_leads') => (bool)q('SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [$t, $c])->fetch();
    if (!q("SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'crm_settings'")->fetch()) db()->exec(schema()['crm_settings']);
    if (setting('schema') === SCHEMA) return;
    $add = function (string $c, string $how, string $t = 'crm_leads') use ($has): bool {
        if ($has($c, $t)) return false;
        try { db()->exec("ALTER TABLE $t ADD COLUMN $c $how"); }
        catch (PDOException $e) {
            if ($has($c, $t)) return false;   // another request added it a moment ago
            throw $e;
        }
        return true;
    };
    $add('priority', "VARCHAR(10) NOT NULL DEFAULT 'Normal' AFTER stage");
    $add('lost_reason', "VARCHAR(40) NOT NULL DEFAULT '' AFTER priority");
    $add('owner_id', 'INT UNSIGNED NULL AFTER lost_reason');
    $add('project', "VARCHAR(20) NOT NULL DEFAULT 'Active' AFTER owner_id");
    $add('deadline', 'DATE NULL AFTER project');
    $add('role', "VARCHAR(10) NOT NULL DEFAULT 'owner' AFTER epoch", 'crm_users');   // whoever is here already is an owner
    $add('active', 'TINYINT NOT NULL DEFAULT 1 AFTER role', 'crm_users');
    $add('invite_hash', 'CHAR(64) NULL AFTER active', 'crm_users');
    $add('invite_until', 'DATETIME NULL AFTER invite_hash', 'crm_users');
    foreach (['crm_docs', 'crm_tasks'] as $t) db()->exec(schema()[$t]);
    if ($add('stage_at', 'DATETIME NULL AFTER follow_up')) q("UPDATE crm_leads l SET stage_at = (SELECT MAX(h.created_at) FROM crm_history h WHERE h.lead_id = l.id AND h.kind = 'change' AND h.body LIKE 'Moved from %')");
    set_setting('schema', SCHEMA);
}
function setting(string $k): mixed {
    return json_decode((string)q('SELECT v FROM crm_settings WHERE k = ?', [$k])->fetchColumn(), true);
}
function set_setting(string $k, mixed $v): void {
    q('INSERT INTO crm_settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [$k, json_encode($v, JSON_UNESCAPED_UNICODE)]);
}

function limits(): array {
    $saved = json_decode((string)q("SELECT v FROM crm_settings WHERE k = 'limits'")->fetchColumn(), true);
    return array_merge(LIMITS, array_intersect_key(is_array($saved) ? $saved : [], LIMITS));
}

function now(): string { return date('Y-m-d H:i:s'); }
function audit(string $body, string $author = ''): void {
    q('INSERT INTO crm_log (author, body, created_at) VALUES (?, ?, ?)', [$author, $body, now()]);
}

/* ---------- limits on repeated attempts ---------- */
function hit_key(string $key): string { return hash_hmac('sha256', 'hit:' . $key, config()['secret']); }
/** Counts this attempt first, then checks, so parallel requests cannot slip through. */
function allow(string $key, int $max, int $minutes): bool {
    if (random_int(1, 50) === 1) q('DELETE FROM crm_hits WHERE at < ?', [time() - 86400]);
    $k = hit_key($key);
    q('INSERT INTO crm_hits (k, at) VALUES (?, ?)', [$k, time()]);
    return (int)q('SELECT COUNT(*) FROM crm_hits WHERE k = ? AND at > ?', [$k, time() - $minutes * 60])->fetchColumn() <= $max;
}
function forget(string $key): void { q('DELETE FROM crm_hits WHERE k = ?', [hit_key($key)]); }
function ip(): string { return $_SERVER['REMOTE_ADDR'] ?? ''; }

/* ---------- sessions ---------- */
function is_local(): bool { return in_array(ip(), ['127.0.0.1', '::1'], true); }
function is_https(): bool {
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}
function start_session(): void {
    if (!is_https() && !is_local()) { http_response_code(403); exit('Please use https.'); }
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', '43200');
    session_name('zlcrm');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/crm/', 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
    // Signed out after 2 hours without use, or 12 hours in total
    if (isset($_SESSION['uid']) && (time() - ($_SESSION['seen'] ?? 0) > 7200 || time() - ($_SESSION['since'] ?? 0) > 43200)) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    // A half-finished sign-in lasts 10 minutes
    if (isset($_SESSION['pending']) && time() - ($_SESSION['pending_at'] ?? 0) > 600) unset($_SESSION['pending'], $_SESSION['new_totp']);
    $_SESSION['seen'] = time();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}
function csrf_ok(?string $token): bool { return is_string($token) && hash_equals($_SESSION['csrf'] ?? '', $token); }
function current_user(): ?array {
    if (empty($_SESSION['uid'])) return null;
    $u = q('SELECT * FROM crm_users WHERE id = ?', [$_SESSION['uid']])->fetch();
    return $u && (int)$u['epoch'] === (int)$_SESSION['epoch'] && ($u['active'] ?? 1) ? $u : null;
}
function sign_in(array $u): void {
    session_regenerate_id(true);
    $_SESSION = ['uid' => (int)$u['id'], 'epoch' => (int)$u['epoch'], 'since' => time(), 'seen' => time(), 'csrf' => bin2hex(random_bytes(32))];
}
function sign_out(): void {
    $_SESSION = [];
    session_regenerate_id(true);
}

function headers_private(): void {
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
}

/* ---------- two-step codes (RFC 6238, works with any authenticator app) ---------- */
function crypt_key(): string { return hash('sha256', 'totp:' . config()['secret'], true); }
function seal(string $plain): string {
    $iv = random_bytes(12);
    $out = openssl_encrypt($plain, 'aes-256-gcm', crypt_key(), OPENSSL_RAW_DATA, $iv, $tag);
    return base64_encode($iv . $tag . $out);
}
function unseal(string $box): ?string {
    $raw = base64_decode($box, true);
    if ($raw === false || strlen($raw) < 29) return null;
    $out = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', crypt_key(), OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16));
    return $out === false ? null : $out;
}
function base32(string $bin): string {
    $bits = '';
    foreach (str_split($bin) as $c) $bits .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
    $out = '';
    foreach (str_split($bits, 5) as $b) $out .= 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[bindec(str_pad($b, 5, '0'))];
    return $out;
}
function totp(string $key, int $step): string {
    $h = hash_hmac('sha1', pack('J', $step), $key, true);
    $o = ord($h[19]) & 15;
    return str_pad((string)((unpack('N', substr($h, $o, 4))[1] & 0x7fffffff) % 1000000), 6, '0', STR_PAD_LEFT);
}
/** The matching time step, or 0. */
function totp_match(string $key, string $code): int {
    $t = intdiv(time(), 30);
    foreach ([$t, $t - 1, $t + 1] as $s) if (hash_equals(totp($key, $s), $code)) return $s;
    return 0;
}

/* ---------- lead values ---------- */
function clean_text(mixed $v, int $max, bool $lines = false): string {
    if (!is_scalar($v)) return '';
    $v = mb_scrub((string)$v, 'UTF-8');
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace($lines ? '/[^\P{C}\n\t]/u' : '/\p{C}+/u', $lines ? '' : ' ', $v) ?? '';
    return mb_substr(trim($v), 0, $max);
}
function clean_fields(array $in, array $keys): array {
    $out = [];
    foreach ($keys as $k) $out[$k] = clean_text($in[$k] ?? '', FIELD_MAX[$k], $k === 'details');
    return $out;
}
function email_ok(string $e): bool { return (bool)preg_match('/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/', $e); }
function valid_date(string $d): bool {
    $x = DateTime::createFromFormat('!Y-m-d', $d);
    return $x && $x->format('Y-m-d') === $d;
}
function lead_out(array $r): array {
    return ['id' => (int)$r['id'], 'amount' => $r['amount'] === null ? null : (float)$r['amount'], 'follow_up' => $r['follow_up'] ?? '', 'stage_at' => $r['stage_at'] ?? $r['created_at'],
        'owner_id' => $r['owner_id'] === null ? null : (int)$r['owner_id'], 'project' => $r['project'], 'deadline' => $r['deadline'] ?? '']
        + array_intersect_key($r, array_flip(['name', 'company', 'email', 'phone', 'service', 'details', 'budget', 'timeline', 'reply_by',
            'source', 'source_page', 'channel', 'stage', 'priority', 'lost_reason', 'created_at']));
}
function insert_lead(array $f): int {
    $f += ['channel' => 'form', 'stage' => 'New', 'created_at' => now(), 'updated_at' => now()];
    $cols = array_keys($f);   // keys come from this code, never from the request
    q('INSERT INTO crm_leads (' . implode(',', $cols) . ') VALUES (' . implode(',', array_fill(0, count($cols), '?')) . ')', array_values($f));
    return (int)db()->lastInsertId();
}

function send_json(array $out, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
}
function reply_json(array $out, int $status = 200): never { send_json($out, $status); exit; }

/* ---------- backup: leads and history as SQL that phpMyAdmin can import ---------- */
function backup_sql(callable $write): void {
    $write("-- Zai Labs CRM backup, " . now() . "\n-- Restore: phpMyAdmin, choose the database, Import, choose this file.\nSET NAMES utf8mb4;\n");
    foreach (['crm_leads', 'crm_history', 'crm_docs', 'crm_tasks', 'crm_log', 'crm_settings'] as $t) {
        $write(schema()[$t] . ";\n");
        $last = 0;
        do {
            $rows = q("SELECT * FROM $t WHERE id > ? ORDER BY id LIMIT 500", [$last])->fetchAll();
            foreach ($rows as $r) {
                $last = (int)$r['id'];
                $vals = array_map(fn($v) => $v === null ? 'NULL' : db()->quote((string)$v), array_values($r));
                $write("INSERT IGNORE INTO $t (" . implode(',', array_keys($r)) . ') VALUES (' . implode(',', $vals) . ");\n");
            }
        } while (count($rows) === 500);
    }
}
