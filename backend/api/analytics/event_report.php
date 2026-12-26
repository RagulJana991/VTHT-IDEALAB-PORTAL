<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');
date_default_timezone_set('Asia/Kolkata');

header("Content-Type: text/html; charset=UTF-8");
require_once "../../config/db.php";

$event_id = $_GET['event_id'] ?? null;
if (!$event_id) die("Event ID is required");

try {
    // 1. Fetch Event Details
    // Note: department_id in eventsil is VARCHAR storing dept code/name, not INT FK
    $stmt = $pdo->prepare("SELECT e.*, 
                           CASE 
                               WHEN e.department_id = 'All' THEN 'All Departments'
                               ELSE COALESCE(d.name, e.department_id)
                           END as dept_name
                           FROM eventsil e 
                           LEFT JOIN departmentsil d ON (d.code = e.department_id OR d.name = e.department_id)
                           WHERE e.id = ?");
    $stmt->execute([$event_id]);
    $event = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$event) die("Event not found");

    // 2. Fetch Registration Stats
    $stmtReg = $pdo->prepare("SELECT 
        (SELECT COUNT(*) FROM registrationsil WHERE event_id = ?) as total,
        (SELECT COUNT(*) FROM registrationsil WHERE event_id = ? AND status = 'Approved') as approved");
    $stmtReg->execute([$event_id, $event_id]);
    $reg = $stmtReg->fetch(PDO::FETCH_ASSOC);
    $reg['pending'] = $reg['total'] - $reg['approved'];

    // 3. Fetch Attendance Stats (Full Attendance Count)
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
    
    // 4. Fetch Feedback Average
    $stmtFeed = $pdo->prepare("SELECT AVG(rating) FROM feedbackil WHERE event_id = ?");
    $stmtFeed->execute([$event_id]);
    $avgRating = round($stmtFeed->fetchColumn() ?: 0, 1);

} catch (PDOException $e) {
    die("Database Error: " . $e->getMessage());
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Event Statistical Report - <?php echo htmlspecialchars($event['event_name']); ?></title>
    <style>
        body { font-family: 'Inter', 'Segoe UI', sans-serif; background: #f8fafc; color: #1e293b; margin: 0; padding: 40px; }
        .report-page { background: #fff; max-width: 1000px; margin: 0 auto; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
        
        /* Updated Centered Header Styles */
        .header { 
            text-align: center; 
            border-bottom: 4px solid #800000; 
            padding-bottom: 30px; 
            margin-bottom: 40px; 
        }
        .header-logos {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 40px;
            margin-bottom: 25px;
        }
        .header-logo {
            height: 80px;
            width: auto;
            object-fit: contain;
        }
        .college-name { 
            font-size: 24px; 
            font-weight: 800; 
            color: #800000; 
            margin: 0 0 8px 0; 
            line-height: 1.3;
        }
        .college-subtitle {
            font-size: 14px;
            color: #334155;
            font-weight: 600;
            margin-bottom: 15px;
            font-style: italic;
        }
        .report-title-badge {
            font-size: 16px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 15px;
            text-transform: uppercase;
            letter-spacing: 1px;
            padding: 10px 25px;
            background: #f1f5f9;
            display: inline-block;
            border-radius: 6px;
        }
        .report-meta {
            display: flex;
            justify-content: center;
            gap: 40px;
            font-size: 12px;
            color: #64748b;
            margin-top: 10px;
        }
        
        .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }
        .kpi-card { background: #f1f5f9; padding: 20px; border-radius: 10px; text-align: center; }
        .kpi-val { font-size: 24px; font-weight: 800; color: #4f46e5; }
        .kpi-label { font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; margin-top: 4px; }
        
        .chart-row { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
        .chart-box { text-align: center; background: #fff; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; }
        .chart-title { font-size: 16px; font-weight: 700; margin-bottom: 20px; color: #334155; }
        
        .details { margin-top: 40px; }
        .details h3 { border-left: 4px solid #4f46e5; padding-left: 12px; margin-bottom: 20px; }
        .info-table { width: 100%; border-collapse: collapse; }
        .info-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; }
        .label { font-weight: 600; color: #64748b; width: 200px; }

        @media print {
            body { background: white; padding: 0; }
            .report-page { box-shadow: none; border: none; max-width: 100%; padding: 20px; }
            .no-print { display: none !important; }
            .header { border-bottom-width: 3px; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
    </style>
</head>
<body>
    <div class="no-print" style="position: fixed; top: 20px; right: 20px; z-index: 100;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #0f172a; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">Download PDF</button>
    </div>

    <div class="report-page">
        <div class="header">
            <div class="header-logos">
                <?php
                // Convert images to base64 for reliable PDF rendering
                $backendRoot = dirname(dirname(dirname(__FILE__)));
                
                function imageToBase64($path) {
                    if (file_exists($path)) {
                        $imageData = base64_encode(file_get_contents($path));
                        $extension = pathinfo($path, PATHINFO_EXTENSION);
                        $mimeType = ($extension === 'png') ? 'image/png' : 'image/jpeg';
                        return "data:$mimeType;base64,$imageData";
                    }
                    return '';
                }
                
                $vBase64 = imageToBase64($backendRoot . '/assets/logos/veltech.png');
                $aBase64 = imageToBase64($backendRoot . '/assets/logos/aicte.jpeg');
                $iBase64 = imageToBase64($backendRoot . '/assets/logos/idealab.jpeg');
                ?>
                <?php if ($vBase64): ?><img src="<?php echo $vBase64; ?>" class="header-logo" alt="Vel Tech"><?php endif; ?>
                <?php if ($aBase64): ?><img src="<?php echo $aBase64; ?>" class="header-logo" alt="AICTE"><?php endif; ?>
                <?php if ($iBase64): ?><img src="<?php echo $iBase64; ?>" class="header-logo" alt="IDEA Lab"><?php endif; ?>
            </div>
            
            <h1 class="college-name">Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College</h1>
            <div class="college-subtitle">(An Autonomous Institution)</div>
            <div class="report-title-badge">Event Statistical Analytics Report</div>
            
            <div class="report-meta">
                <div><strong>Report Date:</strong> <?php echo date('d M, Y'); ?></div>
                <div><strong>Ref:</strong> ANL-<?php echo time(); ?></div>
            </div>
        </div>

        <div class="grid">
            <div class="kpi-card">
                <div class="kpi-val"><?php echo $reg['total']; ?></div>
                <div class="kpi-label">Total Apps</div>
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
                        options: { legend: { position: 'bottom' } }
                    }");
                ?>
                <img src="<?php echo $chartUrlReg; ?>" style="width: 100%; height: auto;">
            </div>
            <div class="chart-box">
                <div class="chart-title">Attendance Analysis</div>
                <?php 
                    $chartUrlAtt = "https://quickchart.io/chart?c=" . urlencode("{
                        type: 'doughnut',
                        data: {
                            labels: ['Present', 'Absent'],
                            datasets: [{
                                data: [".((int)$att['present']).", ".((int)$att['absent'])."],
                                backgroundColor: ['#3b82f6', '#cbd5e1']
                            }]
                        },
                        options: { legend: { position: 'bottom' } }
                    }");
                ?>
                <img src="<?php echo $chartUrlAtt; ?>" style="width: 100%; height: auto;">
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
                    <td><?php echo htmlspecialchars($event['dept_name']); ?></td>
                </tr>
                <tr>
                    <td class="label">Status</td>
                    <td><span style="font-weight: bold; color: #4f46e5;"><?php echo $event['status']; ?></span></td>
                </tr>
            </table>
        </div>

        <div style="margin-top: 60px; border-top: 1px solid #f1f5f9; padding-top: 20px; display: flex; justify-content: space-between; font-size: 12px; color: #94a3b8;">
            <div>Generated by AICTE Portal</div>
            <div>Official Statistical Record</div>
        </div>
    </div>
</body>
</html>
