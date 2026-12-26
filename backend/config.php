<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/logs/dept_errors.log');

// backend/config.php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once __DIR__ . "/config/db.php";

// Base URL for the backend
$protocol = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http");
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';

// Dynamically determine the base path for URLs
$currentPage = str_replace('\\', '/', $_SERVER['SCRIPT_NAME']);
$backendPos = strpos($currentPage, '/backend/');

if ($backendPos !== false) {
    // Found a subfolder within backend, cut at /backend
    $basePath = substr($currentPage, 0, $backendPos + 8);
} else {
    // Root of backend or direct file access
    $basePath = dirname($currentPage);
    // Ensure it doesn't accidentally point to the root if called from backend root
    if (basename($basePath) !== 'backend' && strpos($currentPage, '/backend') !== false) {
        $basePath = str_replace('\\', '/', dirname($currentPage));
    }
}

$baseUrl = $protocol . "://" . $host . $basePath;

?>
