<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/db.php";

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["status" => "error", "message" => "Only POST method is allowed"]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);
$id = $_POST['id'] ?? $input['id'] ?? null;

if (!$id) {
    echo json_encode(["status" => "error", "message" => "Photo ID is required"]);
    exit;
}

try {
    // Fetch photo url to delete file
    $stmt = $pdo->prepare("SELECT photo_url FROM lab_geotag_photosil WHERE id = ?");
    $stmt->execute([$id]);
    $photo = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($photo && !empty($photo['photo_url'])) {
        $filePath = __DIR__ . "/../../" . ltrim($photo['photo_url'], '/');
        if (file_exists($filePath) && is_file($filePath)) {
            @unlink($filePath);
        }
    }

    $del = $pdo->prepare("DELETE FROM lab_geotag_photosil WHERE id = ?");
    $del->execute([$id]);

    echo json_encode(["status" => "success", "message" => "Geo tag photo deleted successfully."]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}

