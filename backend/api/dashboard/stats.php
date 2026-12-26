<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/dashboard/stats.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

try {
    // 1. Total Events
    $totalEventsStmt = $pdo->query("SELECT COUNT(*) FROM eventsil");
    $totalEvents = $totalEventsStmt->fetchColumn();

    // 2. Draft Events (Pending Action)
    $draftEventsStmt = $pdo->query("SELECT COUNT(*) FROM eventsil WHERE status = 'DRAFT'");
    $draftEvents = $draftEventsStmt->fetchColumn();

    // 3. Ongoing Events
    $ongoingEventsStmt = $pdo->query("SELECT COUNT(*) FROM eventsil WHERE CURDATE() BETWEEN start_date AND end_date AND status != 'DRAFT'");
    $ongoingEvents = $ongoingEventsStmt->fetchColumn();

    // 4. Upcoming Events Table Data
    $upcomingStmt = $pdo->query("SELECT event_name, start_date, end_date, status FROM eventsil WHERE start_date >= CURDATE() ORDER BY start_date ASC LIMIT 5");
    $upcomingEvents = $upcomingStmt->fetchAll();

    // 5. Recent Events for Action Item list
    $recentStmt = $pdo->query("SELECT event_name, status FROM eventsil ORDER BY created_at DESC LIMIT 3");
    $recentEvents = $recentStmt->fetchAll();

    // 6. Pending Registrations Count (Ensuring event exists)
    $pendingRegStmt = $pdo->query("SELECT COUNT(*) FROM registrationsil r JOIN eventsil e ON r.event_id = e.id WHERE UPPER(r.status) = 'PENDING'");
    $pendingRegs = $pendingRegStmt->fetchColumn();

    // 7. Certificates Issued (Actual generated certificates)
    $certStmt = $pdo->query("SELECT COUNT(*) FROM issued_certificatesil");
    $certs = $certStmt->fetchColumn();

    // 8. Attendance Rate (Strict: Attended 100% of sessions)
    // Only count Approved students for events that actually have attendance records!
    $totalApprovedStmt = $pdo->query("
        SELECT COUNT(*) 
        FROM registrationsil r
        WHERE r.status = 'Approved'
        AND EXISTS (SELECT 1 FROM attendanceil a WHERE a.event_id = r.event_id)
    ");
    $totalApproved = $totalApprovedStmt->fetchColumn();

    $fullAttStmt = $pdo->query("
        SELECT COUNT(*) FROM (
            SELECT r.student_id, r.event_id
            FROM registrationsil r
            JOIN attendanceil a ON r.student_id = a.student_id AND r.event_id = a.event_id
            WHERE r.status = 'Approved' AND a.status = 'Present'
            GROUP BY r.student_id, r.event_id
            HAVING COUNT(a.id) = (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id)
            AND (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id) > 0
        ) as full_atts
    ");
    $totalPresent = $fullAttStmt->fetchColumn();

    $attendanceRate = "0%";
    if ($totalApproved > 0) {
        $rate = ($totalPresent / $totalApproved) * 100;
        $attendanceRate = round($rate) . "%";
    }

    // 9. Feedback Completion
    // (Unique student-event feedback / Total students with 'Full Attendance')
    $totalFeedbackStmt = $pdo->query("SELECT COUNT(DISTINCT f.student_id, f.event_id) FROM feedbackil f");
    $totalFeedback = $totalFeedbackStmt->fetchColumn();

    $feedbackRate = "0%";
    if ($totalPresent > 0) { // totalPresent contains Full Attendance count now
        $fRate = ($totalFeedback / $totalPresent) * 100;
        $feedbackRate = min(100, round($fRate)) . "%";
    }

    // 10. Registration Trends for Chart
    $trendStmt = $pdo->query("SELECT DATE(registered_at) as date, COUNT(*) as count 
                             FROM registrationsil 
                             GROUP BY DATE(registered_at) 
                             ORDER BY date ASC LIMIT 7");
    $trends = $trendStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "data" => [
            "total_events" => (int)$totalEvents,
            "draft_events" => (int)$draftEvents,
            "ongoing_events" => (int)$ongoingEvents,
            "upcoming_list" => $upcomingEvents,
            "recent_list" => $recentEvents,
            "pending_registrations" => (int)$pendingRegs, 
            "certificates_issued" => (int)$certs,
            "attendance_rate" => $attendanceRate,
            "feedback_rate" => $feedbackRate,
            "registration_trends" => $trends
        ]
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Server Error: " . $e->getMessage(),
        "trace" => $e->getFile() . " line " . $e->getLine()
    ]);
}
?>
