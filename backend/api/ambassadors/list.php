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
    $includeAll = isset($_GET['all']) && ($_GET['all'] === 'true' || $_GET['all'] === '1');
    $where = $includeAll ? "1=1" : "is_active = 1";

    $stmt = $pdo->prepare("SELECT * FROM `ambassadors` WHERE $where ORDER BY display_order ASC, id ASC");
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $ambassadors = array_map(function($row) {
        $row['id'] = (int)$row['id'];
        $row['display_order'] = (int)$row['display_order'];
        $row['is_active'] = (int)$row['is_active'];

        // Parse domains JSON or comma-separated string to array
        $domains = [];
        if (!empty($row['domains'])) {
            $decoded = json_decode($row['domains'], true);
            if (is_array($decoded)) {
                $domains = $decoded;
            } else {
                $domains = array_values(array_filter(array_map('trim', explode(',', $row['domains']))));
            }
        }
        $row['domains'] = $domains;
        return $row;
    }, $rows);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "data" => $ambassadors,
        "total" => count($ambassadors)
    ]);
} catch (PDOException $e) {
    // If table doesn't exist yet (code 42S02 / 1146), attempt creation defensively
    if ($e->getCode() == '42S02' || strpos($e->getMessage(), "doesn't exist") !== false) {
        try {
            $pdo->exec("CREATE TABLE IF NOT EXISTS `ambassadors` (
                `id` INT AUTO_INCREMENT PRIMARY KEY,
                `name` VARCHAR(255) NOT NULL,
                `role` VARCHAR(255) NOT NULL DEFAULT 'Student Ambassador',
                `year` VARCHAR(100) DEFAULT NULL,
                `dept` VARCHAR(255) NOT NULL,
                `college` VARCHAR(500) DEFAULT 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
                `email` VARCHAR(255) DEFAULT NULL,
                `image_url` VARCHAR(500) DEFAULT NULL,
                `domains` TEXT DEFAULT NULL,
                `display_order` INT DEFAULT 0,
                `is_active` TINYINT(1) DEFAULT 1,
                `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

            if (ob_get_length()) ob_clean();
            echo json_encode(["status" => "success", "data" => [], "total" => 0]);
            exit;
        } catch (Throwable $createErr) {
            if (ob_get_length()) ob_clean();
            echo json_encode(["status" => "success", "data" => [], "total" => 0]);
            exit;
        }
    }

    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to load ambassadors: " . $e->getMessage()
    ]);
} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to load ambassadors: " . $e->getMessage()
    ]);
}
