<?php
/* Zai Labs CRM: first-time setup, sign-in, two-step codes, and the app page. */
declare(strict_types=1);
define('ZL_CRM', 1);
require __DIR__ . '/lib/boot.php';

const VER = '20270114';
headers_private();
header('Content-Type: text/html; charset=UTF-8');

function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function page(string $title, string $body, bool $app = false): never {
    $v = VER;
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>' . h($title) . ' — Zai Labs CRM</title><meta name="robots" content="noindex, nofollow">'
        . ($app ? '<meta name="csrf" content="' . h($_SESSION['csrf']) . '">' : '')
        . '<link rel="icon" href="../assets/favicon-32.png" sizes="32x32"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
        . '<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">'
        . '<link rel="stylesheet" href="../css/crm.css?v=' . $v . '"><script src="../js/crm-theme.js?v=' . $v . '"></script></head><body class="crm-page">' . $body
        . ($app ? '<script src="../js/crm-eye.js?v=' . $v . '"></script><script src="../js/crm-dash.js?v=' . $v . '"></script><script src="../js/crm-work.js?v=' . $v . '"></script><script src="../js/crm.js?v=' . $v . '"></script><script src="app.js?v=' . $v . '"></script>' : '<script src="../js/crm-eye.js?v=' . $v . '"></script>') . '</body></html>';
    exit;
}
function card(string $title, string $inner, string $error = ''): never {
    page($title, '<main class="crm-door"><p class="crm-brand">Zai Labs CRM</p><h1>' . h($title) . '</h1>'
        . ($error ? '<p class="crm-alert" role="alert">' . h($error) . '</p>' : '') . $inner . '</main>');
}
function form(string $step, string $fields, string $button): string {
    return '<form method="post" class="crm-form"><input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '"><input type="hidden" name="step" value="' . $step . '">'
        . $fields . '<button class="crm-btn is-main">' . $button . '</button></form>';
}
function field(string $name, string $label, string $attrs = '', string $hint = ''): string {
    return '<div><label for="' . $name . '">' . $label . '</label>' . ($hint ? '<p class="crm-hint" id="' . $name . '-hint">' . $hint . '</p>' : '')
        . '<input id="' . $name . '" name="' . $name . '" required ' . ($hint ? 'aria-describedby="' . $name . '-hint" ' : '') . $attrs . '></div>';
}
function input(string $k): string { return is_string($_POST[$k] ?? null) ? $_POST[$k] : ''; }
function go(): never { header('Location: ./', true, 303); exit; }

set_exception_handler(function (Throwable $e) {
    error_log('[zl-crm] ' . $e->getMessage());
    http_response_code(500);
    card('The CRM is not available', '<p>It could not reach its database. Check the database name, user and password in zl-crm-config.php, then reload.</p>');
});

if (!config()) {
    http_response_code(503);
    card('Setup is not finished', '<p>The settings file is missing or incomplete. Follow the steps in CRM-SETUP.md.</p>');
}
start_session();

try { $users = (int)q('SELECT COUNT(*) FROM crm_users')->fetchColumn(); }
catch (PDOException $e) {
    if ($e->getCode() !== '42S02') throw $e;   // 42S02: the tables do not exist yet
    install();
    $users = 0;
}

$posted = $_SERVER['REQUEST_METHOD'] === 'POST';
$step = input('step');
$error = '';
if ($posted && !csrf_ok(input('csrf'))) { $posted = false; $error = 'This page was open too long. Please try again.'; }

/* ---------- first account, or a reset switched on in the settings file ---------- */
$reset = $users > 0 && !empty(config()['allow_reset']);
if ($users === 0 || $reset) {
    if ($posted && $step === 'setup') {
        $email = mb_strtolower(trim(input('email')));
        $name = clean_text(input('name'), 100);
        $pass = input('password');
        if (!allow('setup:' . ip(), 10, 15)) $error = 'Too many tries. Wait 15 minutes.';
        elseif (!hash_equals(config()['secret'], input('secret'))) $error = 'The secret does not match the one in zl-crm-config.php.';
        elseif (!email_ok($email) || strlen($email) > 190) $error = 'Check the email address.';
        elseif (!$reset && $name === '') $error = 'Enter your name.';
        elseif (mb_strlen($pass) < 12 || strlen($pass) > 72) $error = 'Use a password of 12 to 72 characters.';
        else {
            $hash = password_hash($pass, PASSWORD_BCRYPT, ['cost' => 12]);
            if ($reset) {
                $u = q('SELECT * FROM crm_users WHERE email = ?', [$email])->fetch();
                if (!$u) $error = 'No account uses that email address.';
                else {
                    q('UPDATE crm_users SET pass_hash = ?, totp = NULL, totp_last = 0, epoch = epoch + 1 WHERE id = ?', [$hash, $u['id']]);
                    q('DELETE FROM crm_codes WHERE user_id = ?', [$u['id']]);
                    foreach (['login:' . $email . ip(), 'login:' . $email, 'code:' . $u['id']] as $k) forget($k);
                    audit('Account reset', $u['name']);
                    card('Password changed', '<p>Now set <code>allow_reset</code> back to <code>false</code> in zl-crm-config.php. You can sign in after that.</p>');
                }
            } else {
                q('INSERT INTO crm_users (email, name, pass_hash, created_at) VALUES (?, ?, ?, ?)', [$email, $name, $hash, now()]);
                audit('Account created', $name);
                go();
            }
        }
    }
    card($reset ? 'Reset your account' : 'Create your account', form('setup',
        field('secret', 'Secret from zl-crm-config.php', 'type="password" autocomplete="off"')
        . ($reset ? '' : field('name', 'Your name', 'maxlength="100" autocomplete="name" value="' . h(input('name')) . '"'))
        . field('email', 'Email', 'type="email" maxlength="190" autocomplete="username" value="' . h(input('email')) . '"')
        . field('password', $reset ? 'New password' : 'Password', 'type="password" minlength="12" maxlength="72" autocomplete="new-password"', 'At least 12 characters. Use one you use nowhere else.'),
        $reset ? 'Change password' : 'Create account'), $error);
}

