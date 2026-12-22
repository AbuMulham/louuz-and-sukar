import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Plus,
  Minus,
  Clock,
  X,
  MessageSquare,
  Heart,
  Coffee,
} from "lucide-react";
import {
  CAFE_CONFIG,
  getExchangeRates,
  formatAllCurrencies,
  getSmartItemImage,
} from "../config/cafeConfig";
import { soundFX } from "../utils/soundEffects";

export default function MenuItemCard({
  item,
  onAddToCart,
  onChangeItemQty,
  cartQuantity = 0,
  isFavorite = false,
  onToggleFavorite,
  darkMode = false,
}) {
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [note, setNote] = useState("");
  const [imgFailed, setImgFailed] = useState(false);
  const [rates, setRates] = useState(() => getExchangeRates());
  const cardRef = useRef(null);

  useEffect(() => {
    const syncRates = () => setRates(getExchangeRates());
    window.addEventListener("louuz_rates_updated", syncRates);
    return () => window.removeEventListener("louuz_rates_updated", syncRates);
  }, []);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const spotlightX = useMotionValue(150);
  const spotlightY = useMotionValue(150);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 260,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 260,
    damping: 24,
  });

  const handlePointerMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    spotlightX.set(relX);
    spotlightY.set(relY);
    mouseX.set(relX / rect.width - 0.5);
    mouseY.set(relY / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const hasValidImage = !imgFailed;
const imageUrl = item.image_url
  ? item.image_url.startsWith("http")
    ? item.image_url
    : CAFE_CONFIG.apiBaseUrl + "/" + item.image_url.replace(/^\/+/, "")
  : getSmartItemImage(item.name);

  const formattedPrice = Number(item.price || 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const prices = formatAllCurrencies(item.price, rates);

  const handleFirstAdd = (e) => {
    e.stopPropagation();
    soundFX.playSoftPop();
    onAddToCart(item, 1, "");
  };

  const handleStepQty = (e, delta) => {
    e.stopPropagation();
    soundFX.playSoftPop();
    if (onChangeItemQty) {
      onChangeItemQty(item, delta);
    } else if (delta > 0) {
      onAddToCart(item, 1, "");
    }
  };

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    soundFX.playSoftPop();
    if (onToggleFavorite) onToggleFavorite(item.id);
  };

  const handleOpenSheet = () => {
    soundFX.playSoftPop();
    setIsQuickViewOpen(true);
  };

  const handleConfirmSheetAdd = () => {
    soundFX.playSoftPop();
    onAddToCart(item, 1, note.trim());
    setNote("");
    setIsQuickViewOpen(false);
  };

  return (
    <>
      <div style={{ perspective: 900 }}>
        <motion.div
          ref={cardRef}
          layout
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          initial={{ opacity: 0, scale: 0.88, rotateX: 18, y: 32 }}
          whileInView={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          exit={{ opacity: 0, scale: 0.96 }}
          onClick={handleOpenSheet}
          className={
            "group relative flex flex-col justify-between rounded-3xl p-2.5 sm:p-3.5 cursor-pointer select-none overflow-hidden border transition-shadow duration-300 " +
            (darkMode
              ? "bg-[#231914] border-[#C88A55]/20 shadow-lg shadow-black/40 hover:shadow-[#C88A55]/15"
              : "bg-white border-[#4A2C18]/10 shadow-md shadow-[#4A2C18]/5 hover:shadow-xl hover:shadow-[#C88A55]/20")
          }
        >
          <motion.div
            style={{
              background: useTransform(
                [spotlightX, spotlightY],
                ([x, y]) =>
                  "radial-gradient(220px circle at " +
                  x +
                  "px " +
                  y +
                  "px, rgba(200, 138, 85, 0.22), transparent 80%)"
              ),
            }}
            className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />

          <div
            className={
              "relative aspect-[4/3] w-full overflow-hidden rounded-2xl " +
              (darkMode ? "bg-[#2E211B]" : "bg-[#F7EFE6]")
            }
          >
            {hasValidImage ? (
              <img
                src={imageUrl}
                alt={item.name}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
              />
            ) : (
              <div
                className={
                  "flex h-full w-full flex-col items-center justify-center p-3 text-center transition-transform duration-500 group-hover:scale-105 " +
                  (darkMode
                    ? "bg-gradient-to-br from-[#362419] via-[#281B14] to-[#1C120D]"
                    : "bg-gradient-to-br from-[#F9EFE3] via-[#F1DFC8] to-[#E6CCA8]")
                }
              >
                <div
                  className={
                    "mb-1.5 flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm " +
                    (darkMode
                      ? "bg-[#C88A55]/20 text-[#E0A96D]"
                      : "bg-white/80 text-[#4A2C18]")
                  }
                >
                  <Coffee className="h-6 w-6 stroke-[1.8]" />
                </div>
                <span
                  className={
                    "line-clamp-2 text-xs font-extrabold leading-snug " +
                    (darkMode ? "text-[#E8D8C8]" : "text-[#4A2C18]")
                  }
                >
                  {item.name}
                </span>
              </div>
            )}

            <motion.button
              whileTap={{ scale: 0.78 }}
              type="button"
              onClick={handleFavoriteClick}
              aria-label="المفضلة"
              className={
                "absolute top-2 right-2 z-20 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md shadow-xs transition " +
                (isFavorite
                  ? "bg-rose-500 text-white"
                  : darkMode
                  ? "bg-[#1A120E]/75 text-white/80 hover:text-rose-400"
                  : "bg-white/90 text-[#4A2C18]/70 hover:text-rose-500")
              }
            >
              <Heart
                className={"h-4 w-4 " + (isFavorite ? "fill-current" : "")}
              />
            </motion.button>
            {item.prep_time_minutes > 0 && (
              <div
                className={
                  "absolute bottom-2 left-2 z-20 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold backdrop-blur-md " +
                  (darkMode
                    ? "bg-[#1A120E]/80 text-[#F5EBE0]"
                    : "bg-white/90 text-[#4A2C18]")
                }
              >
                <Clock className="h-3 w-3 text-[#C88A55]" />
                <span dir="ltr">{item.prep_time_minutes}m</span>
              </div>
            )}
          </div>
          <div className="relative z-20 mt-2.5 flex flex-col gap-1.5">
            <h3
              title={item.name}
              className={
                "line-clamp-1 text-center text-sm sm:text-base font-extrabold transition-colors " +
                (darkMode
                  ? "text-[#FAF3EB] group-hover:text-[#E0A96D]"
                  : "text-[#3B2110] group-hover:text-[#B5723A]")
              }
            >
              {item.name}
            </h3>

            {/* عرض السعر بالتركي والسوري الجديد بشكل واضح ومريح لعين الزبون */}
            <div
              dir="ltr"
              className={
                "flex items-center justify-center gap-1.5 text-[11px] font-bold " +
                (darkMode ? "text-[#E0A96D]/80" : "text-[#8B5A2B]/80")
              }
            >
              <span>{prices.TRY}</span>
              <span className="opacity-35">|</span>
              <span>{prices.SYP}</span>
            </div>

            <div className="mt-1 flex items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {cartQuantity === 0 ? (
                  <motion.button
                    key="addBtn"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={handleFirstAdd}
                    className={
                      "flex w-full items-center justify-center rounded-full py-2 px-3 text-xs sm:text-sm font-extrabold shadow-xs transition " +
                      (darkMode
                        ? "bg-gradient-to-l from-[#C88A55] to-[#A66B38] text-[#1A120E] hover:brightness-110"
                        : "bg-gradient-to-l from-[#4A2C18] to-[#633B21] text-white hover:brightness-110")
                    }
                  >
                    <span dir="ltr">
                      {formattedPrice} {CAFE_CONFIG.currency}
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    key="qtyStepper"
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.88 }}
                    transition={{ type: "spring", stiffness: 420, damping: 26 }}
                    onClick={(e) => e.stopPropagation()}
                    className={
                      "flex w-full items-center justify-between rounded-full p-1 border " +
                      (darkMode
                        ? "bg-[#2E211B] border-[#C88A55]/40 text-white"
                        : "bg-[#F7EFE6] border-[#4A2C18]/20 text-[#3B2110]")
                    }
                  >
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      type="button"
                      onClick={(e) => handleStepQty(e, -1)}
                      className={
                        "flex h-7 w-7 items-center justify-center rounded-full shadow-2xs transition " +
                        (darkMode
                          ? "bg-[#1A120E] text-[#E0A96D]"
                          : "bg-white text-[#4A2C18]")
                      }
                    >
                      <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                    </motion.button>

                    <motion.span
                      key={cartQuantity}
                      initial={{ scale: 1.35 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      className="text-xs sm:text-sm font-extrabold"
                    >
                      {cartQuantity}
                    </motion.span>
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      type="button"
                      onClick={(e) => handleStepQty(e, 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4A2C18] text-white shadow-2xs"
                    >
                      <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isQuickViewOpen && (
              <div
                style={{ zIndex: 9999 }}
                className="fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsQuickViewOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                />

                <motion.div
                  initial={{ y: "100%", opacity: 0.5 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "100%", opacity: 0 }}
                  transition={{ type: "spring", damping: 28, stiffness: 320 }}
                  className={
                    "relative z-10 w-full max-w-sm max-h-[88vh] overflow-y-auto no-scrollbar rounded-t-3xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl border " +
                    (darkMode
                      ? "bg-[#231914] text-[#FAF3EB] border-[#C88A55]/25"
                      : "bg-[#FAF5EE] text-[#1C1917] border-[#4A2C18]/15")
                  }
                >
                  <div className="mx-auto mb-2.5 h-1.5 w-12 rounded-full bg-current opacity-20 sm:hidden" />

                  <button
                    type="button"
                    onClick={() => setIsQuickViewOpen(false)}
                    className={
                      "absolute top-3.5 left-3.5 z-20 flex h-8 w-8 items-center justify-center rounded-full shadow-md transition " +
                      (darkMode
                        ? "bg-[#2E211B] text-white hover:bg-[#3d2c24]"
                        : "bg-white text-[#1C1917] hover:bg-[#F5EBE0]")
                    }
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="h-44 w-full overflow-hidden rounded-2xl bg-[#F5EBE0]">
                    {hasValidImage ? (
                      <img
                        src={imageUrl}
                        alt={item.name}
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F9EFE3] via-[#F1DFC8] to-[#E6CCA8] text-[#4A2C18]">
                        <Coffee className="mb-2 h-10 w-10 text-[#C88A55]" />
                        <span className="text-base font-extrabold">{item.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold">{item.name}</h2>
                      {item.prep_time_minutes > 0 && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs opacity-75">
                          <Clock className="h-3.5 w-3.5 text-[#C88A55]" />
                          <span>وقت التحضير: {item.prep_time_minutes} دقيقة</span>
                        </p>
                      )}
                    </div>
                    <div
                      dir="ltr"
                      className={
                        "shrink-0 rounded-2xl px-3 py-1.5 text-right " +
                        (darkMode
                          ? "bg-[#2E211B] text-[#E0A96D]"
                          : "bg-[#F5EBE0] text-[#4A2C18]")
                      }
                    >
                      <div className="text-base font-extrabold">
                        {formattedPrice} {CAFE_CONFIG.currency}
                      </div>
                      <div className="text-[11px] font-bold opacity-85">
                        ≈ {prices.TRY} • ≈ {prices.SYP}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3.5">
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold">
                      <MessageSquare className="h-3.5 w-3.5 text-[#C88A55]" />
                      <span>ملاحظة التحضير (اختياري)</span>
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="مثال: سكر وسط، بدون ثلج، زيادة صوص..."
                      className={
                        "w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-[#C88A55] focus:outline-none " +
                        (darkMode
                          ? "bg-[#1A120E] border-[#C88A55]/25 text-white placeholder:text-white/40"
                          : "bg-white border-[#4A2C18]/15 text-[#1C1917]")
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmSheetAdd}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#4A2C18] to-[#633B21] py-3.5 text-sm font-bold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition"
                  >
                    <span>
                      إضافة إلى السلة •{" "}
                      <span dir="ltr">
                        {formattedPrice} {CAFE_CONFIG.currency} ({prices.TRY})
                      </span>
                    </span>
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}