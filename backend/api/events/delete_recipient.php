<?php
// backend/api/events/delete_recipient.php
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
$event_id = intval($data['event_id'] ?? 0);
$student_id = intval($data['student_id'] ?? 0);

if (!$event_id || !$student_id) {
    echo json_encode(["status" => "error", "message" => "event_id and student_id are required."]);
    exit;
}

try {
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
        exit;
    }

    // Delete email log record for this student and event
    $stmt1 = $pdo->prepare("DELETE FROM event_email_logs WHERE event_id = ? AND student_id = ?");
    $stmt1->execute([$event_id, $student_id]);

    // Delete registration token for this student and event
    $stmt2 = $pdo->prepare("DELETE FROM event_registration_tokens WHERE event_id = ? AND student_id = ?");
    $stmt2->execute([$event_id, $student_id]);

    echo json_encode([
        "status" => "success",
        "message" => "Student recipient removed from event notification list."
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
