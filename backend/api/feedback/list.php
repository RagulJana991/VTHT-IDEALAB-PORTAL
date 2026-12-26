<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/feedback/list.php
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

if (!$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required"]);
    exit;
}

try {
    // Get all students who are either Approved for this event OR have submitted feedback
    $sql = "SELECT s.id as student_id, s.name, s.vh_number as roll,
                   IF(f.id IS NULL, 0, 1) as submitted,
                   f.submitted_at as time,
                   f.rating, f.comments,
                   r.status as reg_status
            FROM (
                SELECT student_id FROM registrationsil WHERE event_id = ? AND status = 'Approved'
                UNION
                SELECT student_id FROM feedbackil WHERE event_id = ?
            ) AS participants
            JOIN studentsil s ON participants.student_id = s.id
            LEFT JOIN registrationsil r ON r.student_id = participants.student_id AND r.event_id = ?
            LEFT JOIN feedbackil f ON f.student_id = participants.student_id AND f.event_id = ?
            WHERE r.student_id IS NOT NULL OR f.student_id IS NOT NULL
            ORDER BY s.vh_number ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id, $event_id, $event_id, $event_id]);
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
