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

require_once __DIR__ . "/../../config/db.php";

try {
    $inputData = $_POST;
    if (empty($inputData) && empty($_FILES)) {
        $raw = file_get_contents('php://input');
        $json = json_decode($raw, true);
        if (is_array($json)) {
            $inputData = $json;
        }
    }

    $id = isset($inputData['id']) ? (int)$inputData['id'] : 0;
    if ($id <= 0) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid ambassador ID is required."]);
        exit;
    }

    // Fetch existing ambassador
    $checkStmt = $pdo->prepare("SELECT * FROM `ambassadors` WHERE `id` = :id");
    $checkStmt->execute([':id' => $id]);
    $existing = $checkStmt->fetch(PDO::FETCH_ASSOC);

    if (!$existing) {
        if (ob_get_length()) ob_clean();
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Ambassador not found."]);
        exit;
    }

    $name = isset($inputData['name']) ? trim($inputData['name']) : $existing['name'];
    $role = isset($inputData['role']) ? trim($inputData['role']) : $existing['role'];
    $year = isset($inputData['year']) ? trim($inputData['year']) : $existing['year'];
    $dept = isset($inputData['dept']) ? trim($inputData['dept']) : $existing['dept'];
    $college = isset($inputData['college']) ? trim($inputData['college']) : $existing['college'];
    $email = isset($inputData['email']) ? trim($inputData['email']) : $existing['email'];
    $display_order = isset($inputData['display_order']) ? (int)$inputData['display_order'] : (int)$existing['display_order'];
    $is_active = isset($inputData['is_active']) ? ((int)$inputData['is_active'] ? 1 : 0) : (int)$existing['is_active'];

    if (empty($name)) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Ambassador name cannot be empty."]);
        exit;
    }

    if (empty($dept)) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Department cannot be empty."]);
        exit;
    }

    // Process domains
    $domainsJson = $existing['domains'];
    $domainsArr = [];
    if (isset($inputData['domains'])) {
        $domainsRaw = $inputData['domains'];
        if (is_array($domainsRaw)) {
            $domainsArr = array_values(array_filter(array_map('trim', $domainsRaw)));
        } elseif (!empty($domainsRaw)) {
            $decoded = json_decode($domainsRaw, true);
            if (is_array($decoded)) {
                $domainsArr = array_values(array_filter(array_map('trim', $decoded)));
            } else {
                $domainsArr = array_values(array_filter(array_map('trim', explode(',', $domainsRaw))));
            }
        }
        $domainsJson = json_encode($domainsArr);
    } else {
        $domainsArr = json_decode($existing['domains'], true) ?: [];
    }

    $imageUrl = $existing['image_url'];
    if (isset($inputData['image_url'])) {
        $imageUrl = trim($inputData['image_url']);
    }

    // Handle new photo upload
    $uploadDir = __DIR__ . '/../../../uploads/ambassadors/';
    if (!file_exists($uploadDir)) {
        @mkdir($uploadDir, 0777, true);
    }

    if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        $fileTmp = $_FILES['photo']['tmp_name'];
        $fileName = $_FILES['photo']['name'];
        $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        if (!in_array($ext, $allowedExts)) {
            if (ob_get_length()) ob_clean();
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Invalid image format. Allowed: " . implode(', ', $allowedExts)]);
            exit;
        }

        $newFileName = 'ambassador_' . time() . '_' . substr(md5(uniqid()), 0, 8) . '.' . $ext;
        $destPath = $uploadDir . $newFileName;

        if (move_uploaded_file($fileTmp, $destPath)) {
            // Delete old photo file if it was a local uploaded file
            if (!empty($existing['image_url']) && strpos($existing['image_url'], '/uploads/ambassadors/') !== false) {
                $oldFile = __DIR__ . '/../../..' . $existing['image_url'];
                if (file_exists($oldFile)) {
                    @unlink($oldFile);
                }
            }
            $imageUrl = '/uploads/ambassadors/' . $newFileName;
        } else {
            if (ob_get_length()) ob_clean();
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Failed to save uploaded photo to disk."]);
            exit;
        }
    }

    $updateStmt = $pdo->prepare("UPDATE `ambassadors` SET 
        `name` = :name,
        `role` = :role,
        `year` = :year,
        `dept` = :dept,
        `college` = :college,
        `email` = :email,
        `image_url` = :image_url,
        `domains` = :domains,
        `display_order` = :display_order,
        `is_active` = :is_active
        WHERE `id` = :id");

    $updateStmt->execute([
        ':name' => $name,
        ':role' => !empty($role) ? $role : 'Student Ambassador',
        ':year' => $year,
        ':dept' => $dept,
        ':college' => !empty($college) ? $college : 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
        ':email' => $email,
        ':image_url' => !empty($imageUrl) ? $imageUrl : null,
        ':domains' => $domainsJson,
        ':display_order' => $display_order,
        ':is_active' => $is_active,
        ':id' => $id
    ]);

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Ambassador updated successfully.",
        "data" => [
            "id" => $id,
            "name" => $name,
            "role" => $role,
            "year" => $year,
            "dept" => $dept,
            "college" => $college,
            "email" => $email,
            "image_url" => $imageUrl,
            "domains" => $domainsArr,
            "display_order" => $display_order,
            "is_active" => $is_active
        ]
    ]);
} catch (Exception $e) {
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update ambassador: " . $e->getMessage()
    ]);
}

