<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../utils/qr_security.php";

$eventId = $_GET['event_id'] ?? null;

if (!$eventId) {
    echo json_encode(["status" => "error", "message" => "Event ID is required"]);
    exit;
}

$token = QRSecurity::generateToken($eventId);

echo json_encode([
    "status" => "success",
    "token" => $token,
    "expires_at" => (floor(time() / 5) + 1) * 5 // End of 5 second block
]);
?>
