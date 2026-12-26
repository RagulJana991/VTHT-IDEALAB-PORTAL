<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../../config/db.php";

$student_id = $_GET['student_id'] ?? null;
$user_type = $_GET['user_type'] ?? 'INSTITUTIONAL';

if (!$student_id) {
    echo json_encode(["status" => "error", "message" => "Student ID required"]);
    exit;
}

try {
    if ($user_type === 'SCHOOL') {
        $stmt = $pdo->prepare("SELECT id, full_name as name, aicte_id as roll, email, school_name as department, 
                                     user_type as academicYear, '' as semester, contact_no as mobile_number, 
                                     NULL as profile_photo, NULL as dob, class_grade as section, 'SCHOOL' as studentType,
                                     NULL as resume_link, NULL as github_link, NULL as linkedin_link, NULL as portfolio_link,
                                     school_name, parent_name, class_grade, contact_no,
                                     designation, specialization, experience_years, user_type
                              FROM school_users
                              WHERE id = ?");
    } elseif ($user_type === 'FACULTY') {
        $stmt = $pdo->prepare("SELECT f.id, f.name, f.hts_id as roll, f.email, d.name as department, 
                                     'Faculty' as academicYear, '' as semester, f.mobile_number, 
                                     f.profile_photo, f.dob, f.section as section, 'FACULTY' as studentType,
                                     f.resume_link, f.github_link, f.linkedin_link, f.portfolio_link
                              FROM facultiesil f 
                              LEFT JOIN departmentsil d ON f.department_id = d.id 
                              WHERE f.id = ?");
    } else {
        $stmt = $pdo->prepare("SELECT s.id, s.name, s.vh_number as roll, s.email, d.name as department, 
                                     ay.label as academicYear, s.semester, s.mobile_number, 
                                     s.profile_photo, s.dob, sec.label as section, st.label as studentType,
                                     s.resume_link, s.github_link, s.linkedin_link, s.portfolio_link
                              FROM studentsil s 
                              LEFT JOIN departmentsil d ON s.department_id = d.id 
                              LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id 
                              LEFT JOIN sectionsil sec ON s.section_id = sec.id
                              LEFT JOIN student_typesil st ON s.student_type_id = st.id
                              WHERE s.id = ?");
    }
    $stmt->execute([$student_id]);
    $student = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$student) {
        echo json_encode(["status" => "error", "message" => "Student not found"]);
        exit;
    }

    echo json_encode(["status" => "success", "data" => $student]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
