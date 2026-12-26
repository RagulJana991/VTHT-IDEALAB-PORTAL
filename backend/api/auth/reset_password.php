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

if (!isset($data['vh_number']) || !isset($data['email'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'VH number and email are required']);
    exit();
}

$vh_number = trim($data['vh_number']);
$email = trim($data['email']);

try {
    // Verify student exists with matching VH number and email
    $query = "SELECT id, name, email, vh_number FROM studentsil 
              WHERE vh_number = :vh_number AND email = :email AND is_active = 1";
    
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(':vh_number', $vh_number);
    $stmt->bindParam(':email', $email);
    $stmt->execute();

    $student = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$student) {
        http_response_code(404);
        echo json_encode([
            'status' => 'error',
            'message' => 'No account found with this VH number and email combination'
        ]);
        exit();
    }

    // Reset password to VH number (default password)
    $query_reset = "UPDATE studentsil 
                    SET password_hash = NULL, 
                        is_first_login = 1,
                        password_updated_at = NOW()
                    WHERE id = :student_id";
    
    $stmt_reset = $pdo->prepare($query_reset);
    $stmt_reset->bindParam(':student_id', $student['id']);
    $stmt_reset->execute();

    echo json_encode([
        'status' => 'success',
        'message' => 'Password has been reset. You can now login using your VH number as the password.',
        'data' => [
            'vh_number' => $student['vh_number']
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
