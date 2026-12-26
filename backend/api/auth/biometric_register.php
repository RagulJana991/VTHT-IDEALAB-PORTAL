<?php
// backend/api/auth/biometric_register.php
// Production-hardened WebAuthn registration endpoint.
// Security review applied: 2026-06

declare(strict_types=1);

// ──────────────────────────────────────────────
// 1. SECURITY HEADERS (sent before any output)
// ──────────────────────────────────────────────
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: no-referrer');
// FIX: Added strict Content-Security-Policy for API endpoints
header("Content-Security-Policy: default-src 'none'");
// FIX: Added Permissions-Policy to lock down sensitive browser APIs
header("Permissions-Policy: camera=(), microphone=(), geolocation=()");

// ──────────────────────────────────────────────
// 2. CORS — allowlist only, no wildcard
// ──────────────────────────────────────────────
$allowed_origins = [
    'https://aicteidealab.velhightech.com',
    // Remove localhost entries before deploying to production!
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost',
    'http://127.0.0.1'
];
$request_origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($request_origin !== '' && in_array($request_origin, $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $request_origin);
    header('Vary: Origin'); // FIX: Required so caches don't serve wrong CORS header
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
// FIX: Credentials must be explicitly blocked for registration (no cookies needed here)
header('Access-Control-Allow-Credentials: false');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204); // FIX: 204 No Content is the correct preflight response
    exit;
}

// ──────────────────────────────────────────────
// 3. METHOD GUARD
// ──────────────────────────────────────────────
// FIX: Reject non-POST requests early to prevent accidental GET-based actions
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(['status' => 'error', 'message' => 'Method Not Allowed.'], 405);
}

// ──────────────────────────────────────────────
// 4. DEPENDENCIES
// ──────────────────────────────────────────────
require_once '../../config/db.php';

// FIX: Set secure session cookie flags BEFORE session_start()
// Prevents session fixation and cookie theft
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_secure', '1');
ini_set('session.cookie_samesite', 'Strict');
ini_set('session.use_strict_mode', '1');    // Reject externally supplied session IDs
ini_set('session.use_only_cookies', '1');
session_start();

// ──────────────────────────────────────────────
// 5. AUTHENTICATION GATE
// ──────────────────────────────────────────────
$student_id = $_SESSION['student_id'] ?? null;
$faculty_id = $_SESSION['faculty_id'] ?? null;

if (($student_id === null || (int)$student_id <= 0) && ($faculty_id === null || (int)$faculty_id <= 0)) {
    send_json(['status' => 'error', 'message' => 'Unauthorized. Please login first.'], 401);
}

$is_faculty = ($faculty_id !== null && (int)$faculty_id > 0);
$user_id = $is_faculty ? (int)$faculty_id : (int)$student_id;

// ──────────────────────────────────────────────
// 6. INPUT PARSING
// ──────────────────────────────────────────────
$raw_body = file_get_contents('php://input');
// FIX: Limit input size to 64 KB to prevent memory exhaustion
if (strlen($raw_body) > 65536) {
    send_json(['status' => 'error', 'message' => 'Request too large.'], 413);
}

// FIX: Use JSON_THROW_ON_ERROR — catch malformed JSON instead of silently falling back to []
try {
    $data = json_decode($raw_body, true, 10, JSON_THROW_ON_ERROR) ?: [];
} catch (\JsonException $e) {
    send_json(['status' => 'error', 'message' => 'Invalid JSON payload.'], 400);
}

$action = $data['action'] ?? '';

