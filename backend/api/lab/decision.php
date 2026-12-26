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

if (!$data || !isset($data['request_id']) || !isset($data['status'])) {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
    exit;
}

try {
    $sql = "UPDATE lab_access_requestsil SET 
            status = ?, 
            lab_room = ?, 
            supervisor = ?, 
            admin_remarks = ? 
            WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $data['status'],
        $data['lab_room'] ?? null,
        $data['supervisor'] ?? null,
        $data['admin_remarks'] ?? null,
        $data['request_id']
    ]);
    
    echo json_encode(["status" => "success", "message" => "Request updated successfully"]);

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
