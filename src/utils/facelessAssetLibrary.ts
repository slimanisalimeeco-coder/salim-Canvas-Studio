import * as THREE from "three";
import { OPUS_DOMAIN_LIBRARY_ITEMS, QUICK_FAMOUS_FIGURES } from "./opusDomainLibraries";
import { MEGA_PACK_ALL_ITEMS, drawMegaPackGraphic } from "./facelessMegaPack";
import type {
  FacelessLibraryCategoryId,
  FacelessScene,
  FacelessSceneAsset,
  FacelessStyleId,
  ThreeDAssetKind,
} from "./facelessStylesTypes";

export interface FacelessLibraryCategoryMeta {
  id: FacelessLibraryCategoryId;
  ar: string;
  en: string;
  badgeHex: string;
}

export const FACELESS_ASSET_CATEGORIES: FacelessLibraryCategoryMeta[] = [
  { id: "collage_doodle_bgs", ar: "خلفيات كولاج ودودل وكوميكس (72)", en: "Collage, Doodle & Comic BGs (72)", badgeHex: "#ea580c" },
  { id: "collage_doodle_chars", ar: "شخصيات كولاج ودودل وكوميكس (80)", en: "Characters: All 3 Styles (80)", badgeHex: "#0284c7" },
  { id: "collage_doodle_objects", ar: "أشياء وعناصر ومعدات (100)", en: "Objects & Gadgets (100)", badgeHex: "#7c3aed" },
  { id: "collage_doodle_icons", ar: "أيقونات وأختام وانفجارات SFX (100)", en: "Icons, Stamps & SFX (100)", badgeHex: "#db2777" },
  { id: "flags_intl", ar: "الأعلام الوطنية والدولية", en: "Flags & Intl Orgs", badgeHex: "#2563eb" },
  { id: "people_legends", ar: "الشخصيات (تاريخ، رياضة، علم، فن)", en: "Historical, Sports, Music & Science", badgeHex: "#d97706" },
  { id: "currencies_indicators", ar: "العملات والمؤشرات والأسهم", en: "Currencies & KPI Indicators", badgeHex: "#10b981" },
  { id: "countries_landmarks", ar: "البلدان والمعالم والعقارات", en: "Countries, Landmarks & Real Estate", badgeHex: "#0f766e" },
  { id: "vegetables", ar: "مكتبة الخضروات", en: "Vegetables", badgeHex: "#16a34a" },
  { id: "fruits", ar: "مكتبة الفواكه", en: "Fruits", badgeHex: "#ea580c" },
  { id: "foods", ar: "المأكولات والمشروبات", en: "Foods & Drinks", badgeHex: "#b45309" },
  { id: "objects_vehicles", ar: "الأشياء والمركبات والأعضاء والمهن", en: "Objects, Vehicles, Anatomy & Tools", badgeHex: "#4f46e5" },
  { id: "comics_3d", ar: "عناصر الكوميكس ومجسمات 3D", en: "Comics Props & 3D Objects", badgeHex: "#e11d48" },
];

export interface FacelessCatalogItem {
  id: string;
  category: FacelessLibraryCategoryId;
  labelAr: string;
  labelEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
  iconKind: string;
  flagCode?: string;
  symbol?: string;
  portraitUrl?: string;
  colorHex: string;
  accentHex?: string;
  threeDProp?: ThreeDAssetKind;
  metricValue?: string;
  keywords: string[];
}

function mapOpusCatToFacelessCat(
  cat: string
): FacelessLibraryCategoryId {
  if (cat === "flags_capitals") return "flags_intl";
  if (cat === "vegetables") return "vegetables";
  if (cat === "fruits") return "fruits";
  if (cat === "foods") return "foods";
  if (cat === "places_realestate") return "countries_landmarks";
  return "objects_vehicles";
}

function inferThreeDPropFromOpus(icon: string, flagCode?: string, cat?: string): ThreeDAssetKind {
  if (flagCode) return "flag_pole";
  if (icon === "heart_pulse") return "heart_3d";
  if (icon === "rocket") return "rocket_mini";
  if (icon === "car_sedan") return "car_3d";
  if (icon === "apple_fruit") return "apple_3d";
  if (icon === "microphone") return "mic_studio";
  if (icon === "trophy") return "trophy";
  if (icon === "home_building" || icon === "city_skyline" || icon === "bank" || icon === "factory") return "building";
  if (cat === "currencies_indicators") return "gold_coin";
  return "diamond";
}

const MERGED_OPUS_ITEMS: FacelessCatalogItem[] = OPUS_DOMAIN_LIBRARY_ITEMS.map((item) => ({
  id: item.id,
  category: mapOpusCatToFacelessCat(item.category),
  labelAr: item.ar,
  labelEn: item.en,
  subtitleAr: item.subtitleAr,
  subtitleEn: item.subtitleEn,
  iconKind: item.icon,
  flagCode: item.flagCode,
  colorHex: item.colorHex,
  accentHex: item.accentHex,
  threeDProp: inferThreeDPropFromOpus(item.icon, item.flagCode),
  keywords: item.keywords,
}));

