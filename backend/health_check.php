<?php
/**
 * AICTE website project - Backend Health Checker
 * Verifies system configuration, database connection, tables, and folder permissions.
 */

// Define color constants for console output if run via CLI
define('COLOR_RESET', "\033[0m");
define('COLOR_GREEN', "\033[32m");
define('COLOR_RED', "\033[31m");
define('COLOR_YELLOW', "\033[33m");
define('COLOR_CYAN', "\033[36m");

$is_cli = (php_sapi_name() === 'cli');

function log_status($label, $status, $message = '') {
    global $is_cli;
    
    if ($status === 'OK') {
        $status_text = $is_cli ? (COLOR_GREEN . "[ OK ]" . COLOR_RESET) : "<span style='color:green;font-weight:bold;'>[ OK ]</span>";
    } elseif ($status === 'WARNING') {
        $status_text = $is_cli ? (COLOR_YELLOW . "[WARN]" . COLOR_RESET) : "<span style='color:orange;font-weight:bold;'>[WARN]</span>";
    } else {
        $status_text = $is_cli ? (COLOR_RED . "[FAIL]" . COLOR_RESET) : "<span style='color:red;font-weight:bold;'>[FAIL]</span>";
    }
    
    if ($is_cli) {
        printf("%-35s %s %s\n", $label, $status_text, $message);
    } else {
        echo "<tr>
                <td style='padding:8px; border-bottom:1px solid #ddd;'>$label</td>
                <td style='padding:8px; border-bottom:1px solid #ddd;'>$status_text</td>
                <td style='padding:8px; border-bottom:1px solid #ddd;'>$message</td>
              </tr>";
    }
}

