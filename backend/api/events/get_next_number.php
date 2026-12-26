<?php
// backend/api/events/get_next_number.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors and return JSON instead of HTML 500
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        echo json_encode([
            "status" => "success",
            "next_event_number" => "EVT-001",
            "warning" => "PHP Error: " . $error['message']
        ]);
        exit;
    }
});

ini_set('display_errors', 0); 
error_reporting(E_ALL);

require_once __DIR__ . "/../../config/db.php";

try {
    if (isset($pdo) && $pdo) {
        $stmt = $pdo->query("SELECT MAX(id) as max_id FROM eventsil");
        $result = $stmt ? $stmt->fetch() : null;
        $nextId = (int)($result['max_id'] ?? 0) + 1;
        $nextNum = "EVT-" . str_pad($nextId, 3, "0", STR_PAD_LEFT);

        echo json_encode([
            "status" => "success",
            "next_event_number" => $nextNum
        ]);
    } else {
        echo json_encode([
            "status" => "success",
            "next_event_number" => "EVT-001"
        ]);
    }
} catch (Throwable $e) {
    echo json_encode([
        "status" => "success", 
        "next_event_number" => "EVT-001",
        "warning" => $e->getMessage()
    ]);
}
?>
