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
    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_likes` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `user_identifier` VARCHAR(100) NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_likes_vlog_id` (`vlog_id`),
        INDEX `idx_vlog_likes_user` (`user_identifier`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?: $_POST;

    $vlogId = isset($input['vlog_id']) ? (int)$input['vlog_id'] : 0;
    $userIdentifier = trim($input['user_identifier'] ?? '');
    $forceLike = isset($input['force_like']) && ($input['force_like'] === true || $input['force_like'] === 'true' || $input['force_like'] === 1 || $input['force_like'] === '1');

    if ($vlogId <= 0) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid vlog_id is required."]);
        exit;
    }

    if (empty($userIdentifier)) {
        // Fall back to client remote IP if client identifier not provided
        $userIdentifier = $_SERVER['REMOTE_ADDR'] ?? 'anonymous_user';
    }

    // Check if user already liked this vlog
    $checkStmt = $pdo->prepare("SELECT `id` FROM `vlog_likes` WHERE `vlog_id` = ? AND `user_identifier` = ? LIMIT 1");
    $checkStmt->execute([$vlogId, $userIdentifier]);
    $existing = $checkStmt->fetch(PDO::FETCH_ASSOC);

    $isLiked = false;

    if ($existing) {
        if ($forceLike) {
            $isLiked = true;
        } else {
            // Unlike
            $delStmt = $pdo->prepare("DELETE FROM `vlog_likes` WHERE `id` = ?");
            $delStmt->execute([$existing['id']]);
            $isLiked = false;
        }
    } else {
        // Like
        $insStmt = $pdo->prepare("INSERT INTO `vlog_likes` (`vlog_id`, `user_identifier`) VALUES (?, ?)");
        $insStmt->execute([$vlogId, $userIdentifier]);
        $isLiked = true;
    }

    // Get fresh total likes count
    $countStmt = $pdo->prepare("SELECT COUNT(*) FROM `vlog_likes` WHERE `vlog_id` = ?");
    $countStmt->execute([$vlogId]);
    $likesCount = (int)$countStmt->fetchColumn();

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "liked" => $isLiked,
        "likes_count" => $likesCount,
        "vlog_id" => $vlogId
    ]);

} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update like: " . $e->getMessage()
    ]);
}
?>

