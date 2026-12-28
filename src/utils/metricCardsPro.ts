import type { FacelessScene, FacelessSceneAsset } from "./facelessStylesTypes";
import { drawOpusVectorIcon, type OpusIconKind } from "./opusExplainerIcons";

export type MetricChartKind =
  | "cards_3d"
  | "smooth_area"
  | "radial_rings"
  | "gauge_meters"
  | "bar_race"
  | "horizontal_bars"
  | "sparkline_cards"
  | "funnel_flow"
  | "split_vs"
  | "market_candles";

export type MetricMotionKind =
  | "bounce_pop"
  | "count_up_race"
  | "slide_cascade"
  | "wave_float"
  | "slam_zoom"
  | "flip_reveal"
  | "draw_curve"
  | "pulse_glow";

export type MetricPaletteKind =
  | "opus_parchment"
  | "chatgpt_astra"
  | "gemini_carbon"
  | "editorial_light"
  | "obsidian_neon"
  | "emerald_wealth"
  | "cobalt_tech"
  | "sunset_brand"
  | "royal_purple"
  | "mint_clean";

const FONT_SANS = `"IBM Plex Sans Arabic", "Outfit", "Cairo", system-ui, sans-serif`;
const FONT_DISPLAY = `"Outfit", "IBM Plex Sans Arabic", "Cairo", sans-serif`;
const FONT_MONO = `"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace`;

export const METRIC_CHART_CATALOG: Array<{
  id: MetricChartKind;
  ar: string;
  en: string;
  emoji: string;
}> = [
  { id: "cards_3d", ar: "بطاقات 3D فاخرة (Opus)", en: "Opus 3D Pedestals", emoji: "◆" },
  { id: "smooth_area", ar: "منحنى نمو زجاجي (Area)", en: "Glass Area Spline", emoji: "∿" },
  { id: "radial_rings", ar: "حلقات دقة كرونوغراف", en: "Chronograph Rings", emoji: "◎" },
  { id: "gauge_meters", ar: "عدّادات قياس هندسية", en: "Precision Gauges", emoji: "◔" },
  { id: "bar_race", ar: "أعمدة معمارية متدرجة", en: "Architectural Bars", emoji: "▊" },
  { id: "horizontal_bars", ar: "ترتيب تنافسي أنيق", en: "Editorial Ranking", emoji: "≡" },
  { id: "sparkline_cards", ar: "بطاقات زجاجية + Sparkline", en: "Glass KPI + Spark", emoji: "⟍" },
  { id: "funnel_flow", ar: "قمع تحويل طبقي", en: "Layered Funnel", emoji: "▽" },
  { id: "split_vs", ar: "مواجهة تحريرية (VS)", en: "Editorial VS Duel", emoji: "◫" },
  { id: "market_candles", ar: "شموع مالية + متوسط متحرك", en: "Candles + MA Line", emoji: "╿" },
];

export const METRIC_MOTION_CATALOG: Array<{
  id: MetricMotionKind;
  ar: string;
  en: string;
}> = [
  { id: "bounce_pop", ar: "زنبرك أوبوس الناعم (Spring)", en: "Opus Smooth Spring" },
  { id: "count_up_race", ar: "عدّاد رقمي تصاعدي سلس", en: "Fluid Count-Up" },
  { id: "slide_cascade", ar: "دخول تحريري متتابع", en: "Editorial Cascade" },
  { id: "wave_float", ar: "طفو هادئ سينمائي", en: "Ambient Float" },
  { id: "slam_zoom", ar: "تكبير دقيق وإيقاعي", en: "Precision Scale-In" },
  { id: "flip_reveal", ar: "كشف ثلاثي الأبعاد ناعم", en: "3D Soft Reveal" },
  { id: "draw_curve", ar: "رسم المنحنى الحي بالليزر", en: "Live Spline Draw" },
  { id: "pulse_glow", ar: "هالة ضوء للفائز", en: "Winner Halo Glow" },
];

export interface MetricPaletteDef {
  id: MetricPaletteKind;
  ar: string;
  en: string;
  isDark: boolean;
  bg1: string;
  bg2: string;
  glow: string;
  grid: string;
  text: string;
  sub: string;
  surface: string;
  surfaceBorder: string;
  c1: string;
  c2: string;
  c3: string;
  c1Rim: string;
  c2Rim: string;
  c3Rim: string;
  accent: string;
}

export const METRIC_PALETTE_CATALOG: MetricPaletteDef[] = [
  {
    id: "opus_parchment",
    ar: "أوبوس 5.6 (عاجي دافئ + تيراكوتا)",
    en: "Opus 5.6 Warm Parchment",
    isDark: false,
    bg1: "#F8F5EF",
    bg2: "#ECE7DD",
    glow: "rgba(217, 107, 67, 0.12)",
    grid: "rgba(24, 24, 27, 0.048)",
    text: "#18181B",
    sub: "#71717A",
    surface: "rgba(255, 255, 255, 0.86)",
    surfaceBorder: "rgba(24, 24, 27, 0.08)",
    c1: "#64748B",
    c2: "#18181B",
    c3: "#D96B43",
    c1Rim: "#475569",
    c2Rim: "#09090B",
    c3Rim: "#B4532D",
    accent: "#D96B43",
  },
  {
    id: "chatgpt_astra",
    ar: "شات جي بي تي 6.3 أسترا (لؤلؤي فضي + زمردي)",
    en: "ChatGPT 6.3 Astra (Pearl & Emerald)",
    isDark: false,
    bg1: "#F6F9FC",
    bg2: "#E4ECF5",
    glow: "rgba(16, 163, 127, 0.14)",
    grid: "rgba(15, 23, 42, 0.045)",
    text: "#0B1220",
    sub: "#52627A",
    surface: "rgba(255, 255, 255, 0.9)",
    surfaceBorder: "rgba(16, 163, 127, 0.18)",
    c1: "#64748B",
    c2: "#0F172A",
    c3: "#10A37F",
    c1Rim: "#475569",
    c2Rim: "#020617",
    c3Rim: "#0B7A5E",
    accent: "#10A37F",
  },
  {
    id: "gemini_carbon",
    ar: "جيميناي كاربون (ألياف كربون + سافاير وبنفسجي)",
    en: "Gemini Carbon (Carbon Fiber & Prism)",
    isDark: true,
    bg1: "#131720",
    bg2: "#07090D",
    glow: "rgba(66, 133, 244, 0.18)",
    grid: "rgba(148, 163, 184, 0.045)",
    text: "#F8FAFC",
    sub: "#94A3B8",
    surface: "rgba(20, 24, 34, 0.84)",
    surfaceBorder: "rgba(139, 92, 246, 0.24)",
    c1: "#334155",
    c2: "#4285F4",
    c3: "#8B5CF6",
    c1Rim: "#1E293B",
    c2Rim: "#2563EB",
    c3Rim: "#6D28D9",
    accent: "#60A5FA",
  },
  {
    id: "editorial_light",
    ar: "شبكة بيضاء نظيفة (Minimal Grid)",
    en: "Pure Editorial Grid",
    isDark: false,
    bg1: "#FAFAFC",
    bg2: "#EEF0F4",
    glow: "rgba(15, 23, 42, 0.06)",
    grid: "rgba(15, 23, 42, 0.05)",
    text: "#0F172A",
    sub: "#64748B",
    surface: "rgba(255, 255, 255, 0.9)",
    surfaceBorder: "rgba(15, 23, 42, 0.075)",
    c1: "#7B8797",
    c2: "#1E293B",
    c3: "#E06A3B",
    c1Rim: "#5A6676",
    c2Rim: "#0F172A",
    c3Rim: "#B84D24",
    accent: "#E06A3B",
  },
  {
    id: "obsidian_neon",
    ar: "أوبوس داكن (Obsidian Graphite)",
    en: "Opus Dark Graphite",
    isDark: true,
    bg1: "#111318",
    bg2: "#07080B",
    glow: "rgba(217, 107, 67, 0.16)",
    grid: "rgba(255, 255, 255, 0.045)",
    text: "#F4F4F5",
    sub: "#A1A1AA",
    surface: "rgba(24, 24, 27, 0.78)",
    surfaceBorder: "rgba(255, 255, 255, 0.1)",
    c1: "#3F3F46",
    c2: "#27272A",
    c3: "#D96B43",
    c1Rim: "#27272A",
    c2Rim: "#09090B",
    c3Rim: "#9E4523",
    accent: "#F59E0B",
  },
  {
    id: "emerald_wealth",
    ar: "فاخر زمردي للمال والثروة",
    en: "Private Banking Emerald",
    isDark: true,
    bg1: "#0B1F19",
    bg2: "#050F0C",
    glow: "rgba(16, 185, 129, 0.16)",
    grid: "rgba(110, 231, 183, 0.06)",
    text: "#ECFDF5",
    sub: "#86EFAC",
    surface: "rgba(6, 44, 34, 0.72)",
    surfaceBorder: "rgba(52, 211, 153, 0.18)",
    c1: "#0F766E",
    c2: "#047857",
    c3: "#D4AF37",
    c1Rim: "#115E59",
    c2Rim: "#065F46",
    c3Rim: "#A17F1A",
    accent: "#34D399",
  },
  {
    id: "cobalt_tech",
    ar: "كوبالت معماري للتقنية",
    en: "Architectural Cobalt",
    isDark: true,
    bg1: "#0B1426",
    bg2: "#050A14",
    glow: "rgba(56, 189, 248, 0.16)",
    grid: "rgba(147, 197, 253, 0.06)",
    text: "#F0F9FF",
    sub: "#93C5FD",
    surface: "rgba(15, 23, 42, 0.76)",
    surfaceBorder: "rgba(96, 165, 250, 0.18)",
    c1: "#334155",
    c2: "#1D4ED8",
    c3: "#0EA5E9",
    c1Rim: "#1E293B",
    c2Rim: "#1E40AF",
    c3Rim: "#0369A1",
    accent: "#38BDF8",
  },
  {
    id: "sunset_brand",
    ar: "رملي دافئ وعنبر",
    en: "Warm Sand & Amber",
    isDark: false,
    bg1: "#FBF7F0",
    bg2: "#F1E6D6",
    glow: "rgba(217, 119, 6, 0.12)",
    grid: "rgba(120, 53, 15, 0.055)",
    text: "#291D14",
    sub: "#786252",
    surface: "rgba(255, 252, 247, 0.88)",
    surfaceBorder: "rgba(120, 53, 15, 0.1)",
    c1: "#9C8470",
    c2: "#292524",
    c3: "#C2592A",
    c1Rim: "#786252",
    c2Rim: "#0C0A09",
    c3Rim: "#9A421C",
    accent: "#D97706",
  },
  {
    id: "royal_purple",
    ar: "برقوقي عميق وفضي",
    en: "Deep Plum & Silver",
    isDark: true,
    bg1: "#191026",
    bg2: "#0B0612",
    glow: "rgba(192, 132, 252, 0.16)",
    grid: "rgba(216, 180, 254, 0.055)",
    text: "#FAF5FF",
    sub: "#C4B5FD",
    surface: "rgba(30, 18, 48, 0.78)",
    surfaceBorder: "rgba(196, 181, 253, 0.16)",
    c1: "#4C1D95",
    c2: "#27213B",
    c3: "#E11D48",
    c1Rim: "#2E1065",
    c2Rim: "#130F21",
    c3Rim: "#9F1239",
    accent: "#C084FC",
  },
  {
    id: "mint_clean",
    ar: "أبيض رخامي وزمردي هادئ",
    en: "Alabaster & Sage",
    isDark: false,
    bg1: "#F4F7F5",
    bg2: "#E4ECE8",
    glow: "rgba(13, 148, 136, 0.1)",
    grid: "rgba(15, 118, 110, 0.05)",
    text: "#0D2421",
    sub: "#4B6B66",
    surface: "rgba(255, 255, 255, 0.88)",
    surfaceBorder: "rgba(15, 118, 110, 0.1)",
    c1: "#647E7A",
    c2: "#134E4A",
    c3: "#0F9D8A",
    c1Rim: "#485E5A",
    c2Rim: "#042F2E",
    c3Rim: "#0B7567",
    accent: "#0D9488",
  },
];