const EXTRA_PEOPLE_ITEMS: FacelessCatalogItem[] = [
  ...QUICK_FAMOUS_FIGURES.map((f) => ({
    id: f.id,
    category: "people_legends" as const,
    labelAr: f.nameAr,
    labelEn: f.nameEn,
    subtitleAr: f.fieldAr,
    subtitleEn: f.fieldEn,
    iconKind: "portrait_person",
    portraitUrl: f.wikiThumb
      ? `/api/opus/media-proxy?url=${encodeURIComponent(f.wikiThumb)}`
      : undefined,
    colorHex: f.era === "ancient" ? "#b45309" : "#2563eb",
    accentHex: "#f97316",
    threeDProp: "trophy" as const,
    keywords: [f.nameAr, f.nameEn, f.fieldAr, f.fieldEn],
  })),
  // Sports, Music, Politics & History Legends
  {
    id: "ppl-cristiano-ronaldo",
    category: "people_legends",
    labelAr: "كريستيانو رونالدو",
    labelEn: "Cristiano Ronaldo",
    subtitleAr: "كرة القدم · أسطورة رياضية",
    subtitleEn: "Football Legend",
    iconKind: "trophy",
    portraitUrl: `/api/opus/media-proxy?url=${encodeURIComponent("https://commons.wikimedia.org/wiki/Special:FilePath/Cristiano_Ronaldo_2018.jpg?width=300")}`,
    colorHex: "#dc2626",
    threeDProp: "trophy",
    keywords: ["رونالدو", "كريستيانو", "ronaldo", "cristiano", "كرة القدم"],
  },
  {
    id: "ppl-pele",
    category: "people_legends",
    labelAr: "بيليه",
    labelEn: "Pelé",
    subtitleAr: "كرة القدم التاريخية",
    subtitleEn: "Football Legend",
    iconKind: "trophy",
    colorHex: "#eab308",
    threeDProp: "trophy",
    keywords: ["بيليه", "pele", "برازيل"],
  },
  {
    id: "ppl-muhammad-ali",
    category: "people_legends",
    labelAr: "محمد علي كلاي",
    labelEn: "Muhammad Ali",
    subtitleAr: "الملاكمة · الرياضة",
    subtitleEn: "Heavyweight Champion",
    iconKind: "trophy",
    colorHex: "#b91c1c",
    threeDProp: "trophy",
    keywords: ["محمد علي كلاي", "كلاي", "ملاكمة", "muhammad ali"],
  },
  {
    id: "ppl-michael-jordan",
    category: "people_legends",
    labelAr: "مايكل جوردان",
    labelEn: "Michael Jordan",
    subtitleAr: "كرة السلة · NBA",
    subtitleEn: "Basketball Icon",
    iconKind: "trophy",
    colorHex: "#dc2626",
    threeDProp: "trophy",
    keywords: ["مايكل جوردان", "جوردان", "nba", "michael jordan"],
  },
  {
    id: "ppl-fairuz",
    category: "people_legends",
    labelAr: "فيروز",
    labelEn: "Fairuz",
    subtitleAr: "الموسيقى والغناء العربي",
    subtitleEn: "Arabic Music Icon",
    iconKind: "music_note",
    colorHex: "#7c3aed",
    threeDProp: "mic_studio",
    keywords: ["فيروز", "fairuz", "موسيقى", "غناء"],
  },
  {
    id: "ppl-umm-kulthum",
    category: "people_legends",
    labelAr: "أم كلثوم",
    labelEn: "Umm Kulthum",
    subtitleAr: "كوكب الشرق · الموسيقى",
    subtitleEn: "Classical Arabic Singer",
    iconKind: "music_note",
    portraitUrl: `/api/opus/media-proxy?url=${encodeURIComponent("https://commons.wikimedia.org/wiki/Special:FilePath/Umm_Kulthum4.jpg?width=300")}`,
    colorHex: "#be185d",
    threeDProp: "mic_studio",
    keywords: ["أم كلثوم", "ام كلثوم", "umm kulthum", "طرب", "موسيقى"],
  },
  {
    id: "ppl-mozart",
    category: "people_legends",
    labelAr: "موزارت",
    labelEn: "Wolfgang Amadeus Mozart",
    subtitleAr: "الموسيقى الكلاسيكية",
    subtitleEn: "Classical Composer",
    iconKind: "music_note",
    portraitUrl: `/api/opus/media-proxy?url=${encodeURIComponent("https://commons.wikimedia.org/wiki/Special:FilePath/Wolfgang-amadeus-mozart_1.jpg?width=300")}`,
    colorHex: "#6d28d9",
    threeDProp: "mic_studio",
    keywords: ["موزارت", "mozart", "سمفونية", "بيانو"],
  },
  {
    id: "ppl-beethoven",
    category: "people_legends",
    labelAr: "بيتهوفن",
    labelEn: "Ludwig van Beethoven",
    subtitleAr: "الموسيقى والسمفونيات",
    subtitleEn: "Classical Composer",
    iconKind: "music_note",
    colorHex: "#4338ca",
    threeDProp: "mic_studio",
    keywords: ["بيتهوفن", "beethoven", "موسيقى"],
  },
  {
    id: "ppl-saladin",
    category: "people_legends",
    labelAr: "صلاح الدين الأيوبي",
    labelEn: "Saladin",
    subtitleAr: "التاريخ والقيادة",
    subtitleEn: "Historical Leader",
    iconKind: "crown_royal",
    colorHex: "#15803d",
    threeDProp: "building",
    keywords: ["صلاح الدين", "الأيوبي", "saladin", "حطين"],
  },
  {
    id: "ppl-cleopatra",
    category: "people_legends",
    labelAr: "كليوباترا",
    labelEn: "Cleopatra",
    subtitleAr: "تاريخ مصر القديمة",
    subtitleEn: "Ancient Ruler",
    iconKind: "crown_royal",
    colorHex: "#d97706",
    threeDProp: "diamond",
    keywords: ["كليوباترا", "cleopatra", "فراعنة"],
  },
  {
    id: "ppl-mandela",
    category: "people_legends",
    labelAr: "نيلسون مانديلا",
    labelEn: "Nelson Mandela",
    subtitleAr: "السياسة وحقوق الإنسان",
    subtitleEn: "Political Leader",
    iconKind: "portrait_person",
    colorHex: "#0f766e",
    threeDProp: "globe",
    keywords: ["مانديلا", "نيلسون مانديلا", "mandela", "سياسة"],
  },
  {
    id: "ppl-napoleon",
    category: "people_legends",
    labelAr: "نابليون بونابرت",
    labelEn: "Napoleon Bonaparte",
    subtitleAr: "التاريخ الأوروبي والعسكري",
    subtitleEn: "Historical Emperor",
    iconKind: "crown_royal",
    colorHex: "#1d4ed8",
    threeDProp: "building",
    keywords: ["نابليون", "بونابرت", "napoleon"],
  },
  {
    id: "ppl-lincoln",
    category: "people_legends",
    labelAr: "أبراهام لنكولن",
    labelEn: "Abraham Lincoln",
    subtitleAr: "السياسة والتاريخ الأمريكي",
    subtitleEn: "16th US President",
    iconKind: "portrait_person",
    colorHex: "#334155",
    threeDProp: "flag_pole",
    keywords: ["لنكولن", "أبراهام لنكولن", "lincoln"],
  },
];

