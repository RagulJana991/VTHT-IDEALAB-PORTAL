<?php
// backend/api/auth/verify_faculty.php
// Production-hardened faculty authentication endpoint.
// Identical security architecture to verify_admin.php.

declare(strict_types=1);

// ── 1. SECURITY HEADERS ───────────────────────────────────────────────────────
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: no-referrer');
if (function_exists('header_remove')) {
    header_remove('X-Powered-By');
    header_remove('Server');
}

// ── 2. CORS ───────────────────────────────────────────────────────────────────
$allowed_origins = [
    'https://aicteidealab.velhightech.com',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost',
    'http://127.0.0.1'
];
$request_origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($request_origin !== '' && in_array($request_origin, $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $request_origin);
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
header('Access-Control-Max-Age: 3600');

// ── 3. PREFLIGHT ──────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ── 4. METHOD GATE ────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    send_json(['status' => 'error', 'message' => 'Method Not Allowed'], 405);
}

// ── 5. CONTENT-TYPE CHECK ─────────────────────────────────────────────────────
$content_type = $_SERVER['CONTENT_TYPE'] ?? '';
if ($content_type !== '' && stripos($content_type, 'application/json') === false) {
    send_json(['status' => 'error', 'message' => 'Content-Type must be application/json'], 415);
}

// ── 6. RATE LIMITING ──────────────────────────────────────────────────────────
$client_ip = get_client_ip();
$app_env = getenv('APP_ENV') ?: 'testing';
$is_testing_bypass = isset($_SERVER['HTTP_X_TESTING_BYPASS']) && $app_env !== 'production';

if (!$is_testing_bypass) {
    apply_rate_limit($client_ip, max_attempts: 10, window_seconds: 60);
}

// ── 7. BODY SIZE CAP ──────────────────────────────────────────────────────────
$raw_body = file_get_contents('php://input');
if ($raw_body === false || strlen($raw_body) === 0) {
    send_json(['status' => 'error', 'message' => 'Empty request body'], 400);
}
if (strlen($raw_body) > 4096) {
    send_json(['status' => 'error', 'message' => 'Request body too large'], 400);
}

// ── 8. JSON PARSING ───────────────────────────────────────────────────────────
try {
    $data = json_decode($raw_body, true, 512, JSON_THROW_ON_ERROR);
} catch (\JsonException) {
    send_json(['status' => 'error', 'message' => 'Invalid JSON'], 400);
}
if (!is_array($data)) {
    send_json(['status' => 'error', 'message' => 'Invalid JSON payload'], 400);
}

// ── 9. PRESENCE CHECK ─────────────────────────────────────────────────────────
if (empty($data['username']) || empty($data['password'])) {
    send_json(['status' => 'error', 'message' => 'username and password are required'], 400);
}
if (!is_string($data['username']) || !is_string($data['password'])) {
    send_json(['status' => 'error', 'message' => 'Invalid field types'], 400);
}

$username = strtoupper(str_replace(' ', '', trim($data['username'])));
$password = $data['password'];

// ── 10. INPUT VALIDATION ──────────────────────────────────────────────────────
if (!preg_match('/^[A-Za-z0-9._\-]{1,64}$/', $username)) {
    send_json(['status' => 'error', 'message' => 'Invalid username format'], 400);
}
if (strlen($password) < 1 || strlen($password) > 128) {
    send_json(['status' => 'error', 'message' => 'Password must be 1–128 characters'], 400);
}

// ── 11. DATABASE LOOKUP ───────────────────────────────────────────────────────
require_once '../../config/db.php'; // Include native $pdo connection config

try {
    $stmt = $pdo->prepare(
        'SELECT id, name, email, hts_id, department_id, 
                mobile_number, password_hash, is_first_login, is_active 
         FROM facultiesil
         WHERE hts_id = :hts_id
         LIMIT 1'
    );
    $stmt->execute([':hts_id' => $username]);
    $faculty = $stmt->fetch(PDO::FETCH_ASSOC);
} catch (\PDOException $e) {
    error_log('[verify_faculty] DB error: ' . $e->getMessage());
    send_json(['status' => 'error', 'message' => 'Internal server error'], 500);
}