/* ---------- a link from the owner: choose your own password ---------- */
$link = $posted && $step === 'invite' ? input('invite') : (is_string($_GET['invite'] ?? null) ? $_GET['invite'] : '');
if ($link !== '') {
    upgrade();
    if (!allow('invite:' . ip(), 20, 15)) card('Too many tries', '<p>Wait 15 minutes, then open the link again.</p>');
    $u = q('SELECT * FROM crm_users WHERE invite_hash = ? AND invite_until > ? AND active = 1', [hash('sha256', $link), now()])->fetch();
    if (!$u) card('This link no longer works', '<p>It may have been used already, or it is older than 7 days. Ask for a new one.</p><p><a href="./">Go to sign-in</a></p>');
    if ($posted && $step === 'invite') {
        $pass = input('password');
        if (mb_strlen($pass) < 12 || strlen($pass) > 72) $error = 'Use a password of 12 to 72 characters.';
        else {
            q('UPDATE crm_users SET pass_hash = ?, invite_hash = NULL, invite_until = NULL, epoch = epoch + 1 WHERE id = ?', [password_hash($pass, PASSWORD_BCRYPT, ['cost' => 12]), $u['id']]);
            forget('login:' . $u['email'] . ip());
            forget('login:' . $u['email']);
            audit('Password chosen from a link', $u['name']);
            sign_out();
            card('Your password is saved', '<p><a class="crm-btn is-main" href="./">Sign in</a></p>');
        }
    }
    card('Welcome, ' . $u['name'], '<p>Choose a password for ' . h($u['email']) . '.</p><form method="post" action="./" class="crm-form"><input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '"><input type="hidden" name="step" value="invite"><input type="hidden" name="invite" value="' . h($link) . '">'
        . field('password', 'Password', 'type="password" minlength="12" maxlength="72" autocomplete="new-password"', 'At least 12 characters. Use one you use nowhere else.') . '<button class="crm-btn is-main">Save password</button></form>', $error);
}

$me = current_user();
if ($me && $posted && $step === 'signout') { sign_out(); go(); }

