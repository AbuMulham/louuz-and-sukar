<?php
// استدعاء ملف الاتصال بقاعدة البيانات وترويسات CORS
require_once 'db.php';

// تحديد نوع البيانات المرجعة بصيغة JSON وتدعم اللغة العربية
header('Content-Type: application/json; charset=utf-8');

try {
    // 1. جلب جميع الأقسام المفعّلة مرتبة حسب عمود display_order
    $stmtCategories = $pdo->query("
        SELECT id, name, display_order 
        FROM categories 
        WHERE is_active = TRUE 
        ORDER BY display_order ASC, id ASC
    ");
    $categories = $stmtCategories->fetchAll();

    // 2. جلب جميع الأصناف المتوفرة من قاعدة البيانات
    $stmtItems = $pdo->query("
        SELECT id, category_id, name, price, prep_time_minutes, image_url 
        FROM items 
        WHERE is_available = TRUE 
        ORDER BY id ASC
    ");
    $items = $stmtItems->fetchAll();

    // 3. تجميع الأصناف داخل القسم التابع لها لتسهيل عرضها في React
    $menu = array();
    foreach ($categories as $category) {
        $categoryId = $category['id'];
        $categoryItems = array();

        // البحث عن الأصناف التابعة لهذا القسم
        foreach ($items as $item) {
            if ($item['category_id'] == $categoryId) {
                // تحويل السعر لرقم عشري صريح لضمان دقة الحسابات في الواجهة
                $item['price'] = (float) $item['price'];
                array_push($categoryItems, $item);
            }
        }

        // إضافة القسم مع أصنافه إلى القائمة النهائية
        array_push($menu, [
            "id" => $categoryId,
            "name" => $category['name'],
            "display_order" => $category['display_order'],
            "items" => $categoryItems
        ]);
    }

    // 4. إرسال المنيو الكامل بصيغة JSON
    echo json_encode([
        "status" => "success",
        "menu" => $menu
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    // في حال حدوث خطأ في الاستعلام
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "حدث خطأ أثناء جلب المنيو: " . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>