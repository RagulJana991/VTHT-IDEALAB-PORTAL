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

$role = isset($_GET['role']) ? strtolower(trim($_GET['role'])) : 'student';
$passkey = isset($_GET['passkey']) ? trim($_GET['passkey']) : '';
$isPrivileged = ($role === 'admin') || (strtoupper($passkey) === 'IDEALAB!@#');

try {
    if ($isPrivileged) {
        // Admin or privileged passkey gets full storage info & quantity
        $stmt = $pdo->query("SELECT id, component_name, room_number, cupboard_number, quantity, is_available, created_at FROM componentsil ORDER BY id DESC");
    } else {
        // Students/Public ONLY get component_name, quantity, and availability; NEVER room or cupboard numbers
        $stmt = $pdo->query("SELECT id, component_name, quantity, is_available, created_at FROM componentsil WHERE is_available = 1 ORDER BY id DESC");
    }
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'data' => $rows
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
