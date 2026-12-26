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

$vh_number = $_GET['vh_number'] ?? null;

if (!$vh_number) {
    echo json_encode(["status" => "error", "message" => "VH Number required"]);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT s.name, d.name as department, s.email, s.mobile_number, ay.label as academicYear 
                           FROM studentsil s 
                           LEFT JOIN departmentsil d ON s.department_id = d.id 
                           LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
                           WHERE s.vh_number = ?");
    $stmt->execute([$vh_number]);
    $student = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($student) {
        echo json_encode(["status" => "success", "data" => $student]);
    } else {
        echo json_encode(["status" => "error", "message" => "No data found"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
