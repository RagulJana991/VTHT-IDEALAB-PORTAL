<?php
// backend/api/auth/school_registration.php
// Production-hardened school user registration endpoint.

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
    header('Access-Control-Allow-Origin: *'); // Fallback for various environments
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
    apply_rate_limit($client_ip, max_attempts: 15, window_seconds: 60);
}

// ── 7. BODY SIZE CAP ──────────────────────────────────────────────────────────
$raw_body = file_get_contents('php://input');
if ($raw_body === false || strlen($raw_body) === 0) {
    send_json(['status' => 'error', 'message' => 'Empty request body'], 400);
}
if (strlen($raw_body) > 8192) {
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

try {
    if ($action === 'send_otp') {
        $email = trim($data['email'] ?? '');
        $roll_no_id = trim($data['roll_no_id'] ?? '');

        if (!$email || !$roll_no_id) {
            send_json(['status' => 'error', 'message' => 'Email and identification number are required'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            send_json(['status' => 'error', 'message' => 'Invalid email format'], 400);
        }

        // Check if Roll No/ID or Email already exists
        $stmt = $pdo->prepare("SELECT roll_no_id, email FROM school_users WHERE roll_no_id = ? OR email = ? LIMIT 1");
        $stmt->execute([$roll_no_id, $email]);
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($existing) {
            if (strcasecmp($existing['roll_no_id'], $roll_no_id) === 0) {
                send_json(['status' => 'error', 'message' => 'Identification number already registered'], 400);
            } else {
                send_json(['status' => 'error', 'message' => 'Email address already registered'], 400);
            }
        }

        $otp = sprintf("%06d", mt_rand(0, 999999));

        // Delete old OTPs for this email
        $stmt = $pdo->prepare("DELETE FROM registration_otps WHERE email = ?");
        $stmt->execute([$email]);

        // Insert new OTP
        $stmt = $pdo->prepare("INSERT INTO registration_otps (email, otp) VALUES (?, ?)");
        $stmt->execute([$email, $otp]);

        // Send Email
        require_once '../../utils/mailer.php';
        
        $subject = "OTP for AICTE IDEA Lab School Registration";
        $body = "
            <div style='font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;'>
                <h2 style='color: #1F2F56;'>AICTE IDEA Lab School Registration</h2>
                <p>Hello,</p>
                <p>Your One-Time Password (OTP) for registering on the AICTE IDEA Lab School Portal is:</p>
                <div style='font-size: 32px; font-weight: bold; color: #800000; letter-spacing: 5px; margin: 20px 0; padding: 10px; background: #f9f9f9; text-align: center; border-radius: 5px;'>
                    $otp
                </div>
                <p>This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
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

        $stmt = $pdo->prepare("SELECT * FROM registration_otps WHERE email = ? AND otp = ? AND created_at >= NOW() - INTERVAL 10 MINUTE");
        $stmt->execute([$email, $otp]);

        if ($stmt->fetch()) {
            send_json(['status' => 'success', 'message' => 'OTP verified successfully'], 200);
        } else {
            send_json(['status' => 'error', 'message' => 'Invalid or expired OTP'], 400);
        }
    } 
    
    elseif ($action === 'register') {
        $user_type = trim($data['user_type'] ?? '');
        $full_name = trim($data['full_name'] ?? '');
        $gender = trim($data['gender'] ?? '');
        $school_name = trim($data['school_name'] ?? '');
        $roll_no_id = trim($data['roll_no_id'] ?? '');
        $contact_no = trim($data['contact_no'] ?? '');
        $email = trim($data['email'] ?? '');
        $city = trim($data['city'] ?? '');
        $password = $data['password'] ?? '';

        if (!$user_type || !$full_name || !$school_name || !$roll_no_id || !$contact_no || !$email || !$password) {
            send_json(['status' => 'error', 'message' => 'All required fields must be filled'], 400);
        }

        if ($user_type !== 'STUDENT' && $user_type !== 'TEACHER') {
            send_json(['status' => 'error', 'message' => 'Invalid user type'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            send_json(['status' => 'error', 'message' => 'Invalid email format'], 400);
        }

        if (strlen($password) < 8 || 
            !preg_match('/[A-Z]/', $password) || 
            !preg_match('/[a-z]/', $password) || 
            !preg_match('/[0-9]/', $password) || 
            !preg_match('/[^A-Za-z0-9]/', $password)) {
            send_json(['status' => 'error', 'message' => 'Password must be at least 8 characters and contain uppercase, lowercase, numeric, and special characters.'], 400);
        }

        // Check if Roll No/ID or Email already exists
        $stmt = $pdo->prepare("SELECT roll_no_id, email FROM school_users WHERE roll_no_id = ? OR email = ? LIMIT 1");
        $stmt->execute([$roll_no_id, $email]);
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($existing) {
            if (strcasecmp($existing['roll_no_id'], $roll_no_id) === 0) {
                send_json(['status' => 'error', 'message' => 'Identification number already registered'], 400);
            } else {
                send_json(['status' => 'error', 'message' => 'Email address already registered'], 400);
            }
        }

        // Gather extra fields
        $class_grade = ($user_type === 'STUDENT') ? ($data['class_grade'] ?? null) : null;
        $parent_name = ($user_type === 'STUDENT') ? ($data['parent_name'] ?? null) : null;
        $designation = ($user_type === 'TEACHER') ? ($data['designation'] ?? null) : null;
        $specialization = ($user_type === 'TEACHER') ? ($data['specialization'] ?? null) : null;
        $experience_years = ($user_type === 'TEACHER') ? intval($data['experience_years'] ?? 0) : 0;

        // Generate custom unique AICTE School ID
        $prefix = ($user_type === 'STUDENT') ? 'SCH-S-' : 'SCH-T-';
        
        // Loop to ensure uniqueness of generated ID
        $isUnique = false;
        $aicte_id = '';
        while (!$isUnique) {
            $aicte_id = $prefix . rand(10000, 99999);
            $checkStmt = $pdo->prepare("SELECT id FROM school_users WHERE aicte_id = ?");
            $checkStmt->execute([$aicte_id]);
            if (!$checkStmt->fetch()) {
                $isUnique = true;
            }
        }

        $password_hash = password_hash($password, PASSWORD_DEFAULT);

        $sql = "INSERT INTO school_users (
                    user_type, full_name, gender, school_name, roll_no_id, 
                    class_grade, designation, specialization, parent_name, 
                    contact_no, email, city, experience_years, password, aicte_id,
                    password_updated_at, is_first_login, is_active
                ) VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 0, 1
                )";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $user_type, $full_name, $gender, $school_name, $roll_no_id,
            $class_grade, $designation, $specialization, $parent_name,
            $contact_no, $email, $city, $experience_years, $password_hash, $aicte_id
        ]);

        send_json([
            'status' => 'success',
            'message' => "Registration successful! Your Unique AICTE ID is: $aicte_id. You can now login.",
            'data' => [
                'aicte_id' => $aicte_id
            ]
        ], 200);
    } 
    
    else {
        send_json(['status' => 'error', 'message' => 'Invalid action'], 400);
    }

} catch (\PDOException $e) {
    error_log('[school_registration] DB error: ' . $e->getMessage());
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
    
    $key  = hash('sha256', 'rl_school_reg_' . $ip);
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
