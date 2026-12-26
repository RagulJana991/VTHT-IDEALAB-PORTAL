<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
// header("Content-Type: application/json; charset=UTF-8"); // Removed because we might return HTML errors if not careful, but let's keep it for JSON responses

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

// For Debugging
// file_put_contents('../../logs/lab_request.log', print_r($_POST, true), FILE_APPEND);
// file_put_contents('../../logs/lab_request.log', print_r($_FILES, true), FILE_APPEND);

try {
    $student_id = $_POST['student_id'] ?? null;
    $student_name = $_POST['student_name'] ?? '';
    $vh_number = $_POST['vh_number'] ?? '';
    $dept_name = $_POST['dept_name'] ?? '';
    $academic_year = $_POST['academic_year'] ?? '';
    $mobile = $_POST['mobile'] ?? '';
    $email = $_POST['email'] ?? '';
    
    $project_title = $_POST['project_title'] ?? '';
    $purpose = $_POST['purpose'] ?? '';
    $lab_type = $_POST['lab_type'] ?? '';
    $target_depts = $_POST['target_depts'] ?? '[]'; // Expecting JSON string
    $start_time = $_POST['start_time'] ?? '';
    $end_time = $_POST['end_time'] ?? '';
    $team_members = $_POST['team_members'] ?? '[]'; // Expecting JSON string
    $team_members_array = json_decode($team_members, true) ?: [];
    $team_size = count($team_members_array);
    $has_faculty = isset($_POST['has_faculty']) && $_POST['has_faculty'] === 'true' ? 1 : 0;
    $faculty_name = $_POST['faculty_name'] ?? null;

    $user_type = $_POST['user_type'] ?? 'INSTITUTIONAL';

    if (!$student_id || !$project_title || !$lab_type) {
        echo json_encode(["status" => "error", "message" => "Required fields missing"]);
        exit;
    }

    $supporting_doc_path = null;
    if (isset($_FILES['supporting_doc']) && $_FILES['supporting_doc']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = "../../uploads/lab_docs/";
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }
        $file_ext = pathinfo($_FILES['supporting_doc']['name'], PATHINFO_EXTENSION);
        $file_name = "lab_" . ($user_type === 'SCHOOL' ? 'S_' : '') . $student_id . "_" . time() . "." . $file_ext;
        $dest_path = $upload_dir . $file_name;
        
        if (move_uploaded_file($_FILES['supporting_doc']['tmp_name'], $dest_path)) {
            $supporting_doc_path = "uploads/lab_docs/" . $file_name;
        }
    }

    $delStmt = $pdo->prepare("DELETE FROM lab_access_requestsil WHERE student_id = ? AND user_type = ?");
    $delStmt->execute([$student_id, $user_type]);

    $sql = "INSERT INTO lab_access_requestsil (
        student_id, user_type, student_name, vh_number, dept_name, academic_year, mobile, email,
        project_title, purpose, lab_type, target_depts, start_time, end_time,
        team_members, team_size, has_faculty, faculty_name, supporting_doc, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $student_id, $user_type, $student_name, $vh_number, $dept_name, $academic_year, $mobile, $email,
        $project_title, $purpose, $lab_type, $target_depts, $start_time, $end_time,
        $team_members, $team_size, $has_faculty, $faculty_name, $supporting_doc_path
    ]);

    echo json_encode(["status" => "success", "message" => "Lab access request submitted successfully!"]);

} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
