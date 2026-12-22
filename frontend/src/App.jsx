import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useVelocity,
  useTransform,
} from "framer-motion";

import {
  ShoppingCart,
  Search,
  LayoutGrid,
  X,
  Sparkles,
  Coffee,
  AtSign,
  MessageCircle,
  ChevronLeft,
  Settings,
  Heart,
  Croissant,
  IceCream,
  CakeSlice,
  Flame,
  ArrowUp,
} from "lucide-react";
import { CAFE_CONFIG, getBestSellerNames } from "./config/cafeConfig";
import { soundFX } from "./utils/soundEffects";
import Hero3D from "./components/Hero3D";
import MenuItemCard from "./components/MenuItemCard";
import CartDrawer from "./components/CartDrawer";
import SettingsModal from "./components/SettingsModal";
import AdminDashboard from "./components/AdminDashboard";
import WelcomeSplash from "./WelcomeSplash";

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 40,
    stiffness: 300,
  });
  const skewY = useTransform(smoothVelocity, [-1, 1], [-1.8, 1.8]);
  const [showScrollTop, setShowScrollTop] = useState(false);

useEffect(() => {
  const onScroll = () => setShowScrollTop(window.scrollY > 380);
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}, []);
  const [showSplash, setShowSplash] = useState(true);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("cafe_dark_mode") === "true"
  );
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cafe_favorites") || "[]");
    } catch {
      return [];
    }
  });
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);

  const [isMuted, setIsMuted] = useState(soundFX.isMuted());
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const logoClickCountRef = useRef(0);
  const logoClickTimerRef = useRef(null);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("cafe_dark_mode", String(next));
      return next;
    });
  };

  const toggleFavorite = (itemId) => {
    setFavorites((prev) => {
      const exists = prev.includes(itemId);
      const next = exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
      localStorage.setItem("cafe_favorites", JSON.stringify(next));
      return next;
    });
  };

  const fetchMenuData = async () => {
    setLoading(true);
    try {
      const res = await fetch(CAFE_CONFIG.apiBaseUrl + "/get_menu.php");
      const data = await res.json();
      if (data.status === "success" && Array.isArray(data.menu)) {
        setMenu(data.menu);
      }
    } catch {
      // في حال عدم اتصال السيرفر مؤقتاً
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenuData();
  }, []);

  const handleLogoSecretClick = () => {
    soundFX.playSoftPop();
    logoClickCountRef.current += 1;
    if (logoClickTimerRef.current) clearTimeout(logoClickTimerRef.current);

    if (logoClickCountRef.current >= CAFE_CONFIG.secretClickCount) {
      logoClickCountRef.current = 0;
      setIsAdminOpen(true);
    } else {
      logoClickTimerRef.current = setTimeout(() => {
        logoClickCountRef.current = 0;
      }, 1800);
    }
  };
  const handleAddToCart = (item, quantity = 1, note = "") => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.item.id === item.id && entry.note === note
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { item, quantity, note }];
    });
  };

  const handleChangeItemQty = (item, delta) => {
    setCart((prev) => {
      const idx = prev.findIndex((entry) => entry.item.id === item.id);
      if (idx === -1) {
        return delta > 0 ? [...prev, { item, quantity: 1, note: "" }] : prev;
      }
      const updated = [...prev];
      const nextQty = updated[idx].quantity + delta;
      if (nextQty <= 0) {
        updated.splice(idx, 1);
      } else {
        updated[idx] = { ...updated[idx], quantity: nextQty };
      }
      return updated;
    });
  };

  const handleUpdateQty = (index, delta) => {
    soundFX.playSoftPop();
    setCart((prev) => {
      const updated = [...prev];
      const nextQty = updated[index].quantity + delta;
      if (nextQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index] = { ...updated[index], quantity: nextQty };
      }
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    soundFX.playSoftPop();
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalCartPrice = cart.reduce(
  (sum, entry) => sum + Number(entry.item.price || 0) * entry.quantity,
  0
);
  const itemQuantityMap = useMemo(() => {
    const map = {};
    cart.forEach((entry) => {
      map[entry.item.id] = (map[entry.item.id] || 0) + entry.quantity;
    });
    return map;
  }, [cart]);

  const filteredSections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menu
      .filter((cat) =>
        selectedCategoryId === "all"
          ? true
          : String(cat.id) === String(selectedCategoryId)
      )
      .map((cat) => ({
        ...cat,
        items: (cat.items || []).filter((it) => {
          const matchesSearch = query
            ? it.name.toLowerCase().includes(query)
            : true;
          const matchesFav = onlyFavorites ? favorites.includes(it.id) : true;
          return matchesSearch && matchesFav;
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [menu, selectedCategoryId, searchQuery, onlyFavorites, favorites]);

  const handleSelectCategory = (catId) => {
    soundFX.playSoftPop();
    setSelectedCategoryId(catId);
    setIsCategoryDrawerOpen(false);
  };
  return (
    <>
      {showSplash && <WelcomeSplash onFinish={() => setShowSplash(false)} />}

      <div
        className={
          "relative min-h-screen flex flex-col transition-colors duration-300 " +
          (darkMode
            ? "bg-[#18110D] text-[#FAF3EB]"
            : "bg-[#F8EFE4] text-[#3B2110]")
        }
      >
        {/* خلفية الكافيه المتحركة بانسيابية GPU */}
        <motion.div
          animate={{
            scale: [1.18, 1.26, 1.18],
            rotate: [0, 3, -3, 0],
          }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          style={{ backgroundImage: "url('" + CAFE_CONFIG.heroBannerUrl + "')" }}
          className={
            "pointer-events-none fixed inset-0 z-0 bg-cover bg-center transition-opacity duration-300 " +
            (darkMode ? "opacity-[0.16]" : "opacity-[0.25]")
          }
        />

        {/* الشريط العلوي بخلفية صلبة غير شفافة */}
        <motion.div
  style={{ scaleX, transformOrigin: "100% 50%" }}
  className="fixed top-0 left-0 right-0 z-50 h-1.5 bg-gradient-to-l from-[#C88A55] to-[#E0A96D]"
/>
        <header
          className={
            "sticky top-0 z-40 border-b shadow-xs transition-colors duration-300 " +
            (darkMode
              ? "bg-[#1E1510] border-[#C88A55]/15"
              : "bg-[#F8EFE4] border-[#4A2C18]/10")
          }
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
            <div
              onClick={handleLogoSecretClick}
              className="flex cursor-pointer items-center gap-3 select-none active:scale-95 transition-transform"
            >
              <div className="h-11 w-11 overflow-hidden rounded-full border-2 border-[#C88A55] bg-white shadow-sm">
                <img
                  src={CAFE_CONFIG.logoUrl}
                  alt={CAFE_CONFIG.brandName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <h1
                  className={
                    "text-base sm:text-lg font-extrabold tracking-tight " +
                    (darkMode ? "text-[#FAF3EB]" : "text-[#3B2110]")
                  }
                >
                  {CAFE_CONFIG.brandName}
                </h1>
                <p
                  className={
                    "text-[11px] font-semibold " +
                    (darkMode ? "text-[#C88A55]" : "text-[#7A5236]")
                  }
                >
                  {CAFE_CONFIG.brandArabicName}
                </p>
              </div>
            </div>

          <div className="flex items-center gap-2.5">
              {/* زر الإعدادات المتوهج */}
              <motion.button
                whileHover={{ scale: 1.08, rotate: 45 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => {
                  soundFX.playSoftPop();
                  setIsSettingsOpen(true);
                }}
                aria-label="الإعدادات"
                className={
                  "group relative flex h-11 w-11 items-center justify-center rounded-full border shadow-xs transition " +
                  (darkMode
                    ? "bg-[#2A1E17] border-[#C88A55]/30 text-[#E0A96D] hover:shadow-md hover:shadow-[#C88A55]/25"
                    : "bg-white border-[#4A2C18]/15 text-[#4A2C18] hover:shadow-md hover:shadow-[#C88A55]/30")
                }
              >
                <Settings className="h-5 w-5 transition-transform duration-300" />
                {onlyFavorites && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-500" />
                )}
              </motion.button>

              {/* زر عربة التسوق الحديثة المتوهجة (بدون نص) */}
              <motion.button
                whileHover={{ scale: 1.08, y: -1 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => {
                  soundFX.playSoftPop();
                  setIsCartOpen(true);
                }}
                aria-label="سلة المشتريات"
                className="group relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#4A2C18] via-[#5C361D] to-[#2C180B] text-white shadow-md transition hover:shadow-lg hover:shadow-[#C88A55]/45 border border-[#C88A55]/40"
              >
                {/* هالة وميض ذهبية عند الاقتراب */}
                <span className="pointer-events-none absolute -inset-1 rounded-full bg-[#C88A55]/35 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />

                <ShoppingCart className="relative z-10 h-5 w-5 text-[#E0A96D] transition-transform duration-300 group-hover:scale-110" />

                {totalCartItems > 0 && (
                  <motion.span
                    key={totalCartItems}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-1.5 z-20 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E0A96D] px-1 text-[11px] font-extrabold text-[#2C1E16] shadow-sm ring-2 ring-[#F8EFE4]"
                  >
                    {totalCartItems}
                  </motion.span>
                )}
              </motion.button>
            </div>
          </div>
        </header>

        {/* بطاقة الترحيب العريضة */}
        <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-4 pb-2 sm:px-6">
          <div
            className={
              "relative overflow-hidden rounded-3xl border p-5 sm:p-8 shadow-lg " +
              (darkMode
                ? "bg-gradient-to-l from-[#261A14] via-[#2F2018] to-[#1E140F] border-[#C88A55]/20"
                : "bg-gradient-to-l from-[#FDF8F2] via-[#F6E8D8] to-[#ECD7C1] border-[#4A2C18]/12")
            }
          >
            {/* زخارف الزوايا الأربع للمستطيل الترحيبي */}
         <motion.div
           animate={{ y: [-4, 4, -4], rotate: [-6, 6, -6] }}
           transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
           className="pointer-events-none absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C88A55]/12 text-[#C88A55]/55"
         >
           <Coffee className="h-6 w-6" />
         </motion.div>

         <motion.div
           animate={{ y: [4, -4, 4], rotate: [6, -6, 6] }}
           transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
           className="pointer-events-none absolute top-3 left-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C88A55]/12 text-[#C88A55]/55"
         >
           <Croissant className="h-6 w-6" />
         </motion.div>

         <motion.div
           animate={{ y: [3, -5, 3], rotate: [-5, 5, -5] }}
           transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
           className="pointer-events-none absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C88A55]/12 text-[#C88A55]/55"
         >
           <CakeSlice className="h-6 w-6" />
         </motion.div>

         <motion.div
           animate={{ y: [-5, 3, -5], rotate: [5, -5, 5] }}
           transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
           className="pointer-events-none absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C88A55]/12 text-[#C88A55]/55"
         >
           <IceCream className="h-6 w-6" />
         </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-5">
              <div className="md:col-span-7 text-center md:text-right space-y-3">
                <div
                  className={
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold " +
                    (darkMode
                      ? "bg-[#C88A55]/20 text-[#E0A96D]"
                      : "bg-[#E8C9A8]/70 text-[#4A2C18]")
                  }
                >
                  <span>أهلاً وسهلاً بكم في {CAFE_CONFIG.brandArabicName}</span>
                </div>

                <h2
                  className={
                    "font-ruqaa text-2xl sm:text-4xl leading-relaxed " +
                    (darkMode ? "text-[#FAF3EB]" : "text-[#3B2110]")
                  }
                >
                  "{CAFE_CONFIG.tagline}"
                </h2>

                <p
                  className={
                    "mx-auto md:mx-0 max-w-lg text-xs sm:text-sm leading-relaxed " +
                    (darkMode ? "text-[#D4C3B3]" : "text-[#6B4830]")
                  }
                >
                  {CAFE_CONFIG.subtitle}
                </p>

                {/* حقل البحث التفاعلي 3D بإطار ذهبي متوهج */}
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileFocus={{ scale: 1.02 }}
                  className="group relative mx-auto md:mx-0 max-w-md pt-1"
                >
                  {/* هالة التوهج الذهبي 3D */}
                  <div className="pointer-events-none absolute -inset-0.5 rounded-full bg-gradient-to-l from-[#C88A55] via-[#F59E0B] to-[#3B2110] opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-75 group-focus-within:opacity-95" />

                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute right-4 h-4 w-4 text-[#C88A55] transition-transform duration-300 group-hover:scale-110 group-focus-within:rotate-12" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث عن الصنف الذي تريده..."
                      className={
                        "w-full rounded-full border-2 py-3 pr-11 pl-10 text-xs sm:text-sm shadow-md transition-all duration-300 focus:border-[#C88A55] focus:outline-none " +
                        (darkMode
                          ? "bg-[#1A120E] border-[#C88A55]/30 text-white placeholder:text-white/45"
                          : "bg-white border-[#4A2C18]/15 text-[#3B2110] placeholder:text-[#8C6A52]")
                      }
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playSoftPop();
                          setSearchQuery("");
                        }}
                        aria-label="مسح البحث"
                        className="absolute left-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#C88A55]/20 text-[#C88A55] hover:bg-[#C88A55] hover:text-white transition"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              </div>
              <div className="md:col=span-5 flex justify-center">
                <Hero3D />
              </div>
            </div>
          </div>
        </section>
        {/* شريط الأقسام بخلفية صلبة غير شفافة تماماً عند التمرير */}
        <div
          className={
            "sticky top-[68px] z-30 border-b shadow-xs transition-colors duration-300 " +
            (darkMode
              ? "bg-[#1E1510] border-[#C88A55]/15"
              : "bg-[#F8EFE4] border-[#4A2C18]/10")
          }
        >
          <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-2.5 sm:px-6">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => {
                soundFX.playSoftPop();
                setIsCategoryDrawerOpen(true);
              }}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#3B2110] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#4F2D17] transition"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[#E0A96D]" />
              <span>الأقسام</span>
            </motion.button>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5">
              <motion.button
                whileHover={{ scale: 1.07, y: -1 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => handleSelectCategory("all")}
                className={
                  "relative shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition-colors duration-200 border " +
                  (selectedCategoryId === "all"
                    ? "bg-[#C88A55] text-white border-[#C88A55] shadow-sm"
                    : darkMode
                    ? "bg-[#261B15] text-[#E8D8C8] border-[#C88A55]/20 hover:bg-[#C88A55]/25 hover:border-[#C88A55]"
                    : "bg-white text-[#4A2C18] border-[#4A2C18]/12 hover:bg-[#F3DFC8] hover:border-[#C88A55]")
                }
              >
                الكل
              </motion.button>

              {menu.map((cat) => {
                const isActive = String(selectedCategoryId) === String(cat.id);
                return (
                  <motion.button
                    key={cat.id}
                    whileHover={{ scale: 1.07, y: -1 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={
                      "relative shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition-colors duration-200 border " +
                      (isActive
                        ? "bg-[#C88A55] text-white border-[#C88A55] shadow-sm"
                        : darkMode
                        ? "bg-[#261B15] text-[#E8D8C8] border-[#C88A55]/20 hover:bg-[#C88A55]/25 hover:border-[#C88A55]"
                        : "bg-white text-[#4A2C18] border-[#4A2C18]/12 hover:bg-[#F3DFC8] hover:border-[#C88A55]")
                    }
                  >
                    {cat.name}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* شبكة الأصناف */}
        <motion.main
          className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 origin-center"
          >
          {/* شريط الأكثر طلباً (Best Sellers) */}
          {!loading &&
            selectedCategoryId === "all" &&
            !searchQuery.trim() &&
            !onlyFavorites &&
            menu.length > 0 && (
              <section className="mb-8 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                      <Flame className="h-4 w-4 fill-current" />
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold">
                      الأكثر طلباً
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#C88A55]/15 px-3 py-1 text-[11px] font-extrabold text-[#C88A55]">
                    ترشيحات اليوم
                  </span>
                </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"> 
                {getBestSellerNames()
  .map((targetName) =>
    menu
      .flatMap((cat) => cat.items || [])
      .find((it) => it.name && it.name.trim().includes(targetName))
  )
  .filter(Boolean)
  .map((item) => (
                      <MenuItemCard
                        key={"best-" + item.id}
                        item={item}
                        onAddToCart={handleAddToCart}
                        onChangeItemQty={handleChangeItemQty}
                        cartQuantity={itemQuantityMap[item.id] || 0}
                        isFavorite={favorites.includes(item.id)}
                        onToggleFavorite={toggleFavorite}
                        darkMode={darkMode}
                      />
                    ))}
                </div>
              </section>
            )}
          {onlyFavorites && (
            <div className="mb-4 flex items-center justify-between rounded-2xl bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-600">
              <span className="flex items-center gap-1.5">
                <Heart className="h-4 w-4 fill-current" />
                <span>عرض الأصناف المفضلة لديك فقط</span>
              </span>
              <button
                type="button"
                onClick={() => setOnlyFavorites(false)}
                className="underline"
              >
                عرض الجميع
              </button>
            </div>
          )}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-56 animate-pulse rounded-3xl bg-white/60"
                />
              ))}
            </div>
          ) : filteredSections.length === 0 ? (
            <div
              className={
                "rounded-3xl p-12 text-center border " +
                (darkMode
                  ? "bg-[#231914] border-[#C88A55]/15"
                  : "bg-white border-[#4A2C18]/10")
              }
            >
              <Coffee className="mx-auto mb-3 h-10 w-10 text-[#C88A55]" />
              <h3 className="text-base font-extrabold">
                لا توجد أصناف مطابقة حالياً
              </h3>
              <p className="mt-1 text-xs opacity-70">
                جرّب مسح البحث أو استعراض جميع الأقسام.
              </p>
            </div>
          ) : (
            <div className="space-y-9">
              {filteredSections.map((section) => (
                <motion.section
  key={section.id}
  initial={{ opacity: 0, y: 24 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: "-40px" }}
  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
  className="space-y-4"
  >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="h-6 w-1.5 rounded-full bg-[#C88A55]" />
                      <h2 className="text-lg sm:text-xl font-extrabold">
                        {section.name}
                      </h2>
                    </div>
                    <span
                      className={
                        "rounded-full px-3 py-1 text-xs font-bold border " +
                        (darkMode
                          ? "bg-[#231914] text-[#E0A96D] border-[#C88A55]/20"
                          : "bg-white text-[#6B4830] border-[#4A2C18]/10")
                      }
                    >
                      {section.items.length} صنف
                    </span>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                    {section.items.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        onAddToCart={handleAddToCart}
                        onChangeItemQty={handleChangeItemQty}
                        cartQuantity={itemQuantityMap[item.id] || 0}
                        isFavorite={favorites.includes(item.id)}
                        onToggleFavorite={toggleFavorite}
                        darkMode={darkMode}
                      />
                    ))}
                  </div>
                </motion.section>
              ))}
            </div>
          )}
        </motion.main>
        {/* تذييل الموجة البنية الفاخرة */}
        <footer className="relative z-10 mt-12 overflow-hidden bg-gradient-to-b from-[#4A2C18] to-[#2B180C] text-[#F8EFE4]">
            <div className="relative w-full overflow-hidden h-10 sm:h-14">
       <motion.svg
         animate={{ x: ["0%", "50%", "0%"] }}
         transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
         viewBox="0 0 2880 70"
         className="w-[200%] h-full"
         preserveAspectRatio="none"
       >
         <path
           fill={darkMode ? "#18110D" : "#F8EFE4"}
           d="M0,0 L2880,0 L2880,25 C2640,75 2400,0 2160,35 C1920,70 1680,10 1440,40 C1200,75 960,0 720,35 C480,70 240,10 0,40 Z"
         />
       </motion.svg>
     </div>

          <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 text-center space-y-3">
            <div className="font-ruqaa text-2xl sm:text-3xl text-[#E0A96D]">
              {CAFE_CONFIG.brandName}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-[#E8D8C8]">
              <p className="font-semibold">
                تطوير {CAFE_CONFIG.developer.name} © {CAFE_CONFIG.developer.year} (
                {CAFE_CONFIG.developer.institution})
              </p>

              <div className="flex items-center gap-3">
                <a
                  href={CAFE_CONFIG.developer.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 font-bold text-white hover:bg-white/20 transition"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                  <span dir="ltr">{CAFE_CONFIG.developer.whatsappDisplay}</span>
                </a>
                <a
                  href={CAFE_CONFIG.developer.instagramLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 font-bold text-white hover:bg-white/20 transition"
                >
                  <AtSign className="h-3.5 w-3.5 text-[#E0A96D]" />
                  <span dir="ltr">{CAFE_CONFIG.developer.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </footer>

        {/* القائمة الجانبية للأقسام */}
        <AnimatePresence>
          {isCategoryDrawerOpen && (
            <div className="fixed inset-0 z-50 flex justify-start">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCategoryDrawerOpen(false)}
                className="fixed inset-0 bg-black/45 backdrop-blur-xs"
              />

              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 320 }}
                className={
                  "relative z-10 flex h-full w-72 max-w-[82vw] flex-col p-5 shadow-2xl border-l " +
                  (darkMode
                    ? "bg-[#1E1510] text-[#FAF3EB] border-[#C88A55]/20"
                    : "bg-[#F8EFE4] text-[#3B2110] border-[#4A2C18]/12")
                }
              >
                <div className="flex items-center justify-between border-b border-current/10 pb-4">
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="h-5 w-5 text-[#C88A55]" />
                    <h3 className="text-base font-extrabold">أقسام القائمة</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCategoryDrawerOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-black/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-4 flex-1 space-y-1.5 overflow-y-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory("all")}
                    className={
                      "flex w-full items-center justify-between rounded-2xl px-4 py-3 text-xs font-extrabold transition " +
                      (selectedCategoryId === "all"
                        ? "bg-[#C88A55] text-white"
                        : darkMode
                        ? "bg-[#261B15] hover:bg-[#32241C]"
                        : "bg-white hover:bg-[#EFE0CE]")
                    }
                  >
                    <span>جميع الأقسام</span>
                    <ChevronLeft className="h-4 w-4 opacity-60" />
                  </button>

                  {menu.map((cat) => {
                    const active = String(selectedCategoryId) === String(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={
                          "flex w-full items-center justify-between rounded-2xl px-4 py-3 text-xs font-extrabold transition " +
                          (active
                            ? "bg-[#C88A55] text-white"
                            : darkMode
                            ? "bg-[#261B15] hover:bg-[#32241C]"
                            : "bg-white hover:bg-[#EFE0CE]")
                        }
                      >
                        <span>{cat.name}</span>
                        <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px]">
                          {cat.items?.length || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
          isMuted={isMuted}
          onToggleMute={() => setIsMuted(soundFX.toggleMute())}
          onlyFavorites={onlyFavorites}
          onToggleOnlyFavorites={() => setOnlyFavorites((prev) => !prev)}
          favoritesCount={favorites.length}
        />
        {/* شريط السلة العائم أسفل الشاشة على غرار التطبيقات العالمية */}
        <AnimatePresence>
          {totalCartItems > 0 && !isCartOpen && (
            <motion.div
              initial={{ y: 90, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 90, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              style={{ zIndex: 45 }}
              className="fixed bottom-4 left-4 right-4 mx-auto max-w-lg"
            >
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  soundFX.playSoftPop();
                  setIsCartOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-full bg-gradient-to-l from-[#3B2110] via-[#4A2C18] to-[#2C180B] px-4 py-3 text-white shadow-2xl shadow-black/35 border border-[#C88A55]/40 backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C88A55] text-sm font-extrabold text-[#2C1E16] shadow-inner">
                    {totalCartItems}
                  </span>
                  <div className="text-right">
                    <div className="text-xs sm:text-sm font-extrabold">
                      عرض السلة وإتمام الطلب
                    </div>
                    <div className="text-[11px] text-[#E8D8C8]/80">
                      اضغط لتأكيد طلبك الآن
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1.5">
                  <span dir="ltr" className="text-sm sm:text-base font-extrabold text-[#E0A96D]">
                    {totalCartPrice.toLocaleString("en-US", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2,
                    })}{" "}
                    {CAFE_CONFIG.currency}
                  </span>
                  <ChevronLeft className="h-4 w-4 text-[#E0A96D]" />
                </div>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        {/* زر الصعود الدائري العائم بحلقة تقدم التمرير */}
        <AnimatePresence>
          {showScrollTop && !isCartOpen && (
            <motion.button
              initial={{ opacity: 0, scale: 0.7, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 20 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => {
                soundFX.playSoftPop();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-label="العودة للأعلى"
              style={{ zIndex: 44 }}
              className={
                "fixed left-4 flex h-12 w-12 items-center justify-center rounded-full shadow-xl backdrop-blur-md transition-all " +
                (totalCartItems > 0 ? "bottom-22 " : "bottom-5 ") +
                (darkMode
                  ? "bg-[#231914]/90 text-[#E0A96D]"
                  : "bg-white/95 text-[#4A2C18]")
              }
            >
              {/* حلقة دائرية تمتلئ مع النزول */}
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.15"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="#C88A55"
                  strokeWidth="3"
                  strokeLinecap="round"
                  style={{ pathLength: scrollYProgress }}
                />
              </svg>
              <ArrowUp className="relative z-10 h-4 w-4 stroke-[2.5]" />
            </motion.button>
          )}
        </AnimatePresence>

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCart([])}
          darkMode={darkMode}
        />

        <AdminDashboard
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          onMenuUpdated={fetchMenuData}
        />
        </div>
    </>
  );
}