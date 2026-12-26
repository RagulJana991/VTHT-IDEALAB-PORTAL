<?php
// backend/api/certificates/delete_internship_certificate.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

$id = isset($data['id']) ? intval($data['id']) : 0;
$certNumber = trim($data['certificate_number'] ?? '');

if ($id <= 0 && empty($certNumber)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Valid certificate ID or certificate number is required."]);
    exit;
}

try {
    if ($id > 0) {
        $stmt = $pdo->prepare("DELETE FROM internship_certificates WHERE id = ?");
        $stmt->execute([$id]);
    } else {
        $stmt = $pdo->prepare("DELETE FROM internship_certificates WHERE certificate_number = ?");
        $stmt->execute([$certNumber]);
    }

    echo json_encode([
        "status" => "success",
        "message" => "Record deleted from database successfully."
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Delete failed: " . $e->getMessage()
    ]);
}

