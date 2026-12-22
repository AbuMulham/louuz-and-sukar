<?php
// استدعاء ملف الاتصال بقاعدة البيانات وترويسات CORS
require_once 'db.php';

// تحديد نوع البيانات المرجعة بصيغة JSON وتدعم اللغة العربية
header('Content-Type: application/json; charset=utf-8');

try {
    // 1. جلب جميع الطلبات مرتبة حسب رقم الدور (الأقدم أولاً FIFO)
    // نعطي الأولوية للطلبات النشطة في الأعلى ثم الطلبات المنتهية
    $stmtOrders = $pdo->query("
        SELECT 
            id, 
            customer_name, 
            table_number, 
            payment_method, 
            status, 
            total_price, 
            estimated_wait_minutes, 
            created_at
        FROM orders
        ORDER BY 
            CASE 
                WHEN status IN ('pending', 'preparing', 'ready') THEN 1 
                ELSE 2 
            END ASC,
            id ASC
    ");
    $orders = $stmtOrders->fetchAll();

    // 2. تجهيز استعلام لجلب أصناف كل طلب من جدول order_items وربطه بجدول items لمعرفة اسم الصنف
    $stmtItems = $pdo->prepare("
        SELECT 
            oi.item_id,
            i.name AS item_name,
            oi.quantity,
            oi.unit_price
        FROM order_items oi
        JOIN items i ON oi.item_id = i.id
        WHERE oi.order_id = :order_id
    ");

    // 3. دمج الأصناف داخل كل طلب
    $resultOrders = array();
    foreach ($orders as $order) {
        $stmtItems->execute(array(':order_id' => $order['id']));
        $orderItems = $stmtItems->fetchAll();

        // تحويل السعر لرقم عشري صريح
        $order['total_price'] = (float) $order['total_price'];
        $order['items'] = $orderItems;

        array_push($resultOrders, $order);
    }

    // 4. إرسال قائمة الطلبات الكاملة بصيغة JSON
    echo json_encode(array(
        "status" => "success",
        "orders" => $resultOrders
    ), JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array(
        "status" => "error",
        "message" => "خطأ أثناء جلب الطلبات: " . $e->getMessage()
    ), JSON_UNESCAPED_UNICODE);
}
?>