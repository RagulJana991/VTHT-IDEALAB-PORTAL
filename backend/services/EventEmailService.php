<?php
// backend/services/EventEmailService.php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . "/../libs/PHPMailer/PHPMailer.php";
require_once __DIR__ . "/../libs/PHPMailer/SMTP.php";
require_once __DIR__ . "/../libs/PHPMailer/Exception.php";

if (!function_exists('createMailer')) {
    function createMailer(): PHPMailer
    {
        $mailConfig = require __DIR__ . "/../config/mail.php";

        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host       = $mailConfig['host'];
        $mail->SMTPAuth   = true;
        $mail->Username   = $mailConfig['username'];
        $mail->Password   = $mailConfig['password'];
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = $mailConfig['port'];
        $mail->CharSet    = 'UTF-8';

        $mail->setFrom($mailConfig['from_email'], $mailConfig['from_name']);
        $mail->isHTML(true);

        return $mail;
    }
}

if (!function_exists('generateSingleUseToken')) {
    function generateSingleUseToken(PDO $pdo, int $eventId, int $studentId): string
    {
        $rawToken = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $rawToken);

        $sql = "INSERT INTO event_registration_tokens (event_id, student_id, token_hash, expires_at, created_at) 
                VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY), NOW()) 
                ON DUPLICATE KEY UPDATE token_hash = VALUES(token_hash), expires_at = DATE_ADD(NOW(), INTERVAL 7 DAY), created_at = NOW()";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$eventId, $studentId, $tokenHash]);

        return $rawToken;
    }
}

