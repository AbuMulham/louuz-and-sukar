import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sun, Moon, Volume2, VolumeX, Heart } from "lucide-react";
import { CAFE_CONFIG } from "../config/cafeConfig";
import { soundFX } from "../utils/soundEffects";

export default function SettingsModal({
  isOpen,
  onClose,
  darkMode,
  onToggleDarkMode,
  isMuted,
  onToggleMute,
  onlyFavorites,
  onToggleOnlyFavorites,
  favoritesCount = 0,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", damping: 28, stiffness: 340 }}
            className="relative z-10 w-full max-w-[390px] overflow-hidden rounded-[34px] border border-[#D49A57]/40 bg-[#1C1009] p-6 text-white shadow-2xl"
          >
            {/* صورة الخلفية المتحركة بهدوء وتغبيش ناعم */}
            <motion.img
              src="/admin-bg.jpg"
              alt="لوز وسكر"
              animate={{
                scale: [1.04, 1.07, 1.04],
                rotate: [0, 0.5, 0, -0.5, 0],
              }}
              transition={{
                duration: 24,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75 blur-[3px]"
            />

            {/* طبقة تظليل دافئة خفيفة لوضوح النص */}
            <div className="pointer-events-none absolute inset-0 bg-[#160C07]/55" />

            {/* المحتوى الصافي فوق الخلفية */}
            <div className="relative z-10">
              {/* العنوان العلوي بالدائرة الذهبية بدلاً من النجمة */}
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#D49A57]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D49A57]" />
                  </span>
                  <h2 className="border-b-2 border-[#D49A57] pb-0.5 text-base font-black tracking-wide text-[#FAF3EB]">
                    إعدادات العرض
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#FAF3EB] hover:border-[#D49A57] hover:bg-[#D49A57] hover:text-[#1C110A] transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-3.5">
                {/* 1. تبديل الوضع الليلي والنهاري */}
                <div
                  onClick={() => {
                    soundFX.playSoftPop();
                    onToggleDarkMode();
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#D49A57]/30 bg-[#140B06]/65 p-3.5 transition-all hover:border-[#D49A57] hover:bg-[#140B06]/85"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D49A57]/20 text-[#E0A96D]">
                      {darkMode ? (
                        <Moon className="h-5 w-5" />
                      ) : (
                        <Sun className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-black text-[#FAF3EB]">مظهر الواجهة</div>
                      <div className="text-[11px] font-bold text-[#E8D5C4]/75">
                        {darkMode ? "الوضع الليلي الفاخر" : "الوضع النهاري الدافئ"}
                      </div>
                    </div>
                  </div>

                  <div
                    className={
                      "flex h-7 w-13 items-center rounded-full p-1 transition-colors " +
                      (darkMode ? "bg-[#D49A57] justify-end" : "bg-white/20 justify-start")
                    }
                  >
                    <motion.div
                      layout
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="h-5 w-5 rounded-full bg-white shadow-sm"
                    />
                  </div>
                </div>

                {/* 2. المؤثرات الصوتية */}
                <div
                  onClick={onToggleMute}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#D49A57]/30 bg-[#140B06]/65 p-3.5 transition-all hover:border-[#D49A57] hover:bg-[#140B06]/85"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D49A57]/20 text-[#E0A96D]">
                      {isMuted ? (
                        <VolumeX className="h-5 w-5 opacity-70" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-black text-[#FAF3EB]">المؤثرات الصوتية</div>
                      <div className="text-[11px] font-bold text-[#E8D5C4]/75">
                        {isMuted ? "مكتومة حالياً" : "نغمات لمس ناعمة مفعّلة"}
                      </div>
                    </div>
                  </div>

                  <div
                    className={
                      "flex h-7 w-13 items-center rounded-full p-1 transition-colors " +
                      (!isMuted ? "bg-[#D49A57] justify-end" : "bg-white/20 justify-start")
                    }
                  >
                    <motion.div
                      layout
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="h-5 w-5 rounded-full bg-white shadow-sm"
                    />
                  </div>
                </div>

                {/* 3. تصفية المفضلة */}
                <div
                  onClick={() => {
                    soundFX.playSoftPop();
                    onToggleOnlyFavorites();
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#D49A57]/30 bg-[#140B06]/65 p-3.5 transition-all hover:border-[#D49A57] hover:bg-[#140B06]/85"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
                      <Heart
                        className={"h-5 w-5 " + (onlyFavorites ? "fill-current" : "")}
                      />
                    </div>
                    <div>
                      <div className="text-sm font-black text-[#FAF3EB]">أصنافي المفضلة</div>
                      <div className="text-[11px] font-bold text-[#E8D5C4]/75">
                        المحفوظة لديك ({favoritesCount})
                      </div>
                    </div>
                  </div>

                  <span
                    className={
                      "rounded-full px-3.5 py-1.5 text-xs font-black transition " +
                      (onlyFavorites
                        ? "bg-rose-500 text-white shadow-sm"
                        : "bg-[#D49A57] text-[#1C110A]")
                    }
                  >
                    {onlyFavorites ? "مفعّل" : "عرض الكل"}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-2 text-center text-[11px] font-bold text-[#E8D5C4]/70">
                {CAFE_CONFIG.brandName} • {CAFE_CONFIG.brandArabicName}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}