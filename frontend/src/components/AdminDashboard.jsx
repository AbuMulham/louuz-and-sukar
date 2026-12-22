import { motion } from 'framer-motion';
import React, { useState, useEffect, useRef } from 'react';
import * as FramerMotion from 'framer-motion';
import {
  X,
  ReceiptText,
  Utensils,
  RefreshCw,
  Clock,
  ChefHat,
  BellRing,
  XCircle,
  Upload,
  Save,
  Phone,
  MapPin,
  Check,
  Trash2,
  Plus,
  Flame,
} from 'lucide-react';
import {
  getExchangeRates,
  saveExchangeRates,
  getBestSellerNames,
  saveBestSellerNames,
} from '../config/cafeConfig';
// رمز الدخول السري لصاحب الكافيه
const ADMIN_PIN = '2026';

export default function AdminDashboard({ isOpen, onClose, onMenuUpdated }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');

  const [orders, setOrders] = useState([]);
  const [menuCategories, setMenuCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  const scrollContainerRef = useRef(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newCategoryId, setNewCategoryId] = useState('');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newPrepTime, setNewPrepTime] = useState('5');
  const [newImageFile, setNewImageFile] = useState(null);
  const [bestSellers, setBestSellers] = useState(() => getBestSellerNames());

  const scrollToTopSmooth = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleBestSeller = (itemName) => {
    const cleanName = itemName.trim();
    const updated = bestSellers.includes(cleanName)
      ? bestSellers.filter((n) => n !== cleanName)
      : [...bestSellers, cleanName];
    setBestSellers(updated);
    saveBestSellerNames(updated);
    setStatusMessage(
      bestSellers.includes(cleanName)
        ? 'تمت إزالة "' + cleanName + '" من الأكثر طلباً'
        : 'تم تمييز "' + cleanName + '" ضمن الأكثر طلباً ✓'
    );
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleCreateNewItem = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newCategoryId) return;

    const formData = new FormData();
    formData.append('action', 'create');
    formData.append('category_id', newCategoryId);
    formData.append('name', newName.trim());
    formData.append('price', newPrice || '0');
    formData.append('prep_time_minutes', newPrepTime || '5');
    if (newImageFile) {
      formData.append('image', newImageFile);
    }

    try {
      const res = await fetch('http://localhost:8000/manage_items.php', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setStatusMessage('تمت إضافة الصنف الجديد بنجاح ✓');
        setIsAddingNew(false);
        setNewName('');
        setNewPrice('');
        setNewPrepTime('5');
        setNewImageFile(null);
        fetchAdminMenu();
        if (onMenuUpdated) onMenuUpdated();
        setTimeout(() => setStatusMessage(''), 3000);
      } else {
        alert(data.message);
      }
    } catch {
      alert('فشل الاتصال بالسيرفر لإضافة الصنف.');
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm('هل أنت متأكد من حذف صنف "' + item.name + '" نهائياً؟')) return;

    const formData = new FormData();
    formData.append('action', 'delete');
    formData.append('id', item.id);

    try {
      const res = await fetch('http://localhost:8000/manage_items.php', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setStatusMessage('تم حذف الصنف بنجاح ✓');
        fetchAdminMenu();
        if (onMenuUpdated) onMenuUpdated();
        setTimeout(() => setStatusMessage(''), 3000);
      } else {
        alert(data.message);
      }
    } catch {
      alert('فشل الاتصال بالسيرفر لحذف الصنف.');
    }
  };


  const [editName, setEditName] = useState('');
  const [editPrepTime, setEditPrepTime] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [rates, setRates] = useState(() => getExchangeRates());
  const [isFetchingRate, setIsFetchingRate] = useState(false);

  const [isErrorMsg, setIsErrorMsg] = useState(false);

  const handleFetchLiveTryRate = async () => {
    setIsFetchingRate(true);
    setIsErrorMsg(false);
    try {
      const res = await fetch('http://localhost:8000/get_rates.php');
      const data = await res.json();
      if (data && data.status === 'success' && data.TRY) {
        const fetchedSyp = data.SYP
          ? data.SYP > 1000
            ? Math.round(data.SYP / 100)
            : Math.round(data.SYP)
          : rates.SYP;

        const updated = {
          TRY: data.TRY,
          SYP: fetchedSyp,
        };
        setRates(updated);
        saveExchangeRates(updated);
        setStatusMessage(
          'تم تحديث الصرف تلقائياً: ' + updated.TRY + ' ₺ | ' + updated.SYP + ' ل.س جديد ✓'
        );
        setTimeout(() => setStatusMessage(''), 4000);
      } else {
        throw new Error('no_rate');
      }
    } catch {
      setIsErrorMsg(true);
      setStatusMessage('تعذّر جلب السعر العالمي من الباك إند، تأكد من تشغيل PHP أو أدخله يدوياً.');
      setTimeout(() => {
        setStatusMessage('');
        setIsErrorMsg(false);
      }, 4000);
    } finally {
      setIsFetchingRate(false);
    }
  };

  const handleSaveManualRates = () => {
    const cleanRates = {
      TRY: Number(rates.TRY) > 0 ? Number(rates.TRY) : 50.97,
      SYP: Number(rates.SYP) > 0 ? Number(rates.SYP) : 154,
    };
    setRates(cleanRates);
    saveExchangeRates(cleanRates);
    setStatusMessage(
      'تم حفظ الصرف: 1$ = ' + cleanRates.TRY + ' ₺ | ' + cleanRates.SYP + ' ل.س جديد ✓'
    );
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const MotionDiv = FramerMotion.motion.div;
  const AnimatePresence = FramerMotion.AnimatePresence;

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchOrders();
      fetchAdminMenu();
    }
  }, [isOpen, isAuthenticated]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setIsAuthenticated(true);
      setPinError('');
    } else {
      setPinError('رمز الدخول غير صحيح، يرجى المحاولة مرة أخرى');
      setPinInput('');
    }
  };

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:8000/get_orders.php');
      const data = await res.json();
      if (data.status === 'success') {
        setOrders(data.orders);
      }
    } catch {
      setStatusMessage('تعذّر جلب الطلبات من السيرفر.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAdminMenu = async () => {
    try {
      const res = await fetch('http://localhost:8000/get_menu.php');
      const data = await res.json();
      if (data.status === 'success') {
        setMenuCategories(data.menu);
      }
    } catch {
      setStatusMessage('تعذّر جلب المنيو.');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch('http://localhost:8000/update_order_status.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId, status: newStatus }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        fetchOrders();
      }
    } catch {
      alert('خطأ أثناء تحديث حالة الطلب.');
    }
  };

  const handleSaveItemEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    const formData = new FormData();
    formData.append('action', 'update');
    formData.append('id', editingItem.id);
    formData.append('name', editName);
    formData.append('price', editPrice);
    formData.append('prep_time_minutes', editPrepTime);
    formData.append('is_available', 'true');
    if (editImageFile) {
      formData.append('image', editImageFile);
    }

    try {
      const res = await fetch('http://localhost:8000/manage_items.php', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.status === 'success') {
        setStatusMessage('تم تحديث الصنف بنجاح!');
        setEditingItem(null);
        setEditImageFile(null);
        fetchAdminMenu();
        if (onMenuUpdated) onMenuUpdated();
        setTimeout(() => setStatusMessage(''), 3000);
      } else {
        alert(data.message);
      }
    } catch {
      alert('فشل الاتصال بالسيرفر لحفظ التعديل.');
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'pending') return { label: 'قيد الانتظار', cls: 'bg-amber-500/20 text-amber-200 border border-amber-400/35' };
    if (status === 'preparing') return { label: 'جاري التحضير', cls: 'bg-blue-500/20 text-blue-200 border border-blue-400/35' };
    if (status === 'ready') return { label: 'جاهز للاستلام', cls: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35' };
    if (status === 'done') return { label: 'تم التسليم', cls: 'bg-white/15 text-[#FAF3EB] border border-white/25' };
    return { label: 'ملغى', cls: 'bg-rose-500/20 text-rose-200 border border-rose-400/35' };
  };

  const handleClearAllOrders = () => {
    if (!orders || orders.length === 0) return;
    if (window.confirm('هل تريد مسح جميع التذاكر من شاشة العرض الحالية؟')) {
      setOrders([]);
      setStatusMessage('تمت تصفية سجل الطلبات بنجاح ✓');
      setTimeout(() => setStatusMessage(''), 3000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#140B06]/80 backdrop-blur-md z-50 flex items-center justify-center p-3 md:p-6"
        >
          <MotionDiv
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 20 }}
            className="relative flex w-full max-w-5xl max-h-[90vh] flex-col overflow-hidden rounded-[34px] border border-[#D49A57]/40 bg-[#1C1009] text-[#FAF3EB] shadow-2xl"
          >
            {/* صورة الخلفية المتحركة بهدوء وتغبيش ناعم */}
            <MotionDiv
              animate={{
                scale: [1.03, 1.06, 1.03],
                rotate: [0, 0.4, 0, -0.4, 0],
              }}
              transition={{
                duration: 24,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="pointer-events-none absolute inset-0"
            >
              <img
                src="/admin-bg.jpg"
                alt="لوز وسكر"
                className="h-full w-full object-cover object-center opacity-65 blur-[3px]"
              />
            </MotionDiv>

            {/* طبقة تظليل دافئة مريحة للعين */}
            <div className="pointer-events-none absolute inset-0 bg-[#140B06]/70" />
            {/* الشريط العلوي للوحة التحكم */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/15 bg-[#140B06]/75 px-6 py-4 backdrop-blur-xs">
              <div className="flex items-center gap-3">
                <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#D49A57]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D49A57]" />
                </span>
                <h2 className="border-b-2 border-[#D49A57] pb-0.5 text-base md:text-lg font-black text-[#FAF3EB]">
                  لوحة تحكم كافيه Louuz & Sukar
                </h2>
              </div>
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#FAF3EB] hover:border-[#D49A57] hover:bg-[#D49A57] hover:text-[#1C110A] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isAuthenticated ? (
              <div className="relative z-10 flex min-h-[75vh] w-full items-center justify-center p-4">
                <form
                  onSubmit={handlePinSubmit}
                  className="w-full max-w-[380px] rounded-[34px] border border-[#D49A57]/40 bg-[#1C1009]/55 px-7 py-10 text-white shadow-xl backdrop-blur-xs"
                >
                  <div className="mb-8 flex items-center gap-3">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#D49A57]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D49A57]" />
                    </span>
                    <span className="border-b-2 border-[#D49A57] pb-1 text-base font-black tracking-wide text-[#FAF3EB]">
                      دخول الإدارة
                    </span>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#FAF3EB]">
                        رمز الدخول السري
                      </label>
                      <input
                        type="password"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder="أدخل الرمز"
                        autoFocus
                        className="w-full rounded-full border border-[#D49A57]/45 bg-[#140B06]/65 px-5 py-3.5 text-center text-lg font-black tracking-[0.4em] text-white placeholder-white/45 transition-all duration-300 hover:border-[#D49A57] focus:border-[#D49A57] focus:bg-[#140B06]/85 focus:shadow-[0_0_18px_rgba(212,154,87,0.4)] focus:outline-none"
                      />
                    </div>

                    {pinError && (
                      <p className="rounded-full bg-rose-500/25 border border-rose-400/35 py-1.5 text-center text-xs font-bold text-rose-100">
                        {pinError}
                      </p>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      type="submit"
                      className="mt-2 w-full rounded-full bg-[#D49A57] py-3.5 text-sm font-black text-[#1C110A] shadow-lg shadow-[#D49A57]/30 transition-all duration-300 hover:bg-[#E0A96D] hover:shadow-[0_0_22px_rgba(212,154,87,0.6)] cursor-pointer"
                    >
                      تسجيل الدخول
                    </motion.button>
                  </div>

                  <div className="mt-10 text-center">
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-xs font-bold text-[#FAF3EB]/85 hover:text-[#D49A57] transition cursor-pointer"
                    >
                      العودة إلى قائمة الكافيه
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                {/* شريط التبويبات الداخلي */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-[#140B06]/65 px-6 py-3.5 backdrop-blur-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTab('orders')}
                      className={
                        'px-4 py-2 rounded-full text-xs md:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-all ' +
                        (activeTab === 'orders'
                          ? 'bg-[#D49A57] text-[#1C110A] shadow-md shadow-[#D49A57]/25'
                          : 'bg-white/10 text-[#FAF3EB] border border-white/15 hover:border-[#D49A57]/50')
                      }
                    >
                      <ReceiptText className="w-4 h-4" />
                      <span>طابور الطلبات</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('menu')}
                      className={
                        'px-4 py-2 rounded-full text-xs md:text-sm font-black flex items-center gap-2 transition cursor-pointer ' +
                        (activeTab === 'menu'
                          ? 'bg-[#D49A57] text-[#1C110A] shadow-md shadow-[#D49A57]/25'
                          : 'bg-white/10 text-[#FAF3EB] border border-white/15 hover:border-[#D49A57]/50')
                      }
                    >
                      <Utensils className="w-4 h-4" />
                      <span>إدارة الأصناف والصور</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeTab === 'menu' && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(null);
                          if (menuCategories.length > 0 && !newCategoryId) {
                            setNewCategoryId(String(menuCategories[0].id));
                          }
                          setIsAddingNew(true);
                          scrollToTopSmooth();
                        }}
                        className="px-4 py-2 rounded-full bg-[#1B5E3A] hover:bg-[#237A4B] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>إضافة صنف جديد</span>
                      </button>
                    )}
                    {activeTab === 'orders' && orders.length > 0 && (
                      <button
                        onClick={handleClearAllOrders}
                        title="مسح جميع التذاكر من الشاشة"
                        className="px-3.5 py-2 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/35 hover:bg-rose-600 hover:text-white text-xs font-extrabold flex items-center gap-1.5 transition-all duration-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>تصفية السجل</span>
                      </button>
                    )}

                    <button
                      onClick={fetchOrders}
                      className="group px-4 py-2 rounded-full bg-[#1B5E3A] hover:bg-[#237A4B] text-white text-xs font-extrabold flex items-center gap-1.5 transition-all duration-300 hover:shadow-[0_0_16px_rgba(35,122,75,0.65)] cursor-pointer"
                    >
                      <RefreshCw className={'w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-180 ' + (isLoading ? 'animate-spin' : '')} />
                      <span>تحديث الطلبات</span>
                    </button>
                  </div>
                </div>
                {/* شريط تحديث أسعار الصرف اليومية (تركي + سوري جديد) */}
                <div className="relative z-10 mx-5 sm:mx-6 mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D49A57]/35 bg-[#140B06]/75 px-4 py-3 backdrop-blur-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-[#E0A96D]">1 $ =</span>
                      <input
                        type="number"
                        step="0.1"
                        value={rates.TRY}
                        onChange={(e) => setRates({ ...rates, TRY: e.target.value })}
                        className="w-20 rounded-xl border border-[#D49A57]/40 bg-[#1C1009] px-2.5 py-1.5 text-center text-xs font-black text-white focus:border-[#D49A57] focus:outline-none"
                      />
                      <span className="text-xs font-bold text-[#FAF3EB]">₺ تركي</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-[#E0A96D]">1 $ =</span>
                      <input
                        type="number"
                        step="100"
                        value={rates.SYP}
                        onChange={(e) => setRates({ ...rates, SYP: e.target.value })}
                        className="w-24 rounded-xl border border-[#D49A57]/40 bg-[#1C1009] px-2.5 py-1.5 text-center text-xs font-black text-white focus:border-[#D49A57] focus:outline-none"
                      />
                      <span className="text-xs font-bold text-[#FAF3EB]">ل.س جديد</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleFetchLiveTryRate}
                      className="px-3 py-1.5 rounded-full border border-[#D49A57]/45 bg-[#D49A57]/15 hover:bg-[#D49A57] text-[#E0A96D] hover:text-[#1C110A] text-xs font-extrabold transition cursor-pointer"
                    >
                      {isFetchingRate ? 'جاري الجلب...' : 'تحديث الصرف تلقائياً'}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveManualRates}
                      className="px-3.5 py-1.5 rounded-full bg-[#1B5E3A] hover:bg-[#237A4B] text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      حفظ الصرف
                    </button>
                  </div>
                </div>

                {statusMessage && (
                  <div
                    className={
                      'relative z-10 mx-6 mt-3 rounded-2xl border px-4 py-2 text-center text-xs font-extrabold ' +
                      (isErrorMsg
                        ? 'border-rose-400/45 bg-rose-500/25 text-rose-100'
                        : 'border-emerald-400/35 bg-emerald-500/20 text-emerald-200')
                    }
                  >
                    {statusMessage}
                  </div>
                )}

                <div ref={scrollContainerRef} className="relative z-10 flex-1 overflow-y-auto p-5 sm:p-6">
                  {activeTab === 'orders' ? (
                    orders.length === 0 ? (
                      <div className="mx-auto my-12 max-w-sm rounded-3xl border border-[#D49A57]/30 bg-[#140B06]/70 p-8 text-center text-sm font-bold text-[#E8D5C4]">
                        لا توجد طلبات مسجلة في قاعدة البيانات حتى الآن.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {orders.map((order) => {
                          const badge = getStatusBadge(order.status);
                          return (
                            <div
                              key={order.id}
                              className="group relative overflow-hidden rounded-3xl border border-[#D49A57]/35 bg-[#140B06]/80 p-5 shadow-lg backdrop-blur-xs transition-all duration-300 hover:border-[#D49A57] hover:shadow-xl hover:shadow-[#D49A57]/15"
                            >
                              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-l from-[#D49A57] via-[#E0A96D] to-[#8B5A2B]" />

                              <div className="flex items-center justify-between mb-3.5 pt-1">
                                <div className="flex items-center gap-2.5">
                                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] text-[#E0A96D] font-black text-xs">
                                    #{order.id}
                                  </span>
                                  <div>
                                    <h4 className="font-black text-sm text-[#FAF3EB]">
                                      {order.customer_name || 'زبون الكافيه'}
                                    </h4>
                                    <span className="flex items-center gap-1 text-[11px] font-bold text-[#E8D5C4]/75">
                                      <MapPin className="w-3 h-3 text-[#D49A57]" />
                                      {order.table_number ? 'طاولة ' + order.table_number : 'طلب سفري'}
                                    </span>
                                  </div>
                                </div>

                                <span className={'text-[11px] font-extrabold px-3 py-1 rounded-full ' + badge.cls}>
                                  {badge.label}
                                </span>
                              </div>

                              {order.customer_phone && (
                                <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200">
                                  <Phone className="w-3.5 h-3.5" />
                                  <span dir="ltr">{order.customer_phone}</span>
                                </div>
                              )}

                              <div className="space-y-1.5 py-2.5 mb-3 border-t border-b border-dashed border-white/15">
                                {order.items.map((it, idx) => (
                                  <div key={idx} className="flex items-center justify-between text-xs font-bold text-[#E8D5C4]">
                                    <span className="flex items-center gap-1.5">
                                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[#D49A57]/20 px-1 text-[10px] font-black text-[#E0A96D]">
                                        {it.quantity}×
                                      </span>
                                      <span>{it.item_name}</span>
                                    </span>
                                    <span dir="ltr" className="font-extrabold text-[#FAF3EB]">
                                      {(Number(it.unit_price) * it.quantity).toFixed(2).replace(/\.00$/, '')} $
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className="flex items-center justify-between mb-3.5 px-1">
                                <span className="flex items-center gap-1 text-xs font-bold text-[#E8D5C4]/80">
                                  <Clock className="w-3.5 h-3.5 text-[#D49A57]" />
                                  <span>الانتظار: {order.estimated_wait_minutes || 5} د</span>
                                </span>
                                <span dir="ltr" className="text-base font-black text-emerald-400">
                                  {Number(order.total_price).toFixed(2).replace(/\.00$/, '')} $
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => handleStatusChange(order.id, 'preparing')}
                                  className="py-2 px-2.5 rounded-xl border border-blue-400/30 bg-blue-500/20 hover:bg-blue-600 text-blue-200 hover:text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                  <ChefHat className="w-3.5 h-3.5" />
                                  <span>بدء التحضير</span>
                                </button>

                                <button
                                  onClick={() => handleStatusChange(order.id, 'ready')}
                                  className="py-2 px-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/20 hover:bg-emerald-600 text-emerald-200 hover:text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                  <BellRing className="w-3.5 h-3.5" />
                                  <span>جاهز للاستلام</span>
                                </button>

                                <button
                                  onClick={() => handleStatusChange(order.id, 'done')}
                                  className="py-2 px-2.5 rounded-xl border border-white/15 bg-white/10 hover:bg-white/25 text-[#FAF3EB] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>تم التسليم</span>
                                </button>

                                <button
                                  onClick={() => handleStatusChange(order.id, 'cancelled')}
                                  className="py-2 px-2.5 rounded-xl border border-rose-400/30 bg-rose-500/20 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>إلغاء الطلب</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )
                  ) : (
                    <div className="space-y-6">
                      {isAddingNew && (
                        <form
                          onSubmit={handleCreateNewItem}
                          className="rounded-3xl border border-emerald-400/50 bg-[#140B06]/90 p-5 space-y-4 shadow-xl backdrop-blur-xs"
                        >
                          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                            <Plus className="w-4 h-4 text-emerald-400" />
                            <h4 className="font-black text-sm text-emerald-300">إضافة صنف جديد للمنيو</h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">القسم</label>
                              <select
                                required
                                value={newCategoryId}
                                onChange={(e) => setNewCategoryId(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3 py-2.5 text-xs font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              >
                                {menuCategories.map((c) => (
                                  <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">اسم الصنف</label>
                              <input
                                type="text"
                                required
                                placeholder="مثال: كريب نوتيلا"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3.5 py-2.5 text-sm font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">السعر ($)</label>
                              <input
                                type="number"
                                step="0.01"
                                required
                                placeholder="2.5"
                                value={newPrice}
                                onChange={(e) => setNewPrice(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3.5 py-2.5 text-sm font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">وقت التحضير (د)</label>
                              <input
                                type="number"
                                required
                                value={newPrepTime}
                                onChange={(e) => setNewPrepTime(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3.5 py-2.5 text-sm font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">صورة الصنف</label>
                              <label className="w-full rounded-2xl border border-dashed border-[#D49A57]/60 bg-[#1C1009] px-3 py-2.5 text-xs font-bold text-[#E0A96D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#D49A57]/15 transition">
                                <Upload className="w-4 h-4 shrink-0" />
                                <span className="truncate">{newImageFile ? newImageFile.name : 'اختر صورة...'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => setNewImageFile(e.target.files[0])}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 pt-1">
                            <button
                              type="submit"
                              className="px-5 py-2.5 rounded-full bg-[#1B5E3A] hover:bg-[#237A4B] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>إضافة الصنف الآن</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsAddingNew(false)}
                              className="px-4 py-2.5 rounded-full border border-white/15 bg-white/10 text-[#FAF3EB] hover:bg-white/20 text-xs font-bold transition cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        </form>
                      )}
                      {editingItem && (
                        <form
                          onSubmit={handleSaveItemEdit}
                          className="rounded-3xl border border-[#D49A57]/50 bg-[#140B06]/85 p-5 space-y-4 shadow-xl backdrop-blur-xs"
                        >
                          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#D49A57]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#D49A57]" />
                            </span>
                            <h4 className="font-black text-sm text-[#E0A96D]">
                              تعديل الصنف: {editingItem.name}
                            </h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">اسم الصنف</label>
                              <input
                                type="text"
                                required
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3.5 py-2.5 text-sm font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">السعر ($)</label>
                              <input
                                type="number"
                                step="0.01"
                                required
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3.5 py-2.5 text-sm font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">وقت التحضير (دقائق)</label>
                              <input
                                type="number"
                                required
                                value={editPrepTime}
                                onChange={(e) => setEditPrepTime(e.target.value)}
                                className="w-full rounded-2xl border border-[#D49A57]/40 bg-[#1C1009] px-3.5 py-2.5 text-sm font-bold text-[#FAF3EB] focus:border-[#D49A57] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#E8D5C4] mb-1.5">رفع صورة للصنف (اختياري)</label>
                              <label className="w-full rounded-2xl border border-dashed border-[#D49A57]/60 bg-[#1C1009] px-3.5 py-2.5 text-xs font-bold text-[#E0A96D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#D49A57]/15 transition">
                                <Upload className="w-4 h-4 shrink-0" />
                                <span className="truncate">{editImageFile ? editImageFile.name : 'اختر صورة...'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => setEditImageFile(e.target.files[0])}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 pt-1">
                            <button
                              type="submit"
                              className="group relative overflow-hidden px-5 py-2.5 rounded-full bg-[#1B5E3A] hover:bg-[#237A4B] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all duration-300 hover:scale-105 hover:shadow-[0_0_18px_rgba(35,122,75,0.65)] active:scale-95 cursor-pointer"
                            >
                              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                              <Save className="w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110" />
                              <span>حفظ التعديلات</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setEditingItem(null)}
                              className="px-4 py-2.5 rounded-full border border-white/15 bg-white/10 text-[#FAF3EB] hover:bg-white/20 text-xs font-bold transition cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        </form>
                      )}
                      {menuCategories.map((cat) => (
                        <div
                          key={cat.id}
                          className="rounded-3xl border border-[#D49A57]/30 bg-[#140B06]/70 p-5 backdrop-blur-xs"
                        >
                          <h3 className="font-black text-base text-[#E0A96D] mb-3.5 pb-2.5 border-b border-white/10">
                            {cat.name}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {cat.items.map((item) => {
                              const isBest = bestSellers.includes(item.name.trim());
                              return (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-2 p-3 rounded-2xl border border-[#D49A57]/25 bg-[#1C1009]/80 hover:border-[#D49A57]/60 transition"
                                >
                                  <div className="min-w-0">
                                    <div className="truncate font-extrabold text-xs text-[#FAF3EB]">
                                      {item.name}
                                    </div>
                                    <div className="mt-0.5 text-[11px] font-bold text-[#E0A96D]">
                                      {item.price}$ • {item.prep_time_minutes} د
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      title={isBest ? 'إزالة من الأكثر طلباً' : 'إضافة للأكثر طلباً'}
                                      onClick={() => toggleBestSeller(item.name)}
                                      className={
                                        'p-1.5 rounded-full border transition cursor-pointer ' +
                                        (isBest
                                          ? 'border-amber-400 bg-amber-500/25 text-amber-300'
                                          : 'border-white/15 bg-white/5 text-white/40 hover:text-amber-300')
                                      }
                                    >
                                      <Flame className="w-3.5 h-3.5 fill-current" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setIsAddingNew(false);
                                        setEditingItem(item);
                                        setEditName(item.name);
                                        setEditPrice(item.price);
                                        setEditPrepTime(item.prep_time_minutes);
                                        scrollToTopSmooth();
                                      }}
                                      className="px-2.5 py-1.5 rounded-full border border-[#D49A57]/40 bg-[#D49A57]/15 hover:bg-[#D49A57] text-[#E0A96D] hover:text-[#1C110A] text-[11px] font-extrabold transition cursor-pointer"
                                    >
                                      تعديل
                                    </button>

                                    <button
                                      type="button"
                                      title="حذف الصنف"
                                      onClick={() => handleDeleteItem(item)}
                                      className="p-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white transition cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </MotionDiv>
        </MotionDiv>
      )}
    </AnimatePresence>
  );
}