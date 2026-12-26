<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/pending.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

// 1️⃣ Get input (Standardizing to GET for admin dashboard lists frequently)
$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    echo json_encode(["status" => "error", "message" => "Event ID is required"]);
    exit;
}

try {
    // 2️⃣ Fetch Pending Registrations with Student and Dept details
    // Note: status is 'Pending' as per our ENUM in step 697
    $stmt = $pdo->prepare("
        SELECT
            r.id AS registration_id,
            s.name,
            s.email,
            s.vh_number,
            d.code AS department,
            ay.label AS academic_year,
            r.registered_at AS registered_at
        FROM registrationsil r
        JOIN studentsil s ON s.id = r.student_id
        LEFT JOIN departmentsil d ON d.id = s.department_id
        LEFT JOIN academic_yearsil ay ON ay.id = s.academic_year_id
        WHERE r.event_id = ?
          AND r.status = 'Pending'
        ORDER BY r.registered_at ASC
    ");

    $stmt->execute([$event_id]);
    $rows = $stmt->fetchAll();

    echo json_encode([
        "status" => "success",
        "data" => $rows
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
