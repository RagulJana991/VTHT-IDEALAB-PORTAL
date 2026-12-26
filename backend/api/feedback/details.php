<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/feedback/details.php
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
    // Fetch all columns from feedbackil joined with student and event info
    // Get department and year from student table since feedbackil doesn't have those columns
    $sql = "SELECT f.*, s.name as student_name, s.vh_number as roll_number, d.name as department_name, ay.label as academic_year
            FROM feedbackil f
            JOIN studentsil s ON f.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            WHERE f.event_id = ?
            ORDER BY f.submitted_at DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $details = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($details as &$detail) {
        $comments = $detail['comments'] ?? '';
        $ratingCol = (int)$detail['rating'];
        
        // Extract ratings using robust regex (New Format)
        preg_match('/\bQ1\b.*?(\d)\/5/', $comments, $q1);
        preg_match('/\bQ2\b.*?(\d)\/5/', $comments, $q2);
        preg_match('/\bQ4\b.*?(\d)\/5/', $comments, $q4);
        preg_match('/\bQ6\b.*?(\d)\/5/', $comments, $q6);
        preg_match('/\bQ10\b.*?(\d)\/5/', $comments, $q10);
        
        // Legacy fallbacks if new format fails
        if (!$q1) preg_match('/Content Quality: (\d)\/5/', $comments, $q1);
        if (!$q4) preg_match('/Speaker Effectiveness: (\d)\/5/', $comments, $q4);
        if (!$q6) preg_match('/Organization: (\d)\/5/', $comments, $q6);
        
        // Map to expected frontend fields with robust fallbacks
        $detail['content_quality'] = isset($q1[1]) ? (int)$q1[1] : $ratingCol;
        $detail['speaker_effectiveness'] = isset($q4[1]) ? (int)$q4[1] : $ratingCol;
        $detail['organization_rating'] = isset($q6[1]) ? (int)$q6[1] : $ratingCol;
        $detail['venue_facilities'] = $ratingCol; // Default to overall
        $detail['duration_appropriate'] = 5; 
        $detail['overall_satisfaction'] = isset($q2[1]) ? (int)$q2[1] : (isset($q10[1]) ? (int)$q10[1] : $ratingCol);
        
        // Extract text responses with more variations
        preg_match('/Liked Most: (.+?)(?:\n|$)/i', $comments, $liked);
        if (!$liked) preg_match('/Comments: (.+?)(?:\n|$)/i', $comments, $liked);
        
        preg_match('/Topics Learned: (.+?)(?:\n|$)/i', $comments, $learned);
        preg_match('/Future Topics: (.+?)(?:\n|$)/i', $comments, $future);
        preg_match('/Improvements: (.+?)(?:\n|$)/i', $comments, $improvements);
        
        $detail['liked_most'] = isset($liked[1]) ? trim($liked[1]) : '—';
        $detail['topics_learned'] = isset($learned[1]) ? trim($learned[1]) : '—';
        $detail['improvement_suggestions'] = isset($improvements[1]) ? trim($improvements[1]) : '—';
        $detail['future_topics'] = isset($future[1]) ? trim($future[1]) : '—';
        
        // Quality assurance
        if (empty($detail['liked_most']) || $detail['liked_most'] == 'N/A') $detail['liked_most'] = '—';

        // Recommend/Attend status
        $detail['would_recommend'] = (preg_match('/Would Recommend:\s*Yes/i', $comments)) ? 1 : 0;
        $detail['attend_similar'] = (preg_match('/Attend Similar:\s*Yes/i', $comments)) ? 1 : 0;
    }

    echo json_encode([
        "status" => "success",
        "data" => $details
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
