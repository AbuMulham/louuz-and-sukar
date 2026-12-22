import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CAFE_CONFIG } from "./config/cafeConfig";

export default function WelcomeSplash({ onFinish }) {
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    const expandTimer = setTimeout(() => {
      setIsOpening(true);
    }, 2000);

    const finishTimer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2650);

    return () => {
      clearTimeout(expandTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1, scale: 1 }}
      animate={
        isOpening
          ? { opacity: 0, scale: 1.32 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      style={{ zIndex: 10000 }}
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FBF4EB] via-[#F2E0CA] to-[#E2C49F] px-6 text-center text-[#3B2110]"
    >
      {/* 1. صورة الكافيه الخلفية الشفافة مع حركة ناعمة */}
      <motion.div
        animate={{ scale: [1.08, 1.16, 1.08] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        style={{ backgroundImage: "url('" + CAFE_CONFIG.heroBannerUrl + "')" }}
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.14]"
      />

      {/* 2. شبكية هندسية عصرية بأسلوب Aceternity UI */}
      <div
        style={{
          backgroundImage:
            "radial-gradient(rgba(74, 44, 24, 0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
        className="pointer-events-none absolute inset-0 opacity-70"
      />

      {/* 3. هالات ضوئية ذهبية دافئة في الزوايا */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#C88A55]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#4A2C18]/15 blur-3xl" />

      {/* 4. حلقات وميض دائرية متوسعة */}
      <motion.div
        animate={
          isOpening
            ? { scale: 6, opacity: 0.5 }
            : { scale: [1, 1.35, 1], opacity: [0.3, 0.55, 0.3] }
        }
        transition={
          isOpening
            ? { duration: 0.65, ease: "easeOut" }
            : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
        }
        className="pointer-events-none absolute h-60 w-60 rounded-full border border-[#C88A55]/50 bg-radial from-[#E0A96D]/35 to-transparent blur-md"
      />

      <motion.div
        animate={
          isOpening
            ? { scale: 4.5, opacity: 0 }
            : { scale: [0.9, 1.65], opacity: [0.6, 0] }
        }
        transition={
          isOpening
            ? { duration: 0.55 }
            : { duration: 1.8, repeat: Infinity, ease: "easeOut" }
        }
        className="pointer-events-none absolute h-46 w-46 rounded-full border-2 border-[#C88A55]/60"
      />

      {/* 5. الشعار الدائري */}
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={
          isOpening
            ? { scale: 1.22, opacity: 0 }
            : { scale: 1, opacity: 1 }
        }
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="relative z-10 mb-5"
      >
        <div className="relative h-28 w-28 sm:h-32 sm:w-32 overflow-hidden rounded-full border-4 border-[#C88A55] bg-white shadow-2xl shadow-[#4A2C18]/20">
          <img
            src={CAFE_CONFIG.logoUrl}
            alt={CAFE_CONFIG.brandName}
            className="h-full w-full object-cover"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 14, opacity: 0 }}
        animate={
          isOpening ? { y: -15, opacity: 0 } : { y: 0, opacity: 1 }
          }
        transition={{ delay: isOpening ? 0 : 0.2, duration: 0.4 }}
        className="relative z-10 space-y-2.5"
      >
        <div className="inline-flex items-center justify-center rounded-full border border-[#C88A55]/30 bg-white/75 px-4 py-1 text-xs font-extrabold text-[#4A2C18] shadow-xs backdrop-blur-xs">
          <span>أهلاً بكم في {CAFE_CONFIG.brandArabicName}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wide text-[#2C180B]">
          {CAFE_CONFIG.brandName}
        </h1>

        <p className="font-ruqaa text-xl sm:text-2xl text-[#9C5C28] pt-1">
          "{CAFE_CONFIG.tagline}"
        </p>
      </motion.div>

      {/* 6. شريط تحميل أنيق */}
      <motion.div
        animate={isOpening ? { opacity: 0 } : { opacity: 1 }}
        className="relative z-10 mt-8 w-56 overflow-hidden rounded-full bg-[#4A2C18]/15 p-0.5 shadow-inner"
      >
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.9, ease: "easeInOut" }}
          className="h-1.5 rounded-full bg-gradient-to-l from-[#3B2110] via-[#B5723A] to-[#E0A96D]"
        />
      </motion.div>

      <motion.div
        animate={isOpening ? { opacity: 0 } : { opacity: 1 }}
        className="relative z-10 mt-3 text-[11px] font-bold text-[#5C3A21]"
      >
        <span>جاري تجهيز القائمة...</span>
      </motion.div>
    </motion.div>
  );
}