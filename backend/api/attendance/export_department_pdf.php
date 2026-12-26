<?php
// backend/api/attendance/export_department_pdf.php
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

$dept_id = $_GET['department_id'] ?? $_GET['dept_id'] ?? null;
$dept_code = $_GET['department_code'] ?? $_GET['dept_code'] ?? null;
$session_date = $_GET['date'] ?? $_GET['session_date'] ?? date('Y-m-d');
$session_type = $_GET['session'] ?? $_GET['session_type'] ?? 'FN';

if (!$dept_id && !$dept_code) {
    http_response_code(400);
    die("Department ID or Department Code is required");
}

try {
    // 1. Resolve Department
    if ($dept_id) {
        $stmt_d = $pdo->prepare("SELECT id, name, code FROM departmentsil WHERE id = ?");
        $stmt_d->execute([$dept_id]);
    } else {
        $stmt_d = $pdo->prepare("SELECT id, name, code FROM departmentsil WHERE code = ?");
        $stmt_d->execute([$dept_code]);
    }
    $department = $stmt_d->fetch(PDO::FETCH_ASSOC);

    if (!$department) {
        die("Department not found");
    }

    $actual_dept_id = $department['id'];

    // 2. Fetch Students and Saved Attendance for this Department, Date, and Session
    $sql = "SELECT s.id as student_id, s.name, s.vh_number, 
                   ay.label as year,
                   IF(a.status IS NOT NULL, a.status, 'Absent') as attendance_status,
                   IFNULL(a.remarks, '') as remarks
            FROM portal_studentsil s
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            LEFT JOIN attendanceil a ON a.student_id = s.id 
                                    AND (a.event_id = 0 OR a.event_id IS NULL)
                                    AND a.session_date = ? 
                                    AND a.session_type = ?
            WHERE s.department_id = ? AND s.is_active = 1
            ORDER BY s.name ASC";
            
    $stmt_s = $pdo->prepare($sql);
    $stmt_s->execute([$session_date, $session_type, $actual_dept_id]);
    $students = $stmt_s->fetchAll(PDO::FETCH_ASSOC);

    // 3. Summary Calculations
    $total_students = count($students);
    $present_count = 0;
    foreach ($students as $st) {
        if ($st['attendance_status'] === 'Present') {
            $present_count++;
        }
    }
    $absent_count = $total_students - $present_count;
    $attendance_rate = $total_students > 0 ? number_format(($present_count / $total_students) * 100, 2) : "0.00";

    // 4. Helper for Logos
    function getBase64Image($path) {
        if (file_exists($path)) {
            $type = pathinfo($path, PATHINFO_EXTENSION);
            $data = file_get_contents($path);
            return 'data:image/' . $type . ';base64,' . base64_encode($data);
        }
        return '';
    }

    $veltechLogo = getBase64Image("../../assets/logos/veltech.png");
    $aicteLogo = getBase64Image("../../assets/logos/aicte.jpeg");

    // 5. Setup Dompdf
    $options = new Options();
    $options->set('isHtml5ParserEnabled', true);
    $options->set('isRemoteEnabled', true);
    $dompdf = new Dompdf($options);

    $formatted_date = date('d F Y', strtotime($session_date));
    $session_full = ($session_type === 'FN') ? 'FN (Forenoon)' : 'AN (Afternoon)';

    // 6. Build Print-Friendly HTML Template
    $html = "
    <!DOCTYPE html>
    <html lang='en'>
    <head>
        <meta charset='UTF-8'>
        <style>
            @page { margin: 20px; }
            body { 
                font-family: 'Helvetica', 'Arial', sans-serif; 
                color: #0f172a; 
                margin: 0; 
                padding: 15px; 
                box-sizing: border-box; 
            }
            .header-table { 
                width: 100%; 
                border-collapse: collapse; 
                border-bottom: 2px solid #1e3a8a; 
                padding-bottom: 8px; 
                margin-bottom: 15px; 
            }
            .logo-cell { 
                width: 70px; 
                text-align: center; 
                vertical-align: middle; 
            }
            .college-info-cell { 
                text-align: center; 
                vertical-align: middle; 
            }
            .college-name { 
                font-size: 22px; 
                font-weight: bold; 
                text-transform: uppercase; 
                color: #1e3a8a; 
                margin: 0; 
            }
            .college-sub { 
                font-size: 13px; 
                font-weight: bold; 
                color: #334155; 
                margin: 3px 0; 
            }
            .report-title-box {
                text-align: center;
                background: #f1f5f9;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                padding: 10px;
                margin-bottom: 15px;
            }
            .report-title {
                font-size: 18px;
                font-weight: bold;
                color: #0f172a;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin: 0 0 5px 0;
            }
            .report-meta {
                font-size: 12px;
                color: #475569;
                font-weight: 600;
            }
            .summary-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
            }
            .summary-table td {
                width: 25%;
                border: 1px solid #cbd5e1;
                padding: 8px 12px;
                text-align: center;
                background: #f8fafc;
            }
            .summary-label {
                font-size: 10px;
                font-weight: bold;
                color: #64748b;
                text-transform: uppercase;
            }
            .summary-value {
                font-size: 16px;
                font-weight: bold;
                color: #0f172a;
                margin-top: 3px;
            }
            .val-present { color: #16a34a !important; }
            .val-absent { color: #dc2626 !important; }
            .val-rate { color: #2563eb !important; }

            table.attendance-table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
            }
            table.attendance-table th {
                background: #1e293b;
                color: #ffffff;
                font-size: 11px;
                font-weight: bold;
                text-transform: uppercase;
                padding: 8px 10px;
                border: 1px solid #0f172a;
                text-align: left;
            }
            table.attendance-table td {
                border: 1px solid #cbd5e1;
                padding: 7px 10px;
                font-size: 11px;
                vertical-align: middle;
            }
            .td-center { text-align: center !important; }
            .status-present { color: #16a34a; font-weight: bold; }
            .status-absent { color: #dc2626; font-weight: bold; }
            .remarks-text { color: #475569; font-style: italic; }

            .footer-signatures {
                margin-top: 40px;
                width: 100%;
                border-collapse: collapse;
            }
            .sig-cell {
                width: 33.33%;
                text-align: center;
                font-size: 12px;
                font-weight: bold;
                color: #1e293b;
            }
        </style>
    </head>
    <body>
        <table class='header-table'>
            <tr>
                <td class='logo-cell' style='text-align: left;'>
                    <img src='$veltechLogo' style='height: 65px;' />
                </td>
                <td class='college-info-cell'>
                    <div class='college-name'>AICTE IDEA LAB</div>
                    <div class='college-sub'>Student Attendance Record</div>
                </td>
                <td class='logo-cell' style='text-align: right;'>
                    <img src='$aicteLogo' style='height: 65px;' />
                </td>
            </tr>
        </table>

        <div class='report-title-box'>
            <div class='report-title'>" . htmlspecialchars($department['name']) . " (" . htmlspecialchars($department['code']) . ")</div>
            <div class='report-meta'>
                Date: <strong>" . $formatted_date . "</strong> &nbsp;|&nbsp; 
                Session: <strong>" . $session_full . "</strong>
            </div>
        </div>

        <table class='summary-table'>
            <tr>
                <td>
                    <div class='summary-label'>Total Students</div>
                    <div class='summary-value'>" . $total_students . "</div>
                </td>
                <td>
                    <div class='summary-label'>Present</div>
                    <div class='summary-value val-present'>" . $present_count . "</div>
                </td>
                <td>
                    <div class='summary-label'>Absent</div>
                    <div class='summary-value val-absent'>" . $absent_count . "</div>
                </td>
                <td>
                    <div class='summary-label'>Attendance Rate</div>
                    <div class='summary-value val-rate'>" . $attendance_rate . "%</div>
                </td>
            </tr>
        </table>

        <table class='attendance-table'>
            <thead>
                <tr>
                    <th style='width: 40px;' class='td-center'>S.No</th>
                    <th>Student Name</th>
                    <th style='width: 110px;'>VH Number</th>
                    <th style='width: 80px;' class='td-center'>Year</th>
                    <th style='width: 90px;' class='td-center'>Attendance</th>
                    <th>Status / Remarks</th>
                </tr>
            </thead>
            <tbody>";

    if (empty($students)) {
        $html .= "<tr><td colspan='6' class='td-center' style='padding: 20px; font-style: italic; color: #64748b;'>No students found for this department.</td></tr>";
    } else {
        $sno = 1;
        foreach ($students as $st) {
            $is_p = ($st['attendance_status'] === 'Present');
            $status_class = $is_p ? 'status-present' : 'status-absent';
            $status_label = $is_p ? 'Present' : 'Absent';
            $remarks = !empty($st['remarks']) ? htmlspecialchars($st['remarks']) : '—';

            $html .= "<tr>
                <td class='td-center'>" . sprintf("%02d", $sno) . "</td>
                <td><strong>" . htmlspecialchars($st['name']) . "</strong></td>
                <td style='font-family: monospace;'>" . htmlspecialchars($st['vh_number']) . "</td>
                <td class='td-center'>" . htmlspecialchars($st['year'] ?: '—') . "</td>
                <td class='td-center $status_class'>" . $status_label . "</td>
                <td class='remarks-text'>" . $remarks . "</td>
            </tr>";
            $sno++;
        }
    }

    $html .= "
            </tbody>
        </table>

        <table class='footer-signatures'>
            <tr>
                <td class='sig-cell' style='text-align: left;'>
                    <br><br>Lab Technical Assistant
                </td>
                <td class='sig-cell' style='text-align: center;'>
                    <br><br>Co-coordinator
                </td>
                <td class='sig-cell' style='text-align: right;'>
                    <br><br>Chief Mentor / Coordinator
                </td>
            </tr>
        </table>
    </body>
    </html>";

    $dompdf->loadHtml($html);
    $dompdf->setPaper('A4', 'portrait');
    $dompdf->render();

    $clean_code = preg_replace('/[^A-Za-z0-9_-]/', '', $department['code']);
    $pdf_filename = "IDEA_Lab_Attendance_" . $clean_code . "_" . $session_date . "_" . $session_type . ".pdf";
    
    $dompdf->stream($pdf_filename, ["Attachment" => true]);
    exit;

} catch (Exception $e) {
    http_response_code(500);
    echo "Error generating Department Attendance PDF: " . $e->getMessage();
}
?>
