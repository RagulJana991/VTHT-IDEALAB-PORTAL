<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

try {
    require_once __DIR__ . "/../../config/db.php";

    if (!isset($pdo)) {
        echo json_encode(["status" => "error", "message" => "DB connection missing"]);
        exit;
    }

    $method = $_SERVER['REQUEST_METHOD'];
    $key = $_GET['key'] ?? 'attendance_security'; // Default key

    if ($method === 'GET') {
        $stmt = $pdo->prepare("SELECT setting_value FROM system_settingsil WHERE setting_key = ?");
        $stmt->execute([$key]);
        $val = $stmt->fetchColumn();
        
        // If not found, check 'advanced_security' as fallback for transition
        if ($val === false) {
            $stmt = $pdo->prepare("SELECT setting_value FROM system_settingsil WHERE setting_key = 'advanced_security'");
            $stmt->execute();
            $val = $stmt->fetchColumn();
        }

        // Default to enabled if not found at all
        $isEnabled = ($val === false || $val === '1');
        echo json_encode(["status" => "success", "enabled" => $isEnabled, "key" => $key]);
    } 
    else if ($method === 'POST') {
        $input = file_get_contents("php://input");
        $data = json_decode($input, true);
        
        $key = $data['key'] ?? 'attendance_security';
        if (!isset($data['enabled'])) {
            echo json_encode(["status" => "error", "message" => "Missing enabled state"]);
            exit;
        }

        $enabled = $data['enabled'] ? '1' : '0';
        
        // Try update first
        $stmt = $pdo->prepare("UPDATE system_settingsil SET setting_value = ? WHERE setting_key = ?");
        $stmt->execute([$enabled, $key]);
        
        if ($stmt->rowCount() == 0) {
            // Check if it exists at all
            $check = $pdo->prepare("SELECT COUNT(*) FROM system_settingsil WHERE setting_key = ?");
            $check->execute([$key]);
            if ($check->fetchColumn() == 0) {
                // Try insert
                $stmt = $pdo->prepare("INSERT INTO system_settingsil (setting_key, setting_value) VALUES (?, ?)");
                $stmt->execute([$key, $enabled]);
            }
        }
        
        echo json_encode(["status" => "success", "enabled" => (bool)$enabled, "key" => $key]);
    }

} catch (Exception $e) {
    // Return a valid JSON even on error, and don't set 500
    echo json_encode([
        "status" => "error",
        "message" => "Database Setup Required: " . $e->getMessage(),
        "enabled" => true // Safe fallback
    ]);
}
?>