const INTL_FLAGS_AND_ORGS: FacelessCatalogItem[] = [
  { id: "org-un", category: "flags_intl", flagCode: "UN", labelAr: "الأمم المتحدة (UN)", labelEn: "United Nations", subtitleAr: "منظمة دولية", subtitleEn: "International Org", iconKind: "flag_banner", colorHex: "#0284c7", threeDProp: "globe", keywords: ["الأمم المتحدة", "united nations", "un", "دولية"] },
  { id: "org-eu", category: "flags_intl", flagCode: "EU", labelAr: "الاتحاد الأوروبي (EU)", labelEn: "European Union", subtitleAr: "أوروبا · بروكسل", subtitleEn: "Brussels · Europe", iconKind: "flag_banner", colorHex: "#1d4ed8", threeDProp: "flag_pole", keywords: ["الاتحاد الأوروبي", "أوروبا", "european union", "eu"] },
  { id: "org-al", category: "flags_intl", flagCode: "AL", labelAr: "جامعة الدول العربية", labelEn: "Arab League", subtitleAr: "منظمة إقليمية عربية", subtitleEn: "Arab League", iconKind: "flag_banner", colorHex: "#15803d", threeDProp: "flag_pole", keywords: ["جامعة الدول العربية", "العرب", "arab league"] },
  { id: "org-gcc", category: "flags_intl", flagCode: "GCC", labelAr: "مجلس التعاون الخليجي", labelEn: "GCC Council", subtitleAr: "دول الخليج العربي", subtitleEn: "Gulf Cooperation Council", iconKind: "flag_banner", colorHex: "#047857", threeDProp: "flag_pole", keywords: ["مجلس التعاون", "الخليج", "gcc"] },
  { id: "org-nato", category: "flags_intl", flagCode: "NATO", labelAr: "حلف الناتو (NATO)", labelEn: "NATO Alliance", subtitleAr: "منظمة دفاعية دولية", subtitleEn: "North Atlantic Treaty", iconKind: "flag_banner", colorHex: "#1e3a8a", threeDProp: "globe", keywords: ["الناتو", "nato", "حلف"] },
  { id: "org-who", category: "flags_intl", flagCode: "WHO", labelAr: "منظمة الصحة العالمية", labelEn: "World Health Org", subtitleAr: "جنيف · الصحة العالمية", subtitleEn: "WHO · Health", iconKind: "flag_banner", colorHex: "#0ea5e9", threeDProp: "heart_3d", keywords: ["الصحة العالمية", "who", "منظمة الصحة"] },
  { id: "org-olympic", category: "flags_intl", flagCode: "OLYMPIC", labelAr: "الألعاب الأولمبية", labelEn: "Olympic Games", subtitleAr: "الرياضة الدولية", subtitleEn: "International Sports", iconKind: "trophy", colorHex: "#2563eb", threeDProp: "trophy", keywords: ["أولمبياد", "الأولمبية", "olympic", "رياضة"] },
  { id: "flag-ar", category: "flags_intl", flagCode: "AR", labelAr: "الأرجنتين (بوينس آيرس)", labelEn: "Argentina (Buenos Aires)", iconKind: "flag_banner", colorHex: "#38bdf8", threeDProp: "flag_pole", keywords: ["الأرجنتين", "argentina", "ميسي"] },
  { id: "flag-pt", category: "flags_intl", flagCode: "PT", labelAr: "البرتغال (لشبونة)", labelEn: "Portugal (Lisbon)", iconKind: "flag_banner", colorHex: "#16a34a", threeDProp: "flag_pole", keywords: ["البرتغال", "portugal", "لشبونة"] },
  { id: "flag-nl", category: "flags_intl", flagCode: "NL", labelAr: "هولندا (أمستردام)", labelEn: "Netherlands (Amsterdam)", iconKind: "flag_banner", colorHex: "#dc2626", threeDProp: "flag_pole", keywords: ["هولندا", "أمستردام", "netherlands"] },
  { id: "flag-se", category: "flags_intl", flagCode: "SE", labelAr: "السويد (ستوكهولم)", labelEn: "Sweden (Stockholm)", iconKind: "flag_banner", colorHex: "#0284c7", threeDProp: "flag_pole", keywords: ["السويد", "sweden"] },
  { id: "flag-mx", category: "flags_intl", flagCode: "MX", labelAr: "المكسيك (مكسيكو سيتي)", labelEn: "Mexico", iconKind: "flag_banner", colorHex: "#15803d", threeDProp: "flag_pole", keywords: ["المكسيك", "mexico"] },
  { id: "flag-pk", category: "flags_intl", flagCode: "PK", labelAr: "باكستان (إسلام آباد)", labelEn: "Pakistan", iconKind: "flag_banner", colorHex: "#166534", threeDProp: "flag_pole", keywords: ["باكستان", "pakistan"] },
  { id: "flag-id", category: "flags_intl", flagCode: "ID", labelAr: "إندونيسيا (جاكرتا)", labelEn: "Indonesia", iconKind: "flag_banner", colorHex: "#dc2626", threeDProp: "flag_pole", keywords: ["إندونيسيا", "indonesia"] },
  { id: "flag-my", category: "flags_intl", flagCode: "MY", labelAr: "ماليزيا (كوالالمبور)", labelEn: "Malaysia", iconKind: "flag_banner", colorHex: "#1d4ed8", threeDProp: "flag_pole", keywords: ["ماليزيا", "malaysia"] },
  { id: "flag-sg", category: "flags_intl", flagCode: "SG", labelAr: "سنغافورة", labelEn: "Singapore", iconKind: "flag_banner", colorHex: "#ef4444", threeDProp: "building", keywords: ["سنغافورة", "singapore"] },
  { id: "flag-za", category: "flags_intl", flagCode: "ZA", labelAr: "جنوب أفريقيا", labelEn: "South Africa", iconKind: "flag_banner", colorHex: "#059669", threeDProp: "flag_pole", keywords: ["جنوب أفريقيا", "south africa"] },
];

const CURRENCIES_AND_INDICATORS: FacelessCatalogItem[] = [
  { id: "cur-usd", category: "currencies_indicators", labelAr: "الدولار الأمريكي ($)", labelEn: "US Dollar ($)", symbol: "$", iconKind: "currency_coin", colorHex: "#16a34a", accentHex: "#dcfce7", threeDProp: "gold_coin", metricValue: "USD", keywords: ["دولار", "dollar", "usd", "$", "عملة"] },
  { id: "cur-eur", category: "currencies_indicators", labelAr: "اليورو الأوروبي (€)", labelEn: "Euro (€)", symbol: "€", iconKind: "currency_coin", colorHex: "#2563eb", accentHex: "#dbeafe", threeDProp: "gold_coin", metricValue: "EUR", keywords: ["يورو", "euro", "eur", "€"] },
  { id: "cur-gbp", category: "currencies_indicators", labelAr: "الجنيه الإسترليني (£)", labelEn: "British Pound (£)", symbol: "£", iconKind: "currency_coin", colorHex: "#7c3aed", accentHex: "#ede9fe", threeDProp: "gold_coin", metricValue: "GBP", keywords: ["جنيه", "إسترليني", "pound", "gbp", "£"] },
  { id: "cur-sar", category: "currencies_indicators", labelAr: "الريال السعودي (﷼)", labelEn: "Saudi Riyal (SAR)", symbol: "﷼", iconKind: "currency_coin", colorHex: "#047857", accentHex: "#d1fae5", threeDProp: "gold_coin", metricValue: "SAR", keywords: ["ريال", "السعودي", "riyal", "sar"] },
  { id: "cur-aed", category: "currencies_indicators", labelAr: "الدرهم الإماراتي (AED)", labelEn: "UAE Dirham (AED)", symbol: "AED", iconKind: "currency_coin", colorHex: "#0d9488", accentHex: "#ccfbf1", threeDProp: "gold_coin", metricValue: "AED", keywords: ["درهم", "إماراتي", "dirham", "aed"] },
  { id: "cur-egp", category: "currencies_indicators", labelAr: "الجنيه المصري (EGP)", labelEn: "Egyptian Pound (EGP)", symbol: "ج.م", iconKind: "currency_coin", colorHex: "#dc2626", accentHex: "#fee2e2", threeDProp: "gold_coin", metricValue: "EGP", keywords: ["جنيه مصري", "egp"] },
  { id: "cur-mad", category: "currencies_indicators", labelAr: "الدرهم المغربي (MAD)", labelEn: "Moroccan Dirham (MAD)", symbol: "د.م", iconKind: "currency_coin", colorHex: "#b91c1c", accentHex: "#fef2f2", threeDProp: "gold_coin", metricValue: "MAD", keywords: ["درهم مغربي", "mad"] },
  { id: "cur-jpy", category: "currencies_indicators", labelAr: "الين الياباني (¥)", labelEn: "Japanese Yen (¥)", symbol: "¥", iconKind: "currency_coin", colorHex: "#e11d48", accentHex: "#ffe4e6", threeDProp: "gold_coin", metricValue: "JPY", keywords: ["ين", "ياباني", "yen", "jpy", "¥"] },
  { id: "cur-btc", category: "currencies_indicators", labelAr: "بيتكوين (₿ Crypto)", labelEn: "Bitcoin (₿)", symbol: "₿", iconKind: "currency_coin", colorHex: "#f97316", accentHex: "#ffedd5", threeDProp: "gold_coin", metricValue: "BTC", keywords: ["بيتكوين", "بتكوين", "عملات رقمية", "كريبتو", "bitcoin", "crypto", "btc"] },
  { id: "cur-gold", category: "currencies_indicators", labelAr: "سبائك الذهب (Gold)", labelEn: "Gold Bullion", symbol: "Au", iconKind: "gold_bar", colorHex: "#eab308", accentHex: "#fef9c3", threeDProp: "gold_coin", metricValue: "24K", keywords: ["ذهب", "الذهب", "سبائك", "معدن", "gold", "bullion"] },
  { id: "cur-oil", category: "currencies_indicators", labelAr: "برميل النفط والطاقة", labelEn: "Crude Oil & Energy", symbol: "OIL", iconKind: "oil_barrel", colorHex: "#1e293b", accentHex: "#f59e0b", threeDProp: "chart_bars", metricValue: "WTI", keywords: ["نفط", "بترول", "طاقة", "oil", "crude"] },
  { id: "ind-bull", category: "currencies_indicators", labelAr: "مؤشر صعود وأرباح (+38%)", labelEn: "Bullish Growth (+38%)", symbol: "↗", iconKind: "chart_up_kpi", colorHex: "#16a34a", accentHex: "#86efac", threeDProp: "chart_bars", metricValue: "+38%", keywords: ["صعود", "ربح", "أرباح", "نمو", "ارتفاع", "سوق", "بورصة", "أسهم", "profit", "growth", "bull", "stock"] },
  { id: "ind-bear", category: "currencies_indicators", labelAr: "مؤشر هبوط وخسارة (-14%)", labelEn: "Downtrend Alert (-14%)", symbol: "↘", iconKind: "chart_down_kpi", colorHex: "#dc2626", accentHex: "#fca5a5", threeDProp: "chart_bars", metricValue: "-14%", keywords: ["هبوط", "خسارة", "أزمة", "انخفاض", "انهيار", "كوارث", "تضخم", "crash", "loss", "drop", "inflation"] },
  { id: "ind-gauge", category: "currencies_indicators", labelAr: "مقياس الأداء والسرعة", labelEn: "KPI Speedometer Gauge", symbol: "94%", iconKind: "gauge_kpi", colorHex: "#0ea5e9", accentHex: "#f97316", threeDProp: "chart_bars", metricValue: "94%", keywords: ["مؤشر", "أداء", "سرعة", "كفاءة", "نسبة", "kpi", "speed", "score"] },
  { id: "ind-pie", category: "currencies_indicators", labelAr: "مخطط الحصة السوقية", labelEn: "Market Share Pie Chart", symbol: "%", iconKind: "pie_kpi", colorHex: "#6366f1", accentHex: "#fbbf24", threeDProp: "chart_bars", metricValue: "65%", keywords: ["حصة", "نسبة مئوية", "توزيع", "مقارنة", "market share", "pie"] },
  { id: "ind-bank", category: "currencies_indicators", labelAr: "البنك المركزي والتمويل", labelEn: "Central Bank & Finance", symbol: "BANK", iconKind: "bank", colorHex: "#1e3a8a", accentHex: "#fde047", threeDProp: "building", metricValue: "GDP", keywords: ["بنك", "مصرف", "تمويل", "قرض", "اقتصاد", "bank", "finance", "economy"] },
];

