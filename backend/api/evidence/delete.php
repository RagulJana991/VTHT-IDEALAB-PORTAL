<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once "../../config/db.php";

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->id)) {
    echo json_encode(["status" => "error", "message" => "Evidence ID is required"]);
    exit;
}

$evidence_id = $data->id;

try {
    // 1. Get file path before deleting record
    $stmt = $pdo->prepare("SELECT file_path FROM event_evidenceil WHERE id = ?");
    $stmt->execute([$evidence_id]);
    $evidence = $stmt->fetch();

    if (!$evidence) {
        echo json_encode(["status" => "error", "message" => "Evidence record not found"]);
        exit;
    }

    $filePath = "../../uploads/evidence/" . $evidence['file_path'];

    // 2. Delete the record from database
    $stmtDelete = $pdo->prepare("DELETE FROM event_evidenceil WHERE id = ?");
    $stmtDelete->execute([$evidence_id]);

    // 3. Delete the file from filesystem if it exists
    if (file_exists($filePath)) {
        unlink($filePath);
    }

    echo json_encode(["status" => "success", "message" => "Document deleted successfully"]);

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
