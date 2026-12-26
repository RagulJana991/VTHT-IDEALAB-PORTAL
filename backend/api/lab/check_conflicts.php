<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
require_once "../../config/db.php";

$lab_type = $_GET['lab_type'] ?? null;
$start_time = $_GET['start_time'] ?? null;
$end_time = $_GET['end_time'] ?? null;
$student_id = $_GET['student_id'] ?? null;
$team_size = (int)($_GET['team_size'] ?? 0);

if (!$lab_type || !$start_time || !$end_time) {
    echo json_encode(["status" => "error", "message" => "Missing parameters"]);
    exit;
}

try {
    $conflicts = [];

    // 1. Check Student Duplicate Approved Slots
    if ($student_id) {
        $sql = "SELECT COUNT(*) FROM lab_access_requestsil 
                WHERE student_id = ? AND status = 'Approved' 
                AND ((start_time <= ? AND end_time >= ?) OR (start_time <= ? AND end_time >= ?))";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$student_id, $start_time, $start_time, $end_time, $end_time]);
        if ($stmt->fetchColumn() > 0) {
            $conflicts[] = "Student has another approved booking during this period.";
        }
    }

    // 2. Check Lab Capacity (30 persons)
    $sql = "SELECT SUM(team_size) FROM lab_access_requestsil 
            WHERE lab_type = ? AND status = 'Approved' 
            AND ((start_time <= ? AND end_time >= ?) OR (start_time <= ? AND end_time >= ?))";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$lab_type, $start_time, $start_time, $end_time, $end_time]);
    $current_occupancy = $stmt->fetchColumn() ?: 0;
    
    if ($current_occupancy + $team_size > 30) {
        $conflicts[] = "Lab capacity exceeded! Current: $current_occupancy, Adding: $team_size. Limit is 30.";
    }

    echo json_encode([
        "status" => "success", 
        "conflicts" => $conflicts,
        "current_occupancy" => (int)$current_occupancy
    ]);

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
