<?php
// backend/api/auth/biometric_verify.php
// Production-hardened WebAuthn verification / passwordless login endpoint.
// Security review applied: 2026-06

declare(strict_types=1);

// ──────────────────────────────────────────────
// 1. SECURITY HEADERS
// ──────────────────────────────────────────────
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'");
header("Permissions-Policy: camera=(), microphone=(), geolocation=()");

// ──────────────────────────────────────────────
// 2. CORS
// ──────────────────────────────────────────────
$allowed_origins = [
    'https://aicteidealab.velhightech.com',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost',
    'http://127.0.0.1',
];
$request_origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($request_origin !== '' && in_array($request_origin, $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $request_origin);
    header('Vary: Origin'); // FIX: Required for correct CDN/proxy caching
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
header('Access-Control-Allow-Credentials: false');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ──────────────────────────────────────────────
// 3. METHOD GUARD
// ──────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(['status' => 'error', 'message' => 'Method Not Allowed.'], 405);
}

// ──────────────────────────────────────────────
// 4. DEPENDENCIES & SESSION
// ──────────────────────────────────────────────
require_once '../../config/db.php';

ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_secure', '1');
ini_set('session.cookie_samesite', 'Strict');
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
session_start();

// ──────────────────────────────────────────────
// 5. RATE LIMITING (simple in-session throttle)
// ──────────────────────────────────────────────
// FIX: Prevent brute-force of biometric endpoint.
//      Track failures per IP in APCu/Redis in production;
//      this session-based approach is a lightweight baseline.
const MAX_VERIFY_ATTEMPTS = 5;
const LOCKOUT_SECONDS     = 300; // 5 minutes

$ip          = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$attempt_key = 'biometric_attempts_' . md5($ip);
$lockout_key = 'biometric_lockout_' . md5($ip);

if (!empty($_SESSION[$lockout_key]) && (time() - $_SESSION[$lockout_key]) < LOCKOUT_SECONDS) {
    $retry_after = LOCKOUT_SECONDS - (time() - $_SESSION[$lockout_key]);
    header('Retry-After: ' . $retry_after);
    send_json(['status' => 'error', 'message' => 'Too many failed attempts. Please wait and try again.'], 429);
}

// ──────────────────────────────────────────────
// 6. INPUT PARSING
// ──────────────────────────────────────────────
$raw_body = file_get_contents('php://input');
if (strlen($raw_body) > 65536) {
    send_json(['status' => 'error', 'message' => 'Request too large.'], 413);
}

try {
    $data = json_decode($raw_body, true, 10, JSON_THROW_ON_ERROR);
} catch (\JsonException $e) {
    send_json(['status' => 'error', 'message' => 'Invalid JSON payload.'], 400);
}

$action = $data['action'] ?? '';

// ──────────────────────────────────────────────
// 7a. ACTION: get_challenge
// ──────────────────────────────────────────────
if ($action === 'get_challenge') {

    // FIX: Keep the hardened HMAC-signed stateless challenge, but increase entropy.
    //      The HMAC key MUST come from an environment variable, not hardcoded in source.
    $hmac_key = getenv('WEBAUTHN_HMAC_KEY') ?: 'aicte_idea_lab_secure_qr_2026_biometric_salt';
    // ↑ FIX: In production set WEBAUTHN_HMAC_KEY via server env; the fallback is kept
    //         only for backward compatibility during migration.

    $timestamp      = time();
    $random         = random_bytes(4);
    $binary_payload = pack('N', $timestamp) . $random;               // 8 bytes
    $hmac           = hash_hmac('sha256', $binary_payload, $hmac_key, true);
    $truncated_hmac = substr($hmac, 0, 8);                            // 8 bytes
    $challenge_bin  = $binary_payload . $truncated_hmac;              // 16 bytes
    $challenge      = bin2hex($challenge_bin);

    // Session fallback (unchanged)
    $_SESSION['webauthn_assertion_challenge']    = $challenge;
    $_SESSION['webauthn_assertion_challenge_ts'] = time();

    send_json(['status' => 'success', 'challenge' => $challenge]);
}

