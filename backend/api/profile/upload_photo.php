<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$student_id = $_POST['student_id'] ?? null;
$user_type = $_POST['user_type'] ?? 'INSTITUTIONAL';

if (!$student_id) {
    echo json_encode(["status" => "error", "message" => "Student ID required"]);
    exit;
}

if (!isset($_FILES['photo'])) {
    echo json_encode(["status" => "error", "message" => "No photo uploaded"]);
    exit;
}

$file = $_FILES['photo'];
$allowed_types = ['image/jpeg', 'image/png', 'image/webp'];
$max_size = 2 * 1024 * 1024; // 2MB

if (!in_array($file['type'], $allowed_types)) {
    echo json_encode(["status" => "error", "message" => "Invalid file type. Only JPG, PNG, and WEBP allowed."]);
    exit;
}

if ($file['size'] > $max_size) {
    echo json_encode(["status" => "error", "message" => "File size exceeds 2MB limit."]);
    exit;
}

$upload_dir = '../../../uploads/profile_photos/';
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = $student_id . '_' . time() . '.' . $extension;
$target_path = $upload_dir . $filename;

if (move_uploaded_at($file['tmp_name'], $target_path)) {
    try {
        $table = ($user_type === 'FACULTY') ? 'facultiesil' : 'studentsil';
        // Delete old photo if exists
        $oldStmt = $pdo->prepare("SELECT profile_photo FROM {$table} WHERE id = ?");
        $oldStmt->execute([$student_id]);
        $oldPhoto = $oldStmt->fetchColumn();
        if ($oldPhoto && file_exists($upload_dir . $oldPhoto)) {
            unlink($upload_dir . $oldPhoto);
        }

        $stmt = $pdo->prepare("UPDATE {$table} SET profile_photo = ? WHERE id = ?");
        $stmt->execute([$filename, $student_id]);
        
        echo json_encode([
            "status" => "success", 
            "message" => "Photo uploaded successfully",
            "photo_url" => $filename
        ]);
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Failed to save uploaded file."]);
}

// Function move_uploaded_file typo check: move_uploaded_at should be move_uploaded_file
function move_uploaded_at($tmp, $target) {
    return move_uploaded_file($tmp, $target);
}
