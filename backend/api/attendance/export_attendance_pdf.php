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

    // 2. Fetch all approved students for this event (base for the report)
    $stmtStudents = $pdo->prepare("
        SELECT s.id as student_id, s.name, s.vh_number, d.code as dept
        FROM registrationsil r
        JOIN studentsil s ON r.student_id = s.id
        LEFT JOIN departmentsil d ON s.department_id = d.id
        WHERE r.event_id = ? AND r.status = 'Approved'
        ORDER BY s.name ASC
    ");
    $stmtStudents->execute([$event_id]);
    $students = $stmtStudents->fetchAll(PDO::FETCH_ASSOC);

    // 3. Fetch all unique sessions (Date + FN/AN) recorded in attendance for this event
    $stmtSessions = $pdo->prepare("
        SELECT DISTINCT session_date, session_type 
        FROM attendanceil 
        WHERE event_id = ? 
        ORDER BY session_date ASC, session_type ASC
    ");
    $stmtSessions->execute([$event_id]);
    $sessions = $stmtSessions->fetchAll(PDO::FETCH_ASSOC);

    // 4. Fetch all attendance records for this event
    $stmtAttendance = $pdo->prepare("
        SELECT student_id, session_date, session_type, status 
        FROM attendanceil 
        WHERE event_id = ?
    ");
    $stmtAttendance->execute([$event_id]);
    $attendanceRecords = $stmtAttendance->fetchAll(PDO::FETCH_ASSOC);

    // Organize attendance by student_id and session key
    $attendanceMap = [];
    foreach ($attendanceRecords as $record) {
        $key = $record['session_date'] . "_" . $record['session_type'];
        $attendanceMap[$record['student_id']][$key] = $record['status'];
    }

    // 5. Prepare Image Base64 strings for Dompdf
    function getBase64Image($path) {
        if (file_exists($path)) {
            $type = pathinfo($path, PATHINFO_EXTENSION);
            $data = file_get_contents($path);
            return 'data:image/' . $type . ';base64,' . base64_encode($data);
        }
        return '';
    }

    // Use stable backend assets for the PDF
    $veltechLogo = getBase64Image("../../assets/logos/veltech.png");
    $aicteLogo = getBase64Image("../../assets/logos/aicte.jpeg");
    $ideaLabLogo = getBase64Image("../../assets/logos/idealab.jpeg");

    // 6. Dompdf Options
    $options = new Options();
    $options->set('isHtml5ParserEnabled', true);
    $options->set('isRemoteEnabled', true);
    $dompdf = new Dompdf($options);

    // 7. Build HTML Template
    $html = "
    <!DOCTYPE html>
    <html lang='en'>
    <head>
        <meta charset='UTF-8'>
        <style>
            @page { margin: 10px; }
            body { font-family: 'Helvetica', 'Arial', sans-serif; color: #1f2937; margin: 0; padding: 10px; border: 2px solid #000; height: 100%; box-sizing: border-box; }
            .header-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; border-bottom: 2px solid #000; padding-bottom: 5px; }
            .logo-cell { width: 70px; text-align: center; vertical-align: middle; }
            .logo-cell img { border-radius: 12px; }
            .college-info-cell { text-align: center; vertical-align: middle; }
            .college-name { 
                font-size: 32px; 
                font-weight: bold; 
                text-transform: uppercase; 
                color: #000; 
                margin: 0; 
                line-height: 1.1;
            }
            .college-sub { 
                font-size: 16px; 
                margin: 2px 0; 
                line-height: 1.3;
                font-weight: bold;
            }
            .college-auth { 
                font-size: 16px; 
                font-weight: bold; 
                color: #1e40af; 
                margin: 2px 0;
                line-height: 1.2;
            }
            
            .event-title { text-align: center; margin-top: 15px; margin-bottom: 5px; }
            .event-name { font-size: 16px; font-weight: bold; text-transform: uppercase; text-decoration: underline; margin-bottom: 5px; }
            .event-dates { font-size: 14px; margin-bottom: 15px; }

            .section-title { text-align: center; color: #0000FF; font-size: 18px; font-weight: bold; text-transform: uppercase; margin-bottom: 10px; border-bottom: 2px solid #0000FF; display: inline-block; padding-bottom: 2px; }
            .container { text-align: center; }

            .watermark {
                position: fixed;
                top: 20%;
                left: 15%;
                opacity: 0.1;
                z-index: -1000;
                width: 70%;
                text-align: center;
                pointer-events: none;
            }

            table.attendance { width: 100%; border-collapse: collapse; margin-top: 5px; position: relative; z-index: 10; }
            table.attendance th { background: #e2e8f0; border: 1px solid #000; padding: 6px 3px; font-size: 10px; font-weight: bold; text-align: center; }
            table.attendance td { border: 1px solid #000; padding: 4px 3px; font-size: 10px; text-align: center; background: transparent; }
            .student-name { text-align: left !important; font-weight: bold; text-transform: uppercase; font-size: 10px; }
            .footer { 
                position: fixed; 
                bottom: 30px; 
                left: 0; 
                right: 0;
                width: 100%; 
            }
            .sig-table { width: 100%; border-collapse: collapse; }
            .sig-cell { 
                width: 33.33%; 
                text-align: center; 
                font-size: 12px; 
                font-weight: bold; 
            }
        </style>
    </head>
    <body>
        <div class='watermark'>
            <img src='$ideaLabLogo' style='width: 100%;' />
        </div>

        <table class='header-table'>
            <tr>
                <td class='logo-cell' style='width: 15%; text-align: left;'>
                    <img src='$veltechLogo' style='height: 90px;' />
                </td>
                <td class='college-info-cell' style='width: 70%;'>
                    <div class='college-name'>VEL TECH HIGH TECH</div>
                    <div class='college-sub'>Dr. Rangarajan Dr. Sakunthala Engineering College</div>
                    <div class='college-auth'>An Autonomous Institution</div>
                    <div class='college-sub' style='font-size: 12px; font-weight: normal;'>Approved by AICTE, New Delhi | Affiliated to Anna University, Chennai</div>
                </td>
                <td class='logo-cell' style='width: 15%; text-align: right;'>
                    <img src='$aicteLogo' style='height: 90px; vertical-align: middle;' />
                </td>
            </tr>
        </table>

        <div class='event-title'>
            <div class='event-name'>" . htmlspecialchars($event['event_name']) . "</div>
            <div class='event-dates'>(" . date('d.m.Y', strtotime($event['start_date'])) . " - " . date('d.m.Y', strtotime($event['end_date'])) . ")</div>
        </div>

        <div class='container'>
            <div class='section-title'>CONSOLIDATED ATTENDANCE REPORT</div>
        </div>

        <table class='attendance'>
            <thead>
                <tr>
                    <th rowspan='2'>S.No</th>
                    <th rowspan='2' style='width: 150px;'>Student Name</th>
                    <th rowspan='2'>VH Number</th>
                    <th rowspan='2'>Dept.</th>";
    
    // Header Row 1: Dates
    $sessionKeys = [];
    foreach ($sessions as $session) {
        $dateStr = date('d-m-y', strtotime($session['session_date']));
        $html .= "<th>" . $dateStr . "</th>";
        $sessionKeys[] = $session['session_date'] . "_" . $session['session_type'];
    }
    
    $html .= "</tr><tr>";
    
    // Header Row 2: Sessions (FN/AN)
    foreach ($sessions as $session) {
        $html .= "<th>" . $session['session_type'] . "</th>";
    }

    $html .= "</tr></thead><tbody>";

    if (empty($students)) {
        $html .= "<tr><td colspan='" . (4 + count($sessions)) . "' style='padding: 20px; font-style: italic;'>No approved registrations found for this event.</td></tr>";
    } else {
        $s_no = 1;
        foreach ($students as $student) {
            $html .= "<tr>
                <td>$s_no.</td>
                <td class='student-name'>" . htmlspecialchars($student['name']) . "</td>
                <td>" . htmlspecialchars($student['vh_number']) . "</td>
                <td>" . htmlspecialchars($student['dept']) . "</td>";
            
            foreach ($sessionKeys as $key) {
                $status = isset($attendanceMap[$student['student_id']][$key]) ? $attendanceMap[$student['student_id']][$key] : 'Absent';
                $displayStatus = ($status === 'Present') ? 'P' : 'A';
                $color = ($displayStatus === 'P') ? '#15803d' : '#b91c1c';
                $html .= "<td style='color: $color; font-weight: bold;'>$displayStatus</td>";
            }
            $html .= "</tr>";
            $s_no++;
        }
    }

    $html .= "
            </tbody>
        </table>

        <div style='margin-top: 15px; font-size: 8px; color: #6b7280;'>
            * P: Present | A: Absent
        </div>

        <div class='footer'>
            <table class='sig-table'>
                <tr>
                    <td class='sig-cell' style='text-align: left; padding-left: 40px;'>
                        <br><br>Co-coordinator
                    </td>
                    <td class='sig-cell' style='text-align: center;'>
                        <br><br>Coordinator
                    </td>
                    <td class='sig-cell' style='text-align: right; padding-right: 40px;'>
                        <br><br>Chief Mentor
                    </td>
                </tr>
            </table>
        </div>
    </body>
    </html>";

    $dompdf->loadHtml($html);
    
    $dompdf->setPaper('A4', 'landscape');
    
    $dompdf->render();

    $filename = "Attendance_" . str_replace(' ', '_', $event['event_name']) . ".pdf";
    $dompdf->stream($filename, ["Attachment" => true]);
    exit;

} catch (Exception $e) {
    http_response_code(500);
    echo "Error generating Attendance PDF: " . $e->getMessage();
}
