
<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/export.php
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
    // 1. Fetch Unique Eligible Students
    // GROUP BY student_id to avoid duplicates from multiple attendance sessions
    $sql = "SELECT s.vh_number, s.name, s.email, d.name as department, ay.label as year
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            JOIN departmentsil d ON s.department_id = d.id
            JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            JOIN attendanceil a ON a.event_id = r.event_id AND a.student_id = r.student_id
            JOIN feedbackil f ON f.event_id = r.event_id AND f.student_id = r.student_id
            WHERE r.event_id = ? AND r.status = 'Approved' AND a.status = 'Present'
            GROUP BY s.id
            ORDER BY s.vh_number ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Fetch Event Name for filename
    $estmt = $pdo->prepare("SELECT event_name FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $eventName = $estmt->fetchColumn() ?: "Event";
    $filename = "Certificates_Eligible_" . str_replace(' ', '_', $eventName) . "_" . date('Y-m-d') . ".csv";

    // 3. Generate CSV
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=' . $filename);
    $output = fopen('php://output', 'w');
    
    // Header Row
    fputcsv($output, ['Roll Number', 'Name', 'Email', 'Department', 'Academic Year', 'Eligibility Status']);
    
    foreach ($students as $row) {
        $row['Status'] = 'Eligible';
        fputcsv($output, $row);
    }
    
    fclose($output);
    exit;

} catch (PDOException $e) {
    die("Error exporting data: " . $e->getMessage());
}
?>
