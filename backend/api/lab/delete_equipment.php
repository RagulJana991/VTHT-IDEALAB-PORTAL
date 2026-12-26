<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");
require_once "../../config/db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$id = $_POST['id'] ?? $_GET['id'] ?? null;

if (empty($id)) {
    $input = json_decode(file_get_contents("php://input"), true);
    if ($input) {
        $id = $input['id'] ?? null;
    }
}

if (!$id) {
    echo json_encode(["status" => "error", "message" => "Equipment ID is required"]);
    exit;
}

try {
    // Check if equipment exists
    $checkStmt = $pdo->prepare("SELECT * FROM lab_equipmentil WHERE id = ?");
    $checkStmt->execute([$id]);
    $equipment = $checkStmt->fetch();

    if (!$equipment) {
        echo json_encode(["status" => "error", "message" => "Equipment not found"]);
        exit;
    }

    // Optional: Delete physical image file from disk if it was an uploaded file
    if ($equipment['equipment_image'] && strpos($equipment['equipment_image'], '/uploads/equipments/') === 0) {
        $filePath = "../.." . $equipment['equipment_image'];
        if (file_exists($filePath)) {
            unlink($filePath);
        }
    }

    $stmt = $pdo->prepare("DELETE FROM lab_equipmentil WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(["status" => "success", "message" => "Equipment deleted successfully"]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
