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

$component_id = isset($_GET['component_id']) ? (int)$_GET['component_id'] : 0;

try {
    // 1. Ensure transactions table exists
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

    // 2. Fetch borrowers for this component (or all components if component_id = 0)
    if ($component_id > 0) {
        $sql = "SELECT 
            person_name,
            SUM(CASE WHEN action_type = 'ISSUE' THEN quantity ELSE 0 END) as total_issued,
            SUM(CASE WHEN action_type = 'RETURN' THEN quantity ELSE 0 END) as total_returned,
            (SUM(CASE WHEN action_type = 'ISSUE' THEN quantity ELSE 0 END) - SUM(CASE WHEN action_type = 'RETURN' THEN quantity ELSE 0 END)) as pending_quantity,
            MAX(CASE WHEN action_type = 'ISSUE' THEN transaction_date ELSE NULL END) as last_issued_date,
            MAX(CASE WHEN action_type = 'ISSUE' THEN justification ELSE NULL END) as last_justification,
            MAX(id) as last_transaction_id
        FROM component_transactionsil
        WHERE component_id = :cid
        GROUP BY person_name
        HAVING total_issued > 0
        ORDER BY pending_quantity DESC, last_issued_date DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([':cid' => $component_id]);
    } else {
        $sql = "SELECT 
            component_id,
            component_name,
            person_name,
            SUM(CASE WHEN action_type = 'ISSUE' THEN quantity ELSE 0 END) as total_issued,
            SUM(CASE WHEN action_type = 'RETURN' THEN quantity ELSE 0 END) as total_returned,
            (SUM(CASE WHEN action_type = 'ISSUE' THEN quantity ELSE 0 END) - SUM(CASE WHEN action_type = 'RETURN' THEN quantity ELSE 0 END)) as pending_quantity,
            MAX(CASE WHEN action_type = 'ISSUE' THEN transaction_date ELSE NULL END) as last_issued_date,
            MAX(CASE WHEN action_type = 'ISSUE' THEN justification ELSE NULL END) as last_justification
        FROM component_transactionsil
        GROUP BY component_id, person_name
        HAVING total_issued > 0
        ORDER BY pending_quantity DESC, last_issued_date DESC";

        $stmt = $pdo->query($sql);
    }
    $borrowers = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Cast numeric fields
    foreach ($borrowers as &$b) {
        $b['total_issued'] = (int)$b['total_issued'];
        $b['total_returned'] = (int)$b['total_returned'];
        $b['pending_quantity'] = (int)$b['pending_quantity'];
    }
    unset($b);

    // 3. Optional: Fetch registered students from studentsil for autocomplete
    $students = [];
    try {
        $stuStmt = $pdo->query("SELECT id, name, vh_number FROM studentsil WHERE name IS NOT NULL AND name != '' ORDER BY name ASC LIMIT 300");
        $students = $stuStmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (Exception $se) {}

    echo json_encode([
        'status' => 'success',
        'component_id' => $component_id,
        'borrowers' => $borrowers,
        'registered_students' => $students
    ]);

} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

