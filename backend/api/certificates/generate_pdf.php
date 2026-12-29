<?php
// backend/api/certificates/generate_pdf.php
// Official AICTE IDEA Lab Event / Workshop Certificate PDF (A4 Portrait, WORKSHOP.png)

class CertificatePDF extends \FPDF {
    /**
     * Converts UTF-8 text cleanly into ISO-8859-1 / Windows-1252 for FPDF Helvetica.
     * Preserves non-breaking spaces as \xA0 so titles like "Dr. Rangarajan" never split.
     */
    private function toPdfText($text) {
        $text = (string)$text;
        $text = str_replace(
            ["\xC2\xA0", "&nbsp;", "\xE2\x80\x93", "\xE2\x80\x94", "\xE2\x80\x98", "\xE2\x80\x99", "\xE2\x80\x9C", "\xE2\x80\x9D"],
            ["\xA0", "\xA0", "-", "-", "'", "'", '"', '"'],
            $text
        );
        if (function_exists('iconv')) {
            $converted = @iconv('UTF-8', 'windows-1252//TRANSLIT//IGNORE', $text);
            if ($converted !== false) {
                return $converted;
            }
        }
        return utf8_decode($text);
    }

    /**
     * Keeps titles (Dr., Dr, Prof., Mr., Mrs., Ms.) and following initials attached
     * to the next word using a non-breaking space (\xA0).
     */
    private function keepTitlesTogether($text) {
        $text = preg_replace('/\b(Dr\.?|Prof\.?|Mr\.?|Mrs\.?|Ms\.?)[ \t\r\n]+(?=[A-Za-z])/i', "$1\xA0", $text);
        do {
            $prev = $text;
            $text = preg_replace('/\xA0([A-Za-z]\.)[ \t\r\n]+(?=[A-Za-z])/', "\xA0$1\xA0", $text);
        } while ($text !== $prev);
        return $text;
    }

    /**
     * Draws an image fitted inside a bounding box while preserving aspect ratio.
     */
    private function drawFittedImage($path, $boxX, $boxY, $boxW, $boxH, $alignX = 'center', $offsetY = 0) {
        if (!file_exists($path)) return;
        $size = @getimagesize($path);
        if (!$size || $size[0] <= 0 || $size[1] <= 0) return;
        $ratio = $size[0] / $size[1];
        $drawW = $boxW;
        $drawH = $drawW / $ratio;
        if ($drawH > $boxH) {
            $drawH = $boxH;
            $drawW = $drawH * $ratio;
        }
        $drawX = $boxX;
        if ($alignX === 'center') {
            $drawX = $boxX + ($boxW - $drawW) / 2;
        } elseif ($alignX === 'right') {
            $drawX = $boxX + ($boxW - $drawW);
        }
        $drawY = $boxY + ($boxH - $drawH) / 2 + $offsetY;
        $this->Image($path, $drawX, $drawY, $drawW, $drawH);
    }

    /**
     * Tokenizes styled segments into atomic words (keeping \xA0 non-breaking words intact).
     * Each segment: ['text' => string, 'bold' => bool, 'color' => [r,g,b], 'nowrap' => bool]
     */
    private function tokenizeSegments(array $segments) {
        $words = [];
        foreach ($segments as $seg) {
            $bold = !empty($seg['bold']);
            $color = $seg['color'] ?? [30, 41, 59];
            $nowrap = !empty($seg['nowrap']);
            $raw = $this->keepTitlesTogether($this->toPdfText($seg['text'] ?? ''));

            if ($nowrap) {
                $trimmed = trim($raw, " ");
                if ($trimmed !== '') {
                    $leadingSpace = (substr($raw, 0, 1) === ' ');
                    $trailingSpace = (substr($raw, -1) === ' ');
                    $words[] = [
                        'parts' => [['text' => $trimmed, 'bold' => $bold, 'color' => $color]],
                        'spaceBefore' => $leadingSpace,
                        'spaceAfter' => $trailingSpace,
                    ];
                }
                continue;
            }

            // Split only on ASCII spaces (NOT \xA0) while keeping punctuation attached
            $chunks = preg_split('/( +)/', $raw, -1, PREG_SPLIT_DELIM_CAPTURE);
            foreach ($chunks as $chunk) {
                if ($chunk === '') continue;
                if ($chunk[0] === ' ') {
                    if (!empty($words)) {
                        $words[count($words) - 1]['spaceAfter'] = true;
                    }
                    continue;
                }
                $attachToPrev = !empty($words) && empty($words[count($words) - 1]['spaceAfter']);
                if ($attachToPrev) {
                    $words[count($words) - 1]['parts'][] = ['text' => $chunk, 'bold' => $bold, 'color' => $color];
                } else {
                    $words[] = [
                        'parts' => [['text' => $chunk, 'bold' => $bold, 'color' => $color]],
                        'spaceAfter' => false,
                    ];
                }
            }
        }
        return $words;
    }

