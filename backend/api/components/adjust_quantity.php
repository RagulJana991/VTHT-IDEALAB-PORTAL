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

// Accept JSON or Form Data
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true) ?: $_POST;

$component_id = isset($data['component_id']) ? (int)$data['component_id'] : 0;
$action = isset($data['action']) ? strtolower(trim($data['action'])) : ''; // 'reduce'/'issue' or 'add'/'return'/'restock'
$quantity = isset($data['quantity']) ? (int)$data['quantity'] : 0;
$person_name = isset($data['person_name']) ? trim($data['person_name']) : '';
$justification = isset($data['justification']) ? trim($data['justification']) : '';
$transaction_date = isset($data['transaction_date']) && !empty(trim($data['transaction_date'])) 
    ? trim($data['transaction_date']) 
    : date('Y-m-d');

if (!$component_id) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid or missing component ID.'
    ]);
    exit;
}

if ($quantity <= 0) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Quantity must be a positive number greater than 0.'
    ]);
    exit;
}

// Normalize action type
$isReduce = in_array($action, ['reduce', 'issue', 'minus', 'decrease']);
$isAdd = in_array($action, ['add', 'return', 'plus', 'increase', 'restock']);

if (!$isReduce && !$isAdd) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid action type. Expected "reduce" (issue) or "add" (return).'
    ]);
    exit;
}

// Validation specific to reducing (issuing component)
if ($isReduce) {
    if (empty($person_name)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Please enter the name of the person to whom the component is being issued.'
        ]);
        exit;
    }
    if (empty($justification)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Please provide a justification for reducing/issuing the component.'
        ]);
        exit;
    }
}

// Validation specific to adding (returning component)
if ($isAdd) {
    if (empty($person_name)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Please enter the name of the person returning the component (or mark who returned it).'
        ]);
        exit;
    }
    if (empty($justification)) {
        $justification = 'Returned Component';
    }
}

// Ensure transaction table exists before beginning transaction (DDL causes implicit commit in MySQL)
try {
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
} catch (Exception $e) {}

try {
    $pdo->beginTransaction();

    // Fetch current component row
    $fetchStmt = $pdo->prepare("SELECT id, component_name, room_number, cupboard_number, quantity, is_available FROM componentsil WHERE id = :id FOR UPDATE");
    $fetchStmt->execute([':id' => $component_id]);
    $component = $fetchStmt->fetch(PDO::FETCH_ASSOC);

    if (!$component) {
        $pdo->rollBack();
        echo json_encode([
            'status' => 'error',
            'message' => 'Component not found.'
        ]);
        exit;
    }

    $currentQuantity = (int)$component['quantity'];

    if ($isReduce) {
        if ($currentQuantity < $quantity) {
            $pdo->rollBack();
            echo json_encode([
                'status' => 'error',
                'message' => "Cannot reduce {$quantity} item(s). Only {$currentQuantity} item(s) are currently in stock."
            ]);
            exit;
        }
        $newQuantity = $currentQuantity - $quantity;
        $actionType = 'ISSUE';
    } else {
        $newQuantity = $currentQuantity + $quantity;
        $actionType = 'RETURN';
    }

    $isAvailable = $newQuantity > 0 ? 1 : 0;

    // Update componentsil
    $upStmt = $pdo->prepare("UPDATE componentsil SET quantity = :new_qty, is_available = :avail WHERE id = :id");
    $upStmt->execute([
        ':new_qty' => $newQuantity,
        ':avail' => $isAvailable,
        ':id' => $component_id
    ]);

    // Insert transaction log
    $logStmt = $pdo->prepare("INSERT INTO component_transactionsil 
        (component_id, component_name, action_type, quantity, previous_quantity, new_quantity, person_name, justification, transaction_date) 
        VALUES (:cid, :cname, :action_type, :qty, :prev_qty, :new_qty, :pname, :just, :tdate)");
    $logStmt->execute([
        ':cid' => $component_id,
        ':cname' => $component['component_name'],
        ':action_type' => $actionType,
        ':qty' => $quantity,
        ':prev_qty' => $currentQuantity,
        ':new_qty' => $newQuantity,
        ':pname' => $person_name,
        ':just' => $justification,
        ':tdate' => $transaction_date
    ]);
    $transactionId = $pdo->lastInsertId();

    $pdo->commit();

    echo json_encode([
        'status' => 'success',
        'message' => $isReduce 
            ? "Successfully issued {$quantity} item(s) to {$person_name}."
            : "Successfully registered return of {$quantity} item(s) from {$person_name}.",
        'data' => [
            'transaction_id' => (int)$transactionId,
            'component_id' => $component_id,
            'component_name' => $component['component_name'],
            'action_type' => $actionType,
            'quantity_changed' => $quantity,
            'previous_quantity' => $currentQuantity,
            'new_quantity' => $newQuantity,
            'person_name' => $person_name,
            'justification' => $justification,
            'transaction_date' => $transaction_date,
            'is_available' => $isAvailable
        ]
    ]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
