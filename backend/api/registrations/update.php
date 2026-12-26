<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/update.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";
require_once "../../utils/mailer.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['registration_id']) || !isset($data['status'])) {
    echo json_encode(["status" => "error", "message" => "Missing parameters"]);
    exit;
}

$reg_id = $data['registration_id'];
$status = $data['status']; // 'Approved' or 'Rejected'

try {
    // 1. Get registration, student, and event details
    $stmt = $pdo->prepare("
        SELECT r.*, s.name, s.email, e.event_name, e.status as event_status
        FROM registrationsil r
        JOIN studentsil s ON r.student_id = s.id
        JOIN eventsil e ON r.event_id = e.id
        WHERE r.id = ?
    ");
    $stmt->execute([$reg_id]);
    $reg = $stmt->fetch();

    if (!$reg) {
        echo json_encode(["status" => "error", "message" => "Registration not found"]);
        exit;
    }

    // 🔴 GLOBAL RULE: No approval/rejection after event goes LIVE or beyond
    $restrictedStatuses = ['LIVE', 'Completed', 'Archived'];
    if (in_array($reg['event_status'], $restrictedStatuses)) {
        http_response_code(403);
        echo json_encode([
            "status" => "error", 
            "message" => "Decision locked. Event is currently " . $reg['event_status'] . "."
        ]);
        exit;
    }

    // 2. Update status
    $updateStmt = $pdo->prepare("UPDATE registrationsil SET status = ? WHERE id = ?");
    $updateStmt->execute([$status, $reg_id]);

    // 3. Send Email Notification
    $eventName = $reg['event_name'];
    $studentName = $reg['name'];
    $subject = "";
    $body = "";

    // Using standard hyphen '-' instead of en-dash '–' to prevent encoding issues (â€“) in email clients
    if ($status === 'Approved') {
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
    } else {
        $subject = "Registration Update - $eventName";
        $body = "
            <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);'>
                <div style='background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 30px; text-align: center; color: #ffffff;'>
                    <h1 style='margin: 0; font-size: 24px;'>AICTE IDEA Lab</h1>
                    <p style='margin: 5px 0 0 0; opacity: 0.8;'>Event Registration Update</p>
                </div>
                <div style='padding: 40px; background-color: #ffffff;'>
                    <p style='font-size: 16px; color: #1f2937; margin-bottom: 20px;'>Dear <strong>$studentName</strong>,</p>
                    <p style='font-size: 16px; color: #4b5563; line-height: 1.6; margin-bottom: 25px;'>
                        This is to inform you that there has been an update regarding your registration for <br>
                        <strong style='color: #111827; font-size: 18px;'>\"$eventName\"</strong>.
                    </p>
                    <p style='font-size: 16px; color: #4b5563; line-height: 1.6; margin-bottom: 25px;'>
                        Your registration has been <span style='color: #dc2626; font-weight: 700;'>Declined</span> by the administration.
                    </p>
                    <p style='font-size: 15px; color: #6b7280; line-height: 1.6; margin-bottom: 30px;'>
                        We appreciate your interest in IDEA Lab activities. While we were unable to accommodate your registration this time, we strongly encourage you to stay tuned for upcoming workshops and skill development programs.
                    </p>
                    <div style='text-align: center; margin-bottom: 30px;'>
                        <a href='http://localhost:5173/student/dashboard' style='display: inline-block; background-color: #4b5563; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;'>Explore Other Events</a>
                    </div>
                    <hr style='border: 0; border-top: 1px solid #f3f4f6; margin: 30px 0;'>
                    <p style='font-size: 13px; color: #9ca3af; text-align: center; line-height: 1.5;'>
                        Warm regards,<br>
                        <strong style='color: #4b5563;'>AICTE IDEA Lab Team</strong>
                    </p>
                </div>
                <div style='background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;'>
                    This is an automated message. Please do not reply directly to this email.<br>
                    &copy; " . date('Y') . " AICTE IDEA Lab Portal. All rights reserved.
                </div>
            </div>
        ";
    }

    $mailResult = sendEmail($reg['email'], $subject, $body);

    echo json_encode([
        "status" => "success",
        "message" => "Registration " . strtolower($status) . " successfully.",
        "mail_status" => $mailResult['status']
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
