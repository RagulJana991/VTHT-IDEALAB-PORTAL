<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['event_id']) || !isset($data['type']) || !isset($data['content'])) {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
    exit;
}

$column = ($data['type'] === 'agenda') ? 'detailed_report' : 'guest_profile_text';
$formatColumn = ($data['type'] === 'agenda') ? 'agenda_format' : 'guest_profile_format';
$format = $data['format'] ?? 'paragraph';

try {
    $stmt = $pdo->prepare("UPDATE eventsil SET $column = ?, $formatColumn = ? WHERE id = ?");
    $stmt->execute([$data['content'], $format, $data['event_id']]);
    
    echo json_encode(["status" => "success", "message" => ucfirst($data['type']) . " saved successfully"]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
