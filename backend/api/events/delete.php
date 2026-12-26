<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);
$event_id = $data['event_id'] ?? null;

if (!$event_id) {
    echo json_encode(["status" => "error", "message" => "Event ID is required"]);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Delete Attendance
    $stmt = $pdo->prepare("DELETE FROM attendanceil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 2. Delete Feedback
    $stmt = $pdo->prepare("DELETE FROM feedbackil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 3. Delete Registrations
    $stmt = $pdo->prepare("DELETE FROM registrationsil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 4. Delete Evidence
    $stmt = $pdo->prepare("DELETE FROM event_evidenceil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 5. Delete Expenses
    $stmt = $pdo->prepare("DELETE FROM event_expensesil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 6. Delete Issued Certificates
    $stmt = $pdo->prepare("DELETE FROM issued_certificatesil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 7. Delete Reports
    $stmt = $pdo->prepare("DELETE FROM reportsil WHERE event_id = ?");
    $stmt->execute([$event_id]);

    // 8. Delete the Event itself
    $stmt = $pdo->prepare("DELETE FROM eventsil WHERE id = ?");
    $stmt->execute([$event_id]);

    $pdo->commit();

    echo json_encode(["status" => "success", "message" => "Event and all related records deleted successfully"]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