/* ---------- the app ---------- */
if ($me) {
    if (!empty($_SESSION['show_codes'])) {
        $codes = $_SESSION['show_codes'];
        if ($posted && $step === 'saved') { unset($_SESSION['show_codes']); go(); }
        card('Save your recovery codes', '<p>Each code signs you in once if you lose your phone. Keep them somewhere safe, not on this computer only. They are not shown again.</p><ul class="crm-codes"><li>'
            . implode('</li><li>', array_map('h', $codes)) . '</li></ul>' . form('saved', '', 'I have saved them'));
    }
    page('Leads', '<div id="crm" data-user="' . h($me['name']) . '"><p class="crm-loading">Loading your leads…</p></div><noscript>The CRM needs JavaScript.</noscript>'
        . '<form method="post" id="signout" hidden><input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '"><input type="hidden" name="step" value="signout"></form>', true);
}

/* ---------- step 2: the code from the phone ---------- */
if (!empty($_SESSION['pending'])) {
    $u = q('SELECT * FROM crm_users WHERE id = ?', [$_SESSION['pending']])->fetch();
    if (!$u || ($posted && $step === 'cancel')) { sign_out(); go(); }
    // The password was right. With 'two_step' => false in the settings file, that is enough.
    if ((config()['two_step'] ?? true) === false) {
        forget('login:' . $u['email'] . ip());
        forget('login:' . $u['email']);
        sign_in($u);
        audit('Signed in without two-step', $u['name']);
        go();
    }
    $code = strtoupper(preg_replace('/[\s-]/', '', input('code')));

    if ($u['totp'] === null) {
        $_SESSION['new_totp'] ??= bin2hex(random_bytes(20));
        $key = hex2bin($_SESSION['new_totp']);
        if ($posted && $step === 'enrol') {
            if (!allow('code:' . $u['id'], 8, 15)) $error = 'Too many tries. Wait 15 minutes.';
            elseif (!($s = totp_match($key, $code))) $error = 'That code did not match. Check that your phone sets its time automatically, then try the newest code.';
            else {
                $codes = [];
                for ($i = 0; $i < 8; $i++) $codes[] = substr(base32(random_bytes(10)), 0, 10);
                db()->beginTransaction();
                q('UPDATE crm_users SET totp = ?, totp_last = ? WHERE id = ?', [seal($key), $s, $u['id']]);
                q('DELETE FROM crm_codes WHERE user_id = ?', [$u['id']]);
                foreach ($codes as $c) q('INSERT INTO crm_codes (user_id, hash) VALUES (?, ?)', [$u['id'], hash_hmac('sha256', $c, config()['secret'])]);
                db()->commit();
                forget('code:' . $u['id']);
                sign_in($u);
                $_SESSION['show_codes'] = array_map(fn($c) => substr($c, 0, 5) . '-' . substr($c, 5), $codes);
                audit('Two-step sign-in switched on', $u['name']);
                go();
            }
        }
        $b32 = base32($key);
        $uri = 'otpauth://totp/' . rawurlencode('Zai Labs CRM:' . $u['email']) . '?secret=' . $b32 . '&issuer=' . rawurlencode('Zai Labs CRM');
        card('Set up two-step sign-in', '<p>Open an authenticator app, such as Google Authenticator, and choose “Enter a setup key”. Any account name will do.</p><p class="crm-key">'
            . trim(chunk_split($b32, 4, ' ')) . '</p><p>On your phone now? <a href="' . h($uri) . '">Add it to your authenticator app</a>.</p>'
            . form('enrol', field('code', '6-digit code from the app', 'inputmode="numeric" autocomplete="one-time-code" maxlength="7" autofocus'), 'Turn it on'), $error);
    }

    if ($posted && $step === 'code') {
        $key = unseal($u['totp']);
        if (!allow('code:' . $u['id'], 8, 15)) $error = 'Too many tries. Wait 15 minutes.';
        else {
            $ok = false;
            if (strlen($code) === 6 && $key !== null && ($s = totp_match($key, $code))) {
                // Each code works once, even if two people send it together
                $ok = q('UPDATE crm_users SET totp_last = ? WHERE id = ? AND totp_last < ?', [$s, $u['id'], $s])->rowCount() === 1;
            } elseif (strlen($code) === 10) {
                $ok = q('DELETE FROM crm_codes WHERE user_id = ? AND hash = ?', [$u['id'], hash_hmac('sha256', $code, config()['secret'])])->rowCount() === 1;
                if ($ok) audit('Signed in with a recovery code', $u['name']);
            }
            if ($ok) {
                forget('code:' . $u['id']);
                forget('login:' . $u['email'] . ip());
                forget('login:' . $u['email']);
                sign_in($u);
                audit('Signed in', $u['name']);
                go();
            }
            $error = 'That code did not work. Wait for a new one and try again.';
        }
    }
    card('Enter your code', form('code', field('code', 'Code from your authenticator app', 'autocomplete="one-time-code" maxlength="14" autofocus', 'Lost your phone? Use a recovery code.'), 'Sign in')
        . '<form method="post"><input type="hidden" name="csrf" value="' . h($_SESSION['csrf']) . '"><input type="hidden" name="step" value="cancel"><button class="crm-btn">Use another account</button></form>', $error);
}

/* ---------- step 1: email and password ---------- */
if ($posted && $step === 'login') {
    $email = mb_strtolower(trim(input('email')));
    $here = allow('login:' . $email . ip(), 6, 15);
    $all = allow('login:' . $email, 40, 15);
    $net = allow('login-ip:' . ip(), 60, 15);
    if (!$here || !$all || !$net) $error = 'Too many tries. Wait 15 minutes.';
    else {
        $u = q('SELECT * FROM crm_users WHERE email = ?', [$email])->fetch();
        // Checking a dummy hash keeps the reply time the same for unknown emails
        $ok = password_verify(input('password'), ($u['pass_hash'] ?? '') ?: '$2y$12$EEDGmGa5KpxXvD81wVJhOO.wXel8KxI1wS5Klzrtb/uGXWgUoYxrK');
        if ($u && $ok && $u['pass_hash'] !== '' && ($u['active'] ?? 1)) {
            session_regenerate_id(true);
            $_SESSION['pending'] = (int)$u['id'];
            $_SESSION['pending_at'] = time();
            go();
        }
        $error = 'That email and password do not match.';
    }
}
card('Sign in', form('login', field('email', 'Email', 'type="email" autocomplete="username" autofocus value="' . h(input('email')) . '"')
    . field('password', 'Password', 'type="password" maxlength="72" autocomplete="current-password"'), 'Continue'), $error);
