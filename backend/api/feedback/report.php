<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

require_once "../../vendor/autoload.php";
require_once "../../config/db.php";

use Dompdf\Dompdf;
use Dompdf\Options;

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    die("Event ID is required.");
}

try {
    // 1. Fetch Event Details
    $eStmt = $pdo->prepare("SELECT event_name FROM eventsil WHERE id = ?");
    $eStmt->execute([$event_id]);
    $event = $eStmt->fetch();
    
    if (!$event) {
        die("Event not found.");
    }
    
    // 2. Fetch all feedback with student information
    $sql = "SELECT f.*, s.name as student_name, s.vh_number, d.name as department_name
            FROM feedbackil f
            JOIN studentsil s ON f.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            WHERE f.event_id = ?
            ORDER BY f.submitted_at DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $feedbacks = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Prepare Logos
    function getBase64Image($path) {
        if (file_exists($path)) {
            $type = pathinfo($path, PATHINFO_EXTENSION);
            $data = file_get_contents($path);
            return 'data:image/' . $type . ';base64,' . base64_encode($data);
        }
        return '';
    }

    // Use stable backend assets
    $veltechLogo = getBase64Image("../../assets/logos/veltech.png");
    $aicteLogo = getBase64Image("../../assets/logos/aicte.jpeg");
    $ideaLabLogo = getBase64Image("../../assets/logos/idealab.jpeg");

    // 4. Dompdf Setup
    $options = new Options();
    $options->set('isHtml5ParserEnabled', true);
    $options->set('isRemoteEnabled', true);
    $dompdf = new Dompdf($options);

    // 5. Build HTML
    $html = "
    <html>
    <head>
        <style>
            @page { margin: 20px; }
            body { font-family: 'Helvetica', sans-serif; color: #1e293b; padding: 15px; }
            .watermark {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                opacity: 0.1;
                z-index: -1000;
                width: 450px;
                pointer-events: none;
            }
            .header-table { width: 100%; border-bottom: 3px solid #1e40af; padding-bottom: 20px; margin-bottom: 25px; border-collapse: collapse; }
            .logo-cell { width: 110px; vertical-align: middle; }
            .logo-img { height: 90px; width: auto; border-radius: 12px; }
            .college-info-cell { text-align: center; vertical-align: middle; }
            .college-name { 
                font-size: 32px; 
                font-weight: bold; 
                text-transform: uppercase; 
                color: #000; 
                margin: 0; 
                line-height: 1.1;
                font-family: 'Times New Roman', serif;
            }
            .college-sub { font-size: 16px; margin: 2px 0; font-weight: bold; }
            .college-auth { font-size: 16px; font-weight: bold; color: #1e40af; margin: 2px 0; }
            .report-title-row { text-align: center; margin-top: 15px; }
            .report-title { 
                color: #0000FF; 
                font-size: 22px; 
                font-weight: bold; 
                text-transform: uppercase; 
                margin: 0; 
                display: inline-block;
                border-bottom: 3px solid #0000FF;
                padding-bottom: 5px;
            }
            .meta-info { font-size: 14px; margin-top: 10px; color: #475569; font-weight: 600; }
            
            table.data-table { width: 100%; border-collapse: collapse; margin-top: 20px; border: 1.5px solid #000; }
            table.data-table th, table.data-table td { border: 1px solid #000; padding: 12px 8px; text-align: left; font-size: 11px; }
            table.data-table th { background-color: #f1f5f9; color: #000; font-weight: 900; text-transform: uppercase; }
            .rating { font-weight: 800; text-align: center; color: #1e40af; font-size: 13px; }
        </style>
    </head>
    <body>
        <div class='watermark'><img src='$ideaLabLogo' style='width: 100%;'></div>

        <table class='header-table'>
            <tr>
                <td class='logo-cell'><img src='$veltechLogo' class='logo-img'></td>
                <td class='college-info-cell'>
                    <div class='college-name'>VEL TECH HIGH TECH</div>
                    <div class='college-sub'>Dr. Rangarajan Dr. Sakunthala Engineering College</div>
                    <div class='college-auth'>(An Autonomous Institution)</div>
                </td>
                <td class='logo-cell' style='text-align: right;'><img src='$aicteLogo' class='logo-img'></td>
            </tr>
        </table>

        <div class='report-title-row'>
            <h1 class='report-title'>Event Feedback Report</h1>
            <div class='meta-info'>
                Event: " . htmlspecialchars($event['event_name']) . " |
                Responses: " . count($feedbacks) . " | 
                Date: " . date('d-m-y') . "
            </div>
        </div>";

    if (empty($feedbacks)) {
        $html .= "<p style='text-align:center;'>No feedback submitted yet.</p>";
    } else {
        $html .= "
        <table class='data-table'>
            <thead>
                <tr>
                    <th>S.No</th>
                    <th>Student Details</th>
                    <th>Rating</th>
                    <th>Comments / Feedback</th>
                </tr>
            </thead>
            <tbody>";
        
        $i = 1;
        foreach ($feedbacks as $f) {
            $html .= "
                <tr>
                    <td style='text-align:center;'>$i</td>
                    <td>
                        <strong>" . htmlspecialchars($f['student_name']) . "</strong><br>
                        " . htmlspecialchars($f['vh_number']) . "<br>
                        " . htmlspecialchars($f['department_name'] ?? '') . "
                    </td>
                    <td class='rating'>" . $f['rating'] . "/5</td>
                    <td>" . nl2br(htmlspecialchars($f['comments'])) . "</td>
                </tr>";
            $i++;
        }
        
        $html .= "</tbody></table>";
    }

    $html .= "</body></html>";

    $dompdf->loadHtml($html);
    $dompdf->setPaper('A4', 'portrait');
    $dompdf->render();

    $filename = "Feedback_" . str_replace(' ', '_', $event['event_name']) . ".pdf";
    $dompdf->stream($filename, ["Attachment" => true]);
    exit;

} catch (Exception $e) {
    die("Error: " . $e->getMessage());
}
