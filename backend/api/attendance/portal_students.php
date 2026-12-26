<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

// backend/api/attendance/portal_students.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        if (ob_get_length()) ob_clean();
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

require_once "../../config/db.php";

$dept_id = $_GET['department_id'] ?? $_GET['dept_id'] ?? null;
$dept_code = $_GET['department_code'] ?? $_GET['dept_code'] ?? null;
$session_date = $_GET['date'] ?? $_GET['session_date'] ?? date('Y-m-d');
$session_type = $_GET['session'] ?? $_GET['session_type'] ?? 'FN';

try {
    // Ensure portal_studentsil has optional fields (auto-migration safeguard)
    try {
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS project_title TEXT DEFAULT NULL");
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(20) DEFAULT ''");
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS section VARCHAR(10) DEFAULT ''");
        $pdo->exec("ALTER TABLE portal_studentsil ADD COLUMN IF NOT EXISTS roll_number VARCHAR(50) DEFAULT ''");
    } catch (Throwable $t) {
        // Fallback for older MySQL versions without IF NOT EXISTS support
    }

    // Inspect columns present in portal_studentsil
    $cols_stmt = $pdo->query("SHOW COLUMNS FROM portal_studentsil");
    $existing_cols = $cols_stmt->fetchAll(PDO::FETCH_COLUMN) ?: [];

    $has_project_title = in_array('project_title', $existing_cols);
    $has_mobile_number = in_array('mobile_number', $existing_cols);
    $has_section = in_array('section', $existing_cols);
    $has_roll_number = in_array('roll_number', $existing_cols);

    $proj_select = $has_project_title ? "IFNULL(s.project_title, '') as project_title" : "'' as project_title";
    $mob_select  = $has_mobile_number ? "IFNULL(s.mobile_number, '') as mobile_number" : "'' as mobile_number";
    $sec_select  = $has_section ? "IFNULL(s.section, '') as section" : "'' as section";
    $roll_select = $has_roll_number ? "IFNULL(s.roll_number, '') as roll_number" : "'' as roll_number";

    // 1. Fetch departments with student counts from dedicated portal_studentsil table
    $dept_sql = "SELECT d.id, d.name, d.code, COUNT(s.id) as student_count
                 FROM departmentsil d
                 LEFT JOIN portal_studentsil s ON s.department_id = d.id AND s.is_active = 1
                 GROUP BY d.id
                 ORDER BY d.id ASC";
    $dept_stmt = $pdo->query($dept_sql);
    $departments = $dept_stmt->fetchAll();

    // 2. Fetch academic years for dropdowns
    $ay_sql = "SELECT id, label FROM academic_yearsil ORDER BY id ASC";
    $ay_stmt = $pdo->query($ay_sql);
    $academic_years = $ay_stmt->fetchAll();

    $students = [];
    $selected_dept = null;

    if ($dept_id || $dept_code) {
        // Resolve department
        if ($dept_id) {
            $stmt_d = $pdo->prepare("SELECT id, name, code FROM departmentsil WHERE id = ?");
            $stmt_d->execute([$dept_id]);
        } else {
            $stmt_d = $pdo->prepare("SELECT id, name, code FROM departmentsil WHERE code = ?");
            $stmt_d->execute([$dept_code]);
        }
        $selected_dept = $stmt_d->fetch();

        if ($selected_dept) {
            $actual_dept_id = $selected_dept['id'];

            // Fetch students belonging ONLY to the selected department from portal_studentsil
            $sql = "SELECT s.id as student_id, s.name, s.vh_number, s.email, 
                           s.department_id, s.academic_year_id, 
                           {$proj_select}, 
                           {$mob_select}, 
                           {$sec_select}, 
                           {$roll_select},
                           d.code as dept_code, d.name as dept_name,
                           ay.label as year,
                           IF(a.status IS NOT NULL, a.status, 'Absent') as attendance_status,
                           IFNULL(a.remarks, '') as remarks,
                           IF(a.id IS NOT NULL, 1, 0) as is_marked
                    FROM portal_studentsil s
                    LEFT JOIN departmentsil d ON s.department_id = d.id
                    LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
                    LEFT JOIN attendanceil a ON a.student_id = s.id 
                                            AND (a.event_id = 0 OR a.event_id IS NULL)
                                            AND a.session_date = ? 
                                            AND a.session_type = ?
                    WHERE s.department_id = ? AND s.is_active = 1
                    ORDER BY s.name ASC";
            
            $stmt_s = $pdo->prepare($sql);
            $stmt_s->execute([$session_date, $session_type, $actual_dept_id]);
            $students = $stmt_s->fetchAll();
        }
    }

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "departments" => $departments,
        "academic_years" => $academic_years,
        "selected_department" => $selected_dept,
        "students" => $students,
        "session_date" => $session_date,
        "session_type" => $session_type
    ]);

} catch (Throwable $e) {
    if (ob_get_length()) ob_clean();
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
