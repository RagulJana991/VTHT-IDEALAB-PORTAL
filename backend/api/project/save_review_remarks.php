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


$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['project_id']) || !isset($data['review_key']) || !isset($data['remarks'])) {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
    exit;
}

try {
    $project_id = $data['project_id'];
    $review_key = $data['review_key'];
    $remarks = $data['remarks'];
    $saved = isset($data['saved']) ? (bool)$data['saved'] : true;

    // 1. Get current remarks and full project metadata
    $stmt = $pdo->prepare("SELECT * FROM project_submissionsil WHERE id = ?");
    $stmt->execute([$project_id]);
    $project = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$project) {
        echo json_encode(["status" => "error", "message" => "Project not found"]);
        exit;
    }

    $currentRemarks = [];
    if (!empty($project['review_remarks'])) {
        $decoded = json_decode($project['review_remarks'], true);
        if (is_array($decoded)) {
            $currentRemarks = $decoded;
        }
    }

    // 2. Update/merge the remark and draft text
    if ($saved) {
        $currentRemarks[$review_key] = $remarks;
        $currentRemarks[$review_key . "_draft"] = $remarks;
    } else {
        // Unsave: empty out the student visible remark, but keep the text as draft for the admin
        $currentRemarks[$review_key] = "";
        $currentRemarks[$review_key . "_draft"] = $remarks;
    }
    
    $updatedJSON = json_encode($currentRemarks);

    // 3. Save to database
    $updateStmt = $pdo->prepare("UPDATE project_submissionsil SET review_remarks = ? WHERE id = ?");
    $updateStmt->execute([$updatedJSON, $project_id]);

    echo json_encode([
        "status" => "success",
        "message" => "Remarks updated successfully",
        "review_remarks" => $currentRemarks
    ]);

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>
