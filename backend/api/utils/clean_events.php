<?php
// c:\xampp\htdocs\AICTE  NEW\backend\api\utils\clean_events.php
declare(strict_types=1);

require_once __DIR__ . '/../../config/db.php';

try {
    $pdo->exec("SET FOREIGN_KEY_CHECKS = 0;");

    $tables = [
        'event_evidenceil',
        'event_expensesil',
        'reportsil',
        'skill_eventsil',
        'eventsil'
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

    $pdo->exec("SET FOREIGN_KEY_CHECKS = 1;");

    echo json_encode([
        'status' => 'success',
        'message' => 'All event records deleted successfully from the database tables.',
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
