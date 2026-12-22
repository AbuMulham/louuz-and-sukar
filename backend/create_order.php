<?php
require_once 'db.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        "status" => "error",
        "message" => "طريقة الطلب غير مسموحة، يجب استخدام POST."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

$customerName = isset($input['customer_name']) ? trim($input['customer_name']) : '';
$tableNumber = isset($input['table_number']) && trim($input['table_number']) !== '' ? trim($input['table_number']) : null;
$customerPhone = isset($input['customer_phone']) && trim($input['customer_phone']) !== '' ? trim($input['customer_phone']) : null;
$cartItems = isset($input['items']) && is_array($input['items']) ? $input['items'] : [];

if ($customerName === '' || count($cartItems) === 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "يرجى إدخال الاسم واختيار صنف واحد على الأقل."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($tableNumber === null && $customerPhone === null) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "للطلبات من قاعة المحاضرة، يرجى إدخال رقم الواتساب للتواصل."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$paymentMethod = isset($input['payment_method']) ? trim($input['payment_method']) : 'cash';

try {
    // تحصين أعمدة الجدول تلقائياً لمنع أي تجاوز رقمي (Out of range) مستقبلاً
    $pdo->exec("ALTER TABLE orders ALTER COLUMN estimated_wait_minutes TYPE BIGINT");
    $pdo->exec("ALTER TABLE orders ALTER COLUMN table_number TYPE VARCHAR(50)");
    $pdo->exec("ALTER TABLE orders ALTER COLUMN customer_phone TYPE VARCHAR(50)");

    $pdo->beginTransaction();

    $totalPrice = 0;
    $currentOrderPrepTime = 0;
    $validatedItems = [];

    $stmtItem = $pdo->prepare("SELECT id, name, price, prep_time_minutes, is_available FROM items WHERE id = :id");

    foreach ($cartItems as $cartItem) {
        $itemId = isset($cartItem['item_id']) ? (int) $cartItem['item_id'] : 0;
        $quantity = isset($cartItem['quantity']) ? (int) $cartItem['quantity'] : 0;

        if ($itemId <= 0 || $quantity <= 0) {
            continue;
        }

        $stmtItem->execute([':id' => $itemId]);
        $dbItem = $stmtItem->fetch();

        if (!$dbItem || !$dbItem['is_available']) {
            throw new Exception("أحد الأصناف المختارة غير متوفر حالياً.");
        }

        $unitPrice = (float) $dbItem['price'];
        $prepTime = max(2, (int) $dbItem['prep_time_minutes']);

        $totalPrice += ($unitPrice * $quantity);
        $currentOrderPrepTime += $prepTime + (($quantity - 1) * (int) ceil($prepTime * 0.5));

        $validatedItems[] = [
            'item_id' => $itemId,
            'name' => $dbItem['name'],
            'quantity' => $quantity,
            'unit_price' => $unitPrice
        ];
    }

    if (count($validatedItems) === 0) {
        throw new Exception("السلة لا تحتوي على أصناف صالحة.");
    }

    // حساب وقت انتظار الطابور الحالي لطلبات اليوم فقط بسقف واقعي
    $stmtQueue = $pdo->query("
        SELECT COALESCE(SUM(LEAST(estimated_wait_minutes, 60)), 0) AS queue_wait 
        FROM orders 
        WHERE status IN ('pending', 'preparing')
          AND created_at >= CURRENT_DATE
    ");
    $previousQueueWait = min(120, (int) $stmtQueue->fetch()['queue_wait']);
    $estimatedWaitMinutes = max(3, $previousQueueWait + $currentOrderPrepTime);

    $stmtOrder = $pdo->prepare("
        INSERT INTO orders (customer_name, table_number, customer_phone, payment_method, status, total_price, estimated_wait_minutes)
        VALUES (:customer_name, :table_number, :customer_phone, :payment_method, 'pending', :total_price, :estimated_wait_minutes)
        RETURNING id, created_at
    ");
    $stmtOrder->execute([
        ':customer_name' => $customerName,
        ':table_number' => $tableNumber,
        ':customer_phone' => $customerPhone,
        ':payment_method' => $paymentMethod,
        ':total_price' => round($totalPrice, 2),
        ':estimated_wait_minutes' => $estimatedWaitMinutes
    ]);
    $newOrder = $stmtOrder->fetch();
    $orderId = (int) $newOrder['id'];

    $stmtOrderItem = $pdo->prepare("
        INSERT INTO order_items (order_id, item_id, quantity, unit_price)
        VALUES (:order_id, :item_id, :quantity, :unit_price)
    ");

    foreach ($validatedItems as $vItem) {
        $stmtOrderItem->execute([
            ':order_id' => $orderId,
            ':item_id' => $vItem['item_id'],
            ':quantity' => $vItem['quantity'],
            ':unit_price' => $vItem['unit_price']
        ]);
    }

    $pdo->commit();

    $stmtAhead = $pdo->prepare("SELECT COUNT(*) AS ahead_count FROM orders WHERE status IN ('pending', 'preparing') AND id < :id AND created_at >= CURRENT_DATE");
    $stmtAhead->execute([':id' => $orderId]);
    $ordersAhead = (int) $stmtAhead->fetch()['ahead_count'];

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "تم إرسال طلبك بنجاح!",
        "order_id" => $orderId,
        "estimated_wait_minutes" => $estimatedWaitMinutes,
        "ticket" => [
            "order_id" => $orderId,
            "customer_name" => $customerName,
            "table_number" => $tableNumber,
            "customer_phone" => $customerPhone,
            "payment_method" => $paymentMethod,
            "total_price" => round($totalPrice, 2),
            "estimated_wait_minutes" => $estimatedWaitMinutes,
            "orders_ahead" => $ordersAhead,
            "status" => "pending",
            "created_at" => $newOrder['created_at'],
            "items" => $validatedItems
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>