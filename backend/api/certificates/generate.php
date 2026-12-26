<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/generate.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);
$event_id = $data['event_id'] ?? null;

if (!$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required"]);
    exit;
}

try {
    // 1. Fetch eligible students for this event with extra details
    // Eligibility: (Full Attendance) AND (Feedback Submitted)
    $sql = "SELECT s.id as student_id, s.name as student_name, s.vh_number, 
                   e.event_name, d.name as department_name
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            JOIN eventsil e ON r.event_id = e.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            WHERE r.event_id = ? AND r.status = 'Approved'
              AND (SELECT COUNT(*) FROM attendanceil WHERE event_id = e.id AND student_id = s.id AND status = 'Present') >= 
                  (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = e.id)
              AND EXISTS (SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = s.id)";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $eligible_students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($eligible_students)) {
        echo json_encode([
            "status" => "success",
            "message" => "No eligible students found for certificate generation.",
            "details" => ["generated" => 0, "existing" => 0]
        ]);
        exit;
    }

    $generated_count = 0;
    $existing_count = 0;

    // 2. Generate and store certificates
    foreach ($eligible_students as $student) {
        // Check if certificate already exists in either table to prevent duplicates
        $checkStmt = $pdo->prepare("SELECT id FROM certificate_recordsil WHERE event_id = ? AND student_id = ? 
                                    UNION 
                                    SELECT id FROM issued_certificatesil WHERE event_id = ? AND student_id = ?");
        $checkStmt->execute([$event_id, $student['student_id'], $event_id, $student['student_id']]);
        
        if ($checkStmt->fetch()) {
            $existing_count++;
            continue;
        }

        // Generate a unique certificate number: VTHT-IDEA-{YEAR}-{RANDOM}
        $year = date('Y');
        $cert_number = "VTHT-IDEA-" . $year . "-" . strtoupper(bin2hex(random_bytes(4)));

        // Insert into legacy table (optional, for compatibility)
        $legacyStmt = $pdo->prepare("INSERT INTO issued_certificatesil (event_id, student_id, certificate_number, issued_at) VALUES (?, ?, ?, NOW())");
        $legacyStmt->execute([$event_id, $student['student_id'], $cert_number]);

        // Insert into new comprehensive records table
        $insertStmt = $pdo->prepare("INSERT INTO certificate_recordsil 
            (certificate_number, event_id, event_name, student_id, student_name, department, issued_at) 
            VALUES (?, ?, ?, ?, ?, ?, NOW())");
        
        $insertStmt->execute([
            $cert_number,
            $event_id,
            $student['event_name'],
            $student['student_id'],
            $student['student_name'],
            $student['department_name'] ?? 'General',
            // issued_at handled by NOW()
        ]);
        
        $generated_count++;
    }
    
    echo json_encode([
        "status" => "success", 
        "message" => "Certificate generation completed successfully.",
        "details" => [
            "generated" => $generated_count,
            "existing" => $existing_count
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