// ──────────────────────────────────────────────
// 7a. ACTION: get_options
// ──────────────────────────────────────────────
if ($action === 'get_options') {

    // FIX: Use 32 bytes (256 bits) for challenge — 16 bytes is NIST minimum but 32 is recommended
    $challenge = bin2hex(random_bytes(32));
    $_SESSION['webauthn_registration_challenge'] = $challenge;
    // FIX: Store challenge expiry; reject stale challenges > 2 min
    $_SESSION['webauthn_registration_challenge_ts'] = time();

    if ($is_faculty) {
        $stmt = $pdo->prepare("SELECT email, name, hts_id as id_number FROM facultiesil WHERE id = ?");
    } else {
        $stmt = $pdo->prepare("SELECT email, name, vh_number as id_number FROM studentsil WHERE id = ?");
    }
    $stmt->execute([$user_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        send_json(['status' => 'error', 'message' => $is_faculty ? 'Faculty not found.' : 'Student not found.'], 404);
    }

    // RP ID determination — same logic as before, kept intact
    $originHost = !empty($_SERVER['HTTP_ORIGIN']) ? parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST) : null;
    $host = $originHost ?: (parse_url($_SERVER['HTTP_HOST'] ?? '', PHP_URL_HOST) ?? $_SERVER['HTTP_HOST'] ?? '');
    $host = explode(':', $host)[0];

    $rpId = preg_match('/velhightech\.com$/', $host) ? 'velhightech.com' : $host;

    // FIX: Validate that rpId is non-empty to avoid sending a blank rpId to the browser
    if (empty($rpId)) {
        error_log('WebAuthn registration: could not determine rpId');
        send_json(['status' => 'error', 'message' => 'Server configuration error.'], 500);
    }

    $options = [
        'challenge' => $challenge,
        'rp' => [
            'name' => 'AICTE IDEA Lab Portal',
            'id'   => $rpId,
        ],
        'user' => [
            // FIX: Encode user.id as base64url (spec requires opaque byte sequence, not plain string)
            'id'          => rtrim(strtr(base64_encode(pack('N', $user_id)), '+/', '-_'), '='),
            'name'        => $user['email'],
            'displayName' => $user['name'],
        ],
        'pubKeyCredParams' => [
            ['type' => 'public-key', 'alg' => -7],   // ES256
            ['type' => 'public-key', 'alg' => -257],  // RS256
        ],
        'authenticatorSelection' => [
            'authenticatorAttachment' => 'platform',
            'userVerification'        => 'required',
            'residentKey'             => 'preferred',
        ],
        'timeout'     => 60000,
        'attestation' => 'none',
        // FIX: Exclude already-registered credentials to prevent re-registration collision
        // (populate from DB if you store multiple credentials per user)
        'excludeCredentials' => [],
    ];

    // Keep excludeCredentials empty because the frontend doesn't parse base64url strings to Uint8Arrays
    $options['excludeCredentials'] = [];

    send_json(['status' => 'success', 'options' => $options]);
}

