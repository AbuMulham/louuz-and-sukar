export const CAFE_CONFIG = {
  brandName: "Louuz & Sukar",
  brandArabicName: "لوز وسكر",
  tagline: "كلّ لوز منا هناك بسكر بقربه دائماً",
  subtitle: "لتكن لحظاتك من الفرح مع أشهى الحلويات والمشروبات اللذيذة في أجواء مميزة ومريحة",
  logoUrl: "/logo.jpg",
  heroBannerUrl: "/cafe-bg.jpg",

  apiBaseUrl:
    typeof window !== "undefined"
      ? "http://" + window.location.hostname + ":8000"
      : "http://localhost:8000",
  currency: "$",
  cafeWhatsApp: "963994178179",

  // أسعار الصرف الافتراضية (تُحدّث من لوحة الإدارة وتُحفظ تلقائياً)
  defaultRates: {
    TRY: 35.0,
    SYP: 154,
  },

  adminPin: "2026",
  secretClickCount: 5,

  developer: {
    name: "المهندس: أمجد غندور",
    year: "2026",
    institution: "جامعة ماري الخاصة - أوتوستراد سرمدا",
    whatsappDisplay: "+963 994 178 179",
    whatsappLink: "https://wa.me",
    instagramHandle: "@amjad_ghandour",
    instagramLink: "https://instagram.com",
  },
};

export function getExchangeRates() {
  try {
    const saved = localStorage.getItem("louuz_exchange_rates");
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        TRY: Number(parsed.TRY) || CAFE_CONFIG.defaultRates.TRY,
        SYP: Number(parsed.SYP) || CAFE_CONFIG.defaultRates.SYP,
      };
    }
  } catch {
    // تجاهل أي خطأ في التخزين المحلي
  }
  return { ...CAFE_CONFIG.defaultRates };
}

export function saveExchangeRates(rates) {
  try {
    localStorage.setItem(
      "louuz_exchange_rates",
      JSON.stringify({
        TRY: Number(rates.TRY) || CAFE_CONFIG.defaultRates.TRY,
        SYP: Number(rates.SYP) || CAFE_CONFIG.defaultRates.SYP,
        updatedAt: new Date().toLocaleTimeString("ar-SY", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })
    );
    window.dispatchEvent(new Event("louuz_rates_updated"));
  } catch {
    // تجاهل أي خطأ
  }
}

export function formatAllCurrencies(usdAmount, rates = getExchangeRates()) {
  const usd = Number(usdAmount) || 0;
  const usdStr = usd.toFixed(2).replace(/\.00$/, "") + " $";
  const tryVal = Math.round(usd * (Number(rates.TRY) || 35));
  const sypVal = Math.round(usd * (Number(rates.SYP) || 154));

  return {
    USD: usdStr,
    TRY: tryVal.toLocaleString("en-US") + " ₺",
    SYP: sypVal.toLocaleString("en-US") + " ل.س",
  };
}
export function getSmartItemImage(itemName = "") {
  const n = String(itemName).toLowerCase();

  // القهوة الساخنة والإسبريسو واللاتيه
  if (/(قهوة|اسبريسو|espresso|لاتيه|latte|كابتشينو|cappuccino|موكا|mocha|امريكانو|americano|نسكافيه|تركي|عربي|هوت شوكليت|شوكولا ساخن|سحلب)/.test(n)) {
    return "https://unsplash.com";
  }

  // القهوة المثلجة والآيس
  if (/(ايس|آيس|iced|بارد|فرابتشينو|frappe|سبانش|spanish|كولد برو|cold)/.test(n)) {
    return "https://unsplash.com";
  }

  // الشاي والمشروبات العشبية والمتة
  if (/(شاي|tea|زهورات|يانسون|نعناع|متة|كركديه|قرفة|زنجبيل|ماتشا|matcha)/.test(n)) {
    return "https://unsplash.com";
  }

  // الكريب والوافل والبان كيك
  if (/(كريب|crepe|وافل|waffle|بان كيك|pancake|فوتوشيني|لوتس|نوتيلا|كيندر|بيستاشيو|فستق)/.test(n)) {
    return "https://unsplash.com";
  }

  // الكاتو والتشيز كيك والحلويات
  if (/(كيك|cake|كاتو|تشيز|cheesecake|تراميسو|tiramisu|براوني|brownie|مولتن|سوفليه|دونات|كوكيز|كرواسون|حلى|بوظة|ايس كريم|آيس كريم)/.test(n)) {
    return "https://unsplash.com";
  }

  // العصائر الطبيعية والسموذي والموهيتو والميلك شيك
  if (/(عصير|juice|سموذي|smoothie|موهيتو|mojito|شيك|shake|كوكتيل|ليمون|برتقال|فراولة|مانجو|أفوكادو|افوكادو|رمان|اناناس)/.test(n)) {
    return "https://unsplash.com";
  }

  // السندويش والبرغر والبيتزا والفطور
  if (/(سندويش|sandwich|برغر|burger|بيتزا|pizza|توست|toast|كرواسون جبن|فطور|مناقيش|شاورما|بطاطا|كريسبي)/.test(n)) {
    return "https://unsplash.com";
  }

  // الأراكيل والمشروبات الغازية والماء
  if (/(اركيلة|أركيلة|معسل|بيبسي|كولا|سفن|ماء|مياه|مشروب غازي)/.test(n)) {
    return "https://unsplash.com";
  }

  // صورة افتراضية فاخرة لأي صنف آخر في المنيو
  return "https://unsplash.com";
}

export const DEFAULT_BEST_SELLERS = [
  "كريب بطاطا",
  "بان كيك شوكولا",
  "موهيتو بلو",
  "كراميل لاتي",
];

export function getBestSellerNames() {
  try {
    const saved = localStorage.getItem("louuz_best_sellers");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // تجاهل
  }
  return [...DEFAULT_BEST_SELLERS];
}

export function saveBestSellerNames(names) {
  try {
    localStorage.setItem("louuz_best_sellers", JSON.stringify(names));
    window.dispatchEvent(new Event("louuz_bestsellers_updated"));
  } catch {
    // تجاهل
  }
}