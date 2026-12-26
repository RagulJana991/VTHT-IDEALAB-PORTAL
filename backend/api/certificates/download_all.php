<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/download_all.php
require_once "../../vendor/autoload.php";
require_once "../../config/db.php";
require_once "../../utils/zip_excel_helper.php";

@set_time_limit(300);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    die("Event ID required");
}

try {
    // 1. Fetch Event Details
    $estmt = $pdo->prepare("SELECT event_name, start_date, end_date FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $event = $estmt->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        die("Event not found");
    }

    // 2. Fetch Unique Eligible / Issued Students (include email for Excel sheet)
    $sql = "SELECT s.id as student_id, s.name, s.vh_number, s.email,
                   d.name as department_name,
                   ay.label as academic_year,
                   ic.certificate_number
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            JOIN attendanceil a ON r.event_id = a.event_id AND r.student_id = a.student_id
            JOIN feedbackil f ON r.event_id = f.event_id AND f.student_id = r.student_id
            LEFT JOIN issued_certificatesil ic ON ic.event_id = r.event_id AND ic.student_id = s.id
            WHERE r.event_id = ? AND r.status = 'Approved' AND a.status = 'Present'
            GROUP BY s.id, s.name, s.vh_number, s.email, d.name, ay.label, ic.certificate_number
            ORDER BY s.vh_number ASC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($students)) {
        http_response_code(404);
        die("No eligible students found for this event.");
    }

    // 3. Setup ZipArchive
    $zip = new ZipArchive();
    $safeEventName = sanitizeZipFilename($event['event_name'] ?? 'Event', 'Event');
    $zipFilename = "Certificates_{$safeEventName}_" . date('Ymd_His') . ".zip";
    $zipPath = tempnam(sys_get_temp_dir(), 'zip');

    if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== TRUE) {
        die("Cannot create ZIP file");
    }

    // Dates for display
    $startDate = !empty($event['start_date']) ? date('d-M-Y', strtotime($event['start_date'])) : '';
    $endDate = !empty($event['end_date']) ? date('d-M-Y', strtotime($event['end_date'])) : '';
    $eventDateRange = ($startDate == $endDate || empty($endDate)) ? $startDate : $startDate . " to " . $endDate;

    // 4. Generate PDFs and Excel rows
    require_once "generate_pdf.php";
    $excelHeaders = [
        'S.No',
        'Certificate Number',
        'Student Name',
        'Roll / VH Number',
        'Email',
        'Department',
        'Academic Year',
        'Event Name',
        'Event Dates',
        'Status',
    ];
    $excelRows = [];
    $usedPdfNames = [];
    $rowIndex = 1;

    foreach ($students as $student) {
        $certNo = $student['certificate_number'] ?? "UNAVAILABLE";
        $studentName = $student['name'] ?? "Student";

        $data = [
            'name' => $studentName,
            'department_name' => $student['department_name'] ?? "VEL TECH HIGH TECH",
            'event_name' => $event['event_name'] ?? "[EVENT NAME]",
            'event_date' => $eventDateRange,
            'certificate_number' => $certNo
        ];

        $pdf = generateFPDFCertificate($data, "../../");
        $pdfOutput = $pdf->Output('S');

        $safeStudent = sanitizeZipFilename($studentName, 'Student');
        $safeCert = sanitizeZipFilename($certNo !== 'UNAVAILABLE' ? $certNo : (string)$student['student_id'], (string)$rowIndex);
        $pdfName = "Certificate_{$safeStudent}_{$safeCert}.pdf";
        $suffix = 1;
        while (isset($usedPdfNames[$pdfName])) {
            $pdfName = "Certificate_{$safeStudent}_{$safeCert}_{$suffix}.pdf";
            $suffix++;
        }
        $usedPdfNames[$pdfName] = true;

        $zip->addFromString("certificates/{$pdfName}", $pdfOutput);

        $excelRows[] = [
            $rowIndex,
            $certNo === 'UNAVAILABLE' ? 'Not Generated' : $certNo,
            $studentName,
            $student['vh_number'] ?? '',
            $student['email'] ?? '',
            $student['department_name'] ?? '',
            $student['academic_year'] ?? '',
            $event['event_name'] ?? '',
            $eventDateRange,
            $certNo === 'UNAVAILABLE' ? 'Eligible (Pending Generation)' : 'Issued',
        ];
        $rowIndex++;
    }

    // 5. Add Excel (.xlsx) summary sheet of all student details
    $xlsxBytes = buildSimpleXlsx($excelHeaders, $excelRows, 'Event Certificates');
    $xlsxFilename = "Student_Details_{$safeEventName}_" . date('Y-m-d') . ".xlsx";
    $zip->addFromString($xlsxFilename, $xlsxBytes);

    $zip->close();


    // 6. Send ZIP to browser
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="' . $zipFilename . '"');
    header('Content-Length: ' . filesize($zipPath));
    readfile($zipPath);

    // 7. Cleanup
    unlink($zipPath);
    exit;

} catch (Exception $e) {
    http_response_code(500);
    echo "Error generating ZIP: " . $e->getMessage();
}
