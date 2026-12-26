<?php
// backend/api/events/resend_single_email.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors and return JSON instead of HTML 500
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
require_once __DIR__ . "/../../services/EventEmailService.php";

$data = json_decode(file_get_contents("php://input"), true);
$eventId = intval($data['event_id'] ?? 0);
$studentId = intval($data['student_id'] ?? 0);

if (!$eventId || !$studentId) {
    echo json_encode(["status" => "error", "message" => "event_id and student_id are required."]);
    exit;
}

try {
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
        exit;
    }

    $result = sendSingleEventInvitation($pdo, $eventId, $studentId);
    echo json_encode($result);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Server error: " . $e->getMessage()]);
}
?>
