<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config/db.php';

try {
    // Get the ID from standard POST data
    $id = isset($_POST['id']) ? intval($_POST['id']) : null;

    if (!$id) {
        die(json_encode(["status" => "error", "message" => "No ID received."]));
    }

    // Optional: Delete physical file if exists
    $stmt = $pdo->prepare("SELECT certificate_path FROM event_awards WHERE id = ?");
    $stmt->execute([$id]);
    $award = $stmt->fetch();
    
    if ($award && $award['certificate_path']) {
        $file_path = '../../' . $award['certificate_path'];
        if (file_exists($file_path)) {
            unlink($file_path);
        }
    }

    // PERFORM DELETE
    $stmt = $pdo->prepare("DELETE FROM event_awards WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode([
        "status" => "success",
        "message" => "Deleted ID: " . $id
    ]);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>
