<?php
// backend/api/certificates/bootcamp_list.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

// Attempt to create table only if user has CREATE permission; otherwise ignore so it doesn't fail when managed via phpMyAdmin
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS bootcamp_certificates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        certificate_number VARCHAR(100) NOT NULL UNIQUE,
        student_name VARCHAR(255) NOT NULL,
        roll_number VARCHAR(100) DEFAULT '',
        email VARCHAR(255) DEFAULT '',
        certificate_content TEXT,
        institution VARCHAR(255) DEFAULT 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
        department VARCHAR(255) DEFAULT '',
        bootcamp_name VARCHAR(255) DEFAULT '',
        domain VARCHAR(255) DEFAULT '',
        start_date VARCHAR(50) DEFAULT '',
        end_date VARCHAR(50) DEFAULT '',
        font_size_pt INT DEFAULT 17,
        text_color VARCHAR(30) DEFAULT '#1e293b',
        status VARCHAR(50) DEFAULT 'Issued',
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");
} catch (Throwable $t) {
    // Suppress error 1142 (CREATE command denied)
}

try {
    $stmt = $pdo->query("SELECT * FROM bootcamp_certificates ORDER BY id DESC");
    $records = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "data" => $records
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database query failed: " . $e->getMessage()
    ]);
}
