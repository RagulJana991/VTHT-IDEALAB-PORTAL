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

$data = json_decode(file_get_contents("php://input"), true);
$student_id = $data['student_id'] ?? null;

if (!$student_id) {
    echo json_encode(["status" => "error", "message" => "Student ID required"]);
    exit;
}

$user_type = $data['user_type'] ?? 'INSTITUTIONAL';

try {
    if ($user_type === 'SCHOOL') {
        $schoolSubType = $data['school_sub_type'] ?? 'STUDENT';
        if ($schoolSubType === 'TEACHER') {
            $stmt = $pdo->prepare("UPDATE school_users SET 
                full_name = ?, 
                contact_no = ?, 
                school_name = ?, 
                designation = ?, 
                specialization = ?
                WHERE id = ?");
            $stmt->execute([
                $data['name'],
                $data['contact_no'],
                $data['school_name'],
                $data['designation'] ?? null,
                $data['specialization'] ?? null,
                $student_id
            ]);
        } else {
            $stmt = $pdo->prepare("UPDATE school_users SET 
                full_name = ?, 
                contact_no = ?, 
                school_name = ?, 
                parent_name = ?, 
                class_grade = ?
                WHERE id = ?");
            $stmt->execute([
                $data['name'],
                $data['contact_no'],
                $data['school_name'],
                $data['parent_name'] ?? null,
                $data['class_grade'] ?? null,
                $student_id
            ]);
        }
    } elseif ($user_type === 'FACULTY') {
        $stmt = $pdo->prepare("UPDATE facultiesil SET 
            name = ?, 
            mobile_number = ?, 
            dob = ?, 
            section = ?, 
            resume_link = ?, 
            github_link = ?, 
            linkedin_link = ?, 
            portfolio_link = ?
            WHERE id = ?");
        
        $stmt->execute([
            $data['name'],
            $data['mobile_number'],
            $data['dob'],
            $data['section'] ?? null,
            $data['resume_link'],
            $data['github_link'],
            $data['linkedin_link'],
            $data['portfolio_link'],
            $student_id
        ]);
    } else {
        $stmt = $pdo->prepare("UPDATE studentsil SET 
            name = ?, 
            mobile_number = ?, 
            dob = ?, 
            section = ?, 
            resume_link = ?, 
            github_link = ?, 
            linkedin_link = ?, 
            portfolio_link = ?
            WHERE id = ?");
        
        $stmt->execute([
            $data['name'],
            $data['mobile_number'],
            $data['dob'],
            $data['section'],
            $data['resume_link'],
            $data['github_link'],
            $data['linkedin_link'],
            $data['portfolio_link'],
            $student_id
        ]);
    }

    echo json_encode(["status" => "success", "message" => "Profile updated successfully"]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