if (!$is_cli) {
    echo "<!DOCTYPE html>
    <html>
    <head>
        <title>Backend Health Diagnostics</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 900px; margin: 40px auto; padding: 0 20px; background-color: #f9f9f9; color: #333; }
            h1 { color: #1a73e8; border-bottom: 2px solid #1a73e8; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-top: 20px; }
            th { background: #f1f3f4; padding: 12px 8px; text-align: left; border-bottom: 2px solid #ddd; }
        </style>
    </head>
    <body>
        <h1>Backend Health Diagnostics</h1>
        <table>
            <thead>
                <tr>
                    <th>Component / Check</th>
                    <th>Status</th>
                    <th>Details</th>
                </tr>
            </thead>
            <tbody>";
} else {
    echo COLOR_CYAN . "=== Backend Health Diagnostics ===" . COLOR_RESET . "\n\n";
}

$all_ok = true;

// 1. PHP Version
if (version_compare(PHP_VERSION, '7.4.0', '>=')) {
    log_status("PHP Version", "OK", PHP_VERSION);
} else {
    log_status("PHP Version", "WARNING", PHP_VERSION . " (Recommended: >= 7.4.0)");
}

// 2. Required PHP Extensions
$extensions = ['pdo', 'pdo_mysql', 'gd', 'curl', 'mbstring', 'json'];
foreach ($extensions as $ext) {
    if (extension_loaded($ext)) {
        log_status("Extension: $ext", "OK", "Loaded");
    } else {
        log_status("Extension: $ext", "FAIL", "Missing from PHP configuration!");
        $all_ok = false;
    }
}

// 3. Check configuration files presence
$db_config_file = __DIR__ . '/config/db.php';
if (file_exists($db_config_file)) {
    log_status("Database Config File", "OK", "Found at backend/config/db.php");
    
    // 4. Try Database connection
    try {
        require_once $db_config_file;
        if (isset($pdo) && $pdo instanceof PDO) {
            log_status("Database Connection", "OK", "Successfully connected using PDO");
            
            // 5. Check Table schema & existence
            $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
            $keyTables = ['studentsil', 'facultiesil', 'departmentsil', 'admins', 'school_users', 'project_submissionsil'];
            
            foreach ($keyTables as $table) {
                if (in_array($table, $tables)) {
                    $count = $pdo->query("SELECT COUNT(*) FROM `$table`")->fetchColumn();
                    $columnsInfo = "";
                    if ($table === 'project_submissionsil') {
                        $cols = $pdo->query("DESCRIBE `$table`")->fetchAll(PDO::FETCH_ASSOC);
                        $colNames = array_map(function($c) { return $c['Field']; }, $cols);
                        $columnsInfo = " - Columns: " . implode(', ', $colNames);
                    }
                    log_status("Table: $table", "OK", "Exists ($count rows)" . $columnsInfo);
                } else {
                    log_status("Table: $table", "FAIL", "Table not found in schema!");
                    $all_ok = false;
                }
            }
        } else {
            log_status("Database Connection", "FAIL", "\$pdo variable not initialized in config");
            $all_ok = false;
        }
    } catch (Exception $e) {
        log_status("Database Connection", "FAIL", $e->getMessage());
        $all_ok = false;
    }
} else {
    log_status("Database Config File", "FAIL", "Missing backend/config/db.php");
    $all_ok = false;
}

// 6. Check writable directories
$write_dirs = [
    'logs' => 'Logs directory',
    'uploads' => 'Backend Uploads directory',
    '../uploads' => 'Root Uploads directory'
];

foreach ($write_dirs as $path => $desc) {
    $full_path = __DIR__ . '/' . $path;
    if (is_dir($full_path)) {
        // Try to write a temp file
        $temp_file = $full_path . '/.healthcheck_temp';
        if (@file_put_contents($temp_file, 'test') !== false) {
            @unlink($temp_file);
            log_status($desc, "OK", "Exists & Writable");
        } else {
            log_status($desc, "FAIL", "Exists but not writable (Check permissions)");
            $all_ok = false;
        }
    } else {
        log_status($desc, "WARNING", "Directory does not exist at " . realpath($full_path));
    }
}

// 6.5 Check project API folder and file permissions
$project_dir = __DIR__ . '/api/project';
$list_file = $project_dir . '/list.php';

if (is_dir($project_dir)) {
    $dir_perms = substr(sprintf('%o', fileperms($project_dir)), -4);
    log_status("Project API Directory Perms", ($dir_perms === '0777' ? 'FAIL' : 'OK'), "Permissions: $dir_perms (Should not be 0777)");
} else {
    log_status("Project API Directory Perms", "FAIL", "Directory not found");
}

if (file_exists($list_file)) {
    $file_perms = substr(sprintf('%o', fileperms($list_file)), -4);
    log_status("list.php File Perms", ($file_perms === '0777' ? 'FAIL' : 'OK'), "Permissions: $file_perms (Should not be 0777)");
} else {
    log_status("list.php File Perms", "FAIL", "File not found");
}

// 7. Check Log File Errors
$log_file = __DIR__ . '/logs/dept_errors.log';
if (file_exists($log_file)) {
    $errors = file_get_contents($log_file);
    $error_lines = explode("\n", trim($errors));
    $recent_errors = array_filter(array_slice($error_lines, -5));
    if (!empty($recent_errors)) {
        log_status("Recent Errors Logged", "WARNING", "Found recent entries in dept_errors.log. Last one: " . end($recent_errors));
    } else {
        log_status("Recent Errors Logged", "OK", "No errors logged recently");
    }
} else {
    log_status("Recent Errors Logged", "OK", "No error log file found (No errors logged)");
}

if (!$is_cli) {
    echo "      </tbody>
        </table>";
    if ($all_ok) {
        echo "<div style='margin-top:20px; padding:15px; background-color:#e6f4ea; color:#137333; border-radius:4px; font-weight:bold;'>
                ✔ Backend health check passed cleanly.
              </div>";
    } else {
        echo "<div style='margin-top:20px; padding:15px; background-color:#fce8e6; color:#c5221f; border-radius:4px; font-weight:bold;'>
                ✘ Backend health check reported failures. Please fix the items marked [FAIL].
              </div>";
    }
    echo "</body>
    </html>";
} else {
    echo "\n";
    if ($all_ok) {
        echo COLOR_GREEN . "✔ Backend health check passed cleanly." . COLOR_RESET . "\n";
    } else {
        echo COLOR_RED . "✘ Backend health check reported failures. Please fix the items marked [FAIL]." . COLOR_RESET . "\n";
    }
}

if ($is_cli) {
    exit($all_ok ? 0 : 1);
} else {
    exit(0);
}
