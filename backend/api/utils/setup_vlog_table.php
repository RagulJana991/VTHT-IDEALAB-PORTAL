<?php
require_once __DIR__ . "/../../config/db.php";

header('Content-Type: application/json');

try {
    $sql = "CREATE TABLE IF NOT EXISTS `vlogsil` (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;";

    $pdo->exec($sql);

    // Also create synonym view if needed
    try {
        $pdo->exec("CREATE OR REPLACE VIEW `vlogs` AS SELECT * FROM `vlogsil`");
    } catch (Exception $e) {
        // View creation is optional
    }

    echo json_encode([
        "status" => "success",
        "message" => "Table 'vlogsil' created/verified successfully."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}
?>
