<?php
// backend/api/certificates/generatecertificate.php
require_once "../../vendor/autoload.php";
require_once "../../config/db.php";
require_once "generate_pdf.php";

use Dompdf\Dompdf;
use Dompdf\Options;

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Allow manual data input for testing/manual generation
$student_id = $_GET['student_id'] ?? null;
$event_id = $_GET['event_id'] ?? null;
$manual_name = $_GET['name'] ?? null;
$manual_dept = $_GET['dept'] ?? null;
$manual_event = $_GET['event'] ?? null;
$manual_date = $_GET['date'] ?? null;

$data = [
    'name' => $manual_name ?? "[STUDENT NAME]",
    'department' => $manual_dept ?? "[DEPARTMENT]",
    'event_name' => $manual_event ?? "[EVENT NAME]",
    'event_date' => $manual_date ?? "[DATE]"
];

// If student_id and event_id are provided, fetch from DB
if ($student_id && $event_id) {
    try {
        $stmt = $pdo->prepare("SELECT s.name, d.name as department_name, ic.certificate_number 
                               FROM studentsil s 
                               LEFT JOIN departmentsil d ON s.department_id = d.id 
                                LEFT JOIN certificate_recordsil ic ON ic.student_id = s.id AND ic.event_id = ?
                               WHERE s.id = ?");
        $stmt->execute([$event_id, $student_id]);
        $student = $stmt->fetch(PDO::FETCH_ASSOC);

        $estmt = $pdo->prepare("SELECT event_name, start_date, end_date FROM eventsil WHERE id = ?");
        $estmt->execute([$event_id]);
        $event = $estmt->fetch(PDO::FETCH_ASSOC);

        if ($student && $event) {
            $data['name'] = $student['name'];
            $data['department'] = $student['department_name'];
            $data['event_name'] = $event['event_name'];
            $data['event_date'] = date('d.m.Y', strtotime($event['start_date'])) . ($event['start_date'] != $event['end_date'] ? ' - ' . date('d.m.Y', strtotime($event['end_date'])) : '');
            $data['certificate_number'] = $student['certificate_number'] ?? "UNAVAILABLE";
        }
    } catch (Exception $e) {
        // Fallback to manual if DB fails
    }
}

$options = new Options();
$options->set('isHtml5ParserEnabled', true);
$options->set('defaultFont', 'Helvetica');

$dompdf = new Dompdf($options);
$basePath = "../../"; 
$html = getCertificateHTML($data, $basePath);

if (isset($_GET['preview'])) {
    echo $html;
    exit;
}

$dompdf->loadHtml($html);
$dompdf->setPaper('A4', 'landscape');
$dompdf->render();

$filename = "Certificate_" . str_replace(' ', '_', $data['name']) . ".pdf";
$dompdf->stream($filename, ["Attachment" => false]); // Set to false for better browser viewing
?>
