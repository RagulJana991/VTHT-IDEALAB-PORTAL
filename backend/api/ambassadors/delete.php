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

    $id = isset($inputData['id']) ? (int)$inputData['id'] : (isset($_GET['id']) ? (int)$_GET['id'] : 0);
    if ($id <= 0) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid ambassador ID is required."]);
        exit;
    }

    // Fetch existing ambassador to clean up photo
    $checkStmt = $pdo->prepare("SELECT `image_url` FROM `ambassadors` WHERE `id` = :id");
    $checkStmt->execute([':id' => $id]);
    $existing = $checkStmt->fetch(PDO::FETCH_ASSOC);

    if (!$existing) {
        if (ob_get_length()) ob_clean();
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Ambassador not found."]);
        exit;
    }

    // Delete photo file if local
    if (!empty($existing['image_url']) && strpos($existing['image_url'], '/uploads/ambassadors/') !== false) {
        $filePath = __DIR__ . '/../../..' . $existing['image_url'];
        if (file_exists($filePath)) {
            @unlink($filePath);
        }
    }

    $delStmt = $pdo->prepare("DELETE FROM `ambassadors` WHERE `id` = :id");
    $delStmt->execute([':id' => $id]);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Ambassador deleted successfully."
    ]);
} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to delete ambassador: " . $e->getMessage()
    ]);
}