if (!function_exists('sendEventInvitationBatch')) {
    function sendEventInvitationBatch(PDO $pdo, int $eventId, int $batchSize = 25): array
    {
        // Get event details
        $stmtEvent = $pdo->prepare("SELECT id, event_name, description, start_date, end_date, brochure_path FROM eventsil WHERE id = ?");
        $stmtEvent->execute([$eventId]);
        $event = $stmtEvent->fetch(PDO::FETCH_ASSOC);

        if (!$event) {
            return ['status' => 'error', 'message' => 'Event not found'];
        }

        // Fetch logs to send (PENDING or FAILED with attempts < 3)
        $stmtLogs = $pdo->prepare("
            SELECT l.id as log_id, l.student_id, l.email, l.attempts, s.name as student_name
            FROM event_email_logs l
            JOIN studentsil s ON l.student_id = s.id
            WHERE l.event_id = ? AND l.status IN ('PENDING', 'FAILED') AND l.attempts < 3
            ORDER BY l.attempts ASC, l.id ASC
            LIMIT ?
        ");
        $stmtLogs->bindValue(1, $eventId, PDO::PARAM_INT);
        $stmtLogs->bindValue(2, $batchSize, PDO::PARAM_INT);
        $stmtLogs->execute();
        $logs = $stmtLogs->fetchAll(PDO::FETCH_ASSOC);

        if (empty($logs)) {
            // Count total remaining
            $stmtRem = $pdo->prepare("SELECT COUNT(*) FROM event_email_logs WHERE event_id = ? AND status = 'PENDING'");
            $stmtRem->execute([$eventId]);
            $remCount = $stmtRem->fetchColumn();

            return [
                'status' => 'completed',
                'sent_count' => 0,
                'failed_count' => 0,
                'remaining' => $remCount,
                'message' => 'No pending email invitations in queue.'
            ];
        }

        // Build base registration URL
        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        $scriptDir = isset($_SERVER['SCRIPT_NAME']) ? str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])) : '';
        $backendBase = (strpos($scriptDir, '/api/') !== false) ? substr($scriptDir, 0, strpos($scriptDir, '/api/')) : '/backend';
        $baseUrl = $protocol . $host . $backendBase . "/api/registrations/register_via_mail.php";

        $mailer = createMailer();
        $sentCount = 0;
        $failedCount = 0;

        foreach ($logs as $log) {
            $studentId = $log['student_id'];
            $studentName = $log['student_name'];
            $studentEmail = $log['email'];
            $logId = $log['log_id'];

            try {
                // Generate token
                $rawToken = generateSingleUseToken($pdo, $eventId, $studentId);
                $regLink = $baseUrl . "?token=" . urlencode($rawToken) . "&event_id=" . $eventId;

                $mailer->clearAddresses();
                $mailer->clearAttachments();
                $mailer->addAddress($studentEmail, $studentName);

                // Attach brochure if exists
                if (!empty($event['brochure_path'])) {
                    $fullPath = __DIR__ . "/../../" . $event['brochure_path'];
                    if (file_exists($fullPath)) {
                        $mailer->addAttachment($fullPath, 'Event_Brochure.' . pathinfo($fullPath, PATHINFO_EXTENSION));
                    }
                }

                $mailer->Subject = "Invitation: " . $event['event_name'] . " - AICTE IDEA Lab";
                $mailer->Body = "
                    <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; background: #ffffff;'>
                        <div style='background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); padding: 25px; text-align: center; color: #ffffff;'>
                            <h2 style='margin: 0; font-size: 22px; text-transform: uppercase;'>AICTE IDEA LAB</h2>
                            <p style='margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;'>Exclusive Student Event Invitation</p>
                        </div>
                        <div style='padding: 30px;'>
                            <p style='font-size: 15px; color: #1e293b;'>Dear <strong>" . htmlspecialchars($studentName) . "</strong>,</p>
                            <p style='font-size: 14px; color: #475569; line-height: 1.5;'>
                                You are eligible for the upcoming event organized by the AICTE IDEA Lab:
                            </p>
                            <div style='background: #f8fafc; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 20px 0;'>
                                <h3 style='margin: 0 0 10px 0; color: #1e3a8a; font-size: 17px;'>" . htmlspecialchars($event['event_name']) . "</h3>
                                <p style='margin: 0 0 8px 0; color: #475569; font-size: 13px;'><strong>Description:</strong> " . nl2br(htmlspecialchars($event['description'])) . "</p>
                                <p style='margin: 0; color: #475569; font-size: 13px;'><strong>Event Dates:</strong> " . date('d F Y', strtotime($event['start_date'])) . " to " . date('d F Y', strtotime($event['end_date'])) . "</p>
                            </div>
                            <p style='font-size: 13px; color: #64748b; margin-bottom: 25px;'>
                                Registration is currently <strong>OPEN</strong>. Please click the personalized registration button below to complete your registration.
                            </p>
                            <div style='text-align: center; margin: 25px 0;'>
                                <a href='" . htmlspecialchars($regLink) . "' 
                                   style='background-color: #2563eb; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; display: inline-block;'>
                                   Register Now →
                                </a>
                            </div>
                            <p style='font-size: 12px; color: #94a3b8; font-style: italic;'>
                                Note: This registration link is personalized for your student profile. Please do not forward this email.
                            </p>
                        </div>
                        <div style='background: #f1f5f9; padding: 15px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;'>
                            AICTE IDEA Lab Team | Vel Tech High Tech
                        </div>
                    </div>
                ";
                $mailer->AltBody = "Invitation to " . $event['event_name'] . ". Register at: " . $regLink;

                $mailer->send();
                $sentCount++;

                // Update log as SENT
                $upStmt = $pdo->prepare("UPDATE event_email_logs SET status = 'SENT', attempts = attempts + 1, sent_at = NOW(), last_error = NULL WHERE id = ?");
                $upStmt->execute([$logId]);

            } catch (Exception $e) {
                $failedCount++;
                $err = $mailer->ErrorInfo ?: $e->getMessage();

                // Update log as FAILED
                $upStmt = $pdo->prepare("UPDATE event_email_logs SET status = 'FAILED', attempts = attempts + 1, last_error = ? WHERE id = ?");
                $upStmt->execute([$err, $logId]);
            }
        }

        // Check remaining
        $stmtRem = $pdo->prepare("SELECT COUNT(*) FROM event_email_logs WHERE event_id = ? AND status = 'PENDING'");
        $stmtRem->execute([$eventId]);
        $remaining = $stmtRem->fetchColumn();

        return [
            'status' => 'success',
            'sent_count' => $sentCount,
            'failed_count' => $failedCount,
            'remaining' => $remaining,
            'message' => "Batch completed: $sentCount sent, $failedCount failed. $remaining remaining."
        ];
    }
}

