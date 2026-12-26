<?php
// backend/api/auth/set_school_password.php
// Password setup endpoint for school users.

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
} else {
    header('Access-Control-Allow-Origin: *');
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
    apply_rate_limit($client_ip, max_attempts: 5, window_seconds: 60);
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
if (!isset($data['school_user_id']) || empty($data['new_password']) || empty($data['confirm_password'])) {
    send_json(['status' => 'error', 'message' => 'School user ID, new password, and confirm password are required'], 400);
}

$school_user_id = intval($data['school_user_id']);
$new_password = trim($data['new_password']);
$confirm_password = trim($data['confirm_password']);

// ── 10. VALIDATION ────────────────────────────────────────────────────────────
if ($new_password !== $confirm_password) {
    send_json(['status' => 'error', 'message' => 'Passwords do not match'], 400);
}

if (strlen($new_password) < 8 || strlen($new_password) > 128) {
    send_json(['status' => 'error', 'message' => 'Password must be 8–128 characters long'], 400);
}

// ── 11. DATABASE UPDATE ───────────────────────────────────────────────────────
require_once '../../config/db.php'; // Include native $pdo connection config

try {
    // Hash the password
    $password_hash = password_hash($new_password, PASSWORD_DEFAULT);

    // Update school user password
    $stmt = $pdo->prepare(
        'UPDATE school_users 
         SET password = :password_hash, 
             password_updated_at = NOW(), 
             is_first_login = 0 
         WHERE id = :school_user_id'
    );
    $stmt->execute([
        ':password_hash' => $password_hash,
        ':school_user_id' => $school_user_id
    ]);

    if ($stmt->rowCount() > 0) {
        send_json(['status' => 'success', 'message' => 'Password set successfully'], 200);
    } else {
        send_json(['status' => 'error', 'message' => 'School user not found or no changes made'], 404);
    }

} catch (\PDOException $e) {
    error_log('[set_school_password] DB error: ' . $e->getMessage());
    send_json(['status' => 'error', 'message' => 'Internal server error'], 500);
}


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
    
    $key  = hash('sha256', 'rl_school_set_' . $ip);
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
?>
