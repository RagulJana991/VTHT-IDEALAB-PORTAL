<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

require_once "../../vendor/autoload.php";
require_once "../../config/db.php";

use Dompdf\Dompdf;
use Dompdf\Options;

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    http_response_code(400);
    die("Event ID required");
}

try {
    // 1. Fetch Event Details
    $estmt = $pdo->prepare("SELECT event_name, event_number, start_date, end_date FROM eventsil WHERE id = ?");
    $estmt->execute([$event_id]);
    $event = $estmt->fetch(PDO::FETCH_ASSOC);

    if (!$event) {
        die("Event not found");
    }

    // 2. Fetch Approved Students
    $sql = "SELECT s.name, s.vh_number, d.code as dept, s.email, s.semester, s.mobile_number
            FROM registrationsil r
            JOIN studentsil s ON r.student_id = s.id
            LEFT JOIN departmentsil d ON s.department_id = d.id
            WHERE r.event_id = ? AND r.status = 'Approved'
            ORDER BY s.name ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$event_id]);
    $participants = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Prepare Image Base64 strings for Dompdf
    function getBase64Image($path) {
        if (file_exists($path)) {
            $type = pathinfo($path, PATHINFO_EXTENSION);
            $data = file_get_contents($path);
            return 'data:image/' . $type . ';base64,' . base64_encode($data);
        }
        return '';
    }

    $veltechLogo = getBase64Image("../../../frontend/src/assets/logos/veltech.png");
    $aicteLogo = getBase64Image("../../../frontend/src/assets/logos/aicte.jpeg");
    $ideaLabLogo = getBase64Image("../../../frontend/src/assets/logos/idealab.jpeg");

    // 4. Dompdf Options
    $options = new Options();
    $options->set('isHtml5ParserEnabled', true);
    $options->set('isRemoteEnabled', true);
    $dompdf = new Dompdf($options);

    // 5. Build HTML Template
    $html = "
    <!DOCTYPE html>
    <html lang='en'>
    <head>
        <meta charset='UTF-8'>
        <style>
            @page { margin: 15px; }
            body { 
                font-family: 'Helvetica', 'Arial', sans-serif; 
                color: #1f2937; 
                margin: 0; 
                padding: 15px; 
                border: 2px solid #000; 
                box-sizing: border-box; 
            }
            
            /* Header Styling */
            .header-table { 
                width: 100%; 
                border-collapse: collapse; 
                margin-bottom: 15px; 
                border-bottom: 2px solid #000; 
                padding-bottom: 8px; 
            }
            .logo-cell { 
                width: 60px; 
                text-align: center; 
                vertical-align: middle; 
                padding: 5px;
            }
            .college-info-cell { 
                text-align: center; 
                vertical-align: middle; 
                padding: 5px 10px;
            }
            .college-name { 
                font-size: 32px; 
                font-weight: bold; 
                text-transform: uppercase; 
                color: #000; 
                margin: 0; 
                line-height: 1.0;
            }

            .college-sub { 
                font-size: 16px; 
                margin: 3px 0; 
                line-height: 1.3;
                font-weight: bold;
            }
            .college-auth { 
                font-size: 16px; 
                font-weight: bold; 
                color: #1e40af; 
                margin: 3px 0;
                line-height: 1.2;
            }

            
            /* Event Title */
            .event-title { 
                text-align: center; 
                margin-top: 12px; 
                margin-bottom: 8px; 
            }
            .event-name { 
                font-size: 14px; 
                font-weight: bold; 
                text-transform: uppercase; 
                text-decoration: underline; 
                margin-bottom: 4px; 
            }
            .event-dates { 
                font-size: 11px; 
                margin-bottom: 12px; 
            }

            /* Section Title */
            .section-title { 
                text-align: center; 
                color: #0000FF; 
                font-size: 15px; 
                font-weight: bold; 
                text-transform: uppercase; 
                margin-bottom: 12px; 
                border-bottom: 2px solid #0000FF; 
                display: inline-block; 
                padding-bottom: 2px; 
            }
            .container { 
                text-align: center; 
            }

            /* Participants Table */
            table.participants { 
                width: 100%; 
                border-collapse: collapse; 
                margin-top: 8px; 
            }
            table.participants th { 
                background: #e2e8f0; 
                border: 1px solid #000; 
                padding: 6px 3px; 
                font-size: 11px; 
                font-weight: bold; 
                text-align: center; 
            }
            table.participants td { 
                border: 1px solid #000; 
                padding: 5px 3px; 
                font-size: 10.5px; 
                text-align: center; 
                word-wrap: break-word;
            }
            
            /* Column-specific widths for portrait */
            table.participants th:nth-child(1),
            table.participants td:nth-child(1) { width: 5%; }  /* S.No */
            table.participants th:nth-child(2),
            table.participants td:nth-child(2) { width: 22%; text-align: left; font-weight: bold; text-transform: uppercase; }  /* Name */
            table.participants th:nth-child(3),
            table.participants td:nth-child(3) { width: 14%; }  /* VH Number */
            table.participants th:nth-child(4),
            table.participants td:nth-child(4) { width: 8%; }  /* Dept */
            table.participants th:nth-child(5),
            table.participants td:nth-child(5) { width: 5%; }  /* Sem */
            table.participants th:nth-child(6),
            table.participants td:nth-child(6) { width: 31%; text-align: left; font-size: 9.5px; }  /* Email */
            table.participants th:nth-child(7),
            table.participants td:nth-child(7) { width: 15%; }  /* Mobile */
            
            /* Footer */
            .footer { 
                position: fixed; 
                bottom: 30px; 
                left: 0; 
                right: 0;
                width: 100%; 
            }
            .sig-table { 
                width: 100%; 
                border-collapse: collapse; 
            }
            .sig-cell { 
                width: 33%; 
                text-align: center; 
                font-size: 11px; 
                font-weight: bold; 
            }
        </style>
    </head>
    <body>
        <!-- Watermark -->
        <div style='position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.15; z-index: -100;'>
            <img src='$ideaLabLogo' style='width: 350px;' />
            <div style='text-align: center; font-size: 24px; font-weight: bold; color: #1e40af; margin-top: 10px;'>AICTE-IDEA LAB</div>
        </div>


        <table class='header-table'>
            <tr>
                <td class='logo-cell' style='width: 15%; text-align: left; vertical-align: middle;'>
                    <img src='$veltechLogo' style='height: 80px; border-radius: 10px;' />
                </td>
                <td class='college-info-cell' style='width: 70%; text-align: center;'>
                    <div class='college-name'>VEL TECH HIGH TECH</div>
                    <div class='college-sub' style='font-size: 16px; font-weight: bold;'>Dr. Rangarajan Dr. Sakunthala Engineering College</div>
                    <div class='college-auth' style='font-size: 16px; font-weight: bold; color: #1e40af;'>An Autonomous Institution</div>
                    <div class='college-sub' style='font-size: 11px; font-weight: normal;'>Approved by AICTE, New Delhi | Affiliated to Anna University, Chennai</div>
                </td>
                <td class='logo-cell' style='width: 15%; text-align: right; vertical-align: middle;'>
                    <img src='$aicteLogo' style='height: 80px; border-radius: 10px;' />
                </td>
            </tr>
        </table>




        <div class='event-title'>
            <div class='event-name'>" . htmlspecialchars($event['event_name']) . "</div>
            <div class='event-dates'>(" . date('d.m.Y', strtotime($event['start_date'])) . " - " . date('d.m.Y', strtotime($event['end_date'])) . ")</div>
        </div>

        <div class='container'>
            <div class='section-title'>LIST OF PARTICIPANTS</div>
        </div>

        <table class='participants'>
            <thead>
                <tr>
                    <th>S.No</th>
                    <th>Student Name</th>
                    <th>VH Number</th>
                    <th>Dept.</th>
                    <th>Sem</th>
                    <th>Email ID</th>
                    <th>Mobile</th>
                </tr>
            </thead>
            <tbody>";

    if (empty($participants)) {
        $html .= "<tr><td colspan='7' style='padding: 15px; font-style: italic;'>No approved registrations found for this event.</td></tr>";
    } else {
        $s_no = 1;
        foreach ($participants as $p) {
            $html .= "<tr>
                <td>$s_no.</td>
                <td>" . htmlspecialchars($p['name']) . "</td>
                <td>" . htmlspecialchars($p['vh_number']) . "</td>
                <td>" . htmlspecialchars($p['dept']) . "</td>
                <td>" . htmlspecialchars($p['semester']) . "</td>
                <td>" . htmlspecialchars($p['email']) . "</td>
                <td>" . htmlspecialchars($p['mobile_number']) . "</td>
            </tr>";
            $s_no++;
        }
    }

    $html .= "
            </tbody>
        </table>

        <div class='footer'>
            <table class='sig-table'>
                <tr>
                    <td class='sig-cell' style='text-align: left; padding-left: 20px;'>
                        <br><br>Co-coordinator
                    </td>
                    <td class='sig-cell' style='text-align: center;'>
                        <br><br>Coordinator
                    </td>
                    <td class='sig-cell' style='text-align: right; padding-right: 20px;'>
                        <br><br>Chief Mentor
                    </td>
                </tr>
            </table>
        </div>
    </body>
    </html>";

    $dompdf->loadHtml($html);
    $dompdf->setPaper('A4', 'portrait');
    $dompdf->render();

    $filename = "Participants_" . str_replace(' ', '_', $event['event_name']) . ".pdf";
    $dompdf->stream($filename, ["Attachment" => true]);
    exit;

} catch (Exception $e) {
    http_response_code(500);
    echo "Error generating PDF: " . $e->getMessage();
}
