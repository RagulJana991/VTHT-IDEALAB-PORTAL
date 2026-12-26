<?php
// backend/api/events/email_delivery_stats.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";
require_once "../../services/EventEligibilityService.php";

$eventId = intval($_GET['event_id'] ?? $_GET['id'] ?? 0);

if (!$eventId) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required."]);
    exit;
}

try {
    // Get summary counts
    $stmtSummary = $pdo->prepare("
        SELECT 
            COUNT(*) as total_logged,
            SUM(IF(status = 'SENT', 1, 0)) as sent_count,
            SUM(IF(status = 'FAILED', 1, 0)) as failed_count,
            SUM(IF(status = 'PENDING', 1, 0)) as pending_count,
            SUM(IF(status = 'BOUNCED', 1, 0)) as bounced_count
        FROM event_email_logs
        WHERE event_id = ?
    ");
    $stmtSummary->execute([$eventId]);
    $summary = $stmtSummary->fetch(PDO::FETCH_ASSOC);

    // Get total eligible
    $eligibleStudents = getEligibleStudents($pdo, $eventId);
    $totalEligible = count($eligibleStudents);

    // Get registered count
    $stmtReg = $pdo->prepare("SELECT COUNT(*) FROM registrationsil WHERE event_id = ?");
    $stmtReg->execute([$eventId]);
    $registeredCount = intval($stmtReg->fetchColumn());

    // Get individual logs
    $stmtLogs = $pdo->prepare("
        SELECT 
            l.id,
            l.student_id,
            s.name as student_name,
            s.vh_number,
            l.email,
            l.status as delivery_status,
            l.attempts,
            l.last_error,
            l.sent_at,
            IF(r.id IS NOT NULL, 1, 0) as is_registered,
            r.registered_at
        FROM event_email_logs l
        JOIN studentsil s ON l.student_id = s.id
        LEFT JOIN registrationsil r ON r.event_id = l.event_id AND r.student_id = l.student_id
        WHERE l.event_id = ?
        ORDER BY s.name ASC
    ");
    $stmtLogs->execute([$eventId]);
    $logs = $stmtLogs->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "event_id" => $eventId,
        "stats" => [
            "eligible" => $totalEligible,
            "total_logged" => intval($summary['total_logged'] ?? 0),
            "sent" => intval($summary['sent_count'] ?? 0),
            "failed" => intval($summary['failed_count'] ?? 0),
            "pending" => intval($summary['pending_count'] ?? 0),
            "bounced" => intval($summary['bounced_count'] ?? 0),
            "registered" => $registeredCount,
            "not_registered" => max(0, $totalEligible - $registeredCount)
        ],
        "recipients" => $logs
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
