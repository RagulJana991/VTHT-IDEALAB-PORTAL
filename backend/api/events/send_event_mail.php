<?php
// backend/api/events/send_event_mail.php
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
$batchSize = intval($data['batch_size'] ?? 25);

if (!$eventId) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required."]);
    exit;
}

try {
    // Check if event_email_logs has records; if empty, initialize them
    $stmtCount = $pdo->prepare("SELECT COUNT(*) FROM event_email_logs WHERE event_id = ?");
    $stmtCount->execute([$eventId]);
    if ($stmtCount->fetchColumn() == 0) {
        $eligibleStudents = getEligibleStudents($pdo, $eventId);
        $stmtLog = $pdo->prepare("
            INSERT INTO event_email_logs (event_id, student_id, email, status, attempts, created_at) 
            VALUES (?, ?, ?, 'PENDING', 0, NOW()) 
            ON DUPLICATE KEY UPDATE email = VALUES(email)
        ");
        foreach ($eligibleStudents as $st) {
            if (!empty($st['email'])) {
                $stmtLog->execute([$eventId, $st['id'], $st['email']]);
            }
        }
    }

    $result = sendEventInvitationBatch($pdo, $eventId, $batchSize);
    echo json_encode($result);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
