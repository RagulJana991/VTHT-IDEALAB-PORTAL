<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

// backend/api/certificates/send_bulk_mail.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../vendor/autoload.php";
require_once "../../config.php";
require_once "../../config/db.php";
require_once "../../utils/mailer.php";
require_once "generate_pdf.php";

// Dompdf removed in favor of FPDF


$data = json_decode(file_get_contents("php://input"), true);
$event_id = $data['event_id'] ?? null;

if (!$event_id) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "event_id is required"]);
    exit;
}

try {
    // 1. Fetch Event Details first
    $estmt = $pdo->prepare("SELECT event_name, start_date, end_date FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $event = $estmt->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        echo json_encode(["status" => "error", "message" => "Event not found."]);
        exit;
    }

    // 2. Fetch Eligible Students and Certificate Details
    // Improved query to avoid GROUP BY issues and fetch certificate_number
    $sql = "SELECT s.id as student_id, s.name, s.email, s.vh_number,
                   d.name as department_name, 
                   ay.label as academic_year,
                   COALESCE(ic.certificate_number, ic2.certificate_number) as certificate_number
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            JOIN attendanceil a ON r.event_id = a.event_id AND r.student_id = a.student_id
            JOIN feedbackil f ON r.event_id = f.event_id AND f.student_id = r.student_id
            LEFT JOIN issued_certificatesil ic ON ic.event_id = r.event_id AND ic.student_id = s.id
            LEFT JOIN certificate_recordsil ic2 ON ic2.event_id = r.event_id AND ic2.student_id = s.id
            WHERE r.event_id = ? AND r.status = 'Approved' AND a.status = 'Present'
            AND (ic.certificate_number IS NOT NULL OR ic2.certificate_number IS NOT NULL)
            GROUP BY s.id, s.name, s.email, s.vh_number, d.name, ay.label, certificate_number
            ORDER BY s.vh_number ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $eligibleStudents = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($eligibleStudents)) {
        echo json_encode(["status" => "error", "message" => "No eligible students with generated certificates found to mail."]);
        exit;
    }

    // Initializing stats


    $successCount = 0;
    $errorCount = 0;

    $startDate = !empty($event['start_date']) ? date('d-M-Y', strtotime($event['start_date'])) : '';
    $endDate = !empty($event['end_date']) ? date('d-M-Y', strtotime($event['end_date'])) : '';
    $eventDateStr = ($startDate == $endDate || empty($endDate)) ? $startDate : $startDate . " to " . $endDate;

    foreach ($eligibleStudents as $student) {
        $subject = "Your E-Certificate - " . $event['event_name'];
        
        $body = "
        <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b; line-height: 1.6;'>
            <h2 style='color: #1e3a8a;'>Congratulations {$student['name']}!</h2>
            <p>We are pleased to inform you that your certificate for participating in <b>\"{$event['event_name']}\"</b> is now ready.</p>
            <p>Please find your e-certificate attached to this email.</p>
            <p><b>Certificate Details:</b><br>
            Event: {$event['event_name']}<br>
            Certificate No: {$student['certificate_number']}</p>
            
            <div style='margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px;'>
                <p style='font-size: 12px; color: #64748b;'>This is an automated message from the AICTE IDEA Lab Portal. You can also view your certificate anytime by logging into the student portal.</p>
            </div>
        </div>";

        // Generate PDF in memory (FPDF Version)
        $data = [
            'name' => $student['name'] ?? "[STUDENT NAME]",
            'department_name' => $student['department_name'] ?? "VEL TECH HIGH TECH",
            'event_name' => $event['event_name'] ?? "[EVENT NAME]",
            'event_date' => $eventDateStr,
            'certificate_number' => $student['certificate_number'] ?? "UNAVAILABLE"
        ];

        $pdf = generateFPDFCertificate($data, "../../");
        $pdfOutput = $pdf->Output('S'); // Output as string


        $attachments = [
            [
                'data' => $pdfOutput,
                'name' => "Certificate_" . str_replace(' ', '_', $student['name']) . ".pdf"
            ]
        ];

        $mailResult = sendEmail($student['email'], $subject, $body, '', $attachments);
        
        if ($mailResult['status'] === 'success') {
            $successCount++;
        } else {
            $errorCount++;
        }
    }

    echo json_encode([
        "status" => "success",
        "message" => "Mailing process completed.",
        "details" => [
            "success" => $successCount,
            "errors" => $errorCount
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "General error: " . $e->getMessage()]);
}
?>
