<?php
// backend/api/events/retry_failed_emails.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";
require_once "../../services/EventEligibilityService.php";
require_once "../../services/EventEmailService.php";

$data = json_decode(file_get_contents("php://input"), true);
$eventId = intval($data['event_id'] ?? 0);

if (!$eventId) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required."]);
    exit;
}

try {
    $result = retryFailedEmails($pdo, $eventId);
    echo json_encode($result);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
