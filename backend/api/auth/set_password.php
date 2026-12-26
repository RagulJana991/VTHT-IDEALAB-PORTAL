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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
    exit();
}

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['student_id']) || !isset($data['new_password']) || !isset($data['confirm_password'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Student ID, new password, and confirm password are required']);
    exit();
}

$student_id = intval($data['student_id']);
$new_password = trim($data['new_password']);
$confirm_password = trim($data['confirm_password']);

// Validate passwords match
if ($new_password !== $confirm_password) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Passwords do not match']);
    exit();
}

// Validate password strength
if (strlen($new_password) < 6) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Password must be at least 6 characters long']);
    exit();
}

try {
    // Hash the password
    $password_hash = password_hash($new_password, PASSWORD_DEFAULT);
    
    // Update student password
    $query = "UPDATE studentsil 
              SET password_hash = :password_hash, 
                  password_updated_at = NOW(), 
                  is_first_login = 0 
              WHERE id = :student_id";
    
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':password_hash', $password_hash);
    $stmt->bindParam(':student_id', $student_id);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        echo json_encode([
            'status' => 'success',
            'message' => 'Password set successfully'
        ]);
    } else {
        http_response_code(404);
        echo json_encode([
            'status' => 'error',
            'message' => 'Student not found'
        ]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
