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

$lab_id = $_POST['lab_id'] ?? null;
$caption = trim($_POST['caption'] ?? '');
$latitude = trim($_POST['latitude'] ?? '');
$longitude = trim($_POST['longitude'] ?? '');
$location_name = trim($_POST['location_name'] ?? '');
$photo_url = trim($_POST['photo_url'] ?? '');

// Handle json body fallback
if (empty($_POST) && empty($_FILES)) {
    $raw = json_decode(file_get_contents("php://input"), true);
    if ($raw) {
        $lab_id = $raw['lab_id'] ?? null;
        $caption = trim($raw['caption'] ?? '');
        $latitude = trim($raw['latitude'] ?? '');
        $longitude = trim($raw['longitude'] ?? '');
        $location_name = trim($raw['location_name'] ?? '');
        $photo_url = trim($raw['photo_url'] ?? '');
    }
}

if (!$lab_id) {
    echo json_encode(["status" => "error", "message" => "lab_id is required."]);
    exit;
}

// Handle file upload
if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
    $targetDir = __DIR__ . "/../../uploads/geotag_photos/";
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0777, true);
    }
    $file = $_FILES['photo'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    if (!in_array($ext, $allowed)) {
        echo json_encode(["status" => "error", "message" => "Only image files (JPG, PNG, WEBP, GIF) are allowed."]);
        exit;
    }
    $fileName = "geotag_" . (int)$lab_id . "_" . time() . "_" . uniqid() . "." . $ext;
    $targetPath = $targetDir . $fileName;
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        $photo_url = "/uploads/geotag_photos/" . $fileName;
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to save uploaded photo."]);
        exit;
    }
}

if (!$photo_url) {
    echo json_encode(["status" => "error", "message" => "Please select a photo to upload."]);
    exit;
}

try {
    // Check lab exists
    $chk = $pdo->prepare("SELECT id, lab_name FROM lab_masteril WHERE id = ?");
    $chk->execute([$lab_id]);
    $lab = $chk->fetch(PDO::FETCH_ASSOC);
    if (!$lab) {
        echo json_encode(["status" => "error", "message" => "Laboratory not found."]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO lab_geotag_photosil (lab_id, photo_url, caption, latitude, longitude, location_name) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $lab_id,
        $photo_url,
        $caption ?: null,
        $latitude ?: null,
        $longitude ?: null,
        $location_name ?: null
    ]);

    $newId = $pdo->lastInsertId();

    $getStmt = $pdo->prepare("SELECT * FROM lab_geotag_photosil WHERE id = ?");
    $getStmt->execute([$newId]);
    $newPhoto = $getStmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "message" => "Geo tag photo uploaded successfully.",
        "data" => $newPhoto
    ]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}

