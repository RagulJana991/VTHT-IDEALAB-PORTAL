<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

require_once 'config/db.php';

$action = $_GET['action'] ?? 'summary';

try {
    if ($action === 'summary') {
        // 1. Get Tables list
        $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        
        // 2. Get counts for main tables
        $counts = [];
        $keyTables = ['studentsil', 'facultiesil', 'departmentsil', 'admins', 'school_users', 'project_submissionsil'];
        foreach ($keyTables as $table) {
            if (in_array($table, $tables)) {
                $stmt = $pdo->query("SELECT COUNT(*) FROM `$table`");
                $counts[$table] = $stmt->fetchColumn();
            } else {
                $counts[$table] = 'TABLE NOT FOUND';
            }
        }
        
        echo json_encode([
            'status' => 'success',
            'database' => $db,
            'tables' => $tables,
            'counts' => $counts,
            'php_version' => PHP_VERSION,
            'os' => PHP_OS
        ]);
        exit;
    }
    
    if ($action === 'check_user') {
        $hts_id = $_GET['hts_id'] ?? null;
        $vh_number = $_GET['vh_number'] ?? null;
        
        $result = [];
        
        if ($hts_id) {
            $stmt = $pdo->prepare("SELECT id, name, email, hts_id, department_id, is_active, is_first_login FROM facultiesil WHERE hts_id = ?");
            $stmt->execute([$hts_id]);
            $result['faculty'] = $stmt->fetch();
        }
        
        if ($vh_number) {
            $stmt = $pdo->prepare("SELECT id, name, email, vh_number, department_id, is_active, is_first_login FROM studentsil WHERE vh_number = ?");
            $stmt->execute([$vh_number]);
            $result['student'] = $stmt->fetch();
        }
        
        echo json_encode([
            'status' => 'success',
            'query' => ['hts_id' => $hts_id, 'vh_number' => $vh_number],
            'result' => $result
        ]);
        exit;
    }
    
    if ($action === 'read_log') {
        $api_log_path = __DIR__ . '/logs/api_trace.log';
        $error_log_path = __DIR__ . '/logs/dept_errors.log';
        
        $api_log = file_exists($api_log_path) ? array_slice(explode("\n", file_get_contents($api_log_path)), -30) : 'File not found';
        $error_log = file_exists($error_log_path) ? array_slice(explode("\n", file_get_contents($error_log_path)), -30) : 'File not found';
        
        echo json_encode([
            'status' => 'success',
            'api_trace_log' => $api_log,
            'dept_errors_log' => $error_log
        ]);
        exit;
    }
    
    if ($action === 'test_stats') {
        $student_id = $_GET['student_id'] ?? 2;
        $user_type = $_GET['user_type'] ?? 'FACULTY';
        
        $profStmt = $pdo->prepare("SELECT f.name, f.hts_id as roll, f.email, f.profile_photo, d.name as department, 
                                         'Faculty' as academicYear, '' as semester, f.mobile_number, f.created_at as join_date,
                                         f.dob, f.section as section, f.resume_link, f.github_link, f.linkedin_link, f.portfolio_link 
                                   FROM facultiesil f 
                                   LEFT JOIN departmentsil d ON f.department_id = d.id 
                                   WHERE f.id = ?");
        $profStmt->execute([$student_id]);
        $profile = $profStmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'status' => 'success',
            'tested_student_id' => $student_id,
            'tested_user_type' => $user_type,
            'profile_found' => (bool)$profile,
            'profile_data' => $profile
        ]);
        exit;
    }
    
    if ($action === 'view_file') {
        $file = $_GET['file'] ?? '';
        // Prevent path traversal
        $file = str_replace(['..', '\\'], ['', '/'], $file);
        $filePath = __DIR__ . '/' . $file;
        
        if (file_exists($filePath) && is_file($filePath)) {
            echo json_encode([
                'status' => 'success',
                'file' => $file,
                'content' => file_get_contents($filePath)
            ]);
        } else {
            echo json_encode([
                'status' => 'error',
                'message' => 'File not found or invalid: ' . $filePath
            ]);
        }
        exit;
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ]);
}
?>
