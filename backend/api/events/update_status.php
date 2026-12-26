<?php
// backend/api/events/update_status.php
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
            "message" => "Fatal PHP Error in update_status.php: " . $error['message'] . " in " . basename($error['file']) . ":" . $error['line']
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
require_once __DIR__ . "/../../services/EventEmailService.php";

$data = json_decode(file_get_contents("php://input"), true);
$event_id = intval($data['event_id'] ?? 0);
$status = trim($data['status'] ?? '');

if (!$event_id || !$status) {
    echo json_encode(["status" => "error", "message" => "event_id and status are required."]);
    exit;
}

$allowedStatuses = ['DRAFT', 'Registration Open', 'Registration Closed', 'LIVE', 'Completed', 'Archived'];

if (!in_array($status, $allowedStatuses)) {
    echo json_encode(["status" => "error", "message" => "Invalid status. Allowed: " . implode(', ', $allowedStatuses)]);
    exit;
}

try {
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "error", "message" => "Database connection unavailable."]);
        exit;
    }

    $stmtE = $pdo->prepare("SELECT id, event_name, status FROM eventsil WHERE id = ?");
    $stmtE->execute([$event_id]);
    $event = $stmtE->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        echo json_encode(["status" => "error", "message" => "Event not found."]);
        exit;
    }

    $oldStatus = $event['status'];

    $upStmt = $pdo->prepare("UPDATE eventsil SET status = ? WHERE id = ?");
    $upStmt->execute([$status, $event_id]);

    $mailNotice = "";
    $recipientCount = 0;

    // If status changed to Registration Open, initialize email logs & start batch delivery
    if ($status === 'Registration Open') {
        $eligibleStudents = getEligibleStudents($pdo, $event_id);
        $recipientCount = count($eligibleStudents);

        if (!empty($eligibleStudents)) {
            $stmtLog = $pdo->prepare("
                INSERT INTO event_email_logs (event_id, student_id, email, status, attempts, created_at) 
                VALUES (?, ?, ?, 'PENDING', 0, NOW()) 
                ON DUPLICATE KEY UPDATE 
                    email = VALUES(email),
                    status = IF(status = 'FAILED', 'PENDING', status)
            ");

            foreach ($eligibleStudents as $st) {
                if (!empty($st['email'])) {
                    $stmtLog->execute([$event_id, $st['id'], $st['email']]);
                }
            }

            // Trigger initial batch send (25 emails)
            try {
                $batchResult = sendEventInvitationBatch($pdo, $event_id, 25);
                $mailNotice = " Registration opened for $recipientCount eligible students. " . ($batchResult['message'] ?? '');
            } catch (Throwable $mailEx) {
                $mailNotice = " Registration opened for $recipientCount eligible students. (Batch mail notice: " . $mailEx->getMessage() . ")";
            }
        } else {
            $mailNotice = " Registration opened, but no active eligible students were found for criteria.";
        }
    }

    echo json_encode([
        "status" => "success",
        "message" => "Event status updated to '$status'." . $mailNotice,
        "event_id" => $event_id,
        "old_status" => $oldStatus,
        "new_status" => $status,
        "recipient_count" => $recipientCount
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
