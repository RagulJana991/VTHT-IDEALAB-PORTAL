<?php
// backend/api/popup_settings.php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Catch any fatal shutdown errors
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR])) {
        if (!headers_sent()) {
            header("Content-Type: application/json; charset=UTF-8");
        }
        if (ob_get_length()) ob_clean();
        echo json_encode([
            "status" => "error",
            "message" => "Fatal PHP Error: " . $error['message']
        ]);
        exit;
    }
});

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataFile = __DIR__ . '/../../data/popup_settings.json';
$dataDir = dirname($dataFile);

if (!file_exists($dataDir)) {
    @mkdir($dataDir, 0777, true);
}

// Default settings
$defaultSettings = [
    "popup_enabled" => true,
    "video_url" => "",
    "audio_url" => "",
    "custom_projects" => []
];

// Helper to load settings
function getSettings($dataFile, $defaultSettings) {
    if (file_exists($dataFile)) {
        $content = @file_get_contents($dataFile);
        $json = @json_decode($content, true);
        if (is_array($json)) {
            return array_merge($defaultSettings, $json);
        }
    }
    return $defaultSettings;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $settings = getSettings($dataFile, $defaultSettings);
    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "settings" => $settings
    ]);
    exit;
}

if ($method === 'POST') {
    $current = getSettings($dataFile, $defaultSettings);

    // 1. Check for File Uploads (multipart/form-data)
    $uploadDir = __DIR__ . '/../../uploads/popup_media/';
    if (!file_exists($uploadDir)) {
        @mkdir($uploadDir, 0777, true);
    }

    $uploadedVideo = false;
    $uploadedAudio = false;

    // Handle Video File Upload
    if (isset($_FILES['video_file']) && $_FILES['video_file']['error'] === UPLOAD_ERR_OK) {
        $fileTmpPath = $_FILES['video_file']['tmp_name'];
        $fileName = $_FILES['video_file']['name'];
        $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
        
        $allowedVideoExts = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'];
        if (in_array($fileExtension, $allowedVideoExts)) {
            $newFileName = 'showcase_video_' . time() . '.' . $fileExtension;
            $destPath = $uploadDir . $newFileName;
            if (move_uploaded_file($fileTmpPath, $destPath)) {
                $current['video_url'] = '/uploads/popup_media/' . $newFileName;
                $uploadedVideo = true;
            }
        }
    }

    // Handle Audio File Upload
    if (isset($_FILES['audio_file']) && $_FILES['audio_file']['error'] === UPLOAD_ERR_OK) {
        $fileTmpPath = $_FILES['audio_file']['tmp_name'];
        $fileName = $_FILES['audio_file']['name'];
        $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
        
        $allowedAudioExts = ['mp3', 'wav', 'ogg', 'aac', 'm4a'];
        if (in_array($fileExtension, $allowedAudioExts)) {
            $newFileName = 'showcase_audio_' . time() . '.' . $fileExtension;
            $destPath = $uploadDir . $newFileName;
            if (move_uploaded_file($fileTmpPath, $destPath)) {
                $current['audio_url'] = '/uploads/popup_media/' . $newFileName;
                $uploadedAudio = true;
            }
        }
    }

    // Handle JSON payload data if sent via application/json
    $rawInput = file_get_contents("php://input");
    $data = json_decode($rawInput, true);

    if (is_array($data)) {
        if (isset($data['popup_enabled'])) {
            $current['popup_enabled'] = (bool)$data['popup_enabled'];
        }
        if (isset($data['video_url'])) {
            $current['video_url'] = trim($data['video_url']);
        }
        if (isset($data['audio_url'])) {
            $current['audio_url'] = trim($data['audio_url']);
        }
        if (isset($data['custom_projects']) && is_array($data['custom_projects'])) {
            $current['custom_projects'] = $data['custom_projects'];
        }
    }

    // Also check POST fields for non-JSON multipart requests
    if (isset($_POST['popup_enabled'])) {
        $current['popup_enabled'] = ($_POST['popup_enabled'] === 'true' || $_POST['popup_enabled'] === '1');
    }
    if (isset($_POST['video_url'])) {
        $current['video_url'] = trim($_POST['video_url']);
    }
    if (isset($_POST['audio_url'])) {
        $current['audio_url'] = trim($_POST['audio_url']);
    }

    @file_put_contents($dataFile, json_encode($current, JSON_PRETTY_PRINT));

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Popup settings and media files updated successfully!",
        "settings" => $current
    ]);
    exit;
}
?>
