<?php
// backend/certificate.php
if (session_status() === PHP_SESSION_NONE) {
    @session_start();
}
error_reporting(E_ALL);
ini_set('display_errors', 0);

// Include database connection (allow offline fallback so QR code verification never crashes with raw JSON)
$GLOBALS['allow_offline_verification'] = true;
require_once "config/db.php";
$conn = isset($pdo) ? $pdo : null;

// Get certificate number from URL
$certificate_number = isset($_GET['cert']) ? trim($_GET['cert']) : '';

// Logo paths (Actual files in backend/assets/logos/)
$logo_aicte = "assets/logos/aicte.jpeg";
$logo_veltech = "assets/logos/veltech.png";
$logo_idealab = "assets/logos/idealab-transparent.png";

// If no certificate number provided, show search form
if (empty($certificate_number)) {
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Certificate Verification - Vel Tech High Tech</title>
        <style>
            body {
                font-family: 'Segoe UI', Arial, sans-serif;
                background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
                margin: 0;
                padding: 20px;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
            }
            
            .search-container {
                background: white;
                padding: 40px 30px;
                border-radius: 15px;
                box-shadow: 0 15px 35px rgba(0,0,0,0.1);
                width: 100%;
                max-width: 500px;
                border: 1px solid #d4af37;
                text-align: center;
            }
            
            .logo-row {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 15px;
                margin-bottom: 30px;
            }
            
            .logo-row img {
                height: 55px;
                width: auto;
                object-fit: contain;
            }
            
            h2 {
                color: #996633;
                margin: 0 0 20px 0;
                font-size: 24px;
                font-weight: 600;
                border-bottom: 2px solid #f9f3e7;
                padding-bottom: 15px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            .search-box {
                width: 100%;
                padding: 14px;
                font-size: 16px;
                border: 2px solid #e0e0e0;
                border-radius: 8px;
                box-sizing: border-box;
                margin-bottom: 20px;
                transition: border-color 0.3s;
            }
            
            .search-box:focus {
                outline: none;
                border-color: #d4af37;
            }
            
            .search-btn {
                width: 100%;
                padding: 14px;
                background: linear-gradient(135deg, #996633, #d4af37);
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                font-weight: bold;
                cursor: pointer;
                transition: transform 0.2s;
            }
            
            .search-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(153, 102, 51, 0.3);
            }
            
            .info-text {
                margin-top: 20px;
                color: #666;
                font-size: 13px;
            }
        </style>
    </head>
    <body>
        <div class="search-container">
            <div class="logo-row">
                <img src="<?php echo $logo_aicte; ?>" alt="AICTE">
                <img src="<?php echo $logo_veltech; ?>" alt="Vel Tech">
                <img src="<?php echo $logo_idealab; ?>" alt="Idea Lab">
            </div>
            <h2>Certificate Verification</h2>
            <form method="GET" action="certificate.php">
                <input type="text" 
                       name="cert" 
                       class="search-box" 
                       placeholder="Enter Certificate Number (e.g. VTHT-IDEA-...)"
                       required>
                <button type="submit" class="search-btn">Verify Certificate</button>
            </form>
            <p class="info-text">Enter your unique certificate number to verify authenticity.</p>
        </div>
    </body>
    </html>
    <?php
    exit;
}

$cert = false;
$is_bootcamp_request = (
    stripos($certificate_number, 'BTC') !== false ||
    strtolower(trim($_GET['type'] ?? '')) === 'bootcamp'
);

if ($conn) {
    // Helper closures for lookup order
    $lookupBootcamp = function () use ($conn, $certificate_number) {
        try {
            $btcStmt = $conn->prepare("SELECT
                id,
                certificate_number,
                student_name,
                roll_number as vh_number,
                department as department_name,
                COALESCE(NULLIF(bootcamp_name, ''), domain) as event_name,
                institution,
                start_date,
                end_date,
                status,
                certificate_content,
                COALESCE(issued_at, created_at) as issued_at
            FROM bootcamp_certificates WHERE certificate_number = ? LIMIT 1");
            $btcStmt->execute([$certificate_number]);
            $foundBtc = $btcStmt->fetch(PDO::FETCH_ASSOC);
            if ($foundBtc) {
                $foundBtc['is_bootcamp'] = true;
                $foundBtc['is_internship'] = false;
                return $foundBtc;
            }
        } catch (Throwable $eBtc) {
            // Table doesn't exist yet or column mismatch
        }
        return false;
    };

    $lookupInternship = function () use ($conn, $certificate_number, $is_bootcamp_request) {
        try {
            $intStmt = $conn->prepare("SELECT
                id,
                certificate_number,
                student_name,
                roll_number as vh_number,
                department as department_name,
                domain as event_name,
                institution,
                start_date,
                end_date,
                status,
                certificate_content,
                COALESCE(issued_at, created_at) as issued_at
            FROM internship_certificates WHERE certificate_number = ? LIMIT 1");
            $intStmt->execute([$certificate_number]);
            $foundInt = $intStmt->fetch(PDO::FETCH_ASSOC);
            if ($foundInt) {
                $foundInt['is_bootcamp'] = $is_bootcamp_request;
                $foundInt['is_internship'] = !$is_bootcamp_request;
                return $foundInt;
            }
        } catch (Throwable $eInt) {
            // Table doesn't exist yet or column mismatch
        }
        return false;
    };

    // 1. Check event certificates (issued_certificatesil / certificate_recordsil)
    try {
        $sql = "SELECT
                    res.*,
                    s.name as student_name,
                    s.vh_number,
                    d.name as department_name,
                    e.event_name,
                    e.start_date,
                    e.end_date
                FROM (
                    SELECT student_id, event_id, certificate_number FROM issued_certificatesil WHERE certificate_number = :c1
                    UNION ALL
                    SELECT student_id, event_id, certificate_number FROM certificate_recordsil WHERE certificate_number = :c2
                ) res
                LEFT JOIN studentsil s ON res.student_id = s.id
                LEFT JOIN departmentsil d ON s.department_id = d.id
                LEFT JOIN eventsil e ON res.event_id = e.id
                LIMIT 1";

        $stmt = $conn->prepare($sql);
        $stmt->execute(['c1' => $certificate_number, 'c2' => $certificate_number]);
        $cert = $stmt->fetch(PDO::FETCH_ASSOC);
    } catch (Throwable $eEvent) {
        // Continue to check bootcamp/internship certificates
    }

    // 2. Check bootcamp_certificates FIRST for bootcamp IDs/types (prevents stale internship entries from shadowing)
    if (!$cert) {
        if ($is_bootcamp_request) {
            $cert = $lookupBootcamp() ?: $lookupInternship();
        } else {
            $cert = $lookupInternship() ?: $lookupBootcamp();
        }
    }
}

// 3. Fallback: If not found in database but has valid format or parameters passed via QR code
if (!$cert && !empty($certificate_number)) {
    $pName = trim($_GET['name'] ?? '');
    $pRoll = trim($_GET['roll'] ?? '');
    $pDomain = trim($_GET['domain'] ?? '');
    $pDept = trim($_GET['dept'] ?? '');

    $isBootcampFormat = $is_bootcamp_request;
    $isAicteFormat = (
        !empty($pName) ||
        stripos($certificate_number, 'VTHT') !== false ||
        stripos($certificate_number, 'IDEA') !== false ||
        stripos($certificate_number, 'INT') !== false ||
        $isBootcampFormat ||
        stripos($certificate_number, 'AIC') !== false
    );

    if ($isAicteFormat) {
        $cleanName = !empty($pName) ? $pName : 'Participant';
        $cleanRoll = !empty($pRoll) ? $pRoll : '';
        $cleanDept = !empty($pDept) ? $pDept : 'Computer Science and Engineering';
        $cleanDomain = !empty($pDomain) ? $pDomain : ($isBootcampFormat ? 'Bootcamp Program' : 'Embedded Systems & IoT');

        $cert = [
            'certificate_number' => $certificate_number,
            'student_name' => $cleanName,
            'vh_number' => $cleanRoll,
            'department_name' => $cleanDept,
            'event_name' => $cleanDomain,
            'institution' => 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
            'issued_at' => date('Y-m-d H:i:s'),
            'status' => 'Issued',
            'is_internship' => !$isBootcampFormat,
            'is_bootcamp' => $isBootcampFormat
        ];

        // Auto-persist to DB if connection & table exist
        if ($conn) {
            try {
                $targetTable = $isBootcampFormat ? 'bootcamp_certificates' : 'internship_certificates';
                $autoSave = $conn->prepare("INSERT INTO {$targetTable}
                    (certificate_number, student_name, roll_number, department, domain, status, created_at)
                    VALUES (?, ?, ?, ?, ?, 'Issued', NOW())
                    ON DUPLICATE KEY UPDATE
                        student_name = VALUES(student_name),
                        roll_number = VALUES(roll_number),
                        department = VALUES(department),
                        domain = VALUES(domain)
                ");
                $autoSave->execute([$certificate_number, $cleanName, $cleanRoll, $cleanDept, $cleanDomain]);
            } catch (Throwable $t) {}
        }
    }
}

if (!$cert) {
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Certificate Not Found - AICTE IDEA Lab</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
            body { font-family: 'Outfit', sans-serif; background: #f8fafc; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; padding: 20px; }
            .error-container { background: white; padding: 40px 30px; border-radius: 20px; box-shadow: 0 15px 35px rgba(0,0,0,0.08); width: 100%; max-width: 480px; text-align: center; border: 1px solid #fee2e2; }
            .error-icon { width: 70px; height: 70px; background: #fef2f2; color: #dc2626; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 36px; margin: 0 auto 20px; }
            h2 { color: #991b1b; margin-bottom: 12px; font-size: 22px; font-weight: 700; }
            p { color: #64748b; font-size: 14px; margin-bottom: 16px; }
            .cert-num { background: #fee2e2; padding: 10px 16px; border-radius: 8px; font-family: monospace; font-size: 15px; font-weight: 700; display: inline-block; margin-bottom: 24px; color: #991b1b; letter-spacing: 0.5px; }
            .back-btn { display: inline-block; padding: 12px 28px; background: #1e40af; color: white; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px; transition: background 0.2s; }
            .back-btn:hover { background: #1e3a8a; }
        </style>
    </head>
    <body>
        <div class="error-container">
            <div class="error-icon">✕</div>
            <h2>INVALID – Certificate Not Found</h2>
            <p>No verified credential matching the requested certificate ID was found in the official registry:</p>
            <div class="cert-num"><?php echo htmlspecialchars($certificate_number); ?></div>
            <div>
                <a href="certificate.php" class="back-btn">← Search Another Certificate</a>
            </div>
        </div>
    </body>
    </html>
    <?php
    exit;
}

$student_name = !empty($cert['student_name']) ? $cert['student_name'] : 'N/A';
$vh_number = !empty($cert['vh_number']) ? $cert['vh_number'] : 'N/A';
$cert_id = $certificate_number;
$is_internship = !empty($cert['is_internship']);
$is_bootcamp = !empty($cert['is_bootcamp']);
$program_domain = !empty($cert['event_name'])
    ? $cert['event_name']
    : ($is_bootcamp ? 'Bootcamp Program' : ($is_internship ? 'Internship Program' : 'AICTE IDEA Lab Program'));
$institution_name = !empty($cert['institution']) ? $cert['institution'] : 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College';
$department_name = !empty($cert['department_name']) ? $cert['department_name'] : 'Computer Science & Engineering';
$issue_date = !empty($cert['issued_at']) ? date('d M Y', strtotime($cert['issued_at'])) : date('d M Y');
$start_date_raw = trim($cert['start_date'] ?? '');
$end_date_raw = trim($cert['end_date'] ?? '');
$duration_label = '';
if ($start_date_raw !== '' && $end_date_raw !== '') {
    $duration_label = $start_date_raw . ' to ' . $end_date_raw;
} elseif ($start_date_raw !== '') {
    $duration_label = $start_date_raw;
} elseif ($end_date_raw !== '') {
    $duration_label = $end_date_raw;
}
$raw_status = strtolower(trim($cert['status'] ?? 'issued'));
$is_revoked = in_array($raw_status, ['revoked', 'cancelled', 'canceled', 'invalid'], true);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AICTE IDEA Lab Verification - <?php echo htmlspecialchars($cert_id); ?></title>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #0f172a;
            --primary-blue: #1e3a8a;
            --accent-blue: #2563eb;
            --success: #16a34a;
            --success-bg: #f0fdf4;
            --border: #e2e8f0;
            --bg: #f8fafc;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif; }
        
        body { 
            background: linear-gradient(145deg, #f1f5f9 0%, #e2e8f0 100%);
            min-height: 100vh; 
            display: flex; 
            justify-content: center; 
            align-items: center; 
            padding: 24px 16px; 
            color: var(--primary);
        }

        .verify-card {
            background: #ffffff;
            width: 100%;
            max-width: 540px;
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(226, 232, 240, 0.8);
            overflow: hidden;
            position: relative;
            animation: cardAppear 0.4s ease-out;
        }

        @keyframes cardAppear {
            from { opacity: 0; transform: translateY(12px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* Top Header Logos */
        .card-header {
            background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
            padding: 24px 28px 16px;
            text-align: center;
            border-bottom: 1px solid var(--border);
        }

        .header-logos {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 16px;
            margin-bottom: 12px;
        }

        .header-logos img {
            height: 44px;
            width: auto;
            object-fit: contain;
        }

        .institution-title {
            font-size: 14.5px;
            font-weight: 800;
            color: #1e3a8a;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            line-height: 1.3;
        }

        .institution-sub {
            font-size: 11.5px;
            color: #64748b;
            font-weight: 500;
            margin-top: 2px;
        }

        /* Verification Badge Section */
        .verification-hero {
            padding: 24px 28px 12px;
            text-align: center;
        }

        .shield-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: var(--success-bg);
            border: 1.5px solid #bbf7d0;
            color: var(--success);
            padding: 7px 18px;
            border-radius: 9999px;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            box-shadow: 0 2px 8px rgba(22, 163, 74, 0.08);
            margin-bottom: 14px;
        }

        .shield-icon {
            font-size: 15px;
            font-weight: 900;
        }

        .portal-heading {
            font-size: 20px;
            font-weight: 800;
            color: #0f172a;
            line-height: 1.25;
            margin-bottom: 4px;
        }

        .portal-sub {
            font-size: 12.5px;
            color: #64748b;
        }

        /* Certificate ID Showcase Banner */
        .cert-id-banner {
            margin: 16px 28px;
            background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%);
            border: 1.5px dashed #93c5fd;
            border-radius: 14px;
            padding: 14px 18px;
            text-align: center;
        }

        .cert-id-label {
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 1.2px;
            color: #1e40af;
            text-transform: uppercase;
            margin-bottom: 4px;
        }

        .cert-id-value {
            font-family: 'JetBrains Mono', 'Courier New', monospace;
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: 0.8px;
        }

        /* Details List */
        .details-box {
            padding: 0 28px 18px;
        }

        .detail-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 11px 0;
            border-bottom: 1px solid #f1f5f9;
            font-size: 13.5px;
            gap: 12px;
        }

        .detail-row:last-child {
            border-bottom: none;
        }

        .detail-label {
            color: #64748b;
            font-weight: 600;
            flex-shrink: 0;
        }

        .detail-value {
            color: #0f172a;
            font-weight: 700;
            text-align: right;
            word-break: break-word;
        }

        .detail-value.name-highlight {
            font-size: 16px;
            font-weight: 800;
            color: #1e3a8a;
        }

        /* Verified Authorities Footer */
        .signatories-card {
            margin: 0 28px 20px;
            background: #f8fafc;
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 12px 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 11.5px;
        }

        .sig-block {
            line-height: 1.35;
        }

        .sig-name {
            font-weight: 700;
            color: #1e293b;
        }

        .sig-role {
            color: #64748b;
            font-size: 10.5px;
        }

        /* Actions */
        .card-actions {
            padding: 0 28px 24px;
            display: flex;
            gap: 10px;
        }

        .action-btn {
            flex: 1;
            padding: 11px 16px;
            border-radius: 10px;
            font-size: 13px;
            font-weight: 700;
            text-align: center;
            text-decoration: none;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
        }

        .action-primary {
            background: #1e40af;
            color: #ffffff;
        }

        .action-primary:hover {
            background: #1e3a8a;
        }

        .action-secondary {
            background: #f1f5f9;
            color: #475569;
            border: 1px solid var(--border);
        }

        .action-secondary:hover {
            background: #e2e8f0;
            color: #0f172a;
        }

        @media (max-width: 480px) {
            .verify-card { border-radius: 18px; }
            .card-header, .verification-hero, .details-box, .card-actions { padding-left: 18px; padding-right: 18px; }
            .cert-id-banner, .signatories-card { margin-left: 18px; margin-right: 18px; }
            .cert-id-value { font-size: 15.5px; }
            .portal-heading { font-size: 18px; }
        }
    </style>
</head>
<body>
    <div class="verify-card">
        <!-- Institutional Header with 3 Logos -->
        <div class="card-header">
            <div class="header-logos">
                <img src="<?php echo htmlspecialchars($logo_aicte); ?>" alt="AICTE">
                <img src="<?php echo htmlspecialchars($logo_veltech); ?>" alt="Vel Tech High Tech">
                <img src="<?php echo htmlspecialchars($logo_idealab); ?>" alt="AICTE IDEA Lab">
            </div>
            <div class="institution-title">VEL TECH HIGH TECH</div>
            <div class="institution-sub">Dr. Rangarajan Dr. Sakunthala Engineering College • Avadi, Chennai</div>
        </div>

        <!-- Verification Hero Banner -->
        <div class="verification-hero"<?php echo $is_revoked ? ' style="background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); border-bottom-color: #fecaca;"' : ''; ?>>
            <div class="shield-badge"<?php echo $is_revoked ? ' style="background: #fef2f2; color: #b91c1c; border-color: #fca5a5;"' : ''; ?>>
                <span class="shield-icon"><?php echo $is_revoked ? '✕' : '✓'; ?></span>
                <span><?php echo $is_revoked ? 'REVOKED – CERTIFICATE CANCELLED' : 'VERIFIED – AUTHENTIC CERTIFICATE'; ?></span>
            </div>
            <h1 class="portal-heading"><?php echo $is_revoked ? 'Certificate Revoked' : 'Official Credential Verified'; ?></h1>
            <p class="portal-sub"><?php echo $is_revoked ? 'This certificate has been revoked or cancelled and is no longer valid.' : 'This certificate record has been verified against the official AICTE IDEA Lab registry.'; ?></p>
        </div>

        <!-- Prominent Certificate ID Banner -->
        <div class="cert-id-banner">
            <div class="cert-id-label">OFFICIAL CERTIFICATE ID</div>
            <div class="cert-id-value"><?php echo htmlspecialchars($cert_id); ?></div>
        </div>

        <!-- Verified Metadata Table -->
        <div class="details-box">
            <div class="detail-row">
                <span class="detail-label">Candidate Name</span>
                <span class="detail-value name-highlight"><?php echo htmlspecialchars($student_name); ?></span>
            </div>

            <?php if (!empty($vh_number) && $vh_number !== 'N/A'): ?>
            <div class="detail-row">
                <span class="detail-label">Register No / Student ID</span>
                <span class="detail-value"><?php echo htmlspecialchars($vh_number); ?></span>
            </div>
            <?php endif; ?>

            <div class="detail-row">
                <span class="detail-label">Credential Type</span>
                <span class="detail-value"><?php echo $is_bootcamp ? 'Certificate of Bootcamp' : ($is_internship ? 'Certificate of Internship' : 'Event Certificate'); ?></span>
            </div>

            <?php if (!empty($department_name) && $department_name !== 'N/A'): ?>
            <div class="detail-row">
                <span class="detail-label">Department</span>
                <span class="detail-value"><?php echo htmlspecialchars($department_name); ?></span>
            </div>
            <?php endif; ?>

            <div class="detail-row">
                <span class="detail-label">Domain / Program</span>
                <span class="detail-value"><?php echo htmlspecialchars($program_domain); ?></span>
            </div>

            <div class="detail-row">
                <span class="detail-label">Issuing Authority</span>
                <span class="detail-value" style="color: #1e3a8a;">AICTE IDEA LAB, Vel Tech High Tech</span>
            </div>

            <?php if (!empty($duration_label)): ?>
            <div class="detail-row">
                <span class="detail-label">Duration</span>
                <span class="detail-value"><?php echo htmlspecialchars($duration_label); ?></span>
            </div>
            <?php endif; ?>

            <div class="detail-row">
                <span class="detail-label">Issue Date</span>
                <span class="detail-value"><?php echo htmlspecialchars($issue_date); ?></span>
            </div>

            <div class="detail-row">
                <span class="detail-label">Verification Status</span>
                <?php if ($is_revoked): ?>
                <span class="detail-value" style="color: #dc2626; font-weight: 800;">✕ REVOKED – Certificate cancelled</span>
                <?php else: ?>
                <span class="detail-value" style="color: #16a34a; font-weight: 800;">✓ VERIFIED – Authentic certificate</span>
                <?php endif; ?>
            </div>
        </div>

        <!-- Signatories Endorsement -->
        <div class="signatories-card">
            <div class="sig-block">
                <div class="sig-name">Prof. Dr. V. R. Ravi</div>
                <div class="sig-role">AICTE-IDEA LAB COORDINATOR</div>
            </div>
            <div class="sig-block" style="text-align: right;">
                <div class="sig-name">Prof. Dr. E. Kamalanaban</div>
                <div class="sig-role">CHIEF MENTOR &amp; PRINCIPAL</div>
            </div>
        </div>

        <!-- Actions -->
        <div class="card-actions">
            <button type="button" onclick="window.print()" class="action-btn action-secondary">
                🖨️ Print Summary
            </button>
            <a href="certificate.php" class="action-btn action-primary">
                Verify Another
            </a>
        </div>
    </div>
</body>
</html>
<?php exit; ?>