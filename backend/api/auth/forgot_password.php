<?php
// backend/api/auth/forgot_password.php
// Production-hardened forgot password / password reset endpoint for all user types.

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

$action = $data['action'] ?? '';
if (!$action || !is_string($action)) {
    send_json(['status' => 'error', 'message' => 'Action is required'], 400);
}

require_once '../../config/db.php'; // native $pdo connection
require_once '../../utils/mailer.php'; // sendEmail function

try {
    if ($action === 'send_otp') {
        $portal_type = trim($data['portal_type'] ?? '');
        $id_code = trim($data['id_code'] ?? '');
        $email = trim($data['email'] ?? '');

        if (!$portal_type || !$id_code || !$email) {
            send_json(['status' => 'error', 'message' => 'Portal type, Identification code, and Email are required'], 400);
        }

        if (!in_array($portal_type, ['student', 'faculty', 'school', 'admin'], true)) {
            send_json(['status' => 'error', 'message' => 'Invalid portal type'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            send_json(['status' => 'error', 'message' => 'Invalid email format'], 400);
        }

        // Verify account exists
        $user_id = null;
        if ($portal_type === 'student') {
            $stmt = $pdo->prepare("SELECT id FROM studentsil WHERE vh_number = ? AND email = ? AND is_active = 1 LIMIT 1");
            $stmt->execute([$id_code, $email]);
            $user_id = $stmt->fetchColumn();
        } elseif ($portal_type === 'faculty') {
            $stmt = $pdo->prepare("SELECT id FROM facultiesil WHERE hts_id = ? AND email = ? AND is_active = 1 LIMIT 1");
            $stmt->execute([$id_code, $email]);
            $user_id = $stmt->fetchColumn();
        } elseif ($portal_type === 'school') {
            $stmt = $pdo->prepare("SELECT id FROM school_users WHERE aicte_id = ? AND email = ? AND is_active = 1 LIMIT 1");
            $stmt->execute([$id_code, $email]);
            $user_id = $stmt->fetchColumn();
        } elseif ($portal_type === 'admin') {
            $stmt = $pdo->prepare("SELECT id FROM admins WHERE hts_id = ? AND email = ? LIMIT 1");
            $stmt->execute([$id_code, $email]);
            $user_id = $stmt->fetchColumn();
        }

        if (!$user_id) {
            send_json(['status' => 'error', 'message' => 'No active account found with this ID and email combination'], 404);
        }

        $otp = sprintf("%06d", mt_rand(0, 999999));

        // Delete old OTPs
        $stmt = $pdo->prepare("DELETE FROM registration_otps WHERE email = ?");
        $stmt->execute([$email]);

        // Insert new OTP
        $stmt = $pdo->prepare("INSERT INTO registration_otps (email, otp) VALUES (?, ?)");
        $stmt->execute([$email, $otp]);

        // Send email
        $subject = "OTP for AICTE IDEA Lab Password Reset";
        $body = "
            <div style='font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;'>
                <h2 style='color: #1F2F56;'>AICTE IDEA Lab Password Reset</h2>
                <p>Hello,</p>
                <p>You requested a password reset for your AICTE IDEA Lab account. Your One-Time Password (OTP) is:</p>
                <div style='font-size: 32px; font-weight: bold; color: #800000; letter-spacing: 5px; margin: 20px 0; padding: 10px; background: #f9f9f9; text-align: center; border-radius: 5px;'>
                    $otp
                </div>
                <p>This OTP is valid for 10 minutes. If you did not request a password reset, please ignore this email.</p>
                <hr style='border: none; border-top: 1px solid #eee; margin-top: 20px;'>
                <p style='font-size: 12px; color: #666;'>This is an automated message. Please do not reply.</p>
            </div>
        ";

        $mailResult = sendEmail($email, $subject, $body);

        if ($mailResult['status'] === 'success') {
            send_json(['status' => 'success', 'message' => 'OTP sent successfully to ' . $email], 200);
        } else {
            send_json([
                'status' => 'success',
                'message' => 'OTP generated. Note: ' . $mailResult['message'],
                'debug_otp' => $otp,
                'is_dev' => true
            ], 200);
        }
    } 
    
    elseif ($action === 'verify_otp') {
        $email = trim($data['email'] ?? '');
        $otp = trim($data['otp'] ?? '');

        if (!$email || !$otp) {
            send_json(['status' => 'error', 'message' => 'Email and OTP are required'], 400);
        }

        $stmt = $pdo->prepare("SELECT id FROM registration_otps WHERE email = ? AND otp = ? AND created_at >= NOW() - INTERVAL 10 MINUTE LIMIT 1");
        $stmt->execute([$email, $otp]);

        if ($stmt->fetch()) {
            send_json(['status' => 'success', 'message' => 'OTP verified successfully'], 200);
        } else {
            send_json(['status' => 'error', 'message' => 'Invalid or expired OTP'], 400);
        }
    } 
    
    elseif ($action === 'reset_password') {
        $portal_type = trim($data['portal_type'] ?? '');
        $id_code = trim($data['id_code'] ?? '');
        $email = trim($data['email'] ?? '');
        $otp = trim($data['otp'] ?? '');
        $password = $data['password'] ?? '';
        $confirm_password = $data['confirm_password'] ?? '';

        if (!$portal_type || !$id_code || !$email || !$otp || !$password || !$confirm_password) {
            send_json(['status' => 'error', 'message' => 'All fields are required'], 400);
        }

        if ($password !== $confirm_password) {
            send_json(['status' => 'error', 'message' => 'Passwords do not match'], 400);
        }

        if (strlen($password) < 8 || 
            !preg_match('/[A-Z]/', $password) || 
            !preg_match('/[a-z]/', $password) || 
            !preg_match('/[0-9]/', $password) || 
            !preg_match('/[^A-Za-z0-9]/', $password)) {
            send_json(['status' => 'error', 'message' => 'Password must be at least 8 characters and contain uppercase, lowercase, numeric, and special characters.'], 400);
        }

        // Verify OTP is valid
        $stmt = $pdo->prepare("SELECT id FROM registration_otps WHERE email = ? AND otp = ? AND created_at >= NOW() - INTERVAL 10 MINUTE LIMIT 1");
        $stmt->execute([$email, $otp]);
        if (!$stmt->fetch()) {
            send_json(['status' => 'error', 'message' => 'Invalid or expired OTP. Please request a new one.'], 400);
        }

        $password_hash = password_hash($password, PASSWORD_DEFAULT);

        // Update password
        $updated = false;
        if ($portal_type === 'student') {
            $stmt = $pdo->prepare("UPDATE studentsil SET password_hash = ?, password_updated_at = NOW(), is_first_login = 0 WHERE vh_number = ? AND email = ? AND is_active = 1");
            $stmt->execute([$password_hash, $id_code, $email]);
            $updated = ($stmt->rowCount() > 0);
        } elseif ($portal_type === 'faculty') {
            $stmt = $pdo->prepare("UPDATE facultiesil SET password_hash = ?, password_updated_at = NOW(), is_first_login = 0 WHERE hts_id = ? AND email = ? AND is_active = 1");
            $stmt->execute([$password_hash, $id_code, $email]);
            $updated = ($stmt->rowCount() > 0);
        } elseif ($portal_type === 'school') {
            $stmt = $pdo->prepare("UPDATE school_users SET password = ?, password_updated_at = NOW(), is_first_login = 0 WHERE aicte_id = ? AND email = ? AND is_active = 1");
            $stmt->execute([$password_hash, $id_code, $email]);
            $updated = ($stmt->rowCount() > 0);
        } elseif ($portal_type === 'admin') {
            $stmt = $pdo->prepare("UPDATE admins SET password = ?, is_first_login = 0 WHERE hts_id = ? AND email = ?");
            $stmt->execute([$password_hash, $id_code, $email]);
            $updated = ($stmt->rowCount() > 0);
        }

        if ($updated) {
            // Delete OTP after successful reset
            $stmt = $pdo->prepare("DELETE FROM registration_otps WHERE email = ?");
            $stmt->execute([$email]);

            send_json(['status' => 'success', 'message' => 'Password reset successfully. You can now login with your new password.'], 200);
        } else {
            send_json(['status' => 'error', 'message' => 'Failed to reset password. Please check your inputs.'], 500);
        }
    } 
    
    else {
        send_json(['status' => 'error', 'message' => 'Invalid action'], 400);
    }

} catch (\PDOException $e) {
    error_log('[forgot_password] DB error: ' . $e->getMessage());
    send_json(['status' => 'error', 'message' => 'Internal database error'], 500);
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
    
    $key  = hash('sha256', 'rl_forgot_pw_' . $ip);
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
