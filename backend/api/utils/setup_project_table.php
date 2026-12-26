<?php
require_once __DIR__ . "/../../config/db.php";

try {
    $sql = "CREATE TABLE IF NOT EXISTS project_submissionsil (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id BIGINT(20) NOT NULL,
        user_type ENUM('INSTITUTIONAL', 'SCHOOL') DEFAULT 'INSTITUTIONAL',
        student_name VARCHAR(255) NOT NULL,
        vh_number VARCHAR(50) NOT NULL,
        dept_name VARCHAR(100) NOT NULL,
        academic_year VARCHAR(50) NOT NULL,
        mobile VARCHAR(15) NOT NULL,
        email VARCHAR(255) NOT NULL,
        project_title VARCHAR(255) NOT NULL,
        project_objective TEXT DEFAULT NULL,
        description TEXT NOT NULL,
        project_outcomes TEXT DEFAULT NULL,
        project_applications TEXT DEFAULT NULL,
        domain VARCHAR(100) NOT NULL,
        lab_type VARCHAR(100) NOT NULL,
        team_size INT DEFAULT 1,
        team_members TEXT, -- JSON array of objects [{name, vh}]
        has_faculty TINYINT(1) DEFAULT 0,
        faculty_name VARCHAR(255) DEFAULT NULL,
        github_link VARCHAR(255) DEFAULT NULL,
        drive_link VARCHAR(255) DEFAULT NULL,
        supporting_doc VARCHAR(255) DEFAULT NULL,
        status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
        admin_remarks TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";

    $pdo->exec($sql);
    echo "Table 'project_submissionsil' created successfully.\n";

} catch (PDOException $e) {
    die("Error creating table: " . $e->getMessage() . "\n");
}
?>
