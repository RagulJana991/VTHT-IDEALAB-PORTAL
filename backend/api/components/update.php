


$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true) ?: $_POST;

$id = isset($data['id']) ? (int)$data['id'] : 0;
$component_name = isset($data['component_name']) ? trim($data['component_name']) : '';
$room_number = isset($data['room_number']) ? trim($data['room_number']) : '';
$cupboard_number = isset($data['cupboard_number']) ? trim($data['cupboard_number']) : '';
$quantity = isset($data['quantity']) ? (int)$data['quantity'] : null;

if (!$id) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid component ID.'
    ]);
    exit;
}

if (empty($component_name) || empty($room_number) || empty($cupboard_number)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Component name, room number, and cupboard number are all required.'
    ]);
    exit;
}

try {
    if ($quantity !== null) {
        $quantity = max(0, $quantity);
        $is_available = $quantity > 0 ? 1 : 0;
        $stmt = $pdo->prepare("UPDATE componentsil SET component_name = :cname, room_number = :room, cupboard_number = :cupboard, quantity = :qty, is_available = :avail WHERE id = :id");
        $stmt->execute([
            ':cname' => $component_name,
            ':room' => $room_number,
            ':cupboard' => $cupboard_number,
            ':qty' => $quantity,
            ':avail' => $is_available,
            ':id' => $id
        ]);
    } else {
        $stmt = $pdo->prepare("UPDATE componentsil SET component_name = :cname, room_number = :room, cupboard_number = :cupboard WHERE id = :id");
        $stmt->execute([
            ':cname' => $component_name,
            ':room' => $room_number,
            ':cupboard' => $cupboard_number,
            ':id' => $id
        ]);
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Component updated successfully.',
        'data' => [
            'id' => $id,
            'component_name' => $component_name,
            'room_number' => $room_number,
            'cupboard_number' => $cupboard_number,
            'quantity' => $quantity
        ]
    ]);
} catch (Exception $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}

