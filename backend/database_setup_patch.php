<?php
// backend/database_setup_patch.php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/config/db.php";

$log = [];
$errors = [];

function tableExists($pdo, $table) {
    try {
        $result = $pdo->query("SHOW TABLES LIKE " . $pdo->quote($table));
        return $result && $result->rowCount() > 0;
    } catch (Throwable $e) {
        return false;
    }
}

// 1. Table: portal_studentsil
if (tableExists($pdo, 'portal_studentsil')) {
    $log[] = "Table 'portal_studentsil' already exists.";
} else {
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `portal_studentsil` (
              `id` bigint(20) NOT NULL AUTO_INCREMENT,
              `student_name` varchar(255) NOT NULL,
              `roll_number` varchar(50) NOT NULL,
              `register_number` varchar(50) DEFAULT NULL,
              `department_id` int(11) NOT NULL,
              `academic_year_id` int(11) NOT NULL,
              `section_id` int(11) DEFAULT 1,
              `student_type_id` int(11) DEFAULT 1,
              `created_at` timestamp NULL DEFAULT current_timestamp(),
              PRIMARY KEY (`id`),
              KEY `department_id` (`department_id`),
              KEY `academic_year_id` (`academic_year_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
        ");
        $log[] = "Table 'portal_studentsil' created successfully.";
    } catch (Throwable $e) {
        $errors[] = "portal_studentsil: " . $e->getMessage();
    }
}

// 2. Table: event_email_logs
if (tableExists($pdo, 'event_email_logs')) {
    $log[] = "Table 'event_email_logs' already exists.";
    // Ensure email, attempts, last_error columns exist
    try {
        $stmtC = $pdo->query("SHOW COLUMNS FROM event_email_logs LIKE 'email'");
        if (!$stmtC || !$stmtC->fetch()) {
            $pdo->exec("ALTER TABLE event_email_logs ADD COLUMN `email` varchar(255) NOT NULL AFTER `student_id`");
            $log[] = "Added 'email' column to 'event_email_logs'.";
        }
    } catch (Throwable $e) {}

    try {
        $stmtC = $pdo->query("SHOW COLUMNS FROM event_email_logs LIKE 'attempts'");
        if (!$stmtC || !$stmtC->fetch()) {
            $pdo->exec("ALTER TABLE event_email_logs ADD COLUMN `attempts` int(11) DEFAULT 0 AFTER `status`");
            $log[] = "Added 'attempts' column to 'event_email_logs'.";
        }
    } catch (Throwable $e) {}

    try {
        $stmtC = $pdo->query("SHOW COLUMNS FROM event_email_logs LIKE 'last_error'");
        if (!$stmtC || !$stmtC->fetch()) {
            $pdo->exec("ALTER TABLE event_email_logs ADD COLUMN `last_error` text DEFAULT NULL AFTER `attempts`");
            $log[] = "Added 'last_error' column to 'event_email_logs'.";
        }
    } catch (Throwable $e) {}

} else {
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `event_email_logs` (
              `id` bigint(20) NOT NULL AUTO_INCREMENT,
              `event_id` int(11) NOT NULL,
              `student_id` bigint(20) DEFAULT NULL,
              `email` varchar(255) NOT NULL,
              `status` enum('PENDING','SENT','FAILED','BOUNCED') DEFAULT 'PENDING',
              `attempts` int(11) DEFAULT 0,
              `last_error` text DEFAULT NULL,
              `sent_at` datetime DEFAULT NULL,
              `created_at` timestamp NULL DEFAULT current_timestamp(),
              PRIMARY KEY (`id`),
              UNIQUE KEY `event_student` (`event_id`, `student_id`),
              KEY `status` (`status`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
        ");
        $log[] = "Table 'event_email_logs' created successfully.";
    } catch (Throwable $e) {
        $errors[] = "event_email_logs: " . $e->getMessage();
    }
}

// 3. Table: event_registration_tokens
if (tableExists($pdo, 'event_registration_tokens')) {
    $log[] = "Table 'event_registration_tokens' already exists.";
    try {
        $pdo->exec("ALTER TABLE event_registration_tokens MODIFY COLUMN `expires_at` datetime DEFAULT NULL");
    } catch (Throwable $e) {}
} else {
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `event_registration_tokens` (
              `id` bigint(20) NOT NULL AUTO_INCREMENT,
              `event_id` int(11) NOT NULL,
              `student_id` bigint(20) NOT NULL,
              `token_hash` varchar(64) NOT NULL,
              `used_at` datetime DEFAULT NULL,
              `expires_at` datetime NOT NULL,
              `created_at` timestamp NULL DEFAULT current_timestamp(),
              PRIMARY KEY (`id`),
              UNIQUE KEY `token_hash` (`token_hash`),
              KEY `event_student` (`event_id`, `student_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
        ");
        $log[] = "Table 'event_registration_tokens' created successfully.";
    } catch (Throwable $e) {
        $errors[] = "event_registration_tokens: " . $e->getMessage();
    }
}

// 4. Ensure eventsil status column
try {
    $stmt = $pdo->query("SHOW COLUMNS FROM eventsil LIKE 'status'");
    $col = $stmt ? $stmt->fetch() : null;
    if (!$col) {
        $pdo->exec("ALTER TABLE eventsil ADD COLUMN `status` enum('DRAFT','Registration Open','LIVE','Completed','Archived') DEFAULT 'DRAFT'");
        $log[] = "Added 'status' column to 'eventsil'.";
    } else {
        $log[] = "Column 'status' already exists in 'eventsil'.";
    }
} catch (Throwable $e) {
    $errors[] = "eventsil.status: " . $e->getMessage();
}

// 5. Ensure attendanceil remarks column
try {
    $stmt = $pdo->query("SHOW COLUMNS FROM attendanceil LIKE 'remarks'");
    $col = $stmt ? $stmt->fetch() : null;
    if (!$col) {
        $pdo->exec("ALTER TABLE attendanceil ADD COLUMN `remarks` text DEFAULT NULL");
        $log[] = "Added 'remarks' column to 'attendanceil'.";
    } else {
        $log[] = "Column 'remarks' already exists in 'attendanceil'.";
    }
} catch (Throwable $e) {
    $errors[] = "attendanceil.remarks: " . $e->getMessage();
}

// 7. Tables for IDEA Lab Vlogs: vlogsil, vlog_likes, vlog_comments
try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `vlogsil` (
          `id` int(11) NOT NULL AUTO_INCREMENT,
          `title` varchar(255) NOT NULL,
          `caption` text DEFAULT NULL,
          `video_url` varchar(500) NOT NULL,
          `video_type` varchar(50) DEFAULT 'file',
          `thumbnail_url` varchar(500) DEFAULT NULL,
          `duration` varchar(50) DEFAULT NULL,
          `display_order` int(11) DEFAULT 0,
          `is_active` tinyint(1) DEFAULT 1,
          `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    ");
    $log[] = "Verified/Created table 'vlogsil'.";
} catch (Throwable $e) {
    $errors[] = "vlogsil: " . $e->getMessage();
}

try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `vlog_likes` (
          `id` int(11) NOT NULL AUTO_INCREMENT,
          `vlog_id` int(11) NOT NULL,
          `user_identifier` varchar(100) NOT NULL,
          `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          KEY `idx_vlog_likes_vlog_id` (`vlog_id`),
          KEY `idx_vlog_likes_user` (`user_identifier`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    ");
    $log[] = "Verified/Created table 'vlog_likes'.";
} catch (Throwable $e) {
    $errors[] = "vlog_likes: " . $e->getMessage();
}

try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `vlog_comments` (
          `id` int(11) NOT NULL AUTO_INCREMENT,
          `vlog_id` int(11) NOT NULL,
          `author_name` varchar(100) NOT NULL,
          `comment_text` text NOT NULL,
          `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          KEY `idx_vlog_comments_vlog_id` (`vlog_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8;
    ");
    $log[] = "Verified/Created table 'vlog_comments'.";
} catch (Throwable $e) {
    $errors[] = "vlog_comments: " . $e->getMessage();
}

if (empty($errors)) {
    echo json_encode([
        "status" => "success",
        "message" => "Database schema verification complete.",
        "log" => $log
    ], JSON_PRETTY_PRINT);
} else {
    echo json_encode([
        "status" => "warning",
        "message" => "Some schema operations require phpMyAdmin or additional privileges.",
        "log" => $log,
        "permission_errors" => $errors,
        "solution" => "Run backend/patch.sql in phpMyAdmin or check ALL PRIVILEGES for cPanel MySQL user velhight_aicteid."
    ], JSON_PRETTY_PRINT);
}
?>
