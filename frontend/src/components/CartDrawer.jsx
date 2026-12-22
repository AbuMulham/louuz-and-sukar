import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Clock,
  CheckCircle2,
  Phone,
  MapPin,
  Send,
  AlertCircle,
  Banknote,
  Sparkles,
  XCircle,
  Receipt,
  ChevronLeft,
} from "lucide-react";
import { CAFE_CONFIG, formatAllCurrencies } from "../config/cafeConfig";
import { soundFX } from "../utils/soundEffects";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  darkMode: _dm,
}) {
  const darkMode = true;
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState("table");
  const [tableNumber, setTableNumber] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [copiedShamCash, setCopiedShamCash] = useState(false);
  const SHAMCASH_ACCOUNT = "23b7bc0c3e261aae4da75f272f375a38";
  const [activeTicket, setActiveTicket] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const totalAmount = cart.reduce(
    (sum, entry) => sum + Number(entry.item.price || 0) * entry.quantity,
    0
  );

  const totalItemsCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const calculatedPrepMinutes = Math.max(
    4,
    cart.reduce(
      (sum, entry) =>
        sum +
        Math.max(2, Number(entry.item.prep_time_minutes || 3)) * entry.quantity,
      0
    )
  );

  const formatMoney = (val) =>
    Number(val || 0).toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  useEffect(() => {
    if (!activeTicket || !activeTicket.order_id) return;
    if (
      activeTicket.status === "done" ||
      activeTicket.status === "cancelled"
    ) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await fetch(CAFE_CONFIG.apiBaseUrl + "/get_orders.php");
        const data = await res.json();
        if (data.status === "success" && Array.isArray(data.orders)) {
          const found = data.orders.find(
            (o) => Number(o.id) === Number(activeTicket.order_id)
          );
          if (found && found.status !== activeTicket.status) {
            soundFX.playSoftPop();
            setActiveTicket((prev) => ({ ...prev, status: found.status }));
          }
        }
      } catch {
        // تجاهل
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeTicket]);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (cart.length === 0) {
      setErrorMsg("السلة فارغة، أضف بعض الأصناف أولاً.");
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg("يرجى إدخال الاسم لسهولة النداء.");
      return;
    }
    if (orderType === "table" && !tableNumber.trim()) {
      setErrorMsg("يرجى إدخال رقم الطاولة أو التبديل إلى قاعة محاضرة.");
      return;
    }
    if (orderType === "lecture" && !customerPhone.trim()) {
      setErrorMsg("رقم الواتساب إلزامي للطلبات من قاعات المحاضرات.");
      return;
    }

    setIsSubmitting(true);
    const combinedNotes = [
      notes.trim(),
      ...cart
        .filter((c) => c.note)
        .map((c) => c.item.name + " (" + c.note + ")"),
    ]
      .filter(Boolean)
      .join(" | ");

    const payload = {
      customer_name: customerName.trim(),
      table_number: orderType === "table" ? tableNumber.trim() : "",
      customer_phone: customerPhone.trim(),
      notes: combinedNotes,
      items: cart.map((c) => ({
        item_id: c.item.id,
        quantity: c.quantity,
      })),
    };

    try {
      const response = await fetch(
        CAFE_CONFIG.apiBaseUrl + "/create_order.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (data.status === "success") {
        soundFX.playSuccessChime();
        const fallbackOrderNumber = Math.floor(100 + Math.random() * 900);
        setActiveTicket({
          order_id: data.order_id || fallbackOrderNumber,
          estimated_wait_minutes:
            Number(data.estimated_wait_minutes) > 0
              ? data.estimated_wait_minutes
              : calculatedPrepMinutes,
          status: "pending",
          customer_name: customerName.trim(),
          table_number:
            orderType === "table"
              ? "طاولة " + tableNumber.trim()
              : "قاعة محاضرة",
          total: totalAmount,
          itemsSnapshot: [...cart],
        });
        onClearCart();
      } else {
        setErrorMsg(data.message || "تعذر إرسال الطلب، حاول مجدداً.");
      }
    } catch {
      setErrorMsg("تعذر الاتصال بالخادم، تأكد من تشغيل السيرفر المحلي.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleCancelOrder = async () => {
    if (!activeTicket || !activeTicket.order_id) return;
    setIsCancelling(true);
    try {
      const res = await fetch(CAFE_CONFIG.apiBaseUrl + "/cancel_order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: activeTicket.order_id }),
      });
      const data = await res.json();
      if (data.status === "success") {
        soundFX.playSoftPop();
        setActiveTicket((prev) => ({ ...prev, status: "cancelled" }));
      } else {
        setErrorMsg(data.message || "لا يمكن إلغاء الطلب بعد بدء التحضير.");
      }
    } catch {
      setErrorMsg("فشل الاتصال بالسيرفر لإلغاء الطلب.");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleShareWhatsApp = () => {
    if (!activeTicket) return;
    const lines = [
      "مرحباً " + CAFE_CONFIG.brandName + " ☕",
      "تذكرة طلب رقم: #" + activeTicket.order_id,
      "الاسم: " + activeTicket.customer_name,
      "الموقع: " + activeTicket.table_number,
      "------------------",
      ...activeTicket.itemsSnapshot.map(
        (c) => "• " + c.item.name + " (×" + c.quantity + ")"
      ),
      "------------------",
      "الإجمالي: " + formatMoney(activeTicket.total) + " " + CAFE_CONFIG.currency,
      "الدفع: " + (paymentMethod === "shamcash" ? "شام كاش" : "نقداً عند الاستلام"),
    ];
    const url =
      "https://wa.me" +
      CAFE_CONFIG.cafeWhatsApp +
      "?text=" +
      encodeURIComponent(lines.join("\n"));
    window.open(url, "_blank");
  };

  const statusSteps = [
    { key: "pending", label: "في الطابور" },
    { key: "preparing", label: "قيد التحضير" },
    { key: "ready", label: "جاهز" },
    { key: "done", label: "تم التسليم" },
  ];

  const currentStepIndex = activeTicket
    ? statusSteps.findIndex((s) => s.key === activeTicket.status)
    : 0;
    return (
    <AnimatePresence>
      {isOpen && (
        <div
          style={{ zIndex: 9999 }}
          className="fixed inset-0 flex items-end sm:items-stretch justify-end p-0 sm:p-3"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            onPointerDown={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs cursor-pointer"
          />

          <motion.div
            initial={{ y: "100%", x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: "100%", x: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="relative z-10 flex w-full max-h-[90vh] sm:max-h-full sm:h-full sm:max-w-md flex-col overflow-hidden rounded-t-3xl sm:rounded-none border-t sm:border-t-0 sm:border-r border-[#D49A57]/40 bg-[#1C1009] text-[#FAF3EB] shadow-2xl"
          >
            {/* صورة الخلفية المتحركة بهدوء وتغبيش ناعم */}
            <motion.img
              src="/admin-bg.jpg"
              alt="لوز وسكر"
              animate={{
                scale: [1.04, 1.07, 1.04],
                rotate: [0, 0.4, 0, -0.4, 0],
              }}
              transition={{
                duration: 24,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70 blur-[3px]"
            />

            {/* طبقة تظليل دافئة لوضوح الأصناف والأزرار */}
            <div className="pointer-events-none absolute inset-0 bg-[#160C07]/65" />

            {/* مقبض سحب للجوال */}
            <div className="relative z-10 mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-[#D49A57]/50 sm:hidden" />

            <div className="relative z-10 flex items-center justify-between border-b border-white/15 bg-[#140B06]/60 px-4 py-3.5 sm:px-5 sm:py-4 backdrop-blur-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4A2C18] to-[#2C180B] border border-[#C88A55]/40 shadow-sm">
                  {activeTicket ? (
                    <Receipt className="h-5 w-5 text-[#E0A96D]" />
                  ) : (
                    <ShoppingCart className="h-5 w-5 text-[#E0A96D]" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-extrabold">
                    {activeTicket ? "تذكرة طلبك المباشرة" : "سلة الطلبات"}
                  </h2>
                  <p className="text-xs opacity-70">
                    {activeTicket
                      ? "نظام الطابور الذكي"
                      : totalItemsCount > 0
                      ? totalItemsCount + " أصناف • مدة التجهيز (" + calculatedPrepMinutes + " دقائق)"
                      : "اختر ما يروق لمزاجك"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!activeTicket && cart.length > 0 && onClearCart && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={() => {
                      soundFX.playSoftPop();
                      onClearCart();
                    }}
                    title="إفراغ السلة بالكامل"
                    className="flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-500 transition hover:bg-rose-500 hover:text-white hover:shadow-md hover:shadow-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>إفراغ</span>
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2E211B] text-white hover:bg-[#3d2c24] transition"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
            <div className="relative z-10 flex-1 overflow-y-auto p-5 no-scrollbar">
              {activeTicket ? (
                <motion.div
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="relative overflow-hidden rounded-3xl shadow-xl border bg-[#231914] border-[#C88A55]/20"
                >
                  <div className="bg-gradient-to-br from-[#3B2110] via-[#4A2C18] to-[#26150A] p-5 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-[#E0A96D]">
                          رقم الدور في الطابور
                        </span>
                        <div dir="ltr" className="mt-0.5 text-3xl font-extrabold text-right">
                          #{activeTicket.order_id}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-white/10 px-3.5 py-2 backdrop-blur-md text-left border border-white/10">
                        <div className="flex items-center gap-1 text-[11px] text-[#F5EBE0]/85">
                          <Clock className="h-3.5 w-3.5 text-[#E0A96D]" />
                          <span>الانتظار المتوقع</span>
                        </div>
                        <div dir="ltr" className="text-base font-extrabold text-white">
                          {activeTicket.estimated_wait_minutes} min
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between px-4">
                    <div className="-mr-6 h-5 w-5 rounded-full bg-[#1A120E]" />
                    <div className="w-full border-b-2 border-dashed border-current opacity-15" />
                    <div className="-ml-6 h-5 w-5 rounded-full bg-[#1A120E]" />
                  </div>

                  <div className="p-5">
                    {activeTicket.status === "cancelled" ? (
                      <div className="mb-5 flex items-center gap-2.5 rounded-2xl bg-red-500/15 p-3.5 text-sm font-bold text-red-500">
                        <XCircle className="h-5 w-5 shrink-0" />
                        <span>تم إلغاء هذا الطلب.</span>
                      </div>
                    ) : (
                      <div className="mb-5">
                        <div className="mb-2.5 flex items-center justify-between text-xs font-bold">
                          <span>تتبع حالة التحضير</span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-500">
                            <span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" />
                            مباشر
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {statusSteps.map((step, idx) => {
                            const isDone = idx <= currentStepIndex;
                            const isCurrent = idx === currentStepIndex;
                            return (
                              <div key={step.key} className="flex flex-col gap-1.5">
                                <div className="h-2 overflow-hidden rounded-full bg-current/10">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: isDone ? "100%" : "0%" }}
                                    className={
                                      "h-full rounded-full " +
                                      (isCurrent ? "bg-[#C88A55]" : "bg-emerald-500")
                                    }
                                  />
                                </div>
                                <span
                                  className={
                                    "text-[10px] font-bold text-center " +
                                    (isDone ? "opacity-100" : "opacity-50")
                                  }
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5 rounded-2xl p-4 text-xs border bg-[#1A120E] border-[#C88A55]/15">
                      <div className="flex justify-between">
                        <span className="opacity-70">الاسم:</span>
                        <span className="font-bold">{activeTicket.customer_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-70">الموقع:</span>
                        <span className="font-bold">{activeTicket.table_number}</span>
                      </div>
                      <div className="flex justify-between border-t border-current/10 pt-2.5 text-sm">
                        <span className="font-bold">الإجمالي:</span>
                        <span dir="ltr" className="font-extrabold text-[#C88A55]">
                          {formatMoney(activeTicket.total)} {CAFE_CONFIG.currency}
                        </span>
                      </div>
                      <div dir="ltr" className="text-left text-[11px] font-extrabold text-[#E0A96D]/90">
                        ≈ {formatAllCurrencies(activeTicket.total).TRY} | {formatAllCurrencies(activeTicket.total).SYP}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-2.5">
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 text-sm font-bold text-white shadow-md hover:brightness-95 transition"
                      >
                        <Send className="h-4 w-4" />
                        <span>مشاركة الفاتورة عبر واتساب</span>
                      </motion.button>

                      {activeTicket.status === "pending" && (
                        <button
                          type="button"
                          disabled={isCancelling}
                          onClick={handleCancelOrder}
                          className="w-full rounded-2xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-bold text-red-500 hover:bg-red-500/20 transition"
                        >
                          {isCancelling ? "جاري الإلغاء..." : "إلغاء الطلب الآن"}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveTicket(null)}
                        className="mt-1 flex w-full items-center justify-center gap-1 rounded-2xl py-3 text-xs font-bold transition bg-[#2E211B] text-[#E0A96D]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#C88A55]" />
                        <span>إنشاء طلب جديد</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
                ) : cart.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex h-full flex-col items-center justify-center text-center py-12"
                >
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl shadow-sm border bg-[#231914] text-[#E0A96D] border-[#C88A55]/20">
                    <ShoppingCart className="h-9 w-9" />
                  </div>
                  <h3 className="text-base font-extrabold">سلتك فارغة حالياً</h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed opacity-70">
                    تصفح القائمة وأضف طلبك، وسنبدأ بتحضيره فوراً حسب دورك.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {cart.map((entry, idx) => (
                        <motion.div
                          key={entry.item.id + "-" + idx}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -30 }}
                          className="flex items-center justify-between gap-3 rounded-2xl p-3.5 border bg-[#231914] border-[#C88A55]/15"
                        >
                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-extrabold">
                              {entry.item.name}
                            </h4>
                            {entry.note && (
                              <p className="truncate text-[11px] font-medium text-[#C88A55]">
                                ملاحظة: {entry.note}
                              </p>
                            )}
                            <span dir="ltr" className="text-xs font-extrabold text-[#C88A55]">
                              {formatMoney(
                                Number(entry.item.price || 0) * entry.quantity
                              )}{" "}
                              {CAFE_CONFIG.currency}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 rounded-xl p-1 border bg-[#1A120E] border-[#C88A55]/20">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onUpdateQty(idx, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg shadow-2xs bg-[#2E211B] text-[#E0A96D]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </motion.button>
                            <span className="w-6 text-center text-xs font-extrabold">
                              {entry.quantity}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onUpdateQty(idx, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4A2C18] text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onRemoveItem(idx)}
                              className="mr-0.5 flex h-7 w-7 items-center justify-center rounded-lg text-red-500 hover:bg-red-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <div className="rounded-3xl p-4 border space-y-3.5 bg-[#231914] border-[#C88A55]/15">
                    <label className="block text-xs font-extrabold">
                      أين تتواجد حالياً؟
                    </label>

                    <div className="relative grid grid-cols-2 rounded-2xl p-1 border bg-[#1A120E] border-[#C88A55]/20">
                      {[
                        { id: "table", label: "طاولة في الكافيه", icon: MapPin },
                        { id: "lecture", label: "قاعة محاضرة", icon: Phone },
                      ].map((tab) => {
                        const Icon = tab.icon;
                        const active = orderType === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              soundFX.playSoftPop();
                              setOrderType(tab.id);
                            }}
                            className={
                              "relative z-10 flex items-center justify-center gap-1.5 py-2.5 text-xs font-extrabold transition-colors " +
                              (active ? "text-white" : "opacity-65")
                            }
                          >
                            {active && (
                              <motion.div
                                layoutId="orderTypePill"
                                transition={{
                                  type: "spring",
                                  stiffness: 400,
                                  damping: 30,
                                }}
                                className="absolute inset-0 -z-10 rounded-xl bg-[#4A2C18] shadow-sm"
                              />
                            )}
                            <Icon className="h-3.5 w-3.5" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="الاسم"
                      className="w-full rounded-2xl border px-4 py-3 text-right text-sm transition-all duration-300 hover:border-[#C88A55] hover:shadow-[0_0_15px_rgba(200,138,85,0.35)] focus:border-[#C88A55] focus:shadow-[0_0_18px_rgba(200,138,85,0.45)] focus:outline-none bg-[#1A120E] border-[#C88A55]/25 text-white placeholder:text-white/45"
                    />

                    {orderType === "table" ? (
                      <input
                        type="text"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        placeholder="رقم الطاولة"
                        className="w-full rounded-2xl border px-4 py-3 text-right text-sm transition-all duration-300 hover:border-[#C88A55] hover:shadow-[0_0_15px_rgba(200,138,85,0.35)] focus:border-[#C88A55] focus:shadow-[0_0_18px_rgba(200,138,85,0.45)] focus:outline-none bg-[#1A120E] border-[#C88A55]/25 text-white placeholder:text-white/45"
                      />
                    ) : (
                      <input
                        type="tel"
                        dir="rtl"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="رقم الواتساب للتواصل"
                        className="w-full rounded-2xl border px-4 py-3 text-right text-sm transition-all duration-300 hover:border-[#C88A55] hover:shadow-[0_0_15px_rgba(200,138,85,0.35)] focus:border-[#C88A55] focus:shadow-[0_0_18px_rgba(200,138,85,0.45)] focus:outline-none bg-[#1A120E] border-[#C88A55]/25 text-white placeholder:text-white/45"
                      />
                    )}

                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="ملاحظات إضافية (اختياري)"
                      className="w-full rounded-2xl border px-4 py-3 text-right text-sm transition-all duration-300 hover:border-[#C88A55] hover:shadow-[0_0_15px_rgba(200,138,85,0.35)] focus:border-[#C88A55] focus:shadow-[0_0_18px_rgba(200,138,85,0.45)] focus:outline-none bg-[#1A120E] border-[#C88A55]/25 text-white placeholder:text-white/45"
                    />
                    {/* اختيار طريقة الدفع */}
                    <div className="space-y-2.5 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playSoftPop();
                            setPaymentMethod("cash");
                          }}
                          className={
                            "flex items-center justify-center gap-1.5 rounded-2xl py-2.5 px-3 text-xs font-extrabold border transition " +
                            (paymentMethod === "cash"
                              ? "bg-[#4A2C18] text-white border-[#4A2C18]"
                              : "bg-[#2E211B] text-[#E0A96D] border-[#C88A55]/20")
                          }
                        >
                          <Banknote className="h-4 w-4 text-[#C88A55]" />
                          <span>نقداً عند الاستلام</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playSoftPop();
                            setPaymentMethod("shamcash");
                          }}
                          className={
                            "flex items-center justify-center gap-2 rounded-2xl py-2.5 px-3 text-xs font-extrabold border transition " +
                            (paymentMethod === "shamcash"
                              ? "bg-[#1E6B52] text-white border-[#1E6B52]"
                              : "bg-[#2E211B] text-[#E0A96D] border-[#C88A55]/20")
                          }
                        >
                          <img
                            src="/shamcash.png"
                            alt="شام كاش"
                            className="h-4 w-4 rounded-xs object-contain"
                          />
                          <span>شام كاش</span>
                        </button>
                      </div>

                      {paymentMethod === "shamcash" && (
                        <div className="flex items-center justify-between gap-3 rounded-2xl p-3 text-xs border bg-[#1A120E] border-emerald-500/30 text-[#FAF3EB]">
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <p className="font-extrabold text-emerald-400 flex items-center gap-1.5">
                              <img src="/shamcash.png" alt="" className="h-3.5 w-3.5 object-contain" />
                              <span>الدفع عبر شام كاش</span>
                            </p>
                            <div className="flex items-center gap-1.5">
                              <span
                                dir="ltr"
                                className="truncate rounded-lg bg-white/10 px-2 py-1 font-mono text-[10px] font-bold"
                              >
                                {SHAMCASH_ACCOUNT}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(SHAMCASH_ACCOUNT);
                                  setCopiedShamCash(true);
                                  setTimeout(() => setCopiedShamCash(false), 2500);
                                }}
                                className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-extrabold text-white hover:bg-emerald-700 transition cursor-pointer"
                              >
                                {copiedShamCash ? "تم النسخ ✓" : "نسخ"}
                              </button>
                            </div>
                          </div>

                          <img
                            src="/shamcash-qr.jpg"
                            alt="QR شام كاش"
                            className="h-14 w-14 shrink-0 rounded-xl border border-emerald-600/25 bg-white p-1 shadow-xs"
                          />
                        </div>
                      )}
                    </div>

                    {errorMsg && (
                      <div className="flex items-center gap-2 rounded-2xl bg-red-500/15 p-3.5 text-xs font-bold text-red-500 border border-red-500/25">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="rounded-3xl p-4 shadow-md border bg-[#231914] border-[#C88A55]/20">
                      <div className="mb-3.5 flex items-center justify-between">
                        <span className="text-xs font-bold opacity-75">
                          المستحق الإجمالي
                        </span>
                        <div dir="ltr" className="text-left">
                          <div className="text-xl font-extrabold text-[#E0A96D]">
                            {formatMoney(totalAmount)} {CAFE_CONFIG.currency}
                          </div>
                          <div className="text-xs font-bold text-[#E8D5C4]/85">
                            {formatAllCurrencies(totalAmount).TRY} | {formatAllCurrencies(totalAmount).SYP}
                          </div>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        type="submit"
                        disabled={isSubmitting}
                        className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-l from-[#3B2110] via-[#5C361D] to-[#4A2C18] py-3.5 text-sm font-extrabold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-[#C88A55]/45 border border-[#C88A55]/35 disabled:opacity-60"
                      >
                        <span className="pointer-events-none absolute -inset-1 bg-gradient-to-r from-transparent via-[#E0A96D]/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        <CheckCircle2 className="relative z-10 h-4 w-4 text-[#E0A96D] transition-transform duration-300 group-hover:scale-110" />
                        <span className="relative z-10">
                          {isSubmitting ? "جاري تثبيت طلبك..." : "تأكيد وإرسال الطلب"}
                        </span>
                        <ChevronLeft className="relative z-10 h-4 w-4 opacity-70 transition-transform duration-300 group-hover:-translate-x-1" />
                      </motion.button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}