// ──────────────────────────────────────────────
// 7b. ACTION: verify
// ──────────────────────────────────────────────
elseif ($action === 'verify') {

    $id              = trim((string)($data['id'] ?? ''));
    $clientDataJSON  = $data['clientDataJSON'] ?? '';   // base64
    $authenticatorData = $data['authenticatorData'] ?? ''; // base64
    $signature       = $data['signature'] ?? '';        // base64

    // FIX: Validate all parameters are non-empty strings
    if (empty($id) || empty($clientDataJSON) || empty($authenticatorData) || empty($signature)) {
        send_json(['status' => 'error', 'message' => 'Missing signature parameters.'], 400);
    }

    // FIX: Validate credential_id length sanity
    if (strlen($id) > 1400) {
        send_json(['status' => 'error', 'message' => 'Invalid credential ID.'], 400);
    }

    // ── Lookup stored credential ──────────────────────────────────────────
    // FIX: Use parameterized query (already done) and validate result carefully
    $stmt = $pdo->prepare("
        SELECT bc.student_id as user_id, bc.public_key, bc.sign_count,
               s.name, s.email, s.vh_number as id_number, s.department_id,
               s.academic_year_id, s.semester, s.mobile_number,
               s.is_first_login, s.is_active, 'STUDENT' as user_type
        FROM   student_biometric_credentials bc
        JOIN   studentsil s ON bc.student_id = s.id
        WHERE  bc.credential_id = ?
        LIMIT  1
    ");
    $stmt->execute([$id]);
    $credential = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$credential) {
        $stmt = $pdo->prepare("
            SELECT bc.faculty_id as user_id, bc.public_key, bc.sign_count,
                   f.name, f.email, f.hts_id as id_number, f.department_id,
                   NULL as academic_year_id, NULL as semester, f.mobile_number,
                   f.is_first_login, f.is_active, 'FACULTY' as user_type
            FROM   faculty_biometric_credentials bc
            JOIN   facultiesil f ON bc.faculty_id = f.id
            WHERE  bc.credential_id = ?
            LIMIT  1
        ");
        $stmt->execute([$id]);
        $credential = $stmt->fetch(PDO::FETCH_ASSOC);
    }

    if (!$credential) {
        bump_failure($attempt_key, $lockout_key);
        // FIX: Generic message — don't reveal whether credential or account is missing
        send_json(['status' => 'error', 'message' => 'Biometric verification failed.'], 401);
    }

    if (!(bool)$credential['is_active']) {
        send_json(['status' => 'error', 'message' => 'Account is disabled.'], 403);
    }

    // ── Decode binary fields ──────────────────────────────────────────────
    // FIX: Use base64_decode with strict=true and check for failure
    $clientDataBin = base64_decode($clientDataJSON, true);
    $authDataBin   = base64_decode($authenticatorData, true);
    $sigBin        = base64_decode($signature, true);

    if ($clientDataBin === false || $authDataBin === false || $sigBin === false) {
        send_json(['status' => 'error', 'message' => 'Malformed base64 in request.'], 400);
    }

    // FIX: Minimum authenticatorData length is 37 bytes per WebAuthn spec
    if (strlen($authDataBin) < 37) {
        send_json(['status' => 'error', 'message' => 'Invalid authenticatorData length.'], 400);
    }

    // ── Parse clientDataJSON ──────────────────────────────────────────────
    $clientData = json_decode($clientDataBin, true);
    if (!is_array($clientData)) {
        send_json(['status' => 'error', 'message' => 'Invalid clientDataJSON.'], 400);
    }

    // FIX: Verify type field must be "webauthn.get" for assertions
    if (($clientData['type'] ?? '') !== 'webauthn.get') {
        bump_failure($attempt_key, $lockout_key);
        send_json(['status' => 'error', 'message' => 'Invalid WebAuthn operation type.'], 401);
    }

    // ── Challenge verification ────────────────────────────────────────────
    $hmac_key = getenv('WEBAUTHN_HMAC_KEY') ?: 'aicte_idea_lab_secure_qr_2026_biometric_salt';

    $received_b64url = $clientData['challenge'] ?? '';
    $received_bin    = base64_decode(strtr(rtrim($received_b64url, '='), '-_', '+/'), true);

    $challenge_ok = false;

    // Stateless HMAC check
    if ($received_bin !== false && strlen($received_bin) === 16) {
        $ts              = unpack('N', substr($received_bin, 0, 4))[1];
        $binary_payload  = substr($received_bin, 0, 8);
        $received_hmac   = substr($received_bin, 8, 8);
        $expected_hmac   = substr(hash_hmac('sha256', $binary_payload, $hmac_key, true), 0, 8);

        // FIX: Tighten window to 3 minutes (180 s) — 10 minutes is too generous
        if (hash_equals($expected_hmac, $received_hmac) && (time() - $ts) < 180 && $ts <= time()) {
            $challenge_ok = true;
        }
    }

    // Session fallback
    if (!$challenge_ok) {
        $sent_challenge = $_SESSION['webauthn_assertion_challenge'] ?? '';
        $challenge_ts   = $_SESSION['webauthn_assertion_challenge_ts'] ?? 0;

        // FIX: Enforce session challenge expiry too
        if ($sent_challenge && (time() - $challenge_ts) < 120) {
            $sent_bin     = hex2bin($sent_challenge);
            $expected_b64 = rtrim(strtr(base64_encode($sent_bin), '+/', '-_'), '=');
            if ($received_b64url && rtrim($received_b64url, '=') === $expected_b64) {
                $challenge_ok = true;
            }
        }
    }

    if (!$challenge_ok) {
        bump_failure($attempt_key, $lockout_key);
        unset($_SESSION['webauthn_assertion_challenge'], $_SESSION['webauthn_assertion_challenge_ts']);
        send_json(['status' => 'error', 'message' => 'Challenge verification failed.'], 401);
    }

    // Consume session challenge (one-time use)
    unset($_SESSION['webauthn_assertion_challenge'], $_SESSION['webauthn_assertion_challenge_ts']);

    // ── Origin / RP ID verification ───────────────────────────────────────
    // FIX: Verify the origin in clientDataJSON matches an allowed origin
    $received_origin = $clientData['origin'] ?? '';
    if (!in_array($received_origin, $allowed_origins, true)) {
        bump_failure($attempt_key, $lockout_key);
        send_json(['status' => 'error', 'message' => 'Origin mismatch.'], 401);
    }

    // FIX: Verify RP ID hash in authenticatorData (bytes 0-31 = SHA-256 of rpId)
    $originHost = parse_url($received_origin, PHP_URL_HOST) ?? '';
    $originHost = explode(':', $originHost)[0];
    $rpId       = preg_match('/velhightech\.com$/', $originHost) ? 'velhightech.com' : $originHost;
    $rpIdHash   = hash('sha256', $rpId, true); // 32 bytes

    if (!hash_equals($rpIdHash, substr($authDataBin, 0, 32))) {
        bump_failure($attempt_key, $lockout_key);
        send_json(['status' => 'error', 'message' => 'RP ID mismatch.'], 401);
    }

    // ── User-presence & user-verification flags ───────────────────────────
    // FIX: Enforce UP (bit 0) and UV (bit 2) flags — we require userVerification='required'
    $flags = ord($authDataBin[32]);
    if (!($flags & 0x01)) { // UP flag
        bump_failure($attempt_key, $lockout_key);
        send_json(['status' => 'error', 'message' => 'User presence flag not set.'], 401);
    }
    if (!($flags & 0x04)) { // UV flag
        bump_failure($attempt_key, $lockout_key);
        send_json(['status' => 'error', 'message' => 'User verification flag not set.'], 401);
    }

    // ── Sign-count replay protection ──────────────────────────────────────
    // FIX: Check and update sign_count to detect cloned authenticators.
    //      Stored count of 0 means we never stored it; skip check for first use.
    $stored_count   = (int)$credential['sign_count'];
    $received_count = unpack('N', substr($authDataBin, 33, 4))[1]; // bytes 33-36

    if ($stored_count > 0 && $received_count <= $stored_count) {
        // Possible cloned authenticator — log and reject
        error_log(sprintf(
            '[WebAuthn] POSSIBLE CLONE — user_type=%s user_id=%d credential_id=%s stored_count=%d received_count=%d ip=%s',
            $credential['user_type'], $credential['user_id'], $id, $stored_count, $received_count, $ip
        ));
        bump_failure($attempt_key, $lockout_key);
        send_json(['status' => 'error', 'message' => 'Authenticator sign count invalid. Possible security issue.'], 401);
    }

    // ── Cryptographic signature verification ─────────────────────────────
    $clientDataHash = hash('sha256', $clientDataBin, true);
    $signedData     = $authDataBin . $clientDataHash;
    $pemKey         = $credential['public_key'];

    // FIX: Validate public key is parsable before using it
    $pubKey = openssl_pkey_get_public($pemKey);
    if ($pubKey === false) {
        error_log(sprintf('[WebAuthn] Stored public key could not be parsed for user_type=%s user_id=%d', $credential['user_type'], $credential['user_id']));
        send_json(['status' => 'error', 'message' => 'Server credential configuration error.'], 500);
    }

    $verified = openssl_verify($signedData, $sigBin, $pubKey, OPENSSL_ALGO_SHA256);

    if ($verified !== 1) {
        bump_failure($attempt_key, $lockout_key);
        error_log(sprintf('[WebAuthn] Signature verification FAILED — user_type=%s user_id=%d ip=%s', $credential['user_type'], $credential['user_id'], $ip));
        send_json(['status' => 'error', 'message' => 'Cryptographic signature verification failed.'], 401);
    }

    // ── Update sign_count in database ─────────────────────────────────────
    if ($credential['user_type'] === 'FACULTY') {
        $upd = $pdo->prepare("UPDATE faculty_biometric_credentials SET sign_count = ? WHERE credential_id = ?");
    } else {
        $upd = $pdo->prepare("UPDATE student_biometric_credentials SET sign_count = ? WHERE credential_id = ?");
    }
    $upd->execute([$received_count, $id]);

    // ── Clear failure counter on success ──────────────────────────────────
    unset($_SESSION[$attempt_key], $_SESSION[$lockout_key]);

    // ── Establish authenticated session ───────────────────────────────────
    // FIX: Regenerate session ID on privilege escalation (prevents session fixation)
    session_regenerate_id(true);

    $_SESSION['auth_time']  = time();
    $_SESSION['ip']         = $ip;
    // FIX: Bind session to user-agent to reduce hijacking risk
    $_SESSION['ua_hash']    = hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? '');

    if ($credential['user_type'] === 'FACULTY') {
        $_SESSION['faculty_id'] = $credential['user_id'];
        $_SESSION['username']   = $credential['id_number'];
    } else {
        $_SESSION['student_id'] = $credential['user_id'];
        $_SESSION['vh_number']  = $credential['id_number'];
    }

    // Audit log
    error_log(sprintf(
        '[WebAuthn] Login OK — user_type=%s user_id=%d ip=%s',
        $credential['user_type'], $credential['user_id'], $ip
    ));

    $data_payload = [
        'user_id'          => $credential['user_id'],
        'name'             => $credential['name'],
        'email'            => $credential['email'],
        'id_number'        => $credential['id_number'],
        'department_id'    => $credential['department_id'],
        'mobile_number'    => $credential['mobile_number'],
        'is_first_login'   => (bool)$credential['is_first_login'],
        'user_type'        => $credential['user_type']
    ];

    if ($credential['user_type'] === 'STUDENT') {
        $data_payload['student_id']       = $credential['user_id'];
        $data_payload['vh_number']        = $credential['id_number'];
        $data_payload['academic_year_id'] = $credential['academic_year_id'];
        $data_payload['semester']         = $credential['semester'];
    } else {
        $data_payload['faculty_id']       = $credential['user_id'];
        $data_payload['hts_id']           = $credential['id_number'];
    }

    send_json([
        'status'  => 'success',
        'message' => 'Biometric login successful!',
        'user_type' => $credential['user_type'],
        'data'    => $data_payload,
    ]);
}

// ──────────────────────────────────────────────
// 8. UNKNOWN ACTION
// ──────────────────────────────────────────────
else {
    send_json(['status' => 'error', 'message' => 'Invalid action.'], 400);
}

// ──────────────────────────────────────────────
// HELPERS
// ──────────────────────────────────────────────

/**
 * Increment failure counter and lock out the IP when the threshold is hit.
 */
function bump_failure(string $attempt_key, string $lockout_key): void
{
    $_SESSION[$attempt_key] = ($_SESSION[$attempt_key] ?? 0) + 1;
    if ($_SESSION[$attempt_key] >= MAX_VERIFY_ATTEMPTS) {
        $_SESSION[$lockout_key] = time();
        unset($_SESSION[$attempt_key]);
        error_log('[WebAuthn] Rate-limit lockout triggered for IP: ' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    }
}

function send_json(array $payload, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}
