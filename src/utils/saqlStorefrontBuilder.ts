// Saql Storefront Builder Engine
// Generates complete, responsive, interactive 3D e-commerce web pages powered 100% by
// native C++17 geometry + supersampled GGX PBR renders + live WebGL 2 Explode Stage.

export interface SaqlFinishMeta {
  id: string;
  nameAr: string;
  nameEn: string;
  bodyColor: [number, number, number];
  accentColor: [number, number, number];
  detailColor: [number, number, number];
  metalness: number;
  roughness: number;
  bgTop: [number, number, number];
  bgBottom: [number, number, number];
  swatchHex: string;
  matType?: number;
}

export interface SaqlProductMeta {
  id: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  priceUsd: number;
  summaryAr: string;
  summaryEn: string;
  defaultFinish: string;
  matType?: number;
  meshUrl: string;
  vertexCount: number;
  triangleCount: number;
  meshSha256: string;
  finishes: SaqlFinishMeta[];
  renderedViews: Record<string, Record<string, string>>;
  cppSource?: string;
  origin?: "core" | "ai_cpp17" | "parametric_cpp17";
}

export interface SaqlViewMeta {
  id: string;
  labelAr: string;
  labelEn: string;
  width: number;
  height: number;
}

export interface SaqlMeshPayload {
  positions: number[];
  normals: number[];
  parts: number[];
  indices: number[];
  vertexCount?: number;
  triangleCount?: number;
}

export type StoreThemeId =
  | "luqayma_bloom"
  | "sada_lavender"
  | "wathb_ember"
  | "rajja_coral"
  | "atelier_noir"
  | "gallery_ivory"
  | "nordic_tech"
  | "oasis_emerald"
  | "solar_editorial";

export type StoreCurrency = "USD" | "EUR" | "DZD" | "SAR" | "AED";

export interface StoreThemePalette {
  id: StoreThemeId;
  nameAr: string;
  nameEn: string;
  isLight: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  border: string;
  heroGrad: string;
  swatches: [string, string, string];
  interactiveStyle?: "audio" | "explode" | "box" | "classic";
}

export const SAQL_STORE_THEMES: StoreThemePalette[] = [
  {
    id: "luqayma_bloom",
    nameAr: "إشراقة الباستيل (لُقيمة)",
    nameEn: "Pastel Bloom (Luqayma)",
    isLight: true,
    bg: "#FDBBCE",
    surface: "#FFF2F6",
    surfaceAlt: "#FAD0DE",
    ink: "#4A0E27",
    muted: "#7D3551",
    accent: "#4E0F2A",
    accentInk: "#FFF5F8",
    border: "rgba(74, 14, 39, 0.16)",
    heroGrad: "radial-gradient(circle at 36% 48%, rgba(255,244,248,0.72), rgba(251,164,194,0.45) 55%, rgba(247,139,176,0.92) 100%)",
    swatches: ["#FDBBCE", "#4A0E27", "#CBE363"],
    interactiveStyle: "box",
  },
  {
    id: "sada_lavender",
    nameAr: "استوديو صدى (لافندر)",
    nameEn: "Sada Studio Lavender",
    isLight: true,
    bg: "#E2DAF9",
    surface: "#F5F2FE",
    surfaceAlt: "#D4C8F5",
    ink: "#211640",
    muted: "#5A4B82",
    accent: "#211640",
    accentInk: "#FFFFFF",
    border: "rgba(33, 22, 64, 0.15)",
    heroGrad: "radial-gradient(circle at 36% 48%, rgba(255,255,255,0.75), rgba(220,210,250,0.45) 55%, rgba(203,190,245,0.92) 100%)",
    swatches: ["#E2DAF9", "#211640", "#9B86E6"],
    interactiveStyle: "audio",
  },
  {
    id: "wathb_ember",
    nameAr: "طاقة حركية (وَثْب)",
    nameEn: "Wathb Kinetic Ember",
    isLight: false,
    bg: "#EF481B",
    surface: "#D93B12",
    surfaceAlt: "#FF673D",
    ink: "#FFF4E3",
    muted: "#FFE0C7",
    accent: "#16110F",
    accentInk: "#FFF4E3",
    border: "rgba(255, 244, 227, 0.22)",
    heroGrad: "radial-gradient(circle at 36% 48%, rgba(255,134,82,0.75), rgba(239,72,27,0.45) 55%, rgba(204,45,10,0.95) 100%)",
    swatches: ["#EF481B", "#16110F", "#FFF4E3"],
    interactiveStyle: "explode",
  },
  {
    id: "rajja_coral",
    nameAr: "حيوية فاكهية (رَجَّة)",
    nameEn: "Rajja Coral Citrus",
    isLight: true,
    bg: "#FBC1B8",
    surface: "#FFF0ED",
    surfaceAlt: "#F5A59A",
    ink: "#54112B",
    muted: "#87334F",
    accent: "#54112B",
    accentInk: "#FFF3F1",
    border: "rgba(84, 17, 43, 0.16)",
    heroGrad: "radial-gradient(circle at 36% 48%, rgba(255,244,240,0.75), rgba(248,176,164,0.45) 55%, rgba(242,144,132,0.92) 100%)",
    swatches: ["#FBC1B8", "#54112B", "#F38F82"],
    interactiveStyle: "explode",
  },
  {
    id: "atelier_noir",
    nameAr: "دار فاخرة داكنة",
    nameEn: "Atelier Noir",
    isLight: false,
    bg: "#07080C",
    surface: "#10121A",
    surfaceAlt: "#171A25",
    ink: "#F5F2EB",
    muted: "#9A968D",
    accent: "#D9A648",
    accentInk: "#090A0D",
    border: "rgba(217, 166, 72, 0.22)",
    heroGrad: "radial-gradient(circle at 35% 48%, rgba(217,166,72,0.16), transparent 62%)",
    swatches: ["#07080C", "#D9A648", "#F5F2EB"],
    interactiveStyle: "classic",
  },
  {
    id: "gallery_ivory",
    nameAr: "معرض عاجي فاخر",
    nameEn: "Gallery Ivory",
    isLight: true,
    bg: "#F6F3ED",
    surface: "#FFFFFF",
    surfaceAlt: "#ECE6DA",
    ink: "#1A1713",
    muted: "#6B6257",
    accent: "#7A5230",
    accentInk: "#FFFFFF",
    border: "rgba(26, 23, 19, 0.12)",
    heroGrad: "radial-gradient(circle at 35% 48%, rgba(122,82,48,0.12), transparent 65%)",
    swatches: ["#F6F3ED", "#7A5230", "#1A1713"],
    interactiveStyle: "classic",
  },
  {
    id: "nordic_tech",
    nameAr: "تقنية مينيمال",
    nameEn: "Nordic Tech",
    isLight: false,
    bg: "#08101C",
    surface: "#0F1A2C",
    surfaceAlt: "#16243B",
    ink: "#F0F5FC",
    muted: "#8BA0BD",
    accent: "#38BDF8",
    accentInk: "#06111E",
    border: "rgba(56, 189, 248, 0.22)",
    heroGrad: "radial-gradient(circle at 35% 48%, rgba(56,189,248,0.18), transparent 60%)",
    swatches: ["#08101C", "#38BDF8", "#F0F5FC"],
    interactiveStyle: "audio",
  },
  {
    id: "oasis_emerald",
    nameAr: "واحة الزمرد",
    nameEn: "Oasis Emerald",
    isLight: false,
    bg: "#061410",
    surface: "#0C211B",
    surfaceAlt: "#132E26",
    ink: "#F2EFE6",
    muted: "#8FB0A3",
    accent: "#C8A96B",
    accentInk: "#071510",
    border: "rgba(200, 169, 107, 0.24)",
    heroGrad: "radial-gradient(circle at 35% 48%, rgba(20,120,90,0.28), transparent 64%)",
    swatches: ["#061410", "#14785A", "#C8A96B"],
    interactiveStyle: "classic",
  },
  {
    id: "solar_editorial",
    nameAr: "متجر عصري جريء",
    nameEn: "Solar Editorial",
    isLight: true,
    bg: "#F8F2EC",
    surface: "#FFFDF9",
    surfaceAlt: "#EFE3D7",
    ink: "#1E1916",
    muted: "#6F5F53",
    accent: "#C24E2E",
    accentInk: "#FFFFFF",
    border: "rgba(30, 25, 22, 0.12)",
    heroGrad: "radial-gradient(circle at 35% 48%, rgba(194,78,46,0.14), transparent 62%)",
    swatches: ["#F8F2EC", "#C24E2E", "#1E1916"],
    interactiveStyle: "classic",
  },
];

export const STORE_CURRENCIES: Record<StoreCurrency, { rate: number; symbolAr: string; symbolEn: string }> = {
  USD: { rate: 1, symbolAr: "$", symbolEn: "$" },
  EUR: { rate: 0.92, symbolAr: "€", symbolEn: "€" },
  DZD: { rate: 135, symbolAr: "د.ج", symbolEn: "DZD" },
  SAR: { rate: 3.75, symbolAr: "ر.س", symbolEn: "SAR" },
  AED: { rate: 3.67, symbolAr: "د.إ", symbolEn: "AED" },
};

export function formatStorePrice(priceUsd: number, currency: StoreCurrency, isAr: boolean): string {
  const meta = STORE_CURRENCIES[currency];
  const converted = Math.round(priceUsd * meta.rate);
  const formatted = converted.toLocaleString("en-US");
  if (currency === "USD" || currency === "EUR") {
    return `${meta.symbolEn}${formatted}`;
  }
  return isAr ? `${formatted} ${meta.symbolAr}` : `${formatted} ${meta.symbolEn}`;
}

export interface StoreConfig {
  presetId: string;
  themeId: StoreThemeId;
  storeLang: "ar" | "en";
  currency: StoreCurrency;
  brandName: string;
  brandMark: string;
  tagline: string;
  promoBar: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  featuredProductId: string;
  enabledProductIds: string[];
  discountPercent: number;
  freeShippingLabel: string;
  warrantyLabel: string;
}

export interface StorePreset {
  id: string;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  configAr: Omit<StoreConfig, "presetId" | "storeLang">;
  configEn: Omit<StoreConfig, "presetId" | "storeLang">;
}