if (!function_exists('retryFailedEmails')) {
    function retryFailedEmails(PDO $pdo, int $eventId): array
    {
        // Reset failed logs to PENDING and attempts to 0
        $stmt = $pdo->prepare("UPDATE event_email_logs SET status = 'PENDING', attempts = 0 WHERE event_id = ? AND status = 'FAILED'");
        $stmt->execute([$eventId]);

        return sendEventInvitationBatch($pdo, $eventId, 50);
    }
}

if (!function_exists('sendRegistrationConfirmation')) {
    function sendRegistrationConfirmation(PDO $pdo, int $eventId, int $studentId): bool
    {
        try {
            $stmtE = $pdo->prepare("SELECT event_name, start_date, end_date FROM eventsil WHERE id = ?");
            $stmtE->execute([$eventId]);
            $event = $stmtE->fetch(PDO::FETCH_ASSOC);

            $stmtS = $pdo->prepare("SELECT name, email, vh_number FROM studentsil WHERE id = ?");
            $stmtS->execute([$studentId]);
            $student = $stmtS->fetch(PDO::FETCH_ASSOC);

            if (!$event || !$student || empty($student['email'])) return false;

            $mailer = createMailer();
            $mailer->addAddress($student['email'], $student['name']);
            $mailer->Subject = "Registration Confirmed - " . $event['event_name'];
            $mailer->Body = "
                <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden;'>
                    <div style='background: #16a34a; padding: 20px; text-align: center; color: #ffffff;'>
                        <h2 style='margin: 0;'>🎉 Registration Confirmed</h2>
                    </div>
                    <div style='padding: 25px;'>
                        <p>Dear <strong>" . htmlspecialchars($student['name']) . "</strong>,</p>
                        <p>Your registration for the following AICTE IDEA Lab event has been successfully recorded:</p>
                        <div style='background: #f8fafc; padding: 15px; border-radius: 6px; border: 1px solid #e2e8f0; margin: 15px 0;'>
                            <h3 style='margin: 0 0 8px 0; color: #16a34a;'>" . htmlspecialchars($event['event_name']) . "</h3>
                            <p style='margin: 0 0 5px 0;'><strong>VH Number:</strong> " . htmlspecialchars($student['vh_number']) . "</p>
                            <p style='margin: 0;'><strong>Dates:</strong> " . date('d F Y', strtotime($event['start_date'])) . " to " . date('d F Y', strtotime($event['end_date'])) . "</p>
                        </div>
                        <p>We look forward to your active participation in the event!</p>
                        <p>Best regards,<br><strong>AICTE IDEA Lab Team</strong></p>
                    </div>
                </div>
            ";
            return $mailer->send();
        } catch (Exception $e) {
            error_log("Confirmation mail error: " . $e->getMessage());
            return false;
        }
    }
}

