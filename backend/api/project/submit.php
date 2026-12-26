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
    $student_id = $_POST['student_id'] ?? null;
    $user_type = $_POST['user_type'] ?? 'INSTITUTIONAL';
    $student_name = $_POST['student_name'] ?? '';
    $vh_number = $_POST['vh_number'] ?? '';
    $dept_name = $_POST['dept_name'] ?? '';
    $academic_year = $_POST['academic_year'] ?? '';
    $mobile = $_POST['mobile'] ?? '';
    $email = $_POST['email'] ?? '';
    
    $project_title = $_POST['project_title'] ?? '';
    $project_objective = $_POST['project_objective'] ?? '';
    $description = $_POST['description'] ?? '';
    $project_outcomes = $_POST['project_outcomes'] ?? '';
    $project_applications = $_POST['project_applications'] ?? '';
    $domain = $_POST['domain'] ?? '';
    $lab_type = $_POST['lab_type'] ?? '';
    $team_members = $_POST['team_members'] ?? '[]';
    $team_members_array = json_decode($team_members, true) ?: [];
    $team_size = count($team_members_array) + 1; // Including the lead student
    $has_faculty = isset($_POST['has_faculty']) && $_POST['has_faculty'] === 'true' ? 1 : 0;
    $faculty_name = $_POST['faculty_name'] ?? null;
    
    $github_link = $_POST['github_link'] ?? null;
    $drive_link = $_POST['drive_link'] ?? null;

    if (!$student_id || !$project_title || !$description || !$project_outcomes || !$project_applications) {
        echo json_encode(["status" => "error", "message" => "Required fields missing"]);
        exit;
    }

    $supporting_doc_path = null;
    if (isset($_FILES['supporting_doc']) && $_FILES['supporting_doc']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = __DIR__ . "/../../uploads/project_docs/";
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }
        $file_ext = pathinfo($_FILES['supporting_doc']['name'], PATHINFO_EXTENSION);
        $file_name = "project_" . ($user_type === 'SCHOOL' ? 'S_' : '') . $student_id . "_" . time() . "." . $file_ext;
        $dest_path = $upload_dir . $file_name;
        
        if (move_uploaded_file($_FILES['supporting_doc']['tmp_name'], $dest_path)) {
            $supporting_doc_path = "uploads/project_docs/" . $file_name;
        }
    }

    $sql = "INSERT INTO project_submissionsil (
        student_id, user_type, student_name, vh_number, dept_name, academic_year, mobile, email,
        project_title, project_objective, description, project_outcomes, project_applications, domain, lab_type, team_size, team_members, 
        has_faculty, faculty_name, github_link, drive_link, supporting_doc, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $student_id, $user_type, $student_name, $vh_number, $dept_name, $academic_year, $mobile, $email,
        $project_title, $project_objective, $description, $project_outcomes, $project_applications, $domain, $lab_type, $team_size, $team_members,
        $has_faculty, $faculty_name, $github_link, $drive_link, $supporting_doc_path
    ]);

    echo json_encode(["status" => "success", "message" => "Project submitted successfully!"]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
