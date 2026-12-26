<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";
require_once "../../utils/cache.php";

$student_id = $_GET['student_id'] ?? null;
$user_type = $_GET['user_type'] ?? 'INSTITUTIONAL';

if (!$student_id) {
    echo json_encode(["status" => "error", "message" => "Student ID required"]);
    exit;
}

$cacheKey = "student_stats_" . preg_replace('/[^a-zA-Z0-9_\-]/', '_', $user_type) . "_" . $student_id;
$cachedData = CacheEngine::get($cacheKey);
if ($cachedData !== null) {
    header("Cache-Control: private, max-age=15");
    echo json_encode($cachedData);
    exit;
}

error_log("student_stats.php hit: student_id=" . var_export($student_id, true) . ", user_type=" . var_export($user_type, true));
file_put_contents(__DIR__ . '/../../logs/api_trace.log', "[" . date('Y-m-d H:i:s') . "] student_id=" . var_export($student_id, true) . " user_type=" . var_export($user_type, true) . " GET=" . json_encode($_GET) . " SESSION=" . json_encode($_SESSION ?? []) . "\n", FILE_APPEND);

try {
    // 1. Student Profile
    if ($user_type === 'SCHOOL') {
        $profStmt = $pdo->prepare("SELECT full_name as name, aicte_id as roll, email, NULL as profile_photo, school_name as department, 
                                         'School Level' as academicYear, '' as semester, contact_no as mobile_number, created_at as join_date,
                                         NULL as dob, class_grade as section, NULL as resume_link, NULL as github_link, NULL as linkedin_link, NULL as portfolio_link,
                                         school_name, parent_name, class_grade, contact_no
                                   FROM school_users
                                   WHERE id = ?");
    } elseif ($user_type === 'FACULTY') {
        $profStmt = $pdo->prepare("SELECT f.name, f.hts_id as roll, f.email, f.profile_photo, d.name as department, 
                                         'Faculty' as academicYear, '' as semester, f.mobile_number, f.created_at as join_date,
                                         f.dob, f.section as section, f.resume_link, f.github_link, f.linkedin_link, f.portfolio_link 
                                   FROM facultiesil f 
                                   LEFT JOIN departmentsil d ON f.department_id = d.id 
                                   WHERE f.id = ?");
    } else {
        $profStmt = $pdo->prepare("SELECT s.name, s.vh_number as roll, s.email, s.profile_photo, d.name as department, 
                                         ay.label as academicYear, s.semester, s.mobile_number, s.created_at as join_date,
                                         s.dob, sec.label as section, s.resume_link, s.github_link, s.linkedin_link, s.portfolio_link 
                                   FROM studentsil s 
                                   LEFT JOIN departmentsil d ON s.department_id = d.id 
                                   LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id 
                                   LEFT JOIN sectionsil sec ON s.section_id = sec.id
                                   WHERE s.id = ?");
    }

    $profStmt->execute([$student_id]);
    $profile = $profStmt->fetch(PDO::FETCH_ASSOC);

    if (!$profile) {
        echo json_encode(["status" => "error", "message" => "Student record not found in $user_type database"]);
        exit;
    }

    // 2. Summary counts
    $regCount = $pdo->prepare("SELECT COUNT(*) FROM registrationsil WHERE student_id = ? AND user_type = ?");
    $regCount->execute([$student_id, $user_type]);
    $total_reg = $regCount->fetchColumn();

    $appCount = $pdo->prepare("SELECT COUNT(*) FROM registrationsil WHERE student_id = ? AND user_type = ? AND status = 'Approved'");
    $appCount->execute([$student_id, $user_type]);
    $total_app = $appCount->fetchColumn();

    $certCount = $pdo->prepare("SELECT COUNT(*) FROM issued_certificatesil WHERE student_id = ? AND user_type = ?");
    $certCount->execute([$student_id, $user_type]);
    $total_certs = $certCount->fetchColumn();

    $labCount = $pdo->prepare("SELECT COUNT(*) FROM lab_access_requestsil WHERE student_id = ? AND user_type = ?");
    $labCount->execute([$student_id, $user_type]);
    $total_lab = $labCount->fetchColumn();

    $labStatus = $pdo->prepare("SELECT 
                                    COUNT(CASE WHEN status = 'Approved' THEN 1 END) as approved,
                                    COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending,
                                    COUNT(CASE WHEN status = 'Rejected' THEN 1 END) as rejected
                                FROM lab_access_requestsil 
                                WHERE student_id = ? AND user_type = ? AND purpose != 'Allocated project access'");
    $labStatus->execute([$student_id, $user_type]);
    $labStatusData = $labStatus->fetch(PDO::FETCH_ASSOC);

    // Calculate total approved lab hours
    // Cap each session at 24 h to prevent multi-day date ranges from inflating the total
    $hoursStmt = $pdo->prepare("SELECT SUM(LEAST(TIMESTAMPDIFF(HOUR, start_time, end_time), 24)) as total_hours
                                FROM lab_access_requestsil
                                WHERE student_id = ? AND user_type = ? AND status = 'Approved' AND purpose != 'Allocated project access'");
    $hoursStmt->execute([$student_id, $user_type]);
    $totalHours = round((float)($hoursStmt->fetchColumn() ?: 0), 1);

    // --- AICTE SKILL ENGINE DATA ---
    $skillStats = $pdo->prepare("SELECT SUM(points) as total_sp, MAX(CASE WHEN level = 'Expert' THEN 3 WHEN level = 'Advanced' THEN 2 WHEN level = 'Intermediate' THEN 1 ELSE 0 END) as max_lvl 
                               FROM student_skillsil WHERE student_id = ? AND user_type = ?");
    $skillStats->execute([$student_id, $user_type]);
    $skData = $skillStats->fetch(PDO::FETCH_ASSOC);

    $levelMap = [0 => 'Beginner', 1 => 'Intermediate', 2 => 'Advanced', 3 => 'Expert'];
    $currentMaxLevel = $levelMap[$skData['max_lvl'] ?? 0];
    $totalSP = (int)($skData['total_sp'] ?? 0);
    // -------------------------------

    // 3. Events List - Using subqueries to avoid duplicates from attendance join
    $eventStmt = $pdo->prepare("SELECT e.id, e.event_name as name, r.status as registrationStatus, 
                                       e.status as eventStatus,
                                       IF(ic.id IS NULL, '—', 'Available') as certificate,
                                       (SELECT status FROM attendanceil WHERE event_id = e.id AND student_id = r.student_id AND user_type = r.user_type LIMIT 1) as attendance_status,
                                       IF(EXISTS(SELECT 1 FROM feedbackil WHERE event_id = e.id AND student_id = r.student_id AND user_type = r.user_type), 'Submitted', 'Pending') as feedback
                                FROM registrationsil r
                                JOIN eventsil e ON r.event_id = e.id
                                LEFT JOIN issued_certificatesil ic ON ic.event_id = e.id AND ic.student_id = r.student_id AND ic.user_type = r.user_type
                                WHERE r.student_id = ? AND r.user_type = ?
                                ORDER BY r.registered_at DESC");
    $eventStmt->execute([$student_id, $user_type]);
    $db_events = $eventStmt->fetchAll(PDO::FETCH_ASSOC);

    $events = [];
    $notifications = [];
    $actionRequired = [];
    $pendingActionsCount = 0;

    foreach($db_events as $ev) {
        $displayStatus = $ev['registrationStatus'];
        
        // If registration is approved, event status takes precedence for logic
        if ($ev['registrationStatus'] === 'Approved') {
            if ($ev['eventStatus'] === 'Completed') {
                $displayStatus = 'Completed';
            } else if ($ev['eventStatus'] === 'LIVE') {
                $displayStatus = 'LIVE';
            }
        }

        $events[] = [
            "id" => $ev['id'],
            "name" => $ev['name'],
            "registrationStatus" => $displayStatus,
            "attendance" => $ev['attendance_status'] ?? '—',
            "feedback" => $ev['feedback'],
            "certificate" => $ev['certificate']
        ];

        // Notifications & Actions
        if ($ev['registrationStatus'] === 'Approved') {
            $notifications[] = [
                "id" => "reg_".$ev['id'], 
                "type" => "success", 
                "message" => "Registration approved for \"{$ev['name']}\""
            ];
            
            // If event is completed and feedback pending
            if ($ev['eventStatus'] === 'Completed' && $ev['feedback'] === 'Pending') {
                $actionRequired[] = [
                    "id" => "fb_".$ev['id'],
                    "text" => "Submit feedback for \"{$ev['name']}\""
                ];
                $pendingActionsCount++;
            }
        }
        
        if ($ev['certificate'] === 'Available') {
             $notifications[] = [
                "id" => "cert_".$ev['id'], 
                "type" => "success", 
                "message" => "Certificate generated for \"{$ev['name']}\""
             ];
        }
    }

    // 4. Recent Activity
    $activity = [];
    
    // Recent registrations
    $regActivity = $pdo->prepare("SELECT e.event_name as title, 'registration' as type, r.registered_at as date, r.status 
                                  FROM registrationsil r 
                                  JOIN eventsil e ON r.event_id = e.id 
                                  WHERE r.student_id = ? AND r.user_type = ?
                                  ORDER BY r.registered_at DESC LIMIT 5");
    $regActivity->execute([$student_id, $user_type]);
    foreach($regActivity->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $activity[] = [
            "title" => "Registered for " . $row['title'],
            "type" => "event",
            "date" => $row['date'],
            "status" => $row['status']
        ];
    }

    // Recent certificates
    $certActivity = $pdo->prepare("SELECT e.event_name as title, 'certificate' as type, ic.issued_at as date 
                                   FROM issued_certificatesil ic 
                                   JOIN eventsil e ON ic.event_id = e.id 
                                   WHERE ic.student_id = ? AND ic.user_type = ?
                                   ORDER BY ic.issued_at DESC LIMIT 5");
    $certActivity->execute([$student_id, $user_type]);
    foreach($certActivity->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $activity[] = [
            "title" => "Certificate issued for " . $row['title'],
            "type" => "certificate",
            "date" => $row['date'],
            "status" => "Success"
        ];
    }

    // Recent lab requests
    $labActivity = $pdo->prepare("SELECT purpose as title, 'lab' as type, created_at as date, status 
                                  FROM lab_access_requestsil 
                                  WHERE student_id = ? AND user_type = ?
                                  ORDER BY created_at DESC LIMIT 5");
    $labActivity->execute([$student_id, $user_type]);
    foreach($labActivity->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $activity[] = [
            "title" => "Lab access request: " . $row['title'],
            "type" => "lab",
            "date" => $row['date'],
            "status" => $row['status']
        ];
    }

    // Sort all activity by date DESC
    usort($activity, function($a, $b) {
        return strtotime($b['date']) - strtotime($a['date']);
    });
    $activity = array_slice($activity, 0, 8);

    $responseData = [
        "status" => "success",
        "data" => [
            "student" => $profile,
            "summary" => [
                "registered" => (int)$total_reg,
                "approved" => (int)$total_app,
                "pendingActions" => $pendingActionsCount,
                "certificates" => (int)$total_certs,
                "labRequests" => (int)$total_lab,
                "labStatus" => [
                    "approved" => (int)$labStatusData['approved'],
                    "pending" => (int)$labStatusData['pending'],
                    "rejected" => (int)$labStatusData['rejected'],
                    "total_hours" => $totalHours
                ],
                "skills" => [
                    "total_sp" => $totalSP,
                    "level" => $currentMaxLevel
                ]
            ],
            "events" => $events,
            "notifications" => array_slice($notifications, 0, 5),
            "actionRequired" => $actionRequired,
            "recentActivity" => $activity
        ]
    ];

    CacheEngine::set($cacheKey, $responseData, 30);
    echo json_encode($responseData);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