if (!function_exists('sendSingleEventInvitation')) {
    function sendSingleEventInvitation(PDO $pdo, int $eventId, int $studentId): array
    {
        $stmtEvent = $pdo->prepare("SELECT id, event_name, description, start_date, end_date, brochure_path FROM eventsil WHERE id = ?");
        $stmtEvent->execute([$eventId]);
        $event = $stmtEvent->fetch(PDO::FETCH_ASSOC);

        if (!$event) {
            return ['status' => 'error', 'message' => 'Event not found'];
        }

        $stmtS = $pdo->prepare("SELECT id, name, email, vh_number FROM studentsil WHERE id = ?");
        $stmtS->execute([$studentId]);
        $student = $stmtS->fetch(PDO::FETCH_ASSOC);

        if (!$student || empty($student['email'])) {
            return ['status' => 'error', 'message' => 'Student email not found or empty'];
        }

        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        $scriptDir = isset($_SERVER['SCRIPT_NAME']) ? str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])) : '';
        $backendBase = (strpos($scriptDir, '/api/') !== false) ? substr($scriptDir, 0, strpos($scriptDir, '/api/')) : '/backend';
        $baseUrl = $protocol . $host . $backendBase . "/api/registrations/register_via_mail.php";

        try {
            $mailer = createMailer();
            $rawToken = generateSingleUseToken($pdo, $eventId, $studentId);
            $regLink = $baseUrl . "?token=" . urlencode($rawToken) . "&event_id=" . $eventId;

            $mailer->clearAddresses();
            $mailer->clearAttachments();
            $mailer->addAddress($student['email'], $student['name']);

            if (!empty($event['brochure_path'])) {
                $fullPath = __DIR__ . "/../../" . $event['brochure_path'];
                if (file_exists($fullPath)) {
                    $mailer->addAttachment($fullPath, 'Event_Brochure.' . pathinfo($fullPath, PATHINFO_EXTENSION));
                }
            }

            $mailer->Subject = "Invitation: " . $event['event_name'] . " - AICTE IDEA Lab";
            $mailer->Body = "
                <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; background: #ffffff;'>
                    <div style='background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); padding: 25px; text-align: center; color: #ffffff;'>
                        <h2 style='margin: 0; font-size: 22px; text-transform: uppercase;'>AICTE IDEA LAB</h2>
                        <p style='margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;'>Exclusive Student Event Invitation</p>
                    </div>
                    <div style='padding: 30px;'>
                        <p style='font-size: 15px; color: #1e293b;'>Dear <strong>" . htmlspecialchars($student['name']) . "</strong>,</p>
                        <p style='font-size: 14px; color: #475569; line-height: 1.5;'>
                            You are eligible for the upcoming event organized by the AICTE IDEA Lab:
                        </p>
                        <div style='background: #f8fafc; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 20px 0;'>
                            <h3 style='margin: 0 0 10px 0; color: #1e3a8a; font-size: 17px;'>" . htmlspecialchars($event['event_name']) . "</h3>
                            <p style='margin: 0 0 8px 0; color: #475569; font-size: 13px;'><strong>Description:</strong> " . nl2br(htmlspecialchars($event['description'])) . "</p>
                            <p style='margin: 0; color: #475569; font-size: 13px;'><strong>Event Dates:</strong> " . date('d F Y', strtotime($event['start_date'])) . " to " . date('d F Y', strtotime($event['end_date'])) . "</p>
                        </div>
                        <p style='font-size: 13px; color: #64748b; margin-bottom: 25px;'>
                            Registration is currently <strong>OPEN</strong>. Please click the personalized registration button below to complete your registration.
                        </p>
                        <div style='text-align: center; margin: 25px 0;'>
                            <a href='" . htmlspecialchars($regLink) . "' 
                               style='background-color: #2563eb; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; display: inline-block;'>
                               Register Now →
                            </a>
                        </div>
                        <p style='font-size: 12px; color: #94a3b8; font-style: italic;'>
                            Note: This registration link is personalized for your student profile. Please do not forward this email.
                        </p>
                    </div>
                    <div style='background: #f1f5f9; padding: 15px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;'>
                        AICTE IDEA Lab Team | Vel Tech High Tech
                    </div>
                </div>
            ";
            $mailer->AltBody = "Invitation to " . $event['event_name'] . ". Register at: " . $regLink;

            $mailer->send();

            $upStmt = $pdo->prepare("
                INSERT INTO event_email_logs (event_id, student_id, email, status, attempts, sent_at, last_error, created_at)
                VALUES (?, ?, ?, 'SENT', 1, NOW(), NULL, NOW())
                ON DUPLICATE KEY UPDATE status = 'SENT', attempts = attempts + 1, sent_at = NOW(), last_error = NULL
            ");
            $upStmt->execute([$eventId, $studentId, $student['email']]);

            return ['status' => 'success', 'message' => 'Email invitation sent successfully to ' . $student['email']];

        } catch (Exception $e) {
            $err = isset($mailer) ? $mailer->ErrorInfo : $e->getMessage();
            $upStmt = $pdo->prepare("
                INSERT INTO event_email_logs (event_id, student_id, email, status, attempts, last_error, created_at)
                VALUES (?, ?, ?, 'FAILED', 1, ?, NOW())
                ON DUPLICATE KEY UPDATE status = 'FAILED', attempts = attempts + 1, last_error = VALUES(last_error)
            ");
            $upStmt->execute([$eventId, $studentId, $student['email'], $err]);

            return ['status' => 'error', 'message' => 'Failed to send email: ' . $err];
        }
    }
}
