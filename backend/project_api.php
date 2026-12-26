<?php
/**
 * AICTE Website Project - Unified Project API Router
 * Bypasses subdirectory permission blocks by running inside the working backend/ folder.
 */

// Set CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 1. Resolve action parameter
$action = $_GET['action'] ?? $_POST['action'] ?? '';

// Check if action is specified in a JSON payload body
if (empty($action)) {
    $rawBody = file_get_contents("php://input");
    $json = json_decode($rawBody, true);
    if (is_array($json) && isset($json['action'])) {
        $action = $json['action'];
    }
}

// 2. Route request to appropriate script internally
if ($action === 'list') {
    require_once __DIR__ . '/api/project/list.php';
} elseif ($action === 'completed_list') {
    require_once __DIR__ . '/api/project/completed_list.php';
} elseif ($action === 'submit') {
    require_once __DIR__ . '/api/project/submit.php';
} elseif ($action === 'decision') {
    require_once __DIR__ . '/api/project/decision.php';
} elseif ($action === 'resubmit') {
    require_once __DIR__ . '/api/project/resubmit.php';
} elseif ($action === 'save_review_remarks') {
    require_once __DIR__ . '/api/project/save_review_remarks.php';
} elseif ($action === 'complete_project') {
    require_once __DIR__ . '/api/project/complete_project.php';
} elseif ($action === 'send_otp') {
    require_once __DIR__ . '/api/project/send_otp.php';
} else {
    echo json_encode([
        "status" => "error", 
        "message" => "Invalid or missing action in project router. Provided action: " . htmlspecialchars($action)
    ]);
}
?>
