<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

$student_id = $_GET['student_id'] ?? null;
$role = $_GET['role'] ?? 'student';

try {
    if ($role === 'admin') {
        $sql = "SELECT * FROM project_submissionsil ORDER BY created_at DESC";
        $stmt = $pdo->query($sql);
    } else {
        if (!$student_id) {
            echo json_encode(["status" => "error", "message" => "student_id required"]);
            exit;
        }

        // Retrieve the student's VH number / roll identifier to check in team_members
        $vh_number = '';
        $vh_stmt = $pdo->prepare("SELECT vh_number FROM studentsil WHERE id = ?");
        $vh_stmt->execute([$student_id]);
        $vh_number = $vh_stmt->fetchColumn();

        if (!$vh_number) {
            $vh_stmt2 = $pdo->prepare("SELECT aicte_id FROM school_users WHERE id = ?");
            $vh_stmt2->execute([$student_id]);
            $vh_number = $vh_stmt2->fetchColumn();
        }

        if ($vh_number) {
            $sql = "SELECT * FROM project_submissionsil WHERE student_id = ? OR (team_members LIKE ? AND team_members IS NOT NULL) ORDER BY created_at DESC";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$student_id, '%"' . $vh_number . '"%']);
        } else {
            $sql = "SELECT * FROM project_submissionsil WHERE student_id = ? ORDER BY created_at DESC";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$student_id]);
        }
    }

    $submissions = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($submissions as &$sub) {
        $team = json_decode($sub['team_members'] ?? '[]', true);
        $sub['team_members'] = is_array($team) ? $team : [];
    }

    echo json_encode(["status" => "success", "data" => $submissions]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
