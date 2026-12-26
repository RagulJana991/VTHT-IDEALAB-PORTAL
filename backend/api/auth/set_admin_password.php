<?php
// api/auth/set_admin_password.php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
    exit();
}

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['admin_id']) || !isset($data['new_password'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Admin ID and new password are required']);
    exit();
}

$admin_id = intval($data['admin_id']);
$new_password = $data['new_password'];

// Hash the password
$password_hash = password_hash($new_password, PASSWORD_DEFAULT);

try {
    // Check if admin exists and is actually in first login mode
    $stmt = $pdo->prepare("SELECT id, is_first_login FROM admins WHERE id = :admin_id");
    $stmt->execute(['admin_id' => $admin_id]);
    $admin = $stmt->fetch();

    if (!$admin) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Admin record not found']);
        exit();
    }

    // Update password and unset first login flag
    $updateStmt = $pdo->prepare("UPDATE admins SET password = :password_hash, is_first_login = 0 WHERE id = :admin_id");
    $result = $updateStmt->execute([
        'password_hash' => $password_hash,
        'admin_id' => $admin_id
    ]);

    if ($result) {
        echo json_encode([
            'status' => 'success', 
            'message' => 'Admin password set successfully. You can now login with your new password.'
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Failed to update admin password']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>