    private function measureWord(array $word, $fontSizePt) {
        $w = 0;
        foreach ($word['parts'] as $p) {
            $this->SetFont('Helvetica', $p['bold'] ? 'B' : '', $fontSizePt);
            $w += $this->GetStringWidth(str_replace("\xA0", ' ', $p['text']));
        }
        return $w;
    }

    private function renderJustifiedParagraph(array $segments, $leftMm, $topMm, $boxWidthMm, $boxHeightMm, $fontSizePt = 13.5, $lineHeightMm = 9.5) {
        $words = $this->tokenizeSegments($segments);
        if (empty($words)) return;

        $this->SetFont('Helvetica', '', $fontSizePt);
        $baseSpaceW = $this->GetStringWidth(' ');

        // Wrap words into lines
        $lines = [];
        $currentLine = [];
        $currentWidth = 0;

        foreach ($words as $word) {
            $wordW = $this->measureWord($word, $fontSizePt);
            $addSpace = !empty($currentLine) ? $baseSpaceW : 0;
            if (!empty($currentLine) && ($currentWidth + $addSpace + $wordW > $boxWidthMm)) {
                $lines[] = ['words' => $currentLine, 'width' => $currentWidth];
                $currentLine = [$word];
                $currentWidth = $wordW;
            } else {
                $currentLine[] = $word;
                $currentWidth += $addSpace + $wordW;
            }
        }
        if (!empty($currentLine)) {
            $lines[] = ['words' => $currentLine, 'width' => $currentWidth];
        }

        // Vertically center lines inside the body box
        $totalH = count($lines) * $lineHeightMm;
        $startY = $topMm + max(0, ($boxHeightMm - $totalH) / 2);

        $lineCount = count($lines);
        foreach ($lines as $idx => $line) {
            $isLastLine = ($idx === $lineCount - 1);
            $lineWords = $line['words'];
            $wordCount = count($lineWords);
            $gaps = $wordCount - 1;

            $spaceW = $baseSpaceW;
            if (!$isLastLine && $gaps > 0) {
                $extra = $boxWidthMm - $line['width'];
                $spaceW = $baseSpaceW + ($extra / $gaps);
            }

            $x = $leftMm;
            $y = $startY + ($idx * $lineHeightMm);

            foreach ($lineWords as $wIdx => $word) {
                foreach ($word['parts'] as $part) {
                    $this->SetFont('Helvetica', $part['bold'] ? 'B' : '', $fontSizePt);
                    $this->SetTextColor($part['color'][0], $part['color'][1], $part['color'][2]);
                    $drawText = str_replace("\xA0", ' ', $part['text']);
                    $pw = $this->GetStringWidth($drawText);
                    $this->SetXY($x, $y);
                    $this->Cell($pw, $lineHeightMm, $drawText, 0, 0, 'L');
                    $x += $pw;
                }
                if ($wIdx < $gaps) {
                    $x += $spaceW;
                }
            }
        }
    }

    /**
     * Fetches QR code and composites a circular teal + champagne gold emblem with trophy centerpiece.
     * Falls back cleanly if GD or external QR fetch is unavailable.
     */
    private function drawEmblemQr($verificationUrl, $logosDir, $pageW, $pageH) {
        $qrApiUrl = "https://api.qrserver.com/v1/create-qr-code/?size=420x420&ecc=Q&margin=0&data=" . urlencode($verificationUrl);
        $qrData = false;

        if (function_exists('curl_init')) {
            $ch = curl_init($qrApiUrl);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_TIMEOUT, 6);
            $qrData = curl_exec($ch);
            curl_close($ch);
        }
        if (!$qrData && ini_get('allow_url_fopen')) {
            $qrData = @file_get_contents($qrApiUrl);
        }
        if (!$qrData) {
            error_log("Certificate QR fetch failed for: " . $verificationUrl);
            return;
        }

