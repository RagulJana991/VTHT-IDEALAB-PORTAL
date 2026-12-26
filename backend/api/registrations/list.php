<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/list.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    echo json_encode(["status" => "error", "message" => "Event ID is required"]);
    exit;
}

try {
    // Join with students table to get details
    $sql = "SELECT r.id, r.status, r.registered_at as time, 
                   s.name, s.email, s.vh_number as roll,
                   d.code as dept, ay.label as year,
                   s.semester, s.mobile_number
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            WHERE r.event_id = ?
            ORDER BY r.registered_at DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $registrations = $stmt->fetchAll();

    echo json_encode([
        "status" => "success",
        "data" => $registrations
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
