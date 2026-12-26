<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/my_registrations.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

session_start();

// In a real app, this comes from session or a JWT token
$student_id = $_SESSION['student_id'] ?? $_GET['student_id'] ?? null; 
$user_type = $_SESSION['user_type'] ?? $_GET['user_type'] ?? 'INSTITUTIONAL';

if (!$student_id) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

try {
    // Fetch registrations with real-time progress (attendance/feedback)
    $sql = "SELECT r.id, r.status as registrationStatus, r.registered_at as time,
                   e.event_name as name, e.event_type as type, e.start_date, e.end_date, 
                   e.status as eventStatus, e.description,
                   (SELECT status FROM attendanceil WHERE event_id = r.event_id AND student_id = r.student_id AND user_type = r.user_type LIMIT 1) as attendance,
                   IF(EXISTS(SELECT 1 FROM feedbackil WHERE event_id = r.event_id AND student_id = r.student_id AND user_type = r.user_type), 'Submitted', 'Pending') as feedback
            FROM registrationsil r
            JOIN eventsil e ON r.event_id = e.id
            WHERE r.student_id = ? AND r.user_type = ?
            ORDER BY r.registered_at DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$student_id, $user_type]);
    $registrations = $stmt->fetchAll();

    // Map the dates for the frontend
    foreach ($registrations as &$reg) {
        $reg['dates'] = date('d M', strtotime($reg['start_date'])) . ' - ' . date('d M', strtotime($reg['end_date']));
        $reg['duration'] = ceil((strtotime($reg['end_date']) - strtotime($reg['start_date'])) / (60 * 60 * 24)) + 1 . ' Days';
        $reg['venue'] = "IDEA Lab"; // Placeholder or from DB if added
    }

    echo json_encode([
        "status" => "success",
        "data" => $registrations
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>