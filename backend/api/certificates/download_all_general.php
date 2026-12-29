<?php
// backend/api/certificates/download_all_general.php
// Packages issued certificates (PDF) + student details Excel (.xlsx) into a single ZIP download.
// Supports sections: internship, bootcamp, project-completion

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

@ini_set('display_errors', '0');
@error_reporting(E_ALL);
@set_time_limit(300);
@ini_set('memory_limit', '512M');

// Always return a readable JSON message even on fatal PHP errors instead of a blank 500
register_shutdown_function(function () {
    $err = error_get_last();
    if ($err && in_array($err['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        if (!headers_sent()) {
            http_response_code(500);
            header("Content-Type: application/json; charset=UTF-8");
        }
        echo json_encode([
            "status" => "error",
            "message" => "PHP Fatal Error: {$err['message']} (line {$err['line']} in " . basename($err['file']) . ")"
        ]);
    }
});

$fpdfPath = __DIR__ . "/../../vendor/setasign/fpdf/fpdf.php";
$helperPath = __DIR__ . "/../../utils/zip_excel_helper.php";

if (!file_exists($fpdfPath)) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "Missing FPDF library at backend/vendor/setasign/fpdf/fpdf.php."]);
    exit;
}

if (!file_exists($helperPath)) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "Missing backend/utils/zip_excel_helper.php on server. Please upload it."]);
    exit;
}

require_once $fpdfPath;
require_once $helperPath;

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data || empty($data['items']) || !is_array($data['items'])) {
    http_response_code(400);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => "error",
        "message" => "No issued certificates were provided for download."
    ]);
    exit;
}

if (!class_exists('ZipArchive')) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => "error",
        "message" => "PHP ZipArchive extension is not enabled on the server."
    ]);
    exit;
}

$sectionRaw = strtolower(trim($data['section'] ?? 'general'));
$sectionMap = [
    'internship' => [
        'label' => 'Internship',
        'prefix' => 'Internship_Certificates',
        'sheet' => 'Internship Issued',
        'orientation' => 'P',
        'widthMm' => 210.0,
        'heightMm' => round(210.0 / (1051.0 / 1496.0), 2),
    ],
    'bootcamp' => [
        'label' => 'Bootcamp',
        'prefix' => 'Bootcamp_Certificates',
        'sheet' => 'Bootcamp Issued',
        'orientation' => 'P',
        'widthMm' => 210.0,
        'heightMm' => round(210.0 / (1024.0 / 1536.0), 2),
    ],
    'project-completion' => [
        'label' => 'Project Completion',
        'prefix' => 'Project_Completion_Certificates',
        'sheet' => 'Project Completion Issued',
        'orientation' => 'L',
        'widthMm' => 297.0,
        'heightMm' => 210.0,
    ],
];

$meta = $sectionMap[$sectionRaw] ?? [
    'label' => 'General',
    'prefix' => 'General_Certificates',
    'sheet' => 'Issued Certificates',
    'orientation' => 'L',
    'widthMm' => 297.0,
    'heightMm' => 166.89,
];

$items = $data['items'];
unset($data, $raw); // Free decoded JSON memory immediately before building PDFs
$dateTag = date('Ymd_His');
$zipFilename = "{$meta['prefix']}_{$dateTag}.zip";
$tmpDir = getWritableTempDir();
$zipPath = $tmpDir . '/cert_zip_' . uniqid('', true) . '.zip';

$zip = new ZipArchive();
$openStatus = $zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);
if ($openStatus !== true) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode(["status" => "error", "message" => "Failed to create ZIP archive (ZipArchive code: {$openStatus})."]);
    exit;
}

$tempImages = [];
$usedPdfNames = [];

