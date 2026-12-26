<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/list.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required"]);
    exit;
}

try {
    // Fetch all approved students and their attendance/feedback status + Certificate Details
    // Logic: 
    // - attendance_status is 'Full Attendance' if (Present sessions) >= (Total Sessions)
    // - feedback_status is 'Submitted' if feedback exists
    // - eligibility is 'Eligible' ONLY IF both are true
    $sql = "SELECT s.id as student_id, s.name, s.email, s.vh_number as roll_number,
                   d.name as department_name, 
                   ay.label as academic_year,
                   e.event_name,
                   e.start_date,
                   e.end_date,
                   
                   -- Calculate presence sessions
                   (SELECT COUNT(*) FROM attendanceil WHERE event_id = e.id AND student_id = s.id AND status = 'Present') as present_sessions,
                   
                   -- Calculate total sessions for this event
                   (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = e.id) as total_sessions,
                   
                   -- Aggregated Attendance Label
                   CASE 
                       WHEN (SELECT COUNT(*) FROM attendanceil WHERE event_id = e.id AND student_id = s.id AND status = 'Present') >= 
                            (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = e.id)
                            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = e.id)
                       THEN 'Present' 
                       ELSE 'Incomplete'
                   END as attendance_status,
                   
                   -- Feedback Status
                   CASE 
                       WHEN EXISTS (SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = s.id) 
                       THEN 'Submitted' 
                       ELSE 'Not Submitted' 
                   END as feedback_status,
                   
                   -- Final Eligibility
                   CASE 
                       WHEN (SELECT COUNT(*) FROM attendanceil WHERE event_id = e.id AND student_id = s.id AND status = 'Present') >= 
                            (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = e.id)
                            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = e.id)
                            AND EXISTS (SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = s.id)
                       THEN 'Eligible'
                       ELSE 'Not Eligible'
                   END as eligibility,
                   
                   -- Certificate Info
                   COALESCE(ic.certificate_number, ic2.certificate_number) as certificate_number,
                   COALESCE(ic.issued_at, ic2.issued_at) as issued_at

            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            JOIN eventsil e ON r.event_id = e.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            LEFT JOIN certificate_recordsil ic ON ic.event_id = e.id AND ic.student_id = s.id
            LEFT JOIN issued_certificatesil ic2 ON ic2.event_id = e.id AND ic2.student_id = s.id
            WHERE r.event_id = ? AND r.status = 'Approved'
            ORDER BY s.vh_number ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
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
