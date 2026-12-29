<?php
// backend/api/certificates/download_internship_pdf.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../vendor/setasign/fpdf/fpdf.php";

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data || empty($data['image_base64'])) {
    http_response_code(400);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "Certificate image data is required."]);
    exit;
}

$studentName = trim($data['student_name'] ?? 'Candidate');
$certNumber = trim($data['certificate_number'] ?? 'VTHT-IDEA-INT');
$imageBase64 = $data['image_base64'];

if (strpos($imageBase64, ',') !== false) {
    $parts = explode(',', $imageBase64, 2);
    $rawBinary = base64_decode($parts[1]);
} else {
    $rawBinary = base64_decode($imageBase64);
}

if (!$rawBinary) {
    http_response_code(400);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "Invalid certificate image payload."]);
    exit;
}

$safeName = preg_replace('/[^A-Za-z0-9_-]/', '_', $studentName) ?: 'Candidate';
$safeCertId = preg_replace('/[^A-Za-z0-9_-]/', '_', $certNumber) ?: 'Certificate';
$pdfFilename = "Internship_Certificate_{$safeName}_{$safeCertId}.pdf";

$isPng = (strpos($imageBase64, 'data:image/png') !== false || substr($rawBinary, 0, 8) === "\x89PNG\r\n\x1a\n");
$tempExt = $isPng ? '.png' : '.jpg';
$tempImgPath = sys_get_temp_dir() . '/cert_dl_' . uniqid() . $tempExt;

if (file_put_contents($tempImgPath, $rawBinary) === false) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "Failed to stage certificate image for PDF export."]);
    exit;
}

try {
    // Portrait PDF matching official internship certificate aspect ratio (1051 x 1496)
    $widthMm = 210;
    $heightMm = round(210 / (1051 / 1496), 2); // 298.92 mm

    $pdf = new FPDF('P', 'mm', [$widthMm, $heightMm]);
    $pdf->SetMargins(0, 0, 0);
    $pdf->SetAutoPageBreak(false);
    $pdf->AddPage('P', [$widthMm, $heightMm]);
    $pdf->Image($tempImgPath, 0, 0, $widthMm, $heightMm);

    $pdfBinary = $pdf->Output('S');

    header("Content-Type: application/pdf");
    header('Content-Disposition: attachment; filename="' . $pdfFilename . '"');
    header("Content-Length: " . strlen($pdfBinary));
    header("Cache-Control: no-store, no-cache, must-revalidate");
    echo $pdfBinary;
} catch (Throwable $e) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "PDF generation failed: " . $e->getMessage()]);
} finally {
    if (file_exists($tempImgPath)) {
        @unlink($tempImgPath);
    }
}
