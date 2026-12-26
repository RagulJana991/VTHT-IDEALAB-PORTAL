<?php
/**
 * AICTE IDEA Labs - Graduate Profile Skills API
 * Standardised version with robust error handling and PHP-side merging.
 */

// backend/api/skills/my_skills.php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../includes/skill_engine.php";

$student_id = isset($_GET['student_id']) ? (int)$_GET['student_id'] : 0;

if ($student_id <= 0) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Valid Student ID is required"]);
    exit;
}

try {
    $engine = new SkillEngine($pdo);

    // 1. Sync Points (Automated)
    $syncStmt = $pdo->prepare("
        SELECT DISTINCT a.event_id 
        FROM attendanceil a
        JOIN registrationsil r ON a.event_id = r.event_id AND a.student_id = r.student_id
        WHERE a.student_id = ? AND a.status = 'Present' AND r.status = 'Approved'
    ");
    $syncStmt->execute([$student_id]);
    $attendedEvents = $syncStmt->fetchAll(PDO::FETCH_COLUMN);
    foreach ($attendedEvents as $eventId) {
        $engine->awardPointsForEvent($student_id, (int)$eventId);
    }

    // 2. Fetch Total SP directly from source
    $totalSPStmt = $pdo->prepare("SELECT COALESCE(SUM(points), 0) FROM student_skillsil WHERE student_id = ?");
    $totalSPStmt->execute([$student_id]);
    $total_sp = (int)$totalSPStmt->fetchColumn();

    // 3. Fetch Student's specific skill mastery
    $studentSkillsStmt = $pdo->prepare("
        SELECT ss.skill_id, ss.points, ss.progress_percentage as progress, ss.level,
               COALESCE(s.name, 'Other Skill') as name,
               COALESCE(s.category, 'General') as category
        FROM student_skillsil ss
        LEFT JOIN skillsil s ON ss.skill_id = s.id
        WHERE ss.student_id = ?
        ORDER BY points DESC
    ");
    $studentSkillsStmt->execute([$student_id]);
    $studentSkills = $studentSkillsStmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. Fetch Master Skill list for completion (Merged in PHP for stability)
    $masterSkillsStmt = $pdo->query("SELECT id, name, category FROM skillsil");
    $masterSkills = $masterSkillsStmt->fetchAll(PDO::FETCH_ASSOC);

    // Final merge logic
    $seenIds = array_column($studentSkills, 'skill_id');
    foreach ($masterSkills as $ms) {
        if (!in_array($ms['id'], $seenIds)) {
            $studentSkills[] = [
                'skill_id' => $ms['id'],
                'name' => $ms['name'],
                'category' => $ms['category'],
                'points' => 0,
                'progress' => 0,
                'level' => 'Beginner'
            ];
            $seenIds[] = $ms['id'];
        }
    }

    // 5. Fetch Badges
    $badgeStmt = $pdo->prepare("
        SELECT b.badge_name, b.icon, s.name as skill_name 
        FROM skill_badgesil b
        JOIN skillsil s ON b.skill_id = s.id
        JOIN student_skillsil ss ON b.skill_id = ss.skill_id
        WHERE ss.student_id = ? AND ss.points >= b.required_points
    ");
    $badgeStmt->execute([$student_id]);
    $badges = $badgeStmt->fetchAll(PDO::FETCH_ASSOC);

    // 6. Generate recommendations
    $recStmt = $pdo->prepare("
        SELECT name, category FROM skillsil 
        WHERE id NOT IN (SELECT skill_id FROM student_skillsil WHERE student_id = ? AND points > 50)
        LIMIT 3
    ");
    $recStmt->execute([$student_id]);
    $recommendations = $recStmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "data" => [
            "skills" => $studentSkills,
            "badges" => $badges,
            "recommendations" => $recommendations,
            "total_sp" => $total_sp
        ]
    ]);

} catch (Throwable $e) {
    error_log("my_skills.php Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Internal Server Error",
        "debug" => $e->getMessage()
    ]);
}
