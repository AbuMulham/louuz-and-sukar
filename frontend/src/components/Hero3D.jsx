import React, { useRef, useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { CAFE_CONFIG } from "../config/cafeConfig";

function PlushBearSVG({ variant = "louuz", side = "left" }) {
  const isLouuz = variant === "louuz";
  const prefix = isLouuz ? "louuz" : "sukar";

  return (
    <svg width="164" height="170" viewBox="0 0 150 155" fill="none">
      <defs>
        <radialGradient id={prefix + "Head"} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor={isLouuz ? "#A86B3E" : "#FFF8EE"} />
          <stop offset="55%" stopColor={isLouuz ? "#7C4A27" : "#E8CFAF"} />
          <stop offset="100%" stopColor={isLouuz ? "#4D2B14" : "#C5A177"} />
        </radialGradient>

        <radialGradient id={prefix + "Muzzle"} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor={isLouuz ? "#F9E7D2" : "#FFFFFF"} />
          <stop offset="100%" stopColor={isLouuz ? "#D9B38C" : "#E5C69E"} />
        </radialGradient>

        <linearGradient id={prefix + "Arm"} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isLouuz ? "#965C34" : "#F7E6CE"} />
          <stop offset="100%" stopColor={isLouuz ? "#573117" : "#C9A57C"} />
        </linearGradient>

        <filter id={prefix + "Shadow"} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#2C180B" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter={"url(#" + prefix + "Shadow)"}>
        <path
          d="M36 155 C36 116 50 100 75 100 C100 100 114 116 114 155 Z"
          fill={"url(#" + prefix + "Head)"}
        />

        {side === "left" ? (
          <motion.g
            animate={{ rotate: [-28, 22, -28, 22, -24] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "46px 112px" }}
          >
            <path
              d="M48 106 C30 102 16 86 20 68 C23 56 37 56 41 68 C45 80 52 94 56 108 Z"
              fill={"url(#" + prefix + "Arm)"}
            />
            <ellipse
              cx="30"
              cy="68"
              rx="6.5"
              ry="8"
              transform="rotate(-15 30 68)"
              fill={"url(#" + prefix + "Muzzle)"}
            />
          </motion.g>
        ) : (
          <motion.g
            animate={{ rotate: [28, -22, 28, -22, 24] }}
            transition={{ duration: 0.72, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "104px 112px" }}
          >
            <path
              d="M102 106 C120 102 134 86 130 68 C127 56 113 56 109 68 C105 80 98 94 94 108 Z"
              fill={"url(#" + prefix + "Arm)"}
            />
            <ellipse
              cx="120"
              cy="68"
              rx="6.5"
              ry="8"
              transform="rotate(15 120 68)"
              fill={"url(#" + prefix + "Muzzle)"}
            />
          </motion.g>
        )}

        <circle cx="44" cy="36" r="16" fill={"url(#" + prefix + "Head)"} />
        <circle cx="44" cy="36" r="9" fill={"url(#" + prefix + "Muzzle)"} />

        <circle cx="106" cy="36" r="16" fill={"url(#" + prefix + "Head)"} />
        <circle cx="106" cy="36" r="9" fill={"url(#" + prefix + "Muzzle)"} />

        <ellipse cx="75" cy="67" rx="38" ry="35" fill={"url(#" + prefix + "Head)"} />
        <ellipse cx="75" cy="77" rx="17" ry="13.5" fill={"url(#" + prefix + "Muzzle)"} />

        <circle cx="59" cy="59" r="4.5" fill="#1E1108" />
        <circle cx="57.5" cy="57.5" r="1.6" fill="#FFFFFF" />

        <circle cx="91" cy="59" r="4.5" fill="#1E1108" />
        <circle cx="89.5" cy="57.5" r="1.6" fill="#FFFFFF" />

        <ellipse cx="75" cy="71" rx="6.2" ry="4.4" fill="#231309" />
        <ellipse cx="73.5" cy="69.8" rx="2.2" ry="1.1" fill="#FFFFFF" opacity="0.65" />
        <path
          d="M75 75.5 L75 80 M67 79 Q75 86 83 79"
          stroke="#231309"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
export default function Hero3D() {
  const containerRef = useRef(null);
  const [showLeftBear, setShowLeftBear] = useState(false);
  const [showRightBear, setShowRightBear] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [20, -20]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-24, 24]), {
    stiffness: 220,
    damping: 22,
  });

  useEffect(() => {
    let t1, t2, t3, t4, t5, t6;
    let loop;

    // 1. دالة التناوب الفردي الهادئ (كل واحد لوحده)
    const runAlternatingSequence = () => {
      setShowLeftBear(true);
      setShowRightBear(false);

      t3 = setTimeout(() => {
        setShowLeftBear(false);
      }, 2800);

      t4 = setTimeout(() => {
        setShowRightBear(true);
      }, 3500);

      t5 = setTimeout(() => {
        setShowRightBear(false);
      }, 6300);
    };

    // 2. الترحيب الافتتاحي: يظهر الدبّان معاً فور انتهاء شاشة الترحيب (عند الثانية 2.7)
    t1 = setTimeout(() => {
      setShowLeftBear(true);
      setShowRightBear(true);
    }, 2700);

    // يبقيان أمام الزائر 3 ثوانٍ كاملة ثم ينزلان معاً (عند الثانية 5.7)
    t2 = setTimeout(() => {
      setShowLeftBear(false);
      setShowRightBear(false);
    }, 5700);

    // 3. يبدأ التناوب الفردي الهادئ بعد الترحيب ويتكرر كل 11 ثانية
    t6 = setTimeout(() => {
      runAlternatingSequence();
      loop = setInterval(runAlternatingSequence, 11000);
    }, 7800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
      clearInterval(loop);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: 1000 }}
      className="relative flex h-60 sm:h-68 w-full items-center justify-center select-none cursor-grab active:cursor-grabbing"
    >
      <div className="absolute h-48 w-48 rounded-full bg-[#C88A55]/25 blur-2xl" />

      {/* الدب الأول (لوز - اليسار -42°) */}
      <AnimatePresence>
        {showLeftBear && (
          <motion.div
            initial={{ x: 0, y: 15, scale: 0.65, opacity: 0, rotate: -15 }}
            animate={{ x: -112, y: -50, scale: 1, opacity: 1, rotate: -42 }}
            exit={{ x: 0, y: 20, scale: 0.65, opacity: 0, rotate: -15 }}
            transition={{ type: "spring", stiffness: 250, damping: 20 }}
            className="pointer-events-none absolute z-10 flex items-center justify-center"
          >
            <PlushBearSVG variant="louuz" side="left" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* الدب الثاني (سكر - اليمين +42° بعد ثانية واحدة) */}
      <AnimatePresence>
        {showRightBear && (
          <motion.div
            initial={{ x: 0, y: 15, scale: 0.65, opacity: 0, rotate: 15 }}
            animate={{ x: 112, y: -50, scale: 1, opacity: 1, rotate: 42 }}
            exit={{ x: 0, y: 20, scale: 0.65, opacity: 0, rotate: 15 }}
            transition={{ type: "spring", stiffness: 250, damping: 20 }}
            className="pointer-events-none absolute z-10 flex items-center justify-center"
          >
            <PlushBearSVG variant="sukar" side="right" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* الدائرة الرئيسية ثلاثية الأبعاد (نظيفة بدون كلمة المسني) */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-20 aspect-square h-46 w-46 sm:h-52 sm:w-52 shrink-0 flex items-center justify-center rounded-full bg-gradient-to-br from-[#2C1E16] via-[#4A3224] to-[#C88A55] p-1.5 shadow-2xl shadow-[#2C1E16]/30"
      >
        {/* حلقة مدارية خارجية */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          style={{ transform: "translateZ(14px)" }}
          className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-[#C88A55]/55"
        />

        {/* قلب الدائرة */}
        <div
          style={{ transform: "translateZ(28px)" }}
          className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full bg-gradient-to-b from-[#FFFDF9] to-[#F5EBE0] text-center shadow-inner border border-white"
        >
          <img
            src={CAFE_CONFIG.heroBannerUrl}
            alt=""
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />

          <div className="relative z-10 mb-2 h-16 w-16 sm:h-18 sm:w-18 overflow-hidden rounded-full border-2 border-[#C88A55] bg-white shadow-md">
            <img
              src={CAFE_CONFIG.logoUrl}
              alt={CAFE_CONFIG.brandName}
              className="h-full w-full object-cover"
            />
          </div>

          <span className="relative z-10 text-xs sm:text-sm font-extrabold tracking-wider text-[#2C1E16]">
            {CAFE_CONFIG.brandName}
          </span>
          <span className="relative z-10 mt-0.5 text-[10px] font-bold tracking-widest text-[#B5723A]">
            SPECIALTY COFFEE
          </span>
        </div>
      </motion.div>
    </div>
  );
}