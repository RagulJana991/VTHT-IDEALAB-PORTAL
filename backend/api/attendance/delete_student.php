<?php
// backend/api/attendance/delete_student.php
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

require_once __DIR__ . "/../../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);
$student_id = intval($data['student_id'] ?? $_POST['student_id'] ?? 0);

if (!$student_id) {
    echo json_encode(["status" => "error", "message" => "student_id is required."]);
    exit;
}

try {
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
        exit;
    }

    // Delete from portal_studentsil
    $stmt1 = $pdo->prepare("DELETE FROM portal_studentsil WHERE id = ?");
    $stmt1->execute([$student_id]);

    // Also soft-delete from main studentsil if present
    $stmt2 = $pdo->prepare("UPDATE studentsil SET is_active = 0 WHERE id = ?");
    $stmt2->execute([$student_id]);

    // Cleanup attendance records
    $stmt3 = $pdo->prepare("DELETE FROM attendanceil WHERE student_id = ? AND (event_id = 0 OR event_id IS NULL)");
    $stmt3->execute([$student_id]);

    echo json_encode([
        "status" => "success",
        "message" => "Student deleted successfully from Attendance Portal."
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