const LANDMARKS_AND_COUNTRIES: FacelessCatalogItem[] = [
  { id: "lm-pyramids", category: "countries_landmarks", labelAr: "أهرامات الجيزة · مصر", labelEn: "Pyramids of Giza · Egypt", iconKind: "landmark_pyramid", colorHex: "#d97706", threeDProp: "building", keywords: ["أهرامات", "أهرام", "الجيزة", "فراعنة", "مصر", "pyramids", "giza"] },
  { id: "lm-burj", category: "countries_landmarks", labelAr: "برج خليفة · دبي", labelEn: "Burj Khalifa · Dubai", iconKind: "city_skyline", colorHex: "#0284c7", threeDProp: "building", keywords: ["برج خليفة", "دبي", "الإمارات", "burj khalifa", "dubai"] },
  { id: "lm-kaaba", category: "countries_landmarks", labelAr: "مكة المكرمة والمسجد الحرام", labelEn: "Makkah & Al-Haram", iconKind: "mosque_dome", colorHex: "#15803d", threeDProp: "building", keywords: ["مكة", "الكعبة", "الحرم", "عمرة", "حج", "makkah", "mecca"] },
  { id: "lm-eiffel", category: "countries_landmarks", labelAr: "برج إيفل · باريس", labelEn: "Eiffel Tower · Paris", iconKind: "landmark_eiffel", colorHex: "#3b82f6", threeDProp: "building", keywords: ["برج إيفل", "إيفل", "باريس", "فرنسا", "eiffel", "paris"] },
  { id: "lm-liberty", category: "countries_landmarks", labelAr: "تمثال الحرية · نيويورك", labelEn: "Statue of Liberty · NY", iconKind: "city_skyline", colorHex: "#0d9488", threeDProp: "building", keywords: ["تمثال الحرية", "نيويورك", "أمريكا", "statue of liberty", "new york"] },
  { id: "lm-globe", category: "countries_landmarks", labelAr: "الكرة الأرضية والقارات", labelEn: "Planet Earth & World Map", iconKind: "globe", colorHex: "#0ea5e9", threeDProp: "globe", keywords: ["عالم", "دول", "قارات", "الكرة الأرضية", "كوكب", "الأرض", "world", "earth", "globe"] },
];

const COMICS_AND_3D_PROPS: FacelessCatalogItem[] = [
  { id: "c3d-trophy", category: "comics_3d", labelAr: "كأس البطولة الذهبي", labelEn: "Golden Championship Trophy", iconKind: "trophy", colorHex: "#eab308", threeDProp: "trophy", keywords: ["كأس", "بطولة", "فوز", "بطل", "جائزة", "نهائي", "trophy", "win", "champion"] },
  { id: "c3d-crown", category: "comics_3d", labelAr: "التاج الملكي الذهبي", labelEn: "Royal Golden Crown", iconKind: "crown_royal", colorHex: "#f59e0b", threeDProp: "trophy", keywords: ["تاج", "ملك", "سلطة", "تفوق", "crown", "king"] },
  { id: "c3d-diamond", category: "comics_3d", labelAr: "جوهرة الماس 3D", labelEn: "3D Glowing Diamond", iconKind: "diamond_gem", colorHex: "#06b6d4", threeDProp: "diamond", keywords: ["الماس", "جوهرة", "كنز", "قيمة", "diamond", "gem"] },
  { id: "c3d-lens", category: "comics_3d", labelAr: "عدسة التحقيق والغموض", labelEn: "Detective Magnifying Lens", iconKind: "search", colorHex: "#f97316", threeDProp: "diamond", keywords: ["سر", "لغز", "تحقيق", "بحث", "اكتشاف", "مؤامرة", "mystery", "clue", "search", "detective"] },
  { id: "c3d-bolt", category: "comics_3d", labelAr: "صاعقة الأكشن والطاقة", labelEn: "Comic Lightning Bolt", iconKind: "bolt", colorHex: "#facc15", threeDProp: "diamond", keywords: ["طاقة", "صاعقة", "برق", "سرعة", "مفاجأة", "ثورة", "bolt", "lightning", "power"] },
  { id: "c3d-ai", category: "comics_3d", labelAr: "شريحة الذكاء الاصطناعي AI", labelEn: "AI Neural Microchip", iconKind: "cpu", colorHex: "#38bdf8", threeDProp: "diamond", keywords: ["ذكاء", "الذكاء الاصطناعي", "خوارزمية", "روبوت", "تقنية", "ai", "chip", "chatgpt", "claude"] },
  { id: "c3d-mic", category: "comics_3d", labelAr: "ميكروفون استوديو وبودكاست", labelEn: "Studio Condenser Mic", iconKind: "microphone", colorHex: "#ef4444", threeDProp: "mic_studio", keywords: ["ميكروفون", "صوت", "بودكاست", "بث", "إذاعة", "mic", "podcast", "audio"] },
  { id: "c3d-rocket", category: "comics_3d", labelAr: "صاروخ الانطلاق الفضائي", labelEn: "Space Launch Rocket", iconKind: "rocket", colorHex: "#f97316", threeDProp: "rocket_mini", keywords: ["صاروخ", "فضاء", "انطلاق", "قمر", "أبولو", "رحلة", "rocket", "space", "moon"] },
  { id: "c3d-shield", category: "comics_3d", labelAr: "درع الحماية والأمان", labelEn: "Security Shield", iconKind: "shield_check", colorHex: "#10b981", threeDProp: "diamond", keywords: ["حماية", "أمان", "درع", "دفاع", "سرية", "shield", "security", "protect"] },
  { id: "c3d-alarm", category: "comics_3d", labelAr: "ناقوس الخطر والتحذير", labelEn: "Horror Warning Bell", iconKind: "alarm_bell", colorHex: "#e11d48", threeDProp: "diamond", keywords: ["رعب", "خطر", "تحذير", "طوارئ", "جريمة", "رعب", "horror", "alarm", "warning"] },
  { id: "c3d-camera", category: "comics_3d", labelAr: "كاميرا تصوير سينمائية", labelEn: "Cinema Film Camera", iconKind: "camera", colorHex: "#64748b", threeDProp: "mic_studio", keywords: ["كاميرا", "فيلم", "تصوير", "سينما", "مونتاج", "camera", "video", "film"] },
  { id: "c3d-key", category: "comics_3d", labelAr: "مفتاح اللغز والخزنة", labelEn: "Golden Mystery Key", iconKind: "key", colorHex: "#d97706", threeDProp: "diamond", keywords: ["مفتاح", "سر", "قفل", "خزنة", "باب", "key", "secret"] },
];

