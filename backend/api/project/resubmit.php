<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

try {
    $project_id = $_POST['project_id'] ?? null;
    
    if (!$project_id) {
        echo json_encode(["status" => "error", "message" => "Project ID is required"]);
        exit;
    }

    // Verify project exists
    $stmt = $pdo->prepare("SELECT * FROM project_submissionsil WHERE id = ?");
    $stmt->execute([$project_id]);
    $project = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$project) {
        echo json_encode(["status" => "error", "message" => "Project submission not found"]);
        exit;
    }

    $student_id = $project['student_id'];
    $user_type = $project['user_type'];

    $supporting_doc_path = null;
    if (isset($_FILES['supporting_doc']) && $_FILES['supporting_doc']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = __DIR__ . "/../../uploads/project_docs/";
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }
        $file_ext = pathinfo($_FILES['supporting_doc']['name'], PATHINFO_EXTENSION);
        $file_name = "project_resubmit_" . ($user_type === 'SCHOOL' ? 'S_' : '') . $student_id . "_" . time() . "." . $file_ext;
        $dest_path = $upload_dir . $file_name;
        
        if (move_uploaded_file($_FILES['supporting_doc']['tmp_name'], $dest_path)) {
            $supporting_doc_path = "uploads/project_docs/" . $file_name;
            
            // Delete all old files for this student in the upload directory, excluding the newly uploaded file
            $old_files = glob($upload_dir . "*" . $student_id . "*");
            if (is_array($old_files)) {
                foreach ($old_files as $old_f) {
                    if (is_file($old_f) && realpath($old_f) !== realpath($dest_path)) {
                        @unlink($old_f);
                    }
                }
            }
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to save uploaded file"]);
            exit;
        }
    } else {
        echo json_encode(["status" => "error", "message" => "No file uploaded or upload error occurred"]);
        exit;
    }

    // Update only the supporting document and status to 'Resubmitted'
    $sql = "UPDATE project_submissionsil SET supporting_doc = ?, status = 'Resubmitted' WHERE id = ?";
    $updateStmt = $pdo->prepare($sql);
    $updateStmt->execute([$supporting_doc_path, $project_id]);

    echo json_encode(["status" => "success", "message" => "Project report resubmitted successfully!"]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
