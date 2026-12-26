<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");
require_once "../../config/db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["status" => "error", "message" => "Only POST method is allowed"]);
    exit;
}

// Support both form-data and raw JSON input
$lab_name = $_POST['lab_name'] ?? null;
$capacity = $_POST['capacity'] ?? 30;
$icon_name = $_POST['icon_name'] ?? 'flask';
$status = $_POST['status'] ?? 'Available';
$lab_description = $_POST['lab_description'] ?? null;
$lab_cover_image = $_POST['lab_cover_image'] ?? null;
$lab_category = $_POST['lab_category'] ?? 'Laboratory';

if (empty($_POST) && empty($_FILES)) {
    $input = json_decode(file_get_contents("php://input"), true);
    if ($input) {
        $lab_name = $input['lab_name'] ?? null;
        $capacity = $input['capacity'] ?? 30;
        $icon_name = $input['icon_name'] ?? 'flask';
        $status = $input['status'] ?? 'Available';
        $lab_description = $input['lab_description'] ?? null;
        $lab_cover_image = $input['lab_cover_image'] ?? null;
        $lab_category = $input['lab_category'] ?? 'Laboratory';
    }
}

if (!$lab_name) {
    echo json_encode(["status" => "error", "message" => "lab_name is required"]);
    exit;
}

// Handle file upload if sent
if (isset($_FILES['cover_image']) && $_FILES['cover_image']['error'] === UPLOAD_ERR_OK) {
    $targetDir = "../../uploads/labs/";
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0777, true);
    }
    $file = $_FILES['cover_image'];
    $fileExt = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = "lab_new_" . time() . "_" . uniqid() . "." . $fileExt;
    $targetPath = $targetDir . $fileName;
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        $lab_cover_image = "/uploads/labs/" . $fileName;
    }
}

try {
    $stmt = $pdo->prepare("INSERT INTO lab_masteril (lab_name, capacity, icon_name, status, lab_description, lab_cover_image, lab_category) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([
        $lab_name,
        $capacity,
        $icon_name,
        $status,
        $lab_description,
        $lab_cover_image,
        $lab_category
    ]);

    $newId = $pdo->lastInsertId();
    echo json_encode([
        "status" => "success",
        "message" => "Laboratory created successfully",
        "id" => $newId,
        "lab_cover_image" => $lab_cover_image
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