export const SAQL_STORE_PRESETS: StorePreset[] = [
  {
    id: "luqayma_artisan",
    labelAr: "لُقيمة — متجر 3D تفاعلي",
    labelEn: "Luqayma Interactive 3D",
    descAr: "أجواء باستيل متغيرة مع نكهات تفاعلية وانقر للتفكيك وكشف الحشوة",
    descEn: "Interactive pastel stage with click-to-open interior reveal & flavor dock",
    configAr: {
      themeId: "luqayma_bloom",
      currency: "SAR",
      brandName: "لُقيمة",
      brandMark: "ل",
      tagline: "لقيمات محشوة 3D",
      promoBar: "",
      heroEyebrow: "مجموعة تفاعلية ثلاثية الأبعاد",
      heroTitle: "انغمس في كل تفصيل.",
      heroSubtitle: "تصميم متجر حي يتيح تدوير المنتج 360° وتفكيك أجزائه بنقرة واحدة من محرك C++17 و WebGL 2.",
      heroCta: "تصفّح النكهات",
      featuredProductId: "artisan_truffle",
      enabledProductIds: ["artisan_truffle", "kettle", "candle_atelier", "glass_bottle", "flacon", "speaker"],
      discountPercent: 0,
      freeShippingLabel: "توصيل مبرد خلال ساعتين",
      warrantyLabel: "طازج ومصنوع يدوياً",
    },
    configEn: {
      themeId: "luqayma_bloom",
      currency: "USD",
      brandName: "LUQAYMA",
      brandMark: "L",
      tagline: "Interactive 3D Treats",
      promoBar: "",
      heroEyebrow: "INTERACTIVE 3D SHOWCASE",
      heroTitle: "Crafted crisp. Revealed live.",
      heroSubtitle: "Rotate 360° and click to split open every C++17 procedural dessert vessel in real-time WebGL 2.",
      heroCta: "Explore Flavors",
      featuredProductId: "artisan_truffle",
      enabledProductIds: ["artisan_truffle", "kettle", "candle_atelier", "glass_bottle", "flacon", "speaker"],
      discountPercent: 0,
      freeShippingLabel: "2-Hour Chilled Courier",
      warrantyLabel: "Fresh Artisan Batch",
    },
  },
  {
    id: "sada_acoustics",
    labelAr: "صدى ومَوج — صوتيات 3D",
    labelEn: "Sada & Mawj Audio 3D",
    descAr: "تصميم لافندر هادئ لسماعات الرأس والأذن مع أوضاع العزل وتفكيك الصوت",
    descEn: "Soft lavender audio studio featuring over-ear headphones, earbuds & acoustic modes",
    configAr: {
      themeId: "sada_lavender",
      currency: "SAR",
      brandName: "صدى",
      brandMark: "ص",
      tagline: "صوتيات لاسلكية 3D",
      promoBar: "",
      heroEyebrow: "سماعات رأس لاسلكية · الجيل الجديد",
      heroTitle: "موج ون",
      heroSubtitle: "أذنان، مستويان من الهدوء — صوت محيطي غامر وعزل ذكي للضوضاء بتصميم 3D قابل للتفكيك.",
      heroCta: "اكتشف الصوتيات",
      featuredProductId: "earbuds_case",
      enabledProductIds: ["earbuds_case", "studio_headphones", "speaker", "slate_phone", "lamp", "chronograph"],
      discountPercent: 0,
      freeShippingLabel: "شحن مجاني خلال 24 ساعة",
      warrantyLabel: "ضمان صوتي سنتين",
    },
    configEn: {
      themeId: "sada_lavender",
      currency: "USD",
      brandName: "SADA AUDIO",
      brandMark: "S",
      tagline: "Wireless Acoustics",
      promoBar: "",
      heroEyebrow: "STUDIO SERIES WIRELESS",
      heroTitle: "Mawj One",
      heroSubtitle: "Sink into spatial acoustics with active noise sculpting and machined C++17 anodized shells.",
      heroCta: "Shop Audio",
      featuredProductId: "earbuds_case",
      enabledProductIds: ["earbuds_case", "studio_headphones", "speaker", "slate_phone", "lamp", "chronograph"],
      discountPercent: 0,
      freeShippingLabel: "Express 24h Dispatch",
      warrantyLabel: "2-Year Acoustic Care",
    },
  },
  {
    id: "wathb_athletic",
    labelAr: "وَثْب — أحذية وتفكيك الطبقات",
    labelEn: "Wathb Athletic Explode 3D",
    descAr: "تصميم برتقالي ناري جريء مع تفكيك تفاعلي لنعل الحذاء والكربون والهيكل",
    descEn: "Bold ember-crimson sport flagship with live exploded sole-to-upper WebGL inspection",
    configAr: {
      themeId: "wathb_ember",
      currency: "SAR",
      brandName: "وَثْب",
      brandMark: "و",
      tagline: "أداء رياضي متفجّر",
      promoBar: "",
      heroEyebrow: "تقنية الكربون المعمارية",
      heroTitle: "شرارة وَثْب",
      heroSubtitle: "تصميم ثلاثي الطبقات ينفصل تفاعلياً لاستعراض نعل الكربون والوسادة الهوائية والنسيج العلوي.",
      heroCta: "استكشف الأداء",
      featuredProductId: "runner_shoe",
      enabledProductIds: ["runner_shoe", "chronograph", "speaker", "eyewear", "slate_phone"],
      discountPercent: 0,
      freeShippingLabel: "استبدال المقاس مجاناً",
      warrantyLabel: "نعل كربوني مضمون",
    },
    configEn: {
      themeId: "wathb_ember",
      currency: "USD",
      brandName: "WATHB",
      brandMark: "W",
      tagline: "Kinetic Carbon Gear",
      promoBar: "",
      heroEyebrow: "ARCHITECTURAL CARBON SERIES",
      heroTitle: "Wathb Spark",
      heroSubtitle: "Click to explode the carbon traction outsole, dual foam midsole, and breathable upper live in WebGL 2.",
      heroCta: "Explore Gear",
      featuredProductId: "runner_shoe",
      enabledProductIds: ["runner_shoe", "chronograph", "speaker", "eyewear", "slate_phone"],
      discountPercent: 0,
      freeShippingLabel: "Free Size Exchange",
      warrantyLabel: "Carbon Plate Guarantee",
    },
  },
  {
    id: "concept_all",
    labelAr: "متجر صَقْل الشامل",
    labelEn: "Saql Concept Store",
    descAr: "المجموعة الكاملة بواجهة داكنة فاخرة ونحاس مصقول مع WebGL 2",
    descEn: "Full dark brass flagship with category filtering, live 3D explode & bag",
    configAr: {
      themeId: "atelier_noir",
      currency: "USD",
      brandName: "دار صَقْل",
      brandMark: "ص",
      tagline: "تصميم صناعي معماري مقتنى",
      promoBar: "شحن دولي مؤمّن مجاني للطلبات فوق 300$ · ضمان هندسي لمدة 5 سنوات",
      heroEyebrow: "مجموعة 2026 المعمارية",
      heroTitle: "أغراض صُمّمت كتحف هندسية.",
      heroSubtitle: "ساعات ميكانيكية، أباريق سكب دقيقة، صوتيات، عطور، إضاءة ونظارات — مصيّرة من محرك C++17 الأصلي.",
      heroCta: "تصفّح المجموعة",
      featuredProductId: "chronograph",
      enabledProductIds: ["chronograph", "kettle", "speaker", "flacon", "lamp", "eyewear"],
      discountPercent: 0,
      freeShippingLabel: "شحن سريع مجاني",
      warrantyLabel: "ضمان 5 سنوات",
    },
    configEn: {
      themeId: "atelier_noir",
      currency: "USD",
      brandName: "SAQL ATELIER",
      brandMark: "S",
      tagline: "Architectural Design Objects",
      promoBar: "Complimentary insured global shipping over $300 · 5-year engineering warranty",
      heroEyebrow: "2026 ARCHITECTURAL EDITION",
      heroTitle: "Objects engineered like sculpture.",
      heroSubtitle: "Mechanical timepieces, pour-over vessels, acoustics, fragrance, lighting, and eyewear rendered straight from C++17.",
      heroCta: "Explore Collection",
      featuredProductId: "chronograph",
      enabledProductIds: ["chronograph", "kettle", "speaker", "flacon", "lamp", "eyewear"],
      discountPercent: 0,
      freeShippingLabel: "Free Express Shipping",
      warrantyLabel: "5-Year Warranty",
    },
  },
  {
    id: "horology_house",
    labelAr: "دار الميقات (ساعات)",
    labelEn: "Horology Flagship",
    descAr: "متجر فاخر داكن للساعات والعطور والنظارات المقتناة",
    descEn: "Dark luxury boutique for watches, fragrance & eyewear",
    configAr: {
      themeId: "atelier_noir",
      currency: "SAR",
      brandName: "دار الميقات",
      brandMark: "م",
      tagline: "ساعات ومقتنيات فاخرة",
      promoBar: "إصدار مرقّم محدود · تغليف فاخر وتخصيص نقش الاسم مجاناً",
      heroEyebrow: "صناعة ميكانيكية دقيقة",
      heroTitle: "الوقت حين يُنحت في المعدن.",
      heroSubtitle: "كرونوغراف مصقول بخراطة دقيقة مع قارورة عطر معمارية ونظارات هندسية تناسب الإطلالات الرسمية.",
      heroCta: "اكتشف المقتنيات",
      featuredProductId: "chronograph",
      enabledProductIds: ["chronograph", "flacon", "eyewear"],
      discountPercent: 10,
      freeShippingLabel: "شحن مؤمّن مجاني",
      warrantyLabel: "كفالة ميكانيكية شاملة",
    },
    configEn: {
      themeId: "atelier_noir",
      currency: "USD",
      brandName: "MAISON MIQAT",
      brandMark: "M",
      tagline: "Fine Horology & Objects",
      promoBar: "Limited numbered edition · Complimentary gift vault & engraving",
      heroEyebrow: "PRECISION HOROLOGY",
      heroTitle: "Time sculpted in brushed brass.",
      heroSubtitle: "Lathe-turned chronographs paired with faceted fragrance flacons and architectural eyewear.",
      heroCta: "Shop Flagship",
      featuredProductId: "chronograph",
      enabledProductIds: ["chronograph", "flacon", "eyewear"],
      discountPercent: 10,
      freeShippingLabel: "Insured Courier",
      warrantyLabel: "Lifetime Service",
    },
  },
  {
    id: "coffee_home",
    labelAr: "مَقام للبيت (عاجي دافئ)",
    labelEn: "Home & Coffee",
    descAr: "معرض عاجي دافئ للقهوة المختصة والإضاءة والعطور",
    descEn: "Warm ivory editorial store for pour-over, lighting & scent",
    configAr: {
      themeId: "gallery_ivory",
      currency: "AED",
      brandName: "مَقام للبيت",
      brandMark: "ق",
      tagline: "طقوس القهوة والإضاءة الهادئة",
      promoBar: "تشكيلة الشتاء وصلت · خصم 15% عند شراء طقم الإبريق والمصباح",
      heroEyebrow: "تشكيلة المائدة والضوء",
      heroTitle: "هدوء معماري في كل صباح.",
      heroSubtitle: "إبريق سكب بانحناء متوازن ومصباح أوبال دافئ وقارورة عطر تمنح مساحتك طابعاً هادئاً.",
      heroCta: "تسوّق التشكيلة",
      featuredProductId: "kettle",
      enabledProductIds: ["kettle", "lamp", "flacon", "speaker"],
      discountPercent: 15,
      freeShippingLabel: "توصيل آمن لباب المنزل",
      warrantyLabel: "استبدال خلال 30 يوماً",
    },
    configEn: {
      themeId: "gallery_ivory",
      currency: "EUR",
      brandName: "MAQAM HOME",
      brandMark: "Q",
      tagline: "Ritual Coffee & Living",
      promoBar: "Winter Living Drop · Save 15% on curated vessel and lighting sets",
      heroEyebrow: "CRAFTED INTERIORS",
      heroTitle: "Architectural calm for your morning.",
      heroSubtitle: "Balanced gooseneck pour-over vessels, warm opal cantilever lighting, and sculpted home fragrance.",
      heroCta: "Shop Living",
      featuredProductId: "kettle",
      enabledProductIds: ["kettle", "lamp", "flacon", "speaker"],
      discountPercent: 15,
      freeShippingLabel: "Careful Packaging",
      warrantyLabel: "30-Day Returns",
    },
  },
  {
    id: "fragrance_eyewear",
    labelAr: "رَجَّة وَعَبق (مرجاني / زمردي)",
    labelEn: "Rajja & Botanicals",
    descAr: "بوتيك مرجاني دافئ للمشروبات الطبيعية والعطور والنظارات",
    descEn: "Warm coral-berry botanical & fragrance boutique",
    configAr: {
      themeId: "rajja_coral",
      currency: "SAR",
      brandName: "رَجَّة",
      brandMark: "ر",
      tagline: "عصائر بطبقتين وعطور",
      promoBar: "",
      heroEyebrow: "إصدار طبيعي بطبقتين",
      heroTitle: "خوخ وتوت",
      heroSubtitle: "مزيج ناعم فوق طبقة مركزة من توت العليق الطبيعي داخل قارورة منحوتة بالخراطة الرقمية.",
      heroCta: "رُجّ واستمتع",
      featuredProductId: "glass_bottle",
      enabledProductIds: ["glass_bottle", "flacon", "eyewear", "lamp"],
      discountPercent: 0,
      freeShippingLabel: "توصيل سريع مبرد",
      warrantyLabel: "طبيعي 100%",
    },
    configEn: {
      themeId: "rajja_coral",
      currency: "EUR",
      brandName: "RAJJA BOTANICAL",
      brandMark: "R",
      tagline: "Two-Tone Craft Infusions",
      promoBar: "",
      heroEyebrow: "SEASONAL BLEND 02 / 05",
      heroTitle: "Peach & Berry",
      heroSubtitle: "Velvet peach nectar suspended over deep wild raspberry in a lathe-sculpted carafe.",
      heroCta: "Shake & Sip",
      featuredProductId: "glass_bottle",
      enabledProductIds: ["glass_bottle", "flacon", "eyewear", "lamp"],
      discountPercent: 0,
      freeShippingLabel: "Chilled Delivery",
      warrantyLabel: "100% Pure Fruit",
    },
  },
];

export function createStoreConfigFromPreset(presetId: string, lang: "ar" | "en"): StoreConfig {
  const preset = SAQL_STORE_PRESETS.find((p) => p.id === presetId) || SAQL_STORE_PRESETS[0];
  const base = lang === "ar" ? preset.configAr : preset.configEn;
  return {
    presetId: preset.id,
    storeLang: lang,
    ...base,
    enabledProductIds: [...base.enabledProductIds],
  };
}

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

