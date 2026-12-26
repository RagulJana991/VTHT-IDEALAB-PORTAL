<?php
require_once __DIR__ . "/../../config/db.php";

echo "<h2>AICTE IDEA Lab - Setup Missing Tables</h2>";

try {
    // 1. Create admins table
    $createAdminsSql = "CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        hts_id VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) DEFAULT NULL,
        is_first_login TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    
    $pdo->exec($createAdminsSql);
    echo "✅ Table 'admins' ready.<br>";

    // 2. Seed default admin if none exists
    $checkAdmin = $pdo->query("SELECT COUNT(*) FROM admins");
    if ($checkAdmin->fetchColumn() == 0) {
        $insertAdmin = $pdo->prepare("INSERT INTO admins (hts_id, email, password, is_first_login) VALUES (?, ?, ?, ?)");
        // Note: For first login, password check matches the hts_id (HTS00001)
        $insertAdmin->execute(['HTS00001', 'admin@idealab.org', null, 1]);
        echo "✅ Default admin account seeded.<br>";
        echo "👉 <b>HTS ID:</b> HTS00001<br>";
        echo "👉 <b>Default Password:</b> HTS00001 (You will be prompted to change it upon first login)<br>";
    } else {
        echo "ℹ️ Admin table already populated.<br>";
    }

    // 3. Create school_users table
    $createSchoolUsersSql = "CREATE TABLE IF NOT EXISTS school_users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_type ENUM('STUDENT', 'TEACHER') NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        gender VARCHAR(50),
        school_name VARCHAR(255) NOT NULL,
        roll_no_id VARCHAR(100),
        class_grade VARCHAR(50),
        designation VARCHAR(100),
        specialization VARCHAR(100),
        parent_name VARCHAR(255),
        contact_no VARCHAR(20) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        city VARCHAR(100),
        experience_years INT DEFAULT 0,
        password VARCHAR(255) NOT NULL,
        aicte_id VARCHAR(50) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";

    // 4. Create student_biometric_credentials table
    $createBiometricCredentialsSql = "CREATE TABLE IF NOT EXISTS student_biometric_credentials (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id BIGINT(20) NOT NULL,
        credential_id VARCHAR(255) NOT NULL UNIQUE,
        public_key TEXT NOT NULL,
        sign_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES studentsil(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    
    $pdo->exec($createBiometricCredentialsSql);
    echo "✅ Table 'student_biometric_credentials' ready.<br>";

    // 5. Create faculty_biometric_credentials table
    $createFacultyBiometricCredentialsSql = "CREATE TABLE IF NOT EXISTS faculty_biometric_credentials (
        id INT AUTO_INCREMENT PRIMARY KEY,
        faculty_id BIGINT(20) NOT NULL,
        credential_id VARCHAR(255) NOT NULL UNIQUE,
        public_key TEXT NOT NULL,
        sign_count INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (faculty_id) REFERENCES facultiesil(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    
    $pdo->exec($createFacultyBiometricCredentialsSql);
    echo "✅ Table 'faculty_biometric_credentials' ready.<br>";

    echo "<br><b>Database configuration setup complete!</b>";

} catch (Exception $e) {
    echo "❌ Error during setup: " . $e->getMessage();
}
?>