        $centerX = $pageW * 0.4976;
        $centerY = $pageH * 0.8795;
        $diameter = $pageW * 0.149;

        $tmpOut = tempnam(sys_get_temp_dir(), 'qr_emb_') . '.png';

        if (function_exists('imagecreatetruecolor') && function_exists('imagecreatefromstring')) {
            $qrImg = @imagecreatefromstring($qrData);
            if ($qrImg !== false) {
                $size = 512;
                $canvas = imagecreatetruecolor($size, $size);
                imagesavealpha($canvas, true);
                imagealphablending($canvas, true);
                $trans = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
                imagefill($canvas, 0, 0, $trans);

                $champagne = imagecolorallocate($canvas, 248, 223, 136); // #f8df88
                $teal = imagecolorallocate($canvas, 0, 53, 59);         // #00353b
                $goldBorder = imagecolorallocate($canvas, 238, 189, 52); // #eebd34

                // Solid champagne circle + thin teal border
                imagefilledellipse($canvas, $size / 2, $size / 2, $size - 4, $size - 4, $champagne);
                imagesetthickness($canvas, 4);
                imageellipse($canvas, $size / 2, $size / 2, $size - 4, $size - 4, $teal);

                // Overlay teal laurel wreath if available
                $laurelPath = $logosDir . "/int_emblem_laurel_teal.png";
                if (file_exists($laurelPath)) {
                    $laurel = @imagecreatefrompng($laurelPath);
                    if ($laurel !== false) {
                        imagecopyresampled($canvas, $laurel, 0, 0, 0, 0, $size, $size, imagesx($laurel), imagesy($laurel));
                        imagedestroy($laurel);
                    }
                }

                // Recolor QR matrix modules: dark -> #00353b, light -> #f8df88
                $qrW = imagesx($qrImg);
                $qrH = imagesy($qrImg);
                $qrTargetSize = (int)round($size * 0.60);
                $qrOffset = (int)round(($size - $qrTargetSize) / 2);
                imagefilledrectangle(
                    $canvas,
                    $qrOffset - 6,
                    $qrOffset - 6,
                    $qrOffset + $qrTargetSize + 6,
                    $qrOffset + $qrTargetSize + 6,
                    $champagne
                );
                $qrResized = imagecreatetruecolor($qrTargetSize, $qrTargetSize);
                imagecopyresized($qrResized, $qrImg, 0, 0, 0, 0, $qrTargetSize, $qrTargetSize, $qrW, $qrH);
                for ($py = 0; $py < $qrTargetSize; $py++) {
                    for ($px = 0; $px < $qrTargetSize; $px++) {
                        $rgb = imagecolorat($qrResized, $px, $py);
                        $r = ($rgb >> 16) & 0xFF;
                        $g = ($rgb >> 8) & 0xFF;
                        $b = $rgb & 0xFF;
                        $lum = ($r + $g + $b) / 3;
                        imagesetpixel($canvas, $qrOffset + $px, $qrOffset + $py, $lum < 140 ? $teal : $champagne);
                    }
                }
                imagedestroy($qrResized);
                imagedestroy($qrImg);

                // Centerpiece golden trophy inside compact teal badge
                $trophyPath = $logosDir . "/workshop_emblem_trophy.png";
                if (file_exists($trophyPath)) {
                    $trophy = @imagecreatefrompng($trophyPath);
                    if ($trophy !== false) {
                        $badgeSize = (int)round($qrTargetSize * 0.28);
                        $bx0 = (int)round(($size - $badgeSize) / 2);
                        $by0 = (int)round(($size - $badgeSize) / 2);
                        imagefilledrectangle($canvas, $bx0, $by0, $bx0 + $badgeSize, $by0 + $badgeSize, $teal);
                        imagesetthickness($canvas, 3);
                        imagerectangle($canvas, $bx0, $by0, $bx0 + $badgeSize, $by0 + $badgeSize, $goldBorder);

                        $tw = imagesx($trophy);
                        $th = imagesy($trophy);
                        $pad = (int)round($badgeSize * 0.14);
                        $availW = $badgeSize - $pad * 2;
                        $availH = $badgeSize - $pad * 2;
                        $tRatio = $tw / $th;
                        $dw = $availW;
                        $dh = (int)round($dw / $tRatio);
                        if ($dh > $availH) {
                            $dh = $availH;
                            $dw = (int)round($dh * $tRatio);
                        }
                        imagecopyresampled(
                            $canvas,
                            $trophy,
                            $bx0 + (int)round(($badgeSize - $dw) / 2),
                            $by0 + (int)round(($badgeSize - $dh) / 2),
                            0,
                            0,
                            $dw,
                            $dh,
                            $tw,
                            $th
                        );
                        imagedestroy($trophy);
                    }
                }

                imagepng($canvas, $tmpOut);
                imagedestroy($canvas);

                $this->Image($tmpOut, $centerX - $diameter / 2, $centerY - $diameter / 2, $diameter, $diameter);
                @unlink($tmpOut);
                return;
            }
        }

