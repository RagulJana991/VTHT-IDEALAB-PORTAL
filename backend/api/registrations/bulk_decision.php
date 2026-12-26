<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/bulk_decision.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";
require_once "../../utils/mailer.php";

session_start();

// admin_id from session/JWT
$admin_id = $_SESSION['admin_id'] ?? 1; // Default to 1 for dev

$data = json_decode(file_get_contents("php://input"), true);
$event_id = $data['event_id'] ?? null;
$decision_raw = $data['decision'] ?? 'APPROVED';

if (!$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Event ID is required."]);
    exit;
}

// Normalize decision to match ENUM ('Approved', 'Rejected')
$decision = ($decision_raw === 'APPROVED') ? 'Approved' : 'Rejected';

try {
    // 1️⃣ Get event status and name
    $eventCheck = $pdo->prepare("SELECT event_name, status FROM eventsil WHERE id = ?");
    $eventCheck->execute([$event_id]);
    $event = $eventCheck->fetch();

    if (!$event) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Event not found."]);
        exit;
    }

    // Rule: No approval after event goes LIVE or beyond
    $restrictedStatuses = ['LIVE', 'Completed', 'Archived'];
    if (in_array($event['status'], $restrictedStatuses)) {
        http_response_code(403);
        echo json_encode([
            "status" => "error", 
            "message" => "Decision locked. Event is currently " . $event['status'] . "."
        ]);
        exit;
    }

    // 2️⃣ Get all pending registrations for this event
    $stmt = $pdo->prepare("
        SELECT r.id, s.name as student_name, s.email as student_email
        FROM registrationsil r
        JOIN studentsil s ON s.id = r.student_id
        WHERE r.event_id = ? AND r.status = 'Pending'
    ");
    $stmt->execute([$event_id]);
    $pendingRegs = $stmt->fetchAll();

    if (empty($pendingRegs)) {
        echo json_encode(["status" => "success", "message" => "No pending registrations to process.", "count" => 0]);
        exit;
    }

    $successCount = 0;
    $errorCount = 0;
    $eventName = $event['event_name'];

    // Prevent timeout for many emails
    set_time_limit(0);

    foreach ($pendingRegs as $reg) {
        $reg_id = $reg['id'];
        $studentName = $reg['student_name'];
        $studentEmail = $reg['student_email'];

        // Update status in DB
        $update = $pdo->prepare("
            UPDATE registrationsil
            SET status = ?, approved_at = NOW(), approved_by_admin = ?
            WHERE id = ?
        ");
        
        if ($update->execute([$decision, $admin_id, $reg_id])) {
            $successCount++;

            // Send Email Notification
            $subject = "Registration Approved - $eventName";
            $body = "
                <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>
                    <div style='background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 30px; text-align: center; color: #ffffff;'>
                        <h1 style='margin: 0; font-size: 24px;'>AICTE IDEA Lab</h1>
                        <p style='margin: 5px 0 0 0; opacity: 0.8;'>Event Registration Update</p>
                    </div>
                    <div style='padding: 40px; background-color: #ffffff;'>
                        <p style='font-size: 16px; color: #1f2937; margin-bottom: 20px;'>Dear <strong>$studentName</strong>,</p>
                        <p style='font-size: 16px; color: #4b5563; line-height: 1.6; margin-bottom: 25px;'>
                            We are thrilled to inform you that your registration for the event <br>
                            <strong style='color: #111827; font-size: 18px;'>\"$eventName\"</strong> <br>
                            has been <span style='color: #059669; font-weight: 700;'>Approved</span>.
                        </p>
                        <p style='font-size: 15px; color: #6b7280; line-height: 1.6; margin-bottom: 30px;'>
                            You are now eligible to attend the event. Please log in to the student portal to access event resources, mark attendance, and provide feedback.
                        </p>
                        <div style='text-align: center; margin-bottom: 30px;'>
                            <a href='http://localhost:5173/student/my-registrations' style='display: inline-block; background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; transition: background-color 0.3s;'>Access Portal</a>
                        </div>
                        <hr style='border: 0; border-top: 1px solid #f3f4f6; margin: 30px 0;'>
                        <p style='font-size: 13px; color: #9ca3af; text-align: center; line-height: 1.5;'>
                            Best regards,<br>
                            <strong style='color: #4b5563;'>AICTE IDEA Lab Team</strong>
                        </p>
                    </div>
                    <div style='background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;'>
                        This is an automated message. Please do not reply directly to this email.<br>
                        &copy; " . date('Y') . " AICTE IDEA Lab Portal. All rights reserved.
                    </div>
                </div>
            ";
            
            // Note: In a production environment with hundreds of students, 
            // you'd typically queue these or use a BCC to avoid overhead.
            sendEmail($studentEmail, $subject, $body);
        } else {
            $errorCount++;
        }
    }

    echo json_encode([
        "status" => "success",
        "message" => "Bulk approval completed: $successCount succeeded, $errorCount failed.",
        "count" => $successCount
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