export interface MetricIconDef {
  id: string;
  ar: string;
  en: string;
  glyph: string;
  color: string;
  opusKind?: OpusIconKind;
}

/**
 * 36 Bespoke Crisp Vector Icons powered by the Opus 5.6 vector icon system (ZERO raw OS emojis on canvas!)
 */
export const METRIC_ICON_LIBRARY: MetricIconDef[] = [
  { id: "openai_knot", ar: "شبكة ذكاء (Knot)", en: "AI Knot", glyph: "◈", color: "#18181B" },
  { id: "astra_knot", ar: "شعار شات جي بي تي 6.3 أسترا", en: "ChatGPT 6.3 Astra", glyph: "❖", color: "#10A37F" },
  { id: "gemini_carbon_star", ar: "نجمة جيميناي كاربون", en: "Gemini Carbon Star", glyph: "✦", color: "#60A5FA" },
  { id: "starburst_orange", ar: "شرارة كلود البرتقالية", en: "Claude Spark", glyph: "✳", color: "#D96B43", opusKind: "claude_spark" },
  { id: "starburst_cream", ar: "شمس دافئة (Opus)", en: "Warm Starburst", glyph: "✹", color: "#C2592A", opusKind: "claude_spark" },
  { id: "brain", ar: "عقل وشبكة عصبية", en: "Neural Brain", glyph: "◉", color: "#D96B43", opusKind: "brain" },
  { id: "layers", ar: "طبقات معمارية", en: "System Layers", glyph: "◫", color: "#1E293B", opusKind: "layers" },
  { id: "cpu", ar: "معالج ورقاقة", en: "Silicon CPU", glyph: "▣", color: "#0284C7", opusKind: "cpu" },
  { id: "rocket", ar: "صاروخ نمو", en: "Rocket Growth", glyph: "△", color: "#D96B43", opusKind: "rocket" },
  { id: "trophy", ar: "كأس الصدارة", en: "Trophy", glyph: "♛", color: "#C28A20", opusKind: "trophy" },
  { id: "trend_up", ar: "منحنى صاعد", en: "Chart Up", glyph: "↗", color: "#0F9D8A", opusKind: "chart_up" },
  { id: "dollar", ar: "عملات وعوائد", en: "Coins", glyph: "◎", color: "#047857", opusKind: "coins" },
  { id: "bank", ar: "بنك ومؤسسة", en: "Institution", glyph: "🏛", color: "#1E293B", opusKind: "bank" },
  { id: "briefcase", ar: "أعمال وإدارة", en: "Business", glyph: "▭", color: "#475569", opusKind: "briefcase" },
  { id: "lightning", ar: "طاقة وسرعة", en: "Bolt Speed", glyph: "⚡", color: "#D97706", opusKind: "bolt" },
  { id: "shield", ar: "حماية وموثوقية", en: "Shield Check", glyph: "◇", color: "#0F766E", opusKind: "shield_check" },
  { id: "target", ar: "هدف ودقة", en: "Target", glyph: "◎", color: "#D96B43", opusKind: "target" },
  { id: "globe", ar: "وصول عالمي", en: "Global", glyph: "◯", color: "#1D4ED8", opusKind: "globe" },
  { id: "users", ar: "جمهور ومستخدمون", en: "Users", glyph: "◒", color: "#4F46E5", opusKind: "users" },
  { id: "clock", ar: "زمن وسرعة", en: "Clock", glyph: "◔", color: "#475569", opusKind: "clock" },
  { id: "lock", ar: "تشفير وأمان", en: "Lock", glyph: "⌺", color: "#334155", opusKind: "lock_key" },
  { id: "atom", ar: "علوم وفيزياء", en: "Atom", glyph: "⚛", color: "#0284C7", opusKind: "atom" },
  { id: "dna", ar: "طب وجينات", en: "DNA", glyph: "⧖", color: "#0F766E", opusKind: "dna" },
  { id: "heart", ar: "صحة ونبض", en: "Heart Pulse", glyph: "♡", color: "#BE123C", opusKind: "heart_pulse" },
  { id: "compass", ar: "بوصلة واستراتيجية", en: "Compass", glyph: "✦", color: "#B4532D", opusKind: "compass" },
  { id: "code", ar: "برمجة وخوارزميات", en: "Code", glyph: "<>", color: "#1E293B", opusKind: "code_brackets" },
  { id: "network", ar: "شبكة مترابطة", en: "Nodes", glyph: "☍", color: "#0284C7", opusKind: "network_nodes" },
  { id: "cloud", ar: "سحابة وبيانات", en: "Cloud Server", glyph: "☁", color: "#0284C7", opusKind: "cloud_server" },
  { id: "database", ar: "قاعدة بيانات", en: "Database", glyph: "⛁", color: "#334155", opusKind: "database" },
  { id: "lightbulb", ar: "فكرة وإلهام", en: "Insight", glyph: "☼", color: "#D97706", opusKind: "lightbulb" },
  { id: "leaf", ar: "استدامة وبيئة", en: "Eco Leaf", glyph: "❦", color: "#059669", opusKind: "leaf" },
  { id: "sun", ar: "طاقة شمسية", en: "Solar", glyph: "☀", color: "#EA580C", opusKind: "sun_energy" },
  { id: "scale", ar: "توازن ومقارنة", en: "Balance", glyph: "⚖", color: "#475569", opusKind: "scale_balance" },
  { id: "search", ar: "بحث وتحليل", en: "Research", glyph: "⌕", color: "#1E293B", opusKind: "search" },
  { id: "key", ar: "مفتاح الحل", en: "Key Unlock", glyph: "⚷", color: "#B4532D", opusKind: "key" },
  { id: "grad", ar: "تعليم ومعرفة", en: "Education", glyph: "◬", color: "#1E293B", opusKind: "graduation_cap" },
  { id: "mic", ar: "إعلام وصوت", en: "Studio Mic", glyph: "◉", color: "#D96B43", opusKind: "microphone" },
  { id: "building", ar: "مدن وعقارات", en: "Skyline", glyph: "▥", color: "#334155", opusKind: "city_skyline" },
];

