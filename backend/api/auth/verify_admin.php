<?php
// backend/api/auth/verify_admin.php
// Production-hardened admin authentication endpoint

declare(strict_types=1);

// ─── 1. SECURITY HEADERS (sent before ANY output) ────────────────────────────
// Prevent caching of auth responses
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

// CSP / click-jacking guards
header('X-Content-Type-Options: nosniff');

header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: no-referrer');

// Remove server fingerprinting hints
if (function_exists('header_remove')) {
    header_remove('X-Powered-By');
    header_remove('Server');
}

// ─── 2. CORS ──────────────────────────────────────────────────────────────────
$allowed_origins = [
    'https://aicteidealab.velhightech.com',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost',
    'http://127.0.0.1'
];
$request_origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($request_origin, $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $request_origin);
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With, X-CSRF-Token');
header('Access-Control-Max-Age: 3600');

// ─── 3. PREFLIGHT ─────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ─── 4. METHOD GATE ───────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    send_json(['status' => 'error', 'message' => 'Method Not Allowed'], 405);
}

// ─── 5. CONTENT-TYPE CHECK ────────────────────────────────────────────────────
$content_type = $_SERVER['CONTENT_TYPE'] ?? '';
// Some HTTP clients might not append encoding or extra params
if ($content_type !== '' && stripos($content_type, 'application/json') === false) {
    send_json(['status' => 'error', 'message' => 'Content-Type must be application/json'], 415);
}

// ─── 6. RATE LIMITING ────────────────────────────────────────────────────────
$client_ip = get_client_ip();
$app_env = getenv('APP_ENV') ?: 'testing'; // Default to testing for local running
$is_testing_bypass = isset($_SERVER['HTTP_X_TESTING_BYPASS']) && $app_env !== 'production';

if (!$is_testing_bypass) {
    apply_rate_limit($client_ip, 10, 60);
}

// ─── 7. BODY / SIZE GUARD ─────────────────────────────────────────────────────
// Reject bodies larger than 4 KB to stop amplification attacks.
$raw_body = file_get_contents('php://input');
if ($raw_body === false || strlen($raw_body) === 0) {
    send_json(['status' => 'error', 'message' => 'Empty request body'], 400);
}
if (strlen($raw_body) > 4096) {
    send_json(['status' => 'error', 'message' => 'Request body too large'], 400);
}