        // Plain fallback if GD isn't enabled
        file_put_contents($tmpOut, $qrData);
        $plainSize = $diameter * 0.62;
        $this->SetFillColor(255, 255, 255);
        $this->Rect($centerX - $plainSize / 2 - 1, $centerY - $plainSize / 2 - 1, $plainSize + 2, $plainSize + 2, 'F');
        $this->Image($tmpOut, $centerX - $plainSize / 2, $centerY - $plainSize / 2, $plainSize, $plainSize);
        @unlink($tmpOut);
    }

    function create_certificate($data, $templatePath) {
        // Exact A4 Portrait matching WORKSHOP.png (1055 x 1491 px)
        $pageW = 210.0;
        $pageH = 297.0;
        $this->SetMargins(0, 0, 0);
        $this->SetAutoPageBreak(false);
        $this->AddPage('P', [$pageW, $pageH]);

        if (file_exists($templatePath)) {
            $this->Image($templatePath, 0, 0, $pageW, $pageH);
        }

        $logosDir = dirname($templatePath);

        // ================= TOP HEADER: Non-overlapping Official Logos =================
        $bandX = $pageW * 0.255;
        $bandY = $pageH * 0.018;
        $bandW = $pageW * 0.490;
        $bandH = $pageH * 0.096;

        $this->drawFittedImage($logosDir . '/AICTEUP.png', $bandX, $bandY, $bandW * 0.191, $bandH, 'center', $bandH * 0.05);
        $this->drawFittedImage($logosDir . '/COLLEGEUP.png', $bandX + $bandW * 0.235, $bandY, $bandW * 0.474, $bandH, 'center', 0);
        $this->drawFittedImage($logosDir . '/IDEALABUP.png', $bandX + $bandW * 0.717, $bandY, $bandW * 0.283, $bandH, 'center', 0);

        // ================= BUILD STYLED BODY SEGMENTS =================
        $studentName = strtoupper(trim($data['name'] ?? 'STUDENT NAME'));
        $department = trim($data['department_name'] ?? '');
        $eventName = strtoupper(trim($data['event_name'] ?? 'WORKSHOP / EVENT'));
        $eventDate = trim($data['event_date'] ?? date('d-M-Y'));
        $certNo = trim($data['certificate_number'] ?? 'UNAVAILABLE');

        $hasSpecificDept = $department !== ''
            && strtoupper($department) !== 'VEL TECH HIGH TECH'
            && strtoupper($department) !== 'GENERAL';

        $isRange = (stripos($eventDate, ' to ') !== false);
        $dateParts = $isRange ? preg_split('/\s+to\s+/i', $eventDate, 2) : [$eventDate];

        $slate = [30, 41, 59];     // #1e293b
        $purple = [126, 34, 206];  // #7e22ce

        $segments = [
            ['text' => 'This is to certify that ', 'bold' => false, 'color' => $slate],
            ['text' => $studentName, 'bold' => true, 'color' => $slate],
            ['text' => ' of ', 'bold' => false, 'color' => $slate],
            ['text' => 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College', 'bold' => true, 'color' => $slate],
        ];

        if ($hasSpecificDept) {
            $segments[] = ['text' => ', Department of ', 'bold' => false, 'color' => $slate];
            $segments[] = ['text' => $department, 'bold' => true, 'color' => $slate];
        }

        $segments[] = ['text' => ', has actively participated in and successfully completed ', 'bold' => false, 'color' => $slate];
        $segments[] = ['text' => $eventName, 'bold' => true, 'color' => $purple];

        if ($isRange && count($dateParts) === 2) {
            $segments[] = ['text' => ' held from ', 'bold' => false, 'color' => $slate];
            $segments[] = ['text' => trim($dateParts[0]), 'bold' => true, 'color' => $slate, 'nowrap' => true];
            $segments[] = ['text' => ' to ', 'bold' => false, 'color' => $slate];
            $segments[] = ['text' => trim($dateParts[1]), 'bold' => true, 'color' => $slate, 'nowrap' => true];
        } else {
            $segments[] = ['text' => ' held on ', 'bold' => false, 'color' => $slate];
            $segments[] = ['text' => $eventDate, 'bold' => true, 'color' => $slate, 'nowrap' => true];
        }

        $segments[] = ['text' => ', organized by the ', 'bold' => false, 'color' => $slate];
        $segments[] = ['text' => 'AICTE IDEA Lab', 'bold' => true, 'color' => $slate];
        $segments[] = ['text' => '. We appreciate their enthusiasm, active engagement, and commitment to learning.', 'bold' => false, 'color' => $slate];

        // Balanced justified body positioned cleanly above watermark & below stars
        $this->renderJustifiedParagraph(
            $segments,
            $pageW * 0.080,
            $pageH * 0.280,
            $pageW * 0.840,
            $pageH * 0.310,
            13.2,
            9.6
        );

        // ================= SUBTLE CERTIFICATE ID =================
        if ($certNo !== '' && $certNo !== 'UNAVAILABLE') {
            $this->SetFont('Helvetica', 'B', 8.5);
            $this->SetTextColor(71, 85, 105);
            $this->SetXY(0, $pageH * 0.708);
            $this->Cell($pageW, 6, $this->toPdfText('Certificate ID: ' . $certNo), 0, 0, 'C');

            // Build verification URL (defaults to live domain when invoked from localhost/CLI)
            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https://' : 'http://';
            $httpHost = $_SERVER['HTTP_HOST'] ?? 'aicteidealab.velhightech.com';
            if (strpos($httpHost, 'localhost') !== false || strpos($httpHost, '127.0.0.1') !== false) {
                $verificationUrl = "https://aicteidealab.velhightech.com/backend/certificate.php?cert=" . urlencode($certNo);
            } else {
                $scriptDir = isset($_SERVER['SCRIPT_NAME']) ? str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])) : '';
                $backendBase = (strpos($scriptDir, '/api/') !== false) ? substr($scriptDir, 0, strpos($scriptDir, '/api/')) : '/backend';
                $verificationUrl = $scheme . $httpHost . $backendBase . "/certificate.php?cert=" . urlencode($certNo);
            }

            $this->drawEmblemQr($verificationUrl, $logosDir, $pageW, $pageH);
        }
    }
}

function generateFPDFCertificate($data, $basePath = "") {
    $templatePath = __DIR__ . "/../../assets/logos/WORKSHOP.png";
    $resolvedPath = realpath($templatePath);

    error_log("Trying to load certificate template from: " . ($resolvedPath ?: $templatePath));

    if (!file_exists($templatePath)) {
        error_log("Certificate Template NOT FOUND at: " . $templatePath);
        die("Certificate background image missing. Server is looking at: " . ($resolvedPath ?: $templatePath));
    }

    if (filesize($templatePath) < 100) {
        error_log("Certificate template file seems empty or corrupted!");
        die("Certificate background image is empty. Please re-upload.");
    }

    $pdf = new CertificatePDF('P', 'mm', [210, 297]);
    $pdf->create_certificate($data, $templatePath);
    return $pdf;
}
