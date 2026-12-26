<?php
// backend/api/attendance/save_batch.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        echo json_encode([
            "status" => "error",
            "message" => "Fatal PHP Error: " . $error['message']
        ]);
        exit;
    }
});

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

ini_set('display_errors', 0);
error_reporting(E_ALL);

require_once "../../config/db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(["status" => "error", "message" => "Invalid JSON payload"]);
    exit;
}

$session_date = $data['session_date'] ?? date('Y-m-d');
$session_type = $data['session_type'] ?? 'FN';
$attendance_list = $data['attendance'] ?? [];

if (empty($attendance_list) || !is_array($attendance_list)) {
    echo json_encode(["status" => "error", "message" => "Attendance list is empty"]);
    exit;
}

try {
    $pdo->beginTransaction();

    $sql = "INSERT INTO attendanceil (event_id, student_id, session_date, session_type, status, remarks, marked_at) 
            VALUES (0, ?, ?, ?, ?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE status = VALUES(status), remarks = VALUES(remarks), marked_at = NOW()";
    $stmt = $pdo->prepare($sql);

    foreach ($attendance_list as $item) {
        $student_id = intval($item['student_id']);
        $status = ($item['present'] ?? false) || ($item['status'] ?? '') === 'Present' ? 'Present' : 'Absent';
        $remarks = trim($item['remarks'] ?? $item['status_text'] ?? '');
        $stmt->execute([$student_id, $session_date, $session_type, $status, $remarks]);
    }

    $pdo->commit();

    echo json_encode([
        "status" => "success",
        "message" => "Attendance saved successfully for $session_date ($session_type)"
    ]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
