<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/my_certificates.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$student_id = $_GET['student_id'] ?? null;

if (!$student_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "student_id is required"]);
    exit;
}

try {
    // Fetch certificates for the student with dynamic institution details
    $sql = "SELECT e.id as event_id, e.event_name, e.start_date, e.end_date,
                   ic.certificate_number,
                   ic.issued_at,
                   d.name as institution_name,
                   (SELECT status FROM attendanceil WHERE event_id = e.id AND student_id = r.student_id LIMIT 1) as attendance_status,
                   IF(EXISTS(SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = r.student_id), 'Submitted', 'Not Submitted') as feedback_status,
                   CASE 
                        WHEN ic.id IS NOT NULL THEN 'AVAILABLE'
                        WHEN (SELECT COUNT(*) FROM attendanceil WHERE event_id = e.id AND student_id = r.student_id AND status = 'Present') > 0 
                             AND EXISTS(SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = r.student_id) THEN 'PENDING_GENERATION'
                        ELSE 'NOT_ELIGIBLE'
                   END as status,
                   CASE
                        WHEN NOT EXISTS(SELECT 1 FROM attendanceil WHERE event_id = e.id AND student_id = r.student_id AND status = 'Present') THEN 'Attendance not marked'
                        WHEN NOT EXISTS(SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = r.student_id) THEN 'Feedback not submitted'
                        ELSE NULL
                   END as reason
            FROM registrationsil r
            JOIN eventsil e ON r.event_id = e.id
            JOIN studentsil s ON r.student_id = s.id
            JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN certificate_recordsil ic ON r.event_id = ic.event_id AND r.student_id = ic.student_id
            WHERE r.student_id = ? AND r.status = 'Approved'
            ORDER BY e.start_date DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$student_id]);
    $list = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "data" => $list
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
