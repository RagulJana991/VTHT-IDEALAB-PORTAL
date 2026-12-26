<?php
// backend/api/utils/delete_all_students.php
// Utility to delete all student and faculty data from database tables.

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

require_once __DIR__ . '/../../config/db.php';

try {
    // Disable foreign key checks temporarily to allow clean deletes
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
        'school_users',
        'facultiesil',
        'studentsil'
    ];

    $results = [];
    foreach ($tables as $table) {
        $escaped_table = str_replace('`', '', $table);
        $stmt = $pdo->query("SHOW TABLES LIKE '{$escaped_table}'");
        if ($stmt->fetch()) {
            // Count rows before delete
            $countStmt = $pdo->query("SELECT COUNT(*) FROM `{$escaped_table}`");
            $countBefore = (int)$countStmt->fetchColumn();
            
            // Delete all records and reset auto-increment
            $pdo->exec("DELETE FROM `{$escaped_table}` WHERE 1");
            $pdo->exec("ALTER TABLE `{$escaped_table}` AUTO_INCREMENT = 1");
            
            $results[$table] = [
                'deleted_records' => $countBefore,
                'status' => 'cleared'
            ];
        } else {
            $results[$table] = [
                'status' => 'table_not_found'
            ];
        }
    }

    // Re-enable foreign key checks
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

    echo json_encode([
        'status' => 'success',
        'message' => 'All student and faculty data deleted successfully from the database tables.',
        'details' => $results
    ], JSON_PRETTY_PRINT);

} catch (Exception $e) {
    // Ensure foreign key checks are re-enabled even on failure
    try {
        $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");
    } catch (Exception $secEx) {
        // Ignore secondary errors
    }
    
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to delete student and faculty data: ' . $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
