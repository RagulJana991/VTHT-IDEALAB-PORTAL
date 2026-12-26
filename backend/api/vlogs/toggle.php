<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

try {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true) ?: [];
    $id = $_GET['id'] ?? $data['id'] ?? $_POST['id'] ?? null;

    if (!$id) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Vlog ID is required."]);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE `vlogsil` SET `is_active` = IF(`is_active` = 1, 0, 1) WHERE `id` = ?");
    $stmt->execute([$id]);

    $fetchStmt = $pdo->prepare("SELECT * FROM `vlogsil` WHERE `id` = ?");
    $fetchStmt->execute([$id]);
    $updated = $fetchStmt->fetch(PDO::FETCH_ASSOC);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Vlog visibility updated.",
        "data" => $updated
    ]);
} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update vlog: " . $e->getMessage()
    ]);
}
?>

