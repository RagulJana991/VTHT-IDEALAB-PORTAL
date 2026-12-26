<?php
// backend/api/events/list.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors and return JSON instead of HTML 500
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        echo json_encode([
            "status" => "error",
            "message" => "Fatal PHP Error in list.php: " . $error['message'] . " in " . basename($error['file']) . ":" . $error['line']
        ]);
        exit;
    }
});

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

ini_set('display_errors', 0); 
error_reporting(E_ALL);

require_once __DIR__ . "/../../config/db.php";

try {
    if (!isset($pdo) || !$pdo) {
        echo json_encode(["status" => "success", "data" => [], "message" => "Database connection unavailable"]);
        exit;
    }

    // 1. Get raw inputs and trim them
    $type = isset($_GET['type']) ? trim($_GET['type']) : '';
    $year = isset($_GET['year']) ? trim($_GET['year']) : '';
    $startDate = isset($_GET['startDate']) ? trim($_GET['startDate']) : '';
    $endDate = isset($_GET['endDate']) ? trim($_GET['endDate']) : '';
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $student_id = isset($_GET['student_id']) ? (int)$_GET['student_id'] : 0;
    $user_type = isset($_GET['user_type']) ? trim($_GET['user_type']) : 'INSTITUTIONAL';

    // Helper table exists check
    function hasTable($pdo, $tbl) {
        try {
            $res = $pdo->query("SHOW TABLES LIKE " . $pdo->quote($tbl));
            return $res && $res->rowCount() > 0;
        } catch (Throwable $e) {
            return false;
        }
    }

    $hasRegs = hasTable($pdo, 'registrationsil');
    $hasAtt = hasTable($pdo, 'attendanceil');
    $hasFb = hasTable($pdo, 'feedbackil');
    $hasCerts = hasTable($pdo, 'certificate_recordsil') ? 'certificate_recordsil' : (hasTable($pdo, 'issued_certificatesil') ? 'issued_certificatesil' : null);

    // Build SELECT subqueries dynamically based on existing tables
    $totalRegsSub = $hasRegs ? "(SELECT COUNT(*) FROM registrationsil WHERE event_id = e.id)" : "0";
    $approvedRegsSub = $hasRegs ? "(SELECT COUNT(*) FROM registrationsil WHERE event_id = e.id AND status = 'Approved')" : "0";
    $myStatusSub = $hasRegs ? "(SELECT status FROM registrationsil WHERE event_id = e.id AND student_id = ? AND user_type = ? LIMIT 1)" : "NULL";
    
    $presentCountSub = ($hasRegs && $hasAtt) 
        ? "(SELECT COUNT(*) FROM registrationsil r WHERE r.event_id = e.id AND r.status = 'Approved' 
            AND EXISTS (SELECT 1 FROM attendanceil a WHERE a.event_id = e.id AND a.student_id = r.student_id AND a.user_type = r.user_type AND a.status = 'Present'))" 
        : "0";
        
    $feedbackCountSub = $hasFb ? "(SELECT COUNT(DISTINCT student_id) FROM feedbackil WHERE event_id = e.id)" : "0";
    $certsCountSub = $hasCerts ? "(SELECT COUNT(*) FROM `{$hasCerts}` WHERE event_id = e.id)" : "0";

    // 2. Build Main Query
    $query = "SELECT e.*, 
              {$totalRegsSub} as total_regs,
              {$approvedRegsSub} as approved_regs,
              {$myStatusSub} as my_status,
              {$presentCountSub} as present_count,
              {$feedbackCountSub} as feedback_count,
              {$certsCountSub} as certs_count
              FROM eventsil e WHERE 1=1";
              
    $params = $hasRegs ? [$student_id, $user_type] : [];

    // Filter by Type
    if (!empty($type)) {
        $query .= " AND UPPER(e.event_type) = UPPER(?)";
        $params[] = $type;
    }

    // Filter by Academic Year
    if (!empty($year)) {
        $query .= " AND e.academic_year_id = ?";
        $params[] = $year;
    }

    // Filter by Start Date
    if (!empty($startDate)) {
        $query .= " AND e.start_date >= ?";
        $params[] = $startDate;
    }

    // Filter by End Date
    if (!empty($endDate)) {
        $query .= " AND e.end_date <= ?";
        $params[] = $endDate;
    }

    // Search by Name or Number
    if (!empty($search)) {
        $query .= " AND (e.event_name LIKE ? OR e.event_number LIKE ?)";
        $params[] = "%" . $search . "%";
        $params[] = "%" . $search . "%";
    }

    $query .= " ORDER BY e.created_at DESC";

    // 3. Execute
    $stmt = $pdo->prepare($query);
    $stmt->execute($params);
    $events = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. Return Data
    echo json_encode([
        "status" => "success",
        "data" => $events
    ]);

} catch (Throwable $e) {
    echo json_encode([
        "status" => "error", 
        "message" => "Error fetching events: " . $e->getMessage(),
        "data" => []
    ]);
}
?>
