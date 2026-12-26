<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";
require_once "../../utils/cache.php";

try {
    $departments = CacheEngine::remember('departments_list', 3600, function() use ($pdo) {
        $stmt = $pdo->query("SELECT id, name, code FROM departmentsil ORDER BY id ASC");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    });
    
    // Send browser HTTP caching headers
    header("Cache-Control: public, max-age=300");
    
    echo json_encode([
        "status" => "success",
        "data" => $departments
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}
?>
