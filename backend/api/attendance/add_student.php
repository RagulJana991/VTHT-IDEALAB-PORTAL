<?php
// backend/api/attendance/add_student.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        echo json_encode([
            "status" => "error",
            "message" => "Fatal PHP Error: " . $error['message']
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

require_once "../../config/db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid JSON payload"]);
    exit;
}

$name = trim($data['name'] ?? '');
$vh_number = strtoupper(str_replace(' ', '', trim($data['vh_number'] ?? '')));
$dept_id = intval($data['department_id'] ?? 0);
$year_id = intval($data['academic_year_id'] ?? 0);
$email = trim($data['email'] ?? '');
$project_title = trim($data['project_title'] ?? '');

if (!$name || !$vh_number || !$dept_id || !$year_id || !$email) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "All required fields must be completed."]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Please enter a valid email address."]);
    exit;
}

try {
    // Check if VH Number or Email already exists in dedicated portal_studentsil table
    $check = $pdo->prepare("SELECT id, vh_number, email FROM portal_studentsil WHERE vh_number = ? OR email = ? LIMIT 1");
    $check->execute([$vh_number, $email]);
    $existing = $check->fetch();

    if ($existing) {
        if (strcasecmp($existing['vh_number'], $vh_number) === 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "A student with this VH number ($vh_number) already exists in the Attendance Portal."]);
            exit;
        } else {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "A student with this email address ($email) already exists in the Attendance Portal."]);
            exit;
        }
    }

    // Insert into portal_studentsil
    $sql = "INSERT INTO portal_studentsil (name, email, vh_number, department_id, academic_year_id, project_title, is_active, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, 1, NOW())";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$name, $email, $vh_number, $dept_id, $year_id, $project_title]);
    $student_id = $pdo->lastInsertId();

    // If project_title is provided, record it in project_submissionsil for reporting reference
    if ($project_title && $student_id) {
        $stmt_dept = $pdo->prepare("SELECT name FROM departmentsil WHERE id = ?");
        $stmt_dept->execute([$dept_id]);
        $dept_name = $stmt_dept->fetchColumn() ?: '';

        $stmt_year = $pdo->prepare("SELECT label FROM academic_yearsil WHERE id = ?");
        $stmt_year->execute([$year_id]);
        $year_label = $stmt_year->fetchColumn() ?: '';

        $sql_proj = "INSERT INTO project_submissionsil (student_id, user_type, student_name, vh_number, dept_name, academic_year, mobile, email, project_title, description, domain, lab_type, status, created_at)
                     VALUES (?, 'INSTITUTIONAL', ?, ?, ?, ?, '', ?, ?, 'IDEA Lab Project', 'GENERAL', 'IDEA LAB', 'PENDING', NOW())";
        $stmt_p = $pdo->prepare($sql_proj);
        $stmt_p->execute([$student_id, $name, $vh_number, $dept_name, $year_label, $email, $project_title]);
    }

    echo json_encode([
        "status" => "success",
        "message" => "Student added successfully to Attendance Portal!",
        "student_id" => $student_id
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
