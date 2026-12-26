<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/db.php";

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

$lab_id = $_GET['lab_id'] ?? null;

if (!$lab_id) {
    echo json_encode(["status" => "error", "message" => "lab_id is required."]);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id, lab_id, photo_url, caption, latitude, longitude, location_name, created_at FROM lab_geotag_photosil WHERE lab_id = ? ORDER BY id DESC");
    $stmt->execute([$lab_id]);
    $photos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "data" => $photos
    ]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}

