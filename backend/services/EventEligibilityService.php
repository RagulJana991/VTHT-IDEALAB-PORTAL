<?php
// backend/services/EventEligibilityService.php

if (!function_exists('getEligibleStudents')) {

    function getEligibleStudents(PDO $pdo, int $eventId): array
    {
        $stmt = $pdo->prepare("
            SELECT id, event_name, department_id, academic_year_id, section_id, student_type_id 
            FROM eventsil 
            WHERE id = ? 
            LIMIT 1
        ");
        $stmt->execute([$eventId]);
        $event = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$event) {
            throw new Exception("Event not found (ID: $eventId)");
        }

        $targetDept = trim((string)($event['department_id'] ?? 'All'));
        $targetYear = trim((string)($event['academic_year_id'] ?? 'All'));
        $targetSection = trim((string)($event['section_id'] ?? 'All'));
        $targetType = trim((string)($event['student_type_id'] ?? 'All'));

        $conditions = [
            "s.is_active = 1",
            "s.email IS NOT NULL",
            "TRIM(s.email) <> ''"
        ];
        $params = [];

        // 1. Department filter
        if ($targetDept !== 'All' && $targetDept !== '' && $targetDept !== '0') {
            $conditions[] = "(d.code = ? OR d.name = ? OR s.department_id = ?)";
            $params[] = $targetDept;
            $params[] = $targetDept;
            $params[] = $targetDept;
        }

        // 2. Academic Year filter
        if ($targetYear !== 'All' && $targetYear !== '' && $targetYear !== '0') {
            $conditions[] = "(ay.label = ? OR s.academic_year_id = ?)";
            $params[] = $targetYear;
            $params[] = $targetYear;
        }

        // 3. Section filter
        if ($targetSection !== 'All' && $targetSection !== '' && $targetSection !== '0') {
            $conditions[] = "s.section_id = ?";
            $params[] = $targetSection;
        }

        // 4. Student Type filter (CRITICAL FIX: ID '3' or label 'All' means ALL STUDENTS, omit filter!)
        if ($targetType !== 'All' && $targetType !== '' && $targetType !== '0' && $targetType !== '3') {
            $conditions[] = "s.student_type_id = ?";
            $params[] = $targetType;
        }

        $sql = "
            SELECT 
                s.id, 
                s.name, 
                s.vh_number, 
                s.email, 
                s.department_id, 
                s.academic_year_id, 
                s.section_id, 
                s.student_type_id,
                d.code as dept_code,
                d.name as dept_name,
                ay.label as year_label
            FROM studentsil s
            LEFT JOIN departmentsil d ON s.department_id = d.id
            LEFT JOIN academic_yearsil ay ON s.academic_year_id = ay.id
            WHERE " . implode(" AND ", $conditions) . "
            ORDER BY s.name ASC
        ";

        $stmtStudents = $pdo->prepare($sql);
        $stmtStudents->execute($params);

        return $stmtStudents->fetchAll(PDO::FETCH_ASSOC);
    }
}

if (!function_exists('checkStudentEligibility')) {

    function checkStudentEligibility(PDO $pdo, int $eventId, int $studentId): bool
    {
        $eligibleStudents = getEligibleStudents($pdo, $eventId);
        foreach ($eligibleStudents as $st) {
            if (intval($st['id']) === intval($studentId)) {
                return true;
            }
        }
        return false;
    }
}
