<?php
ini_set('display_errors', 0); 
error_reporting(E_ALL);
ini_set('log_errors', 1);
ini_set('error_log', '../../logs/dept_errors.log');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['event_id'])) {
    echo json_encode(["status" => "error", "message" => "Invalid data"]);
    exit;
}

try {
    $event_id = $data['event_id'];
    $items = [];
    
    // Check if it's a bulk save (array of items) or single save
    if (isset($data['items']) && is_array($data['items'])) {
        $items = $data['items'];
    } else {
        // Fallback for single item save
        $items[] = [
            'category' => $data['category'] ?? '',
            'description' => $data['description'] ?? '',
            'amount' => $data['amount'] ?? 0,
            'quantity' => $data['quantity'] ?? 1,
            'remarks' => $data['remarks'] ?? '',
            'expense_date' => $data['expense_date'] ?? date('Y-m-d'),
            'bill_no' => $data['bill_no'] ?? ''
        ];
    }

    // Check for internal duplicates in the request
    $billNos = [];
    foreach ($items as $item) {
        if (!empty($item['bill_no'])) {
            if (in_array($item['bill_no'], $billNos)) {
                echo json_encode(["status" => "error", "message" => "Duplicate Bill No found in your entries: " . $item['bill_no']]);
                exit;
            }
            $billNos[] = $item['bill_no'];
        }
    }

    $pdo->beginTransaction();
    
    // Prepare check statement
    $checkStmt = $pdo->prepare("SELECT COUNT(*) FROM event_expensesil WHERE bill_no = ? AND bill_no != ''");
    $insertStmt = $pdo->prepare("INSERT INTO event_expensesil (event_id, category, description, amount, quantity, remarks, expense_date, bill_no) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    
    foreach ($items as $item) {
        $bill_no = trim($item['bill_no'] ?? '');

        // 1. Check if Bill No already exists in database
        if (!empty($bill_no)) {
            $checkStmt->execute([$bill_no]);
            if ($checkStmt->fetchColumn() > 0) {
                $pdo->rollBack();
                echo json_encode(["status" => "error", "message" => "Bill No '$bill_no' already exists in the system. Use a unique Bill No."]);
                exit;
            }
        }

        // 2. Insert the item
        $insertStmt->execute([
            $event_id,
            $item['category'] ?? 'Expense',
            $item['description'],
            $item['amount'],
            $item['quantity'],
            $item['remarks'],
            $item['expense_date'] ?: date('Y-m-d'),
            $bill_no
        ]);
    }
    
    $pdo->commit();
    echo json_encode(["status" => "success", "message" => count($items) . " expense(s) saved successfully"]);

} catch (PDOException $e) {
    if ($pdo && $pdo->inTransaction()) $pdo->rollBack();
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