const MERGED_MEGA_PACK_ITEMS: FacelessCatalogItem[] = MEGA_PACK_ALL_ITEMS.map((item) => ({
  id: item.id,
  category: item.category,
  labelAr: item.labelAr,
  labelEn: item.labelEn,
  subtitleAr: item.subtitleAr,
  subtitleEn: item.subtitleEn,
  iconKind: item.iconKind,
  symbol: item.symbol,
  colorHex: item.colorHex,
  accentHex: item.accentHex,
  threeDProp: inferThreeDPropFromOpus(item.iconKind, undefined, item.category),
  keywords: item.keywords,
}));

export const MEGA_FACELESS_ASSET_CATALOG: FacelessCatalogItem[] = [
  ...MERGED_MEGA_PACK_ITEMS,
  ...INTL_FLAGS_AND_ORGS,
  ...EXTRA_PEOPLE_ITEMS,
  ...CURRENCIES_AND_INDICATORS,
  ...LANDMARKS_AND_COUNTRIES,
  ...MERGED_OPUS_ITEMS,
  ...COMICS_AND_3D_PROPS,
];

export function catalogItemToSceneAsset(
  item: FacelessCatalogItem,
  placement: FacelessSceneAsset["placement"] = "auto"
): FacelessSceneAsset {
  return {
    id: `ast-${item.id}-${Math.floor(Math.random() * 99999)}`,
    libraryId: item.id,
    category: item.category,
    labelAr: item.labelAr,
    labelEn: item.labelEn,
    subtitleAr: item.subtitleAr,
    subtitleEn: item.subtitleEn,
    iconKind: item.iconKind,
    flagCode: item.flagCode,
    symbol: item.symbol,
    portraitUrl: item.portraitUrl,
    colorHex: item.colorHex,
    accentHex: item.accentHex,
    threeDProp: item.threeDProp,
    metricValue: item.metricValue,
    placement,
  };
}

function matchKeywordWithArabicPrefix(haystack: string, kw: string): number {
  const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    `(?:^|[\\s،,.;:!?()\\[\\]"'«»\\-/])(?:ال|و|ب|ف|ك|ل)?${escaped}(?:$|\\s|[،,.;:!?()\\[\\]"'«»\\-/])`,
    "i"
  );
  const m = re.exec(haystack);
  return m ? m.index : -1;
}

/**
 * Deterministic smart matching client-side fallback when offline or editing a scene locally.
 */
export function matchStoryAssetsLocally(
  text: string,
  maxItems = 3
): FacelessSceneAsset[] {
  const clean = text.trim();
  if (!clean) return [];
  const lower = clean.toLowerCase();
  const hits: Array<{ item: FacelessCatalogItem; pos: number }> = [];
  const seen = new Set<string>();

  for (const item of MEGA_FACELESS_ASSET_CATALOG) {
    let bestPos = 999999;
    for (const kw of item.keywords) {
      if (!kw || kw.length < 2) continue;
      const idx = matchKeywordWithArabicPrefix(lower, kw);
      if (idx !== -1 && idx < bestPos) bestPos = idx;
    }
    if (bestPos < 999999 && !seen.has(item.id)) {
      seen.add(item.id);
      hits.push({ item, pos: bestPos });
    }
  }

  hits.sort((a, b) => a.pos - b.pos);
  return hits.slice(0, maxItems).map((h) => catalogItemToSceneAsset(h.item));
}

// =========================================================================
// IMAGE PRELOADER CACHE (Same-Origin Proxied Portraits - Zero Canvas Taint)
// =========================================================================
const portraitCache = new Map<string, HTMLImageElement | "loading" | "error">();

