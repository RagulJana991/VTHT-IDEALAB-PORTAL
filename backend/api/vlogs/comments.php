<?php
ob_start();
ini_set('display_errors', 0);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . "/../../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS `vlog_comments` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `vlog_id` INT NOT NULL,
        `author_name` VARCHAR(100) NOT NULL,
        `comment_text` TEXT NOT NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_vlog_comments_vlog_id` (`vlog_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8;");

    // ----------------------------------------------------
    // GET: List comments for a vlog
    // ----------------------------------------------------
    if ($method === 'GET') {
        $vlogId = isset($_GET['vlog_id']) ? (int)$_GET['vlog_id'] : 0;
        if ($vlogId <= 0) {
            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid vlog_id is required."]);
            exit;
        }

        $stmt = $pdo->prepare("SELECT * FROM `vlog_comments` WHERE `vlog_id` = ? ORDER BY `created_at` DESC");
        $stmt->execute([$vlogId]);
        $comments = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (ob_get_length()) ob_clean();
        echo json_encode([
            "status" => "success",
            "vlog_id" => $vlogId,
            "count" => count($comments),
            "data" => $comments
        ]);
        exit;
    }

    // Parse input data for POST / DELETE
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?: $_POST;

    // ----------------------------------------------------
    // DELETE: Delete a comment (for admin or comment author)
    // ----------------------------------------------------
    if ($method === 'DELETE' || (isset($input['action']) && $input['action'] === 'delete')) {
        $commentId = isset($_GET['id']) ? (int)$_GET['id'] : (int)($input['id'] ?? 0);
        if ($commentId <= 0) {
            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid comment id is required."]);
            exit;
        }

        // Fetch vlog_id first to return updated count
        $cStmt = $pdo->prepare("SELECT `vlog_id` FROM `vlog_comments` WHERE `id` = ?");
        $cStmt->execute([$commentId]);
        $comment = $cStmt->fetch(PDO::FETCH_ASSOC);

        if (!$comment) {
            if (ob_get_length()) ob_clean();
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "Comment not found."]);
            exit;
        }

        $vlogId = (int)$comment['vlog_id'];

        $delStmt = $pdo->prepare("DELETE FROM `vlog_comments` WHERE `id` = ?");
        $delStmt->execute([$commentId]);

        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM `vlog_comments` WHERE `vlog_id` = ?");
        $countStmt->execute([$vlogId]);
        $newCount = (int)$countStmt->fetchColumn();

        if (ob_get_length()) ob_clean();
        echo json_encode([
            "status" => "success",
            "message" => "Comment removed.",
            "vlog_id" => $vlogId,
            "comments_count" => $newCount
        ]);
        exit;
    }

    // ----------------------------------------------------
    // POST: Add a new comment
    // ----------------------------------------------------
    if ($method === 'POST') {
        $vlogId = isset($input['vlog_id']) ? (int)$input['vlog_id'] : 0;
        $authorName = trim($input['author_name'] ?? '');
        $commentText = trim($input['comment_text'] ?? '');

        if ($vlogId <= 0) {
            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Valid vlog_id is required."]);
            exit;
        }

        if (empty($commentText)) {
            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Comment text cannot be empty."]);
            exit;
        }

        if (empty($authorName)) {
            $authorName = "Innovator";
        }

        // Strip dangerous HTML tags
        $authorName = htmlspecialchars(strip_tags($authorName), ENT_QUOTES, 'UTF-8');
        $commentText = htmlspecialchars(strip_tags($commentText), ENT_QUOTES, 'UTF-8');

        $insStmt = $pdo->prepare("INSERT INTO `vlog_comments` (`vlog_id`, `author_name`, `comment_text`) VALUES (?, ?, ?)");
        $insStmt->execute([$vlogId, $authorName, $commentText]);
        $newId = $pdo->lastInsertId();

        // Fetch inserted comment
        $fetchStmt = $pdo->prepare("SELECT * FROM `vlog_comments` WHERE `id` = ?");
        $fetchStmt->execute([$newId]);
        $newComment = $fetchStmt->fetch(PDO::FETCH_ASSOC);

        // Fetch fresh total comments count
        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM `vlog_comments` WHERE `vlog_id` = ?");
        $countStmt->execute([$vlogId]);
        $newCount = (int)$countStmt->fetchColumn();

        if (ob_get_length()) ob_clean();
        echo json_encode([
            "status" => "success",
            "message" => "Comment posted successfully!",
            "data" => $newComment,
            "vlog_id" => $vlogId,
            "comments_count" => $newCount
        ]);
        exit;
    }

} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Comment API error: " . $e->getMessage()
    ]);
}
?>

