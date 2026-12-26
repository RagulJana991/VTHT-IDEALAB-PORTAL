<?php
header("Access-Control-Allow-Origin: *");
header('Content-Type: application/json');

// This file only checks if POST is allowed
echo json_encode([
    "status" => "success",
    "received_method" => $_SERVER['REQUEST_METHOD'],
    "received_post" => $_POST,
    "instruction" => "If you see this, POST is working! The crash is inside the DB query."
]);
?>
