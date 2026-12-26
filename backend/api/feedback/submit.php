<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/feedback/submit.php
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
$data = json_decode(file_get_contents("php://input"), true);

$student_id = $_SESSION['student_id'] ?? $data['student_id'] ?? null;
$event_id = $data['event_id'] ?? null;
$rating = $data['rating'] ?? 5;
$comments = $data['comments'] ?? '';

if (!$student_id || !$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Missing student_id or event_id"]);
    exit;
}

try {
    // Check if student was present (optional governed rule)
    $check = $pdo->prepare("SELECT status FROM attendanceil WHERE event_id = ? AND student_id = ?");
    $check->execute([$event_id, $student_id]);
    $att = $check->fetch();

    if (!$att || $att['status'] !== 'Present') {
        // Many systems allow feedback anyway, but governed ones might restrict.
        // We will allow feedback if they were at least registered and approved.
        $checkReg = $pdo->prepare("SELECT status FROM registrationsil WHERE event_id = ? AND student_id = ?");
        $checkReg->execute([$event_id, $student_id]);
        $reg = $checkReg->fetch();
        
        if (!$reg || $reg['status'] !== 'Approved') {
            http_response_code(403);
            echo json_encode(["status" => "error", "message" => "You are not eligible to give feedback for this event."]);
            exit;
        }
    }

    // Insert or UPDATE feedbackil into the OFFICIAL feedbackil table
    $sql = "INSERT INTO feedbackil (event_id, student_id, overall_satisfaction, liked_most, submitted_at) 
            VALUES (?, ?, ?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE overall_satisfaction = VALUES(overall_satisfaction), liked_most = VALUES(liked_most), submitted_at = NOW()";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id, $student_id, $rating, $comments]);

    echo json_encode([
        "status" => "success",
        "message" => "Feedback submitted successfully. Thank you!"
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
