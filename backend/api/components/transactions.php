<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../../config/db.php';

$component_id = isset($_GET['component_id']) && $_GET['component_id'] !== 'all' ? (int)$_GET['component_id'] : 0;
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
if ($limit <= 0 || $limit > 500) $limit = 100;

try {
    // Ensure table exists
    $pdo->exec("CREATE TABLE IF NOT EXISTS component_transactionsil (
        id INT AUTO_INCREMENT PRIMARY KEY,
        component_id INT NOT NULL,
        component_name VARCHAR(255) NOT NULL,
        action_type VARCHAR(20) NOT NULL,
        quantity INT NOT NULL,
        previous_quantity INT NOT NULL,
        new_quantity INT NOT NULL,
        person_name VARCHAR(255) NOT NULL,
        justification TEXT NULL,
        transaction_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_comp_id (component_id),
        INDEX idx_action (action_type),
        INDEX idx_date (transaction_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8");

    if ($component_id > 0) {
        $stmt = $pdo->prepare("SELECT * FROM component_transactionsil WHERE component_id = :cid ORDER BY id DESC LIMIT :lim");
        $stmt->bindValue(':cid', $component_id, PDO::PARAM_INT);
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();
    } else {
        $stmt = $pdo->prepare("SELECT * FROM component_transactionsil ORDER BY id DESC LIMIT :lim");
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();
    }

    $transactions = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $transactions
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