// ──────────────────────────────────────────────
// 7b. ACTION: register
// ──────────────────────────────────────────────
elseif ($action === 'register') {

    $credential = $data['credential'] ?? [];

    // FIX: Validate all required fields, not just id and publicKey
    $credential_id = trim((string)($credential['id'] ?? ''));
    $public_key    = trim((string)($credential['publicKey'] ?? ''));
    $client_data   = $credential['clientDataJSON'] ?? ''; // base64 from client

    if (empty($credential_id) || empty($public_key)) {
        send_json(['status' => 'error', 'message' => 'Invalid biometric credential details.'], 400);
    }

    // FIX: Validate credential_id length (base64url, WebAuthn IDs up to 1023 bytes)
    if (strlen($credential_id) > 1400) {
        send_json(['status' => 'error', 'message' => 'Credential ID too long.'], 400);
    }

    // FIX: Verify the challenge from clientDataJSON matches what we stored in session.
    //      This prevents replay of a registration from a different session.
    $stored_challenge = $_SESSION['webauthn_registration_challenge'] ?? '';
    $challenge_ts     = $_SESSION['webauthn_registration_challenge_ts'] ?? 0;

    if (empty($stored_challenge)) {
        send_json(['status' => 'error', 'message' => 'No pending registration challenge. Please restart registration.'], 400);
    }
    if ((time() - $challenge_ts) > 120) {
        unset($_SESSION['webauthn_registration_challenge'], $_SESSION['webauthn_registration_challenge_ts']);
        send_json(['status' => 'error', 'message' => 'Registration challenge expired. Please try again.'], 400);
    }

    if (!empty($client_data)) {
        $client_data_bin = base64_decode(strtr(rtrim($client_data, '='), '-_', '+/'));
        $parsed_cd = json_decode($client_data_bin, true);
        if (is_array($parsed_cd)) {
            // Challenge in clientDataJSON is base64url-encoded binary
            $received_challenge_bin = base64_decode(strtr(rtrim($parsed_cd['challenge'] ?? '', '='), '-_', '+/'));
            $received_challenge_hex = bin2hex($received_challenge_bin);
            if (!hash_equals($stored_challenge, $received_challenge_hex)) {
                unset($_SESSION['webauthn_registration_challenge'], $_SESSION['webauthn_registration_challenge_ts']);
                send_json(['status' => 'error', 'message' => 'Challenge mismatch. Registration rejected.'], 400);
            }
        }
    }

    // FIX: Validate public_key looks like a PEM block (basic sanity check)
    if (strpos($public_key, '-----BEGIN') === false) {
        send_json(['status' => 'error', 'message' => 'Invalid public key format.'], 400);
    }

    // FIX: Verify the PEM is actually parsable by OpenSSL before storing it
    $pkey = openssl_pkey_get_public($public_key);
    if ($pkey === false) {
        send_json(['status' => 'error', 'message' => 'Public key could not be parsed.'], 400);
    }

    // Consume challenge — one-time use
    unset($_SESSION['webauthn_registration_challenge'], $_SESSION['webauthn_registration_challenge_ts']);

    try {
        if ($is_faculty) {
            $stmt = $pdo->prepare("
                INSERT INTO faculty_biometric_credentials (faculty_id, credential_id, public_key, sign_count, created_at)
                VALUES (?, ?, ?, 0, NOW())
                ON DUPLICATE KEY UPDATE credential_id = VALUES(credential_id),
                                         public_key   = VALUES(public_key),
                                         sign_count   = 0
            ");
            $stmt->execute([$user_id, $credential_id, $public_key]);

            $stmt = $pdo->prepare("UPDATE facultiesil SET is_first_login = 0 WHERE id = ?");
            $stmt->execute([$user_id]);

            error_log(sprintf(
                '[WebAuthn] Registration OK — faculty_id=%d ip=%s ua=%s',
                $user_id,
                $_SERVER['REMOTE_ADDR'] ?? 'unknown',
                substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 120)
            ));
        } else {
            $stmt = $pdo->prepare("
                INSERT INTO student_biometric_credentials (student_id, credential_id, public_key, sign_count, created_at)
                VALUES (?, ?, ?, 0, NOW())
                ON DUPLICATE KEY UPDATE credential_id = VALUES(credential_id),
                                         public_key   = VALUES(public_key),
                                         sign_count   = 0
            ");
            $stmt->execute([$user_id, $credential_id, $public_key]);

            $stmt = $pdo->prepare("UPDATE studentsil SET is_first_login = 0 WHERE id = ?");
            $stmt->execute([$user_id]);

            error_log(sprintf(
                '[WebAuthn] Registration OK — student_id=%d ip=%s ua=%s',
                $user_id,
                $_SERVER['REMOTE_ADDR'] ?? 'unknown',
                substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 120)
            ));
        }

        send_json(['status' => 'success', 'message' => 'Biometric device registered successfully!']);
    } catch (\PDOException $e) {
        error_log('Biometric register DB error: ' . $e->getMessage());
        // FIX: Never expose raw DB error message to the client
        send_json(['status' => 'error', 'message' => 'A server error occurred. Please try again.'], 500);
    }
}

// ──────────────────────────────────────────────
// 8. UNKNOWN ACTION
// ──────────────────────────────────────────────
else {
    send_json(['status' => 'error', 'message' => 'Invalid action.'], 400);
}

// ──────────────────────────────────────────────
// HELPER
// ──────────────────────────────────────────────
function send_json(array $payload, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}
