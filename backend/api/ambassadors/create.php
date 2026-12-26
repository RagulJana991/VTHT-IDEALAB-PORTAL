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

    $name = trim($inputData['name'] ?? '');
    $role = trim($inputData['role'] ?? 'Student Ambassador');
    $year = trim($inputData['year'] ?? '');
    $dept = trim($inputData['dept'] ?? '');
    $college = trim($inputData['college'] ?? 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College');
    $email = trim($inputData['email'] ?? '');
    $display_order = isset($inputData['display_order']) ? (int)$inputData['display_order'] : 0;
    $is_active = isset($inputData['is_active']) ? ((int)$inputData['is_active'] ? 1 : 0) : 1;

    if (empty($name)) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Ambassador name is required."]);
        exit;
    }

    if (empty($dept)) {
        if (ob_get_length()) ob_clean();
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Department is required."]);
        exit;
    }

    // Process domains (JSON array or comma separated)
    $domainsRaw = $inputData['domains'] ?? '';
    $domainsArr = [];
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

    $imageUrl = trim($inputData['image_url'] ?? '');

    // Handle Photo File Upload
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
            $imageUrl = '/uploads/ambassadors/' . $newFileName;
        } else {
            if (ob_get_length()) ob_clean();
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Failed to save uploaded photo to disk."]);
            exit;
        }
    }

    $stmt = $pdo->prepare("INSERT INTO `ambassadors` 
        (`name`, `role`, `year`, `dept`, `college`, `email`, `image_url`, `domains`, `display_order`, `is_active`) 
        VALUES (:name, :role, :year, :dept, :college, :email, :image_url, :domains, :display_order, :is_active)");

    $stmt->execute([
        ':name' => $name,
        ':role' => !empty($role) ? $role : 'Student Ambassador',
        ':year' => $year,
        ':dept' => $dept,
        ':college' => !empty($college) ? $college : 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College',
        ':email' => $email,
        ':image_url' => !empty($imageUrl) ? $imageUrl : null,
        ':domains' => $domainsJson,
        ':display_order' => $display_order,
        ':is_active' => $is_active
    ]);

    $newId = (int)$pdo->lastInsertId();

    if (ob_get_length()) ob_clean();
    echo json_encode([
        "status" => "success",
        "message" => "Ambassador created successfully.",
        "data" => [
            "id" => $newId,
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
        "message" => "Failed to create ambassador: " . $e->getMessage()
    ]);
}

