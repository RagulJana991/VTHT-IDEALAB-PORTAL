<?php
require_once "../../config/db.php";

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

try {
    $stmt = $pdo->query("SELECT DISTINCT event_type FROM eventsil WHERE event_type IS NOT NULL AND event_type != ''");
    $types = $stmt->fetchAll(PDO::FETCH_COLUMN);

    echo json_encode([
        "status" => "success",
        "data" => $types
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
