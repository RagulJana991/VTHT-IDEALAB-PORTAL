<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Check if request payload exceeded post_max_size (which clears $_POST & $_FILES)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && empty($_POST) && empty($_FILES) && isset($_SERVER['CONTENT_LENGTH']) && $_SERVER['CONTENT_LENGTH'] > 0) {
    if (ob_get_length()) ob_clean();
    http_response_code(413);
    $maxPost = ini_get('post_max_size');
    echo json_encode([
        "status" => "error",
        "message" => "The uploaded file exceeds the maximum allowed server upload size ({$maxPost}). Please upload a smaller video or provide an external video link."
    ]);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

try {
    // 0. Auto-create tables defensively if they don't exist yet
    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlogsil` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `title` VARCHAR(255) NOT NULL,
        `caption` TEXT DEFAULT NULL,
        `video_url` VARCHAR(500) NOT NULL,
        `video_type` VARCHAR(50) DEFAULT 'file',
        `thumbnail_url` VARCHAR(500) DEFAULT NULL,
        `duration` VARCHAR(50) DEFAULT NULL,
        `display_order` INT DEFAULT 0,
        `is_active` TINYINT(1) DEFAULT 1,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_likes` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `user_identifier` VARCHAR(100) NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_likes_vlog_id` (`vlog_id`),
        INDEX `idx_vlog_likes_user` (`user_identifier`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_comments` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `author_name` VARCHAR(100) NOT NULL,
        `comment_text` TEXT NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_comments_vlog_id` (`vlog_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    // 1. Gather parameters from $_POST or php://input
    $contentType = $_SERVER["CONTENT_TYPE"] ?? '';
    $inputData = [];

    if (strpos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        $inputData = json_decode($raw, true) ?: [];
    } else {
        $inputData = $_POST;
    }

    $title = trim($inputData['title'] ?? '');
    $caption = trim($inputData['caption'] ?? '');
    $videoUrlInput = trim($inputData['video_url'] ?? '');
    $duration = trim($inputData['duration'] ?? '');

    if (empty($title)) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Vlog title is required."]);
        exit;
    }

    $finalVideoUrl = "";
    $videoType = "file";
    $finalThumbnailUrl = "";

    // 2. Handle Video File Upload
    $uploadBaseDir = __DIR__ . '/../../../uploads/vlogs/';
    if (!file_exists($uploadBaseDir)) {
        @mkdir($uploadBaseDir, 0777, true);
    }

    if (isset($_FILES['video_file'])) {
        $uploadError = $_FILES['video_file']['error'];

        if ($uploadError === UPLOAD_ERR_OK) {
            $fileTmpPath = $_FILES['video_file']['tmp_name'];
            $fileName = $_FILES['video_file']['name'];
            $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

            $allowedVideoExts = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv', 'm4v'];
            if (!in_array($fileExtension, $allowedVideoExts)) {
                if (ob_get_length()) ob_clean();
                http_response_code(400);
                echo json_encode(["status" => "error", "message" => "Invalid video format. Allowed formats: " . implode(', ', $allowedVideoExts)]);
                exit;
            }

            $newFileName = 'vlog_' . time() . '_' . substr(md5(uniqid()), 0, 8) . '.' . $fileExtension;
            $destPath = $uploadBaseDir . $newFileName;

            if (!move_uploaded_file($fileTmpPath, $destPath)) {
                if (ob_get_length()) ob_clean();
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "Failed to save uploaded video file to disk."]);
                exit;
            }

            $finalVideoUrl = '/uploads/vlogs/' . $newFileName;
            $videoType = "file";
        } elseif ($uploadError !== UPLOAD_ERR_NO_FILE) {
            $errMsg = "File upload failed with error code: " . $uploadError;
            if ($uploadError === UPLOAD_ERR_INI_SIZE) {
                $errMsg = "Uploaded file exceeds the server upload limit (" . ini_get('upload_max_filesize') . ").";
            } elseif ($uploadError === UPLOAD_ERR_PARTIAL) {
                $errMsg = "The file was only partially uploaded. Please try again.";
            } elseif ($uploadError === UPLOAD_ERR_CANT_WRITE) {
                $errMsg = "Failed to write file to disk. Check server disk permissions.";
            }

            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => $errMsg]);
            exit;
        }
    }

    if (empty($finalVideoUrl)) {
        if (!empty($videoUrlInput)) {
            $finalVideoUrl = $videoUrlInput;
            $videoType = "url";
        } else {
            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Please select a video file to upload or enter a video link."]);
            exit;
        }
    }

    // 3. Handle Thumbnail Upload if provided
    $thumbsDir = $uploadBaseDir . 'thumbs/';
    if (!file_exists($thumbsDir)) {
        @mkdir($thumbsDir, 0777, true);
    }

    if (isset($_FILES['thumbnail_file']) && $_FILES['thumbnail_file']['error'] === UPLOAD_ERR_OK) {
        $thumbTmp = $_FILES['thumbnail_file']['tmp_name'];
        $thumbName = $_FILES['thumbnail_file']['name'];
        $thumbExt = strtolower(pathinfo($thumbName, PATHINFO_EXTENSION));

        $allowedThumbExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        if (in_array($thumbExt, $allowedThumbExts)) {
            $newThumbName = 'thumb_' . time() . '_' . substr(md5(uniqid()), 0, 8) . '.' . $thumbExt;
            $destThumbPath = $thumbsDir . $newThumbName;
            if (move_uploaded_file($thumbTmp, $destThumbPath)) {
                $finalThumbnailUrl = '/uploads/vlogs/thumbs/' . $newThumbName;
            }
        }
    } elseif (!empty($inputData['thumbnail_url'])) {
        $finalThumbnailUrl = trim($inputData['thumbnail_url']);
    }

    // 4. Insert into database
    $stmt = $pdo->prepare("INSERT INTO `vlogsil` (`title`, `caption`, `video_url`, `video_type`, `thumbnail_url`, `duration`, `display_order`, `is_active`) VALUES (?, ?, ?, ?, ?, ?, 0, 1)");
    $stmt->execute([
        $title,
        $caption,
        $finalVideoUrl,
        $videoType,
        $finalThumbnailUrl ?: null,
        $duration ?: null
    ]);

    $insertId = $pdo->lastInsertId();

    $newStmt = $pdo->prepare("SELECT * FROM `vlogsil` WHERE `id` = ?");
    $newStmt->execute([$insertId]);
    $newVlog = $newStmt->fetch(PDO::FETCH_ASSOC);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Vlog uploaded successfully!",
        "data" => $newVlog
    ]);

} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Server error: " . $e->getMessage()
    ]);
}
?>
