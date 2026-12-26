<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/analytics/stats.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

try {
    // 1. Event-wise Participation
    $stmt1 = $pdo->query("SELECT event_name, 
                          (SELECT COUNT(*) FROM registrationsil WHERE event_id = e.id AND status = 'Approved') as approved,
                          (SELECT COUNT(*) FROM registrationsil WHERE event_id = e.id) as total
                          FROM eventsil e ORDER BY created_at DESC LIMIT 10");
    $participation = $stmt1->fetchAll(PDO::FETCH_ASSOC);

    // 2. Registration Trends
    $stmt2 = $pdo->query("SELECT DATE(registered_at) as date, COUNT(*) as count 
                          FROM registrationsil 
                          GROUP BY DATE(registered_at) 
                          ORDER BY date ASC LIMIT 30");
    $trends = $stmt2->fetchAll(PDO::FETCH_ASSOC);

    // 3. Attendance Distribution - Full Attendance vs Defaulters (attended all sessions vs missed any)
    $stmt3 = $pdo->query("
        SELECT 
            status, 
            COUNT(*) as count 
        FROM (
            SELECT 
                r.event_id, 
                r.student_id,
                CASE 
                    WHEN (SELECT COUNT(*) FROM attendanceil WHERE event_id = r.event_id AND student_id = r.student_id AND status = 'Present') = 
                         (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id)
                    THEN 'Full Attendance'
                    ELSE 'Incomplete'
                END as status
            FROM registrationsil r
            WHERE r.status = 'Approved'
            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = r.event_id)
        ) as sub
        GROUP BY status
    ");
    $attendance = $stmt3->fetchAll(PDO::FETCH_ASSOC);

    // 4. Feedback Ratings Distribution
    $stmt4 = $pdo->query("SELECT rating, COUNT(*) as count FROM feedbackil GROUP BY rating ORDER BY rating ASC");
    $feedback = $stmt4->fetchAll(PDO::FETCH_ASSOC);

    // 5. Overall Summary Stats
    $totalEvents = $pdo->query("SELECT COUNT(*) FROM eventsil")->fetchColumn();
    $totalRegs = $pdo->query("SELECT COUNT(*) FROM registrationsil")->fetchColumn();
    $approvedRegs = $pdo->query("SELECT COUNT(*) FROM registrationsil WHERE status = 'Approved'")->fetchColumn();
    
    // Count unique student-event attendance combinations
    // Count students with full attendance only
    $presentCount = $pdo->query("
        SELECT COUNT(*) FROM (
            SELECT r.id FROM registrationsil r
            WHERE r.status = 'Approved'
            AND (SELECT COUNT(*) FROM attendanceil WHERE event_id = r.event_id AND student_id = r.student_id AND status = 'Present') = 
                (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id)
            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = r.event_id)
        ) as t
    ")->fetchColumn();
    $feedbackCount = $pdo->query("SELECT COUNT(DISTINCT CONCAT(student_id, '-', event_id)) FROM feedbackil")->fetchColumn();
    $certsIssued = $pdo->query("SELECT COUNT(*) FROM issued_certificatesil")->fetchColumn();

    // Calculate Overall Full Attendance Rate
    $fullAttendanceCount = $pdo->query("
        SELECT COUNT(*) FROM (
            SELECT r.id FROM registrationsil r
            WHERE r.status = 'Approved'
            AND (SELECT COUNT(*) FROM attendanceil WHERE event_id = r.event_id AND student_id = r.student_id AND status = 'Present') = 
                (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id)
            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = r.event_id)
        ) as t
    ")->fetchColumn();
    
    $attendanceRate = $approvedRegs > 0 ? min(100, round(($fullAttendanceCount / $approvedRegs) * 100)) : 0;
    $feedbackRate = $presentCount > 0 ? min(100, round(($feedbackCount / $presentCount) * 100)) : 0;

    echo json_encode([
        "status" => "success",
        "data" => [
            "summary" => [
                "total_events" => (int)$totalEvents,
                "total_regs" => (int)$totalRegs,
                "attendance_rate" => $attendanceRate . "%",
                "full_attendance_count" => (int)$fullAttendanceCount,
                "feedback_rate" => $feedbackRate . "%",
                "certs_issued" => (int)$certsIssued
            ],
            "participation" => $participation,
            "trends" => $trends,
            "attendance" => $attendance,
            "feedback" => $feedback
        ]
    ]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Server Error: " . $e->getMessage(),
        "trace" => $e->getTraceAsString()
    ]);
}
?>
