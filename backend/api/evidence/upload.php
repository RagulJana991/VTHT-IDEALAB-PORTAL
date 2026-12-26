<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$event_id = $_POST['event_id'] ?? null;
$category = $_POST['category'] ?? null;

if (!$event_id || !$category || !isset($_FILES['file'])) {
    echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    exit;
}

try {
    $file = $_FILES['file'];
    $fileName = time() . "_" . basename($file['name']);
    $targetDir = "../../uploads/evidence/";
    $targetFile = $targetDir . $fileName;

    if (move_uploaded_file($file['tmp_name'], $targetFile)) {
        $stmt = $pdo->prepare("INSERT INTO event_evidenceil (event_id, category, file_name, file_path) VALUES (?, ?, ?, ?)");
        $stmt->execute([$event_id, $category, $file['name'], $fileName]);
        
        echo json_encode(["status" => "success", "message" => "File uploaded successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to move uploaded file"]);
    }

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
