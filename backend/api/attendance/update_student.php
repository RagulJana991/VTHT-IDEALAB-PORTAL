<?php
// backend/api/attendance/update_student.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$input = file_get_contents("php://input");
$data = json_decode($input, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid JSON payload"]);
    exit;
}

$student_id = intval($data['student_id'] ?? $data['id'] ?? 0);
$name = trim($data['name'] ?? '');
$vh_number = strtoupper(str_replace(' ', '', trim($data['vh_number'] ?? '')));
$dept_id = intval($data['department_id'] ?? 0);
$year_id = intval($data['academic_year_id'] ?? 0);
$email = trim($data['email'] ?? '');
$mobile_number = trim($data['mobile_number'] ?? '');
$project_title = trim($data['project_title'] ?? '');
$section = trim($data['section'] ?? '');
$roll_number = trim($data['roll_number'] ?? '');

if (!$student_id || !$name || !$vh_number || !$dept_id || !$year_id || !$email) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Student ID, Name, VH Number, Department, Academic Year, and Email are required."]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Please enter a valid email address."]);
    exit;
}

try {
    // 1. Verify student exists
    $check_exist = $pdo->prepare("SELECT id FROM portal_studentsil WHERE id = ? LIMIT 1");
    $check_exist->execute([$student_id]);
    if (!$check_exist->fetch()) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Student not found."]);
        exit;
    }

    // 2. Check duplicate VH number or Email on other student records
    $check_dup = $pdo->prepare("SELECT id, vh_number, email FROM portal_studentsil WHERE (vh_number = ? OR email = ?) AND id != ? LIMIT 1");
    $check_dup->execute([$vh_number, $email, $student_id]);
    $existing = $check_dup->fetch();

    if ($existing) {
        if (strcasecmp($existing['vh_number'], $vh_number) === 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Another student with VH number ($vh_number) already exists."]);
            exit;
        } else {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Another student with email address ($email) already exists."]);
            exit;
        }
    }

    // 3. Ensure columns exist before executing update (safeguard)
    try {
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(20) DEFAULT ''");
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS section VARCHAR(10) DEFAULT ''");
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS roll_number VARCHAR(50) DEFAULT ''");
    } catch (Throwable $t) {
        // Ignore column addition errors if already present
    }

    // 4. Perform Update Query
    $sql = "UPDATE portal_studentsil 
            SET name = ?, email = ?, vh_number = ?, department_id = ?, academic_year_id = ?, 
                project_title = ?, mobile_number = ?, section = ?, roll_number = ?
            WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$name, $email, $vh_number, $dept_id, $year_id, $project_title, $mobile_number, $section, $roll_number, $student_id]);

    // 5. Update project_submissionsil if project_title exists
    if ($project_title) {
        $stmt_dept = $pdo->prepare("SELECT name FROM departmentsil WHERE id = ?");
        $stmt_dept->execute([$dept_id]);
        $dept_name = $stmt_dept->fetchColumn() ?: '';

        $stmt_year = $pdo->prepare("SELECT label FROM academic_yearsil WHERE id = ?");
        $stmt_year->execute([$year_id]);
        $year_label = $stmt_year->fetchColumn() ?: '';

        $stmt_p = $pdo->prepare("UPDATE project_submissionsil 
                                 SET student_name = ?, vh_number = ?, dept_name = ?, academic_year = ?, email = ?, mobile = ?, project_title = ? 
                                 WHERE student_id = ?");
        $stmt_p->execute([$name, $vh_number, $dept_name, $year_label, $email, $mobile_number, $project_title, $student_id]);
    }

    echo json_encode([
        "status" => "success",
        "message" => "Student details updated successfully!"
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
