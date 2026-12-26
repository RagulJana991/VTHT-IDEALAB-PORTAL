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

if (!$data || !isset($data['request_id']) || !isset($data['status'])) {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
    exit;
}

try {
    $request_id = $data['request_id'];
    $status = $data['status'];
    $admin_remarks = $data['admin_remarks'] ?? '';
    $assigned_project_id = $data['assigned_project_id'] ?? '';
    $assigned_lab = $data['assigned_lab'] ?? '';
    $assigned_room = $data['assigned_room'] ?? '';
    $is_resubmit_approval = isset($data['is_resubmit_approval']) && $data['is_resubmit_approval'] === true;

    // Fetch the project submission details first to get the student's email and name
    $stmt = $pdo->prepare("SELECT * FROM project_submissionsil WHERE id = ?");
    $stmt->execute([$request_id]);
    $project = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$project) {
        echo json_encode(["status" => "error", "message" => "Project submission not found"]);
        exit;
    }

    if ($status === 'Approved') {
        // Reuse existing assigned_project_id if it exists, otherwise auto-generate
        $existing_id = $project['assigned_project_id'] ?? '';
        if (empty($existing_id)) {
            $year = date('Y');
            $prefix = "PROJ" . $year;
            $likePrefix = $prefix . "%";
            $stmtMax = $pdo->prepare("SELECT assigned_project_id FROM project_submissionsil WHERE assigned_project_id LIKE ? ORDER BY assigned_project_id DESC LIMIT 1");
            $stmtMax->execute([$likePrefix]);
            $maxRow = $stmtMax->fetch(PDO::FETCH_ASSOC);

            $nextSeq = 1;
            if ($maxRow && !empty($maxRow['assigned_project_id'])) {
                $lastSeqStr = substr($maxRow['assigned_project_id'], strlen($prefix));
                if (is_numeric($lastSeqStr)) {
                    $nextSeq = (int)$lastSeqStr + 1;
                }
            }
            $assigned_project_id = $prefix . sprintf("%03d", $nextSeq);
        } else {
            $assigned_project_id = $existing_id;
        }
    }

    // Update status in the database
    $sql = "UPDATE project_submissionsil SET 
            status = ?, 
            admin_remarks = ?,
            assigned_project_id = ?,
            assigned_lab = ?,
            assigned_room = ?
            WHERE id = ?";
    
    $updateStmt = $pdo->prepare($sql);
    $updateStmt->execute([
        $status,
        $admin_remarks,
        $assigned_project_id,
        $assigned_lab,
        $assigned_room,
        $request_id
    ]);



    // If status is Approved, automatically create an approved lab access request to update lab capacity stats
    if ($status === 'Approved') {
        try {
            // Check if lab access request already exists for this student and project to prevent duplicates
            $checkStmt = $pdo->prepare("SELECT id FROM lab_access_requestsil WHERE student_id = ? AND project_title = ?");
            $checkStmt->execute([$project['student_id'], $project['project_title']]);
            if ($checkStmt->rowCount() === 0) {
                $labSql = "INSERT INTO lab_access_requestsil (
                    student_id, student_name, vh_number, dept_name, academic_year,
                    mobile, email, project_title, purpose, lab_type, target_depts,
                    start_time, end_time, team_members, team_size, has_faculty,
                    faculty_name, status, lab_room, admin_remarks
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR), ?, ?, ?, ?, 'Approved', ?, ?)";
                
                $labStmt = $pdo->prepare($labSql);
                $labStmt->execute([
                    $project['student_id'],
                    $project['student_name'],
                    $project['vh_number'],
                    $project['dept_name'],
                    $project['academic_year'],
                    $project['mobile'],
                    $project['email'],
                    $project['project_title'],
                    "Allocated project access",
                    $assigned_lab,
                    $project['dept_name'],
                    $project['team_members'],
                    $project['team_size'],
                    $project['has_faculty'],
                    $project['faculty_name'],
                    $assigned_room,
                    $admin_remarks
                ]);
            }
        } catch (PDOException $ex) {
            // Log warning but proceed with the main decision process
            error_log("Failed to insert automatic lab access request: " . $ex->getMessage());
        }
    }

    // Fetch team members details from database
    $team_members = [];
    if (!empty($project['team_members'])) {
        $members_array = json_decode($project['team_members'], true);
        if (is_array($members_array)) {
            foreach ($members_array as $vh) {
                $vh = trim($vh);
                if (!empty($vh)) {
                    $mStmt = $pdo->prepare("SELECT name, email FROM studentsil WHERE vh_number = ?");
                    $mStmt->execute([$vh]);
                    $member = $mStmt->fetch(PDO::FETCH_ASSOC);
                    if (!$member) {
                        $mStmt2 = $pdo->prepare("SELECT full_name as name, email FROM school_users WHERE aicte_id = ?");
                        $mStmt2->execute([$vh]);
                        $member = $mStmt2->fetch(PDO::FETCH_ASSOC);
                    }
                    if ($member && !empty($member['email'])) {
                        $team_members[] = $member;
                    }
                }
            }
        }
    }

    if (!function_exists('generateProjectEmailBody')) {
        function generateProjectEmailBody($status, $is_resubmit_approval, $project, $assigned_project_id, $assigned_lab, $assigned_room, $admin_remarks, $recipient_name) {
            if ($status === 'Approved') {
                if ($is_resubmit_approval) {
                    return "
                        <div style='font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;'>
                            <h2 style='color: #10b981; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-top: 0;'>Resubmitted Project Report Approved!</h2>
                            <p>Dear <strong>" . htmlspecialchars($recipient_name) . "</strong>,</p>
                            <p>We are pleased to inform you that your resubmitted project report for <strong>\"" . htmlspecialchars($project['project_title']) . "\"</strong> (ID: " . htmlspecialchars($assigned_project_id) . ") has been reviewed and successfully <strong>Approved</strong> by the administrator.</p>
                            
                            <div style='background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 16px; margin: 20px 0; border-radius: 8px;'>
                                <strong style='display: block; margin-bottom: 12px; color: #166534; font-size: 16px;'>Project Allocations & Room details:</strong>
                                <table style='width: 100%; border-collapse: collapse; font-size: 14px;'>
                                    <tr>
                                        <td style='padding: 6px 0; color: #4b5563; width: 40%;'><strong>Project ID:</strong></td>
                                        <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($assigned_project_id) . "</strong></td>
                                    </tr>
                                    <tr>
                                        <td style='padding: 6px 0; color: #4b5563;'><strong>Room Number:</strong></td>
                                        <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($assigned_room) . "</strong></td>
                                    </tr>
                                </table>
                            </div>
                            
                            <p>You may continue working on your project in the allocated room. Thank you for your prompt resubmission and innovation!</p>
                            <hr style='border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;' />
                            <p style='font-size: 12px; color: #64748b; margin-bottom: 0;'>Regards,<br /><strong>AICTE IDEA Lab Administration Team</strong></p>
                        </div>
                    ";
                } else {
                    return "
                        <div style='font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;'>
                            <h2 style='color: #10b981; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-top: 0;'>Project Temporarily Approved!</h2>
                            <p>Dear <strong>" . htmlspecialchars($recipient_name) . "</strong>,</p>
                            <p>We are pleased to inform you that your project submission titled <strong>\"" . htmlspecialchars($project['project_title']) . "\"</strong> has been reviewed and is <strong>temporarily approved</strong> by the administrator. For further details and next steps, please review the administrator's remarks and guidelines provided below.</p>
                            
                            <div style='background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 16px; margin: 20px 0; border-radius: 8px;'>
                                <strong style='display: block; margin-bottom: 12px; color: #166534; font-size: 16px;'>Assigned Lab & Project Details:</strong>
                                <table style='width: 100%; border-collapse: collapse; font-size: 14px;'>
                                    <tr>
                                        <td style='padding: 6px 0; color: #4b5563; width: 40%;'><strong>Project ID:</strong></td>
                                        <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($assigned_project_id) . "</strong></td>
                                    </tr>
                                    <tr>
                                        <td style='padding: 6px 0; color: #4b5563;'><strong>Lab Allocated:</strong></td>
                                        <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($assigned_lab) . "</strong></td>
                                    </tr>
                                    <tr>
                                        <td style='padding: 6px 0; color: #4b5563;'><strong>Room Number:</strong></td>
                                        <td style='padding: 6px 0; color: #1f2937;'><strong>" . htmlspecialchars($assigned_room) . "</strong></td>
                                    </tr>
                                </table>
                            </div>

                            <div style='background-color: #f8fafc; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0; border-radius: 4px;'>
                                <strong style='display: block; margin-bottom: 8px; color: #334155;'>Feedback / Remarks:</strong>
                                <p style='margin: 0; font-style: italic;'>" . nl2br(htmlspecialchars($admin_remarks)) . "</p>
                            </div>
                            
                            <p>Thank you for your innovation and effort. Keep up the great work!</p>
                            <hr style='border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;' />
                            <p style='font-size: 12px; color: #64748b; margin-bottom: 0;'>Regards,<br /><strong>AICTE IDEA Lab Administration Team</strong></p>
                        </div>
                    ";
                }
            } else {
                return "
                    <div style='font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px;'>
                        <h2 style='color: #ef4444; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-top: 0;'>Project Review Update</h2>
                        <p>Dear <strong>" . htmlspecialchars($recipient_name) . "</strong>,</p>
                        <p>We regret to inform you that your project submission titled <strong>\"" . htmlspecialchars($project['project_title']) . "\"</strong> was not approved at this time.</p>
                        
                        <div style='background-color: #f8fafc; border-left: 4px solid #ef4444; padding: 16px; margin: 20px 0; border-radius: 4px;'>
                            <strong style='display: block; margin-bottom: 8px; color: #334155;'>Reason / Feedback:</strong>
                            <p style='margin: 0; font-style: italic;'>" . nl2br(htmlspecialchars($admin_remarks)) . "</p>
                        </div>
                        
                        <p>Please address the feedback listed above and resubmit your project portfolio.</p>
                        <hr style='border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;' />
                        <p style='font-size: 12px; color: #64748b; margin-bottom: 0;'>Regards,<br /><strong>AICTE IDEA Lab Administration Team</strong></p>
                    </div>
                ";
            }
        }
    }

    // Send email notification to the student leader
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $mailConfig['host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $mailConfig['username'];
    $mail->Password   = $mailConfig['password'];
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = $mailConfig['port'];

    $mail->setFrom($mailConfig['from_email'], $mailConfig['from_name']);
    $mail->addAddress($project['email'], $project['student_name']);
    $mail->isHTML(true);

    if ($status === 'Approved') {
        if ($is_resubmit_approval) {
            $mail->Subject = "Resubmitted Project Report Approved: " . $project['project_title'];
        } else {
            // Dynamically resolve the absolute path to the PPT template regardless of the server environment
            $pptPath = realpath(__DIR__ . '/../../../frontend/src/assets/PPT TEMPLATES/OFFICIAL TEMPLATE VTHT IDEA LAB.pptx');
            if ($pptPath && file_exists($pptPath)) {
                $mail->addAttachment($pptPath, 'OFFICIAL TEMPLATE VTHT IDEA LAB.pptx');
            }
            $mail->Subject = "Project Submission Temporarily Approved: " . $project['project_title'];
        }
    } else {
        $mail->Subject = "Project Submission Update: " . $project['project_title'];
    }

    $leaderMailContent = generateProjectEmailBody($status, $is_resubmit_approval, $project, $assigned_project_id, $assigned_lab, $assigned_room, $admin_remarks, $project['student_name']);
    $mail->Body = $leaderMailContent;
    $mail->AltBody = strip_tags($leaderMailContent);
    $mail->send();

    // Send email notification to other team members without template
    if (!empty($team_members)) {
        $mail->clearAttachments();
        $mail->clearAddresses();

        foreach ($team_members as $m) {
            $mail->addAddress($m['email'], $m['name']);
            $memberMailContent = generateProjectEmailBody($status, $is_resubmit_approval, $project, $assigned_project_id, $assigned_lab, $assigned_room, $admin_remarks, $m['name']);
            $mail->Body = $memberMailContent;
            $mail->AltBody = strip_tags($memberMailContent);
            try {
                $mail->send();
            } catch (Exception $ex) {
                error_log("Failed to send email to team member: " . $m['email'] . ". Error: " . $ex->getMessage());
            }
            $mail->clearAddresses();
        }
    }

    echo json_encode([
        "status" => "success",
        "message" => "Project submission updated and email notification sent successfully.",
        "assigned_project_id" => $assigned_project_id
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => "Status updated but mail failed: " . $e->getMessage()]);
}
?>
