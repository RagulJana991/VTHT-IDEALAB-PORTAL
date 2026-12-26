<?php
// backend/api/events/get_recipients.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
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
            "message" => "Fatal PHP Error in get_recipients.php: " . $error['message'] . " in " . basename($error['file']) . ":" . $error['line']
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
require_once __DIR__ . "/../../services/EventEligibilityService.php";

$eventId = intval($_GET['event_id'] ?? $_GET['id'] ?? 0);

if (!$eventId) {
    echo json_encode(["status" => "error", "message" => "event_id is required."]);
    exit;
}

try {
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
        exit;
    }

    $students = getEligibleStudents($pdo, $eventId);

    $valid = [];
    $invalid = [];

    foreach ($students as $student) {
        if (!empty($student['email']) && filter_var($student['email'], FILTER_VALIDATE_EMAIL)) {
            $valid[] = $student;
        } else {
            $invalid[] = $student;
        }
    }

    // Check how many already registered safely
    $alreadyRegistered = 0;
    try {
        $stmtReg = $pdo->prepare("SELECT COUNT(*) FROM registrationsil WHERE event_id = ?");
        $stmtReg->execute([$eventId]);
        $alreadyRegistered = intval($stmtReg->fetchColumn());
    } catch (Throwable $e) {
        $alreadyRegistered = 0;
    }

    echo json_encode([
        "status" => "success",
        "event_id" => $eventId,
        "total_eligible" => count($students),
        "valid_email_count" => count($valid),
        "invalid_email_count" => count($invalid),
        "already_registered_count" => $alreadyRegistered,
        "students" => $students
    ]);

} catch (Throwable $e) {
    echo json_encode([
        "status" => "error", 
        "message" => "Error calculating recipients: " . $e->getMessage(),
        "total_eligible" => 0,
        "valid_email_count" => 0,
        "invalid_email_count" => 0,
        "already_registered_count" => 0,
        "students" => []
    ]);
}
?>
