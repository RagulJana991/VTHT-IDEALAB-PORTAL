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
    $inputData = $_POST;
    if (empty($inputData)) {
        $raw = file_get_contents('php://input');
        $json = json_decode($raw, true);
        if (is_array($json)) {
            $inputData = $json;
        }
    }

    $id = isset($inputData['id']) ? (int)$inputData['id'] : 0;
    if ($id <= 0) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid ambassador ID is required."]);
        exit;
    }

    $stmt = $pdo->prepare("SELECT `is_active` FROM `ambassadors` WHERE `id` = :id");
    $stmt->execute([':id' => $id]);
    $curr = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$curr) {
        if (ob_get_length()) ob_clean();
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Ambassador not found."]);
        exit;
    }

    $newActive = ((int)$curr['is_active'] === 1) ? 0 : 1;

    $upStmt = $pdo->prepare("UPDATE `ambassadors` SET `is_active` = :newActive WHERE `id` = :id");
    $upStmt->execute([':newActive' => $newActive, ':id' => $id]);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Status updated successfully.",
        "is_active" => $newActive
    ]);
} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to toggle status: " . $e->getMessage()
    ]);
}

