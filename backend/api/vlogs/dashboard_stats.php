<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

try {
    // Auto-create tables defensively if they don't exist yet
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

    // 1. Total vlogs
    $stmtV = $pdo->query("SELECT COUNT(*) FROM `vlogsil`");
    $totalVlogs = (int)$stmtV->fetchColumn();

    // 2. Total likes
    $stmtL = $pdo->query("SELECT COUNT(*) FROM `vlog_likes`");
    $totalLikes = (int)$stmtL->fetchColumn();

    // 3. Total comments
    $stmtC = $pdo->query("SELECT COUNT(*) FROM `vlog_comments`");
    $totalComments = (int)$stmtC->fetchColumn();

    // 4. Breakdown per vlog
    $stmtBreakdown = $pdo->query("
        SELECT 
            v.id,
            v.title,
            v.video_type,
            v.duration,
            v.is_active,
            v.created_at,
            COALESCE((SELECT COUNT(*) FROM `vlog_likes` WHERE `vlog_id` = v.id), 0) AS likes_count,
            COALESCE((SELECT COUNT(*) FROM `vlog_comments` WHERE `vlog_id` = v.id), 0) AS comments_count
        FROM `vlogsil` v
        ORDER BY v.display_order ASC, v.created_at DESC
    ");
    $vlogsSummary = $stmtBreakdown->fetchAll(PDO::FETCH_ASSOC);

    foreach ($vlogsSummary as &$vs) {
        $vs['likes_count'] = (int)$vs['likes_count'];
        $vs['comments_count'] = (int)$vs['comments_count'];
    }

    // 5. Recent comments feed
    $stmtRecent = $pdo->query("
        SELECT 
            c.id,
            c.vlog_id,
            c.author_name,
            c.comment_text,
            c.created_at,
            v.title AS vlog_title
        FROM `vlog_comments` c
        JOIN `vlogsil` v ON c.vlog_id = v.id
        ORDER BY c.created_at DESC
        LIMIT 20
    ");
    $recentComments = $stmtRecent ? $stmtRecent->fetchAll(PDO::FETCH_ASSOC) : [];

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "data" => [
            "total_vlogs" => $totalVlogs,
            "total_likes" => $totalLikes,
            "total_comments" => $totalComments,
            "vlogs_summary" => $vlogsSummary,
            "recent_comments" => $recentComments
        ]
    ]);

} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Dashboard stats error: " . $e->getMessage()
    ]);
}
?>
