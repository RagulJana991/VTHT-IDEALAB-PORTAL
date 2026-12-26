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

if (!$data || !isset($data['event_id']) || !isset($data['content'])) {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE eventsil SET detailed_report = ? WHERE id = ?");
    $stmt->execute([$data['content'], $data['event_id']]);
    
    echo json_encode(["status" => "success", "message" => "Detailed report saved successfully"]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
