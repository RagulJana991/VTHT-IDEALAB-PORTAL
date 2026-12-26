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

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true) ?: $_POST;

$component_name = isset($data['component_name']) ? trim($data['component_name']) : '';
$room_number = isset($data['room_number']) ? trim($data['room_number']) : '';
$cupboard_number = isset($data['cupboard_number']) ? trim($data['cupboard_number']) : '';
$quantity = isset($data['quantity']) ? (int)$data['quantity'] : 1;
if ($quantity < 0) {
    $quantity = 1;
}

if (empty($component_name) || empty($room_number) || empty($cupboard_number)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Component name, room number, and cupboard number are all required.'
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO componentsil (component_name, room_number, cupboard_number, quantity, is_available) VALUES (:cname, :room, :cupboard, :qty, 1)");
    $stmt->execute([
        ':cname' => $component_name,
        ':room' => $room_number,
        ':cupboard' => $cupboard_number,
        ':qty' => $quantity
    ]);
    $newId = $pdo->lastInsertId();

    // Log initial stock creation in component_transactionsil
    try {
        $transStmt = $pdo->prepare("INSERT INTO component_transactionsil (component_id, component_name, action_type, quantity, previous_quantity, new_quantity, person_name, justification, transaction_date) VALUES (:cid, :cname, 'INITIAL', :qty, 0, :qty, 'Lab Admin', 'Initial Inventory Stock Added', :tdate)");
        $transStmt->execute([
            ':cid' => (int)$newId,
            ':cname' => $component_name,
            ':qty' => $quantity,
            ':tdate' => date('Y-m-d')
        ]);
    } catch (Exception $te) {
        // Log transaction table creation error gracefully if any
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Component added successfully',
        'data' => [
            'id' => (int)$newId,
            'component_name' => $component_name,
            'room_number' => $room_number,
            'cupboard_number' => $cupboard_number,
            'quantity' => $quantity,
            'created_at' => date('Y-m-d H:i:s')
        ]
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
