<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if (!isset($_POST['event_id']) || !isset($_FILES['photo'])) {
    echo json_encode(["status" => "error", "message" => "Missing event_id or photo"]);
    exit;
}

$event_id = $_POST['event_id'];
$file = $_FILES['photo'];

$targetDir = "../../uploads/guest_photos/";
if (!is_dir($targetDir)) {
    mkdir($targetDir, 0777, true);
}

$fileExt = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$fileName = "guest_" . $event_id . "_" . time() . "." . $fileExt;
$targetPath = $targetDir . $fileName;

if (move_uploaded_file($file['tmp_name'], $targetPath)) {
    try {
        $stmt = $pdo->prepare("UPDATE eventsil SET guest_profile_photo = ? WHERE id = ?");
        $stmt->execute([$fileName, $event_id]);
        echo json_encode(["status" => "success", "message" => "Photo uploaded successfully", "path" => $fileName]);
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Failed to move uploaded file"]);
}
?>
