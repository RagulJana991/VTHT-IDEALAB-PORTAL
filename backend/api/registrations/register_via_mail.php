<?php
// backend/api/registrations/register_via_mail.php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Access-Control-Allow-Origin: *");
header("Content-Type: text/html; charset=UTF-8");

require_once "../../config/db.php";
require_once "../../services/EventEligibilityService.php";
require_once "../../services/EventEmailService.php";

$token = trim($_GET['token'] ?? '');
$event_id = intval($_GET['event_id'] ?? 0);
$student_id = intval($_GET['student_id'] ?? 0);

$redirect_url = "reg_success.php";

try {
    // 1️⃣ SECURE TOKEN VALIDATION
    if (!empty($token)) {
        $tokenHash = hash('sha256', $token);
        $stmtToken = $pdo->prepare("SELECT event_id, student_id, used_at, expires_at FROM event_registration_tokens WHERE token_hash = ?");
        $stmtToken->execute([$tokenHash]);
        $tokenData = $stmtToken->fetch(PDO::FETCH_ASSOC);

        if (!$tokenData) {
            header("Location: $redirect_url?msg=error&detail=invalid_token");
            exit;
        }

        if (!empty($tokenData['used_at'])) {
            header("Location: $redirect_url?msg=warning&detail=token_already_used");
            exit;
        }

        if (!empty($tokenData['expires_at']) && strtotime($tokenData['expires_at']) < time()) {
            header("Location: $redirect_url?msg=error&detail=token_expired");
            exit;
        }

        $event_id = intval($tokenData['event_id']);
        $student_id = intval($tokenData['student_id']);
    } else if (!$event_id || !$student_id) {
        header("Location: $redirect_url?msg=error&detail=missing_params");
        exit;
    }

    // 2️⃣ VERIFY EVENT STATUS
    $stmtEvent = $pdo->prepare("SELECT event_name, status FROM eventsil WHERE id = ?");
    $stmtEvent->execute([$event_id]);
    $event = $stmtEvent->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        header("Location: $redirect_url?msg=error&detail=event_not_found");
        exit;
    }

    if ($event['status'] !== 'Registration Open') {
        header("Location: $redirect_url?msg=error&detail=registration_closed&event=" . urlencode($event['event_name']));
        exit;
    }

    // 3️⃣ RE-CHECK STUDENT ELIGIBILITY AT REGISTRATION TIME
    $isEligible = checkStudentEligibility($pdo, $event_id, $student_id);
    if (!$isEligible) {
        header("Location: $redirect_url?msg=error&detail=no_longer_eligible");
        exit;
    }

    // 4️⃣ PREVENT DUPLICATE REGISTRATIONS
    $stmtCheck = $pdo->prepare("SELECT id FROM registrationsil WHERE event_id = ? AND student_id = ?");
    $stmtCheck->execute([$event_id, $student_id]);
    if ($stmtCheck->fetch()) {
        header("Location: $redirect_url?msg=warning&detail=already_registered&event=" . urlencode($event['event_name']));
        exit;
    }

    // 5️⃣ RECORD REGISTRATION
    $stmtInsert = $pdo->prepare("INSERT INTO registrationsil (event_id, student_id, status, registered_at) VALUES (?, ?, 'Approved', NOW())");
    $stmtInsert->execute([$event_id, $student_id]);

    // Mark token as used if token was supplied
    if (!empty($tokenHash)) {
        $stmtMarkUsed = $pdo->prepare("UPDATE event_registration_tokens SET used_at = NOW() WHERE token_hash = ?");
        $stmtMarkUsed->execute([$tokenHash]);
    }

    // 6️⃣ SEND CONFIRMATION EMAIL
    sendRegistrationConfirmation($pdo, $event_id, $student_id);

    // Success redirect
    header("Location: $redirect_url?msg=success&event=" . urlencode($event['event_name']));
    exit;

} catch (PDOException $e) {
    header("Location: $redirect_url?msg=error&detail=db_error");
    exit;
}
?>
