<?php
require_once 'db.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("status" => "error", "message" => "يجب استخدام POST."), JSON_UNESCAPED_UNICODE);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);
$orderId = isset($input['order_id']) ? (int) $input['order_id'] : 0;

if ($orderId <= 0) {
    http_response_code(400);
    echo json_encode(array("status" => "error", "message" => "رقم الطلب غير صحيح."), JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    // يُسمح بالإلغاء فقط إذا كان الطلب لا يزال في حالة pending
    $stmtCheck = $pdo->prepare("SELECT status FROM orders WHERE id = :id");
    $stmtCheck->execute(array(':id' => $orderId));
    $order = $stmtCheck->fetch();

    if (!$order) {
        throw new Exception("الطلب غير موجود.");
    }

    if ($order['status'] !== 'pending') {
        throw new Exception("عذراً، لا يمكن إلغاء الطلب بعد بدء تحضيره!");
    }

    $stmtCancel = $pdo->prepare("UPDATE orders SET status = 'cancelled' WHERE id = :id");
    $stmtCancel->execute(array(':id' => $orderId));

    echo json_encode(array(
        "status" => "success",
        "message" => "تم إلغاء طلبك بنجاح."
    ), JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(array(
        "status" => "error",
        "message" => $e->getMessage()
    ), JSON_UNESCAPED_UNICODE);
}
?>