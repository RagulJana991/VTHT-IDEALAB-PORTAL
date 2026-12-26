<?php
// backend/api/certificates/save_bootcamp_certificate.php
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
$bootcampName = trim($data['bootcamp_name'] ?? '');
$domain = trim($data['domain'] ?? '');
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
    $cleanText = strip_tags($certificateContent);
    $studentName = substr($cleanText, 0, 50);
}

// Attempt to create table only if user has CREATE permission
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS bootcamp_certificates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        certificate_number VARCHAR(100) NOT NULL UNIQUE,
        student_name VARCHAR(255) NOT NULL,
        roll_number VARCHAR(100) DEFAULT '',
        email VARCHAR(255) DEFAULT '',
        certificate_content TEXT,
        institution VARCHAR(255) DEFAULT 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
        department VARCHAR(255) DEFAULT '',
        bootcamp_name VARCHAR(255) DEFAULT '',
        domain VARCHAR(255) DEFAULT '',
        start_date VARCHAR(50) DEFAULT '',
        end_date VARCHAR(50) DEFAULT '',
        font_size_pt INT DEFAULT 17,
        text_color VARCHAR(30) DEFAULT '#1e293b',
        status VARCHAR(50) DEFAULT 'Issued',
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");
} catch (Throwable $t) {
    // Suppress error 1142 (CREATE command denied)
}

$hasStyleCols = false;
$hasBootcampCol = false;
try {
    $colCheck = $pdo->query("SHOW COLUMNS FROM bootcamp_certificates LIKE 'font_size_pt'");
    $hasStyleCols = ($colCheck && $colCheck->fetch() !== false);
    if (!$hasStyleCols) {
        $pdo->exec("ALTER TABLE bootcamp_certificates ADD COLUMN font_size_pt INT DEFAULT 17, ADD COLUMN text_color VARCHAR(30) DEFAULT '#1e293b'");
        $hasStyleCols = true;
    }
} catch (Throwable $t) {
    // Fallback gracefully if ALTER is denied
}

try {
    $btcCheck = $pdo->query("SHOW COLUMNS FROM bootcamp_certificates LIKE 'bootcamp_name'");
    $hasBootcampCol = ($btcCheck && $btcCheck->fetch() !== false);
    if (!$hasBootcampCol) {
        $pdo->exec("ALTER TABLE bootcamp_certificates ADD COLUMN bootcamp_name VARCHAR(255) DEFAULT ''");
        $hasBootcampCol = true;
    }
} catch (Throwable $t) {
    // Fallback gracefully if ALTER is denied
}

try {
    if ($hasStyleCols && $hasBootcampCol) {
        $stmt = $pdo->prepare("INSERT INTO bootcamp_certificates
            (certificate_number, student_name, roll_number, email, certificate_content, institution, department, bootcamp_name, domain, start_date, end_date, font_size_pt, text_color, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Issued', NOW())
            ON DUPLICATE KEY UPDATE
                student_name = VALUES(student_name),
                roll_number = VALUES(roll_number),
                email = VALUES(email),
                certificate_content = VALUES(certificate_content),
                institution = VALUES(institution),
                department = VALUES(department),
                bootcamp_name = COALESCE(NULLIF(VALUES(bootcamp_name), ''), bootcamp_name),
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
            $bootcampName,
            $domain,
            $startDate,
            $endDate,
            $fontSizePt,
            $textColor
        ]);
    } elseif ($hasStyleCols) {
        $stmt = $pdo->prepare("INSERT INTO bootcamp_certificates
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
        $stmt = $pdo->prepare("INSERT INTO bootcamp_certificates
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
        "message" => "Bootcamp certificate record saved to database successfully.",
        "data" => [
            "certificate_number" => $certNumber,
            "student_name" => $studentName,
            "roll_number" => $rollNumber,
            "email" => $email,
            "department" => $department,
            "bootcamp_name" => $bootcampName,
            "domain" => $domain,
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
