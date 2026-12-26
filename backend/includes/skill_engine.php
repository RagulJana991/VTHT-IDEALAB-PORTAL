<?php
/**
 * AICTE Skill Engine - Automated Point Distribution
 */

class SkillEngine {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    /**
     * Award points to a student for a specific event
    */
    public function awardPointsForEvent($student_id, $event_id) {
        try {
            // 0. Check if points were already awarded for this (student, event)
            $hist = $this->pdo->prepare("SELECT id FROM skill_historyil WHERE student_id = ? AND event_id = ?");
            $hist->execute([$student_id, $event_id]);
            if ($hist->fetch()) {
                // Points already awarded for this event!
                return true; 
            }

            // 1. Find mapping for this event to skills
            $stmt = $this->pdo->prepare("SELECT skill_id, points_awarded FROM skill_eventsil WHERE event_id = ?");
            $stmt->execute([$event_id]);
            $mapping = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$mapping) {
                // Fallback: Default "General Learning" (Skill ID 1)
                $skill_id = 1;
                $points = 15;
            } else {
                $skill_id = $mapping['skill_id'];
                $points = $mapping['points_awarded'];
            }

            // 2. Add history record (First, to prevent race conditions)
            $log = $this->pdo->prepare("INSERT INTO skill_historyil (student_id, event_id, skill_id, points_awarded) VALUES (?, ?, ?, ?)");
            $log->execute([$student_id, $event_id, $skill_id, $points]);

            // 3. Update total skill points
            return $this->addPoints($student_id, $skill_id, $points);

        } catch (PDOException $e) {
            error_log("SkillEngine Error: " . $e->getMessage());
            return false;
        }
    }



    /**
     * Internal point addition logic
     */
    public function addPoints($student_id, $skill_id, $points) {
        try {
            // Upsert skill points
            $sql = "INSERT INTO student_skillsil (student_id, skill_id, points, progress_percentage, level)
                    VALUES (?, ?, ?, ?, 'Beginner')
                    ON DUPLICATE KEY UPDATE points = points + ?";
            
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute([$student_id, $skill_id, $points, 0, $points]);

            // Re-calculate level and progress
            $this->updateLevel($student_id, $skill_id);
            return true;

        } catch (PDOException $e) {
            error_log("SkillEngine AddPoints Error: " . $e->getMessage());
            return false;
        }
    }

    private function updateLevel($student_id, $skill_id) {
        try {
            $stmt = $this->pdo->prepare("SELECT points FROM student_skillsil WHERE student_id = ? AND skill_id = ?");
            $stmt->execute([$student_id, $skill_id]);
            $points = $stmt->fetchColumn();

            $level = 'Beginner';
            if ($points >= 250) $level = 'Expert';
            else if ($points >= 120) $level = 'Advanced';
            else if ($points >= 50) $level = 'Intermediate';

            $progress = min(100, round(($points / 250) * 100));

            $update = $this->pdo->prepare("UPDATE student_skillsil SET level = ?, progress_percentage = ? WHERE student_id = ? AND skill_id = ?");
            $update->execute([$level, $progress, $student_id, $skill_id]);
        } catch (PDOException $e) {
            error_log("SkillEngine LevelUpdate Error: " . $e->getMessage());
        }
    }
}
