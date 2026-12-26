<?php
require_once __DIR__ . "/../../config/db.php";

try {
    // 1. Add review_remarks column if not exists
    $stmt = $pdo->query("SHOW COLUMNS FROM project_submissionsil LIKE 'review_remarks'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE project_submissionsil ADD review_remarks TEXT DEFAULT NULL");
        echo "Column 'review_remarks' added to project_submissionsil.\n";
    } else {
        echo "Column 'review_remarks' already exists.\n";
    }

    // 2. Modify status enum to include 'Completed'
    $pdo->exec("ALTER TABLE project_submissionsil MODIFY COLUMN status ENUM('Pending', 'Approved', 'Rejected', 'Completed') DEFAULT 'Pending'");
    echo "Status enum modified to support 'Completed' status.\n";

    // 3. Create completed_projects table
    $sql = "CREATE TABLE IF NOT EXISTS completed_projects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        project_submission_id INT NOT NULL,
        project_title VARCHAR(255) NOT NULL,
        student_name VARCHAR(255) NOT NULL,
        vh_number VARCHAR(50) NOT NULL,
        assigned_project_id VARCHAR(100) NOT NULL,
        assigned_lab VARCHAR(255) NOT NULL,
        assigned_room VARCHAR(100) NOT NULL,
        review_remarks TEXT DEFAULT NULL,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_submission_id) REFERENCES project_submissionsil(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";

    $pdo->exec($sql);
    echo "Table 'completed_projects' verified/created successfully.\n";

} catch (PDOException $e) {
    die("Error updating database: " . $e->getMessage() . "\n");
}
?>
