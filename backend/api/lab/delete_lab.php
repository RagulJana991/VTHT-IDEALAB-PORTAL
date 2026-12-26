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
    echo json_encode(["status" => "error", "message" => "Laboratory ID is required"]);
    exit;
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

    // Delete physical lab cover image from disk if it was uploaded
    if ($lab['lab_cover_image'] && strpos($lab['lab_cover_image'], '/uploads/labs/') === 0) {
        $filePath = "../.." . $lab['lab_cover_image'];
        if (file_exists($filePath)) {
            @unlink($filePath);
        }
    }
    
    // Also delete any physical equipment images for this lab
    $equipStmt = $pdo->prepare("SELECT equipment_image FROM lab_equipmentil WHERE lab_id = ?");
    $equipStmt->execute([$id]);
    $equipments = $equipStmt->fetchAll();
    foreach ($equipments as $eq) {
        if ($eq['equipment_image'] && strpos($eq['equipment_image'], '/uploads/equipments/') === 0) {
            $eqPath = "../.." . $eq['equipment_image'];
            if (file_exists($eqPath)) {
                @unlink($eqPath);
            }
        }
    }

    $stmt = $pdo->prepare("DELETE FROM lab_masteril WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(["status" => "success", "message" => "Laboratory deleted successfully"]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
