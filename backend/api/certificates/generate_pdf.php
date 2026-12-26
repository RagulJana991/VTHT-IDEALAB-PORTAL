<?php
// backend/api/certificates/generate_pdf.php
class CertificatePDF extends \FPDF {
    function create_certificate($data, $templatePath) {
        $this->AddPage('L');
        
        // Background Image (landscape A4 is 297x210 mm)
        if (file_exists($templatePath)) {
            $this->Image($templatePath, 0, 0, 297, 210);
        }
        
        // Set standard font
        $this->SetFont('Arial', '', 24);
        $this->SetTextColor(50, 50, 50);

        // Mapping user snippet data:
        // $name -> $data['name']
        // $webinar_title -> $data['department_name']
        // $date -> $data['event_date']

        $studentName = $data['name'] ?? "[STUDENT NAME]";
        $department = $data['department_name'] ?? "VEL TECH HIGH TECH"; 
        $eventName = $data['event_name'] ?? "[EVENT NAME]";
        $eventDate = $data['event_date'] ?? date('d-M-Y');
        $certNo = $data['certificate_number'] ?? "[CERT NO]";

        // 1. Name: top: 44.8% -> 94.1mm, centered
        $this->SetXY(0, 94.1);
        $this->SetFont('Arial', 'B', 20);
        $this->SetTextColor(26, 11, 240); // #1A0BF0
        $this->Cell(297, 10, strtoupper($studentName), 0, 0, 'C');
        
        // 2. Webinar Title: shifted up 0.2 units
        $this->SetXY(68.3, 103.8);
        $this->SetFont('Arial', 'B', 16);
        $this->SetTextColor(26, 11, 240); // #1A0BF0
        $this->Cell(148.5, 10, $department, 0, 0, 'C');
        
        // 3. Event Name: shifted up 0.2 units
        $this->SetXY(42.7, 112.8);
        $this->SetFont('Arial', 'B', 16);
        $this->SetTextColor(18, 27, 213); // #121BD5
        $this->Cell(154.4, 10, "For attending: " . $eventName, 0, 0, 'C');
        
        // 4. Date: Adjusted slightly up and left in PDF as requested
        $this->SetXY(15, 148);
        $this->SetFont('Arial', 'B', 16);
        $this->SetTextColor(6, 14, 249); // #060EF9
        $this->Cell(141, 10, $eventDate, 0, 0, 'C');

        // Verification Badge (Custom addition to stay compliant with system needs)
        $this->SetXY(200, 190);
        $this->SetFont('Arial', 'I', 8);
        $this->SetTextColor(40, 167, 69); // Success Green
        $label = ($certNo === "UNAVAILABLE") ? "Certificate Not Generated" : "Verified Certificate: " . $certNo;
        $this->Cell(80, 5, $label, 0, 0, 'R');

        // Functional QR code for verification
        if ($certNo !== "UNAVAILABLE") {
            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https://' : 'http://';
            $httpHost = $_SERVER['HTTP_HOST'] ?? 'localhost';
            $scriptDir = isset($_SERVER['SCRIPT_NAME']) ? str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])) : '';
            $backendBase = (strpos($scriptDir, '/api/') !== false) ? substr($scriptDir, 0, strpos($scriptDir, '/api/')) : '/backend';
            $verificationUrl = $scheme . $httpHost . $backendBase . "/certificate.php?cert=" . urlencode($certNo);
            $qrApiUrl = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" . urlencode($verificationUrl);
            
            // Fetch QR directly via CURL or file_get_contents
            $tmpFile = tempnam(sys_get_temp_dir(), 'qr_') . '.png';
            $qrData = false;

            if (function_exists('curl_init')) {
                $ch = curl_init($qrApiUrl);
                curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
                curl_setopt($ch, CURLOPT_TIMEOUT, 5);
                $qrData = curl_exec($ch);
                curl_close($ch);
            }

            if (!$qrData && ini_get('allow_url_fopen')) {
                $qrData = @file_get_contents($qrApiUrl);
            }

            if ($qrData) {
                file_put_contents($tmpFile, $qrData);
                // Standard Landscape coordinate for top-right gap
                $this->Image($tmpFile, 235, 25, 30, 30);
                unlink($tmpFile);
            } else {
                error_log("CRITICAL: QR Fetch failed for both CURL and fopen");
            }
        }
    }
}

function generateFPDFCertificate($data, $basePath = "") {
    // Robust path resolution using __DIR__
    // The generate_pdf.php is in backend/api/certificates
    // The template is in backend/assets/logos
    $templatePath = __DIR__ . "/../../assets/logos/certificate_template.jpeg";
    $resolvedPath = realpath($templatePath);
    
    // DEBUG: Logging the path to check why it's not and loading
    error_log("Trying to load certificate template from: " . ($resolvedPath ?: $templatePath));

    // Fallback logic
    if (!file_exists($templatePath)) {
        // Log error if template is missing
        error_log("Certificate Template NOT FOUND at: " . $templatePath);
        die("Certificate background image missing. Server is looking at: " . ($resolvedPath ?: $templatePath));
    }

    if (filesize($templatePath) < 100) {
        error_log("Certificate template file seems empty or corrupted!");
        die("Certificate background image is empty. Please re-upload.");
    }

    $pdf = new CertificatePDF();
    $pdf->create_certificate($data, $templatePath);
    return $pdf;
}
