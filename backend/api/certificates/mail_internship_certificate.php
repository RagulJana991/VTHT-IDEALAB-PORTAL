<?php
// backend/api/certificates/mail_internship_certificate.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../utils/mailer.php";
require_once __DIR__ . "/../../vendor/setasign/fpdf/fpdf.php";

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid JSON payload"]);
    exit;
}

$email = filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL);
$studentName = trim($data['student_name'] ?? 'Student');
$certNumber = trim($data['certificate_number'] ?? 'IL-INT-2026');
$domain = trim($data['domain'] ?? 'Internship Program');
$organization = trim($data['organization'] ?? 'AICTE IDEA LAB, Vel Tech High Tech');
$fromDate = trim($data['from_date'] ?? '');
$toDate = trim($data['to_date'] ?? '');
$imageBase64 = $data['image_base64'] ?? '';

if (!$email) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "A valid student recipient email is required."]);
    exit;
}

$attachments = [];
if (!empty($imageBase64)) {
    // Strip header if present: "data:image/jpeg;base64,..."
    if (strpos($imageBase64, ',') !== false) {
        $parts = explode(',', $imageBase64);
        $rawBinary = base64_decode($parts[1]);
    } else {
        $rawBinary = base64_decode($imageBase64);
    }
    
    if ($rawBinary) {
        $safeName = preg_replace('/[^A-Za-z0-9_-]/', '_', $studentName);
        $safeCertId = preg_replace('/[^A-Za-z0-9_-]/', '_', $certNumber);
        $pdfFilename = "Internship_Certificate_{$safeName}_{$safeCertId}.pdf";

        $isPng = (strpos($imageBase64, 'data:image/png') !== false || substr($rawBinary, 0, 8) === "\x89PNG\r\n\x1a\n");
        $tempExt = $isPng ? '.png' : '.jpg';
        $tempImgPath = sys_get_temp_dir() . '/cert_' . uniqid() . $tempExt;
        file_put_contents($tempImgPath, $rawBinary);

        try {
            // Portrait PDF matching official internship certificate aspect ratio (1051 x 1496)
            $widthMm = 210;
            $heightMm = round(210 / (1051 / 1496), 2); // 298.92 mm
            $pdf = new FPDF('P', 'mm', [$widthMm, $heightMm]);
            $pdf->SetMargins(0, 0, 0);
            $pdf->SetAutoPageBreak(false);
            $pdf->AddPage('P', [$widthMm, $heightMm]);
            $pdf->Image($tempImgPath, 0, 0, $widthMm, $heightMm);

            $pdfContent = $pdf->Output('S');

            $attachments[] = [
                'name' => $pdfFilename,
                'data' => $pdfContent
            ];
        } catch (Throwable $e) {
            error_log("PDF generation for mail error: " . $e->getMessage());
            // Fallback: attach image if FPDF encounters an error
            $attachments[] = [
                'name' => "Internship_Certificate_{$safeName}_{$safeCertId}.jpg",
                'data' => $rawBinary
            ];
        } finally {
            if (file_exists($tempImgPath)) {
                @unlink($tempImgPath);
            }
        }
    }
}

$dateRange = ($fromDate && $toDate) ? "<strong>{$fromDate}</strong> to <strong>{$toDate}</strong>" : "the designated duration";

$subject = "Official AICTE IDEA Lab Internship Certificate - {$studentName}";

$htmlBody = "
<!DOCTYPE html>
<html>
<head>
  <meta charset='utf-8'>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
    .card { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 14px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); padding: 32px 28px; text-align: center; color: #ffffff; }
    .header h1 { margin: 0 0 6px 0; font-size: 24px; font-weight: 800; letter-spacing: 0.5px; }
    .header p { margin: 0; font-size: 13.5px; opacity: 0.9; }
    .body { padding: 32px 28px; line-height: 1.65; }
    .highlight-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 18px; margin: 20px 0; }
    .footer { background: #f8fafc; padding: 20px 28px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class='card'>
    <div class='header'>
      <h1>AICTE IDEA LAB</h1>
      <p>Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</p>
    </div>
    <div class='body'>
      <p>Dear <strong>{$studentName}</strong>,</p>
      <p>Congratulations! We are delighted to award your official <strong>Certificate of Internship</strong> for your exemplary performance and practical hands-on contributions at the AICTE IDEA Lab.</p>
      
      <div class='highlight-box'>
        <p style='margin: 0 0 8px 0;'><strong>Domain:</strong> {$domain}</p>
        <p style='margin: 0 0 8px 0;'><strong>Organization / Lab:</strong> {$organization}</p>
        <p style='margin: 0 0 8px 0;'><strong>Tenure:</strong> {$dateRange}</p>
        <p style='margin: 0;'><strong>Certificate ID:</strong> <span style='font-family: monospace; color: #166534; font-weight: 700;'>{$certNumber}</span></p>
      </div>

      <p>Your verified digital certificate has been attached with this email in official <strong>PDF document format</strong> for your professional portfolio, LinkedIn, and higher educational records.</p>
      <p>We wish you immense success in your engineering endeavors and future innovation pathways!</p>
      
      <p style='margin-top: 28px; font-size: 13px; color: #475569;'>
        Warm regards,<br>
        <strong>Leadership & Mentorship Team</strong><br>
        AICTE IDEA Lab, Vel Tech High Tech
      </p>
    </div>
    <div class='footer'>
      This is an official credential notification issued by AICTE IDEA Lab, Avadi, Chennai.
    </div>
  </div>
</body>
</html>
";

$result = sendEmail($email, $subject, $htmlBody, '', $attachments);

if ($result['status'] === 'success') {
    try {
        if (isset($pdo) && !empty($certNumber)) {
            $saveStmt = $pdo->prepare("INSERT INTO internship_certificates 
                (certificate_number, student_name, email, domain, start_date, end_date, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 'Issued', NOW())
                ON DUPLICATE KEY UPDATE 
                    email = VALUES(email),
                    student_name = VALUES(student_name),
                    domain = COALESCE(NULLIF(VALUES(domain), ''), domain),
                    start_date = COALESCE(NULLIF(VALUES(start_date), ''), start_date),
                    end_date = COALESCE(NULLIF(VALUES(end_date), ''), end_date)
            ");
            $saveStmt->execute([$certNumber, $studentName, $email, $domain, $fromDate, $toDate]);
        }
    } catch (Exception $e) {
        error_log("Internship cert db log failed: " . $e->getMessage());
    }

    echo json_encode([
        "status" => "success",
        "message" => "Internship certificate successfully emailed to {$email}!"
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to deliver email: " . $result['message']
    ]);
}

