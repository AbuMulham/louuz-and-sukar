import os
import psycopg2
import qrcode

# إعدادات الاتصال بقاعدة بيانات كافيه Louuz&sukar
DB_CONFIG = {
    "host": "localhost",
    "port": "5432",
    "dbname": "louuz_sokar_db",
    "user": "postgres",
    "password": "123456"
}

def generate_table_qr_codes(base_url="http://localhost:5173", tables_count=5):
    """
    توليد رموز QR Code لطاولات الكافيه وقاعات المحاضرات وحفظها كصور PNG
    """
    output_dir = os.path.join(os.path.dirname(__file__), "qr_codes")
    os.makedirs(output_dir, exist_ok=True)

    print("\n--- جاري توليد رموز QR Code للطاولات ---")
    for table_num in range(1, tables_count + 1):
        table_url = f"{base_url}/?table={table_num}"
        qr_img = qrcode.make(table_url)
        file_path = os.path.join(output_dir, f"table_{table_num}_qr.png")
        qr_img.save(file_path)
        print(f"[تم] إنشاء QR لطاولة رقم {table_num} -> {file_path}")

    # توليد رمز QR خاص بقاعات المحاضرات
    lecture_url = f"{base_url}/?source=lecture_hall"
    qr_lecture = qrcode.make(lecture_url)
    lecture_path = os.path.join(output_dir, "lecture_hall_qr.png")
    qr_lecture.save(lecture_path)
    print(f"[تم] إنشاء QR لقاعات المحاضرات -> {lecture_path}")


def analyze_cafe_performance():
    """
    الاتصال بقاعدة البيانات وتحليل أداء المبيعات والطلبات لمادة هندسة البرمجيات
    """
    print("\n==============================================")
    print("   تقرير تحليل أداء كافيه Louuz&sukar (Python)")
    print("==============================================")

    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()

        # 1. حساب إجمالي الطلبات والإيرادات والطلبات الملغاة
        cursor.execute("""
            SELECT 
                COUNT(*) AS total_orders,
                COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_price ELSE 0 END), 0) AS total_revenue,
                COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS cancelled_orders
            FROM orders;
        """)
        total_orders, total_revenue, cancelled_orders = cursor.fetchone()

        print(f"• إجمالي الطلبات المسجلة في النظام : {total_orders} طلب")
        print(f"• إجمالي الإيرادات الفعلية (بالدولار): {float(total_revenue):.2f} $")
        print(f"• عدد الطلبات الملغاة               : {cancelled_orders} طلب")

        # 2. جلب أكثر 5 أصناف طلباً في الكافيه
        cursor.execute("""
            SELECT i.name, SUM(oi.quantity) AS total_qty
            FROM order_items oi
            JOIN items i ON oi.item_id = i.id
            JOIN orders o ON oi.order_id = o.id
            WHERE o.status != 'cancelled'
            GROUP BY i.name
            ORDER BY total_qty DESC
            LIMIT 5;
        """)
        top_items = cursor.fetchall()

        print("\n--- أكثر الأصناف طلباً ---")
        if not top_items:
            print("لا توجد مبيعات مسجلة بعد لعرض الأكثر طلباً.")
        else:
            for idx, (item_name, qty) in enumerate(top_items, start=1):
                print(f"  {idx}. {item_name} ({qty} قطعة)")

        cursor.close()
        conn.close()
        print("==============================================\n")

    except Exception as error:
        print(f"[خطأ] تعذر الاتصال بقاعدة البيانات: {error}")


if __name__ == "__main__":
    generate_table_qr_codes()
    analyze_cafe_performance()