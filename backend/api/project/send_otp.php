<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";
$mailConfig = require __DIR__ . "/../../config/mail.php";

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . "/../../libs/PHPMailer/PHPMailer.php";
require __DIR__ . "/../../libs/PHPMailer/SMTP.php";
require __DIR__ . "/../../libs/PHPMailer/Exception.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['project_id']) || !isset($data['admin_email'])) {
    echo json_encode(["status" => "error", "message" => "Invalid parameters. project_id and admin_email are required."]);
    exit;
}

try {
    $project_id = $data['project_id'];
    $admin_email = trim($data['admin_email']);

    if (empty($admin_email)) {
        echo json_encode(["status" => "error", "message" => "Admin email cannot be empty."]);
        exit;
    }

    // 1. Fetch submission details
    $stmt = $pdo->prepare("SELECT * FROM project_submissionsil WHERE id = ?");
    $stmt->execute([$project_id]);
    $project = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$project) {
        echo json_encode(["status" => "error", "message" => "Project not found."]);
        exit;
    }

    // 2. Generate 6-digit OTP
    $otp = sprintf("%06d", mt_rand(100000, 999999));
    $expiry = date('Y-m-d H:i:s', time() + 600); // 10 minutes from now

    // 3. Save OTP in project row
    $updateStmt = $pdo->prepare("UPDATE project_submissionsil SET completion_otp = ?, otp_expiry = ? WHERE id = ?");
    $updateStmt->execute([$otp, $expiry, $project_id]);

    // 4. Send OTP email
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $mailConfig['host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $mailConfig['username'];
    $mail->Password   = $mailConfig['password'];
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = $mailConfig['port'];

    $mail->setFrom($mailConfig['from_email'], $mailConfig['from_name']);
    $mail->addAddress($admin_email, "Admin Reviewer");
    $mail->isHTML(true);

    $mail->Subject = "Verification OTP: Mark Project Completed - " . $project['project_title'];
    
    $mailContent = "
        <div style='font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;'>
            <h2 style='color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-top: 0;'>🔑 Verification OTP Required</h2>
            <p>Dear Administrator,</p>
            <p>You have requested to mark the following project as <strong>Completed</strong> and archive it to the Master Registry:</p>
            
            <div style='background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; margin: 16px 0; border-radius: 8px;'>
                <table style='width: 100%; border-collapse: collapse; font-size: 13px;'>
                    <tr>
                        <td style='padding: 4px 0; color: #64748b;'><strong>Project Title:</strong></td>
                        <td style='padding: 4px 0; color: #0f172a;'><strong>" . htmlspecialchars($project['project_title']) . "</strong></td>
                    </tr>
                    <tr>
                        <td style='padding: 4px 0; color: #64748b; width: 35%;'><strong>Project ID:</strong></td>
                        <td style='padding: 4px 0; color: #0f172a;'>" . htmlspecialchars($project['assigned_project_id'] ?? 'N/A') . "</td>
                    </tr>
                    <tr>
                        <td style='padding: 4px 0; color: #64748b;'><strong>Lead Innovator:</strong></td>
                        <td style='padding: 4px 0; color: #0f172a;'>" . htmlspecialchars($project['student_name']) . " (" . htmlspecialchars($project['vh_number']) . ")</td>
                    </tr>
                </table>
            </div>

            <p>Please enter the following OTP code on the verification screen to confirm this action:</p>
            <div style='text-align: center; margin: 24px 0;'>
                <div style='display: inline-block; background-color: #f5f3ff; border: 1px solid #ddd6fe; color: #4f46e5; font-size: 32px; font-weight: 800; padding: 14px 28px; border-radius: 12px; letter-spacing: 6px;'>
                    " . $otp . "
                </div>
            </div>

            <p style='color: #64748b; font-size: 13px;'>Note: This OTP is valid for 10 minutes only. Do not share this code with anyone.</p>
            <hr style='border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;' />
            <p style='font-size: 12px; color: #64748b; margin-bottom: 0;'>Regards,<br /><strong>AICTE IDEA Lab System</strong></p>
        </div>
    ";

    $mail->Body = $mailContent;
    $mail->AltBody = strip_tags($mailContent);
    $mail->send();

    echo json_encode([
        "status" => "success",
        "message" => "OTP sent successfully to " . $admin_email
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Failed to send OTP: " . $e->getMessage()]);
}
?>
