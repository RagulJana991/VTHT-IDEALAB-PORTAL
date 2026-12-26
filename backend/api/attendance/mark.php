<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/attendance/mark.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

if (!empty($_POST)) {
    $data = $_POST;
} else {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
}

if (!$data) $data = [];

$student_id = $data['student_id'] ?? null;
$roll_number = $data['roll_number'] ?? null;
$email = $data['email'] ?? null;
$event_id = $data['event_id'] ?? null;
$session_date = $data['session_date'] ?? date('Y-m-d');
$session_type = $data['session_type'] ?? 'FN';
$status = $data['status'] ?? 'Present';
$redirect = $data['redirect_success'] ?? null;

// Helper to get client IP
function get_client_ip(): string {
    if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        return trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0]);
    }
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}

// If student_id is not provided, enforce matching BOTH vh_number (roll_number) AND email
if (!$student_id) {
    if (!$roll_number || !$email) {
        if ($redirect) {
            die("Both Roll Number (VH Number) and Email are required to mark attendance.");
        }
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Both Roll Number (VH Number) and Email are required."]);
        exit;
    }
    
    $search = $pdo->prepare("SELECT id FROM studentsil WHERE vh_number = ? AND email = ?");
    $search->execute([$roll_number, $email]);
    $student_id = $search->fetchColumn();
} else {
    // If student_id is provided directly (e.g. via biometric login session), verify it exists
    $verify_id = $pdo->prepare("SELECT id FROM studentsil WHERE id = ?");
    $verify_id->execute([$student_id]);
    if (!$verify_id->fetchColumn()) {
        $student_id = null;
    }
}

if (!$student_id || !$event_id) {
    if ($redirect) {
        die("Invalid Student Details or Event ID. Please ensure you enter the correct Roll Number and Email.");
    }
    http_response_code(400);
    $missing = [];
    if (!$student_id) $missing[] = "Student Identification (Roll and Email match not found)";
    if (!$event_id) $missing[] = "Event ID";
    
    echo json_encode([
        "status" => "error", 
        "message" => "Missing or Invalid parameters: " . implode(", ", $missing)
    ]);
    exit;
}

// ─── DEVICE FINGERPRINT / PROXY ATTENDANCE CHECK ──────────────────────────────
$user_agent = $_SERVER['HTTP_USER_AGENT'] ?? '';
$client_ip = get_client_ip();
$device_signature = hash('sha256', $user_agent . $client_ip);

$log_dir = "../../logs";
if (!is_dir($log_dir)) {
    @mkdir($log_dir, 0755, true);
}
$device_file = $log_dir . DIRECTORY_SEPARATOR . 'dev_attn_' . $device_signature . '.json';
$now = time();

if (file_exists($device_file)) {
    $device_data = json_decode((string)file_get_contents($device_file), true);
    if (is_array($device_data)) {
        $last_student = $device_data['student_id'] ?? null;
        $last_time = $device_data['timestamp'] ?? 0;
        
        // Block if a different student ID is marked on the same device within 1 hour
        if ($last_student !== null && (int)$last_student !== (int)$student_id && ($now - $last_time) < 3600) {
            if ($redirect) {
                die("Proxy Attendance Blocked: This device was recently used to mark attendance for another student.");
            }
            http_response_code(403);
            echo json_encode([
                "status" => "error", 
                "message" => "Proxy Attendance Blocked: This device was recently used to mark attendance for another student."
            ]);
            exit;
        }
    }
}

try {
    // Check if student is approved for this event
    $check = $pdo->prepare("SELECT status FROM registrationsil WHERE event_id = ? AND student_id = ?");
    $check->execute([$event_id, $student_id]);
    $reg = $check->fetch();

    if (!$reg || $reg['status'] !== 'Approved') {
        if ($redirect) {
            die("Registration not approved for this event. Please contact administrator.");
        }
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Registration not approved for this event."]);
        exit;
    }

    // Insert or UPDATE attendanceil
    $sql = "INSERT INTO attendanceil (event_id, student_id, session_date, session_type, status, marked_at) 
            VALUES (?, ?, ?, ?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE status = VALUES(status), marked_at = NOW()";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id, $student_id, $session_date, $session_type, $status]);

    // Save device fingerprint log on successful attendance marking
    @file_put_contents($device_file, json_encode([
        'student_id' => $student_id,
        'timestamp' => $now
    ]));

    // --- AICTE SKILL ENGINE INTEGRATION ---
    if ($status === 'Present') {
        try {
            $enginePath = "../../includes/skill_engine.php";
            if (file_exists($enginePath)) {
                include_once $enginePath;
                if (class_exists('SkillEngine')) {
                    $engine = new SkillEngine($pdo);
                    $engine->awardPointsForEvent($student_id, (int)$event_id);
                }
            }
        } catch (Throwable $e) {
            error_log("Non-critical SkillEngine error: " . $e->getMessage());
        }
    }
    // --------------------------------------

    if ($redirect) {
        header("Location: $redirect");
        exit;
    }

    echo json_encode([
        "status" => "success",
        "message" => "Attendance marked successfully as $status"
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