// ── 12. CONSTANT-TIME COMPARISON (prevents user enumeration) ─────────────────
$dummy_hash     = '$2y$12$invalidsaltinvalidsaltinvalidsaltinvalidsaltyNone/dummy';
$hash_to_verify = ($faculty && !empty($faculty['password_hash'])) ? $faculty['password_hash'] : $dummy_hash;

$passwordValid = false;
if ($faculty) {
    if (password_verify($password, $hash_to_verify)) {
        $passwordValid = true;
    } elseif ($faculty['is_first_login'] == 1 && $password === $faculty['hts_id']) {
        // First login allows hts_id as password
        $passwordValid = true;
    }
} else {
    password_verify($password, $dummy_hash);
}

if (!$faculty || !$passwordValid) {
    send_json(['status' => 'error', 'message' => 'Invalid credentials'], 401);
}

// ── 13. ACCOUNT STATE CHECKS ──────────────────────────────────────────────────
if (!$faculty['is_active']) {
    send_json(['status' => 'error', 'message' => 'Account is disabled'], 403);
}

// ── 14. SUCCESS ───────────────────────────────────────────────────────────────
if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_secure'   => true,
        'cookie_httponly' => true,
        'cookie_samesite' => 'Strict',
        'use_strict_mode' => true,
    ]);
}
session_regenerate_id(true);

$_SESSION['faculty_id'] = $faculty['id'];
$_SESSION['username']   = $faculty['hts_id'];
$_SESSION['auth_time']  = time();
$_SESSION['ip']         = $client_ip;

send_json([
    'status' => 'success',
    'message' => 'Faculty verified successfully',
    'data' => [
        'faculty_id' => $faculty['id'],
        'name' => $faculty['name'],
        'email' => $faculty['email'],
        'hts_id' => $faculty['hts_id'],
        'department_id' => $faculty['department_id'],
        'mobile_number' => $faculty['mobile_number'],
        'is_first_login' => (bool)$faculty['is_first_login'],
        'role' => 'FACULTY'
    ]
], 200);


// ═════════════════════════════════════════════════════════════════════════════
//  HELPERS
// ═════════════════════════════════════════════════════════════════════════════

function send_json(array $payload, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function apply_rate_limit(string $ip, int $max_attempts, int $window_seconds): void
{
    $log_dir = __DIR__ . '/../../logs';
    if (!is_dir($log_dir)) {
        @mkdir($log_dir, 0755, true);
    }
    
    $key  = hash('sha256', 'rl_faculty_' . $ip);
    $file = $log_dir . DIRECTORY_SEPARATOR . 'rl_' . $key . '.json';
    
    $fh = @fopen($file, 'c+');
    if (!$fh) {
        return;
    }
    
    flock($fh, LOCK_EX);

    $raw  = '';
    while (!feof($fh)) {
        $raw .= fread($fh, 8192);
    }
    
    $attempts = [];
    $now = time();
    if (!empty($raw)) {
        $attempts = json_decode($raw, true) ?: [];
    }

    $attempts = array_filter($attempts, function ($timestamp) use ($now, $window_seconds) {
        return ($now - $timestamp) < $window_seconds;
    });

    if (count($attempts) >= $max_attempts) {
        flock($fh, LOCK_UN);
        fclose($fh);
        send_json(['status' => 'error', 'message' => 'Too many requests. Try again later.'], 429);
    }

    $attempts[] = $now;

    ftruncate($fh, 0); 
    rewind($fh);
    fwrite($fh, json_encode(array_values($attempts)));
    fflush($fh); 
    flock($fh, LOCK_UN); 
    fclose($fh);
}

function get_client_ip(): string
{
    if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        return trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0]);
    }
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}
