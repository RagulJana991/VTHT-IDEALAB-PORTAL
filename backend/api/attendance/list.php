<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/attendance/list.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;
$session_date = $_GET['date'] ?? null;
$session_type = $_GET['session'] ?? null; // FN or AN

if (!$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required"]);
    exit;
}

try {
    // Get all approved students for this event and their participation for a SPECIFIC session if provided
    $sql = "SELECT s.id as student_id, s.name, s.vh_number as roll, d.code as dept, ay.label as year,
                   COUNT(a.id) as sessions_marked,
                   IF(COUNT(a.id) > 0, 'Present', 'Absent') as attendance_status,
                   IF(COUNT(a.id) > 0, 1, 0) as submitted
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            LEFT JOIN attendanceil a ON a.event_id = r.event_id 
                                    AND a.student_id = r.student_id 
                                    AND a.status = 'Present'";

    $params = [];
    
    // Add session-specific filtering to the JOIN condition
    if ($session_date) {
        $sql .= " AND a.session_date = ?";
        $params[] = $session_date;
    }
    if ($session_type) {
        $sql .= " AND a.session_type = ?";
        $params[] = $session_type;
    }

    $sql .= " WHERE r.event_id = ? AND r.status = 'Approved'
            GROUP BY s.id
            ORDER BY s.name ASC";
            
    $params[] = $event_id;

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $list = $stmt->fetchAll();

    echo json_encode([
        "status" => "success",
        "data" => $list
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
