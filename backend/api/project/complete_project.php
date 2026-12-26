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

if (!$data || !isset($data['project_id']) || !isset($data['otp'])) {
    echo json_encode(["status" => "error", "message" => "Invalid parameters. project_id and otp are required."]);
    exit;
}

try {
    $project_id = $data['project_id'];
    $otp = trim($data['otp']);

    // 1. Fetch submission details
    $stmt = $pdo->prepare("SELECT * FROM project_submissionsil WHERE id = ?");
    $stmt->execute([$project_id]);
    $project = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$project) {
        echo json_encode(["status" => "error", "message" => "Project not found"]);
        exit;
    }

    if ($project['status'] === 'Completed') {
        echo json_encode(["status" => "success", "message" => "Project is already completed."]);
        exit;
    }

    // OTP verification
    $stored_otp = $project['completion_otp'];
    $otp_expiry = $project['otp_expiry'];

    if (empty($stored_otp) || $stored_otp !== $otp) {
        echo json_encode(["status" => "error", "message" => "Invalid OTP code. Please verify the code sent to your email."]);
        exit;
    }

    if (strtotime($otp_expiry) < time()) {
        echo json_encode(["status" => "error", "message" => "The OTP code has expired. Please request a new code."]);
        exit;
    }

    $pdo->beginTransaction();

    // 2. Update status to Completed in project_submissionsil and clear OTP
    $updateStmt = $pdo->prepare("UPDATE project_submissionsil SET status = 'Completed', completion_otp = NULL, otp_expiry = NULL WHERE id = ?");
    $updateStmt->execute([$project_id]);

    // 3. Replicate all details to completed_projects master table
    $insertSql = "INSERT INTO completed_projects (
        project_submission_id,
        project_title,
        student_name,
        vh_number,
        assigned_project_id,
        assigned_lab,
        assigned_room,
        review_remarks,
        supporting_doc,
        email,
        mobile,
        dept_name,
        academic_year,
        team_members,
        domain,
        description,
        admin_remarks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $insertStmt = $pdo->prepare($insertSql);
    $insertStmt->execute([
        $project['id'],
        $project['project_title'],
        $project['student_name'],
        $project['vh_number'],
        $project['assigned_project_id'] ?? '',
        $project['assigned_lab'] ?? '',
        $project['assigned_room'] ?? '',
        $project['review_remarks'],
        $project['supporting_doc'] ?? null,
        $project['email'] ?? null,
        $project['mobile'] ?? null,
        $project['dept_name'] ?? null,
        $project['academic_year'] ?? null,
        $project['team_members'] ?? null,
        $project['domain'] ?? null,
        $project['description'] ?? null,
        $project['admin_remarks'] ?? null
    ]);

    $pdo->commit();

    // 4. Send email notification to the student leader
    try {
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host       = $mailConfig['host'];
        $mail->SMTPAuth   = true;
        $mail->Username   = $mailConfig['username'];
        $mail->Password   = $mailConfig['password'];
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = $mailConfig['port'];

        // Find all recipient emails (Leader + Team Members via VH numbers)
        $recipientEmails = [];
        if (!empty($project['email'])) {
            $recipientEmails[$project['email']] = $project['student_name'];
        }

        if (!empty($project['team_members'])) {
            $team = json_decode($project['team_members'], true);
            if (is_array($team)) {
                foreach ($team as $member) {
                    $vh = '';
                    $name = 'Team Member';
                    if (is_array($member)) {
                        $vh = $member['vh'] ?? '';
                        $name = $member['name'] ?? 'Team Member';
                    } else if (is_string($member)) {
                        $vh = $member;
                    }

                    if (!empty($vh)) {
                        // Try studentsil
                        $sStmt = $pdo->prepare("SELECT name, email FROM studentsil WHERE vh_number = ? LIMIT 1");
                        $sStmt->execute([$vh]);
                        $sRow = $sStmt->fetch(PDO::FETCH_ASSOC);
                        if ($sRow && !empty($sRow['email'])) {
                            $recipientEmails[$sRow['email']] = $sRow['name'] ?: $name;
                        } else {
                            // Try school_users
                            $schStmt = $pdo->prepare("SELECT full_name, email FROM school_users WHERE roll_no_id = ? LIMIT 1");
                            $schStmt->execute([$vh]);
                            $schRow = $schStmt->fetch(PDO::FETCH_ASSOC);
                            if ($schRow && !empty($schRow['email'])) {
                                $recipientEmails[$schRow['email']] = $schRow['full_name'] ?: $name;
                            }
                        }
                    }
                }
            }
        }

        $mail->setFrom($mailConfig['from_email'], $mailConfig['from_name']);
        foreach ($recipientEmails as $emailAddress => $memberName) {
            $mail->addAddress($emailAddress, $memberName);
        }
        $mail->isHTML(true);

        $mail->Subject = "Congratulations! Project Marked as Completed: " . $project['project_title'];
        
        // Render simple summary table of review remarks
        $remarksHtml = "";
        if (!empty($project['review_remarks'])) {
            $remarksArray = json_decode($project['review_remarks'], true);
            if (is_array($remarksArray)) {
                foreach ($remarksArray as $key => $val) {
                    if (empty($val)) continue;
                    if (str_ends_with((string)$key, '_draft')) continue;
                    $remarksHtml .= "
                        <div style='margin-bottom: 12px; border-bottom: 1px dashed #e2e8f0; padding-bottom: 8px;'>
                            <strong style='color: #4f46e5;'>" . htmlspecialchars((string)$key) . ":</strong>
                            <p style='margin: 4px 0 0 0; font-style: italic; color: #475569;'>" . nl2br(htmlspecialchars((string)$val)) . "</p>
                        </div>
                    ";
                }
            }
        }
        if (empty($remarksHtml)) {
            $remarksHtml = "<p style='color: #64748b; font-style: italic; margin: 0;'>No review remarks recorded.</p>";
        }

        $mailContent = "
            <div style='font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;'>
                <h2 style='color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-top: 0;'>🎉 Project Completed!</h2>
                <p>Dear <strong>" . htmlspecialchars($project['student_name']) . "</strong>,</p>
                <p>Congratulations! Your project titled <strong>\"" . htmlspecialchars($project['project_title']) . "\"</strong> (ID: " . htmlspecialchars($project['assigned_project_id'] ?? '') . ") has been marked as <strong>Completed</strong> by the administrator and archived in the Master Completed Projects Registry.</p>
                
                <div style='background-color: #f5f3ff; border: 1px solid #ddd6fe; padding: 16px; margin: 20px 0; border-radius: 8px;'>
                    <strong style='display: block; margin-bottom: 12px; color: #5b21b6; font-size: 16px;'>Completion Highlights:</strong>
                    <table style='width: 100%; border-collapse: collapse; font-size: 14px;'>
                        <tr>
                            <td style='padding: 6px 0; color: #4b5563; width: 40%;'><strong>Project ID:</strong></td>
                            <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($project['assigned_project_id'] ?? '') . "</strong></td>
                        </tr>
                        <tr>
                            <td style='padding: 6px 0; color: #4b5563;'><strong>Lab Allocated:</strong></td>
                            <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($project['assigned_lab'] ?? '') . "</strong></td>
                        </tr>
                        <tr>
                            <td style='padding: 6px 0; color: #4b5563;'><strong>Room Number:</strong></td>
                            <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($project['assigned_room'] ?? '') . "</strong></td>
                        </tr>
                    </table>
                </div>

                <div style='background-color: #f8fafc; border-left: 4px solid #4f46e5; padding: 16px; margin: 20px 0; border-radius: 4px;'>
                    <strong style='display: block; margin-bottom: 10px; color: #334155;'>Review History & Remarks:</strong>
                    " . $remarksHtml . "
                </div>

                <p>Thank you for your outstanding execution and dedication. We wish you the best in your future endeavors!</p>
                <hr style='border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;' />
                <p style='font-size: 12px; color: #64748b; margin-bottom: 0;'>Regards,<br /><strong>AICTE IDEA Lab Administration Team</strong></p>
            </div>
        ";

        $mail->Body = $mailContent;
        $mail->AltBody = strip_tags($mailContent);
        $mail->send();

    } catch (Exception $mailEx) {
        // Log mail error but commit transaction
        error_log("Mail failed: " . $mailEx->getMessage());
    }

    echo json_encode([
        "status" => "success",
        "message" => "Project marked as Completed and details archived successfully.",
        "assigned_project_id" => $project['assigned_project_id']
    ]);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
