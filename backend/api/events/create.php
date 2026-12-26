<?php
// backend/api/events/create.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors and return JSON instead of HTML 500
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        echo json_encode([
            "status" => "error",
            "message" => "Fatal PHP Error: " . $error['message'] . " in " . basename($error['file']) . " line " . $error['line']
        ]);
        exit;
    }
});

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

ini_set('display_errors', 0); 
error_reporting(E_ALL);

// Setup absolute log path
$logDir = __DIR__ . '/../../logs';
if (!is_dir($logDir)) {
    @mkdir($logDir, 0755, true);
}
if (is_writable($logDir)) {
    ini_set('error_log', $logDir . '/dept_errors.log');
}

require_once __DIR__ . "/../../config/db.php";

try {
    // Check DB Connection
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "error", "message" => "Database connection is unavailable."]);
        exit;
    }

    // 1. Extract data from $_POST (since it's FormData)
    $event_number = trim($_POST['event_number'] ?? '');
    $event_type = trim($_POST['event_type'] ?? '');
    $department_id = !empty($_POST['department_id']) ? $_POST['department_id'] : 'All';
    $academic_year_id = !empty($_POST['academic_year_id']) ? $_POST['academic_year_id'] : null;
    $section_id = !empty($_POST['section_id']) ? $_POST['section_id'] : null;
    $student_type_id = !empty($_POST['student_type_id']) ? $_POST['student_type_id'] : null;
    $event_name = trim($_POST['event_name'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $start_date = trim($_POST['start_date'] ?? '');
    $end_date = trim($_POST['end_date'] ?? '');
    $admin_id = intval($_POST['admin_id'] ?? 1);

    if (empty($event_number) || empty($event_type) || empty($event_name) || empty($start_date) || empty($end_date)) {
        echo json_encode(["status" => "error", "message" => "Missing mandatory fields (Event Type, Name, Start/End Date, or Event Number)"]);
        exit;
    }

    // 2. Handle File Uploads (Absolute path handling)
    $upload_dir = __DIR__ . '/../../uploads/events/';
    if (!is_dir($upload_dir)) {
        @mkdir($upload_dir, 0755, true);
    }

    $approval_doc_path = null;
    if (isset($_FILES['approval_doc']) && $_FILES['approval_doc']['error'] === UPLOAD_ERR_OK) {
        $file_ext = strtolower(pathinfo($_FILES['approval_doc']['name'], PATHINFO_EXTENSION));
        $file_name = "approval_" . time() . "_" . uniqid() . "." . $file_ext;
        $target_path = $upload_dir . $file_name;
        if (@move_uploaded_file($_FILES['approval_doc']['tmp_name'], $target_path)) {
            $approval_doc_path = "uploads/events/" . $file_name;
        }
    }

    $brochure_path = null;
    if (isset($_FILES['brochure']) && $_FILES['brochure']['error'] === UPLOAD_ERR_OK) {
        $file_ext = strtolower(pathinfo($_FILES['brochure']['name'], PATHINFO_EXTENSION));
        $file_name = "brochure_" . time() . "_" . uniqid() . "." . $file_ext;
        $target_path = $upload_dir . $file_name;
        if (@move_uploaded_file($_FILES['brochure']['tmp_name'], $target_path)) {
            $brochure_path = "uploads/events/" . $file_name;
        }
    }

    // 3. Insert into Database
    $stmt = $pdo->prepare("
        INSERT INTO eventsil (
            event_number, event_type, department_id, academic_year_id, section_id, student_type_id,
            event_name, description, start_date, end_date, 
            approval_doc_path, brochure_path, created_by_admin, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT')
    ");

    $success = $stmt->execute([
        $event_number, $event_type, $department_id, $academic_year_id, $section_id, $student_type_id,
        $event_name, $description, $start_date, $end_date,
        $approval_doc_path, $brochure_path, $admin_id
    ]);

    if ($success) {
        $event_id = $pdo->lastInsertId();
        
        echo json_encode([
            "status" => "success",
            "message" => "Event created successfully as DRAFT.",
            "data" => ["event_id" => $event_id]
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to save event to database"]);
    }

} catch (Throwable $e) {
    error_log("[EVENT CREATE ERROR] " . $e->getMessage() . " in " . $e->getFile() . ":" . $e->getLine());
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
