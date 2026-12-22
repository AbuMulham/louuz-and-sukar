<?php
// استدعاء ملف الاتصال بقاعدة البيانات وترويسات CORS
require_once 'db.php';

// تحديد نوع البيانات المرجعة بصيغة JSON وتدعم اللغة العربية
header('Content-Type: application/json; charset=utf-8');

// التعامل مع طلبات الفحص المسبق (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// التأكد من أن الطلب مرسل بطريقة POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array(
        "status" => "error",
        "message" => "يجب استخدام طريقة POST لتحديث الحالة."
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

// قراءة البيانات المرسلة بصيغة JSON
$input = json_decode(file_get_contents("php://input"), true);

$orderId = isset($input['order_id']) ? (int) $input['order_id'] : 0;
$newStatus = isset($input['status']) ? trim($input['status']) : '';

// قائمة الحالات الخمس المعتمدة في النظام فقط
$allowedStatuses = array('pending', 'preparing', 'ready', 'done', 'cancelled');

if ($orderId <= 0 || !in_array($newStatus, $allowedStatuses)) {
    http_response_code(400);
    echo json_encode(array(
        "status" => "error",
        "message" => "رقم الطلب أو الحالة المطلوبة غير صالحة."
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    // تنفيذ استعلام التحديث في قاعدة البيانات
    $stmt = $pdo->prepare("UPDATE orders SET status = :status WHERE id = :id");
    $stmt->execute(array(
        ':status' => $newStatus,
        ':id' => $orderId
    ));

    // التأكد من أن الطلب موجود فعلاً وتم تعديله
    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(array(
            "status" => "error",
            "message" => "لم يتم العثور على الطلب المطلوب."
        ), JSON_UNESCAPED_UNICODE);
        exit;
    }

    echo json_encode(array(
        "status" => "success",
        "message" => "تم تحديث حالة الطلب بنجاح إلى " . $newStatus
    ), JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array(
        "status" => "error",
        "message" => "خطأ أثناء تحديث الحالة: " . $e->getMessage()
    ), JSON_UNESCAPED_UNICODE);
}
?>