export interface MetricNumberPreset {
  id: string;
  ar: string;
  en: string;
  subTagAr: string;
  kickerAr: string;
  values: [string, string, string];
  labels: [string, string, string];
  deltas: [string, string, string];
  icons: [string, string, string];
  chartKind: MetricChartKind;
  motionKind: MetricMotionKind;
  paletteKind: MetricPaletteKind;
  curve: number[];
}

export const METRIC_NUMBER_PRESETS: MetricNumberPreset[] = [
  { id: "ai_bench", ar: "أوبوس 5.6: الذكاء العام", en: "AI Benchmark", subTagAr: "الذكاء العام", kickerAr: "BENCHMARK · 2026", values: ["61", "65", "59"], labels: ["GPT-5", "Opus 5.6", "Sonnet"], deltas: ["+4.2", "الأول ▲", "+2.1"], icons: ["openai_knot", "starburst_orange", "starburst_cream"], chartKind: "cards_3d", motionKind: "bounce_pop", paletteKind: "opus_parchment", curve: [28, 36, 44, 55, 62, 76, 91] },
  { id: "chatgpt_astra_bench", ar: "شات جي بي تي 6.3 أسترا: القمة", en: "ChatGPT 6.3 Astra", subTagAr: "تفوق أسترا 6.3", kickerAr: "ASTRA 6.3 · LIVE", values: ["91", "96", "88"], labels: ["GPT-5", "Astra 6.3", "o4-mini"], deltas: ["+3.8", "الأول ▲", "+1.9"], icons: ["openai_knot", "astra_knot", "layers"], chartKind: "cards_3d", motionKind: "bounce_pop", paletteKind: "chatgpt_astra", curve: [38, 48, 59, 68, 79, 88, 96] },
  { id: "chatgpt_astra_reasoning", ar: "أسترا 6.3: الاستدلال والسرعة", en: "Astra Reasoning", subTagAr: "دقة الاستدلال الفوري", kickerAr: "ASTRA · REASONING", values: ["14ms", "99.2%", "3.4×"], labels: ["الاستجابة", "دقة المنطق", "التسارع"], deltas: ["فوري", "قياسي ▲", "أسرع"], icons: ["lightning", "astra_knot", "rocket"], chartKind: "smooth_area", motionKind: "draw_curve", paletteKind: "chatgpt_astra", curve: [22, 35, 51, 66, 78, 91, 99] },
  { id: "gemini_carbon_bench", ar: "جيميناي كاربون: مقارنة القمة", en: "Gemini Carbon Bench", subTagAr: "أداء جيميناي كاربون", kickerAr: "GEMINI · CARBON", values: ["89", "97", "91"], labels: ["Pro 2.5", "Carbon", "Flash"], deltas: ["+2.4", "الأول ▲", "+3.1"], icons: ["cpu", "gemini_carbon_star", "lightning"], chartKind: "cards_3d", motionKind: "pulse_glow", paletteKind: "gemini_carbon", curve: [34, 46, 55, 69, 78, 89, 97] },
  { id: "gemini_carbon_multimodal", ar: "جيميناي كاربون: تعدد الوسائط", en: "Carbon Multimodal", subTagAr: "الفهم المتعدد للوسائط", kickerAr: "CARBON · MULTIMODAL", values: ["2M", "98%", "60fps"], labels: ["سياق التوكن", "فهم الفيديو", "توليد حي"], deltas: ["ضخم", "متفوق ▲", "سلس"], icons: ["database", "gemini_carbon_star", "network"], chartKind: "radial_rings", motionKind: "wave_float", paletteKind: "gemini_carbon", curve: [42, 54, 65, 76, 84, 92, 98] },
  { id: "viral_growth", ar: "نمو فيروسي زجاجي", en: "Viral Growth", subTagAr: "قفزة المشاهدات", kickerAr: "ANALYTICS · LIVE", values: ["1.2M", "+340%", "98%"], labels: ["مشاهدات", "نمو شهري", "احتفاظ"], deltas: ["▲ 48%", "قياسي", "ممتاز"], icons: ["globe", "trend_up", "rocket"], chartKind: "smooth_area", motionKind: "draw_curve", paletteKind: "opus_parchment", curve: [14, 20, 29, 44, 62, 81, 96] },
  { id: "revenue_jump", ar: "الأرباح والمبيعات (Dark)", en: "Revenue Jump", subTagAr: "الأداء المالي", kickerAr: "Q4 FINANCIAL", values: ["$4.8M", "+82%", "24K"], labels: ["الإيرادات", "هامش الربح", "العملاء"], deltas: ["▲ 19%", "+6.4%", "▲ 31%"], icons: ["dollar", "trend_up", "users"], chartKind: "sparkline_cards", motionKind: "count_up_race", paletteKind: "obsidian_neon", curve: [24, 34, 46, 52, 68, 82, 95] },
  { id: "speed_compare", ar: "مقارنة زمن الاستجابة", en: "Speed Compare", subTagAr: "سرعة الأداء", kickerAr: "LATENCY · MS", values: ["12ms", "48ms", "120ms"], labels: ["النموذج الجديد", "القياسي", "السابق"], deltas: ["10× أسرع", "جيد", "بطيء"], icons: ["lightning", "clock", "cpu"], chartKind: "gauge_meters", motionKind: "slam_zoom", paletteKind: "cobalt_tech", curve: [94, 80, 68, 56, 48, 40, 32] },
  { id: "market_share", ar: "الحصة السوقية (كرونوغراف)", en: "Market Share", subTagAr: "توزيع السوق العالمي", kickerAr: "MARKET SHARE", values: ["46%", "32%", "22%"], labels: ["المتصدر", "المنافس", "البقية"], deltas: ["▲ 8.1%", "▲ 2.4%", "▼ 3.2%"], icons: ["trophy", "target", "globe"], chartKind: "radial_rings", motionKind: "wave_float", paletteKind: "opus_parchment", curve: [46, 52, 58, 66, 72, 80, 88] },
  { id: "sports_rating", ar: "تقييم النجوم والأبطال", en: "Sports Legends", subTagAr: "معدل التقييم العام", kickerAr: "PRO RATING", values: ["91", "88", "84"], labels: ["الأسطورة", "المنافس", "النجم"], deltas: ["MVP ▲", "+2.0", "+1.4"], icons: ["trophy", "shield", "compass"], chartKind: "bar_race", motionKind: "count_up_race", paletteKind: "sunset_brand", curve: [58, 66, 74, 81, 86, 91, 95] },
  { id: "yt_funnel", ar: "قمع تحويل المشاهدات", en: "Conversion Funnel", subTagAr: "رحلة المشاهد", kickerAr: "CONVERSION", values: ["100K", "18K", "4.2K"], labels: ["ظهور", "نقر فعلي", "اشتراك"], deltas: ["100%", "18% CTR", "23% CVR"], icons: ["search", "target", "users"], chartKind: "funnel_flow", motionKind: "slide_cascade", paletteKind: "editorial_light", curve: [100, 76, 56, 40, 30, 22, 18] },
  { id: "stock_pulse", ar: "نبض الأسواق والأسهم", en: "Market Pulse", subTagAr: "مؤشر الأسواق العالمية", kickerAr: "EQUITY INDEX", values: ["+18.4%", "5,420", "$2.1T"], labels: ["عائد سنوي", "المؤشر", "القيمة"], deltas: ["▲ BULL", "+124", "قياسي"], icons: ["trend_up", "bank", "layers"], chartKind: "market_candles", motionKind: "draw_curve", paletteKind: "emerald_wealth", curve: [30, 44, 39, 58, 54, 76, 93] },
  { id: "duel_vs", ar: "المقارنة الحاسمة (VS)", en: "Head-to-Head VS", subTagAr: "مقارنة الأداء الفعلي", kickerAr: "COMPARISON", values: ["89%", "54%", "1.6×"], labels: ["الجيل الجديد", "التقليدي", "الفارق"], deltas: ["الفائز ▲", "الأساس", "فارق كبير"], icons: ["rocket", "shield", "starburst_orange"], chartKind: "split_vs", motionKind: "flip_reveal", paletteKind: "obsidian_neon", curve: [35, 44, 52, 66, 79, 88, 94] },
  { id: "leader_bars", ar: "الترتيب العالمي للمنصات", en: "Top Platforms", subTagAr: "أفضل المنصات أداءً", kickerAr: "RANKING · TOP 3", values: ["94%", "76%", "58%"], labels: ["المرتبة 1", "المرتبة 2", "المرتبة 3"], deltas: ["#1 ▲", "#2", "#3"], icons: ["trophy", "layers", "network"], chartKind: "horizontal_bars", motionKind: "pulse_glow", paletteKind: "mint_clean", curve: [94, 76, 58, 44, 38, 30, 26] },
  { id: "energy_score", ar: "كفاءة الطاقة المستدامة", en: "Energy Score", subTagAr: "مؤشر الكفاءة البيئية", kickerAr: "CLEAN ENERGY", values: ["99%", "84%", "62%"], labels: ["شمسي", "ذكي", "تقليدي"], deltas: ["مثالي", "+11%", "قياسي"], icons: ["sun", "leaf", "lightning"], chartKind: "radial_rings", motionKind: "bounce_pop", paletteKind: "mint_clean", curve: [62, 70, 76, 84, 89, 94, 99] },
  { id: "global_reach", ar: "الانتشار العالمي", en: "Global Reach", subTagAr: "نطاق التأثير الدولي", kickerAr: "GLOBAL FOOTPRINT", values: ["195", "4.5B", "24/7"], labels: ["دولة", "مستخدم", "استمرارية"], deltas: ["100%", "▲ 14%", "LIVE"], icons: ["globe", "users", "cloud"], chartKind: "cards_3d", motionKind: "wave_float", paletteKind: "cobalt_tech", curve: [22, 36, 49, 64, 77, 89, 97] },
];

