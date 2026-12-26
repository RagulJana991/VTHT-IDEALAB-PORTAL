<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/attendance/export_attendance.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    die("Event ID required");
}

try {
    // 1. Fetch Event Name for filename
    $estmt = $pdo->prepare("SELECT event_name FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $eventName = $estmt->fetchColumn() ?: "Event";
    $safeEventName = preg_replace('/[^A-Za-z0-9_\-]/', '_', $eventName);
    $filename = "Attendance_" . $safeEventName . "_" . date('Y-m-d') . ".csv";

    // 2. Fetch all approved students for this event (base for the report)
    $stmtStudents = $pdo->prepare("
        SELECT s.id as student_id, s.name, s.vh_number, d.code as dept
        FROM registrationsil r
        JOIN studentsil s ON r.student_id = s.id
        LEFT JOIN departmentsil d ON s.department_id = d.id
        WHERE r.event_id = ? AND r.status = 'Approved'
        ORDER BY s.name ASC
    ");
    $stmtStudents->execute([$event_id]);
    $students = $stmtStudents->fetchAll(PDO::FETCH_ASSOC);

    // 3. Fetch all unique sessions (Date + FN/AN) recorded in attendance for this event
    $stmtSessions = $pdo->prepare("
        SELECT DISTINCT session_date, session_type 
        FROM attendanceil 
        WHERE event_id = ? 
        ORDER BY session_date ASC, session_type ASC
    ");
    $stmtSessions->execute([$event_id]);
    $sessions = $stmtSessions->fetchAll(PDO::FETCH_ASSOC);

    // 4. Fetch all attendance records for this event
    $stmtAttendance = $pdo->prepare("
        SELECT student_id, session_date, session_type, status 
        FROM attendanceil 
        WHERE event_id = ?
    ");
    $stmtAttendance->execute([$event_id]);
    $attendanceRecords = $stmtAttendance->fetchAll(PDO::FETCH_ASSOC);

    // Organize attendance by student_id and session key
    $attendanceMap = [];
    foreach ($attendanceRecords as $record) {
        $key = $record['session_date'] . "_" . $record['session_type'];
        $attendanceMap[$record['student_id']][$key] = $record['status'];
    }

    // 5. Generate CSV
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=' . $filename);
    $output = fopen('php://output', 'w');

    // Build Header
    $header = ['S.NO', 'Student name', 'VHnumber', 'department'];
    $sessionKeys = [];
    foreach ($sessions as $session) {
        $dateStr = date('d-m-y', strtotime($session['session_date']));
        $label = $dateStr . " " . $session['session_type'];
        $header[] = $label;
        $sessionKeys[] = $session['session_date'] . "_" . $session['session_type'];
    }
    fputcsv($output, $header);

    // Build Rows
    $s_no = 1;
    foreach ($students as $student) {
        $row = [
            $s_no++,
            $student['name'],
            $student['vh_number'],
            $student['dept']
        ];
        
        foreach ($sessionKeys as $key) {
            $status = isset($attendanceMap[$student['student_id']][$key]) ? $attendanceMap[$student['student_id']][$key] : 'Absent';
            $row[] = ($status === 'Present') ? 'P' : 'A';
        }
        
        fputcsv($output, $row);
    }
    
    fclose($output);
    exit;

} catch (PDOException $e) {
    die("Error exporting data: " . $e->getMessage());
}
?>
