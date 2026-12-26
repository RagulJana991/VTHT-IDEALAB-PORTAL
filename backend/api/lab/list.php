<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
require_once "../../config/db.php";

$student_id = $_GET['student_id'] ?? null;
$role = $_GET['role'] ?? 'student';

try {
    if ($role === 'admin') {
        // For admin, we select all requests
        $sql = "SELECT *, project_title as project_name 
                FROM lab_access_requestsil 
                ORDER BY created_at DESC";
        $stmt = $pdo->query($sql);
    } else {
        if (!$student_id) {
            echo json_encode(["status" => "error", "message" => "student_id required"]);
            exit;
        }
        $sql = "SELECT *, project_title as project_name 
                FROM lab_access_requestsil 
                WHERE student_id = ? 
                ORDER BY created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$student_id]);
    }

    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($requests as &$req) {
        $depts = json_decode($req['target_depts'] ?? '[]', true);
        $req['departments'] = is_array($depts) ? $depts : [];
        $team = json_decode($req['team_members'] ?? '[]', true);
        $req['team_members'] = is_array($team) ? $team : [];
        $req['team_size'] = count($req['team_members']);
    }

    echo json_encode(["status" => "success", "data" => $requests]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
