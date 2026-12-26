<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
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

    // 1. Fetch current record to delete local files if any
    $stmt = $pdo->prepare("SELECT * FROM `vlogsil` WHERE `id` = ?");
    $stmt->execute([$id]);
    $vlog = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$vlog) {
        if (ob_get_length()) ob_clean();
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Vlog not found."]);
        exit;
    }

    // 2. Delete files from disk if local
    $projectRoot = realpath(__DIR__ . '/../../../');
    if (!empty($vlog['video_url']) && strpos($vlog['video_url'], '/uploads/vlogs/') === 0) {
        $videoFilePath = $projectRoot . $vlog['video_url'];
        if (file_exists($videoFilePath)) {
            @unlink($videoFilePath);
        }
    }
    if (!empty($vlog['thumbnail_url']) && strpos($vlog['thumbnail_url'], '/uploads/vlogs/') === 0) {
        $thumbFilePath = $projectRoot . $vlog['thumbnail_url'];
        if (file_exists($thumbFilePath)) {
            @unlink($thumbFilePath);
        }
    }

    // 3. Delete from database
    $delStmt = $pdo->prepare("DELETE FROM `vlogsil` WHERE `id` = ?");
    $delStmt->execute([$id]);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Vlog deleted successfully!"
    ]);

} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to delete vlog: " . $e->getMessage()
    ]);
}
?>

