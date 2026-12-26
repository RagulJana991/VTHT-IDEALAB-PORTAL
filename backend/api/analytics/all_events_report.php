<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');
date_default_timezone_set('Asia/Kolkata');

header("Content-Type: text/html; charset=UTF-8");
require_once "../../config/db.php";

try {
    // Fetch all events
    // Note: department_id in eventsil is VARCHAR storing dept code/name, not INT FK
    $stmt = $pdo->prepare("SELECT e.*, 
                           CASE 
                               WHEN e.department_id = 'All' THEN 'All Departments'
                               ELSE COALESCE(d.name, e.department_id)
                           END as dept_name
                           FROM eventsil e 
                           LEFT JOIN departmentsil d ON (d.code = e.department_id OR d.name = e.department_id)
                           ORDER BY e.start_date DESC");
    $stmt->execute();
    $events = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (empty($events)) {
        die("No events found");
    }
    
    // Prepare data for each event
    $eventsData = [];
    foreach ($events as $event) {
        $event_id = $event['id'];
        
        // Registration Stats
        $stmtReg = $pdo->prepare("SELECT 
            (SELECT COUNT(*) FROM registrationsil WHERE event_id = ?) as total,
            (SELECT COUNT(*) FROM registrationsil WHERE event_id = ? AND status = 'Approved') as approved");
        $stmtReg->execute([$event_id, $event_id]);
        $reg = $stmtReg->fetch(PDO::FETCH_ASSOC);
        $reg['pending'] = $reg['total'] - $reg['approved'];
        
        // Attendance Stats (Full Attendance Count)
        $stmtAtt = $pdo->prepare("
            SELECT COUNT(*) FROM registrationsil r
            WHERE r.event_id = ? AND r.status = 'Approved'
            AND (SELECT COUNT(*) FROM attendanceil WHERE event_id = r.event_id AND student_id = r.student_id AND status = 'Present') = 
                (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id)
            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = r.event_id)
        ");
        $stmtAtt->execute([$event_id]);
        $att = ['present' => (int)$stmtAtt->fetchColumn()];
        $att['absent'] = $reg['approved'] - $att['present'];
        
        // Feedback Average
        $stmtFeed = $pdo->prepare("SELECT AVG(rating) FROM feedbackil WHERE event_id = ?");
        $stmtFeed->execute([$event_id]);
        $avgRating = round($stmtFeed->fetchColumn() ?: 0, 1);
        
        $eventsData[] = [
            'event' => $event,
            'reg' => $reg,
            'att' => $att,
            'avgRating' => $avgRating
        ];
    }

} catch (PDOException $e) {
    die("Database Error: " . $e->getMessage());
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>All Events Consolidated Report - AICTE IDEA Lab</title>
    <style>
        @page {
            size: A4 landscape;
            margin: 15mm;
        }
        
        * {
            box-sizing: border-box;
        }
        
        body { 
            font-family: 'Inter', 'Segoe UI', sans-serif; 
            background: #fff; 
            color: #1e293b; 
            margin: 0; 
            padding: 15px; 
            line-height: 1.4;
        }
        
        .main-header {
            text-align: center;
            border-bottom: 4px solid #800000;
            padding: 40px 20px 30px;
            margin-bottom: 35px;
            page-break-after: avoid;
            page-break-inside: avoid;
            background: linear-gradient(to bottom, #ffffff 0%, #f8f9fa 100%);
        }
        
        .header-logos {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 50px;
            margin-bottom: 25px;
        }
        
        .header-logo {
            height: 90px;
            width: auto;
            object-fit: contain;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
        }
        
        .main-title {
            font-size: 26px;
            font-weight: 800;
            color: #800000;
            margin: 0 0 10px 0;
            line-height: 1.3;
            text-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        
        .main-subtitle {
            font-size: 15px;
            color: #334155;
            font-weight: 600;
            margin-bottom: 20px;
            font-style: italic;
        }
        
        .report-title {
            font-size: 18px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 20px;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding: 12px 30px;
            background: #f1f5f9;
            display: inline-block;
            border-radius: 6px;
        }
        
        .report-meta {
            display: flex;
            justify-content: center;
            gap: 50px;
            font-size: 13px;
            color: #475569;
            margin-top: 15px;
            font-weight: 500;
        }
        
        .event-section {
            page-break-before: always;
            page-break-inside: avoid;
            margin-bottom: 0;
            padding-bottom: 20px;
        }
        
        .event-section:first-of-type {
            page-break-before: avoid;
        }
        
        .event-header {
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            page-break-after: avoid;
            page-break-inside: avoid;
        }
        
        .event-title {
            font-size: 20px;
            font-weight: 800;
            margin: 0;
            line-height: 1.2;
        }
        
        .event-meta {
            font-size: 11px;
            color: #cbd5e1;
            margin-top: 6px;
        }
        
        .grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 12px;
            margin-bottom: 20px;
            page-break-inside: avoid;
        }
        
        .kpi-card {
            background: #f8fafc;
            padding: 14px;
            border-radius: 8px;
            text-align: center;
            border: 1px solid #e2e8f0;
        }
        
        .kpi-val {
            font-size: 24px;
            font-weight: 800;
            color: #4f46e5;
            line-height: 1;
        }
        
        .kpi-label {
            font-size: 10px;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            margin-top: 4px;
        }
        
        .chart-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
            page-break-inside: avoid;
        }
        
        .chart-box {
            text-align: center;
            background: #fff;
            padding: 15px;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
        }
        
        .chart-title {
            font-size: 13px;
            font-weight: 700;
            margin-bottom: 12px;
            color: #334155;
        }
        
        .chart-box img {
            width: 100%;
            height: auto;
            max-height: 180px;
            object-fit: contain;
        }
        
        .details {
            margin-top: 20px;
            page-break-inside: avoid;
        }
        
        .details h3 {
            border-left: 4px solid #4f46e5;
            padding-left: 10px;
            margin-bottom: 12px;
            font-size: 15px;
        }
        
        .info-table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .info-table td {
            padding: 8px 10px;
            border-bottom: 1px solid #f1f5f9;
            font-size: 12px;
        }
        
        .label {
            font-weight: 600;
            color: #64748b;
            width: 180px;
        }
        
        .no-print {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
        }
        
        .download-btn {
            padding: 12px 24px;
            background: #0f172a;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: bold;
            font-size: 14px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        
        .download-btn:hover {
            background: #1e293b;
        }
        
        .footer-note {
            margin-top: 30px;
            border-top: 2px solid #e2e8f0;
            padding-top: 15px;
            text-align: center;
            font-size: 11px;
            color: #94a3b8;
            page-break-inside: avoid;
        }
        
        @media print {
            body {
                background: white;
                padding: 0;
                margin: 0;
            }
            
            .no-print {
                display: none !important;
            }
            
            .main-header {
                page-break-after: avoid;
                padding-top: 30px;
                background: white;
            }
            
            .header-logos {
                margin-bottom: 20px;
            }
            
            .header-logo {
                height: 75px;
            }
            
            .event-section {
                page-break-before: always;
                page-break-inside: avoid;
            }
            
            .event-section:first-of-type {
                page-break-before: avoid;
            }
            
            .event-header,
            .grid,
            .chart-row,
            .details {
                page-break-inside: avoid;
            }
            
            * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            
            img {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
        }
    </style>
</head>
<body>
    <div class="no-print">
        <button onclick="window.print()" class="download-btn">📥 Download PDF</button>
    </div>

    <div class="main-header">
        <div class="header-logos">
            <?php
            // Convert images to base64 for reliable PDF rendering
            // Note: dirname(dirname(dirname(__FILE__))) is the backend root folder
            $backendRoot = dirname(dirname(dirname(__FILE__)));
            
            $veltechPath = $backendRoot . '/assets/logos/veltech.png';
            $aictePath = $backendRoot . '/assets/logos/aicte.jpeg';
            $idealabPath = $backendRoot . '/assets/logos/idealab.jpeg';
            
            // Function to convert image to base64
            function imageToBase64($path) {
                if (file_exists($path)) {
                    $imageData = base64_encode(file_get_contents($path));
                    $extension = pathinfo($path, PATHINFO_EXTENSION);
                    $mimeType = ($extension === 'png') ? 'image/png' : 'image/jpeg';
                    return "data:$mimeType;base64,$imageData";
                }
                return '';
            }
            
            $veltechBase64 = imageToBase64($veltechPath);
            $aicteBase64 = imageToBase64($aictePath);
            $idealabBase64 = imageToBase64($idealabPath);
            ?>
            <?php if ($veltechBase64): ?>
                <img src="<?php echo $veltechBase64; ?>" alt="Vel Tech Logo" class="header-logo">
            <?php endif; ?>
            <?php if ($aicteBase64): ?>
                <img src="<?php echo $aicteBase64; ?>" alt="AICTE Logo" class="header-logo">
            <?php endif; ?>
            <?php if ($idealabBase64): ?>
                <img src="<?php echo $idealabBase64; ?>" alt="IDEA Lab Logo" class="header-logo">
            <?php endif; ?>
        </div>
        <h1 class="main-title">Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</h1>
        <div class="main-subtitle">(An Autonomous Institution)</div>
        <div class="report-title">AICTE IDEA Lab - Consolidated Events Analytics Report</div>
        <div class="report-meta">
            <div><strong>Report Date:</strong> <?php echo date('d M, Y'); ?></div>
            <div><strong>Total Events:</strong> <?php echo count($eventsData); ?></div>
        </div>
    </div>

    <?php foreach ($eventsData as $index => $data): 
        $event = $data['event'];
        $reg = $data['reg'];
        $att = $data['att'];
        $avgRating = $data['avgRating'];
    ?>
    
    <div class="event-section">
        <div class="event-header">
            <div class="event-title"><?php echo htmlspecialchars($event['event_name']); ?></div>
            <div class="event-meta">
                Event #<?php echo htmlspecialchars($event['event_number']); ?> | 
                <?php echo date('d M Y', strtotime($event['start_date'])); ?> - <?php echo date('d M Y', strtotime($event['end_date'])); ?> | 
                <?php echo htmlspecialchars($event['dept_name'] ?: 'Not Assigned'); ?>
            </div>
        </div>

        <div class="grid">
            <div class="kpi-card">
                <div class="kpi-val"><?php echo $reg['total']; ?></div>
                <div class="kpi-label">Total Applications</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-val"><?php echo $reg['approved']; ?></div>
                <div class="kpi-label">Confirmed</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-val"><?php echo $att['present']; ?></div>
                <div class="kpi-label">Full Attendance</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-val"><?php echo $avgRating; ?> / 5</div>
                <div class="kpi-label">Avg Feedback</div>
            </div>
        </div>

        <div class="chart-row">
            <div class="chart-box">
                <div class="chart-title">Registration Distribution</div>
                <?php 
                    $chartUrlReg = "https://quickchart.io/chart?c=" . urlencode("{
                        type: 'pie',
                        data: {
                            labels: ['Approved', 'Pending'],
                            datasets: [{
                                data: [".((int)$reg['approved']).", ".((int)$reg['pending'])."],
                                backgroundColor: ['#22c55e', '#f87171']
                            }]
                        },
                        options: { 
                            legend: { position: 'bottom' },
                            plugins: {
                                datalabels: {
                                    color: '#fff',
                                    font: { weight: 'bold', size: 14 }
                                }
                            }
                        }
                    }");
                ?>
                <img src="<?php echo $chartUrlReg; ?>" alt="Registration Chart">
            </div>
            <div class="chart-box">
                <div class="chart-title">Attendance Analysis</div>
                <?php 
                    $chartUrlAtt = "https://quickchart.io/chart?c=" . urlencode("{
                        type: 'doughnut',
                        data: {
                            labels: ['Full Attendance', 'Partial/Absent'],
                            datasets: [{
                                data: [".((int)$att['present']).", ".((int)$att['absent'])."],
                                backgroundColor: ['#3b82f6', '#cbd5e1']
                            }]
                        },
                        options: { 
                            legend: { position: 'bottom' },
                            plugins: {
                                datalabels: {
                                    color: '#fff',
                                    font: { weight: 'bold', size: 14 }
                                }
                            }
                        }
                    }");
                ?>
                <img src="<?php echo $chartUrlAtt; ?>" alt="Attendance Chart">
            </div>
        </div>

        <div class="details">
            <h3>Event Information</h3>
            <table class="info-table">
                <tr>
                    <td class="label">Event Name</td>
                    <td><?php echo htmlspecialchars($event['event_name']); ?></td>
                </tr>
                <tr>
                    <td class="label">Event Number</td>
                    <td><?php echo htmlspecialchars($event['event_number']); ?></td>
                </tr>
                <tr>
                    <td class="label">Duration</td>
                    <td><?php echo date('d M Y', strtotime($event['start_date'])); ?> - <?php echo date('d M Y', strtotime($event['end_date'])); ?></td>
                </tr>
                <tr>
                    <td class="label">Department</td>
                    <td><?php echo htmlspecialchars($event['dept_name'] ?: 'Not Assigned'); ?></td>
                </tr>
                <tr>
                    <td class="label">Status</td>
                    <td><span style="font-weight: bold; color: #4f46e5;"><?php echo $event['status']; ?></span></td>
                </tr>
                <tr>
                    <td class="label">Registration Stats</td>
                    <td>
                        <strong>Total:</strong> <?php echo $reg['total']; ?> | 
                        <strong style="color: #22c55e;">Approved:</strong> <?php echo $reg['approved']; ?> | 
                        <strong style="color: #f87171;">Pending:</strong> <?php echo $reg['pending']; ?>
                    </td>
                </tr>
                <tr>
                    <td class="label">Attendance Stats</td>
                    <td>
                        <strong style="color: #3b82f6;">Full Attendance:</strong> <?php echo $att['present']; ?> | 
                        <strong style="color: #94a3b8;">Partial/Absent:</strong> <?php echo $att['absent']; ?>
                    </td>
                </tr>
            </table>
        </div>
    </div>
    
    <?php endforeach; ?>

    <div class="footer-note">
        <div>Generated by AICTE IDEA Lab Portal | Official Consolidated Statistical Record</div>
        <div style="margin-top: 5px;">Report Generated on: <?php echo date('d M Y, h:i A'); ?></div>
    </div>
</body>
</html>