export function getOrFetchPortraitImage(url?: string): HTMLImageElement | null {
  if (!url) return null;
  const cached = portraitCache.get(url);
  if (cached && cached !== "loading" && cached !== "error") {
    return cached;
  }
  if (cached === "loading" || cached === "error") return null;

  portraitCache.set(url, "loading");
  if (typeof Image !== "undefined") {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      portraitCache.set(url, img);
    };
    img.onerror = () => {
      portraitCache.set(url, "error");
    };
    img.src = url;
  }
  return null;
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// =========================================================================
// VECTOR COUNTRY & INTL ORG FLAGS RENDERER (Crisp Zero-Taint Canvas 2D)
// =========================================================================
export function drawFlagGraphic(
  ctx: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const c = code.toUpperCase();
  ctx.save();
  rrect(ctx, x, y, w, h, Math.min(w, h) * 0.1);
  ctx.clip();

  const hBand = (colors: string[]) => {
    const bh = h / colors.length;
    colors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y + i * bh, w, bh + 0.8);
    });
  };
  const vBand = (colors: string[]) => {
    const bw = w / colors.length;
    colors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(x + i * bw, y, bw + 0.8, h);
    });
  };
  const star5 = (sx: number, sy: number, r: number, col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r : r * 0.42;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = sx + Math.cos(a) * rr;
      const py = sy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };
  const crescent = (cx: number, cy: number, r: number, col: string, bg: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx + r * 0.3, cy, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  };

  if (c === "SA") {
    ctx.fillStyle = "#006c35";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + w * 0.22, y + h * 0.66, w * 0.56, Math.max(2, h * 0.08));
    ctx.font = `bold ${Math.round(h * 0.22)}px "Cairo", serif`;
    ctx.textAlign = "center";
    ctx.fillText("لا إله إلا الله", x + w * 0.5, y + h * 0.44);
  } else if (c === "EG" || c === "YE" || c === "IQ" || c === "SY") {
    hBand(["#ce1126", "#ffffff", "#111827"]);
    if (c === "EG") {
      ctx.fillStyle = "#c09300";
      ctx.fillRect(x + w * 0.45, y + h * 0.39, w * 0.1, h * 0.22);
    } else if (c === "SY") {
      star5(x + w * 0.36, y + h * 0.5, h * 0.09, "#007a3d");
      star5(x + w * 0.64, y + h * 0.5, h * 0.09, "#007a3d");
    }
  } else if (c === "AE" || c === "KW" || c === "JO" || c === "PS" || c === "SD") {
    const colors =
      c === "SD"
        ? ["#d21034", "#ffffff", "#111827"]
        : c === "PS" || c === "JO"
        ? ["#111827", "#ffffff", "#007a3d"]
        : ["#00732f", "#ffffff", "#111827"];
    hBand(colors);
    if (c === "AE") {
      ctx.fillStyle = "#ff0000";
      ctx.fillRect(x, y, w * 0.26, h);
    } else {
      ctx.fillStyle = c === "SD" ? "#007229" : "#ce1126";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.36, y + h * 0.5);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      if (c === "JO") star5(x + w * 0.12, y + h * 0.5, h * 0.09, "#ffffff");
    }
  } else if (c === "MA") {
    ctx.fillStyle = "#c1272d";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#006233";
    ctx.lineWidth = Math.max(2, h * 0.05);
    const r = h * 0.24;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const idx = (i * 2) % 5;
      const a = -Math.PI / 2 + (idx * Math.PI * 2) / 5;
      const px = x + w * 0.5 + Math.cos(a) * r;
      const py = y + h * 0.5 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (c === "DZ") {
    vBand(["#006233", "#ffffff"]);
    crescent(x + w * 0.5, y + h * 0.5, h * 0.23, "#d21034", "rgba(0,0,0,0)");
    ctx.fillStyle = "#d21034";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.23, 0.5, Math.PI * 2 - 0.5);
    ctx.fill();
    star5(x + w * 0.54, y + h * 0.5, h * 0.1, "#d21034");
  } else if (c === "TN") {
    ctx.fillStyle = "#e70013";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.26, 0, Math.PI * 2);
    ctx.fill();
    crescent(x + w * 0.5, y + h * 0.5, h * 0.17, "#e70013", "#ffffff");
    star5(x + w * 0.54, y + h * 0.5, h * 0.08, "#e70013");
  } else if (c === "QA" || c === "BH") {
    ctx.fillStyle = c === "QA" ? "#8d1b3d" : "#ce1126";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.34, y);
    for (let i = 0; i < 8; i++) {
      ctx.lineTo(x + w * (i % 2 === 0 ? 0.26 : 0.34), y + ((i + 0.5) / 8) * h);
    }
    ctx.lineTo(x + w * 0.34, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (c === "LB") {
    hBand(["#ed1c24", "#ffffff", "#ffffff", "#ed1c24"]);
    ctx.fillStyle = "#00a651";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h * 0.3);
    ctx.lineTo(x + w * 0.38, y + h * 0.66);
    ctx.lineTo(x + w * 0.62, y + h * 0.66);
    ctx.closePath();
    ctx.fill();
  } else if (c === "LY") {
    hBand(["#e70013", "#111827", "#111827", "#239e46"]);
    crescent(x + w * 0.49, y + h * 0.5, h * 0.16, "#ffffff", "#111827");
    star5(x + w * 0.55, y + h * 0.5, h * 0.07, "#ffffff");
  } else if (c === "OM") {
    hBand(["#ffffff", "#db161b", "#008000"]);
    ctx.fillStyle = "#db161b";
    ctx.fillRect(x, y, w * 0.28, h);
  } else if (c === "US") {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#b22234" : "#ffffff";
      ctx.fillRect(x, y + (i / 7) * h, w, h / 7 + 0.6);
    }
    ctx.fillStyle = "#3c3b6e";
    ctx.fillRect(x, y, w * 0.44, h * 0.57);
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 4; col++) {
        star5(x + w * (0.07 + col * 0.095), y + h * (0.12 + r * 0.16), h * 0.04, "#ffffff");
      }
    }
  } else if (c === "GB") {
    ctx.fillStyle = "#012169";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = h * 0.16;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + w * 0.4, y, w * 0.2, h);
    ctx.fillRect(x, y + h * 0.36, w, h * 0.28);
    ctx.fillStyle = "#c8102e";
    ctx.fillRect(x + w * 0.44, y, w * 0.12, h);
    ctx.fillRect(x, y + h * 0.42, w, h * 0.16);
  } else if (c === "FR") {
    vBand(["#0055a4", "#ffffff", "#ef4135"]);
  } else if (c === "IT") {
    vBand(["#009246", "#ffffff", "#ce2b37"]);
  } else if (c === "CA") {
    vBand(["#ff0000", "#ffffff", "#ff0000"]);
    star5(x + w * 0.5, y + h * 0.5, h * 0.22, "#ff0000");
  } else if (c === "DE") {
    hBand(["#111827", "#dd0000", "#ffce00"]);
  } else if (c === "ES") {
    hBand(["#aa151b", "#f1bf00", "#f1bf00", "#aa151b"]);
  } else if (c === "RU" || c === "NL") {
    hBand(c === "RU" ? ["#ffffff", "#0039a6", "#d52b1e"] : ["#ae1c28", "#ffffff", "#21468b"]);
  } else if (c === "AR") {
    hBand(["#74acdf", "#ffffff", "#74acdf"]);
    ctx.fillStyle = "#f6b40e";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.13, 0, Math.PI * 2);
    ctx.fill();
  } else if (c === "JP") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#bc002d";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (c === "CN") {
    ctx.fillStyle = "#de2910";
    ctx.fillRect(x, y, w, h);
    star5(x + w * 0.2, y + h * 0.28, h * 0.14, "#ffde00");
    star5(x + w * 0.36, y + h * 0.18, h * 0.05, "#ffde00");
    star5(x + w * 0.4, y + h * 0.32, h * 0.05, "#ffde00");
  } else if (c === "TR") {
    ctx.fillStyle = "#e30a17";
    ctx.fillRect(x, y, w, h);
    crescent(x + w * 0.42, y + h * 0.5, h * 0.24, "#ffffff", "#e30a17");
    star5(x + w * 0.62, y + h * 0.5, h * 0.1, "#ffffff");
  } else if (c === "BR") {
    ctx.fillStyle = "#009c3b";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffdf00";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h * 0.12);
    ctx.lineTo(x + w * 0.88, y + h * 0.5);
    ctx.lineTo(x + w * 0.5, y + h * 0.88);
    ctx.lineTo(x + w * 0.12, y + h * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#002776";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (c === "CH") {
    ctx.fillStyle = "#d52b1e";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + w * 0.42, y + h * 0.22, w * 0.16, h * 0.56);
    ctx.fillRect(x + w * 0.28, y + h * 0.4, w * 0.44, h * 0.2);
  } else if (c === "SE") {
    ctx.fillStyle = "#006aa7";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#fecc00";
    ctx.fillRect(x + w * 0.28, y, w * 0.14, h);
    ctx.fillRect(x, y + h * 0.41, w, h * 0.18);
  } else if (c === "IN") {
    hBand(["#ff9933", "#ffffff", "#138808"]);
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = Math.max(1.5, h * 0.04);
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.13, 0, Math.PI * 2);
    ctx.stroke();
  } else if (c === "KR") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#cd2e3a";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.24, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#0047a0";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.24, 0, Math.PI);
    ctx.fill();
  } else if (c === "AU") {
    ctx.fillStyle = "#00008b";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#c8102e";
    ctx.fillRect(x + w * 0.16, y, w * 0.08, h * 0.5);
    ctx.fillRect(x, y + h * 0.2, w * 0.42, h * 0.1);
    star5(x + w * 0.72, y + h * 0.35, h * 0.09, "#ffffff");
    star5(x + w * 0.22, y + h * 0.75, h * 0.11, "#ffffff");
  } else if (c === "EU") {
    ctx.fillStyle = "#003399";
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      star5(
        x + w * 0.5 + Math.cos(a) * h * 0.3,
        y + h * 0.5 + Math.sin(a) * h * 0.3,
        h * 0.05,
        "#ffcc00"
      );
    }
  } else if (c === "UN" || c === "WHO" || c === "NATO") {
    ctx.fillStyle = c === "NATO" ? "#004990" : "#4b92db";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.8, h * 0.045);
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h * 0.24);
    ctx.lineTo(x + w * 0.5, y + h * 0.76);
    ctx.moveTo(x + w * 0.5 - h * 0.26, y + h * 0.5);
    ctx.lineTo(x + w * 0.5 + h * 0.26, y + h * 0.5);
    ctx.stroke();
  } else if (c === "AL" || c === "GCC") {
    ctx.fillStyle = "#006c35";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = Math.max(2, h * 0.06);
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.26, 0, Math.PI * 2);
    ctx.stroke();
  } else if (c === "OLYMPIC") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);
    const cols = ["#0081c8", "#111827", "#ee334e", "#fcb131", "#00a651"];
    const r = h * 0.14;
    cols.forEach((col, i) => {
      const rx = x + w * (0.28 + i * 0.11);
      const ry = y + h * (i % 2 === 0 ? 0.42 : 0.6);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(2, h * 0.045);
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else {
    hBand(["#1d4ed8", "#ffffff", "#dc2626"]);
  }

  ctx.strokeStyle = "rgba(15, 23, 42, 0.28)";
  ctx.lineWidth = 1.5;
  rrect(ctx, x, y, w, h, Math.min(w, h) * 0.1);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// VECTOR ICON / SUBJECT / INDICATOR DRAWER (ALL CATEGORIES)
// =========================================================================
export function drawAssetSymbolGraphic(
  ctx: CanvasRenderingContext2D,
  asset: FacelessSceneAsset,
  cx: number,
  cy: number,
  size: number
) {
  // 1. Country / International Flag
  if (asset.flagCode) {
    const fw = size * 0.88;
    const fh = size * 0.6;
    drawFlagGraphic(ctx, asset.flagCode, cx - fw / 2, cy - fh / 2, fw, fh);
    return;
  }

  // 2. Real Archival Portrait if loaded cleanly via same-origin proxy
  if (asset.portraitUrl) {
    const img = getOrFetchPortraitImage(asset.portraitUrl);
    if (img) {
      ctx.save();
      const rad = size * 0.44;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();
      const scale = Math.max((rad * 2) / img.width, (rad * 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, cx - dw / 2, cy - dh * 0.38, dw, dh);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, size * 0.045);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
  }

  ctx.save();
  ctx.translate(cx, cy);
  const k = asset.iconKind;
  const col = asset.colorHex || "#f97316";
  const acc = asset.accentHex || "#ffffff";
  const r = size * 0.38;

  // Mega Pack characters, objects, badges & vintage stamps (Motion Collage / Doodle Animation)
  if (k.startsWith("mega_")) {
    drawMegaPackGraphic(ctx, asset, size);
    ctx.restore();
    return;
  }

  // Currencies
  if (k === "currency_coin") {
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#fef08a");
    g.addColorStop(0.55, col);
    g.addColorStop(1, "#0f172a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fef9c3";
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(size * 0.34)}px "Cairo", "IBM Plex Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(asset.symbol || "$", 0, 2);
  } else if (k === "gold_bar") {
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.38);
    ctx.lineTo(-r * 0.55, -r * 0.35);
    ctx.lineTo(r * 0.55, -r * 0.35);
    ctx.lineTo(r * 0.85, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = "#78350f";
    ctx.font = `900 ${Math.round(size * 0.22)}px "IBM Plex Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("999.9", 0, r * 0.05);
  } else if (k === "chart_up_kpi" || k === "chart_down_kpi") {
    const isUp = k === "chart_up_kpi";
    ctx.fillStyle = isUp ? "rgba(22,163,74,0.16)" : "rgba(220,38,38,0.16)";
    rrect(ctx, -r, -r * 0.8, r * 2, r * 1.6, 8);
    ctx.fill();
    ctx.strokeStyle = isUp ? "#16a34a" : "#dc2626";
    ctx.lineWidth = Math.max(3, size * 0.065);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (isUp) {
      ctx.moveTo(-r * 0.72, r * 0.42);
      ctx.lineTo(-r * 0.2, -r * 0.05);
      ctx.lineTo(r * 0.14, r * 0.16);
      ctx.lineTo(r * 0.68, -r * 0.45);
    } else {
      ctx.moveTo(-r * 0.72, -r * 0.42);
      ctx.lineTo(-r * 0.2, r * 0.05);
      ctx.lineTo(r * 0.14, -r * 0.16);
      ctx.lineTo(r * 0.68, r * 0.45);
    }
    ctx.stroke();
  } else if (k === "gauge_kpi" || k === "pie_kpi") {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(4, size * 0.09);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, Math.PI * 0.8, Math.PI * 2.2);
    ctx.stroke();
    ctx.strokeStyle = acc;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, Math.PI * 0.8, Math.PI * 1.85);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = `900 ${Math.round(size * 0.25)}px "IBM Plex Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(asset.metricValue || "94%", 0, 4);
  } else if (k === "apple_fruit") {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(-r * 0.18, r * 0.08, r * 0.6, 0, Math.PI * 2);
    ctx.arc(r * 0.18, r * 0.08, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#16a34a";
    ctx.beginPath();
    ctx.ellipse(r * 0.22, -r * 0.65, r * 0.3, r * 0.13, -0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (k === "heart_pulse") {
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.15, r * 0.4, 0, Math.PI * 2);
    ctx.arc(r * 0.32, -r * 0.15, r * 0.4, 0, Math.PI * 2);
    ctx.moveTo(-r * 0.69, -r * 0.02);
    ctx.lineTo(0, r * 0.78);
    ctx.lineTo(r * 0.69, -r * 0.02);
    ctx.fill();
  } else if (k === "globe") {
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, -r * 0.1, r * 0.28, r * 0.42, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.32, r * 0.15, r * 0.24, r * 0.32, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();
  } else if (k === "trophy" || k === "crown_royal") {
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.5);
    ctx.lineTo(r * 0.7, -r * 0.5);
    ctx.lineTo(r * 0.45, r * 0.25);
    ctx.lineTo(-r * 0.45, r * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-r * 0.14, r * 0.22, r * 0.28, r * 0.38);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(-r * 0.48, r * 0.55, r * 0.96, r * 0.18);
  } else if (k === "landmark_pyramid") {
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.55);
    ctx.lineTo(0, -r * 0.65);
    ctx.lineTo(r * 0.85, r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#b45309";
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.65);
    ctx.lineTo(r * 0.85, r * 0.55);
    ctx.lineTo(r * 0.1, r * 0.55);
    ctx.closePath();
    ctx.fill();
  } else if (k === "rocket") {
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.35, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, -r * 0.15, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (k === "car_sedan") {
    ctx.fillStyle = col;
    rrect(ctx, -r * 0.85, -r * 0.15, r * 1.7, r * 0.5, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.15);
    ctx.lineTo(-r * 0.25, -r * 0.52);
    ctx.lineTo(r * 0.35, -r * 0.52);
    ctx.lineTo(r * 0.62, -r * 0.15);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(-r * 0.48, r * 0.38, r * 0.2, 0, Math.PI * 2);
    ctx.arc(r * 0.48, r * 0.38, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (k === "portrait_person" || k === "users") {
    // Clean stylized bust silhouette + accent ring
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, r * 0.68, r * 0.52, Math.PI, 0);
    ctx.fill();
  } else {
    // Crisp Starburst / Badge fallback with geometric ring
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = acc;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(size * 0.28)}px "Cairo", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const glyph = (asset.symbol || asset.labelEn.slice(0, 2)).toUpperCase();
    ctx.fillText(glyph, 0, 2);
  }
  ctx.restore();
}

// =========================================================================
// STYLE-MATCHED COMPOSITE ASSET OVERLAY RENDERER (FOR 2D STYLES)
// =========================================================================
export function drawStyleMatchedAssets(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: FacelessScene,
  tNorm: number,
  isRtl: boolean
) {
  const assets = scene.injectedAssets;
  if (!assets || assets.length === 0) return;

  const style: FacelessStyleId = scene.styleId;
  const visible = assets.slice(0, 6);

  // Skip generic corner tiles when metric_cards already renders them inside the 3 floating squircles!
  if (style === "kinetic_typography" && scene.kineticProps.layout === "metric_cards") {
    return;
  }

  const slotCoords: Array<[number, number, number]> = [
    [0.036, 0.14, -0.05], // top-left
    [0.964, 0.14, 0.05],  // top-right
    [0.036, 0.48, 0.03],  // mid-left
    [0.964, 0.48, -0.04], // mid-right
    [0.24, 0.12, -0.03],  // upper inner-left
    [0.76, 0.12, 0.03],   // upper inner-right
  ];

  visible.forEach((asset, idx) => {
    const enter = Math.min(1, Math.max(0, (tNorm - idx * 0.06) * 3.8));
    if (enter <= 0.05) return;

    const bob = Math.sin(tNorm * Math.PI * 4 + idx * 1.4) * 3.5;
    const isSmall = visible.length > 3;
    const tileW = Math.round(Math.min(w, h) * (isSmall ? 0.175 : 0.21));
    const tileH = Math.round(tileW * 1.08);
    const slot = slotCoords[idx % slotCoords.length];
    const isLeftSlot = slot[0] < 0.5;
    const x = slot[0] <= 0.5 ? slot[0] * w : slot[0] * w - tileW;
    const y = h * slot[1] + bob;

    ctx.save();
    ctx.translate(x + tileW / 2, y + tileH / 2);
    const baseTilt = slot[2];
    ctx.rotate(baseTilt);
    ctx.scale(enter, enter);

    if (style === "motion_collage") {
      // Polaroid Sticker Cutout + Scotch Tape
      ctx.shadowColor = "rgba(0,0,0,0.46)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#faf8f3";
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, 6);
      ctx.fill();
      ctx.shadowColor = "transparent";

      ctx.fillStyle = "#f1ece1";
      ctx.fillRect(-tileW * 0.42, -tileH * 0.42, tileW * 0.84, tileH * 0.64);
      drawAssetSymbolGraphic(ctx, asset, 0, -tileH * 0.1, tileW * 0.72);

      // Adhesive Tape Strip on Top
      ctx.fillStyle = "rgba(250, 204, 21, 0.55)";
      ctx.fillRect(-tileW * 0.22, -tileH / 2 - 7, tileW * 0.44, 14);

      ctx.fillStyle = "#1c1917";
      ctx.font = `800 ${Math.max(10, Math.round(tileW * 0.12))}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lbl = (isRtl ? asset.labelAr : asset.labelEn).slice(0, 18);
      ctx.fillText(lbl, 0, tileH * 0.34);
    } else if (style === "doodle_animation") {
      // Hand-drawn Notebook Sticky Note Sketch
      ctx.shadowColor = "rgba(15,23,42,0.18)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = idx % 2 === 0 ? "#fef9c3" : "#e0f2fe";
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, 8);
      ctx.fill();
      ctx.shadowColor = "transparent";

      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.6;
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, 8);
      ctx.stroke();

      drawAssetSymbolGraphic(ctx, asset, 0, -tileH * 0.1, tileW * 0.66);

      ctx.fillStyle = "#111827";
      ctx.font = `800 ${Math.max(10, Math.round(tileW * 0.12))}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((isRtl ? asset.labelAr : asset.labelEn).slice(0, 18), 0, tileH * 0.34);
    } else if (style === "motion_comics") {
      // Bold Slanted Comic Cut-In Panel Badge
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#fef3c7";
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, 4);
      ctx.fill();
      ctx.shadowColor = "transparent";

      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 4;
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, 4);
      ctx.stroke();

      drawAssetSymbolGraphic(ctx, asset, 0, -tileH * 0.1, tileW * 0.68);

      ctx.fillStyle = "#000000";
      ctx.fillRect(-tileW / 2 + 2, tileH * 0.2, tileW - 4, tileH * 0.28);
      ctx.fillStyle = "#fde047";
      ctx.font = `900 ${Math.max(10, Math.round(tileW * 0.12))}px "Cairo", Impact, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((isRtl ? asset.labelAr : asset.labelEn).slice(0, 18), 0, tileH * 0.34);
    } else {
      // Kinetic / Clean 3D Squircle Card Badge
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, tileW * 0.22);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = asset.colorHex || "#e2e8f0";
      ctx.lineWidth = 2.5;
      rrect(ctx, -tileW / 2, -tileH / 2, tileW, tileH, tileW * 0.22);
      ctx.stroke();

      drawAssetSymbolGraphic(ctx, asset, 0, -tileH * 0.1, tileW * 0.66);

      ctx.fillStyle = "#0f172a";
      ctx.font = `800 ${Math.max(10, Math.round(tileW * 0.12))}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((isRtl ? asset.labelAr : asset.labelEn).slice(0, 18), 0, tileH * 0.34);
    }

    ctx.restore();
  });
}

// =========================================================================
// 3D BILLBOARD TEXTURE GENERATOR FOR THREE.JS ENGINE
// =========================================================================
export function createCanvasTextureFromAsset(
  asset: FacelessSceneAsset,
  isRtl: boolean
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 360;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f8fafc";
    rrect(ctx, 8, 8, 304, 344, 28);
    ctx.fill();
    ctx.strokeStyle = asset.colorHex || "#f97316";
    ctx.lineWidth = 8;
    rrect(ctx, 8, 8, 304, 344, 28);
    ctx.stroke();

    drawAssetSymbolGraphic(ctx, asset, 160, 138, 195);

    ctx.fillStyle = "#0f172a";
    ctx.font = '900 28px "Cairo", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lbl = (isRtl ? asset.labelAr : asset.labelEn).slice(0, 20);
    ctx.fillText(lbl, 160, 282);

    if (asset.metricValue || asset.subtitleAr || asset.subtitleEn) {
      ctx.fillStyle = asset.colorHex || "#f97316";
      ctx.font = '800 20px "IBM Plex Mono", "Cairo", sans-serif';
      const sub = asset.metricValue || (isRtl ? asset.subtitleAr : asset.subtitleEn) || "";
      ctx.fillText(sub.slice(0, 22), 160, 320);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
