<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/registrations/export_participants.php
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
    // 1. Fetch Approved Students for the event
    $sql = "SELECT s.name, s.vh_number, d.code as dept, s.email, s.semester, s.mobile_number
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            WHERE r.event_id = ? AND r.status = 'Approved'
            ORDER BY s.name ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $participants = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Fetch Event Name for filename
    $estmt = $pdo->prepare("SELECT event_name FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $eventName = $estmt->fetchColumn() ?: "Event";
    $safeEventName = preg_replace('/[^A-Za-z0-9_\-]/', '_', $eventName);
    $filename = "Participants_" . $safeEventName . "_" . date('Y-m-d') . ".csv";

    // 3. Generate CSV
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=' . $filename);
    
    $output = fopen('php://output', 'w');
    
    // Column Names: S.NO, Student Name, vh number, dept, email id, semester, mobile number
    fputcsv($output, ['S.NO', 'Student Name', 'vh number', 'dept', 'email id', 'semester', 'mobile number']);
    
    $s_no = 1;
    foreach ($participants as $row) {
        fputcsv($output, [
            $s_no++,
            $row['name'],
            $row['vh_number'],
            $row['dept'],
            $row['email'],
            $row['semester'],
            $row['mobile_number']
        ]);
    }
    
    fclose($output);
    exit;

} catch (PDOException $e) {
    die("Error exporting data: " . $e->getMessage());
}
?>
