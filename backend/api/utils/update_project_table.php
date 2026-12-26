<?php
require_once __DIR__ . "/../../config/db.php";

try {
    // Add columns if they do not exist
    $columnsToAdd = [
        "assigned_project_id" => "VARCHAR(100) DEFAULT NULL",
        "assigned_lab" => "VARCHAR(255) DEFAULT NULL",
        "assigned_room" => "VARCHAR(100) DEFAULT NULL",
        "project_outcomes" => "TEXT DEFAULT NULL",
        "project_applications" => "TEXT DEFAULT NULL"
    ];

    foreach ($columnsToAdd as $col => $definition) {
        // Check if column exists
        $stmt = $pdo->query("SHOW COLUMNS FROM project_submissionsil LIKE '$col'");
        if ($stmt->rowCount() == 0) {
            $pdo->exec("ALTER TABLE project_submissionsil ADD $col $definition");
            echo "Column '$col' added successfully.\n";
        } else {
            echo "Column '$col' already exists.\n";
        }
    }
} catch (PDOException $e) {
    die("Error updating table: " . $e->getMessage() . "\n");
}
?>
