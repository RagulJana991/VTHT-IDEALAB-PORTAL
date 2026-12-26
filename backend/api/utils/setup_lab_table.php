<?php
require_once __DIR__ . "/../../config/db.php";

try {
    $sql = "CREATE TABLE IF NOT EXISTS lab_accessil (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id BIGINT(20) NOT NULL,
        project_name VARCHAR(255) NOT NULL,
        lab_type VARCHAR(100) NOT NULL,
        departments TEXT NOT NULL, -- JSON or comma separated
        team_size INT NOT NULL DEFAULT 1,
        team_members TEXT, -- JSON array of objects [{name, vh}]
        start_time DATETIME NOT NULL,
        end_time DATETIME NOT NULL,
        has_faculty_mentor TINYINT(1) DEFAULT 0,
        faculty_mentor_name VARCHAR(255),
        special_equipment TEXT,
        status ENUM('Pending', 'Approved', 'Rejected', 'Cancelled') DEFAULT 'Pending',
        admin_remarks TEXT,
        lab_room VARCHAR(100),
        supervisor VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES studentsil(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";

    $pdo->exec($sql);
    echo "Table 'lab_accessil' created successfully.\n";

} catch (PDOException $e) {
    die("Error creating table: " . $e->getMessage() . "\n");
}
?>