export interface MetricMotionScenario {
  id: string;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  badgeHex: string;
  presetIds: string[];
}

export const METRIC_MOTION_SCENARIOS: MetricMotionScenario[] = [
  { id: "ms_ai_race", ar: "أوبوس 5.6: سباق الذكاء الاصطناعي (3)", en: "Opus AI Race (3)", descAr: "بطاقات 3D ← منحنى نمو زجاجي ← مواجهة VS", descEn: "3D Pedestals -> Area Spline -> Split VS", badgeHex: "#D96B43", presetIds: ["ai_bench", "viral_growth", "duel_vs"] },
  { id: "ms_chatgpt_astra", ar: "شات جي بي تي 6.3 أسترا (2)", en: "ChatGPT 6.3 Astra (2)", descAr: "بطاقات أسترا اللؤلؤية ← منحنى الاستدلال", descEn: "Pearl 3D Cards -> Reasoning Spline", badgeHex: "#10A37F", presetIds: ["chatgpt_astra_bench", "chatgpt_astra_reasoning"] },
  { id: "ms_gemini_carbon", ar: "جيميناي كاربون (2)", en: "Gemini Carbon (2)", descAr: "منصات كاربون ← حلقات تعدد الوسائط", descEn: "Carbon Pedestals -> Multimodal Rings", badgeHex: "#6366F1", presetIds: ["gemini_carbon_bench", "gemini_carbon_multimodal"] },
  { id: "ms_money_surge", ar: "تقرير الأسواق والمال الفاخر (3)", en: "Private Banking Markets (3)", descAr: "شموع بورصة ← بطاقات أرباح ← حلقات حصة سوقية", descEn: "Candles -> Profit Spark -> Market Rings", badgeHex: "#047857", presetIds: ["stock_pulse", "revenue_jump", "market_share"] },
  { id: "ms_yt_creator", ar: "تحليل نمو قناة يوتيوب (3)", en: "Creator Growth Deck (3)", descAr: "نمو فيروسي ← قمع تحويل ← ترتيب المنصات", descEn: "Growth Curve -> Funnel -> Ranking", badgeHex: "#18181B", presetIds: ["viral_growth", "yt_funnel", "leader_bars"] },
  { id: "ms_tech_perf", ar: "تحدي السرعة والأداء (3)", en: "Speed & Latency (3)", descAr: "عدّادات هندسية ← مقارنة VS ← انتشار عالمي", descEn: "Gauges -> Split VS -> Global", badgeHex: "#1D4ED8", presetIds: ["speed_compare", "duel_vs", "global_reach"] },
  { id: "ms_sports_top", ar: "أرقام وأساطير الرياضة (2)", en: "Sports Records (2)", descAr: "أعمدة تقييم ← شريط ترتيب الأفضل", descEn: "Column Bars -> Ranking", badgeHex: "#C2592A", presetIds: ["sports_rating", "leader_bars"] },
  { id: "ms_eco_future", ar: "مؤشرات الطاقة المستقبلية (2)", en: "Clean Energy KPIs (2)", descAr: "حلقات كفاءة ← انتشار عالمي", descEn: "Rings -> Global", badgeHex: "#0D9488", presetIds: ["energy_score", "global_reach"] },
];

export function applyMetricPresetToScene(scene: FacelessScene, preset: MetricNumberPreset): FacelessScene {
  return {
    ...scene,
    styleId: "kinetic_typography",
    headline: preset.subTagAr,
    statBadge: preset.values[1],
    kineticProps: {
      ...scene.kineticProps,
      layout: "metric_cards",
      subTag: preset.subTagAr,
      emphasisWord: preset.kickerAr,
      metricValues: [...preset.values] as [string, string, string],
      metricLabels: [...preset.labels] as [string, string, string],
      chartKind: preset.chartKind,
      motionKind: preset.motionKind,
      paletteKind: preset.paletteKind,
      metricIcons: [...preset.icons] as [string, string, string],
      curvePoints: [...preset.curve],
    },
  };
}