try {
    // Prepare section-specific Excel headers & rows
    if ($sectionRaw === 'project-completion') {
        $headers = [
            'S.No',
            'Certificate Number',
            'Project Code',
            'Project Title',
            'Team Lead',
            'Team Members',
            'Lab Facility',
            'Guide / Mentor',
            'Prototype Status',
            'Completion Date',
            'Issue Date',
            'Status',
        ];
    } elseif ($sectionRaw === 'bootcamp') {
        $headers = [
            'S.No',
            'Certificate Number',
            'Student Name',
            'Roll / VH Number',
            'Email',
            'Department',
            'Bootcamp Name',
            'Domain / Focus',
            'Start Date',
            'End Date',
            'Issue Date',
            'Status',
        ];
    } else {
        $headers = [
            'S.No',
            'Certificate Number',
            'Student Name',
            'Roll / VH Number',
            'Email',
            'Department',
            'Project Name',
            'Domain',
            'Start Date',
            'End Date',
            'Issue Date',
            'Status',
        ];
    }

    $excelRows = [];
    $rowIndex = 1;

    foreach ($items as $item) {
        if (!is_array($item)) continue;

        $certNumber = trim($item['certificate_number'] ?? '');
        $studentName = trim($item['student_name'] ?? ($item['team_lead'] ?? 'Candidate'));
        $rollNumber = trim($item['roll_number'] ?? '');
        $email = trim($item['email'] ?? '');
        $department = trim($item['department'] ?? '');
        $program = trim($item['program'] ?? ($item['bootcamp_name'] ?? ($item['project_name'] ?? '')));
        $domain = trim($item['domain'] ?? '');
        $startDate = trim($item['start_date'] ?? '');
        $endDate = trim($item['end_date'] ?? '');
        $issueDate = trim($item['issue_date'] ?? date('Y-m-d'));
        $status = trim($item['status'] ?? 'Issued');

        if ($sectionRaw === 'project-completion') {
            $excelRows[] = [
                $rowIndex,
                $certNumber,
                trim($item['project_code'] ?? ''),
                trim($item['project_title'] ?? $program),
                trim($item['team_lead'] ?? $studentName),
                trim($item['team_members'] ?? ''),
                trim($item['lab_facility'] ?? ''),
                trim($item['guide'] ?? ''),
                trim($item['prototype_status'] ?? ''),
                trim($item['completion_date'] ?? $endDate),
                $issueDate,
                $status,
            ];
        } elseif ($sectionRaw === 'bootcamp') {
            $excelRows[] = [
                $rowIndex,
                $certNumber,
                $studentName,
                $rollNumber,
                $email,
                $department,
                $program,
                $domain,
                $startDate,
                $endDate,
                $issueDate,
                $status,
            ];
        } else {
            $excelRows[] = [
                $rowIndex,
                $certNumber,
                $studentName,
                $rollNumber,
                $email,
                $department,
                trim($item['project_name'] ?? ''),
                $domain,
                $startDate,
                $endDate,
                $issueDate,
                $status,
            ];
        }

        // Convert captured certificate image into a PDF matching section orientation and add to certificates/ folder
        $imageBase64 = $item['image_base64'] ?? '';
        if (!empty($imageBase64)) {
            if (strpos($imageBase64, ',') !== false) {
                $parts = explode(',', $imageBase64, 2);
                $rawBinary = base64_decode($parts[1]);
            } else {
                $rawBinary = base64_decode($imageBase64);
            }

            if ($rawBinary) {
                $isPng = (strpos($imageBase64, 'data:image/png') !== false || substr($rawBinary, 0, 8) === "\x89PNG\r\n\x1a\n");
                $ext = $isPng ? '.png' : '.jpg';
                $tempImg = $tmpDir . '/zip_img_' . uniqid('', true) . $ext;
                file_put_contents($tempImg, $rawBinary);
                $tempImages[] = $tempImg;

                try {
                    $orientation = $meta['orientation'] ?? 'L';
                    $pdf = new FPDF($orientation, 'mm', [$meta['widthMm'], $meta['heightMm']]);
                    $pdf->SetMargins(0, 0, 0);
                    $pdf->SetAutoPageBreak(false);
                    $pdf->AddPage($orientation, [$meta['widthMm'], $meta['heightMm']]);
                    $pdf->Image($tempImg, 0, 0, $meta['widthMm'], $meta['heightMm']);
                    $pdfBytes = $pdf->Output('S');

                    $safeStudent = sanitizeZipFilename($studentName, 'Student');
                    $safeCert = sanitizeZipFilename($certNumber, (string)$rowIndex);
                    $pdfName = "{$safeStudent}_{$safeCert}.pdf";

                    $suffix = 1;
                    while (isset($usedPdfNames[$pdfName])) {
                        $pdfName = "{$safeStudent}_{$safeCert}_{$suffix}.pdf";
                        $suffix++;
                    }
                    $usedPdfNames[$pdfName] = true;

                    $zip->addFromString("certificates/{$pdfName}", $pdfBytes);
                    unset($pdfBytes, $pdf);
                } catch (Throwable $pdfErr) {
                    error_log("ZIP PDF error for {$certNumber}: " . $pdfErr->getMessage());
                }
                unset($rawBinary);
            }
        }

        $rowIndex++;
    }

    // Add real Excel (.xlsx) summary sheet of all issued student details
    $xlsxBytes = buildSimpleXlsx($headers, $excelRows, $meta['sheet']);
    $xlsxName = "Student_Details_" . sanitizeZipFilename($meta['label'], 'Certificates') . "_" . date('Y-m-d') . ".xlsx";
    $zip->addFromString($xlsxName, $xlsxBytes);

    $zip->close();

    $zipSize = filesize($zipPath);
    header("Content-Type: application/zip");
    header('Content-Disposition: attachment; filename="' . $zipFilename . '"');
    header("Content-Length: " . $zipSize);
    header("Cache-Control: no-store, no-cache, must-revalidate");
    readfile($zipPath);
} catch (Throwable $e) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        "status" => "error",
        "message" => "Failed to package certificates ZIP: " . $e->getMessage()
    ]);
} finally {
    foreach ($tempImages as $tmp) {
        if (file_exists($tmp)) @unlink($tmp);
    }
    if (file_exists($zipPath)) @unlink($zipPath);
}
