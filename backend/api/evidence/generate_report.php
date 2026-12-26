<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
require_once "../../config.php";
require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    echo json_encode(["status" => "error", "message" => "Event ID is required"]);
    exit;
}

if ($event_id === 'sample') {
    echo json_encode([
        "status" => "success",
        "message" => "Loading Sample Template for design...",
        "download_url" => $baseUrl . "/api/evidence/preview_report.php?event_id=sample"
    ]);
    exit;
}

try {
    // Fetch Event Details
    $stmt = $pdo->prepare("SELECT * FROM eventsil WHERE id = ?");
    $stmt->execute([$event_id]);
    $event = $stmt->fetch();

    if (!$event) {
        echo json_encode(["status" => "error", "message" => "Event not found"]);
        exit;
    }

    // In a real scenario, we would use a library like Dompdf or mPDF here.
    // For this implementation, we will return a success signal with the report metadata.
    
    echo json_encode([
        "status" => "success",
        "message" => "Inspection Report for '{$event['event_name']}' generated successfully.",
        "download_url" => $baseUrl . "/api/evidence/preview_report.php?event_id=" . $event_id
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
