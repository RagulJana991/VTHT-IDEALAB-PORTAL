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
    // Note: event_id is now optional since outcomes are separate
    $event_id = isset($_POST['event_id']) ? $_POST['event_id'] : null;
    $award_type = isset($_POST['award_type']) ? $_POST['award_type'] : null;
    $award_name = isset($_POST['award_name']) ? $_POST['award_name'] : null;
    $rank = isset($_POST['rank']) ? $_POST['rank'] : '';

    if (!$award_type || !$award_name) {
        throw new Exception("Missing required fields: award_type or award_name");
    }

    $certificate_path = '';

    // Handle File Upload
    if (isset($_FILES['certificate']) && $_FILES['certificate']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = '../../uploads/certificates/';
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }

        $file_name = time() . '_' . basename($_FILES['certificate']['name']);
        $target_file = $upload_dir . $file_name;

        if (move_uploaded_file($_FILES['certificate']['tmp_name'], $target_file)) {
            $certificate_path = 'uploads/certificates/' . $file_name;
        } else {
            throw new Exception("Failed to move uploaded file.");
        }
    }

    $stmt = $pdo->prepare("INSERT INTO event_awards (event_id, award_type, award_name, `rank`, certificate_path) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$event_id, $award_type, $award_name, $rank, $certificate_path]);

    echo json_encode([
        "status" => "success",
        "message" => "Recognition saved successfully as an independent outcome."
    ]);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
?>
