<?php
require_once __DIR__ . '/../../config/db.php';

try {
    // 1. Table for likes (tracks likes by user/client identifier per vlog)
    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_likes` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `user_identifier` VARCHAR(100) NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog` (`vlog_id`),
        INDEX `idx_user` (`user_identifier`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    // 2. Table for comments (tracks real comments posted by viewers/students/faculty)
    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_comments` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `author_name` VARCHAR(100) NOT NULL,
        `comment_text` TEXT NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_comment` (`vlog_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    echo json_encode([
        "status" => "success",
        "message" => "Tables vlog_likes and vlog_comments created successfully."
    ]);
} catch (Exception $e) {
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>

