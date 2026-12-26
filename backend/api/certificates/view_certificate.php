<?php
ini_set('display_errors', 1); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/view_certificate.php
require_once "../../vendor/autoload.php";
require_once "../../config/db.php";

use Dompdf\Dompdf;
use Dompdf\Options;

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$event_id = $_GET['event_id'] ?? null;
$student_id = $_GET['student_id'] ?? null;

if (!$event_id || !$student_id) {
    http_response_code(400);
    die("Event ID and Student ID required");
}

try {
    // 1. Fetch Event Details
    $estmt = $pdo->prepare("SELECT event_name, start_date, end_date FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $event = $estmt->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        die("Event not found");
    }

    // 2. Fetch Student Details & check eligibility
    $sql = "SELECT s.name, s.vh_number,
                   d.name as department_name, 
                   ay.label as academic_year,
                   COALESCE(ic.certificate_number, ic2.certificate_number) as certificate_number
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            JOIN attendanceil a ON r.event_id = a.event_id AND r.student_id = a.student_id
            JOIN feedbackil f ON r.event_id = f.event_id AND r.student_id = f.student_id
            LEFT JOIN issued_certificatesil ic ON ic.event_id = r.event_id AND ic.student_id = s.id
            LEFT JOIN certificate_recordsil ic2 ON ic2.event_id = r.event_id AND ic2.student_id = s.id
            WHERE r.event_id = ? AND r.student_id = ? AND r.status = 'Approved' AND a.status = 'Present'";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id, $student_id]);
    $student = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$student) {
        die("Certificate not available or student not eligible.");
    }

    // 3. Generate PDF (FPDF Version)
    require_once "generate_pdf.php";
    
    $startDate = !empty($event['start_date']) ? date('d-M-Y', strtotime($event['start_date'])) : '';
    $endDate = !empty($event['end_date']) ? date('d-M-Y', strtotime($event['end_date'])) : '';
    $eventDateRange = ($startDate == $endDate || empty($endDate)) ? $startDate : $startDate . " to " . $endDate;

    $data = [
        'name' => $student['name'] ?? "[STUDENT NAME]",
        'department_name' => $student['department_name'] ?? "VEL TECH HIGH TECH",
        'event_name' => $event['event_name'] ?? "[EVENT NAME]",
        'event_date' => $eventDateRange,
        'certificate_number' => $student['certificate_number'] ?? "UNAVAILABLE"
    ];
    
    $basePath = "../../";
    $pdf = generateFPDFCertificate($data, $basePath);
    
    $filename = "Certificate_" . str_replace(' ', '_', $student['name']) . ".pdf";
    $pdf->Output('I', $filename); // 'I' for Inline View
    exit;

} catch (Exception $e) {
    http_response_code(500);
    echo "Error generating certificate: " . $e->getMessage();
}
?>
