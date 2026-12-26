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
$lab_id = $_POST['lab_id'] ?? null;
$equipment_name = $_POST['equipment_name'] ?? null;
$equipment_description = $_POST['equipment_description'] ?? null;
$equipment_specifications = $_POST['equipment_specifications'] ?? null;
$equipment_image = $_POST['equipment_image'] ?? null;

if (empty($_POST) && empty($_FILES)) {
    $input = json_decode(file_get_contents("php://input"), true);
    if ($input) {
        $lab_id = $input['lab_id'] ?? null;
        $equipment_name = $input['equipment_name'] ?? null;
        $equipment_description = $input['equipment_description'] ?? null;
        $equipment_specifications = $input['equipment_specifications'] ?? null;
        $equipment_image = $input['equipment_image'] ?? null;
    }
}

if (!$lab_id || !$equipment_name) {
    echo json_encode(["status" => "error", "message" => "lab_id and equipment_name are required"]);
    exit;
}

// Handle file upload if sent
if (isset($_FILES['equipment_image']) && $_FILES['equipment_image']['error'] === UPLOAD_ERR_OK) {
    $targetDir = "../../uploads/equipments/";
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0777, true);
    }
    $file = $_FILES['equipment_image'];
    $fileExt = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = "equip_" . $lab_id . "_" . time() . "_" . uniqid() . "." . $fileExt;
    $targetPath = $targetDir . $fileName;
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        $equipment_image = "/uploads/equipments/" . $fileName;
    }
}

try {
    // Verify lab exists
    $checkLab = $pdo->prepare("SELECT id FROM lab_masteril WHERE id = ?");
    $checkLab->execute([$lab_id]);
    if (!$checkLab->fetchColumn()) {
        echo json_encode(["status" => "error", "message" => "Laboratory not found"]);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO lab_equipmentil (lab_id, equipment_name, equipment_image, equipment_description, equipment_specifications) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([
        $lab_id,
        $equipment_name,
        $equipment_image,
        $equipment_description,
        $equipment_specifications
    ]);

    $newId = $pdo->lastInsertId();
    echo json_encode([
        "status" => "success",
        "message" => "Equipment added successfully",
        "id" => $newId,
        "equipment_image" => $equipment_image
    ]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
