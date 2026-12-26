<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    echo json_encode(["status" => "error", "message" => "Event ID is required"]);
    exit;
}

try {
    // 0. Fetch Event Details
    $stmt0 = $pdo->prepare("SELECT id, event_name, description, detailed_report, agenda_format, guest_profile_text, guest_profile_format, guest_profile_photo FROM eventsil WHERE id = ?");
    $stmt0->execute([$event_id]);
    $event = $stmt0->fetch();

    // 1. Fetch Evidence Files
    $stmt1 = $pdo->prepare("SELECT * FROM event_evidenceil WHERE event_id = ? ORDER BY uploaded_at DESC");
    $stmt1->execute([$event_id]);
    $evidence = $stmt1->fetchAll();

    // 2. Fetch Expenses
    $stmt2 = $pdo->prepare("SELECT * FROM event_expensesil WHERE event_id = ? ORDER BY created_at DESC");
    $stmt2->execute([$event_id]);
    $expenses = $stmt2->fetchAll();

    echo json_encode([
        "status" => "success",
        "data" => [
            "event" => $event,
            "evidence" => $evidence,
            "expenses" => $expenses
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
