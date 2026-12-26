<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['hts_id']) || !isset($data['email'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'HTS ID and email are required']);
    exit();
}

$hts_id = trim($data['hts_id']);
$email = trim($data['email']);

try {
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE hts_id = :hts_id AND email = :email");
    $stmt->execute(['hts_id' => $hts_id, 'email' => $email]);
    $admin = $stmt->fetch();

    if ($admin) {
        echo json_encode(['status' => 'success', 'message' => 'Verification successful. Now reset your password.']);
    } else {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Invalid HTS ID or email. Registration not found.']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $e->getMessage()]);
}
?>
