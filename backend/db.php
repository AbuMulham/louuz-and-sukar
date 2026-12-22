<?php
// تفعيل عرض الأخطاء أثناء التطوير لاكتشاف أي مشكلة بسرعة
ini_set('display_errors', 1);
error_reporting(E_ALL);

// السماح للواجهة الأمامية (React) بالاتصال مع ملفات PHP بدون حظر CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// بيانات الاتصال بقاعدة بيانات PostgreSQL المحلية
$host = "localhost";        // اسم السيرفر المحلي
$port = "5432";             // المنفذ الافتراضي لـ PostgreSQL
$dbname = "louuz_sokar_db"; // اسم قاعدة البيانات التي أنشأناها
$user = "postgres";         // اسم المستخدم الافتراضي
$password = "123456"; // ضع كلمة سر PostgreSQL الخاصة بجهازك مكان هذا النص

try {
    // بناء نص الاتصال (DSN) باستخدام مكتبة PDO
    $dsn = "pgsql:host=$host;port=$port;dbname=$dbname;";
    
    // إنشاء كائن الاتصال وتفعيل وضع الاستثناءات عند حدوث خطأ
    $pdo = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // إظهار أخطاء قاعدة البيانات بوضوح
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC // إرجاع البيانات كمصفوفة ترابطية
    ]);
    
} catch (PDOException $e) {
    // في حال فشل الاتصال، نرجع رسالة خطأ بصيغة JSON مفهومة
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        "status" => "error",
        "message" => "فشل الاتصال بقاعدة البيانات: " . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
?>