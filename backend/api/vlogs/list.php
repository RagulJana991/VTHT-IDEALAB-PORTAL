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
    // 1. Auto-create tables defensively if they don't exist yet
    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlogsil` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `title` VARCHAR(255) NOT NULL,
        `caption` TEXT DEFAULT NULL,
        `video_url` VARCHAR(500) NOT NULL,
        `video_type` VARCHAR(50) DEFAULT 'file',
        `thumbnail_url` VARCHAR(500) DEFAULT NULL,
        `duration` VARCHAR(50) DEFAULT NULL,
        `display_order` INT DEFAULT 0,
        `is_active` TINYINT(1) DEFAULT 1,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_likes` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `user_identifier` VARCHAR(100) NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_likes_vlog_id` (`vlog_id`),
        INDEX `idx_vlog_likes_user` (`user_identifier`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_comments` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `author_name` VARCHAR(100) NOT NULL,
        `comment_text` TEXT NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_comments_vlog_id` (`vlog_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    $includeInactive = isset($_GET['all']) && ($_GET['all'] === 'true' || $_GET['all'] === '1');
    $clientId = trim($_GET['client_id'] ?? '');

    $whereClause = $includeInactive ? "1=1" : "v.is_active = 1";

    $sql = "SELECT 
                v.*,
                COALESCE((SELECT COUNT(*) FROM `vlog_likes` WHERE `vlog_id` = v.id), 0) AS likes_count,
                COALESCE((SELECT COUNT(*) FROM `vlog_comments` WHERE `vlog_id` = v.id), 0) AS comments_count,
                " . (!empty($clientId) ? "COALESCE((SELECT COUNT(*) FROM `vlog_likes` WHERE `vlog_id` = v.id AND `user_identifier` = :clientId), 0)" : "0") . " AS is_liked
            FROM `vlogsil` v
            WHERE {$whereClause}
            ORDER BY v.display_order ASC, v.created_at DESC";

    $stmt = $pdo->prepare($sql);
    if (!empty($clientId)) {
        $stmt->bindParam(':clientId', $clientId);
    }
    $stmt->execute();
    $vlogs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Cast integer counts
    foreach ($vlogs as &$v) {
        $v['likes_count'] = (int)($v['likes_count'] ?? 0);
        $v['comments_count'] = (int)($v['comments_count'] ?? 0);
        $v['is_liked'] = ((int)($v['is_liked'] ?? 0)) > 0;
    }

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "count" => count($vlogs),
        "data" => $vlogs
    ]);
} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch vlogs: " . $e->getMessage()
    ]);
}
?>
