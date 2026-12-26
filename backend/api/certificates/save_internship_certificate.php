<?php
// backend/api/certificates/save_internship_certificate.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid payload"]);
    exit;
}

$certNumber = trim($data['certificate_number'] ?? '');
$studentName = trim($data['student_name'] ?? '');
$rollNumber = trim($data['roll_number'] ?? '');
$email = trim($data['email'] ?? '');
$certificateContent = trim($data['certificate_content'] ?? '');
$institution = trim($data['institution'] ?? 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College');
$department = trim($data['department'] ?? '');
$domain = trim($data['domain'] ?? '');
$projectName = trim($data['project_name'] ?? '');
$startDate = trim($data['start_date'] ?? '');
$endDate = trim($data['end_date'] ?? '');
$fontSizePt = isset($data['font_size_pt']) ? (int)$data['font_size_pt'] : 17;
if ($fontSizePt < 13 || $fontSizePt > 22) {
    $fontSizePt = 17;
}
$textColor = trim($data['text_color'] ?? '#1e293b');
if (!preg_match('/^#[0-9a-fA-F]{3,8}$/', $textColor)) {
    $textColor = '#1e293b';
}

if (empty($certNumber)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Certificate number is required."]);
    exit;
}

if (empty($studentName) && !empty($certificateContent)) {
    // If student name not explicitly separated, use first line or placeholder
    $cleanText = strip_tags($certificateContent);
    $studentName = substr($cleanText, 0, 50);
}

// Attempt to create table only if user has CREATE permission; otherwise ignore so it doesn't fail when table is managed via phpMyAdmin
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS internship_certificates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        certificate_number VARCHAR(100) NOT NULL UNIQUE,
        student_name VARCHAR(255) NOT NULL,
        roll_number VARCHAR(100) DEFAULT '',
        email VARCHAR(255) DEFAULT '',
        certificate_content TEXT,
        institution VARCHAR(255) DEFAULT 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
        department VARCHAR(255) DEFAULT '',
        domain VARCHAR(255) DEFAULT '',
        project_name VARCHAR(255) DEFAULT '',
        start_date VARCHAR(50) DEFAULT '',
        end_date VARCHAR(50) DEFAULT '',
        font_size_pt INT DEFAULT 17,
        text_color VARCHAR(30) DEFAULT '#1e293b',
        status VARCHAR(50) DEFAULT 'Issued',
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");
} catch (Throwable $t) {
    // Suppress error 1142 (CREATE command denied) so INSERT can proceed if table already exists in phpMyAdmin
}

// Safely ensure font_size_pt, text_color & project_name columns exist if ALTER privilege is available
$hasStyleCols = false;
$hasProjectCol = false;
try {
    $colCheck = $pdo->query("SHOW COLUMNS FROM internship_certificates LIKE 'font_size_pt'");
    $hasStyleCols = ($colCheck && $colCheck->fetch() !== false);
    if (!$hasStyleCols) {
        $pdo->exec("ALTER TABLE internship_certificates ADD COLUMN font_size_pt INT DEFAULT 17, ADD COLUMN text_color VARCHAR(30) DEFAULT '#1e293b'");
        $hasStyleCols = true;
    }
} catch (Throwable $t) {
    // Fallback gracefully if ALTER is denied; frontend also preserves style metadata in certificate_content
}

try {
    $projCheck = $pdo->query("SHOW COLUMNS FROM internship_certificates LIKE 'project_name'");
    $hasProjectCol = ($projCheck && $projCheck->fetch() !== false);
    if (!$hasProjectCol) {
        $pdo->exec("ALTER TABLE internship_certificates ADD COLUMN project_name VARCHAR(255) DEFAULT ''");
        $hasProjectCol = true;
    }
} catch (Throwable $t) {
    // Fallback gracefully if ALTER is denied
}

try {

    if ($hasStyleCols && $hasProjectCol) {
        $stmt = $pdo->prepare("INSERT INTO internship_certificates 
            (certificate_number, student_name, roll_number, email, certificate_content, institution, department, domain, project_name, start_date, end_date, font_size_pt, text_color, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Issued', NOW())
            ON DUPLICATE KEY UPDATE 
                student_name = VALUES(student_name),
                roll_number = VALUES(roll_number),
                email = VALUES(email),
                certificate_content = VALUES(certificate_content),
                institution = VALUES(institution),
                department = VALUES(department),
                domain = VALUES(domain),
                project_name = COALESCE(NULLIF(VALUES(project_name), ''), project_name),
                start_date = VALUES(start_date),
                end_date = VALUES(end_date),
                font_size_pt = VALUES(font_size_pt),
                text_color = VALUES(text_color),
                status = 'Issued',
                issued_at = NOW()
        ");

        $stmt->execute([
            $certNumber,
            $studentName,
            $rollNumber,
            $email,
            $certificateContent,
            $institution,
            $department,
            $domain,
            $projectName,
            $startDate,
            $endDate,
            $fontSizePt,
            $textColor
        ]);
    } elseif ($hasStyleCols) {
        $stmt = $pdo->prepare("INSERT INTO internship_certificates 
            (certificate_number, student_name, roll_number, email, certificate_content, institution, department, domain, start_date, end_date, font_size_pt, text_color, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Issued', NOW())
            ON DUPLICATE KEY UPDATE 
                student_name = VALUES(student_name),
                roll_number = VALUES(roll_number),
                email = VALUES(email),
                certificate_content = VALUES(certificate_content),
                institution = VALUES(institution),
                department = VALUES(department),
                domain = VALUES(domain),
                start_date = VALUES(start_date),
                end_date = VALUES(end_date),
                font_size_pt = VALUES(font_size_pt),
                text_color = VALUES(text_color),
                status = 'Issued',
                issued_at = NOW()
        ");

        $stmt->execute([
            $certNumber,
            $studentName,
            $rollNumber,
            $email,
            $certificateContent,
            $institution,
            $department,
            $domain,
            $startDate,
            $endDate,
            $fontSizePt,
            $textColor
        ]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO internship_certificates 
            (certificate_number, student_name, roll_number, email, certificate_content, institution, department, domain, start_date, end_date, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Issued', NOW())
            ON DUPLICATE KEY UPDATE 
                student_name = VALUES(student_name),
                roll_number = VALUES(roll_number),
                email = VALUES(email),
                certificate_content = VALUES(certificate_content),
                institution = VALUES(institution),
                department = VALUES(department),
                domain = VALUES(domain),
                start_date = VALUES(start_date),
                end_date = VALUES(end_date),
                status = 'Issued',
                issued_at = NOW()
        ");

        $stmt->execute([
            $certNumber,
            $studentName,
            $rollNumber,
            $email,
            $certificateContent,
            $institution,
            $department,
            $domain,
            $startDate,
            $endDate
        ]);
    }

    echo json_encode([
        "status" => "success",
        "message" => "Internship certificate record saved to database successfully.",
        "data" => [
            "certificate_number" => $certNumber,
            "student_name" => $studentName,
            "roll_number" => $rollNumber,
            "email" => $email,
            "department" => $department,
            "domain" => $domain,
            "project_name" => $projectName,
            "start_date" => $startDate,
            "end_date" => $endDate,
            "font_size_pt" => $fontSizePt,
            "text_color" => $textColor,
            "status" => "Issued"
        ]
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database save failed: " . $e->getMessage()
    ]);
}