// Builds a completely self-contained, responsive, interactive 3D e-commerce web application.
// Engineered for UI/UX Pro Max contrast, smooth 100vh stage composition, adaptive mood palettes,
// anatomical live WebGL 2 explode/orbit/shake controls, native C++17 PNG fallback, search, and checkout.
export function buildStandaloneStorefrontHtml(opts: {
  config: StoreConfig;
  theme: StoreThemePalette;
  products: SaqlProductMeta[];
  views: SaqlViewMeta[];
  embeddedImageMap?: Record<string, string>;
  embeddedMeshMap?: Record<string, SaqlMeshPayload>;
}): string {
  const { config, theme, products, views, embeddedImageMap = {}, embeddedMeshMap = {} } = opts;
  const isAr = config.storeLang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const currMeta = STORE_CURRENCIES[config.currency];

  const activeProducts = products.filter((p) => config.enabledProductIds.includes(p.id));
  const showcaseProducts = activeProducts.length > 0 ? activeProducts : products;
  const featured =
    showcaseProducts.find((p) => p.id === config.featuredProductId) || showcaseProducts[0];

  const mapUrl = (u?: string) => (u ? embeddedImageMap[u] || u : "");
  const interactiveMode = theme.interactiveStyle || "classic";

  const inferExplodeMode = (id: string): "split" | "layers" | "radial" => {
    if (id.includes("truffle") || id.includes("luqayma")) return "split";
    if (id.includes("runner") || id.includes("shoe") || id.includes("bottle")) return "layers";
    return "radial";
  };

  const inferMatType = (p: SaqlProductMeta): number => {
    if (typeof p.matType === "number" && p.matType >= 0 && p.matType <= 5) return Math.round(p.matType);
    const id = (p.id || "").toLowerCase();
    if (id.includes("truffle") || id.includes("luqayma") || id.includes("pastry")) return 1;
    if (id.includes("runner") || id.includes("shoe") || id.includes("carbon")) return 2;
    if (id.includes("headphone") || id.includes("earbud") || id.includes("speaker") || id.includes("lamp")) return 3;
    if (id.includes("bottle") || id.includes("flacon") || id.includes("perfume") || id.includes("glass")) return 4;
    if (id.includes("candle") || id.includes("vase") || id.includes("kettle") || id.includes("ceramic")) return 5;
    if (id.includes("chronograph") || id.includes("camera") || id.includes("phone") || id.includes("eyewear") || id.includes("grinder")) return 0;
    const defFin = p.finishes.find((f) => f.id === p.defaultFinish) || p.finishes[0];
    return (defFin?.metalness ?? 0.3) > 0.55 ? 0 : 5;
  };

  const payload = {
    lang: config.storeLang,
    currency: config.currency,
    rate: currMeta.rate,
    sym: isAr ? currMeta.symbolAr : currMeta.symbolEn,
    discountPercent: Math.max(0, Math.min(70, config.discountPercent || 0)),
    featuredId: featured?.id || "",
    isLightTheme: theme.isLight,
    themeBg: theme.bg,
    themeInk: theme.ink,
    themeMuted: theme.muted,
    themeAccent: theme.accent,
    themeAccentInk: theme.accentInk,
    themeSurface: theme.surface,
    themeHeroGrad: theme.heroGrad,
    themeId: theme.id,
    interactiveMode,
    views: views.filter((v) => v.id !== "thumb").map((v) => ({
      id: v.id,
      label: isAr ? v.labelAr : v.labelEn,
    })),
    products: showcaseProducts.map((p) => {
      const mappedViews: Record<string, Record<string, string>> = {};
      for (const f of p.finishes) {
        mappedViews[f.id] = {};
        for (const [vid, url] of Object.entries(p.renderedViews[f.id] || {})) {
          mappedViews[f.id][vid] = mapUrl(url);
        }
      }
      const resolvedMat = inferMatType(p);
      return {
        id: p.id,
        matType: resolvedMat,
        explodeMode: inferExplodeMode(p.id),
        name: isAr ? p.nameAr : p.nameEn,
        category: isAr ? p.categoryAr : p.categoryEn,
        summary: isAr ? p.summaryAr : p.summaryEn,
        priceUsd: p.priceUsd,
        defaultFinish: p.defaultFinish,
        meshUrl: p.meshUrl,
        meshData: embeddedMeshMap[p.meshUrl] || null,
        tris: p.triangleCount,
        verts: p.vertexCount,
        finishes: p.finishes.map((f) => ({
          id: f.id,
          name: isAr ? f.nameAr : f.nameEn,
          swatch: f.swatchHex,
          bodyColor: f.bodyColor,
          accentColor: f.accentColor,
          detailColor: f.detailColor,
          metalness: f.metalness,
          roughness: f.roughness,
          matType: typeof f.matType === "number" ? f.matType : resolvedMat,
        })),
        views: mappedViews,
      };
    }),
  };

  const labels = isAr
    ? {
        navAll: "الكل",
        navShowcase: "المعرض 3D",
        navCatalog: "الكتالوج",
        navSpecs: "التقنية",
        navBag: "السلة",
        searchPlaceholder: "ابحث في المنتجات...",
        sortFeatured: "المميّز أولاً",
        sortLow: "الأقل سعراً",
        sortHigh: "الأعلى سعراً",
        addBag: "أضف للسلة",
        quickView: "معاينة متعددة الزوايا",
        inspect3d: "عرض 3D",
        specsToggle: "المكوّنات والمواصفات الهندسية",
        dragHint: "اسحب للتدوير · انقر للتفكيك",
        explodeBtn: "تفكيك الأجزاء",
        assembleBtn: "تجميع المنتج",
        spinOn: "إيقاف الدوران",
        spinOff: "تدوير تلقائي",
        shakeBtn: "رُجّ الحركة",
        camHero: "بطل",
        camFront: "أمامي",
        camTop: "علوي",
        renderTogglePng: "صور C++17",
        renderToggle3d: "WebGL 2 حي",
        subtotal: "المجموع الفرعي",
        freeShipGoal: "مؤهّل للتوصيل المجاني",
        emptyCart: "سلتك فارغة حالياً — اختر منتجاً للبدء.",
        customerName: "الاسم الكامل",
        customerPhone: "رقم الجوال",
        customerCity: "المدينة / العنوان",
        payCod: "الدفع عند الاستلام",
        payCard: "بطاقة بنكية",
        checkout: "تأكيد وإتمام الطلب",
        orderOkTitle: "تم تأكيد طلبك بنجاح!",
        orderRefLabel: "رقم الطلب:",
        craftTitle: "مصنوعة بالهندسة، لا بالصدفة",
        craftSub: "كل مجسم ومعاينة في هذه الصفحة يتشاركان شبكة هندسية واحدة مصيّرة برمجياً عبر C++17 و WebGL 2.",
        c1t: "تفكيك تفاعلي حي 360°",
        c1d: "تدوير سلس، تقريب دقيق، وتفكيك تشريحي للطبقات الداخلية بنقرة واحدة أو عبر شريط التمرير.",
        c2t: "خامات فيزيائية متكيفة",
        c2d: "تبديل الخيار اللوني يغيّر الخامات والانعكاسات والأجواء المحيطة وجميع الصور المصيّرة فوراً.",
        c3t: "تصميم مستجيب ومتاح",
        c3d: "تباين مدروس لقراءة واضحة، اختصارات لوحة المفاتيح، وتوافق كامل مع الشاشات اللمسية.",
        footerNote: "تجربة ويب تفاعلية مصيّرة بـ C++17 و WebGL 2",
        close: "إغلاق",
        tris: "المثلثات",
        verts: "الرؤوس",
        roughness: "الخشونة",
        metalness: "المعدنية",
        audioTitle: "معايرة الصوت المحيطي",
        audioBalL: "يسار",
        audioBalR: "يمين",
        editionLabel: interactiveMode === "audio" ? "وضع العزل:" : interactiveMode === "explode" ? "المقاس:" : "الإصدار:",
        editionOpts: interactiveMode === "audio" ? ["عادي", "عزل ذكي ANC", "صوت محيطي"] : interactiveMode === "explode" ? ["39", "40", "41", "42", "43", "44"] : ["مفرد", "طقم 4", "إصدار خاص"],
        shaderLabel: "خامة بلندر:",
        shaderAuto: "أصلية",
        shaderOpts: ["تيتانيوم", "قشرة", "كربون", "مخمل", "زجاج", "خزف"],
        emptyFilter: "لا توجد منتجات مطابقة لبحثك الحالي.",
      }
    : {
        navAll: "All",
        navShowcase: "3D Stage",
        navCatalog: "Catalog",
        navSpecs: "Craft",
        navBag: "Bag",
        searchPlaceholder: "Search collection...",
        sortFeatured: "Featured",
        sortLow: "Price: Low to High",
        sortHigh: "Price: High to Low",
        addBag: "Add to Bag",
        quickView: "Multi-Angle Inspect",
        inspect3d: "3D Stage",
        specsToggle: "Materials & Engineering Specs",
        dragHint: "Drag to orbit · Click to explode",
        explodeBtn: "Explode",
        assembleBtn: "Assemble",
        spinOn: "Pause Spin",
        spinOff: "Auto-Orbit",
        shakeBtn: "Kinetic Shake",
        camHero: "Hero",
        camFront: "Front",
        camTop: "Top",
        renderTogglePng: "C++17 PNG",
        renderToggle3d: "Live 3D",
        subtotal: "Subtotal",
        freeShipGoal: "Unlocked Express Courier",
        emptyCart: "Your bag is currently empty.",
        customerName: "Full Name",
        customerPhone: "Phone Number",
        customerCity: "City & Street Address",
        payCod: "Cash on Delivery",
        payCard: "Card",
        checkout: "Confirm Order",
        orderOkTitle: "Order Confirmed!",
        orderRefLabel: "Receipt ID:",
        craftTitle: "Engineered from first principles",
        craftSub: "Every interactive viewport and multi-angle still shares one procedural C++17 triangle mesh rendered directly in WebGL 2.",
        c1t: "Anatomical 360° Explode",
        c1d: "Smooth orbit, wheel zoom, camera presets, and real-time multi-part layer separation.",
        c2t: "Blender Principled BSDF Shaders",
        c2d: "Procedural Voronoi bump, 2x2 diagonal carbon twill, brushed anisotropy, frosted glass, and Clearcoat studio reflections.",
        c3t: "Accessible Liquid Chrome",
        c3d: "WCAG AA legibility, keyboard orbit navigation, reduced-motion respect, and 44px touch targets.",
        footerNote: "Interactive WebGL 2 + C++17 Storefront",
        close: "Close",
        tris: "Triangles",
        verts: "Vertices",
        roughness: "Roughness",
        metalness: "Metalness",
        audioTitle: "Acoustic Tuning",
        audioBalL: "Left",
        audioBalR: "Right",
        editionLabel: interactiveMode === "audio" ? "Acoustic Mode:" : interactiveMode === "explode" ? "Size:" : "Edition:",
        editionOpts: interactiveMode === "audio" ? ["Natural", "ANC", "Spatial"] : interactiveMode === "explode" ? ["39", "40", "41", "42", "43", "44"] : ["Single", "Box of 4", "Collector"],
        shaderLabel: "Blender Material:",
        shaderAuto: "Native",
        shaderOpts: ["Titanium", "Pastry", "Carbon", "Velvet", "Glass", "Ceramic"],
        emptyFilter: "No products match your current search.",
      };

  const fontHref = isAr
    ? "https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=Tajawal:wght@400;500;700;800&display=swap"
    : "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";

  const displayFont = isAr ? '"Alexandria", "Tajawal", system-ui, sans-serif' : '"Fraunces", Georgia, serif';
  const bodyFont = isAr ? '"Tajawal", system-ui, sans-serif' : '"Plus Jakarta Sans", system-ui, sans-serif';

  return `<!DOCTYPE html>
<html lang="${config.storeLang}" dir="${dir}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(config.brandName)} — ${escapeHtml(config.tagline)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${fontHref}" rel="stylesheet" />
<style>
  :root {
    --bg: ${theme.bg};
    --surface: ${theme.surface};
    --surface-alt: ${theme.surfaceAlt};
    --ink: ${theme.ink};
    --muted: ${theme.muted};
    --accent: ${theme.accent};
    --accent-ink: ${theme.accentInk};
    --border: ${theme.border};
    --stage-glow: ${theme.heroGrad};
    --ease-spring: cubic-bezier(0.16, 1, 0.3, 1);
    --radius-btn: ${interactiveMode === "box" ? "999px" : "12px"};
    --radius-card: ${interactiveMode === "box" ? "22px" : "16px"};
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: ${bodyFont};
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.45s var(--ease-spring), color 0.3s ease;
  }
  a { color: inherit; text-decoration: none; }
  button, input, select { font-family: inherit; }
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible {
    outline: 2.5px solid var(--accent);
    outline-offset: 2px;
  }

  .promo {
    background: var(--accent); color: var(--accent-ink);
    text-align: center; padding: 7px 16px; font-size: 12px; font-weight: 700;
    letter-spacing: 0.01em;
  }

  /* 3-Zone Top Bar Contract */
  header.nav {
    position: sticky; top: 0; z-index: 40;
    background: color-mix(in srgb, var(--bg) 80%, transparent);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
  }
  .nav-inner {
    max-width: 1360px; margin: 0 auto; padding: 12px 32px;
    display: flex; align-items: center; justify-content: space-between; gap: 32px;
  }
  .brand {
    display: inline-flex; align-items: center; gap: 10px;
    font-family: ${displayFont}; font-weight: 900; font-size: 21px;
    letter-spacing: ${isAr ? "0" : "-0.02em"};
    white-space: nowrap; flex-shrink: 0;
  }
  .brand-mark {
    width: 32px; height: 32px; border-radius: 50%;
    border: 1.75px solid currentColor;
    display: grid; place-items: center; font-size: 14px; font-weight: 900;
  }
  .nav-links {
    display: flex; align-items: center; gap: 30px;
    font-size: 14px; font-weight: 700; color: var(--muted);
  }
  .nav-links a {
    white-space: nowrap; flex-shrink: 0; padding: 6px 0;
    border-bottom: 2px solid transparent; transition: color .16s, border-color .16s;
  }
  .nav-links a:hover, .nav-links a.active { color: var(--ink); border-bottom-color: var(--ink); }
  .bag-btn {
    border: none; background: var(--accent); color: var(--accent-ink);
    min-height: 40px; padding: 8px 18px; border-radius: var(--radius-btn);
    font-size: 13px; font-weight: 800;
    cursor: pointer; display: inline-flex; align-items: center; gap: 9px;
    white-space: nowrap; flex-shrink: 0;
    box-shadow: 0 8px 22px rgba(0,0,0,0.12);
    transition: transform .16s var(--ease-spring), opacity .15s;
  }
  .bag-btn:hover { transform: translateY(-1px); opacity: 0.94; }
  .bag-count {
    display: inline-grid; place-items: center;
    min-width: 22px; height: 22px; padding: 0 6px;
    border-radius: 999px; font-size: 11px; font-weight: 900;
    background: var(--accent-ink); color: var(--accent);
    font-variant-numeric: tabular-nums;
  }

  /* Flagship Editorial 3D Stage */
  .stage-hero {
    position: relative; overflow: hidden;
    min-height: calc(100vh - 64px);
    display: flex; flex-direction: column; justify-content: space-between;
    background: var(--stage-glow), var(--bg);
    border-bottom: 1px solid var(--border);
    transition: background 0.55s var(--ease-spring);
  }
  .stage-sparkle {
    position: absolute; pointer-events: none; opacity: 0.42; color: var(--ink);
  }
  .stage-grid {
    position: relative; z-index: 2;
    max-width: 1360px; width: 100%; margin: 0 auto;
    padding: 28px 32px 8px;
    display: grid; grid-template-columns: 0.95fr 1.15fr; gap: 40px; align-items: center; flex: 1;
  }
  .hero-info { display: flex; flex-direction: column; gap: 15px; }
  .index-line {
    display: flex; align-items: center; gap: 12px;
    font-size: 13px; font-weight: 700; color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  .index-rule { width: 44px; height: 1px; background: currentColor; opacity: 0.42; }
  h1.stage-title {
    font-family: ${displayFont};
    font-size: clamp(2.5rem, 5.2vw, 4.75rem);
    line-height: 1.04; margin: 0; font-weight: 900;
    letter-spacing: ${isAr ? "0" : "-0.03em"};
    text-wrap: balance;
  }
  .stage-desc {
    margin: 0; font-size: 15.5px; line-height: 1.72; color: var(--muted); max-width: 48ch;
  }

  .spec-btn {
    align-self: flex-start; background: none; border: none; padding: 6px 0;
    color: var(--ink); font-size: 13px; font-weight: 800; cursor: pointer;
    display: inline-flex; align-items: center; gap: 8px;
    border-bottom: 1.5px solid currentColor;
  }
  .spec-panel {
    padding: 12px 16px; border-radius: 12px;
    background: color-mix(in srgb, var(--surface) 74%, transparent);
    backdrop-filter: blur(12px);
    border: 1px solid var(--border);
    display: none; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
    font-size: 12px;
  }
  .spec-panel.open { display: grid; }
  .spec-panel div span { display: block; font-size: 11px; color: var(--muted); margin-bottom: 2px; }
  .spec-panel div strong { font-variant-numeric: tabular-nums; font-size: 13.5px; }

  .swatches-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .sw-wrap {
    width: 40px; height: 40px; border-radius: 50%; border: 2px solid transparent;
    background: transparent; padding: 3px; cursor: pointer; display: grid; place-items: center;
    transition: transform .18s var(--ease-spring), border-color .18s;
  }
  .sw-wrap:hover { transform: scale(1.08); }
  .sw-wrap.active { border-color: currentColor; transform: scale(1.1); }
  .sw-dot {
    width: 100%; height: 100%; border-radius: 50%; display: block;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.48), 0 4px 10px rgba(0,0,0,0.16);
  }

  /* Frosted Studio Control Surface */
  .interact-box {
    padding: 14px 16px; border-radius: 16px;
    background: color-mix(in srgb, var(--surface) 62%, transparent);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--border);
    box-shadow: 0 12px 30px rgba(0,0,0,0.06);
    display: flex; flex-direction: column; gap: 11px;
  }
  .interact-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .mode-tabs {
    display: inline-flex; gap: 4px; padding: 3px; border-radius: 10px; flex-wrap: wrap;
    background: color-mix(in srgb, var(--bg) 68%, transparent);
    border: 1px solid var(--border);
  }
  .mode-tab {
    border: none; background: transparent; color: var(--muted); min-height: 32px; padding: 4px 12px;
    border-radius: 8px; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap;
    transition: background-color .15s, color .15s;
  }
  .mode-tab.active { background: var(--accent); color: var(--accent-ink); }
  .explode-row { display: flex; align-items: center; gap: 10px; font-size: 12.5px; font-weight: 800; }
  .explode-row input[type=range] { flex: 1; accent-color: var(--accent); cursor: pointer; height: 6px; }

  .audio-bars { display: flex; align-items: flex-end; gap: 4px; height: 22px; }
  .audio-bars span {
    width: 3px; border-radius: 2px; background: var(--accent);
    animation: eqBar 1.1s ease-in-out infinite alternate;
  }
  @keyframes eqBar { 0% { height: 25%; opacity: 0.45; } 100% { height: 100%; opacity: 1; } }

  /* Contiguous Purchase Module */
  .buy-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding-top: 4px; }
  .qty-pill {
    display: inline-flex; align-items: center; gap: 10px;
    min-height: 46px; padding: 4px 10px; border-radius: var(--radius-btn);
    border: 1px solid var(--border); background: color-mix(in srgb, var(--surface) 58%, transparent);
  }
  .qty-pill button {
    width: 34px; height: 34px; border-radius: 50%; border: none;
    background: transparent; color: inherit; font-size: 17px; font-weight: 800; cursor: pointer;
    display: grid; place-items: center; transition: background-color .15s;
  }
  .qty-pill button:hover { background: color-mix(in srgb, currentColor 10%, transparent); }
  .qty-pill span { font-size: 15px; font-weight: 800; min-width: 22px; text-align: center; font-variant-numeric: tabular-nums; }
  .btn-hero-add {
    border: none; background: var(--accent); color: var(--accent-ink);
    min-height: 46px; padding: 12px 26px; border-radius: var(--radius-btn); font-size: 14px; font-weight: 800;
    cursor: pointer; display: inline-flex; align-items: center; gap: 14px;
    box-shadow: 0 14px 32px rgba(0,0,0,0.18);
    transition: transform .16s var(--ease-spring), opacity .15s; white-space: nowrap;
  }
  .btn-hero-add:hover { transform: translateY(-2px); opacity: 0.95; }
  .sep-v { width: 1px; height: 16px; background: currentColor; opacity: 0.35; }

  /* Floating Frameless 3D Viewport Column (Zero Overlapping Badges) */
  .stage-viewport {
    position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 440px;
  }
  .canvas-frame {
    position: relative; width: 100%; height: 430px; max-width: 660px;
    display: flex; align-items: center; justify-content: center;
  }
  .canvas-frame canvas {
    width: 100%; height: 100%; display: block;
    cursor: grab; touch-action: none;
  }
  .canvas-frame canvas:active { cursor: grabbing; }
  .canvas-frame img.png-stage {
    width: 92%; height: 92%; object-fit: contain; display: none;
    filter: drop-shadow(0 28px 34px rgba(0,0,0,0.22));
    border-radius: 24px;
  }
  .stage-floor-shadow {
    width: 54%; height: 22px; margin-top: -12px;
    background: radial-gradient(ellipse, rgba(0,0,0,0.26) 0%, transparent 72%);
    pointer-events: none;
  }
  .stage-caption {
    margin-top: 6px; font-size: 11.5px; font-weight: 700; color: var(--muted);
    display: inline-flex; align-items: center; gap: 8px; opacity: 0.85;
  }

  /* Quiet Integrated Studio Toolbar Below Viewport */
  .stage-toolbar {
    margin-top: 10px;
    display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 5px;
    padding: 6px 10px; border-radius: 14px;
    background: color-mix(in srgb, var(--surface) 72%, transparent);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid var(--border);
    box-shadow: 0 10px 26px rgba(0,0,0,0.08);
  }
  .tb-btn {
    border: 1px solid transparent; background: transparent; color: var(--ink);
    min-height: 34px; padding: 5px 11px; border-radius: 9px;
    font-size: 11.5px; font-weight: 800; cursor: pointer;
    display: inline-flex; align-items: center; gap: 5px; white-space: nowrap;
    transition: background-color .15s, color .15s, transform .15s;
  }
  .tb-btn:hover { background: color-mix(in srgb, var(--ink) 8%, transparent); transform: translateY(-1px); }
  .tb-btn.active { background: var(--accent); color: var(--accent-ink); }
  .tb-btn.icon-only { width: 34px; padding: 0; justify-content: center; border: 1px solid var(--border); }
  .tb-sep { width: 1px; height: 18px; background: var(--border); margin: 0 3px; }

  /* Bottom Variant Dock */
  .dock-wrap {
    position: relative; z-index: 2;
    max-width: 1360px; width: 100%; margin: 0 auto;
    padding: 8px 32px 22px;
    display: flex; align-items: center; justify-content: center; gap: 14px;
  }
  .dock-nav {
    width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--border);
    background: color-mix(in srgb, var(--surface) 64%, transparent);
    color: var(--ink); cursor: pointer; display: grid; place-items: center; flex-shrink: 0;
    transition: background-color .15s, color .15s;
  }
  .dock-nav:hover { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  .dock-list {
    display: flex; align-items: center; gap: 12px; overflow-x: auto; padding: 6px 4px;
    scrollbar-width: none;
  }
  .dock-item {
    border: none; background: transparent; color: var(--muted);
    padding: 6px 10px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 7px;
    border-bottom: 2.5px solid transparent; transition: transform .18s var(--ease-spring), color .18s, border-color .18s;
    flex-shrink: 0;
  }
  .dock-item:hover { transform: translateY(-2px); color: var(--ink); }
  .dock-item.active { color: var(--ink); border-bottom-color: var(--ink); font-weight: 900; }
  .dock-item img {
    width: 68px; height: 48px; object-fit: cover; border-radius: 10px;
    box-shadow: 0 8px 18px rgba(0,0,0,0.12);
    border: 1.5px solid var(--border);
  }
  .dock-item span { font-size: 12px; font-weight: 800; white-space: nowrap; max-width: 112px; overflow: hidden; text-overflow: ellipsis; }

  /* Catalog Section */
  section.wrap { max-width: 1360px; margin: 0 auto; padding: 64px 32px; }
  .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 30px; }
  .filters { display: flex; flex-wrap: wrap; gap: 8px; }
  .pill {
    border: 1px solid var(--border); background: var(--surface); color: var(--muted);
    min-height: 38px; padding: 7px 16px; border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer;
    transition: all .15s;
  }
  .pill.active { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
  .bar-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .search-inp {
    background: var(--surface); color: var(--ink); border: 1px solid var(--border);
    min-height: 38px; padding: 7px 14px; border-radius: 10px; font-size: 13px; width: 215px;
  }
  select.sort {
    background: var(--surface); color: var(--ink); border: 1px solid var(--border);
    min-height: 38px; padding: 7px 12px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-card);
    overflow: hidden; display: flex; flex-direction: column;
    transition: transform .2s var(--ease-spring), box-shadow .2s var(--ease-spring);
  }
  .card:hover { transform: translateY(-3px); box-shadow: 0 18px 40px rgba(0,0,0,0.10); }
  .card-img-wrap { position: relative; cursor: pointer; background: var(--surface-alt); overflow: hidden; }
  .card-img-wrap img { width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; transition: transform .35s var(--ease-spring); }
  .card:hover .card-img-wrap img { transform: scale(1.03); }
  .card-body { padding: 18px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
  .cat { font-size: 12px; color: var(--muted); font-weight: 700; }
  .title-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
  .title-row h3 { margin: 2px 0 0; font-size: 16.5px; font-weight: 800; font-family: ${displayFont}; }
  .price { font-weight: 900; font-size: 15px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .price s { color: var(--muted); font-weight: 500; font-size: 12px; margin-inline-end: 6px; }
  .desc { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.6; flex: 1; }
  .card-actions { display: grid; grid-template-columns: 1fr 1fr 1.25fr; gap: 7px; margin-top: 6px; }
  .card-actions button { min-height: 38px; padding: 8px 10px; border-radius: 10px; font-size: 11.5px; font-weight: 800; cursor: pointer; }
  .btn-soft { border: 1px solid var(--border); background: transparent; color: var(--ink); }
  .btn-fill { border: none; background: var(--accent); color: var(--accent-ink); }

  .craft { background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
  .craft-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; margin-top: 30px; }
  .craft-box { padding: 26px; border: 1px solid var(--border); border-radius: 16px; background: var(--bg); }
  .craft-box h4 { margin: 0 0 8px; font-size: 16px; font-family: ${displayFont}; }
  .craft-box p { margin: 0; color: var(--muted); font-size: 13.5px; line-height: 1.65; }

  footer { padding: 28px 24px; text-align: center; font-size: 12.5px; color: var(--muted); }

  /* Drawer & Quick-View Modal */
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.56); backdrop-filter: blur(5px); display: none; z-index: 60; }
  .overlay.open { display: block; }
  .drawer { position: fixed; top: 0; inset-inline-end: 0; width: min(430px, 100%); height: 100%; background: var(--surface); border-inline-start: 1px solid var(--border); z-index: 70; display: flex; flex-direction: column; transform: translateX(${isAr ? "-100%" : "100%"}); transition: transform .25s var(--ease-spring); }
  .drawer.open { transform: translateX(0); }
  .drawer-head { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; font-weight: 900; }
  .drawer-items { flex: 1; overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
  .cart-row { display: flex; gap: 12px; align-items: center; padding: 10px; border-radius: 12px; background: var(--bg); border: 1px solid var(--border); }
  .cart-row img { width: 68px; height: 52px; border-radius: 8px; object-fit: cover; flex-shrink: 0; }
  .qty-box { display: flex; align-items: center; gap: 6px; }
  .qty-box button { width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--ink); cursor: pointer; font-weight: 800; }
  .drawer-foot { padding: 16px 20px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 10px; }
  .co-form { display: flex; flex-direction: column; gap: 8px; }
  .co-inp { width: 100%; padding: 8px 12px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--ink); font-size: 12.5px; }
  .pay-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .pay-opt { padding: 8px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg); color: var(--ink); font-size: 12px; font-weight: 700; cursor: pointer; }
  .pay-opt.active { border-color: var(--accent); background: var(--accent); color: var(--accent-ink); }

  .qv { position: fixed; inset: 0; z-index: 80; display: none; place-items: center; padding: 20px; }
  .qv.open { display: grid; }
  .qv-card { width: min(880px, 100%); max-height: 92vh; overflow-y: auto; background: var(--surface); border: 1px solid var(--border); border-radius: 22px; display: grid; grid-template-columns: 1.15fr 1fr; }
  .qv-media { padding: 16px; background: var(--surface-alt); display: flex; flex-direction: column; gap: 10px; }
  .qv-media > img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 14px; }
  .qv-thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .qv-thumbs button { padding: 0; border: 2px solid transparent; border-radius: 10px; overflow: hidden; cursor: pointer; background: none; }
  .qv-thumbs button.active { border-color: var(--accent); }
  .qv-thumbs img { width: 100%; aspect-ratio: 4/3; object-fit: cover; display: block; }
  .qv-info { padding: 26px; display: flex; flex-direction: column; gap: 14px; }
  .x-btn { background: none; border: 1px solid var(--border); color: var(--ink); width: 34px; height: 34px; border-radius: 10px; cursor: pointer; font-weight: 800; font-size: 16px; }

  @media (max-width: 820px) {
    .stage-grid, .qv-card { grid-template-columns: 1fr; }
    .stage-viewport { order: -1; min-height: 320px; }
    .canvas-frame { height: 320px; }
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .craft-grid { grid-template-columns: 1fr; }
    .nav-links { display: none; }
  }
  @media (max-width: 540px) {
    .grid { grid-template-columns: 1fr; }
    .nav-inner { padding: 10px 16px; }
    .stage-grid { padding: 18px 16px; }
    .search-inp { width: 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
</style>
</head>
<body>
  ${config.promoBar ? `<div class="promo">${escapeHtml(config.promoBar)}</div>` : ""}
  <header class="nav">
    <div class="nav-inner">
      <a href="#top" class="brand">
        <span class="brand-mark">${escapeHtml(config.brandMark)}</span>
        <span>${escapeHtml(config.brandName)}</span>
      </a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#top" class="active">${labels.navShowcase}</a>
        <a href="#catalog">${labels.navCatalog}</a>
        <a href="#craft">${labels.navSpecs}</a>
      </nav>
      <button class="bag-btn" id="openBagBtn" type="button">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <span>${labels.navBag}</span>
        <span class="bag-count" id="bagCount">0</span>
      </button>
    </div>
  </header>

  <main id="top">
    <section class="stage-hero" id="heroStageSection">
      <svg class="stage-sparkle" style="top:14%;inset-inline-start:34%;" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6Z"/></svg>
      <svg class="stage-sparkle" style="bottom:28%;inset-inline-end:8%;opacity:0.28;" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6Z"/></svg>
      <div class="stage-grid">
        <div class="hero-info" id="heroInfoCol"></div>

        <div class="stage-viewport">
          <div class="canvas-frame" id="canvasFrame">
            <canvas id="webglStageCanvas" tabindex="0" aria-label="${labels.dragHint}"></canvas>
            <img id="pngStageFallback" class="png-stage" alt="" />
          </div>
          <div class="stage-floor-shadow"></div>
          <div class="stage-caption" id="stageHintBadge">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
            <span>${labels.dragHint}</span>
          </div>
          <div class="stage-toolbar" role="toolbar" aria-label="3D Controls">
            <button type="button" class="tb-btn active" id="orbitToggleBtn" aria-pressed="true">${labels.spinOn}</button>
            <button type="button" class="tb-btn" id="explodeToggleBtn" aria-pressed="false">${labels.explodeBtn}</button>
            <button type="button" class="tb-btn" id="shakeBtn">${labels.shakeBtn}</button>
            <span class="tb-sep" aria-hidden="true"></span>
            <button type="button" class="tb-btn" data-cam="hero">${labels.camHero}</button>
            <button type="button" class="tb-btn" data-cam="front">${labels.camFront}</button>
            <button type="button" class="tb-btn" data-cam="top">${labels.camTop}</button>
            <span class="tb-sep" aria-hidden="true"></span>
            <button type="button" class="tb-btn icon-only" id="zoomInBtn" title="Zoom In" aria-label="Zoom In">+</button>
            <button type="button" class="tb-btn icon-only" id="zoomOutBtn" title="Zoom Out" aria-label="Zoom Out">−</button>
            <button type="button" class="tb-btn icon-only" id="resetCamBtn" title="Reset Camera" aria-label="Reset Camera">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
            </button>
            <button type="button" class="tb-btn" id="renderModeBtn">${labels.renderTogglePng}</button>
          </div>
        </div>
      </div>

      <div class="dock-wrap">
        <button type="button" class="dock-nav" id="dockPrevBtn" aria-label="Previous">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">${isAr ? '<polyline points="9 18 15 12 9 6"/>' : '<polyline points="15 18 9 12 15 6"/>'}</svg>
        </button>
        <div class="dock-list" id="variantDock"></div>
        <button type="button" class="dock-nav" id="dockNextBtn" aria-label="Next">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">${isAr ? '<polyline points="15 18 9 12 15 6"/>' : '<polyline points="9 18 15 12 9 6"/>'}</svg>
        </button>
      </div>
    </section>

    <section class="wrap" id="catalog">
      <div class="bar">
        <div class="filters" id="filters"></div>
        <div class="bar-right">
          <input type="search" class="search-inp" id="searchInp" placeholder="${labels.searchPlaceholder}" aria-label="${labels.searchPlaceholder}" />
          <select class="sort" id="sortSel" aria-label="Sort products">
            <option value="featured">${labels.sortFeatured}</option>
            <option value="low">${labels.sortLow}</option>
            <option value="high">${labels.sortHigh}</option>
          </select>
        </div>
      </div>
      <div class="grid" id="grid"></div>
    </section>

    <section class="craft" id="craft">
      <div class="wrap">
        <h2 style="margin:0 0 8px;font-size:28px;font-weight:900;font-family:${displayFont};">${labels.craftTitle}</h2>
        <p style="margin:0;color:var(--muted);max-width:660px;font-size:14.5px;line-height:1.65;">${labels.craftSub}</p>
        <div class="craft-grid">
          <div class="craft-box"><h4>${labels.c1t}</h4><p>${labels.c1d}</p></div>
          <div class="craft-box"><h4>${labels.c2t}</h4><p>${labels.c2d}</p></div>
          <div class="craft-box"><h4>${labels.c3t}</h4><p>${labels.c3d}</p></div>
        </div>
      </div>
    </section>
  </main>

  <footer>${escapeHtml(config.brandName)} · ${escapeHtml(config.freeShippingLabel)} · ${escapeHtml(config.warrantyLabel)} · ${labels.footerNote} · developed by slimani salim</footer>

  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-label="${labels.navBag}">
    <div class="drawer-head">
      <span>${labels.navBag} (<span id="bagCount2">0</span>)</span>
      <button class="x-btn" id="closeBagBtn" type="button" aria-label="${labels.close}">×</button>
    </div>
    <div class="drawer-items" id="cartItems"></div>
    <div class="drawer-foot">
      <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:900;">
        <span>${labels.subtotal}</span>
        <span id="cartTotal" style="font-variant-numeric:tabular-nums;">0</span>
      </div>
      <div class="co-form" id="coForm">
        <input type="text" class="co-inp" id="coName" placeholder="${labels.customerName}" />
        <input type="tel" class="co-inp" id="coPhone" placeholder="${labels.customerPhone}" />
        <input type="text" class="co-inp" id="coCity" placeholder="${labels.customerCity}" />
        <div class="pay-row">
          <button type="button" class="pay-opt active" data-pay="cod">${labels.payCod}</button>
          <button type="button" class="pay-opt" data-pay="card">${labels.payCard}</button>
        </div>
      </div>
      <button class="bag-btn" style="justify-content:center;padding:13px;" id="checkoutBtn" type="button">${labels.checkout}</button>
      <div id="orderMsg" style="font-size:12.5px;font-weight:700;text-align:center;"></div>
    </div>
  </aside>

  <div class="qv" id="qvModal" role="dialog" aria-modal="true">
    <div class="qv-card" id="qvCard"></div>
  </div>

<script>
const DATA = ${safeJsonForScript(payload)};
const L = ${safeJsonForScript(labels)};

const prefersReduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
let activeHeroId = DATA.featuredId || (DATA.products[0] && DATA.products[0].id) || "";
let activeCat = "ALL";
let searchTerm = "";
let sortBy = "featured";
let heroQty = 1;
let specsOpen = false;
let activeEditionIdx = 0;
let activeMatOverride = -1;
let audioBal = 50;
let payMethod = "cod";
let explodeAmount = 0;
let explodeTarget = 0;
let shakeImpulse = 0;
let autoSpin = !prefersReduced;
let usePngMode = false;

const selFinish = {};
DATA.products.forEach(p => { selFinish[p.id] = p.defaultFinish; });
const meshCache = {};
DATA.products.forEach(p => { if (p.meshData) meshCache[p.id] = p.meshData; });
let cart = [];

const FINISH_MOODS = {
  strawberry_rose: { bg: "#FDBBCE", surface: "#FFF2F6", alt: "#FAD0DE", ink: "#4A0E27", muted: "#7D3551", accent: "#4E0F2A", accentInk: "#FFF5F8" },
  pistachio_lime:  { bg: "#C8E362", surface: "#F4FBE0", alt: "#B4D444", ink: "#12361D", muted: "#2D5939", accent: "#12361D", accentInk: "#F6FCE6" },
  lavender_berry:  { bg: "#DFD4FA", surface: "#F4F0FE", alt: "#CEC0F2", ink: "#221445", muted: "#53417C", accent: "#221445", accentInk: "#FFFFFF" },
  lavender_lilac:  { bg: "#E2DAF9", surface: "#F5F2FE", alt: "#D4C8F5", ink: "#211640", muted: "#51427A", accent: "#211640", accentInk: "#FFFFFF" },
  pearl_ivory:     { bg: "#F3F1F7", surface: "#FFFFFF", alt: "#E4E0EE", ink: "#1D192B", muted: "#564F6C", accent: "#322659", accentInk: "#FFFFFF" },
  midnight_plum:   { bg: "#1B152E", surface: "#272040", alt: "#342A54", ink: "#F5F2FF", muted: "#CFC7EB", accent: "#C4B5FD", accentInk: "#171128" },
  ember_crimson:   { bg: "#E64116", surface: "#FFF4EE", alt: "#C7320B", ink: "#1D0E0A", muted: "#4A2319", accent: "#151110", accentInk: "#FFF4E3", heroInk: "#FFF6EB", heroMuted: "#FFE8D6" },
  carbon_cobalt:   { bg: "#0E1629", surface: "#17223B", alt: "#1E2E4E", ink: "#F1F5FF", muted: "#B7C7E6", accent: "#3B82F6", accentInk: "#FFFFFF" },
  chalk_obsidian:  { bg: "#EFECE6", surface: "#FFFFFF", alt: "#E0DBD2", ink: "#171514", muted: "#57524E", accent: "#E2441A", accentInk: "#FFFFFF" },
  peach_berry:     { bg: "#FBC1B8", surface: "#FFF0ED", alt: "#F5A59A", ink: "#54112B", muted: "#802C48", accent: "#54112B", accentInk: "#FFF3F1" },
  mango_mint:      { bg: "#FCE29C", surface: "#FFF9E8", alt: "#F4CE6A", ink: "#3B2804", muted: "#684B12", accent: "#14532D", accentInk: "#FFFCEB" },
  hibiscus_noir:   { bg: "#470F20", surface: "#5C152B", alt: "#731D38", ink: "#FFF1F4", muted: "#F0C5D0", accent: "#F472B6", accentInk: "#360918" }
};

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function fmt(usd) {
  const val = Math.round(usd * DATA.rate).toLocaleString("en-US");
  return (DATA.currency === "USD" || DATA.currency === "EUR") ? (DATA.sym + val) : (val + " " + DATA.sym);
}
function netPrice(usd) { return usd * (1 - DATA.discountPercent / 100); }
function getHeroProduct() { return DATA.products.find(x => x.id === activeHeroId) || DATA.products[0]; }
function getHeroFinish(p) {
  const fid = selFinish[p.id] || p.defaultFinish;
  return p.finishes.find(f => f.id === fid) || p.finishes[0];
}

function applyFinishAtmosphere(fin) {
  const hero = document.getElementById("heroStageSection");
  const root = document.documentElement;
  if (!fin) return;
  const mood = FINISH_MOODS[fin.id];
  if (mood) {
    root.style.setProperty("--bg", mood.bg);
    root.style.setProperty("--surface", mood.surface);
    root.style.setProperty("--surface-alt", mood.alt);
    root.style.setProperty("--ink", mood.ink);
    root.style.setProperty("--muted", mood.muted);
    root.style.setProperty("--accent", mood.accent);
    root.style.setProperty("--accent-ink", mood.accentInk);
    if (hero) {
      hero.style.color = mood.heroInk || mood.ink;
      hero.style.background =
        "radial-gradient(circle at 36% 48%, rgba(255,255,255,0.48), color-mix(in srgb, " +
        fin.swatch + " 42%, " + mood.bg + ") 56%, " + mood.bg + " 100%)";
    }
    return;
  }
  root.style.setProperty("--bg", DATA.themeBg);
  root.style.setProperty("--surface", DATA.themeSurface);
  root.style.setProperty("--ink", DATA.themeInk);
  root.style.setProperty("--muted", DATA.themeMuted);
  root.style.setProperty("--accent", DATA.themeAccent);
  root.style.setProperty("--accent-ink", DATA.themeAccentInk);
  if (hero) {
    hero.style.color = DATA.themeInk;
    hero.style.background = DATA.isLightTheme
      ? "radial-gradient(circle at 36% 48%, rgba(255,255,255,0.74), color-mix(in srgb, " + fin.swatch + " 44%, " + DATA.themeBg + ") 58%, " + DATA.themeBg + " 100%)"
      : "radial-gradient(circle at 36% 48%, color-mix(in srgb, " + fin.swatch + " 28%, transparent), transparent 62%), var(--bg)";
  }
}

function renderHeroInfo() {
  const p = getHeroProduct();
  if (!p) return;
  const fin = getHeroFinish(p);
  const idx = DATA.products.findIndex(x => x.id === p.id);
  const idxStr = String(idx + 1).padStart(2, "0") + " / " + String(DATA.products.length).padStart(2, "0");
  applyFinishAtmosphere(fin);

  const audioExtras = DATA.interactiveMode === "audio"
    ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:2px;">' +
        '<div style="display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700;color:var(--muted);">' +
          '<span>' + esc(L.audioTitle) + '</span>' +
          '<div class="audio-bars">' +
            '<span style="animation-delay:0ms"></span><span style="animation-delay:140ms"></span>' +
            '<span style="animation-delay:280ms"></span><span style="animation-delay:80ms"></span>' +
            '<span style="animation-delay:220ms"></span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;flex:1;max-width:190px;">' +
          '<span>' + esc(L.audioBalL) + '</span>' +
          '<input type="range" id="balSlider" min="0" max="100" value="' + audioBal + '" style="flex:1;accent-color:var(--accent);" />' +
          '<span>' + esc(L.audioBalR) + '</span>' +
        '</div>' +
      '</div>'
    : '';

  const infoEl = document.getElementById("heroInfoCol");
  infoEl.innerHTML =
    '<div class="index-line">' +
      '<span>' + esc(p.category) + '</span>' +
      '<span class="index-rule"></span>' +
      '<span>' + esc(idxStr) + '</span>' +
    '</div>' +
    '<h1 class="stage-title">' + esc(p.name) + '</h1>' +
    '<p class="stage-desc">' + esc(p.summary) + '</p>' +
    '<div><button type="button" class="spec-btn" id="heroSpecsBtn">' +
      '<span>' + esc(L.specsToggle) + '</span>' +
      '<span>' + (specsOpen ? '−' : '+') + '</span>' +
    '</button></div>' +
    '<div class="spec-panel ' + (specsOpen ? 'open' : '') + '">' +
      '<div><span>' + esc(L.tris) + '</span><strong>' + esc(p.tris) + '</strong></div>' +
      '<div><span>' + esc(L.metalness) + '</span><strong>' + Math.round((fin.metalness || 0) * 100) + '%</strong></div>' +
      '<div><span>' + esc(L.roughness) + '</span><strong>' + Math.round((fin.roughness || 0.3) * 100) + '%</strong></div>' +
    '</div>' +
    '<div class="swatches-row" role="radiogroup" aria-label="Color Finish">' +
      p.finishes.map(f =>
        '<button type="button" class="sw-wrap ' + (f.id === fin.id ? 'active' : '') + '" aria-checked="' + (f.id === fin.id) + '" title="' + esc(f.name) + '" data-hfin="' + esc(f.id) + '">' +
          '<span class="sw-dot" style="background:' + esc(f.swatch) + '"></span>' +
        '</button>'
      ).join("") +
      '<span style="font-size:13px;font-weight:800;">' + esc(fin.name) + '</span>' +
    '</div>' +
    '<div class="interact-box">' +
      '<div class="interact-top">' +
        '<span style="font-size:12px;font-weight:800;color:var(--muted);">' + esc(L.editionLabel) + '</span>' +
        '<div class="mode-tabs">' +
          L.editionOpts.map((opt, i) =>
            '<button type="button" class="mode-tab ' + (i === activeEditionIdx ? 'active' : '') + '" data-ed="' + i + '">' + esc(opt) + '</button>'
          ).join("") +
        '</div>' +
      '</div>' +
      '<div class="interact-top">' +
        '<span style="font-size:11.5px;font-weight:800;color:var(--muted);">' + esc(L.shaderLabel) + '</span>' +
        '<div class="mode-tabs">' +
          '<button type="button" class="mode-tab ' + (activeMatOverride < 0 ? 'active' : '') + '" data-mat="-1" style="padding:3px 9px;font-size:11px;min-height:28px;">' + esc(L.shaderAuto) + '</button>' +
          L.shaderOpts.map((opt, mIdx) =>
            '<button type="button" class="mode-tab ' + (activeMatOverride === mIdx ? 'active' : '') + '" data-mat="' + mIdx + '" style="padding:3px 9px;font-size:11px;min-height:28px;">' + esc(opt) + '</button>'
          ).join("") +
        '</div>' +
      '</div>' +
      audioExtras +
      '<div class="explode-row">' +
        '<span style="white-space:nowrap;">' + esc(L.explodeBtn) + '</span>' +
        '<input type="range" id="explodeSlider" min="0" max="100" value="' + Math.round(explodeTarget * 100) + '" aria-label="' + esc(L.explodeBtn) + '" />' +
        '<span id="explodePct" style="min-width:36px;text-align:end;font-variant-numeric:tabular-nums;">' + Math.round(explodeTarget * 100) + '%</span>' +
      '</div>' +
    '</div>' +
    '<div class="buy-row">' +
      '<button type="button" class="btn-hero-add" id="heroAddBtn">' +
        '<span>' + esc(L.addBag) + '</span>' +
        '<span class="sep-v"></span>' +
        '<span style="font-variant-numeric:tabular-nums;">' + esc(fmt(netPrice(p.priceUsd) * heroQty)) + '</span>' +
      '</button>' +
      '<div class="qty-pill">' +
        '<button type="button" id="qtyMinus" aria-label="Decrease quantity">−</button>' +
        '<span>' + heroQty + '</span>' +
        '<button type="button" id="qtyPlus" aria-label="Increase quantity">+</button>' +
      '</div>' +
    '</div>';

  infoEl.querySelector("#heroSpecsBtn").onclick = () => { specsOpen = !specsOpen; renderHeroInfo(); };
  infoEl.querySelector("#qtyMinus").onclick = () => { if (heroQty > 1) { heroQty -= 1; renderHeroInfo(); } };
  infoEl.querySelector("#qtyPlus").onclick = () => { if (heroQty < 12) { heroQty += 1; renderHeroInfo(); } };
  infoEl.querySelector("#heroAddBtn").onclick = () => {
    const chosenEd = L.editionOpts[activeEditionIdx] || "";
    for (let i = 0; i < heroQty; i++) addBag(p.id, fin.id, chosenEd);
    openBag();
  };
  infoEl.querySelectorAll("[data-hfin]").forEach(b => {
    b.onclick = () => pickFinish(p.id, b.getAttribute("data-hfin"));
  });
  infoEl.querySelectorAll("[data-ed]").forEach(b => {
    b.onclick = () => { activeEditionIdx = Number(b.getAttribute("data-ed")); renderHeroInfo(); };
  });
  infoEl.querySelectorAll("[data-mat]").forEach(b => {
    b.onclick = () => { activeMatOverride = Number(b.getAttribute("data-mat")); renderHeroInfo(); };
  });
  infoEl.querySelector("#explodeSlider").oninput = e => {
    explodeTarget = Number(e.target.value) / 100;
    const pct = document.getElementById("explodePct");
    if (pct) pct.textContent = Math.round(explodeTarget * 100) + "%";
    updateExplodeButtonLabel();
  };
  const balSl = infoEl.querySelector("#balSlider");
  if (balSl) balSl.oninput = e => { audioBal = Number(e.target.value); };

  syncStageImageAndMesh();
}

function updateExplodeButtonLabel() {
  const btn = document.getElementById("explodeToggleBtn");
  if (!btn) return;
  const active = explodeTarget > 0.25;
  btn.textContent = active ? L.assembleBtn : L.explodeBtn;
  btn.classList.toggle("active", active);
  btn.setAttribute("aria-pressed", String(active));
}

function renderDock() {
  const dock = document.getElementById("variantDock");
  dock.innerHTML = DATA.products.map(p => {
    const fid = selFinish[p.id] || p.defaultFinish;
    const thumb = (p.views[fid] && (p.views[fid].thumb || p.views[fid].hero)) || "";
    return '<button type="button" class="dock-item ' + (p.id === activeHeroId ? 'active' : '') + '" data-dock="' + esc(p.id) + '">' +
      '<img src="' + esc(thumb) + '" alt="' + esc(p.name) + '" />' +
      '<span>' + esc(p.name) + '</span>' +
    '</button>';
  }).join("");
  dock.querySelectorAll("[data-dock]").forEach(btn => {
    btn.onclick = () => selectHeroProduct(btn.getAttribute("data-dock"));
  });
}

function selectHeroProduct(pid) {
  activeHeroId = pid;
  heroQty = 1;
  activeMatOverride = -1;
  renderHeroInfo();
  renderDock();
}

/* ====== LIVE TRANSPARENT WEBGL 2 STAGE WITH ANATOMICAL EXPLODE SHADER ====== */
const glCanvas = document.getElementById("webglStageCanvas");
const pngFallback = document.getElementById("pngStageFallback");
let glState = null;
const camOrbit = { yaw: 0.56, pitch: 0.28, dist: 3.15, spin: 0.20 };
const drag = { down: false, moved: false, x: 0, y: 0 };

function initWebGLStage() {
  const gl = glCanvas && glCanvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) { usePngMode = true; toggleRenderDisplay(); return; }

  glCanvas.addEventListener("webglcontextlost", e => { e.preventDefault(); usePngMode = true; toggleRenderDisplay(); });
  glCanvas.addEventListener("webglcontextrestored", () => { initWebGLStage(); syncStageImageAndMesh(); });

  const vSrc = \`#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNorm;
  layout(location=2) in float aPart;
  uniform mat4 uVP;
  uniform float uRotY;
  uniform float uExplode;
  uniform float uExplodeMode;
  uniform float uShakeY;
  out vec3 vWorldPos;
  out vec3 vNormal;
  flat out int vPart;
  void main() {
    int pid = int(aPart + 0.5);
    vec3 offset = vec3(0.0);
    if (uExplodeMode < 0.5) {
      /* SPLIT MODE (Luqayma open reveal) */
      float sx = aPos.x >= 0.0 ? 1.0 : -1.0;
      if (pid == 0) offset = vec3(sx * 0.44 * uExplode, 0.06 * uExplode, 0.0);
      else if (pid == 1) offset = vec3(sx * 0.22 * uExplode, 0.48 * uExplode, 0.0);
      else if (pid == 2) offset = vec3(0.0, 0.16 * uExplode, 0.18 * uExplode);
      else offset = vec3(sx * 0.55 * uExplode, 0.36 * uExplode, 0.12 * uExplode);
    } else if (uExplodeMode < 1.5) {
      /* LAYERS MODE (Wathb shoe / Rajja stacked carafe) */
      if (pid == 1) offset = vec3(0.0, -0.44 * uExplode, 0.0);
      else if (pid == 0) offset = vec3(0.0, 0.06 * uExplode, 0.0);
      else if (pid == 2) offset = vec3(0.0, 0.48 * uExplode, 0.0);
      else offset = vec3(0.0, 0.80 * uExplode, 0.16 * uExplode);
    } else {
      /* RADIAL / ACOUSTIC MODE */
      if (pid == 0) offset = vec3(0.0, -0.26 * uExplode, 0.0);
      else if (pid == 1) offset = vec3(0.16 * uExplode * sign(aPos.x + 0.001), 0.14 * uExplode, 0.36 * uExplode);
      else if (pid == 2) offset = vec3(0.0, 0.44 * uExplode, -0.22 * uExplode);
      else offset = vec3(0.0, 0.72 * uExplode, 0.14 * uExplode);
    }
    vec3 p = aPos + offset + vec3(0.0, uShakeY, 0.0);
    float c = cos(uRotY), s = sin(uRotY);
    vec3 pos = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
    vec3 nrm = vec3(aNorm.x * c + aNorm.z * s, aNorm.y, -aNorm.x * s + aNorm.z * c);
    vWorldPos = pos;
    vNormal = normalize(nrm);
    vPart = pid;
    gl_Position = uVP * vec4(pos, 1.0);
  }\`;

  const fSrc = \`#version 300 es
  precision highp float;
  in vec3 vWorldPos;
  in vec3 vNormal;
  flat in int vPart;
  uniform vec3 uEye;
  uniform vec3 uBodyColor;
  uniform vec3 uAccentColor;
  uniform vec3 uDetailColor;
  uniform float uMetalness;
  uniform float uRoughness;
  uniform float uMatType;
  out vec4 fragColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  vec3 hash33(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
    return fract(sin(p) * 43758.5453123);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i), n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0)), n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0)), n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0)), n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
               mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
  }
  float fbm3(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) { v += a * noise3(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  float voronoi3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    float md = 8.0;
    for (int z = 0; z <= 1; z++)
      for (int y = 0; y <= 1; y++)
        for (int x = 0; x <= 1; x++) {
          vec3 g = vec3(float(x), float(y), float(z)) - 0.5;
          vec3 o = hash33(i + g);
          vec3 d = g + o - f;
          md = min(md, dot(d, d));
        }
    return sqrt(md);
  }

  float evalSurfHeight(vec3 wp, int part, int mt) {
    if (mt == 0) {
      float brushed = sin(wp.y * 190.0 + fbm3(wp * 42.0) * 2.5) * 0.35 + fbm3(wp * vec3(28.0, 95.0, 28.0)) * 0.65;
      return brushed * (part == 1 ? 0.011 : 0.008);
    } else if (mt == 1) {
      if (part == 1) return fbm3(wp * 10.0) * 0.004;
      float blister = 1.0 - voronoi3(wp * 12.0);
      float crumb = fbm3(wp * 26.0);
      return (blister * 0.55 + crumb * 0.45) * 0.036;
    } else if (mt == 2) {
      if (part == 1) {
        float w1 = sin((wp.x + wp.z) * 145.0), w2 = sin((wp.x - wp.z) * 145.0);
        return (w1 * w2) * 0.009;
      }
      if (part == 0) return (1.0 - voronoi3(wp * 24.0)) * 0.014;
      float weave = sin(wp.x * 165.0) * 0.35 + sin(wp.z * 165.0) * 0.25;
      return (weave * 0.3 + fbm3(wp * 28.0) * 0.7) * 0.008;
    } else if (mt == 3) {
      if (part == 2) return fbm3(wp * 48.0) * 0.014;
      return (noise3(wp * 140.0) - 0.5) * 0.005;
    } else if (mt == 4) {
      if (part == 3) return fbm3(wp * 55.0) * 0.008;
      if (wp.y > 0.72 && part == 1) return sin(atan(wp.z, wp.x) * 44.0) * 0.010;
      float drop = voronoi3(wp * 14.0);
      return smoothstep(0.24, 0.06, drop) * 0.022;
    }
    if (part == 1) return fbm3(wp * 60.0) * 0.006;
    return (sin(wp.y * 78.0 + fbm3(wp * 8.0) * 1.4) * 0.35 + fbm3(wp * 16.0) * 0.65) * 0.015;
  }

  vec3 perturbNormalBlender(vec3 n, vec3 wp, int part, int mt) {
    vec3 up = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 t = normalize(cross(up, n));
    vec3 b = normalize(cross(n, t));
    float eps = 0.0038;
    float h0 = evalSurfHeight(wp, part, mt);
    float hx = evalSurfHeight(wp + t * eps, part, mt);
    float hy = evalSurfHeight(wp + b * eps, part, mt);
    return normalize(n - ((hx - h0) / eps) * t * 0.065 - ((hy - h0) / eps) * b * 0.065);
  }

  vec3 evalStudioEnv(vec3 d, float rough) {
    float envY = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 sky = mix(vec3(0.18, 0.16, 0.17), vec3(0.76, 0.80, 0.86), smoothstep(0.15, 0.95, envY));
    float stripMain = pow(max(0.0, dot(d, normalize(vec3(0.45, 0.86, 0.55)))), mix(24.0, 4.0, rough));
    float stripLeft = pow(max(0.0, dot(d, normalize(vec3(-0.84, 0.32, 0.44)))), mix(16.0, 3.0, rough));
    float stripRim  = pow(max(0.0, dot(d, normalize(vec3(-0.18, 0.52, -0.84)))), mix(20.0, 4.0, rough));
    return sky * 0.65 + vec3(1.55, 1.48, 1.38) * stripMain + vec3(0.72, 0.85, 1.15) * stripLeft + vec3(1.05, 0.94, 0.82) * stripRim;
  }

  float ggxD(float ndh, float r) {
    float a = max(0.04, r * r);
    float a2 = a * a;
    float denom = ndh * ndh * (a2 - 1.0) + 1.0;
    return a2 / (3.14159265 * denom * denom);
  }

  vec3 evalPrincipledLight(vec3 n, vec3 v, vec3 t, vec3 b, vec3 base, float metal, float rough, float clearcoat, float sss, float sheen, float aniso, vec3 lDir, vec3 lCol) {
    float ndl = max(0.0, dot(n, lDir));
    float ndv = max(0.02, dot(n, v));
    vec3 h = normalize(lDir + v);
    float ndh = max(0.0, dot(n, h));
    float vdh = max(0.0, dot(v, h));
    vec3 f0 = mix(vec3(0.04), base, metal);
    vec3 F = f0 + (1.0 - f0) * pow(1.0 - vdh, 5.0);
    float D = ggxD(ndh, rough);
    if (aniso > 0.05) {
      float ax = max(0.04, rough * rough * (1.0 - aniso * 0.55));
      float ay = max(0.04, rough * rough * (1.0 + aniso * 0.65));
      float th = dot(t, h) / ax, bh = dot(b, h) / ay;
      float d2 = th * th + bh * bh + ndh * ndh;
      D = 1.0 / (3.14159265 * ax * ay * d2 * d2);
    }
    float k = (rough + 1.0); k = (k * k) / 8.0;
    float G = (ndv / (ndv * (1.0 - k) + k)) * (ndl / (ndl * (1.0 - k) + k));
    vec3 spec = (D * G * F) / max(0.06, 4.0 * ndv * ndl);
    vec3 diff = (1.0 - F) * (1.0 - metal) * base / 3.14159265;
    vec3 coat = vec3(clearcoat * 0.30 * (0.04 + 0.96 * pow(1.0 - vdh, 5.0)) * ggxD(ndh, 0.065));
    float wrapNdl = max(0.0, (dot(n, lDir) + 0.42) / 1.42);
    vec3 sub = base * vec3(1.18, 0.68, 0.34) * sss * wrapNdl * 0.28;
    vec3 shn = mix(base, vec3(1.0), 0.35) * sheen * pow(1.0 - ndv, 3.0) * (0.3 + 0.7 * ndl) * 0.45;
    return (diff + spec + coat) * lCol * ndl + (sub + shn) * lCol * 0.52;
  }

  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }

  void main() {
    vec3 wp = vWorldPos;
    vec3 nBase = normalize(gl_FrontFacing ? vNormal : -vNormal);
    vec3 v = normalize(uEye - wp);
    int mt = int(clamp(floor(uMatType + 0.5), 0.0, 5.0));

    vec3 base = vPart == 1 ? uAccentColor : vPart == 2 ? uDetailColor : vPart == 3 ? mix(uBodyColor, uDetailColor, 0.55) : uBodyColor;
    float metal = vPart == 1 ? max(0.35, uMetalness) : vPart == 2 ? 0.22 : uMetalness;
    float rough = clamp(uRoughness, 0.07, 0.88);
    float clearcoat = 0.22, sss = 0.0, sheen = 0.0, aniso = 0.0;

    if (mt == 0) {
      aniso = vPart == 0 ? 0.45 : 0.68;
      clearcoat = 0.30;
      float band = fbm3(wp * vec3(32.0, 120.0, 32.0));
      base *= 0.90 + 0.20 * band;
      metal = vPart == 2 ? 0.14 : max(0.68, uMetalness);
      rough = vPart == 1 ? 0.15 : clamp(uRoughness + (band - 0.5) * 0.08, 0.10, 0.42);
    } else if (mt == 1) {
      if (vPart == 0) {
        float nCell = fbm3(wp * 8.5), blister = 1.0 - voronoi3(wp * 13.0);
        float crust = smoothstep(0.28, 0.78, nCell * 0.65 + blister * 0.35);
        base = mix(base * vec3(1.16, 1.08, 0.82), base * vec3(0.76, 0.44, 0.22), crust);
        metal = 0.02; rough = mix(0.46, 0.28, crust); clearcoat = 0.48; sss = 0.62;
      } else if (vPart == 1) {
        base = uAccentColor * (0.94 + 0.12 * fbm3(wp * 14.0));
        metal = 0.03; rough = 0.11; clearcoat = 1.0; sss = 0.50;
      } else if (vPart == 2) {
        base = uDetailColor * (0.95 + 0.08 * fbm3(wp * 20.0));
        metal = 0.0; rough = 0.24; clearcoat = 0.58; sss = 0.48;
      } else {
        base = vec3(0.91, 0.76, 0.44) * (0.86 + 0.26 * noise3(wp * 32.0));
        metal = 0.0; rough = 0.54; clearcoat = 0.08;
      }
    } else if (mt == 2) {
      if (vPart == 1) {
        float cx = floor((wp.x + wp.z) * 44.0), cy = floor((wp.x - wp.z) * 44.0);
        float check = mod(cx + cy, 2.0);
        base = mix(vec3(0.05, 0.055, 0.065), vec3(0.20, 0.22, 0.26), check);
        metal = 0.28; rough = 0.20; clearcoat = 0.85; aniso = 0.38;
      } else if (vPart == 0) {
        float foam = voronoi3(wp * 24.0);
        base *= 0.90 + 0.16 * (1.0 - foam);
        metal = 0.03; rough = 0.36; clearcoat = 0.26; sss = 0.25;
      } else {
        float rib = 0.5 + 0.5 * sin(wp.x * 165.0);
        base *= 0.92 + 0.06 * rib + 0.05 * fbm3(wp * 24.0);
        metal = 0.03; rough = 0.64; sheen = 0.72;
      }
    } else if (mt == 3) {
      float flake = noise3(wp * 135.0);
      if (vPart == 2) {
        base = uDetailColor * (0.88 + 0.18 * fbm3(wp * 42.0));
        metal = 0.05; rough = 0.56; sheen = 0.64;
      } else if (vPart == 1) {
        base = uAccentColor; metal = 0.94; rough = 0.15; clearcoat = 0.38; aniso = 0.52;
      } else {
        base *= 0.92 + 0.16 * flake;
        metal = max(0.54, uMetalness); rough = clamp(uRoughness + (flake - 0.5) * 0.06, 0.14, 0.36); clearcoat = 0.42;
      }
    } else if (mt == 4) {
      if (vPart == 3) {
        base = uDetailColor * (0.94 + 0.10 * fbm3(wp * 48.0));
        metal = 0.04; rough = 0.58; clearcoat = 0.14;
      } else if (wp.y > 0.72 && vPart == 1) {
        base = uAccentColor; metal = 0.90; rough = 0.18; aniso = 0.48;
      } else {
        float drop = smoothstep(0.24, 0.06, voronoi3(wp * 14.0));
        base *= 0.92 + 0.14 * fbm3(wp * 8.0);
        metal = 0.06; rough = mix(0.20, 0.05, drop); clearcoat = 1.0; sss = 0.46;
      }
    } else {
      if (vPart == 1) {
        base = uAccentColor; metal = 0.92; rough = 0.17; aniso = 0.45;
      } else {
        float speckle = smoothstep(0.75, 0.92, noise3(wp * 42.0));
        base = mix(base * (0.92 + 0.16 * fbm3(wp * 14.0)), base * 0.38, speckle * 0.45);
        metal = 0.04; rough = mix(0.32, 0.12, 0.6); clearcoat = 0.88; sss = 0.28;
      }
    }

    vec3 n = perturbNormalBlender(nBase, wp, vPart, mt);
    vec3 upA = abs(n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 t = normalize(cross(upA, n));
    vec3 b = normalize(cross(n, t));

    vec3 refl = reflect(-v, n);
    float ndv = max(0.02, dot(n, v));
    vec3 Fenv = mix(vec3(0.04), base, metal) + (1.0 - mix(vec3(0.04), base, metal)) * pow(1.0 - ndv, 5.0);
    vec3 envCol = evalStudioEnv(refl, rough);

    vec3 col = base * (0.28 + 0.26 * (n.y * 0.5 + 0.5)) * (1.0 - metal * 0.55);
    col += envCol * Fenv * (0.35 + 0.65 * metal) * (1.0 - rough * 0.45);
    col += envCol * clearcoat * (0.04 + 0.96 * pow(1.0 - ndv, 5.0)) * 0.42;

    col += evalPrincipledLight(n, v, t, b, base, metal, rough, clearcoat, sss, sheen, aniso, normalize(vec3(0.62, 0.88, 0.72)), vec3(3.15, 3.02, 2.82));
    col += evalPrincipledLight(n, v, t, b, base, metal, rough, clearcoat, sss, sheen, aniso, normalize(vec3(-0.84, 0.34, 0.46)), vec3(1.12, 1.24, 1.48));
    col += evalPrincipledLight(n, v, t, b, base, metal, rough, clearcoat, sss, sheen, aniso, normalize(vec3(-0.22, 0.62, -0.94)), vec3(1.78, 1.66, 1.44));

    if (mt == 4 && vPart != 3 && !(wp.y > 0.72 && vPart == 1)) {
      float glassRim = pow(1.0 - ndv, 2.6);
      col += base * glassRim * 0.38;
    }

    fragColor = vec4(pow(aces(col), vec3(1.0 / 2.2)), 1.0);
  }\`;

  function compile(t, s) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fSrc));
  gl.linkProgram(prog);
  const vao = gl.createVertexArray();
  const posB = gl.createBuffer(), normB = gl.createBuffer(), partB = gl.createBuffer(), idxB = gl.createBuffer();
  glState = {
    gl, prog, vao, posB, normB, partB, idxB, count: 0, loadedId: "", center: [0, 0.45, 0],
    uVP: gl.getUniformLocation(prog, "uVP"),
    uRotY: gl.getUniformLocation(prog, "uRotY"),
    uExplode: gl.getUniformLocation(prog, "uExplode"),
    uExplodeMode: gl.getUniformLocation(prog, "uExplodeMode"),
    uShakeY: gl.getUniformLocation(prog, "uShakeY"),
    uEye: gl.getUniformLocation(prog, "uEye"),
    uBodyColor: gl.getUniformLocation(prog, "uBodyColor"),
    uAccentColor: gl.getUniformLocation(prog, "uAccentColor"),
    uDetailColor: gl.getUniformLocation(prog, "uDetailColor"),
    uMetalness: gl.getUniformLocation(prog, "uMetalness"),
    uRoughness: gl.getUniformLocation(prog, "uRoughness"),
    uMatType: gl.getUniformLocation(prog, "uMatType"),
  };

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag.down && autoSpin) camOrbit.spin += dt * 0.42;
    if (shakeImpulse > 0.005) {
      camOrbit.spin += dt * 6.5 * shakeImpulse;
      shakeImpulse *= Math.exp(-dt * 4.5);
    } else { shakeImpulse = 0; }
    explodeAmount += (explodeTarget - explodeAmount) * Math.min(1, dt * 8.5);
    const shakeY = shakeImpulse > 0 ? Math.sin(now * 0.032) * 0.14 * shakeImpulse : 0;

    if (!usePngMode && glState.count > 0) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.floor(glCanvas.clientWidth * dpr));
      const ch = Math.max(1, Math.floor(glCanvas.clientHeight * dpr));
      if (glCanvas.width !== cw || glCanvas.height !== ch) { glCanvas.width = cw; glCanvas.height = ch; }
      gl.viewport(0, 0, cw, ch);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);
      const { yaw, pitch, dist, spin } = camOrbit;
      const target = glState.center || [0, 0.45, 0];
      const eye = [target[0] + dist * Math.cos(pitch) * Math.sin(yaw), target[1] + dist * Math.sin(pitch), target[2] + dist * Math.cos(pitch) * Math.cos(yaw)];
      const f = 1 / Math.tan(34 * Math.PI / 360), asp = cw / ch, n = 0.1, fa = 40;
      const P = [f/asp,0,0,0, 0,f,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,(2*fa*n)/(n-fa),0];
      let zx = eye[0]-target[0], zy = eye[1]-target[1], zz = eye[2]-target[2], zl = Math.hypot(zx,zy,zz)||1;
      zx/=zl; zy/=zl; zz/=zl;
      /* right = up x z -> (zz, 0, -zx) so Y points +UP */
      let xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx,xy,xz)||1; xx/=xl; xz/=xl;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      const V = [xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0, -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1];
      const VP = new Float32Array(16);
      for (let c=0;c<4;c++) for (let r=0;r<4;r++) VP[c*4+r] = P[r]*V[c*4] + P[4+r]*V[c*4+1] + P[8+r]*V[c*4+2] + P[12+r]*V[c*4+3];

      const p = getHeroProduct();
      const fin = getHeroFinish(p);
      const emVal = p.explodeMode === "split" ? 0.0 : p.explodeMode === "layers" ? 1.0 : 2.0;
      const resolvedMat = activeMatOverride >= 0 ? activeMatOverride : (typeof fin.matType === "number" ? fin.matType : (typeof p.matType === "number" ? p.matType : 0));
      gl.uniformMatrix4fv(glState.uVP, false, VP);
      gl.uniform1f(glState.uRotY, spin);
      gl.uniform1f(glState.uExplode, explodeAmount);
      gl.uniform1f(glState.uExplodeMode, emVal);
      gl.uniform1f(glState.uShakeY, shakeY);
      gl.uniform3fv(glState.uEye, eye);
      gl.uniform3fv(glState.uBodyColor, fin.bodyColor);
      gl.uniform3fv(glState.uAccentColor, fin.accentColor);
      gl.uniform3fv(glState.uDetailColor, fin.detailColor);
      gl.uniform1f(glState.uMetalness, fin.metalness);
      gl.uniform1f(glState.uRoughness, fin.roughness);
      gl.uniform1f(glState.uMatType, resolvedMat);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, glState.count, gl.UNSIGNED_INT, 0);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function uploadMeshToGL(prodId, mesh) {
  if (!glState || !mesh || !mesh.positions) return;
  let minX = 1e9, minY = 1e9, minZ = 1e9, maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const px = mesh.positions[i], py = mesh.positions[i + 1], pz = mesh.positions[i + 2];
    if (px < minX) minX = px; if (px > maxX) maxX = px;
    if (py < minY) minY = py; if (py > maxY) maxY = py;
    if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
  }
  glState.center = minX < maxX ? [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5] : [0, 0.45, 0];
  const { gl, vao, posB, normB, partB, idxB } = glState;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, posB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.positions), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, normB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.normals), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, partB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.parts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxB); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.indices), gl.STATIC_DRAW);
  glState.count = mesh.indices.length;
  glState.loadedId = prodId;
  toggleRenderDisplay();
}

function toggleRenderDisplay() {
  const showPng = usePngMode || !glState || glState.count === 0;
  if (glCanvas) glCanvas.style.display = showPng ? "none" : "block";
  if (pngFallback) pngFallback.style.display = showPng ? "block" : "none";
  const hint = document.getElementById("stageHintBadge");
  if (hint) hint.style.display = showPng ? "none" : "inline-flex";
  const rmBtn = document.getElementById("renderModeBtn");
  if (rmBtn) {
    rmBtn.textContent = usePngMode ? L.renderToggle3d : L.renderTogglePng;
    rmBtn.classList.toggle("active", usePngMode);
  }
}

function syncStageImageAndMesh() {
  const p = getHeroProduct();
  if (!p) return;
  const fin = getHeroFinish(p);
  if (pngFallback) {
    pngFallback.src = (p.views[fin.id] && p.views[fin.id].hero) || "";
    pngFallback.alt = p.name;
  }
  if (meshCache[p.id]) {
    if (!glState || glState.loadedId !== p.id) uploadMeshToGL(p.id, meshCache[p.id]);
    toggleRenderDisplay();
  } else if (p.meshUrl) {
    toggleRenderDisplay();
    fetch(p.meshUrl).then(r => r.json()).then(m => {
      meshCache[p.id] = m;
      if (getHeroProduct().id === p.id) uploadMeshToGL(p.id, m);
    }).catch(() => { toggleRenderDisplay(); });
  }
}

if (glCanvas) {
  glCanvas.onpointerdown = e => { drag.down = true; drag.moved = false; drag.x = e.clientX; drag.y = e.clientY; glCanvas.setPointerCapture(e.pointerId); };
  glCanvas.onpointermove = e => {
    if (!drag.down) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    drag.x = e.clientX; drag.y = e.clientY;
    camOrbit.yaw -= dx * 0.009;
    camOrbit.pitch = Math.max(-0.55, Math.min(1.05, camOrbit.pitch + dy * 0.008));
  };
  glCanvas.onpointerup = () => {
    if (drag.down && !drag.moved) {
      explodeTarget = explodeTarget > 0.25 ? 0 : 0.88;
      const sl = document.getElementById("explodeSlider");
      const pct = document.getElementById("explodePct");
      if (sl) sl.value = String(Math.round(explodeTarget * 100));
      if (pct) pct.textContent = Math.round(explodeTarget * 100) + "%";
      updateExplodeButtonLabel();
    }
    drag.down = false;
  };
  glCanvas.addEventListener("wheel", e => {
    e.preventDefault();
    camOrbit.dist = Math.max(1.8, Math.min(5.6, camOrbit.dist + e.deltaY * 0.002));
  }, { passive: false });
  glCanvas.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") camOrbit.yaw += 0.16;
    else if (e.key === "ArrowRight") camOrbit.yaw -= 0.16;
    else if (e.key === "ArrowUp") camOrbit.pitch = Math.min(1.05, camOrbit.pitch + 0.12);
    else if (e.key === "ArrowDown") camOrbit.pitch = Math.max(-0.55, camOrbit.pitch - 0.12);
    else if (e.key === " ") { e.preventDefault(); document.getElementById("explodeToggleBtn").click(); }
  });
}

document.getElementById("orbitToggleBtn").onclick = () => {
  autoSpin = !autoSpin;
  const btn = document.getElementById("orbitToggleBtn");
  btn.textContent = autoSpin ? L.spinOn : L.spinOff;
  btn.classList.toggle("active", autoSpin);
  btn.setAttribute("aria-pressed", String(autoSpin));
};
document.getElementById("shakeBtn").onclick = () => { shakeImpulse = 1.0; explodeTarget = explodeTarget > 0.3 ? 0 : 0.45; renderHeroInfo(); updateExplodeButtonLabel(); };
document.querySelectorAll("[data-cam]").forEach(btn => {
  btn.onclick = () => {
    const mode = btn.getAttribute("data-cam");
    if (mode === "hero") { camOrbit.yaw = 0.56; camOrbit.pitch = 0.28; camOrbit.dist = 3.15; }
    else if (mode === "front") { camOrbit.yaw = 0; camOrbit.pitch = 0.10; camOrbit.dist = 3.0; }
    else if (mode === "top") { camOrbit.yaw = 0.35; camOrbit.pitch = 0.92; camOrbit.dist = 3.3; }
    camOrbit.spin = 0;
  };
});
document.getElementById("zoomInBtn").onclick = () => { camOrbit.dist = Math.max(1.8, camOrbit.dist - 0.35); };
document.getElementById("zoomOutBtn").onclick = () => { camOrbit.dist = Math.min(5.6, camOrbit.dist + 0.35); };
document.getElementById("resetCamBtn").onclick = () => { camOrbit.yaw = 0.56; camOrbit.pitch = 0.28; camOrbit.dist = 3.15; camOrbit.spin = 0.20; explodeTarget = 0; shakeImpulse = 0; renderHeroInfo(); updateExplodeButtonLabel(); };
document.getElementById("explodeToggleBtn").onclick = () => {
  explodeTarget = explodeTarget > 0.25 ? 0 : 0.88;
  renderHeroInfo();
  updateExplodeButtonLabel();
};
document.getElementById("renderModeBtn").onclick = () => { usePngMode = !usePngMode; toggleRenderDisplay(); };
document.getElementById("dockPrevBtn").onclick = () => {
  const i = DATA.products.findIndex(x => x.id === activeHeroId);
  selectHeroProduct(DATA.products[(i - 1 + DATA.products.length) % DATA.products.length].id);
};
document.getElementById("dockNextBtn").onclick = () => {
  const i = DATA.products.findIndex(x => x.id === activeHeroId);
  selectHeroProduct(DATA.products[(i + 1) % DATA.products.length].id);
};

/* ====== CATALOG GRID, QUICK VIEW & CART DRAWER ====== */
function renderFilters() {
  const cats = ["ALL", ...new Set(DATA.products.map(p => p.category))];
  const el = document.getElementById("filters");
  el.innerHTML = cats.map((c, idx) =>
    '<button type="button" class="pill ' + (activeCat === c ? 'active' : '') + '" data-cat-idx="' + idx + '">' + esc(c === "ALL" ? L.navAll : c) + '</button>'
  ).join("");
  el.querySelectorAll("[data-cat-idx]").forEach(btn => {
    const idx = Number(btn.getAttribute("data-cat-idx"));
    btn.onclick = () => { activeCat = cats[idx]; renderFilters(); renderGrid(); };
  });
}

function renderGrid() {
  const q = searchTerm.trim().toLowerCase();
  let list = DATA.products.filter(p =>
    (activeCat === "ALL" || p.category === activeCat) &&
    (!q || p.name.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
  );
  if (sortBy === "low") list = [...list].sort((a,b) => a.priceUsd - b.priceUsd);
  if (sortBy === "high") list = [...list].sort((a,b) => b.priceUsd - a.priceUsd);
  const el = document.getElementById("grid");
  if (list.length === 0) {
    el.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:42px;border:1px dashed var(--border);border-radius:16px;color:var(--muted);font-weight:700;">' + esc(L.emptyFilter) + '</div>';
    return;
  }
  el.innerHTML = list.map(p => {
    const fid = selFinish[p.id] || p.defaultFinish;
    const img = (p.views[fid] && p.views[fid].hero) || "";
    const disc = DATA.discountPercent > 0;
    return '<article class="card">' +
      '<div class="card-img-wrap" data-qv="' + esc(p.id) + '">' +
        '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" />' +
      '</div>' +
      '<div class="card-body">' +
        '<div class="cat">' + esc(p.category) + (disc ? ' · -' + DATA.discountPercent + '%' : '') + '</div>' +
        '<div class="title-row"><h3>' + esc(p.name) + '</h3><div class="price">' +
          (disc ? '<s>' + esc(fmt(p.priceUsd)) + '</s>' : '') + esc(fmt(netPrice(p.priceUsd))) +
        '</div></div>' +
        '<p class="desc">' + esc(p.summary) + '</p>' +
        '<div class="swatches-row">' + p.finishes.map(f =>
          '<button type="button" class="sw-wrap ' + (f.id === fid ? 'active' : '') + '" title="' + esc(f.name) + '" style="width:28px;height:28px;padding:2px;" data-pf="' + esc(p.id) + '" data-ff="' + esc(f.id) + '"><span class="sw-dot" style="background:' + esc(f.swatch) + '"></span></button>'
        ).join("") + '</div>' +
        '<div class="card-actions">' +
          '<button type="button" class="btn-soft" data-load3d="' + esc(p.id) + '">' + esc(L.inspect3d) + '</button>' +
          '<button type="button" class="btn-soft" data-qv="' + esc(p.id) + '">' + esc(L.quickView) + '</button>' +
          '<button type="button" class="btn-fill" data-add="' + esc(p.id) + '" data-addf="' + esc(fid) + '">' + esc(L.addBag) + '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join("");
  el.querySelectorAll("[data-qv]").forEach(n => { n.onclick = () => openQuickView(n.getAttribute("data-qv")); });
  el.querySelectorAll("[data-load3d]").forEach(n => {
    n.onclick = () => {
      selectHeroProduct(n.getAttribute("data-load3d"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });
  el.querySelectorAll("[data-pf]").forEach(n => { n.onclick = () => pickFinish(n.getAttribute("data-pf"), n.getAttribute("data-ff")); });
  el.querySelectorAll("[data-add]").forEach(n => { n.onclick = () => { addBag(n.getAttribute("data-add"), n.getAttribute("data-addf"), ""); openBag(); }; });
}

function pickFinish(pid, fid) {
  selFinish[pid] = fid;
  if (pid === activeHeroId) renderHeroInfo();
  renderDock();
  renderGrid();
}

function openQuickView(pid, viewId) {
  const p = DATA.products.find(x => x.id === pid);
  if (!p) return;
  const fid = selFinish[pid] || p.defaultFinish;
  const fin = p.finishes.find(f => f.id === fid) || p.finishes[0];
  const vid = viewId || "hero";
  const img = (p.views[fid] && p.views[fid][vid]) || "";
  const qv = document.getElementById("qvCard");
  qv.innerHTML =
    '<div class="qv-media">' +
      '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" />' +
      '<div class="qv-thumbs">' + DATA.views.map(v =>
        '<button type="button" class="' + (v.id === vid ? 'active' : '') + '" data-qview="' + esc(v.id) + '">' +
          '<img src="' + esc((p.views[fid] && p.views[fid][v.id]) || "") + '" alt="' + esc(v.label) + '" />' +
        '</button>'
      ).join("") + '</div>' +
    '</div>' +
    '<div class="qv-info">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<span class="cat">' + esc(p.category) + '</span>' +
        '<button type="button" class="x-btn" id="qvCloseBtn" aria-label="' + esc(L.close) + '">×</button>' +
      '</div>' +
      '<h2 style="margin:0;font-size:26px;font-weight:900;font-family:${displayFont};">' + esc(p.name) + '</h2>' +
      '<div style="font-size:22px;font-weight:900;font-variant-numeric:tabular-nums;">' + esc(fmt(netPrice(p.priceUsd))) + '</div>' +
      '<p class="desc" style="flex:0;">' + esc(p.summary) + '</p>' +
      '<div class="swatches-row">' + p.finishes.map(f =>
        '<button type="button" class="sw-wrap ' + (f.id === fid ? 'active' : '') + '" title="' + esc(f.name) + '" style="width:32px;height:32px;padding:2px;" data-qfin="' + esc(f.id) + '"><span class="sw-dot" style="background:' + esc(f.swatch) + '"></span></button>'
      ).join("") + '<span style="font-size:12px;color:var(--muted);font-weight:700;">' + esc(fin.name) + '</span></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;">' +
        '<div style="padding:10px;border-radius:10px;background:var(--bg);border:1px solid var(--border);"><div style="color:var(--muted)">' + esc(L.tris) + '</div><strong>' + esc(p.tris) + '</strong></div>' +
        '<div style="padding:10px;border-radius:10px;background:var(--bg);border:1px solid var(--border);"><div style="color:var(--muted)">' + esc(L.roughness) + '</div><strong>' + esc(fin.roughness) + '</strong></div>' +
      '</div>' +
      '<div style="margin-top:auto;display:grid;grid-template-columns:1fr 1.4fr;gap:8px;">' +
        '<button type="button" class="btn-soft" style="border-radius:999px;font-weight:800;" id="qvOrbitBtn">' + esc(L.inspect3d) + '</button>' +
        '<button type="button" class="btn-hero-add" style="justify-content:center;" id="qvAddBtn">' + esc(L.addBag) + '</button>' +
      '</div>' +
    '</div>';
  qv.querySelector("#qvCloseBtn").onclick = closeModals;
  qv.querySelector("#qvOrbitBtn").onclick = () => { closeModals(); selectHeroProduct(pid); window.scrollTo({ top: 0, behavior: "smooth" }); };
  qv.querySelector("#qvAddBtn").onclick = () => { addBag(pid, fid, ""); closeModals(); openBag(); };
  qv.querySelectorAll("[data-qview]").forEach(b => { b.onclick = () => openQuickView(pid, b.getAttribute("data-qview")); });
  qv.querySelectorAll("[data-qfin]").forEach(b => { b.onclick = () => { pickFinish(pid, b.getAttribute("data-qfin")); openQuickView(pid, vid); }; });
  document.getElementById("overlay").classList.add("open");
  document.getElementById("qvModal").classList.add("open");
}

function addBag(pid, fid, edition) {
  const ed = edition || "";
  const key = pid + "__" + fid + (ed ? "__" + ed : "");
  const ex = cart.find(c => c.key === key);
  if (ex) ex.qty += 1; else cart.push({ key, pid, fid, edition: ed, qty: 1 });
  renderBag();
}
function chQty(key, d) {
  cart = cart.map(c => c.key === key ? { ...c, qty: c.qty + d } : c).filter(c => c.qty > 0);
  renderBag();
}
function renderBag() {
  const count = cart.reduce((s,c) => s + c.qty, 0);
  document.getElementById("bagCount").textContent = count;
  document.getElementById("bagCount2").textContent = count;
  const listEl = document.getElementById("cartItems");
  const coForm = document.getElementById("coForm");
  if (cart.length === 0) {
    listEl.innerHTML = '<div style="text-align:center;color:var(--muted);padding:32px 0;font-size:13px;">' + esc(L.emptyCart) + '</div>';
    if (coForm) coForm.style.display = "none";
    document.getElementById("cartTotal").textContent = fmt(0);
    return;
  }
  if (coForm) coForm.style.display = "flex";
  let total = 0;
  listEl.innerHTML = cart.map(item => {
    const p = DATA.products.find(x => x.id === item.pid);
    const f = p.finishes.find(x => x.id === item.fid);
    const unit = netPrice(p.priceUsd);
    total += unit * item.qty;
    return '<div class="cart-row">' +
      '<img src="' + esc((p.views[f.id] && p.views[f.id].thumb) || p.views[f.id].hero) + '" alt="' + esc(p.name) + '" />' +
      '<div style="flex:1;min-width:0;">' +
        '<div style="font-size:13px;font-weight:800;">' + esc(p.name) + '</div>' +
        '<div style="font-size:11px;color:var(--muted);">' + esc(f.name) + (item.edition ? ' · ' + esc(item.edition) : '') + '</div>' +
        '<div style="font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;">' + esc(fmt(unit)) + '</div>' +
      '</div>' +
      '<div class="qty-box">' +
        '<button type="button" data-chkey="' + esc(item.key) + '" data-chd="-1">−</button>' +
        '<span style="font-size:12px;font-weight:800;min-width:16px;text-align:center;">' + item.qty + '</span>' +
        '<button type="button" data-chkey="' + esc(item.key) + '" data-chd="1">+</button>' +
      '</div>' +
    '</div>';
  }).join("");
  listEl.querySelectorAll("[data-chkey]").forEach(b => {
    b.onclick = () => chQty(b.getAttribute("data-chkey"), Number(b.getAttribute("data-chd")));
  });
  document.getElementById("cartTotal").textContent = fmt(total);
}

function openBag() {
  document.getElementById("overlay").classList.add("open");
  document.getElementById("drawer").classList.add("open");
  document.getElementById("orderMsg").textContent = "";
}
function closeModals() {
  document.getElementById("overlay").classList.remove("open");
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("qvModal").classList.remove("open");
}

document.querySelectorAll("[data-pay]").forEach(b => {
  b.onclick = () => {
    payMethod = b.getAttribute("data-pay");
    document.querySelectorAll("[data-pay]").forEach(x => x.classList.toggle("active", x === b));
  };
});
document.getElementById("openBagBtn").onclick = openBag;
document.getElementById("closeBagBtn").onclick = closeModals;
document.getElementById("overlay").onclick = closeModals;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModals(); });
document.getElementById("searchInp").oninput = e => { searchTerm = e.target.value; renderGrid(); };
document.getElementById("sortSel").onchange = e => { sortBy = e.target.value; renderGrid(); };
document.getElementById("checkoutBtn").onclick = () => {
  if (!cart.length) return;
  const orderRef = "SAQL-" + String(1000 + Math.floor(Math.random() * 8999));
  cart = [];
  renderBag();
  document.getElementById("orderMsg").innerHTML =
    '<div style="padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--bg);">' +
      '<div>' + esc(L.orderOkTitle) + '</div>' +
      '<div style="font-size:11px;color:var(--muted);margin-top:4px;">' + esc(L.orderRefLabel) + ' <strong style="font-variant-numeric:tabular-nums;">' + orderRef + '</strong></div>' +
    '</div>';
};

initWebGLStage();
renderHeroInfo();
renderDock();
renderFilters();
renderGrid();
renderBag();
</script>
</body>
</html>`;
}