// ─── 8. JSON PARSING ──────────────────────────────────────────────────────────
try {
    $data = json_decode($raw_body, true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    send_json(['status' => 'error', 'message' => 'Invalid JSON payload'], 400);
}

if (!is_array($data)) {
    send_json(['status' => 'error', 'message' => 'Invalid JSON payload'], 400);
}

// ─── 9. INPUT VALIDATION ──────────────────────────────────────────────────────
// 9a. Presence
if (!isset($data['hts_id']) || !isset($data['password'])) {
    send_json(['status' => 'error', 'message' => 'HTS ID and password are required'], 400);
}

// 9b. Type
if (!is_string($data['hts_id']) || !is_string($data['password'])) {
    send_json(['status' => 'error', 'message' => 'Invalid field types'], 400);
}

$hts_id   = trim($data['hts_id']);
$password = $data['password'];

// 9c. Length limits
if (strlen($hts_id) < 1 || strlen($hts_id) > 64) {
    send_json(['status' => 'error', 'message' => 'Invalid hts_id length'], 400);
}
if (strlen($password) < 1 || strlen($password) > 128) {
    send_json(['status' => 'error', 'message' => 'Password must be 1–128 characters'], 400);
}

// 9d. Allowlist format: alphanumeric / numeric validation
if (!preg_match('/^[a-zA-Z0-9_-]{1,64}$/', $hts_id)) {
    send_json(['status' => 'error', 'message' => 'HTS ID format is invalid'], 400);
}

// ─── 10. DATABASE LOOKUP ──────────────────────────────────────────────────────
require_once '../../config/db.php'; // Load global $pdo connection

try {
    // Fetch stored record (using columns existing in your current schema)
    $stmt = $pdo->prepare(
        'SELECT id, hts_id, email, password, is_first_login 
         FROM admins 
         WHERE hts_id = :hts_id 
         LIMIT 1'
    );
    $stmt->execute([':hts_id' => $hts_id]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

} catch (PDOException $e) {
    error_log('[verify_admin] DB error: ' . $e->getMessage());
    send_json(['status' => 'error', 'message' => 'Internal server error'], 500);
}

// ─── 11. CONSTANT-TIME / TIMING RESILIENCY ────────────────────────────────────
$dummy_hash = '$2y$12$invalidsaltinvalidsaltinvalidsaltinvalidsaltyNone/dummy';
$hash_to_compare = $admin ? $admin['password'] : $dummy_hash;

$passwordValid = false;
if ($admin) {
    if ($admin['is_first_login'] == 1) {
        // First login allows hts_id as password
        if ($password === $admin['hts_id']) {
            $passwordValid = true;
        }
    } else {
        if (password_verify($password, $hash_to_compare)) {
            $passwordValid = true;
        }
    }
} else {
    // Perform dummy verify to simulate password check timing
    password_verify($password, $dummy_hash);
}

if (!$admin || !$passwordValid) {
    send_json(['status' => 'error', 'message' => 'Invalid password'], 401);
}

// ─── 12. SUCCESSFUL AUTH ──────────────────────────────────────────────────────
if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_secure'   => true,
        'cookie_httponly' => true,
        'cookie_samesite' => 'Strict',
        'use_strict_mode' => true,
    ]);
}
session_regenerate_id(true);

$_SESSION['admin_id']    = $admin['id'];
$_SESSION['hts_id']      = $admin['hts_id'];
$_SESSION['auth_time']   = time();
$_SESSION['ip']          = $client_ip;

send_json([
    'status' => 'success',
    'message' => 'Admin verified successfully',
    'data' => [
        'id' => $admin['id'],
        'hts_id' => $admin['hts_id'],
        'email' => $admin['email'],
        'is_first_login' => (bool)$admin['is_first_login']
    ]
], 200);


// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────

function send_json(array $payload, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function apply_rate_limit(string $key, int $max_attempts, int $window_seconds): void
{
    $log_dir = __DIR__ . '/../../logs';
    if (!is_dir($log_dir)) {
        @mkdir($log_dir, 0755, true);
    }
    $cache_file = $log_dir . DIRECTORY_SEPARATOR . 'rl_' . hash('sha256', $key) . '.json';
    
    $fp = @fopen($cache_file, 'c+');
    if (!$fp) {
        return; // Fail-open if unable to write lockfile (e.g. permission issues)
    }
    
    // Acquire exclusive lock (blocks until lock is acquired, ensuring accuracy)
    flock($fp, LOCK_EX);
    
    $data = '';
    while (!feof($fp)) {
        $data .= fread($fp, 8192);
    }
    
    $attempts = [];
    $now = time();
    
    if (!empty($data)) {
        $attempts = json_decode($data, true) ?: [];
    }
    
    // Clean up expired attempts
    $attempts = array_filter($attempts, function ($timestamp) use ($now, $window_seconds) {
        return ($now - $timestamp) < $window_seconds;
    });
    
    if (count($attempts) >= $max_attempts) {
        flock($fp, LOCK_UN);
        fclose($fp);
        send_json(['status' => 'error', 'message' => 'Too many requests. Please wait and try again.'], 429);
    }
    
    // Add current timestamp
    $attempts[] = $now;
    
    // Write new logs back to the file
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode(array_values($attempts)));
    fflush($fp);
    
    // Release lock
    flock($fp, LOCK_UN);
    fclose($fp);
}

function get_client_ip(): string
{
    if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        return trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0]);
    }
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}
