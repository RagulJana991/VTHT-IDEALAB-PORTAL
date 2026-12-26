<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/db.php";
date_default_timezone_set("Asia/Kolkata");

try {
    // 1. Fetch available labs from master table
    $stmt = $pdo->query("SELECT id, lab_name, lab_name as name, capacity as total, icon_name as icon, lab_description, lab_cover_image, lab_category, equipment_count FROM lab_masteril WHERE status = 'Available' ORDER BY id ASC");
    $labs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Fetch current occupancy and equipment for each lab (Approved requests today)
    $current_time = date('Y-m-d H:i:s');
    
    foreach ($labs as &$lab) {
        $sql = "SELECT SUM(team_size) as used FROM lab_access_requestsil 
                WHERE lab_type = ? AND status = 'Approved' 
                AND end_time >= ?";
        $ostmt = $pdo->prepare($sql);
        $ostmt->execute([$lab['name'], $current_time]);
        $row = $ostmt->fetch(PDO::FETCH_ASSOC);
        $lab['used'] = (int)($row['used'] ?? 0);

        // Fetch equipment
        $eqstmt = $pdo->prepare("SELECT id, equipment_name, equipment_image, equipment_description, equipment_specifications FROM lab_equipmentil WHERE lab_id = ? ORDER BY id ASC");
        $eqstmt->execute([$lab['id']]);
        $equipment = $eqstmt->fetchAll(PDO::FETCH_ASSOC);
        $lab['equipment'] = $equipment;
        $lab['equipment_count'] = count($equipment);

        // Fetch geotagged photos
        $gtstmt = $pdo->prepare("SELECT id, lab_id, photo_url, caption, latitude, longitude, location_name, created_at FROM lab_geotag_photosil WHERE lab_id = ? ORDER BY id DESC");
        $gtstmt->execute([$lab['id']]);
        $geotagPhotos = $gtstmt->fetchAll(PDO::FETCH_ASSOC);
        $lab['geotag_photos'] = $geotagPhotos;
        $lab['geotag_count'] = count($geotagPhotos);
    }

    echo json_encode(["status" => "success", "data" => $labs]);

} catch (Throwable $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
