<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

require_once __DIR__ . '/../../config/db.php';

try {
    // Fetch all awards from event_awards, joining with eventsil for name
    $query = "
        SELECT ea.*, e.event_name 
        FROM event_awards ea
        LEFT JOIN eventsil e ON ea.event_id = e.id
        ORDER BY ea.created_at DESC
    ";
    
    $stmt = $pdo->query($query);
    $awards = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "data" => $awards
    ]);
} catch (PDOException $e) {
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch event awards: " . $e->getMessage()
    ]);
}
?>
