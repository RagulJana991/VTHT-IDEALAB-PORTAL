<?php
// Increase memory limit for image processing if needed
ini_set('memory_limit', '256M');

// Force clean output buffer
while (ob_get_level()) {
    ob_end_clean();
}

// Error reporting - log but don't show (it breaks images)
ini_set('display_errors', 0);
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/qr_errors.log');

// Path to the MERGED library file for maximum compatibility
$lib_path = __DIR__ . "/../../includes/phpqrcode/phpqrcode.php";

if (!file_exists($lib_path)) {
    header("HTTP/1.0 404 Not Found");
    die("QR Library not found at: " . $lib_path);
}

// Get data and sanitize
$data = isset($_GET['data']) ? $_GET['data'] : 'https://aicteidealab.velhightech.com';
$size = isset($_GET['size']) ? (int)$_GET['size'] : 6;
$level = isset($_GET['level']) ? $_GET['level'] : 'L';

// Map size to reasonable limits
if ($size < 1) $size = 1;
if ($size > 20) $size = 20;

// Check for GD library - fallback to public API redirect if not loaded
if (!extension_loaded('gd')) {
    $qrSize = $size * 30;
    $apiUrl = "https://api.qrserver.com/v1/create-qr-code/?size={$qrSize}x{$qrSize}&data=" . urlencode($data) . "&ecc=" . urlencode($level);
    header("Location: " . $apiUrl);
    exit;
}

require_once $lib_path;

// Set headers for cache control and content type
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Cache-Control: post-check=0, pre-check=0", false);
header("Pragma: no-cache");
header('Content-Type: image/png');

try {
    // Generate QR code directly to output stream
    // Parameters: $data, $file (false = browser), $ecc_level, $pixel_size, $frame_size
    QRcode::png($data, false, $level, $size, 2);
} catch (Exception $e) {
    error_log("QR Generation Error: " . $e->getMessage());
}
exit;
