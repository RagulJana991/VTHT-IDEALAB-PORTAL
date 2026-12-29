<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Content-Type: text/html; charset=UTF-8");
$event_id = $_GET['event_id'] ?? null;

if (!$event_id) {
    die("Event ID is required");
}

if ($event_id === 'sample') {
    $event = [
        'id' => 0,
        'event_name' => 'Sample Event',
        'event_number' => 'SMP-001',
        'start_date' => date('Y-m-d'),
        'end_date' => date('Y-m-d'),
        'description' => 'Sample',
        'approved_regs' => 0,
        'present_count' => 0,
        'feedback_count' => 0
    ];
} else {
    require_once "../../config/db.php";
    try {
        $stmt = $pdo->prepare("SELECT * FROM eventsil WHERE id = ?");
        $stmt->execute([$event_id]);
        $event = $stmt->fetch();
        if (!$event) die("Event not found");

        // NEW: Fetch Participant List for Pages 4 and 5
        $sqlParts = "SELECT s.id as student_id, s.name, s.vh_number as roll, s.email, s.mobile_number, 
                            s.semester as sem, d.code as dept
                     FROM registrationsil r
                     JOIN studentsil s ON r.student_id = s.id
                     LEFT JOIN departmentsil d ON s.department_id = d.id
                     WHERE r.event_id = ? AND r.status = 'Approved'
                     ORDER BY s.name ASC";
        $stmtParts = $pdo->prepare($sqlParts);
        $stmtParts->execute([$event_id]);
        $participants = $stmtParts->fetchAll();

        // NEW: Fetch Attendance Sessions
        $stmtSessions = $pdo->prepare("SELECT DISTINCT session_date, session_type FROM attendanceil WHERE event_id = ? ORDER BY session_date ASC, session_type ASC");
        $stmtSessions->execute([$event_id]);
        $sessions = $stmtSessions->fetchAll();

        // NEW: Fetch Attendance Map
        $stmtAtt = $pdo->prepare("SELECT student_id, session_date, session_type, status FROM attendanceil WHERE event_id = ?");
        $stmtAtt->execute([$event_id]);
        $attRecords = $stmtAtt->fetchAll();
        $attMap = [];
        foreach ($attRecords as $r) {
            $key = $r['session_date'] . "_" . $r['session_type'];
            $attMap[$r['student_id']][$key] = $r['status'];
        }

        // NEW: Chart Data Queries (Enforcing Full Attendance Logic)
        $total_reg = $pdo->prepare("SELECT COUNT(*) FROM registrationsil WHERE event_id = ?");
        $total_reg->execute([$event_id]);
        $event['total_regs'] = $total_reg->fetchColumn();

        $app_reg = $pdo->prepare("SELECT COUNT(*) FROM registrationsil WHERE event_id = ? AND status = 'Approved'");
        $app_reg->execute([$event_id]);
        $event['approved_regs'] = $app_reg->fetchColumn(); 
        $event['pending_regs'] = $event['total_regs'] - $event['approved_regs'];

        $stmtFull = $pdo->prepare("
            SELECT COUNT(*) FROM registrationsil r
            WHERE r.event_id = ? AND r.status = 'Approved'
            AND (SELECT COUNT(*) FROM attendanceil WHERE event_id = r.event_id AND student_id = r.student_id AND status = 'Present') = 
                (SELECT COUNT(DISTINCT session_date, session_type) FROM attendanceil WHERE event_id = r.event_id)
            AND EXISTS (SELECT 1 FROM attendanceil WHERE event_id = r.event_id)
        ");
        $stmtFull->execute([$event_id]);
        $event['present_count'] = (int)$stmtFull->fetchColumn();
        $event['absent_count'] = $event['approved_regs'] - $event['present_count'];

        // NEW: Fetch Feedback Data for Pages 21-25
        $stmtFeed = $pdo->prepare("SELECT rating, comments FROM feedbackil WHERE event_id = ?");
        $stmtFeed->execute([$event_id]);
        $feedbacks = $stmtFeed->fetchAll();
        $event['feedback_count'] = count($feedbacks);

        // Initialize aggregation arrays for Q1-Q10 (indices 1-10)
        // Each sub-array will store counts for ratings 1-5
        $qData = [];
        $qAverages = [];
        for($j=1; $j<=10; $j++) {
            $qData[$j] = [1=>0, 2=>0, 3=>0, 4=>0, 5=>0];
            $qAverages[$j] = 0;
        }
        $q9Options = ['Yes'=>0, 'Maybe'=>0, 'No'=>0];

        foreach($feedbacks as $f) {
            $c = $f['comments'];
            $ratingCol = (int)$f['rating'];

            // Parse Q1-Q10
            for($j=1; $j<=10; $j++) {
                if ($j === 9) continue;
                
                $found = false;
                // Primary Regex: Matches "Q1...: 5/5"
                if (preg_match('/\bQ'.$j.'\b.*?(\d)(\/5)?(\s|$)/i', $c, $matches)) {
                    $val = (int)$matches[1];
                    $found = true;
                } 
                // Legacy Fallbacks
                else {
                    if ($j === 1 && preg_match('/Content Quality: (\d)/i', $c, $m)) { $val = (int)$m[1]; $found = true; }
                    if ($j === 2) { $val = $ratingCol; $found = true; } 
                    if ($j === 3 && preg_match('/Content Quality: (\d)/i', $c, $m)) { $val = (int)$m[1]; $found = true; }
                    if ($j === 4 && preg_match('/Speaker Effectiveness: (\d)/i', $c, $m)) { $val = (int)$m[1]; $found = true; }
                    if ($j === 5 && preg_match('/Hands-on: (\d)/i', $c, $m)) { $val = (int)$m[1]; $found = true; }
                    if ($j === 6 && preg_match('/Organization: (\d)/i', $c, $m)) { $val = (int)$m[1]; $found = true; }
                    if ($j === 10) { $val = $ratingCol; $found = true; }

                    // Global Fallback: If still not found, use the overall rating column (ratingCol)
                    // This ensures old data with fewer questions still populates the charts
                    if (!$found) {
                        $val = $ratingCol;
                        $found = true;
                    }
                }

                if ($found && $val >= 1 && $val <= 5) {
                    $qData[$j][$val]++;
                }
            }
            // Parse Q9 (Recommend)
            if (preg_match('/Q9.*?Would Recommend: (Yes|Maybe|No)/i', $c, $m9)) {
                $q9Options[ucfirst(strtolower($m9[1]))]++;
            } elseif (preg_match('/Would Recommend: (Yes|Maybe|No)/i', $c, $m9)) {
                $q9Options[ucfirst(strtolower($m9[1]))]++;
            }
        }

        // Calculate averages
        for($j=1; $j<=10; $j++) {
            if ($j === 9) continue;
            $totalVotes = array_sum($qData[$j]);
            if ($totalVotes > 0) {
                $sum = 0;
                foreach($qData[$j] as $score => $count) $sum += ($score * $count);
                $qAverages[$j] = round($sum / $totalVotes, 2);
            } else {
                $qAverages[$j] = "N/A"; 
            }
        }

        // Sample certificates now manual/placeholders (removed automatic fetch)
        $sampleCerts = []; 

        // NEW: Fetch Expenses for Page 28
        $stmtExp = $pdo->prepare("SELECT * FROM event_expensesil WHERE event_id = ? ORDER BY created_at DESC");
        $stmtExp->execute([$event_id]);
        $expenses = $stmtExp->fetchAll();

        // NEW: Fetch Evidence Documents (Restoring this block)
        $stmtEv = $pdo->prepare("SELECT * FROM event_evidenceil WHERE event_id = ?");
        $stmtEv->execute([$event_id]);
        $evList = $stmtEv->fetchAll();
        $evidenceMap = [];
        $photoList = [];
        $billsList = [];
        $certEvidenceList = [];
        foreach ($evList as $ev) {
            $evidenceMap[$ev['category']] = $ev;
            if ($ev['category'] === 'Event Photos') {
                $photoList[] = $ev;
            }
            if ($ev['category'] === 'Bills Copy') {
                $billsList[] = $ev;
            }
            if ($ev['category'] === 'Sample Certificates') {
                $certEvidenceList[] = $ev;
            }
        }

        $questions = [
            1 => "Clarity of workshop objectives and expected learning outcomes.",
            2 => "How would you rate the overall quality of the program?",
            3 => "The topics covered in " . htmlspecialchars($event['event_name'] ?? 'the event') . " are relevant and useful.",
            4 => "Rate the clarity and effectiveness of the resource person(s).",
            5 => "How helpful were the hands-on practice sessions?",
            6 => "How do you rate the organization and flow of the training sessions?",
            7 => "I am confident in applying these concepts for engineering computations after the program.",
            8 => "I am confident in using these tools for simulation and modeling applications.",
            9 => "Would you recommend this program to others?",
            10 => "Overall usefulness of the program in enhancing your technical and design skills."
        ];

        // --- UPDATED CHUNKING LOGIC FOR REALIGNED DISTRIBUTION ---
        // Agenda: split into 3 chunks (Concentrating content into 3 pages)
        $agendaText = $event['detailed_report'] ?? "";
        $agendaLines = explode("\n", $agendaText);
        $agendaChunks = array_chunk($agendaLines, 60); // Increased lines per page for agenda

        // Guest Profile: split into 6 chunks
        $guestText = $event['guest_profile_text'] ?? "";
        $guestLines = explode("\n", $guestText);
        // Page 9 (new start) has a photo (100px), approx 32 lines fit
        $guestChunks = [];
        $firstPageLines = array_splice($guestLines, 0, 32);
        if (!empty($firstPageLines)) $guestChunks[] = $firstPageLines;
        
        // Remaining pages (10-14) get 38 lines each
        if (!empty($guestLines)) {
            $otherGuestChunks = array_chunk($guestLines, 38);
            $guestChunks = array_merge($guestChunks, $otherGuestChunks);
        }
        // ---------------------------------------------------

    } catch (PDOException $e) {
        die("System Error: " . $e->getMessage());
    }
}

// Helper to render content based on format
function renderFormattedContent($lines, $format) {
    if (empty($lines)) return "";
    
    switch ($format) {
        case 'bullets':
            $html = '<div class="editable" contenteditable="true" style="outline:none;"><ul style="padding-left: 20px; list-style-type: disc; margin: 0;">';
            foreach ($lines as $line) {
                if (trim($line) === "") continue;
                $html .= '<li style="margin-bottom: 8px;">' . htmlspecialchars($line) . '</li>';
            }
            $html .= '</ul></div>';
            return $html;
            
        case 'table':
            $html = '<table style="width: 100%; border-collapse: collapse; border: 1.5px solid #000;">';
            foreach ($lines as $index => $line) {
                if (trim($line) === "") continue;
                $bg = ($index % 2 === 0) ? '#f9fafb' : '#fff';
                $cells = preg_split('/\s{2,}|:|\t/', $line);
                $html .= '<tr style="background: '.$bg.';">';
                foreach ($cells as $cell) {
                    $html .= '<td contenteditable="true" style="border: 1px solid #000; padding: 8px; font-size: 13px; outline:none;" onfocus="this.style.background=\'#fffbea\'" onblur="this.style.background=\'transparent\'">' . htmlspecialchars(trim($cell)) . '</td>';
                }
                $html .= '</tr>';
            }
            $html .= '</table>';
            return $html;
            
        case 'paragraph':
        default:
            return '<div class="editable" contenteditable="true" style="line-height: 1.6; outline:none; text-align: justify;">' . implode("<br>", array_map('htmlspecialchars', $lines)) . '</div>';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Report - 30 Pages</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1f2937; line-height: 1.5; background-color: #f3f4f6; margin: 0; padding: 0; }
        
        .container { 
            max-width: 800px; 
            margin: 0 auto; 
            background-color: transparent; 
            position: relative;
        }

        .page-entry { 
            padding: 40px;
            border: 4px solid #000;
            margin: 1cm 1cm 20px 1cm;
            position: relative;
            background: #fff;
            page-break-after: always;
            height: 1040px; 
            width: calc(100% - 2cm);
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .page-entry::after {
            content: "";
            position: absolute;
            top: 15px; left: 15px; right: 15px; bottom: 15px;
            border: 1.5px solid #000;
            pointer-events: none;
        }

        @media print {
            @page {
                size: A4;
                margin: 0;
            }
            .no-print { display: none !important; }
            body { background-color: #fff; }
            .container { max-width: 100%; width: 100%; margin: 0; }
            .page-entry { 
                border: 4px solid #000 !important; 
                margin: 1cm !important;
                width: calc(100% - 2cm) !important;
                height: calc(100vh - 2cm) !important;
                overflow: hidden !important;
            }
        }

        /* NEW: Editable Styles */
        .editable {
            transition: all 0.2s ease;
            cursor: text;
        }
        .editable:hover {
            outline: 1px dashed #3b82f6;
            background-color: rgba(59, 130, 246, 0.05);
        }
        .editable:focus {
            outline: 2px solid #2563eb;
            background-color: #fff;
            box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
        }
        @media print {
            .editable {
                outline: none !important;
                background-color: transparent !important;
                box-shadow: none !important;
            }
            [contenteditable="true"] {
                contenteditable: false; /* Browser hint */
            }
        }
        
        /* Global Feedback Styles */
        .feedback-title { color: #0000FF; font-size: 22px; font-weight: 900; text-transform: uppercase; margin-bottom: 25px; text-align: center; }
        .question-block { margin-bottom: 40px; padding: 0 10px; }
        .question-text { font-size: 14px; color: #374151; font-weight: 600; margin-bottom: 10px; display: flex; justify-content: space-between; }
        .response-count { font-size: 12px; color: #6b7280; font-style: italic; margin-bottom: 5px; }
        
        .avg-rating-card { 
            background: #fafafa; border: 1px solid #f3f4f6; border-radius: 8px; 
            padding: 15px; text-align: center; margin-bottom: 15px;
        }
        .avg-val { font-size: 14px; font-weight: 700; color: #1f2937; margin-bottom: 8px; }
        .stars { display: flex; justify-content: center; gap: 20px; color: #facc15; font-size: 24px; }
        .star-grey { color: #e5e7eb; }

        .chart-img { width: 100%; height: auto; display: block; margin: 0 auto; }

        /* Certificate Preview Style */
        .cert-preview {
            width: 100%;
            height: 240px;
            background: #fff;
            border: 1px solid #d1d5db;
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 15px;
            box-sizing: border-box;
            background-image: url('../../../backend/assets/logos/WORKSHOP.png');
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
        }

        .cert-name {
            margin-top: 88px;
            font-size: 15px;
            font-weight: 800;
            color: #1A0BF0;
            font-family: Arial, sans-serif;
            text-transform: uppercase;
        }

        .cert-event {
            font-size: 11px;
            font-weight: 700;
            color: #121BD5;
            margin-top: 5px;
            text-align: center;
            max-width: 85%;
            font-family: Arial, sans-serif;
        }

        .cert-meta {
            position: absolute;
            bottom: 35px;
            right: 48px;
            font-size: 8px;
            font-weight: bold;
            color: #28a745;
        }

        /* Expense Table Style */
        .expense-table {
            width: 100%;
            border-collapse: collapse;
            font-family: serif;
            margin-top: 20px;
        }
        .expense-table th {
            background: #1e3a8a;
            color: #fff;
            padding: 12px 10px;
            text-align: left;
            font-size: 14px;
            border: 1px solid #000;
        }
        .expense-table td {
            padding: 10px;
            font-size: 13px;
            border: 1px solid #000;
            color: #000;
        }
        .expense-total {
            background: #f1f5f9;
            font-weight: 800;
            font-size: 15px;
        }

        /* NEW: Deletion Styles */
        .delete-page-btn {
            position: absolute;
            top: -15px;
            left: -15px;
            background: #ef4444;
            color: white;
            border: none;
            width: 35px;
            height: 35px;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 18px;
            z-index: 10000;
            transition: all 0.2s ease;
            opacity: 0;
            pointer-events: none;
        }
        .page-entry:hover .delete-page-btn {
            opacity: 1;
            pointer-events: auto;
        }
        .delete-page-btn:hover {
            transform: scale(1.15);
            background: #dc2626;
        }
        .delete-page-btn::after {
            content: "Delete Page";
            position: absolute;
            left: 45px;
            background: #111827;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 12px;
            white-space: nowrap;
            opacity: 0;
            transition: opacity 0.2s ease;
        }
        .delete-page-btn:hover::after {
            opacity: 1;
        }

        @media print {
            .delete-page-btn, .move-btn, .no-print, #edit-status { 
                display: none !important; 
                opacity: 0 !important;
                visibility: hidden !important;
            }
        }

        .move-btn {
            position: absolute;
            top: -15px;
            background: #1e40af;
            color: white;
            border: none;
            width: 35px;
            height: 35px;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 18px;
            z-index: 10000;
            transition: all 0.2s ease;
            opacity: 0;
            pointer-events: none;
        }
        .page-entry:hover .move-btn {
            opacity: 1;
            pointer-events: auto;
        }
        .btn-up { right: 75px; }
        .btn-down { right: 30px; }
        .move-btn:hover { transform: scale(1.15); background: #1d4ed8; }

        @media print {
            .toolbar {
                display: none !important;
            }
            .editable {
                overflow: visible !important;
                max-height: none !important;
                border: none !important;
            }
        }
    </style>
</head>
<body>
    <div class="no-print no-print-wrapper" style="position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; gap: 10px;">
        <div id="edit-status" style="background: #1e40af; color: white; padding: 12px 20px; border-radius: 8px; font-weight: 600; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
            <span style="font-size: 18px;">✍️</span> Edit Mode Active
        </div>
        <button onclick="handlePrint()" style="padding: 12px 35px; cursor: pointer; background: #111827; color: white; border: none; border-radius: 8px; font-weight: 700; font-size: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transition: all 0.2s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
            Print / Save PDF (19 Pages)
        </button>
    </div>

    <script>
        function deletePage(btn) {
            if (confirm("Are you sure you want to remove this page from the report?")) {
                const page = btn.closest('.page-entry');
                page.style.transition = 'all 0.5s ease';
                page.style.opacity = '0';
                page.style.transform = 'translateX(-100px)';
                setTimeout(() => {
                    page.remove();
                    updatePageCount();
                }, 500);
            }
        }

        function movePageUp(btn) {
            const page = btn.closest('.page-entry');
            const prev = page.previousElementSibling;
            if (prev) {
                page.parentNode.insertBefore(page, prev);
            }
        }

        function movePageDown(btn) {
            const page = btn.closest('.page-entry');
            const next = page.nextElementSibling;
            if (next && next.classList.contains('page-entry')) {
                page.parentNode.insertBefore(next, page);
            }
        }

        function updatePageCount() {
            const currentCount = document.querySelectorAll('.page-entry').length;
            const btn = document.querySelector('button[onclick="handlePrint()"]');
            btn.innerHTML = `Print / Save PDF (${currentCount} Pages)`;
        }

        function handlePrint() {
            const controls = document.querySelector('.no-print-wrapper');
            const editables = document.querySelectorAll('.editable');
            const status = document.getElementById('edit-status');
            
            // 1. Prepare UI for print
            if (controls) controls.style.display = 'none';
            editables.forEach(el => el.setAttribute('contenteditable', 'false'));
            
            // 2. Trigger Print
            window.print();
            
            // 3. Restore UI
            setTimeout(() => {
                if (controls) controls.style.display = 'flex';
                editables.forEach(el => el.setAttribute('contenteditable', 'true'));
            }, 500);
        }

        // Also handle system print triggers (Ctrl+P)
        window.onbeforeprint = () => {
             const controls = document.querySelector('.no-print-wrapper');
             if (controls) controls.style.display = 'none';
             document.querySelectorAll('.editable').forEach(el => el.setAttribute('contenteditable', 'false'));
        };
        window.onafterprint = () => {
             const controls = document.querySelector('.no-print-wrapper');
             if (controls) controls.style.display = 'flex';
             document.querySelectorAll('.editable').forEach(el => el.setAttribute('contenteditable', 'true'));
        };

        // Optional: Handle paste to preserve formatting (you can add custom logic)
        function handlePaste(e) {
            // Allow default paste behavior (keeps formatting)
            // If you want to strip unwanted styles, you can implement custom handling
        }
    </script>

    <div class="container" id="report-container">
        <?php for ($i = 1; $i <= 28; $i++): 
            if ($i >= 6 && $i <= 14) continue;
        ?>
        <div class="page-entry" data-page="<?php echo $i; ?>">
            <!-- Controls -->
            <button class="delete-page-btn no-print" onclick="deletePage(this)" title="Delete this page">✕</button>
            <button class="move-btn btn-up no-print" onclick="movePageUp(this)" title="Move Page Up">↑</button>
            <button class="move-btn btn-down no-print" onclick="movePageDown(this)" title="Move Page Down">↓</button>
            
            <?php if ($i === 1): ?>
            <!-- Official Logos Row -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
                <img src="../../../frontend/src/assets/logos/veltech.png" alt="Logo" style="height: 100px; width: auto; object-fit: contain;">
                
                <div style="text-align: center; flex: 1; padding: 0 20px;">
                    <div style="font-size: 26px; font-weight: 900; color: #000; text-transform: uppercase; font-family: 'Times New Roman', serif;">
                        VEL TECH HIGH TECH
                    </div>
                    <div style="font-size: 17px; font-weight: 800; color: #000; text-transform: uppercase; margin-top: 2px; font-family: 'Times New Roman', serif;">
                        Dr. Rangarajan Dr. Sakunthala Engineering College
                    </div>
                    <div style="font-size: 13px; font-weight: 900; color: #1e40af; margin-top: 2px;">
                        An Autonomous Institution
                    </div>
                    <div style="font-size: 10px; font-weight: 600; color: #4b5563; margin-top: 2px; text-transform: uppercase;">
                        Approved by AICTE, New Delhi | Affiliated to Anna University, Chennai
                    </div>
                </div>

                <img src="../../../frontend/src/assets/logos/aicte.jpeg" alt="AICTE" style="height: 100px; width: auto; object-fit: contain;">
            </div>
            <?php endif; ?>



            <?php if ($i === 1): ?>
            <!-- Event Specific Title (Added below header) -->
            <div style="position: absolute; top: 210px; left: 0; right: 0; text-align: center; font-family: serif; padding: 0 60px;">
                <div class="editable" contenteditable="true" style="font-size: 18px; font-weight: 900; text-transform: uppercase; color: #000; text-decoration: underline; margin-bottom: 10px; letter-spacing: 1px;">
                    REPORT ON <?php echo htmlspecialchars($event['event_number'] ?: 'EVENT'); ?>
                </div>
                
                <div class="editable" contenteditable="true" style="font-size: 24px; font-weight: 900; color: #000; text-transform: uppercase; margin-bottom: 5px;">
                    <?php echo htmlspecialchars(mb_strimwidth($event['event_name'], 0, 50, "...")); ?>
                </div>

                <div class="editable" contenteditable="true" style="font-size: 18px; font-weight: 700; color: #000; margin-bottom: 15px;">
                    (<?php echo date('d.m.Y', strtotime($event['start_date'])); ?> - <?php echo date('d.m.Y', strtotime($event['end_date'])); ?>)
                </div>

                <!-- Centered IDEA Lab Logo -->
                <div style="margin-top: 15px; margin-bottom: 15px;">
                    <img src="../../../frontend/src/assets/logos/idealab-transparent.png?v=<?php echo time(); ?>" alt="IDEA Lab Logo" style="height: 140px; width: auto; object-fit: contain;">
                </div>

                <!-- Official Address & Label -->
                <div style="text-align: center; color: #000; font-family: 'Times New Roman', serif;">
                    <div style="font-size: 24px; font-weight: 900; letter-spacing: 0.5px; margin-bottom: 8px; text-transform: uppercase;">
                        VEL TECH HIGH TECH - AICTE-IDEA LAB
                    </div>
                    <div style="font-size: 22px; font-weight: 900; text-transform: uppercase; margin-bottom: 2px;">
                        VEL TECH HIGH TECH
                    </div>
                    <div style="font-size: 19px; font-weight: 900; text-transform: uppercase; margin-bottom: 8px;">
                        DR. RANGARAJAN DR. SAKUNTHALA ENGINEERING COLLEGE
                    </div>
                    <div style="font-size: 14px; font-weight: 600; color: #000; line-height: 1.4;">
                        #60, Avadi - Vel Tech Road, Vel Nagar,<br>
                        Avadi, Chennai - 600 062.
                    </div>
                </div>

                <!-- Black Bordered White Box with Team Content -->
                <div style="margin-top: 70px; display: flex; justify-content: center;">
                    <div style="width: calc(100% + 40px); margin-left: -20px; margin-right: -20px; min-height: 180px; border: 2.5px solid #000; background: #fff; border-radius: 4px; padding: 20px 10px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 30px; font-family: serif;">
                        
                        <!-- Top Row: Mentors & Coordinators -->
                        <div style="display: flex; justify-content: space-around; gap: 5px;">
                            <div style="text-align: center; flex: 1;">
                                <div class="editable" contenteditable="true" style="font-size: 14px; font-weight: 900; color: #000; white-space: nowrap;">Prof. Dr. E. KAMALANABAN</div>
                                <div class="editable" contenteditable="true" style="font-size: 9px; font-weight: 800; text-transform: uppercase; margin-top: 6px;">AICTE IDEA LAB – CHIEF MENTOR</div>
                            </div>
                            <div style="text-align: center; flex: 1;">
                                <div class="editable" contenteditable="true" style="font-size: 14px; font-weight: 900; color: #000; white-space: nowrap;">Prof. Dr. V.R. RAVI</div>
                                <div class="editable" contenteditable="true" style="font-size: 9px; font-weight: 800; text-transform: uppercase; margin-top: 6px;">AICTE IDEA LAB – COORDINATOR</div>
                            </div>
                            <div style="text-align: center; flex: 1;">
                                <div class="editable" contenteditable="true" style="font-size: 14px; font-weight: 900; color: #000; white-space: nowrap;">Prof. Dr. R. SURESH</div>
                                <div class="editable" contenteditable="true" style="font-size: 9px; font-weight: 800; text-transform: uppercase; margin-top: 6px;">AICTE IDEA LAB – CO-COORDINATOR</div>
                            </div>
                        </div>

                        <!-- Bottom Row: Tech Gurus -->
                        <div style="display: flex; justify-content: space-around; gap: 2px;">
                            <div style="text-align: center; flex: 1;">
                                <div style="font-size: 11px; font-weight: 800; color: #000; white-space: nowrap;">Dr. S .SIVASARAVANA BABU</div>
                                <div style="font-size: 11px; font-weight: 800; margin-top: 4px;">Tech Guru</div>
                            </div>
                            <div style="text-align: center; flex: 1;padding-left: 15px">
                                <div style="font-size: 11px; font-weight: 800; color: #000; white-space: nowrap;">Dr. S. RAJAMANICKAM</div>
                                <div style="font-size: 11px; font-weight: 800; margin-top: 4px;">Tech Guru</div>
                            </div>
                            <div style="text-align: center; flex: 1; padding-left: 15px;">
                                <div style="font-size: 11px; font-weight: 800; color: #000; white-space: nowrap;">Dr. G. MAHALAKSHMI</div>
                                <div style="font-size: 11px; font-weight: 800; margin-top: 4px;">Tech Guru</div>
                            </div>
                            <div style="text-align: center; flex: 1;">
                                <div style="font-size: 11px; font-weight: 800; color: #000; white-space: nowrap;">Mr. M. PARTHIBAN</div>
                                <div style="font-size: 11px; font-weight: 800; margin-top: 4px;">Tech Guru</div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
            <?php elseif ($i === 2): ?>
            <!-- Page 2: Event Approval Section -->
            <div style="text-align: center; margin-top: 0px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0;">
                    EVENT APPROVAL
                </h1>
            </div>
            
            <div style="margin-top: 30px; padding: 0 5px; font-family: serif; color: #1f2937; flex: 1; display: flex; flex-direction: column;">
                <?php 
                $doc = $evidenceMap['Management Approval'] ?? null;
                if ($doc):
                    $filePath = "../../uploads/evidence/" . $doc['file_path'];
                    $ext = strtolower(pathinfo($doc['file_name'], PATHINFO_EXTENSION));
                    if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])):
                ?>
                    <div style="flex: 1; display: flex; justify-content: center; align-items: center; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #f9fafb;">
                        <img src="<?php echo $filePath; ?>" style="max-width: 100%; max-height: 850px; object-fit: contain;">
                    </div>
                <?php elseif ($ext === 'pdf'): ?>
                    <div style="flex: 1; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                        <iframe src="<?php echo $filePath; ?>" style="width: 100%; height: 850px; border: none;"></iframe>
                    </div>
                <?php else: ?>
                    <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; border: 1px dashed #d1d5db; border-radius: 8px; background: #fafafa;">
                        <span style="font-size: 48px; margin-bottom: 20px;">📄</span>
                        <p style="font-weight: 700;"><?php echo htmlspecialchars($doc['file_name']); ?></p>
                        <p style="color: #6b7280;">Preview not available for this file type.</p>
                        <a href="<?php echo $filePath; ?>" target="_blank" style="margin-top: 15px; padding: 10px 20px; background: #1e40af; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 600;">Open Document</a>
                    </div>
                <?php endif; else: ?>
                    <p style="font-size: 16px; font-style: italic; color: #6b7280; text-align: center;">This section is reserved for official event approval documentation and authorization records.</p>
                    <div style="margin-top: 40px; border: 1px dashed #d1d5db; height: 750px; display: flex; align-items: center; justify-content: center; background: #fafafa; border-radius: 8px;">
                        <span style="color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; font-size: 14px;">Place Event Approval Document Here</span>
                    </div>
                <?php endif; ?>
            </div>
            <?php elseif ($i === 3): ?>
            <!-- Page 3: Event Brochure Section -->
            <div style="text-align: center; margin-top: 0px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0;">
                    EVENT BROCHURE
                </h1>
            </div>
            
            <div style="margin-top: 30px; padding: 0 5px; font-family: serif; color: #1f2937; flex: 1; display: flex; flex-direction: column;">
                <?php 
                $doc = $evidenceMap['Event Brochure'] ?? null;
                if ($doc):
                    $filePath = "../../uploads/evidence/" . $doc['file_path'];
                    $ext = strtolower(pathinfo($doc['file_name'], PATHINFO_EXTENSION));
                    if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])):
                ?>
                    <div style="flex: 1; display: flex; justify-content: center; align-items: center; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #f9fafb;">
                        <img src="<?php echo $filePath; ?>" style="max-width: 100%; max-height: 850px; object-fit: contain;">
                    </div>
                <?php elseif ($ext === 'pdf'): ?>
                    <div style="flex: 1; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                        <iframe src="<?php echo $filePath; ?>" style="width: 100%; height: 850px; border: none;"></iframe>
                    </div>
                <?php else: ?>
                    <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; border: 1px dashed #d1d5db; border-radius: 8px; background: #fafafa;">
                        <span style="font-size: 48px; margin-bottom: 20px;">📄</span>
                        <p style="font-weight: 700;"><?php echo htmlspecialchars($doc['file_name']); ?></p>
                        <p style="color: #6b7280;">Preview not available for this file type.</p>
                        <a href="<?php echo $filePath; ?>" target="_blank" style="margin-top: 15px; padding: 10px 20px; background: #1e40af; color: #fff; text-decoration: none; border-radius: 6px; font-weight: 600;">Open Document</a>
                    </div>
                <?php endif; else: ?>
                    <p style="font-size: 16px; font-style: italic; color: #6b7280; text-align: center;">This section is reserved for the official event brochure, marketing materials, and program schedules.</p>
                    <div style="margin-top: 40px; border: 1px dashed #d1d5db; height: 750px; display: flex; align-items: center; justify-content: center; background: #fafafa; border-radius: 8px;">
                        <span style="color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; font-size: 14px;">Place Event Brochure Here</span>
                    </div>
                <?php endif; ?>
            </div>
            <?php elseif ($i === 4 || $i === 5): ?>
            <!-- Official Logos Row (Header for internal pages) -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <img src="../../../frontend/src/assets/logos/veltech.png" alt="Logo" style="height: 80px; width: auto; object-fit: contain;">
                
                <div style="text-align: center; flex: 1; padding: 0 10px;">
                    <div style="font-size: 20px; font-weight: 900; color: #000; text-transform: uppercase; font-family: 'Times New Roman', serif;">
                        VEL TECH HIGH TECH
                    </div>
                    <div style="font-size: 14px; font-weight: 800; color: #000; text-transform: uppercase; margin-top: 1px; font-family: 'Times New Roman', serif;">
                        Dr. Rangarajan Dr. Sakunthala Engineering College
                    </div>
                </div>

                <img src="../../../frontend/src/assets/logos/aicte.jpeg" alt="AICTE" style="height: 80px; width: auto; object-fit: contain;">
            </div>

            <!-- Identical Event Name subheader -->
            <div style="text-align: center; margin-bottom: 10px;">
                <div class="editable" contenteditable="true" style="font-size: 14px; font-weight: 800; color: #000; text-transform: uppercase;">
                    <?php echo htmlspecialchars($event['event_name']); ?>
                </div>
            </div>

            <!-- Page Title Information -->
            <div style="text-align: center; margin-top: 0px;">
                <h1 style="color: #0000FF; font-size: 20px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 2px solid #0000FF; display: inline-block; padding-bottom: 3px;">
                    LIST OF PARTICIPANTS
                </h1>
            </div>

            <div style="margin-top: 15px; padding: 0 5px;">
                <table style="width: 100%; border-collapse: collapse; font-family: 'Segoe UI', sans-serif; border: 1px solid #000;">
                    <thead>
                        <tr style="background: #e2e8f0; border-bottom: 1px solid #000;">
                            <th style="padding: 8px 5px; text-align: center; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">S.No</th>
                            <th style="padding: 8px 5px; text-align: left; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">Student Name</th>
                            <th style="padding: 8px 5px; text-align: center; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">VH Number</th>
                            <th style="padding: 8px 5px; text-align: center; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">Dept.</th>
                            <th style="padding: 8px 5px; text-align: center; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">Sem</th>
                            <th style="padding: 8px 5px; text-align: center; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">Email ID</th>
                            <th style="padding: 8px 5px; text-align: center; font-size: 12px; color: #000; font-weight: 900; border: 1px solid #000;">Mobile</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php 
                        // Pagination for table - reduced rows per page to 20 for larger font
                        $perPage = 20;
                        $startIdx = ($i === 4) ? 0 : $perPage;
                        if (!is_array($participants)) $participants = [];
                        $subset = array_slice($participants, $startIdx, $perPage);
                        
                        foreach($subset as $idx => $p): 
                            $globalIdx = $startIdx + $idx + 1;
                        ?>
                            <tr style="border-bottom: 1px solid #000;">
                                <td style="padding: 6px 5px; font-size: 12px; font-weight: 600; text-align: center; border: 1px solid #000;"><?php echo $globalIdx; ?>.</td>
                                <td style="padding: 6px 5px; font-size: 12px; font-weight: 700; text-transform: uppercase; border: 1px solid #000;"><?php echo htmlspecialchars($p['name']); ?></td>
                                <td style="padding: 6px 5px; font-size: 12px; font-weight: 600; text-align: center; border: 1px solid #000;"><?php echo htmlspecialchars($p['roll']); ?></td>
                                <td style="padding: 6px 5px; font-size: 12px; font-weight: 600; text-align: center; border: 1px solid #000;"><?php echo htmlspecialchars($p['dept']); ?></td>
                                <td style="padding: 6px 5px; font-size: 12px; font-weight: 600; text-align: center; border: 1px solid #000;"><?php echo htmlspecialchars($p['sem']); ?></td>
                                <td style="padding: 6px 5px; font-size: 11px; font-weight: 600; border: 1px solid #000; overflow-wrap: anywhere;"><?php echo htmlspecialchars($p['email']); ?></td>
                                <td style="padding: 6px 5px; font-size: 12px; font-weight: 600; text-align: center; border: 1px solid #000;"><?php echo htmlspecialchars($p['mobile_number']); ?></td>
                            </tr>
                        <?php endforeach; ?>

                        <?php if (empty($subset)): ?>
                            <tr>
                                <td colspan="7" style="padding: 40px; text-align: center; color: #000; font-style: italic; border: 1px solid #000;">
                                    <?php echo ($i === 4) ? "No participant records found." : "--- End of List ---"; ?>
                                </td>
                            </tr>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
            <?php elseif ($i >= 6 && $i <= 8): ?>
            <!-- Pages 6-8: Event Agenda (3 Pages allocated) -->
            <div style="text-align: center; margin-top: 5px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    EVENT AGENDA
                </h1>
            </div>

            <!-- Formatting Toolbar (visible only in edit mode) -->
            <div class="no-print toolbar" style="margin: 10px 0; padding: 5px; background: #f1f5f9; border-radius: 6px; display: flex; gap: 5px; flex-wrap: wrap;">
                <button type="button" onclick="document.execCommand('bold')" style="padding: 4px 10px; font-weight: bold;">B</button>
                <button type="button" onclick="document.execCommand('italic')" style="padding: 4px 10px; font-style: italic;">I</button>
                <button type="button" onclick="document.execCommand('underline')" style="padding: 4px 10px; text-decoration: underline;">U</button>
                <select onchange="document.execCommand('forecolor', false, this.value)" style="padding: 4px;">
                    <option value="">Color</option>
                    <option value="#FF0000">Red</option>
                    <option value="#0000FF">Blue</option>
                    <option value="#008000">Green</option>
                    <option value="#FFA500">Orange</option>
                    <option value="#800080">Purple</option>
                </select>
            </div>

            <div style="margin-top: 10px; display: flex; flex-direction: column; flex: 1; padding: 0 40px;">
                <?php 
                $aIdx = $i - 6;
                $format = $event['agenda_format'] ?? 'paragraph';
                if (!empty($agendaChunks[$aIdx])): 
                ?>
                    <!-- Editable area with scroll and formatting enabled -->
                    <div class="editable" contenteditable="true" style="background: #fff; padding: 10px; height: 100%; font-family: 'Times New Roman', serif; color: #1f2937; line-height: 1.6; text-align: justify; font-size: 15px; border: 1px solid #e5e7eb;" onpaste="handlePaste(event)">
                        <?php echo renderFormattedContent($agendaChunks[$aIdx], $format); ?>
                    </div>
                <?php else: ?>
                    <?php if ($i === 6): ?>
                        <p style="font-size: 16px; font-style: italic; color: #6b7280; text-align: center;">This section is reserved for the official event agenda and program schedule.</p>
                        <div style="margin-top: 40px; border: 1px dashed #d1d5db; height: 600px; display: flex; align-items: center; justify-content: center; background: #fafafa; border-radius: 8px;">
                            <span style="color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; font-size: 14px;">Event Agenda Content Is Empty</span>
                        </div>
                    <?php else: ?>
                        <div style="text-align: center; margin-top: 100px; color: #9ca3af; font-style: italic;">
                            --- End of Agenda Content ---
                        </div>
                    <?php endif; ?>
                <?php endif; ?>
            </div>

            <?php elseif ($i >= 9 && $i <= 14): ?>
            <!-- Pages 9-14: Guest Profile -->
            <div style="text-align: center; margin-top: 0px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    GUEST PROFILE
                </h1>
            </div>

            <?php if ($i === 9 && !empty($event['guest_profile_photo'])): ?>
                <div style="text-align: center; margin-top: 10px;">
                    <img src="../../uploads/guest_photos/<?php echo htmlspecialchars($event['guest_profile_photo']); ?>" 
                         style="width: 100px; height: 100px; object-fit: cover; border: 3px solid #1e40af; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border-radius: 4px;" 
                         alt="Guest Speaker">
                </div>
            <?php endif; ?>

            <!-- Formatting Toolbar -->
            <div class="no-print toolbar" style="margin: 10px 0; padding: 5px; background: #f1f5f9; border-radius: 6px; display: flex; gap: 5px; flex-wrap: wrap;">
                <button type="button" onclick="document.execCommand('bold')" style="padding: 4px 10px; font-weight: bold;">B</button>
                <button type="button" onclick="document.execCommand('italic')" style="padding: 4px 10px; font-style: italic;">I</button>
                <button type="button" onclick="document.execCommand('underline')" style="padding: 4px 10px; text-decoration: underline;">U</button>
                <select onchange="document.execCommand('forecolor', false, this.value)" style="padding: 4px;">
                    <option value="">Color</option>
                    <option value="#FF0000">Red</option>
                    <option value="#0000FF">Blue</option>
                    <option value="#008000">Green</option>
                    <option value="#FFA500">Orange</option>
                    <option value="#800080">Purple</option>
                </select>
            </div>

            <div style="margin-top: 20px; padding: 0 40px; font-family: 'Times New Roman', serif; color: #1f2937; flex: 1; line-height: 1.6; text-align: justify; font-size: 15px; margin-bottom: 20px;">
                <?php 
                $gIdx = $i - 9;
                $format = $event['guest_profile_format'] ?? 'paragraph';
                if (!empty($guestChunks[$gIdx])): 
                ?>
                    <!-- Editable area with scroll -->
                    <div class="editable" contenteditable="true" style="background: #fff; padding: 10px; height: 100%; border: 1px solid #e5e7eb;" onpaste="handlePaste(event)">
                        <?php echo renderFormattedContent($guestChunks[$gIdx], $format); ?>
                    </div>
                <?php else: ?>
                    <?php if ($i === 9): ?>
                        <p style="font-size: 16px; font-style: italic; color: #6b7280; text-align: center;">Biography and achievements of the guest speakers.</p>
                    <?php else: ?>
                        <div style="text-align: center; margin-top: 100px; color: #9ca3af; font-style: italic;">
                            --- End of Guest Profile ---
                        </div>
                    <?php endif; ?>
                <?php endif; ?>
            </div>
            <?php elseif ($i === 15 || $i === 16): ?>
            <!-- Page 15 & 16: Attendance List (Imprinting) -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <img src="../../../frontend/src/assets/logos/veltech.png" alt="Logo" style="height: 80px; width: auto; object-fit: contain;">
                <div style="text-align: center; flex: 1; padding: 0 10px;">
                    <div style="font-size: 20px; font-weight: 900; color: #000; text-transform: uppercase; font-family: 'Times New Roman', serif;">VEL TECH HIGH TECH</div>
                    <div style="font-size: 14px; font-weight: 800; color: #000; text-transform: uppercase; margin-top: 1px; font-family: 'Times New Roman', serif;">Dr. Rangarajan Dr. Sakunthala Engineering College</div>
                </div>
                <img src="../../../frontend/src/assets/logos/aicte.jpeg" alt="AICTE" style="height: 80px; width: auto; object-fit: contain;">
            </div>

            <div style="text-align: center; margin-bottom: 10px;">
                <div style="font-size: 14px; font-weight: 800; color: #000; text-transform: uppercase;">
                    <?php echo htmlspecialchars($event['event_name']); ?>
                </div>
            </div>

            <div style="text-align: center; margin-top: 0px;">
                <h1 style="color: #0000FF; font-size: 20px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 2px solid #0000FF; display: inline-block; padding-bottom: 3px;">
                    ATTENDANCE LIST
                </h1>
            </div>

            <div style="margin-top: 15px; padding: 0 5px;">
                <table style="width: 100%; border-collapse: collapse; font-family: 'Segoe UI', sans-serif; border: 1px solid #000;">
                    <thead>
                        <tr style="background: #e2e8f0; border-bottom: 2px solid #000;">
                            <th rowspan="2" style="padding: 4px; text-align: center; font-size: 11.5px; border: 1px solid #000;">S.No</th>
                            <th rowspan="2" style="padding: 4px; text-align: left; font-size: 11.5px; border: 1px solid #000;">Student Name</th>
                            <th rowspan="2" style="padding: 4px; text-align: center; font-size: 11.5px; border: 1px solid #000;">VH Number</th>
                            <th rowspan="2" style="padding: 4px; text-align: center; font-size: 11.5px; border: 1px solid #000;">Dept.</th>
                            <?php 
                            $dateCols = [];
                            foreach($sessions as $s) {
                                $d = date('d/m', strtotime($s['session_date']));
                                if (!isset($dateCols[$d])) $dateCols[$d] = 0;
                                $dateCols[$d]++;
                            }
                            foreach($dateCols as $dateStr => $span): ?>
                                <th colspan="<?php echo $span; ?>" style="padding: 2px; font-size: 11px; border: 1px solid #000;"><?php echo $dateStr; ?></th>
                            <?php endforeach; ?>
                        </tr>
                        <tr style="background: #f1f5f9;">
                            <?php foreach($sessions as $s): ?>
                                <th style="padding: 2px; font-size: 10px; border: 1px solid #000;"><?php echo $s['session_type']; ?></th>
                            <?php endforeach; ?>
                        </tr>
                    </thead>
                    <tbody>
                        <?php 
                        $perPage = 25;
                        $page_num = ($i === 15) ? 0 : 1;
                        $startIdx = $page_num * $perPage;
                        $subset = array_slice($participants ?: [], $startIdx, $perPage);
                        
                        foreach($subset as $idx => $p): 
                            $globalIdx = $startIdx + $idx + 1;
                            $sid = $p['id'] ?? 0;
                        ?>
                            <tr style="border-bottom: 1px solid #000;">
                                <td style="padding: 3px; font-size: 11px; text-align: center; border: 1px solid #000;"><?php echo $globalIdx; ?>.</td>
                                <td style="padding: 3px; font-size: 11px; font-weight: 700; text-transform: uppercase; border: 1px solid #000;"><?php echo htmlspecialchars($p['name']); ?></td>
                                <td style="padding: 3px; font-size: 11px; text-align: center; border: 1px solid #000;"><?php echo htmlspecialchars($p['roll']); ?></td>
                                <td style="padding: 3px; font-size: 11px; text-align: center; border: 1px solid #000;"><?php echo htmlspecialchars($p['dept']); ?></td>
                                <?php foreach($sessions as $s): 
                                    $key = $s['session_date'] . "_" . $s['session_type'];
                                    $status = $attMap[$p['student_id']][$key] ?? 'A';
                                    $display = ($status === 'Present') ? 'P' : 'A';
                                    $color = ($display === 'P') ? '#16a34a' : '#dc2626';
                                ?>
                                    <td style="padding: 3px; font-size: 11px; text-align: center; font-weight: bold; color: <?php echo $color; ?>; border: 1px solid #000;"><?php echo $display; ?></td>
                                <?php endforeach; ?>
                            </tr>
                        <?php endforeach; ?>
                        <?php if (empty($subset)): ?>
                            <tr><td colspan="<?php echo (4 + count($sessions)); ?>" style="padding: 20px; text-align: center; font-style: italic;">No Records</td></tr>
                        <?php endif; ?>
                    </tbody>
                </table>
                <div style="margin-top: 10px; font-size: 11px; color: #666;">* P: Present | A: Absent</div>
            </div>

            <?php elseif ($i === 17): ?>
            <!-- Page 17: Sample Certificates -->
            <div style="text-align: center; margin-top: 0px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    ISSUED CERTIFICATES (SAMPLES)
                </h1>
            </div>
            
            <div style="margin-top: 20px; display: grid; grid-template-columns: 1fr; gap: 20px;">
                <?php 
                    for($cIdx = 0; $cIdx < 2; $cIdx++): 
                        // Try to use uploaded evidence first
                        $uploadedCert = $certEvidenceList[$cIdx] ?? null;
                        if ($uploadedCert):
                            $filePath = "../../uploads/evidence/" . $uploadedCert['file_path'];
                ?>
                    <div style="border: 2px solid #e5e7eb; padding: 15px; border-radius: 16px; background: #fff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); text-align: center; overflow: hidden;">
                        <img src="<?php echo $filePath; ?>" style="max-width: 100%; max-height: 340px; object-fit: contain; border-radius: 8px;">
                        <div style="margin-top: 10px; color: #6b7280; font-size: 12px; font-style: italic;">
                            Uploaded Certificate Sample <?php echo ($cIdx + 1); ?>
                        </div>
                    </div>
                <?php 
                        // Otherwise fallback to dynamic preview if records exist
                        elseif (isset($sampleCerts[$cIdx])):
                            $cert = $sampleCerts[$cIdx];
                ?>
                    <div style="border: 2px solid #e5e7eb; padding: 15px; border-radius: 16px; background: #fff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                        <div class="cert-preview" style="height: 350px;"> <!-- Optimal height for single-page fit -->
                            <div class="cert-name" style="margin-top: 125px; font-size: 20px;"><?php echo htmlspecialchars($cert['name']); ?></div>
                            <div class="cert-event editable" contenteditable="true" style="margin-top: 12px; font-size: 14px;"><?php echo htmlspecialchars(mb_strimwidth($event['event_name'], 0, 45, "...")); ?></div>
                            <div style="position: absolute; bottom: 82px; left: 102px; font-size: 13px; font-weight: 800; color: #060EF9; font-family: Arial, sans-serif;">
                                <?php echo date('d.m.Y', strtotime($event['start_date'])); ?>
                            </div>
                            <div class="cert-meta" style="bottom: 68px; right: 78px; font-size: 11px;">
                                ID: <?php echo htmlspecialchars($cert['certificate_number']); ?>
                            </div>
                        </div>
                        <div style="margin-top: 12px; display: flex; justify-content: space-between; align-items: center; padding: 0 10px;">
                            <span style="font-size: 13px; font-weight: 800; color: #1e40af;"><?php echo htmlspecialchars($cert['dept_code'] ?? 'IDEA LAB'); ?></span>
                            <span style="font-size: 11px; color: #6b7280; font-style: italic;">Issued: <?php echo date('d/m/Y', strtotime($cert['issued_at'])); ?></span>
                        </div>
                    </div>
                <?php else: ?>
                    <div style="border: 3px dashed #d1d5db; padding: 30px; border-radius: 16px; background: #f9fafb; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 350px;">
                        <div style="font-size: 50px; color: #e5e7eb; margin-bottom: 15px;">📜</div>
                        <div style="font-size: 15px; font-weight: 700; color: #9ca3af; text-align: center;">
                            Sample Certificate <?php echo ($cIdx + 1); ?><br>
                            Available after Certificate Generation
                        </div>
                    </div>
                <?php endif; endfor; ?>
            </div>

            <?php elseif ($i >= 18 && $i <= 22): 
                $qIdx1 = ($i - 18) * 2 + 1;
                $qIdx2 = $qIdx1 + 1;
            ?>
            <!-- Page <?php echo $i; ?>: Participants Feedback (Consolidated) -->
            <div style="text-align: center; margin-top: 5px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    PARTICIPANTS FEEDBACK (CONSOLIDATED)
                </h1>
            </div>

            <div style="flex: 1; display: flex; flex-direction: column; margin-top: 30px;">
                <?php foreach([$qIdx1, $qIdx2] as $idx): 
                    if (!isset($questions[$idx])) continue;
                    $realDataExists = ($event['feedback_count'] > 0);
                    $currentQData = ($realDataExists) ? $qData[$idx] : [1=>0, 2=>0, 3=>0, 4=>0, 5=>0];
                    $respCount = array_sum($currentQData);
                ?>
                    <div class="question-block" style="margin-bottom: 40px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff;">
                        <div class="question-text" style="font-size: 16px; font-weight: 700; color: #1e3a8a; margin-bottom: 15px;">
                            <span><?php echo $idx; ?>. <?php echo $questions[$idx]; ?></span>
                        </div>
                        <div class="response-count" style="font-size: 13px; color: #6b7280; margin-bottom: 10px; font-style: italic;"><?php echo $realDataExists ? $respCount : 0; ?> total responses analyzed</div>

                        <?php if ($idx !== 9): ?>
                            <div class="avg-rating-card" style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px; background: #f3f4f6; padding: 10px 20px; border-radius: 8px;">
                                <div class="avg-val" style="font-weight: 800; color: #374151;">Average Rating: <?php echo $qAverages[$idx]; ?> <?php echo is_numeric($qAverages[$idx]) ? "/ 5.0" : ""; ?></div>
                                <div class="stars" style="color: #fbbf24; font-size: 20px;">
                                    <?php 
                                    $avg = is_numeric($qAverages[$idx]) ? (float)$qAverages[$idx] : 0;
                                    for($s=1; $s<=5; $s++): 
                                        $color = ($s <= round($avg)) ? "#fbbf24" : "#d1d5db";
                                    ?>
                                        <span style="color: <?php echo $color; ?>;">★</span>
                                    <?php endfor; ?>
                                </div>
                            </div>
                            <?php 
                                $barData = "[" .implode(',', $currentQData) . "]";
                                $chartUrl = "https://quickchart.io/chart?c=" . urlencode("{
                                    type: 'horizontalBar',
                                    data: {
                                        labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
                                        datasets: [{
                                            data: $barData,
                                            backgroundColor: '#3b82f6',
                                            barThickness: 25
                                        }]
                                    },
                                    options: {
                                        legend: { display: false },
                                        scales: {
                                            xAxes: [{ ticks: { beginAtZero: true }, gridLines: { color: '#f3f4f6' } }],
                                            yAxes: [{ gridLines: { display: false }, ticks: { fontSize: 13, fontStyle: 'bold' } }]
                                        },
                                        plugins: {
                                            datalabels: {
                                                anchor: 'end', align: 'right', color: '#1f2937', font: { weight: 'bold' },
                                                formatter: (value, context) => { 
                                                    const total = $respCount;
                                                    const perc = total > 0 ? Math.round((value/total)*100) : 0;
                                                    return value + ' (' + perc + '%)';
                                                }
                                            }
                                        }
                                    }
                                }");
                            ?>
                            <div style="text-align: center;">
                                <img src="<?php echo $chartUrl; ?>" style="height: 200px; max-width: 100%;">
                            </div>
                        <?php else: ?>
                            <div style="text-align: center; margin-top: 20px; background: #f8fafc; padding: 20px; border-radius: 12px;">
                                <?php 
                                    $pieLabels = "['Yes', 'Maybe', 'No']";
                                    $pData = $realDataExists ? $q9Options : ['Yes'=>0, 'Maybe'=>0, 'No'=>0];
                                    $pieDataArray = "[" . $pData['Yes'] . "," . $pData['Maybe'] . "," . $pData['No'] . "]";
                                    $chartUrl9 = "https://quickchart.io/chart?c=" . urlencode("{
                                        type: 'pie',
                                        data: {
                                            labels: $pieLabels,
                                            datasets: [{
                                                data: $pieDataArray,
                                                backgroundColor: ['#22c55e', '#f59e0b', '#ef4444']
                                            }]
                                        },
                                        options: {
                                            legend: { position: 'right', labels: { fontSize: 16, fontStyle: 'bold' } },
                                            plugins: { datalabels: { color: '#fff', font: { weight: 'bold', size: 16 } } }
                                        }
                                    }");
                                ?>
                                <img src="<?php echo $chartUrl9; ?>" style="height: 250px;">
                                <div style="margin-top: 15px; font-weight: 700; color: #166534;">
                                    <?php echo round(($pData['Yes'] / max(1, array_sum($pData))) * 100); ?>% of participants would recommend this program.
                                </div>
                            </div>
                        <?php endif; ?>
                    </div>
                <?php endforeach; ?>
            </div>

            <?php elseif ($i >= 23 && $i <= 24): ?>
            <!-- Pages 23-24: Photo Gallery (Moved after charts) -->
            <div style="text-align: center; margin-top: 5px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    PHOTO GALLERY (PAGE <?php echo ($i - 22); ?>)
                </h1>
            </div>

            <div style="margin-top: 30px; flex: 1; display: flex; flex-direction: column; gap: 30px; align-items: center;">
                <?php 
                    $photo_offset = ($i - 23) * 2;
                    $pagePhotos = array_slice($photoList, $photo_offset, 2);
                    
                    if (empty($pagePhotos)):
                ?>
                    <div style="margin-top: 100px; border: 2px dashed #9ca3af; width: 80%; height: 300px; border-radius: 20px; display: flex; align-items: center; justify-content: center; background: #f9fafb;">
                        <div style="text-align: center; color: #6b7280;">
                            <div style="font-size: 50px; margin-bottom: 20px;">📸</div>
                            <div style="font-size: 18px; font-weight: 700;">No Gallery Photos Uploaded Yet</div>
                            <div style="font-size: 14px; margin-top: 10px;">(Photos from "Event Photos" category will appear here)</div>
                        </div>
                    </div>
                <?php else: 
                    foreach($pagePhotos as $p):
                        $pPath = "../../uploads/evidence/" . $p['file_path'];
                ?>
                    <div style="width: 100%; height: 380px; border: 2px solid #e5e7eb; border-radius: 12px; overflow: hidden; background: #000; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);">
                        <img src="<?php echo $pPath; ?>" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                    </div>
                <?php endforeach; endif; ?>
            </div>

            <?php elseif ($i === 25): ?>
            <!-- Page 25: Expense Statement -->
            <div style="text-align: center; margin-top: 5px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    EXPENSE STATEMENT
                </h1>
            </div>

            <div style="margin-top: 30px; flex: 1;">
                <?php if (empty($expenses)): ?>
                    <div style="text-align: center; margin-top: 100px; color: #6b7280; font-style: italic;">
                        No expense records found for this event.
                    </div>
                <?php else: ?>
                    <table class="expense-table">
                        <thead>
                            <tr>
                                <th style="width: 8%; text-align: center;">S.NO</th>
                                <th style="width: 37%;">ITEM DESCRIPTION</th>
                                <th style="width: 15%; text-align: center;">DATE</th>
                                <th style="width: 15%; text-align: center;">BILL NO</th>
                                <th style="width: 25%; text-align: right;">AMOUNT</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php 
                                $grandTotal = 0;
                                foreach($expenses as $idx => $exp): 
                                    // User wants total amount by adding all amount from amount column
                                    // Taking 'amount' as the final total for that line item as per common manual entry logic
                                    // or calculating based on quantity if both exist. 
                                    // Given the requested columns, we will display 'amount' directly and sum it.
                                    $amount = (float)($exp['amount'] ?? 0);
                                    $grandTotal += $amount;
                                    $itemDesc = $exp['description'] ?? 'N/A';
                            ?>
                                <tr>
                                    <td style="text-align: center;" class="editable" contenteditable="true"><?php echo $idx + 1; ?>.</td>
                                    <td class="editable" contenteditable="true">
                                        <strong style="text-transform: uppercase;"><?php echo htmlspecialchars($itemDesc); ?></strong>
                                    </td>
                                    <td style="text-align: center;" class="editable" contenteditable="true">
                                        <?php echo $exp['expense_date'] ? date('d/m/Y', strtotime($exp['expense_date'])) : '—'; ?>
                                    </td>
                                    <td style="text-align: center;" class="editable" contenteditable="true">
                                        <?php echo htmlspecialchars($exp['bill_no'] ?: '—'); ?>
                                    </td>
                                    <td style="text-align: right; font-weight: 700;" class="editable" contenteditable="true">₹<?php echo number_format($amount, 2); ?></td>
                                </tr>
                            <?php endforeach; ?>
                            <tr class="expense-total">
                                <td colspan="4" style="text-align: right; padding-right: 20px; text-transform: uppercase;">Total Expenditure</td>
                                <td style="text-align: right; color: #1e40af;">₹<?php echo number_format($grandTotal, 2); ?></td>
                            </tr>
                        </tbody>
                    </table>
                    <div style="margin-top: 40px; font-size: 12px; color: #4b5563; font-style: italic;">
                        * This is a consolidated statement of expenses incurred for <?php echo htmlspecialchars($event['event_name']); ?>.
                    </div>

                    <!-- Official Signatures Row -->
                    <div style="margin-top: 60px; display: flex; justify-content: space-between; align-items: flex-end; font-family: 'Times New Roman', serif; text-align: center;">
                        <div style="width: 32%;">
                            <div class="editable" contenteditable="true" style="font-weight: bold; margin-bottom: 40px; font-size: 13px;">Signature of Co-Coordinator</div>
                            <div class="editable" contenteditable="true" style="font-weight: bold; font-size: 14px; text-transform: uppercase;">Prof. Dr. R. SURESH</div>
                            <div class="editable" contenteditable="true" style="font-size: 11px; margin-top: 4px;">AICTE IDEA LAB – CO-COORDINATOR</div>
                        </div>
                        <div style="width: 32%;">
                            <div class="editable" contenteditable="true" style="font-weight: bold; margin-bottom: 40px; font-size: 13px;">Signature of Coordinator</div>
                            <div class="editable" contenteditable="true" style="font-weight: bold; font-size: 14px; text-transform: uppercase;">Prof. Dr. V.R. RAVI</div>
                            <div class="editable" contenteditable="true" style="font-size: 11px; margin-top: 4px;">AICTE IDEA LAB – COORDINATOR</div>
                        </div>
                        <div style="width: 32%;">
                            <div class="editable" contenteditable="true" style="font-weight: bold; margin-bottom: 40px; font-size: 13px;">Signature of Chief Mentor</div>
                            <div class="editable" contenteditable="true" style="font-weight: bold; font-size: 14px; text-transform: uppercase;">Prof. Dr. E. KAMALANABAN</div>
                            <div class="editable" contenteditable="true" style="font-size: 11px; margin-top: 4px;">AICTE IDEA LAB – CHIEF MENTOR</div>
                        </div>
                    </div>
                <?php endif; ?>
            </div>

            <?php elseif ($i >= 26 && $i <= 28): 
                $bill_per_page = 2;
                $bill_offset = ($i - 26) * $bill_per_page;
                $pageBills = array_slice($billsList, $bill_offset, $bill_per_page);
            ?>
            <!-- Pages 26-28: Bill Copies -->
            <div style="text-align: center; margin-top: 5px;">
                <h1 style="color: #0000FF; font-size: 25px; font-weight: 900; text-transform: uppercase; font-family: 'Times New Roman', serif; margin: 0; border-bottom: 3px solid #0000FF; display: inline-block; padding-bottom: 5px;">
                    BILL COPIES
                </h1>
            </div>

            <div style="margin-top: 30px; display: flex; flex-direction: column; gap: 30px; align-items: center; flex: 1;">
                <?php if (empty($pageBills)): ?>
                    <div style="text-align: center; margin-top: 100px; color: #6b7280; font-style: italic;">
                        No further bill copies to display on this page.
                    </div>
                <?php else: 
                    foreach ($pageBills as $bidx => $bill): 
                        $billUrl = "../../uploads/evidence/" . $bill['file_path'];
                ?>
                    <div style="width: 100%; height: 400px; border: 2px solid #e5e7eb; border-radius: 12px; overflow: hidden; background: #f9fafb; display: flex; justify-content: center; align-items: center; position: relative; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                        <img src="<?php echo $billUrl; ?>" style="max-width: 100%; max-height: 100%; object-fit: contain;" alt="Bill Copy">
                        <div style="position: absolute; bottom: 10px; right: 15px; background: rgba(0,0,0,0.5); color: #fff; padding: 4px 10px; border-radius: 20px; font-size: 10px;">
                            Ref: <?php echo htmlspecialchars($bill['file_name']); ?>
                        </div>
                    </div>
                <?php endforeach; endif; ?>
            </div>
            <?php endif; ?>
        </div>
        <?php endfor; ?>
    </div>
</body>
</html>
