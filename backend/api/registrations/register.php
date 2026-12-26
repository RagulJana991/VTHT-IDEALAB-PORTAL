<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/register.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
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

session_start();

// 1️⃣ STUDENT AUTH CHECK
$data = json_decode(file_get_contents("php://input"), true);
$student_id = $_SESSION['student_id'] ?? $data['student_id'] ?? null; 
$event_id = $data['event_id'] ?? null;
$user_type = $_SESSION['user_type'] ?? $data['user_type'] ?? 'INSTITUTIONAL';

if (!$student_id || !$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid request. Missing student or event ID."]);
    exit;
}

try {
    // 2️⃣ RULE: CHECK EVENT STATUS & ELIGIBILITY
    $eventStmt = $pdo->prepare("SELECT event_name, status, department_id as target_dept, academic_year_id as target_year FROM eventsil WHERE id = ?");
    $eventStmt->execute([$event_id]);
    $event = $eventStmt->fetch();

    if (!$event || $event['status'] !== 'Registration Open') {
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Registration is not open for this event."]);
        exit;
    }

    // Get Student Details based on user type
    if ($user_type === 'SCHOOL') {
        $studentStmt = $pdo->prepare("
            SELECT full_name as name, NULL as email, 'School' as dept_name, 'SCH' as dept_code, 'School' as year_label
            FROM school_users
            WHERE id = ?
        ");
    } else {
        $studentStmt = $pdo->prepare("
            SELECT s.name, s.email, s.department_id, s.academic_year_id, d.name as dept_name, d.code as dept_code, ay.label as year_label
            FROM studentsil s
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            WHERE s.id = ?
        ");
    }
    $studentStmt->execute([$student_id]);
    $studentDetails = $studentStmt->fetch();

    if (!$studentDetails) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Student record not found in $user_type database."]);
        exit;
    }

    // Check Department Match
    if ($targetDept !== 'All') {
        $studentDept = trim($studentDetails['dept_name'] ?? '');
        $studentCode = trim($studentDetails['dept_code'] ?? '');
        
        $deptAlias = [
            'AI & DS' => ['AI_DS', 'AIML', 'Artificial Intelligence & Data Science', 'Artificial Intelligence and Data Science', 'AIDS'],
            'CSE' => ['Computer Science', 'Computer Science and Engineering', 'CS', 'Computer Science & Engineering'],
            'ECE' => ['Electronics and Communication Engineering', 'Electronics & Communication', 'EC'],
            'ME' => ['Mechanical Engineering', 'Mechanical', 'MECH'],
            'EEE' => ['Electrical and Electronics Engineering', 'Electrical & Electronics', 'EE']
        ];

        $isDeptMatch = (strcasecmp($studentDept, $targetDept) === 0 || strcasecmp($studentCode, $targetDept) === 0);
        
        if (!$isDeptMatch && isset($deptAlias[$targetDept])) {
            foreach ($deptAlias[$targetDept] as $alias) {
                if (strcasecmp($studentDept, $alias) === 0 || strcasecmp($studentCode, $alias) === 0) {
                    $isDeptMatch = true;
                    break;
                }
            }
        }

        if (!$isDeptMatch) {
            http_response_code(403);
            echo json_encode([
                "status" => "error", 
                "message" => "This event is exclusive to $targetDept students. Your department: " . ($studentDept ?: 'Unknown')
            ]);
            exit;
        }
    }

    // Check Year Match
    if ($targetYear !== 'All') {
        $studentYear = trim($studentDetails['year_label'] ?? '');
        if (strcasecmp($studentYear, $targetYear) !== 0) {
            http_response_code(403);
            echo json_encode([
                "status" => "error", 
                "message" => "This event is exclusive to $targetYear students. Your year: " . ($studentYear ?: 'Unknown')
            ]);
            exit;
        }
    }

    // 3️⃣ RULE: PREVENT DUPLICATE REGISTRATION
    $checkStmt = $pdo->prepare("SELECT id FROM registrationsil WHERE event_id = ? AND student_id = ? AND user_type = ?");
    $checkStmt->execute([$event_id, $student_id, $user_type]);

    if ($checkStmt->fetch()) {
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "You are already registered for this event."]);
        exit;
    }

    // 4️⃣ INSERT REGISTRATION (Status defaults to 'Pending')
    $insertStmt = $pdo->prepare("INSERT INTO registrationsil (event_id, student_id, user_type) VALUES (?, ?, ?)");
    $insertStmt->execute([$event_id, $student_id, $user_type]);

    // 5️⃣ Optional: Verify registration count or handle capacity if needed
    // Removed auto-start logic that moved status to 'LIVE' on first registration
    // This was causing events to close for registration immediately.


    // 6️⃣ Send Confirmation Email
    require_once "../../utils/mailer.php";
    $subject = "Registration Received - " . $event['event_name'];
    $body = "
        <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>
            <div style='background: #1e293b; padding: 25px; text-align: center; color: #ffffff;'>
                <h2 style='margin: 0;'>Registration Confirmation</h2>
            </div>
            <div style='padding: 30px; background: #fff;'>
                <p>Dear <strong>" . htmlspecialchars($studentDetails['name']) . "</strong>,</p>
                <p>Thank you for registering for the following event at AICTE IDEA Lab:</p>
                <div style='background: #f8fafc; padding: 20px; border-radius: 6px; border: 1px solid #e2e8f0; margin: 20px 0;'>
                    <h3 style='margin-top: 0; color: #2563eb;'> " . htmlspecialchars($event['event_name']) . "</h3>
                    <p style='margin-bottom: 0;'>Your registration is currently <strong>Pending Approval</strong> from the administration. You will be notified via email once a decision is made.</p>
                </div>
                <p>Best regards,<br><strong>AICTE IDEA Lab Team</strong></p>
            </div>
        </div>
    ";
    sendEmail($studentDetails['email'], $subject, $body);

    echo json_encode([
        "status" => "success",
        "message" => "Registration submitted successfully. Check your email for confirmation."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
