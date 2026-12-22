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
        "message" => "يجب استخدام طريقة POST."
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$action = $_POST['action'] ?? '';

try {
    // 1. حذف صنف
    if ($action === 'delete') {
        $id = isset($_POST['id']) ? (int) $_POST['id'] : 0;
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "معرف الصنف غير صالح."], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $stmt = $pdo->prepare("DELETE FROM items WHERE id = :id");
        $stmt->execute([':id' => $id]);
        echo json_encode(["status" => "success", "message" => "تم حذف الصنف بنجاح ✓"], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // دالة مساعدة لرفع الصورة
    $uploadImage = function ($prefixId) {
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = __DIR__ . '/uploads/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0777, true);
            }
            $ext = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
            if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])) {
                $ext = 'jpg';
            }
            $fileName = 'item_' . $prefixId . '_' . time() . '.' . $ext;
            if (move_uploaded_file($_FILES['image']['tmp_name'], $uploadDir . $fileName)) {
                return 'uploads/' . $fileName;
            }
        }
        return null;
    };

    // 2. إضافة صنف جديد
    if ($action === 'create') {
        $categoryId = isset($_POST['category_id']) ? (int) $_POST['category_id'] : 0;
        $name = isset($_POST['name']) ? trim($_POST['name']) : '';
        $price = isset($_POST['price']) ? (float) $_POST['price'] : 0;
        $prepTime = isset($_POST['prep_time_minutes']) ? (int) $_POST['prep_time_minutes'] : 5;

        if ($categoryId <= 0 || $name === '') {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "يرجى اختيار القسم وكتابة اسم الصنف."], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $imageUrl = $uploadImage('new');
        $stmt = $pdo->prepare("
            INSERT INTO items (category_id, name, price, prep_time_minutes, image_url, is_available)
            VALUES (:cat, :name, :price, :prep, :img, true)
        ");
        $stmt->execute([
            ':cat' => $categoryId,
            ':name' => $name,
            ':price' => $price,
            ':prep' => $prepTime,
            ':img' => $imageUrl
        ]);

        echo json_encode(["status" => "success", "message" => "تمت إضافة الصنف الجديد بنجاح ✓"], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 3. تعديل صنف موجود
    if ($action === 'update') {
        $id = isset($_POST['id']) ? (int) $_POST['id'] : 0;
        $name = isset($_POST['name']) ? trim($_POST['name']) : '';
        $price = isset($_POST['price']) ? (float) $_POST['price'] : 0;
        $prepTime = isset($_POST['prep_time_minutes']) ? (int) $_POST['prep_time_minutes'] : 5;

        if ($id <= 0 || $name === '') {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "بيانات الصنف غير مكتملة."], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $imageUrl = $uploadImage($id);
        if ($imageUrl !== null) {
            $stmt = $pdo->prepare("UPDATE items SET name = :name, price = :price, prep_time_minutes = :prep, image_url = :img WHERE id = :id");
            $stmt->execute([':name' => $name, ':price' => $price, ':prep' => $prepTime, ':img' => $imageUrl, ':id' => $id]);
        } else {
            $stmt = $pdo->prepare("UPDATE items SET name = :name, price = :price, prep_time_minutes = :prep WHERE id = :id");
            $stmt->execute([':name' => $name, ':price' => $price, ':prep' => $prepTime, ':id' => $id]);
        }

        echo json_encode(["status" => "success", "message" => "تم تحديث الصنف والصورة بنجاح ✓"], JSON_UNESCAPED_UNICODE);
        exit;
    }

    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "عملية غير معروفة."], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "خطأ في قاعدة البيانات: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
?>