function getPalette(id?: string): MetricPaletteDef {
  return METRIC_PALETTE_CATALOG.find((p) => p.id === id) ?? METRIC_PALETTE_CATALOG[0];
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(x: number) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

/** Refined damped spring (Opus 5.6 smooth overshoot, never cartoony) */
function easeOpusSpring(x: number) {
  const t = clamp(x, 0, 1);
  const c1 = 1.18;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function parseNumericMetric(raw: string): { num: number; prefix: string; suffix: string; decimals: number } | null {
  const m = raw.trim().match(/^([^0-9\-+]*[+-]?)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const num = parseFloat(m[2]);
  if (!Number.isFinite(num)) return null;
  const dec = m[2].includes(".") ? m[2].split(".")[1].length : 0;
  return { num, prefix: m[1] || "", suffix: m[3] || "", decimals: Math.min(2, dec) };
}

function formatAnimatedValue(raw: string, prog: number, motionKind: MetricMotionKind): string {
  if (motionKind !== "count_up_race" && motionKind !== "draw_curve") return raw;
  const parsed = parseNumericMetric(raw);
  if (!parsed) return raw;
  const val = parsed.num * easeOutCubic(clamp(prog, 0, 1));
  return `${parsed.prefix}${val.toFixed(parsed.decimals)}${parsed.suffix}`;
}

/**
 * Draws the refined Opus 5.6 editorial architectural backdrop:
 * warm gradient, focused focal light bloom, ultra-fine graph grid, and micro corner registration ticks.
 */
function drawOpusStageBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, pal: MetricPaletteDef) {
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.34, 18, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(1, pal.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient focal spotlight behind center hero
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.44);
  halo.addColorStop(0, pal.glow);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Whisper-fine architectural grid
  const step = Math.round(Math.min(w, h) * 0.068);
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Signature theme-specific architectural textures
  if (pal.id === "chatgpt_astra") {
    const cyanHalo = ctx.createRadialGradient(w * 0.82, h * 0.16, 0, w * 0.82, h * 0.16, Math.max(w, h) * 0.5);
    cyanHalo.addColorStop(0, "rgba(14, 165, 233, 0.11)");
    cyanHalo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cyanHalo;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.strokeStyle = "rgba(16, 163, 127, 0.11)";
    ctx.lineWidth = 1.25;
    for (let i = 1; i <= 4; i++) {
      ctx.setLineDash(i % 2 === 0 ? [5, 8] : []);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, Math.min(w, h) * (0.22 + i * 0.16), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  } else if (pal.id === "gemini_carbon") {
    // Dual prismatic aurora glow (sapphire + violet + cyan)
    const sap = ctx.createRadialGradient(w * 0.84, h * 0.14, 0, w * 0.84, h * 0.14, Math.max(w, h) * 0.55);
    sap.addColorStop(0, "rgba(66, 133, 244, 0.2)");
    sap.addColorStop(0.55, "rgba(34, 211, 238, 0.06)");
    sap.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sap;
    ctx.fillRect(0, 0, w, h);

    const vio = ctx.createRadialGradient(w * 0.14, h * 0.88, 0, w * 0.14, h * 0.88, Math.max(w, h) * 0.55);
    vio.addColorStop(0, "rgba(139, 92, 246, 0.22)");
    vio.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = vio;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal carbon-fiber micro-weave lines
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.028)";
    ctx.lineWidth = 1;
    const weave = 16;
    for (let x = -h; x < w + h; x += weave) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.55, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(96, 165, 250, 0.022)";
    for (let x = -h; x < w + h; x += weave * 2) {
      ctx.beginPath();
      ctx.moveTo(x + h * 0.55, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle architectural corner crosshair ticks
  ctx.strokeStyle =
    pal.id === "gemini_carbon"
      ? "rgba(139, 92, 246, 0.42)"
      : pal.id === "chatgpt_astra"
      ? "rgba(16, 163, 127, 0.34)"
      : pal.isDark
      ? "rgba(255,255,255,0.16)"
      : "rgba(24,24,27,0.14)";
  ctx.lineWidth = 1.4;
  const pad = 28;
  const arm = 10;
  [
    [pad, pad],
    [w - pad, pad],
    [pad, h - pad],
    [w - pad, h - pad],
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy);
    ctx.lineTo(cx + arm, cy);
    ctx.moveTo(cx, cy - arm);
    ctx.lineTo(cx, cy + arm);
    ctx.stroke();
  });
}

/**
 * Draws a museum-grade ceramic 3D floating squircle icon tile with extruded lip,
 * multi-pass ambient shadow, specular hairline border, and bespoke Opus vector icon!
 */
function drawOpusIconTile(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  iconKey: string,
  rot: number,
  pal: MetricPaletteDef,
  accentColor: string,
  isFeatured: boolean,
  customAsset?: FacelessSceneAsset
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const lipOffset = Math.max(4, size * 0.055);
  const rad = size * 0.27;

  // Soft wide ambient shadow
  ctx.shadowColor = isFeatured
    ? `${accentColor}44`
    : pal.isDark
    ? "rgba(0,0,0,0.58)"
    : "rgba(24,24,27,0.16)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 14;

  // Extruded 3D ceramic lip
  rr(ctx, -size / 2, -size / 2 + lipOffset, size, size, rad);
  ctx.fillStyle = isFeatured
    ? pal.c3Rim
    : pal.isDark
    ? "#18181B"
    : "#DDD8CF";
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Main ceramic face
  rr(ctx, -size / 2, -size / 2, size, size, rad);
  if (isFeatured) {
    if (pal.id === "gemini_carbon") {
      const fg = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
      fg.addColorStop(0, "#4285F4");
      fg.addColorStop(0.55, "#7C5CFA");
      fg.addColorStop(1, "#22D3EE");
      ctx.fillStyle = fg;
    } else if (pal.id === "chatgpt_astra") {
      const fg = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
      fg.addColorStop(0, "#14B8A6");
      fg.addColorStop(0.55, "#10A37F");
      fg.addColorStop(1, "#0B7A5E");
      ctx.fillStyle = fg;
    } else {
      const fg = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
      fg.addColorStop(0, pal.c3);
      fg.addColorStop(1, pal.c3Rim);
      ctx.fillStyle = fg;
    }
  } else {
    const fg = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
    if (pal.id === "gemini_carbon") {
      fg.addColorStop(0, "#232938");
      fg.addColorStop(1, "#11151E");
    } else if (pal.id === "chatgpt_astra") {
      fg.addColorStop(0, "#FFFFFF");
      fg.addColorStop(1, "#EDF3F8");
    } else {
      fg.addColorStop(0, pal.isDark ? "#27272A" : "#FFFFFF");
      fg.addColorStop(1, pal.isDark ? "#18181B" : "#F3EFE8");
    }
    ctx.fillStyle = fg;
  }
  ctx.fill();

  // Crisp 1px inner specular top highlight rim
  rr(ctx, -size / 2 + 1, -size / 2 + 1, size - 2, size - 2, rad - 1);
  ctx.strokeStyle = isFeatured
    ? "rgba(255,255,255,0.34)"
    : pal.isDark
    ? "rgba(255,255,255,0.14)"
    : "rgba(255,255,255,0.92)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (customAsset && customAsset.symbol && !customAsset.iconKind.startsWith("mega_")) {
    ctx.font = `700 ${Math.round(size * 0.44)}px ${FONT_SANS}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isFeatured ? "#FFFFFF" : accentColor;
    ctx.fillText(customAsset.symbol.slice(0, 3), 0, 1);
    ctx.restore();
    return;
  }

  const def = METRIC_ICON_LIBRARY.find((ic) => ic.id === iconKey);
  const strokeMain = isFeatured ? "#FFFFFF" : pal.isDark ? "#F4F4F5" : "#18181B";
  const strokeSec = isFeatured ? "#FDE68A" : accentColor;
  const softFill = isFeatured ? "rgba(255,255,255,0.2)" : `${accentColor}22`;

  if (iconKey === "openai_knot" || iconKey === "astra_knot") {
    const isAstra = iconKey === "astra_knot";
    ctx.strokeStyle = isFeatured ? "#FFFFFF" : isAstra ? "#10A37F" : strokeMain;
    ctx.lineWidth = Math.max(2.1, size * (isAstra ? 0.044 : 0.042));
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.115, size * 0.105, size * 0.185, 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (isAstra) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.085, 0, Math.PI * 2);
      ctx.fillStyle = isFeatured ? "#A7F3D0" : "rgba(16, 163, 127, 0.26)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.042, 0, Math.PI * 2);
      ctx.fillStyle = isFeatured ? "#FFFFFF" : "#10A37F";
      ctx.fill();
    }
  } else if (iconKey === "gemini_carbon_star") {
    const rOuter = size * 0.33;
    const rCtrl = size * 0.07;
    ctx.beginPath();
    ctx.moveTo(0, -rOuter);
    ctx.quadraticCurveTo(rCtrl, -rCtrl, rOuter, 0);
    ctx.quadraticCurveTo(rCtrl, rCtrl, 0, rOuter);
    ctx.quadraticCurveTo(-rCtrl, rCtrl, -rOuter, 0);
    ctx.quadraticCurveTo(-rCtrl, -rCtrl, 0, -rOuter);
    ctx.closePath();
    if (isFeatured) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.058, 0, Math.PI * 2);
      ctx.fillStyle = "#60A5FA";
      ctx.fill();
    } else {
      const gg = ctx.createLinearGradient(-rOuter, -rOuter, rOuter, rOuter);
      gg.addColorStop(0, "#22D3EE");
      gg.addColorStop(0.5, "#4285F4");
      gg.addColorStop(1, "#A855F7");
      ctx.fillStyle = gg;
      ctx.shadowColor = "rgba(96, 165, 250, 0.5)";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.048, 0, Math.PI * 2);
      ctx.fillStyle = "#F8FAFC";
      ctx.fill();
    }
  } else if (iconKey === "starburst_orange" || iconKey === "starburst_cream") {
    const col = isFeatured ? "#FFFFFF" : iconKey === "starburst_orange" ? "#D96B43" : "#C2592A";
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(3, size * 0.058);
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.12;
      const len = size * (i % 2 === 0 ? 0.32 : 0.21);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
  } else if (def?.opusKind) {
    drawOpusVectorIcon(ctx, def.opusKind, 0, 0, size * 0.68, strokeMain, strokeSec, softFill);
  } else {
    drawOpusVectorIcon(ctx, "chart_up", 0, 0, size * 0.66, strokeMain, strokeSec, softFill);
  }
  ctx.restore();
}

/**
 * Draws a sleek editorial pill badge (used for micro-kicker, delta %, and active tooltips).
 */
function drawPillBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bgColor: string,
  fgColor: string,
  borderColor: string,
  fontSize: number
) {
  ctx.save();
  ctx.font = `700 ${fontSize}px ${FONT_MONO}`;
  const tw = ctx.measureText(text).width;
  const pw = tw + fontSize * 1.5;
  const ph = fontSize * 1.85;
  rr(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = fgColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 0.5);
  ctx.restore();
}

/**
 * Smooth Catmull-Rom / cubic spline curve with multi-stop vertical alpha fade and glowing active radar node.
 */
function drawSilkySpline(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  strokeCol: string,
  fillRgbaTop: string,
  lineWidth: number,
  baseLineY: number,
  drawBeacon = true
) {
  if (pts.length < 2) return;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
    }
  };

  ctx.save();
  trace();
  ctx.lineTo(pts[pts.length - 1].x, baseLineY);
  ctx.lineTo(pts[0].x, baseLineY);
  ctx.closePath();
  const minY = Math.min(...pts.map((p) => p.y));
  const ag = ctx.createLinearGradient(0, minY, 0, baseLineY);
  ag.addColorStop(0, fillRgbaTop);
  ag.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = ag;
  ctx.fill();

  trace();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  if (drawBeacon) {
    const last = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, lineWidth * 3.1, 0, Math.PI * 2);
    ctx.fillStyle = `${strokeCol}2B`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(last.x, last.y, lineWidth * 1.4, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = Math.max(2.5, lineWidth * 0.65);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders the Opus 5.6 Metric Cards Pro suite:
 * Zero raw OS emojis — 100% bespoke crisp vector icons, ceramic 3D pedestals,
 * frosted glass cards, architectural gridlines, and smooth damped spring motion.
 */
export function renderMetricCardsPro(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: FacelessScene,
  tNorm: number,
  isRtl: boolean
) {
  const kp = scene.kineticProps;
  const chart = (kp.chartKind as MetricChartKind) || "cards_3d";
  const motion = (kp.motionKind as MetricMotionKind) || "bounce_pop";
  const pal = getPalette(kp.paletteKind || (kp.bgTone === "obsidian" ? "obsidian_neon" : "opus_parchment"));
  const vals: [string, string, string] =
    kp.metricValues && kp.metricValues.length === 3 ? kp.metricValues : ["61", "65", "59"];
  const labels: [string, string, string] =
    kp.metricLabels && kp.metricLabels.length === 3
      ? kp.metricLabels
      : isRtl
      ? ["GPT-5", "Opus 5.6", "Sonnet"]
      : ["GPT-5", "Opus 5.6", "Sonnet"];
  const icons: [string, string, string] =
    kp.metricIcons && kp.metricIcons.length === 3
      ? kp.metricIcons
      : ["openai_knot", "starburst_orange", "starburst_cream"];
  const curveNums = kp.curvePoints && kp.curvePoints.length >= 4 ? kp.curvePoints : [28, 36, 44, 55, 62, 76, 91];
  const cardColors = [pal.c1, pal.c2, pal.c3];
  const cardRims = [pal.c1Rim, pal.c2Rim, pal.c3Rim];
  const matchedPreset = METRIC_NUMBER_PRESETS.find((p) => p.values.join(",") === vals.join(","));
  const deltas: [string, string, string] = matchedPreset?.deltas ?? ["+4.2", "الأول ▲", "+2.1"];
  const kicker = (kp.emphasisWord && kp.emphasisWord.length <= 22 && kp.emphasisWord !== "لسه"
    ? kp.emphasisWord
    : matchedPreset?.kickerAr || "METRICS · 2026"
  ).toUpperCase();

  drawOpusStageBackdrop(ctx, w, h, pal);

  // Subtle editorial header hierarchy: micro-kicker pill + refined bold title
  drawPillBadge(
    ctx,
    w * 0.5,
    h * 0.068,
    kicker,
    pal.isDark ? "rgba(255,255,255,0.06)" : "rgba(24,24,27,0.05)",
    pal.accent,
    pal.isDark ? "rgba(255,255,255,0.12)" : "rgba(24,24,27,0.08)",
    Math.round(clamp(h * 0.017, 10, 13))
  );

  ctx.save();
  ctx.fillStyle = pal.text;
  ctx.font = `800 ${Math.round(clamp(h * 0.058, 28, 46))}px ${FONT_SANS}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.fillText(kp.subTag || scene.headline, w * 0.5, h * 0.132);
  ctx.restore();

  const prog = (i: number) => {
    const local = clamp((tNorm - i * 0.07) * 2.9, 0, 1);
    if (motion === "slam_zoom") return easeOpusSpring(clamp((tNorm - i * 0.05) * 3.8, 0, 1));
    if (motion === "slide_cascade" || motion === "flip_reveal") return easeOutCubic(local);
    return easeOpusSpring(local);
  };
  const floatOff = (i: number) =>
    motion === "wave_float"
      ? Math.sin(tNorm * Math.PI * 3.0 + i * 1.1) * 9
      : Math.sin(tNorm * Math.PI * 2.1 + i * 1.35) * 4;
  const pulseScale = (i: number) =>
    motion === "pulse_glow" && i === 1 ? 1 + Math.sin(tNorm * Math.PI * 5) * 0.032 : 1;

  const parsedNums = vals.map((v) => Math.abs(parseNumericMetric(v)?.num ?? 60));
  const maxNum = Math.max(1, ...parsedNums);
  const ratios = parsedNums.map((n) => clamp(n / maxNum, 0.36, 1));

  // ==================== 1. GLASS AREA SPLINE ====================
  if (chart === "smooth_area") {
    const gx = w * 0.095;
    const gy = h * 0.23;
    const gw = w * 0.81;
    const gh = h * 0.44;

    ctx.save();
    ctx.shadowColor = pal.isDark ? "rgba(0,0,0,0.45)" : "rgba(24,24,27,0.08)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    rr(ctx, gx - 24, gy - 20, gw + 48, gh + 44, 24);
    ctx.fillStyle = pal.surface;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = pal.surfaceBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dashed architectural Y-axis hairlines
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = pal.isDark ? "rgba(255,255,255,0.08)" : "rgba(24,24,27,0.08)";
    ctx.lineWidth = 1;
    for (let r = 0; r <= 3; r++) {
      const ly = gy + (gh * r) / 3;
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.lineTo(gx + gw, ly);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    const drawFrac = clamp(tNorm * 2.0, 0.14, 1);
    const totalPts = curveNums.length;
    const shownCount = Math.max(2, Math.round(totalPts * drawFrac));
    const pts = curveNums.slice(0, shownCount).map((val, idx) => ({
      x: gx + (idx / Math.max(1, totalPts - 1)) * gw,
      y: gy + gh - (clamp(val, 6, 100) / 100) * gh * 0.88,
    }));
    drawSilkySpline(ctx, pts, pal.accent, `${pal.accent}42`, 4.5, gy + gh, true);

    // Floating value tooltip above the live tip
    const tip = pts[pts.length - 1];
    drawPillBadge(
      ctx,
      clamp(tip.x, gx + 54, gx + gw - 54),
      Math.max(gy + 12, tip.y - 28),
      formatAnimatedValue(vals[1], tNorm * 2.2, motion),
      pal.text,
      pal.isDark ? "#09090B" : "#FFFFFF",
      "transparent",
      Math.round(h * 0.024)
    );

    // Bottom 3 editorial stat cards
    vals.forEach((v, i) => {
      const p = clamp(prog(i), 0.18, 1.05);
      const bx = w * (0.22 + i * 0.28);
      const by = h * 0.825 + floatOff(i) * 0.4;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(p, p);
      ctx.shadowColor = pal.isDark ? "rgba(0,0,0,0.4)" : "rgba(24,24,27,0.1)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      rr(ctx, -w * 0.12, -h * 0.072, w * 0.24, h * 0.144, 18);
      ctx.fillStyle = pal.surface;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = i === 1 ? pal.accent : pal.surfaceBorder;
      ctx.lineWidth = i === 1 ? 2 : 1.2;
      ctx.stroke();

      ctx.fillStyle = i === 1 ? pal.accent : pal.text;
      ctx.font = `800 ${Math.round(h * 0.05)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.fillText(formatAnimatedValue(v, tNorm * 2.4, motion), 0, -h * 0.01);
      ctx.font = `600 ${Math.round(h * 0.025)}px ${FONT_SANS}`;
      ctx.fillStyle = pal.sub;
      ctx.fillText(labels[i], 0, h * 0.036);
      ctx.restore();
    });
    return;
  }

  // ==================== 2. CHRONOGRAPH RADIAL RINGS ====================
  if (chart === "radial_rings") {
    vals.forEach((v, i) => {
      const cx = w * (0.22 + i * 0.28);
      const cy = h * 0.56 + floatOff(i) * 0.5;
      const radius = Math.min(w, h) * 0.15 * pulseScale(i);
      const isWin = i === 1;
      const arcCol = isWin ? pal.c3 : cardColors[i];
      const sweep = ratios[i] * Math.PI * 2 * easeOutCubic(clamp(tNorm * 2.2 - i * 0.14, 0, 1));

      ctx.save();
      // Subtle matte plate behind each ring
      ctx.shadowColor = pal.isDark ? "rgba(0,0,0,0.45)" : "rgba(24,24,27,0.08)";
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2);
      ctx.fillStyle = pal.surface;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = pal.surfaceBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Delicate Swiss chronograph ticks
      for (let t = 0; t < 24; t++) {
        const a = (t / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * radius * 1.14, cy + Math.sin(a) * radius * 1.14);
        ctx.lineTo(cx + Math.cos(a) * radius * (t % 6 === 0 ? 1.04 : 1.09), cy + Math.sin(a) * radius * (t % 6 === 0 ? 1.04 : 1.09));
        ctx.strokeStyle = pal.isDark ? "rgba(255,255,255,0.16)" : "rgba(24,24,27,0.14)";
        ctx.lineWidth = t % 6 === 0 ? 2 : 1;
        ctx.stroke();
      }

      // Base track
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.88, 0, Math.PI * 2);
      ctx.strokeStyle = pal.isDark ? "rgba(255,255,255,0.08)" : "rgba(24,24,27,0.07)";
      ctx.lineWidth = radius * 0.16;
      ctx.stroke();

      // Active arc
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.88, -Math.PI / 2, -Math.PI / 2 + sweep);
      ctx.strokeStyle = arcCol;
      ctx.lineWidth = radius * 0.16;
      ctx.lineCap = "round";
      ctx.stroke();

      // Value readout
      ctx.fillStyle = pal.text;
      ctx.font = `800 ${Math.round(h * 0.056)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(formatAnimatedValue(v, tNorm * 2.2, motion), cx, cy + 2);

      // Label & delta below ring plate
      ctx.fillStyle = pal.text;
      ctx.font = `700 ${Math.round(h * 0.032)}px ${FONT_SANS}`;
      ctx.fillText(labels[i], cx, cy + radius * 1.48);
      drawPillBadge(
        ctx,
        cx,
        cy + radius * 1.76,
        deltas[i],
        `${arcCol}1A`,
        arcCol,
        `${arcCol}44`,
        Math.round(h * 0.019)
      );
      ctx.restore();

      drawOpusIconTile(ctx, cx, cy - radius * 1.38, Math.round(h * 0.1), icons[i], (i - 1) * 0.035, pal, arcCol, isWin, scene.injectedAssets?.[i]);
    });
    return;
  }

  // ==================== 3. PRECISION INSTRUMENT GAUGES ====================
  if (chart === "gauge_meters") {
    vals.forEach((v, i) => {
      const cx = w * (0.22 + i * 0.28);
      const cy = h * 0.62 + floatOff(i) * 0.4;
      const radius = Math.min(w, h) * 0.155;
      const frac = ratios[i] * easeOpusSpring(clamp(tNorm * 2.2 - i * 0.12, 0, 1));
      const isWin = i === 1;
      const col = isWin ? pal.c3 : cardColors[i];

      ctx.save();
      // Matte card backdrop
      ctx.shadowColor = pal.isDark ? "rgba(0,0,0,0.4)" : "rgba(24,24,27,0.08)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 12;
      rr(ctx, cx - w * 0.122, h * 0.36, w * 0.244, h * 0.46, 22);
      ctx.fillStyle = pal.surface;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = isWin ? col : pal.surfaceBorder;
      ctx.lineWidth = isWin ? 1.8 : 1.2;
      ctx.stroke();

      // Track & ticks
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.88, Math.PI, 0);
      ctx.strokeStyle = pal.isDark ? "rgba(255,255,255,0.1)" : "rgba(24,24,27,0.08)";
      ctx.lineWidth = radius * 0.16;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.88, Math.PI, Math.PI + Math.PI * clamp(frac, 0.05, 1));
      ctx.strokeStyle = col;
      ctx.lineWidth = radius * 0.16;
      ctx.lineCap = "round";
      ctx.stroke();

      // Tapered architectural needle
      const ang = Math.PI + Math.PI * clamp(frac, 0, 1);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * radius * 0.72, cy + Math.sin(ang) * radius * 0.72);
      ctx.strokeStyle = pal.text;
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = pal.surface;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = pal.text;
      ctx.font = `800 ${Math.round(h * 0.052)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.fillText(formatAnimatedValue(v, tNorm * 2.2, motion), cx, cy + h * 0.08);
      ctx.fillStyle = pal.sub;
      ctx.font = `700 ${Math.round(h * 0.028)}px ${FONT_SANS}`;
      ctx.fillText(labels[i], cx, cy + h * 0.135);
      ctx.restore();

      drawOpusIconTile(ctx, cx, h * 0.34, Math.round(h * 0.098), icons[i], 0, pal, col, isWin, scene.injectedAssets?.[i]);
    });
    return;
  }

  // ==================== 4. EDITORIAL HORIZONTAL LEADERBOARD ====================
  if (chart === "horizontal_bars") {
    vals.forEach((v, i) => {
      const y = h * (0.29 + i * 0.19);
      const trackX = w * 0.2;
      const trackW = w * 0.69;
      const barH = h * 0.115;
      const animW = trackW * ratios[i] * easeOutCubic(clamp(tNorm * 2.2 - i * 0.14, 0.1, 1));
      const isWin = i === 0;
      const col = isWin ? pal.c3 : cardColors[i];

      // Subtle rank number
      ctx.fillStyle = pal.sub;
      ctx.font = `700 ${Math.round(h * 0.032)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`0${i + 1}`, w * 0.06, y + barH / 2);

      drawOpusIconTile(ctx, w * 0.125, y + barH / 2, Math.round(barH * 0.88), icons[i], 0, pal, col, isWin, scene.injectedAssets?.[i]);

      ctx.save();
      rr(ctx, trackX, y, trackW, barH, 18);
      ctx.fillStyle = pal.surface;
      ctx.fill();
      ctx.strokeStyle = pal.surfaceBorder;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const bgG = ctx.createLinearGradient(trackX, 0, trackX + animW, 0);
      bgG.addColorStop(0, isWin ? pal.c3Rim : cardRims[i]);
      bgG.addColorStop(1, col);
      rr(ctx, trackX + 4, y + 4, Math.max(barH - 8, animW - 8), barH - 8, 14);
      ctx.fillStyle = bgG;
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${Math.round(h * 0.032)}px ${FONT_SANS}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(labels[i], trackX + 24, y + barH / 2);

      ctx.fillStyle = pal.text;
      ctx.font = `800 ${Math.round(h * 0.044)}px ${FONT_MONO}`;
      ctx.textAlign = "right";
      ctx.fillText(formatAnimatedValue(v, tNorm * 2.4, motion), trackX + trackW - 18, y + barH / 2);
      ctx.restore();
    });
    return;
  }

  // ==================== 5. LAYERED FUNNEL FLOW ====================
  if (chart === "funnel_flow") {
    vals.forEach((v, i) => {
      const y = h * (0.25 + i * 0.21);
      const barW = w * (0.72 - i * 0.16) * clamp(prog(i), 0.18, 1.04);
      const barH = h * 0.148;
      const isWin = i === 1;
      const col = isWin ? pal.c3 : cardColors[i];

      ctx.save();
      ctx.translate(w * 0.5, y + barH / 2);
      ctx.shadowColor = pal.isDark ? "rgba(0,0,0,0.4)" : "rgba(24,24,27,0.1)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      rr(ctx, -barW / 2, -barH / 2, barW, barH, 20);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.shadowColor = "transparent";
      rr(ctx, -barW / 2 + 1, -barH / 2 + 1, barW - 2, barH - 2, 19);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${Math.round(h * 0.056)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(formatAnimatedValue(v, tNorm * 2.3, motion), 0, -10);
      ctx.font = `600 ${Math.round(h * 0.028)}px ${FONT_SANS}`;
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillText(`${labels[i]}  ·  ${deltas[i]}`, 0, h * 0.036);
      ctx.restore();

      drawOpusIconTile(ctx, w * 0.5 - barW / 2 - 46, y + barH / 2, Math.round(h * 0.09), icons[i], -0.04, pal, col, isWin, scene.injectedAssets?.[i]);
    });
    return;
  }

  // ==================== 6. EDITORIAL VS DUEL ====================
  if (chart === "split_vs") {
    const drawMonolith = (i: 0 | 1, cx: number, col: string, rim: string, isWin: boolean) => {
      const sc = clamp(prog(i), 0.18, 1.04);
      ctx.save();
      ctx.translate(cx, h * 0.55 + floatOff(i) * 0.4);
      ctx.scale(sc, sc);
      ctx.shadowColor = isWin ? `${col}44` : pal.isDark ? "rgba(0,0,0,0.45)" : "rgba(24,24,27,0.14)";
      ctx.shadowBlur = 34;
      ctx.shadowOffsetY = 16;

      // Extruded bevel lip
      rr(ctx, -w * 0.18, -h * 0.24 + 8, w * 0.36, h * 0.48, 26);
      ctx.fillStyle = rim;
      ctx.fill();
      ctx.shadowColor = "transparent";

      const cg = ctx.createLinearGradient(0, -h * 0.24, 0, h * 0.24);
      cg.addColorStop(0, col);
      cg.addColorStop(1, rim);
      rr(ctx, -w * 0.18, -h * 0.24, w * 0.36, h * 0.48, 26);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `800 ${Math.round(h * 0.095)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(formatAnimatedValue(vals[i], tNorm * 2.3, motion), 0, h * 0.045);

      ctx.font = `700 ${Math.round(h * 0.036)}px ${FONT_SANS}`;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(labels[i], 0, h * 0.155);
      ctx.restore();

      drawOpusIconTile(ctx, cx, h * 0.33 + floatOff(i) * 0.5, Math.round(h * 0.135), icons[i], i === 0 ? -0.04 : 0.04, pal, col, isWin, scene.injectedAssets?.[i]);
    };

    drawMonolith(0, w * 0.27, pal.c2, pal.c2Rim, false);
    drawMonolith(1, w * 0.73, pal.c3, pal.c3Rim, true);

    // Floating VS ceramic medallion
    ctx.save();
    ctx.translate(w * 0.5, h * 0.54);
    ctx.scale(pulseScale(1), pulseScale(1));
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.068, 0, Math.PI * 2);
    ctx.fillStyle = pal.isDark ? "#27272A" : "#FFFFFF";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = pal.text;
    ctx.font = `800 ${Math.round(h * 0.038)}px ${FONT_DISPLAY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VS", 0, 1);
    ctx.restore();
    return;
  }

  // ==================== 7. PRECISION MARKET CANDLESTICKS + MA SPLINE ====================
  if (chart === "market_candles") {
    const candles = [
      { o: 30, c: 42, h: 48, l: 25 },
      { o: 42, c: 38, h: 46, l: 33 },
      { o: 38, c: 56, h: 61, l: 35 },
      { o: 56, c: 50, h: 59, l: 44 },
      { o: 50, c: 69, h: 74, l: 48 },
      { o: 69, c: 64, h: 72, l: 59 },
      { o: 64, c: 84, h: 90, l: 61 },
      { o: 84, c: 92, h: 96, l: 80 },
    ];
    const gx = w * 0.1;
    const gw = w * 0.8;
    const gy = h * 0.23;
    const gh = h * 0.44;

    rr(ctx, gx - 20, gy - 16, gw + 40, gh + 32, 22);
    ctx.fillStyle = pal.surface;
    ctx.fill();
    ctx.strokeStyle = pal.surfaceBorder;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const shown = Math.max(2, Math.round(candles.length * clamp(tNorm * 2.0, 0.16, 1)));
    const cw = gw / candles.length;
    const maPts: Array<{ x: number; y: number }> = [];
    candles.slice(0, shown).forEach((cd, idx) => {
      const cx = gx + idx * cw + cw * 0.5;
      const bull = cd.c >= cd.o;
      const col = bull ? "#0F9D8A" : "#D96B43";
      const yTop = gy + gh - (Math.max(cd.o, cd.c) / 100) * gh * 0.9;
      const yBot = gy + gh - (Math.min(cd.o, cd.c) / 100) * gh * 0.9;
      const yHigh = gy + gh - (cd.h / 100) * gh * 0.9;
      const yLow = gy + gh - (cd.l / 100) * gh * 0.9;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, yHigh);
      ctx.lineTo(cx, yLow);
      ctx.stroke();
      ctx.fillStyle = col;
      rr(ctx, cx - cw * 0.24, yTop, cw * 0.48, Math.max(8, yBot - yTop), 5);
      ctx.fill();
      maPts.push({ x: cx, y: (yTop + yBot) / 2 });
    });
    drawSilkySpline(ctx, maPts, pal.accent, "rgba(0,0,0,0)", 2.8, gy + gh, false);

    vals.forEach((v, i) => {
      const bx = w * (0.22 + i * 0.28);
      rr(ctx, bx - w * 0.115, h * 0.745, w * 0.23, h * 0.14, 16);
      ctx.fillStyle = i === 1 ? pal.c2 : pal.surface;
      ctx.fill();
      ctx.strokeStyle = i === 1 ? pal.accent : pal.surfaceBorder;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = i === 1 ? "#FFFFFF" : pal.text;
      ctx.font = `800 ${Math.round(h * 0.048)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.fillText(formatAnimatedValue(v, tNorm * 2.4, motion), bx, h * 0.808);
      ctx.font = `600 ${Math.round(h * 0.024)}px ${FONT_SANS}`;
      ctx.fillStyle = i === 1 ? "rgba(255,255,255,0.78)" : pal.sub;
      ctx.fillText(labels[i], bx, h * 0.858);
    });
    return;
  }

  // ==================== 8. OPUS 5.6 3D PEDESTAL CARDS / BAR RACE / SPARKLINES ====================
  vals.forEach((v, i) => {
    const cx = w * (0.22 + i * 0.28);
    const isWin = i === 1;
    const cardW = w * (isWin ? 0.242 : 0.224);
    const maxCardH = chart === "sparkline_cards" ? h * 0.365 : h * (0.275 + ratios[i] * 0.155);
    const pop = clamp(prog(i), 0.2, 1.04);
    const baseLineY = h * 0.835;
    const curH = maxCardH * (chart === "sparkline_cards" ? 1 : pop);
    const topY = baseLineY - curH + (chart === "sparkline_cards" ? (1 - Math.min(1, pop)) * 26 : 0);
    const slideX = motion === "slide_cascade" ? (1 - Math.min(1, pop)) * (i === 0 ? -36 : i === 2 ? 36 : 0) : 0;

    ctx.save();
    ctx.translate(cx + slideX, topY + curH / 2 + floatOff(i) * 0.25);
    ctx.scale(pulseScale(i), pulseScale(i));
    if (chart === "cards_3d") {
      ctx.rotate(i === 0 ? -0.011 : i === 2 ? 0.012 : 0);
    }
    if (motion === "flip_reveal") {
      ctx.scale(Math.max(0.18, Math.min(1, pop)), 1);
    }

    // Multi-pass soft editorial shadow
    ctx.shadowColor = isWin
      ? pal.isDark ? "rgba(0,0,0,0.62)" : "rgba(24,24,27,0.28)"
      : pal.isDark ? "rgba(0,0,0,0.45)" : "rgba(24,24,27,0.16)";
    ctx.shadowBlur = isWin ? 36 : 24;
    ctx.shadowOffsetY = isWin ? 18 : 12;

    // Extruded matte 3D bottom lip
    rr(ctx, -cardW / 2 - 3, -curH / 2 + 5, cardW + 6, curH + 4, 22);
    ctx.fillStyle = cardRims[i];
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Rich tactile matte vertical gradient face
    const cg = ctx.createLinearGradient(0, -curH / 2, 0, curH / 2);
    cg.addColorStop(0, cardColors[i]);
    cg.addColorStop(1, cardRims[i]);
    rr(ctx, -cardW / 2, -curH / 2, cardW, curH, 22);
    ctx.fillStyle = cg;
    ctx.fill();

    // Subtle specular top hairline rim (Opus 5.6 hallmark!)
    rr(ctx, -cardW / 2 + 1, -curH / 2 + 1, cardW - 2, curH - 2, 21);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Refined diagonal sheen overlay
    ctx.save();
    rr(ctx, -cardW / 2, -curH / 2, cardW, curH, 22);
    ctx.clip();
    const sheenX = -cardW + tNorm * cardW * 2.8;
    const sg = ctx.createLinearGradient(sheenX - 40, -curH / 2, sheenX + 40, curH / 2);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(0.5, "rgba(255,255,255,0.08)");
    sg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(-cardW / 2, -curH / 2, cardW, curH);
    ctx.restore();

    // Crisp large tabular numeral
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${Math.round(clamp(h * 0.072, 30, 52))}px ${FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(formatAnimatedValue(v, tNorm * 2.3, motion), 0, -curH * 0.24);

    // Subtle hairline divider + clean label
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-cardW * 0.28, -curH * 0.02);
    ctx.lineTo(cardW * 0.28, -curH * 0.02);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = `700 ${Math.round(clamp(h * 0.028, 13, 21))}px ${FONT_SANS}`;
    ctx.fillText(labels[i], 0, curH * 0.09);

    // Delicate delta pill
    drawPillBadge(
      ctx,
      0,
      chart === "bar_race" ? curH * 0.28 : curH * 0.22,
      deltas[i],
      "rgba(255,255,255,0.15)",
      "#FFFFFF",
      "rgba(255,255,255,0.22)",
      Math.round(clamp(h * 0.017, 10, 12))
    );

    // Minimalist animated cubic spline sparkline at base of card
    if (chart === "cards_3d" || chart === "sparkline_cards") {
      const spPts = curveNums.map((cv, idx) => ({
        x: -cardW * 0.34 + (idx / Math.max(1, curveNums.length - 1)) * cardW * 0.68,
        y: curH * 0.42 - (clamp(cv * (0.65 + i * 0.14), 8, 100) / 100) * curH * 0.14,
      }));
      drawSilkySpline(
        ctx,
        spPts.slice(0, Math.max(2, Math.round(spPts.length * clamp(tNorm * 2.3, 0.25, 1)))),
        "rgba(255,255,255,0.9)",
        "rgba(255,255,255,0.18)",
        2.6,
        curH * 0.44,
        false
      );
    }
    ctx.restore();

    // Floating ceramic 3D squircle icon tile with bespoke crisp Opus vector icon!
    const iconSize = Math.round(Math.min(w, h) * 0.152);
    drawOpusIconTile(
      ctx,
      cx + slideX,
      topY - iconSize * 0.66 + floatOff(i),
      iconSize,
      icons[i],
      i === 0 ? 0.025 : i === 2 ? -0.022 : -0.018,
      pal,
      i === 1 ? pal.c3 : cardColors[i],
      isWin,
      scene.injectedAssets?.[i]
    );
  });
}
