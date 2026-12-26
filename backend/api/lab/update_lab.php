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
$id = $_POST['id'] ?? null;
$lab_name = $_POST['lab_name'] ?? null;
$capacity = $_POST['capacity'] ?? null;
$icon_name = $_POST['icon_name'] ?? null;
$status = $_POST['status'] ?? null;
$lab_description = $_POST['lab_description'] ?? null;
$lab_category = $_POST['lab_category'] ?? null;
$lab_cover_image = $_POST['lab_cover_image'] ?? null;

if (empty($_POST) && empty($_FILES)) {
    $input = json_decode(file_get_contents("php://input"), true);
    if ($input) {
        $id = $input['id'] ?? null;
        $lab_name = $input['lab_name'] ?? null;
        $capacity = $input['capacity'] ?? null;
        $icon_name = $input['icon_name'] ?? null;
        $status = $input['status'] ?? null;
        $lab_description = $input['lab_description'] ?? null;
        $lab_category = $input['lab_category'] ?? null;
        $lab_cover_image = $input['lab_cover_image'] ?? null;
    }
}

if (!$id) {
    echo json_encode(["status" => "error", "message" => "lab id is required"]);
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
    $fileName = "lab_" . $id . "_" . time() . "." . $fileExt;
    $targetPath = $targetDir . $fileName;
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        $lab_cover_image = "/uploads/labs/" . $fileName;
    }
}

try {
    // Check if lab exists
    $checkStmt = $pdo->prepare("SELECT * FROM lab_masteril WHERE id = ?");
    $checkStmt->execute([$id]);
    $lab = $checkStmt->fetch();

    if (!$lab) {
        echo json_encode(["status" => "error", "message" => "Laboratory not found"]);
        exit;
    }

    // Build update query dynamically
    $updates = [];
    $params = [];

    if ($lab_name !== null) {
        $updates[] = "lab_name = ?";
        $params[] = $lab_name;
    }
    if ($capacity !== null) {
        $updates[] = "capacity = ?";
        $params[] = $capacity;
    }
    if ($icon_name !== null) {
        $updates[] = "icon_name = ?";
        $params[] = $icon_name;
    }
    if ($status !== null) {
        $updates[] = "status = ?";
        $params[] = $status;
    }
    if ($lab_description !== null) {
        $updates[] = "lab_description = ?";
        $params[] = $lab_description;
    }
    if ($lab_category !== null) {
        $updates[] = "lab_category = ?";
        $params[] = $lab_category;
    }
    if ($lab_cover_image !== null) {
        $updates[] = "lab_cover_image = ?";
        $params[] = $lab_cover_image;
    }

    if (empty($updates)) {
        echo json_encode(["status" => "success", "message" => "No changes detected"]);
        exit;
    }

    $params[] = $id;
    $sql = "UPDATE lab_masteril SET " . implode(", ", $updates) . " WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(["status" => "success", "message" => "Laboratory updated successfully"]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
