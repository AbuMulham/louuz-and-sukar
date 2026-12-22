<?php
// استدعاء ملف الاتصال بقاعدة البيانات
require_once 'db.php';

// تحديد نوع المحتوى المرجع كـ JSON يدعم اللغة العربية
header('Content-Type: application/json; charset=utf-8');

try {
    // استعلام تجريبي لجلب عدد الأقسام وعدد الأصناف من القاعدة
    $stmtCat = $pdo->query("SELECT COUNT(*) AS total_categories FROM categories");
    $categoriesCount = $stmtCat->fetch()['total_categories'];

    $stmtItems = $pdo->query("SELECT COUNT(*) AS total_items FROM items");
    $itemsCount = $stmtItems->fetch()['total_items'];

    // إرجاع نتيجة النجاح مع الأرقام للتأكد
    echo json_encode([
        "status" => "success",
        "message" => "تم الاتصال بقاعدة بيانات Louuz&sukar بنجاح!",
        "categories_count" => $categoriesCount,
        "items_count" => $itemsCount
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "خطأ أثناء الاستعلام: " . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>