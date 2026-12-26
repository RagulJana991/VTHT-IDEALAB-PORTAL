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

$vh_number = isset($data['vh_number']) ? trim($data['vh_number']) : '';
$passkey = isset($data['passkey']) ? trim($data['passkey']) : '';

if (empty($vh_number)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Please enter your VH Number.'
    ]);
    exit;
}

if (empty($passkey)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Please enter the pass key.'
    ]);
    exit;
}

// Passkey verification logic
// 1. Privileged Passkey -> Reveals Room Number and Cupboard Number
$FULL_ACCESS_PASSKEYS = ['IDEALAB!@#'];
// 2. Standard Passkey -> Hides Room Number and Cupboard Number
$STANDARD_PASSKEYS = ['IDEALAB', 'IDEALAB@2025', 'IDEA@123', 'IDEA123', '123456'];

$normalizedPasskey = strtoupper($passkey);
$show_locations = false;
$access_level = 'standard';
$isPasskeyValid = false;

foreach ($FULL_ACCESS_PASSKEYS as $fp) {
    if (strtoupper($fp) === $normalizedPasskey) {
        $isPasskeyValid = true;
        $show_locations = true;
        $access_level = 'full';
        break;
    }
}

if (!$isPasskeyValid) {
    foreach ($STANDARD_PASSKEYS as $sp) {
        if (strtoupper($sp) === $normalizedPasskey) {
            $isPasskeyValid = true;
            $show_locations = false;
            $access_level = 'standard';
            break;
        }
    }
}

$ip_address = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

// Lookup student name from studentsil if registered
$student_name = null;
try {
    $stmt = $pdo->prepare("SELECT name FROM studentsil WHERE LOWER(TRIM(vh_number)) = LOWER(TRIM(:vh)) LIMIT 1");
    $stmt->execute([':vh' => $vh_number]);
    $student = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($student && !empty($student['name'])) {
        $student_name = $student['name'];
    }
} catch (Exception $e) {
    // Ignore error
}

if (!$isPasskeyValid) {
    // Log failed attempt
    try {
        $logStmt = $pdo->prepare("INSERT INTO component_access_logsil (vh_number, student_name, status, ip_address) VALUES (:vh, :name, 'FAILED_PASSKEY', :ip)");
        $logStmt->execute([
            ':vh' => $vh_number,
            ':name' => $student_name,
            ':ip' => $ip_address
        ]);
    } catch (Exception $e) {}

    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid pass key. Please enter the valid permanent pass key.'
    ]);
    exit;
}

// Log successful access with privilege status
$logStatus = $show_locations ? 'SUCCESS_PRIVILEGED' : 'SUCCESS_STANDARD';
try {
    $logStmt = $pdo->prepare("INSERT INTO component_access_logsil (vh_number, student_name, status, ip_address) VALUES (:vh, :name, :status, :ip)");
    $logStmt->execute([
        ':vh' => $vh_number,
        ':name' => $student_name,
        ':status' => $logStatus,
        ':ip' => $ip_address
    ]);
} catch (Exception $e) {}

// Retrieve components
// When $show_locations is true (passkey IDEALAB!@#), room_number and cupboard_number are included
// Otherwise, room_number and cupboard_number are strictly excluded
try {
    if ($show_locations) {
        $compStmt = $pdo->query("SELECT id, component_name, room_number, cupboard_number, quantity, is_available, created_at FROM componentsil WHERE is_available = 1 ORDER BY id DESC");
    } else {
        $compStmt = $pdo->query("SELECT id, component_name, quantity, is_available, created_at FROM componentsil WHERE is_available = 1 ORDER BY id DESC");
    }
    $components = $compStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'message' => 'Authentication successful',
        'access_level' => $access_level,
        'show_locations' => $show_locations,
        'user' => [
            'vh_number' => $vh_number,
            'student_name' => $student_name ?: $vh_number
        ],
        'components' => $components
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to load components: ' . $e->getMessage()
    ]);
}
