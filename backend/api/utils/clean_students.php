<?php
// c:\xampp\htdocs\AICTE  NEW\backend\api\utils\clean_students.php
declare(strict_types=1);

require_once __DIR__ . '/../../config/db.php';

try {
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");

    $tables = [
        'student_biometric_credentials',
        'student_skillsil',
        'registrationsil',
        'lab_access_requestsil',
        'issued_certificatesil',
        'feedbackil',
        'certificate_recordsil',
        'attendanceil',
        'studentsil'
    ];

    $results = [];
    foreach ($tables as $table) {
        $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($stmt->fetch()) {
            $countStmt = $pdo->query("SELECT COUNT(*) FROM `$table`");
            $countBefore = (int)$countStmt->fetchColumn();
            
            $pdo->exec("DELETE FROM `$table` WHERE 1");
            $pdo->exec("ALTER TABLE `$table` AUTO_INCREMENT = 1");
            
            $results[$table] = [
                'deleted_records' => $countBefore,
                'status' => 'cleared'
            ];
        }
    }

    // Delete only student users from school_users table
    $stmt = $pdo->query("SHOW TABLES LIKE 'school_users'");
    if ($stmt->fetch()) {
        $countStmt = $pdo->query("SELECT COUNT(*) FROM school_users WHERE user_type = 'STUDENT'");
        $countBefore = (int)$countStmt->fetchColumn();
        
        $pdo->exec("DELETE FROM school_users WHERE user_type = 'STUDENT'");
        
        $results['school_users_students'] = [
            'deleted_records' => $countBefore,
            'status' => 'cleared'
        ];
    }

    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

    echo json_encode([
        'status' => 'success',
        'message' => 'All student records deleted successfully from the database tables.',
        'details' => $results
    ], JSON_PRETTY_PRINT);

} catch (Exception $e) {
    try {
        $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");
    } catch (Exception $ex) {}
    
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
