import { drawOpusVectorIcon, type OpusIconKind } from "./opusExplainerIcons";

export type IconCategoryId =
  | "all"
  | "companies"
  | "software"
  | "orgs"
  | "metrics"
  | "ai_tech"
  | "nano_physics"
  | "economy"
  | "medicine"
  | "all_domains"
  | "cities"
  | "continents"
  | "animals"
  | "humans";

export type IconPresentationStyle =
  | "ceramic_3d"
  | "glass_carbon"
  | "astra_minimal"
  | "editorial_seal";

export type UniversalRenderKind =
  | "opus"
  | "brand_mark"
  | "org_seal"
  | "chart_area"
  | "chart_line"
  | "chart_candles"
  | "chart_ring"
  | "chart_gauge"
  | "chart_bars"
  | "chart_hbar"
  | "chart_funnel"
  | "chart_donut"
  | "chart_scatter"
  | "chart_bell"
  | "chart_radar"
  | "chart_kpi_up"
  | "chart_kpi_down"
  | "number_badge"
  | "nano_tube"
  | "nano_graphene"
  | "nano_bot"
  | "nano_dot"
  | "phys_blackhole"
  | "phys_prism"
  | "phys_wave"
  | "phys_magnet"
  | "phys_laser"
  | "phys_collider"
  | "med_ecg"
  | "med_virus"
  | "med_vaccine"
  | "med_pill"
  | "med_crispr"
  | "med_antibody"
  | "city_landmark"
  | "continent_map"
  | "animal_totem"
  | "human_role"
  | "mark_astra"
  | "mark_gemini"
  | "mark_claude"
  | "mark_openai";

export interface UniversalIconItem {
  id: string;
  category: Exclude<IconCategoryId, "all">;
  ar: string;
  en: string;
  tags: string;
  primary: string;
  secondary: string;
  code: string; // Monogram / city code / numeric text / org initials
  renderKind: UniversalRenderKind;
  opusKind?: OpusIconKind;
  variant?: string; // Sub-variant for custom vector branches
}

export const ICON_CATEGORIES: Array<{ id: IconCategoryId; ar: string; en: string; color: string }> = [
  { id: "all", ar: "الكل", en: "All", color: "#F59E0B" },
  { id: "companies", ar: "الشركات الكبرى", en: "Major Companies", color: "#EF4444" },
  { id: "software", ar: "البرامج والتطبيقات", en: "Software & Apps", color: "#3B82F6" },
  { id: "orgs", ar: "المؤسسات الدولية", en: "Intl Orgs", color: "#0EA5E9" },
  { id: "metrics", ar: "المؤشرات والمنحنيات والأرقام", en: "Charts & Numbers", color: "#10B981" },
  { id: "ai_tech", ar: "التكنولوجيا والذكاء الاصطناعي", en: "AI & Tech", color: "#8B5CF6" },
  { id: "nano_physics", ar: "النانو والفيزياء", en: "Nano & Physics", color: "#06B6D4" },
  { id: "economy", ar: "الاقتصاد والمال", en: "Economy & Finance", color: "#D97706" },
  { id: "medicine", ar: "الطب والعلوم الحيوية", en: "Medicine & Bio", color: "#F43F5E" },
  { id: "all_domains", ar: "كل المجالات", en: "All Domains", color: "#64748B" },
  { id: "cities", ar: "المدن والعواصم", en: "Cities & Capitals", color: "#EC4899" },
  { id: "continents", ar: "القارات والمناطق", en: "Continents", color: "#14B8A6" },
  { id: "animals", ar: "الحيوانات", en: "Animals", color: "#EA580C" },
  { id: "humans", ar: "أصناف البشر والمهن", en: "Humans & Roles", color: "#6366F1" },
];

export const ICON_PRESENTATION_STYLES: Array<{
  id: IconPresentationStyle;
  ar: string;
  en: string;
}> = [
  { id: "ceramic_3d", ar: "بلاطة أوبوس 3D", en: "Opus 3D Ceramic" },
  { id: "glass_carbon", ar: "زجاج كاربون نيون", en: "Carbon Glass" },
  { id: "astra_minimal", ar: "أسترا لؤلؤي نقي", en: "Astra Minimal" },
  { id: "editorial_seal", ar: "ختم تحريري دائري", en: "Editorial Seal" },
];

const c = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  tags = "",
  variant?: string
): UniversalIconItem => ({
  id: `co_${id}`,
  category: "companies",
  ar,
  en,
  tags: `${en} ${ar} company brand شركة ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "brand_mark",
  variant: variant || id,
});

const sw = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  tags = "",
  variant?: string
): UniversalIconItem => ({
  id: `sw_${id}`,
  category: "software",
  ar,
  en,
  tags: `${en} ${ar} app software برنامج تطبيق ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "brand_mark",
  variant: variant || id,
});

const org = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  tags = ""
): UniversalIconItem => ({
  id: `org_${id}`,
  category: "orgs",
  ar,
  en,
  tags: `${en} ${ar} international organization مؤسسة منظمة دولية ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "org_seal",
});

const city = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  variant: string,
  tags = ""
): UniversalIconItem => ({
  id: `ct_${id}`,
  category: "cities",
  ar,
  en,
  tags: `${en} ${ar} city capital مدينة عاصمة ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "city_landmark",
  variant,
});

const cont = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  tags = ""
): UniversalIconItem => ({
  id: `cn_${id}`,
  category: "continents",
  ar,
  en,
  tags: `${en} ${ar} continent region قارة منطقة ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "continent_map",
  variant: id,
});

const ani = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  tags = ""
): UniversalIconItem => ({
  id: `an_${id}`,
  category: "animals",
  ar,
  en,
  tags: `${en} ${ar} animal creature حيوان ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "animal_totem",
  variant: id,
});

const hum = (
  id: string,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  variant: string,
  tags = ""
): UniversalIconItem => ({
  id: `hm_${id}`,
  category: "humans",
  ar,
  en,
  tags: `${en} ${ar} human person profession role إنسان بشر مهنة ${tags}`,
  primary,
  secondary,
  code,
  renderKind: "human_role",
  variant,
});

const op = (
  id: string,
  category: Exclude<IconCategoryId, "all">,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  opusKind: OpusIconKind,
  tags = ""
): UniversalIconItem => ({
  id: `${category}_${id}`,
  category,
  ar,
  en,
  tags: `${en} ${ar} ${tags}`,
  primary,
  secondary,
  code: en.slice(0, 2).toUpperCase(),
  renderKind: "opus",
  opusKind,
});

const custom = (
  id: string,
  category: Exclude<IconCategoryId, "all">,
  ar: string,
  en: string,
  primary: string,
  secondary: string,
  code: string,
  renderKind: UniversalRenderKind,
  tags = "",
  variant?: string
): UniversalIconItem => ({
  id: `${category}_${id}`,
  category,
  ar,
  en,
  tags: `${en} ${ar} ${tags}`,
  primary,
  secondary,
  code,
  renderKind,
  variant: variant || id,
});

export const UNIVERSAL_ICON_ATLAS: UniversalIconItem[] = [
  // ===================== 1. MAJOR COMPANIES (40) =====================
  c("apple", "آبل", "Apple", "#18181B", "#A1A1AA", "Ap", "iphone mac tech", "apple_shape"),
  c("google", "جوجل", "Google", "#4285F4", "#34A853", "G", "search alphabet", "google_g"),
  c("microsoft", "مايكروسوفت", "Microsoft", "#00A4EF", "#7FBA00", "MS", "windows azure", "ms_grid"),
  c("meta", "ميتا", "Meta", "#0668E1", "#00C6FF", "M", "facebook vr", "meta_inf"),
  c("amazon", "أمازون", "Amazon", "#FF9900", "#111827", "a", "aws commerce", "smile"),
  c("openai", "أوبن إيه آي", "OpenAI", "#10A37F", "#18181B", "AI", "chatgpt gpt", "openai_knot"),
  c("anthropic", "أنثروبيك / كلود", "Anthropic / Claude", "#D96B43", "#18181B", "C", "opus sonnet", "claude_spark"),
  c("deepmind", "ديب مايند / جيميناي", "Google DeepMind", "#4285F4", "#8B5CF6", "DM", "gemini carbon", "gemini_star"),
  c("nvidia", "إنفيديا", "Nvidia", "#76B900", "#111827", "NV", "gpu cuda ai"),
  c("tesla", "تسلا", "Tesla", "#CC0000", "#18181B", "T", "ev elon", "tesla_t"),
  c("spacex", "سبيس إكس", "SpaceX", "#0F172A", "#38BDF8", "SX", "rocket mars"),
  c("samsung", "سامسونج", "Samsung", "#1428A0", "#60A5FA", "SM", "galaxy korea"),
  c("intel", "إنتل", "Intel", "#0071C5", "#38BDF8", "in", "cpu chip"),
  c("amd", "إيه إم دي", "AMD", "#ED1C24", "#18181B", "AM", "ryzen gpu"),
  c("ibm", "آي بي إم", "IBM", "#0F62FE", "#1E293B", "IB", "watson cloud"),
  c("sony", "سوني", "Sony", "#111827", "#3B82F6", "SN", "playstation japan"),
  c("oracle", "أوراكل", "Oracle", "#F80000", "#18181B", "OR", "database cloud"),
  c("netflix", "نتفليكس", "Netflix", "#E50914", "#111827", "N", "streaming movie", "netflix_n"),
  c("uber", "أوبر", "Uber", "#111827", "#94A3B8", "Ub", "mobility ride"),
  c("spotify", "سبوتيفاي", "Spotify", "#1DB954", "#111827", "Sp", "music audio", "spotify_waves"),
  c("paypal", "باي بال", "PayPal", "#003087", "#009CDE", "PP", "payments fintech"),
  c("visa", "فيزا", "Visa", "#1A1F71", "#F7B600", "VS", "card finance"),
  c("mastercard", "ماستركارد", "Mastercard", "#EB001B", "#F79E1B", "MC", "card finance", "mc_rings"),
  c("aramco", "أرامكو", "Aramco", "#00843D", "#0284C7", "AR", "energy oil saudi"),
  c("nike", "نايكي", "Nike", "#18181B", "#F97316", "NK", "sport brand"),
  c("adidas", "أديداس", "Adidas", "#111827", "#38BDF8", "AD", "sport stripes", "adi_bars"),
  c("toyota", "تويوتا", "Toyota", "#EB0A1E", "#18181B", "TY", "auto japan"),
  c("bmw", "بي إم دبليو", "BMW", "#0066B1", "#18181B", "BM", "auto german", "bmw_quad"),
  c("boeing", "بوينج", "Boeing", "#0039A6", "#38BDF8", "BG", "aviation aerospace"),
  c("airbus", "إيرباص", "Airbus", "#00205B", "#0EA5E9", "AB", "aviation europe"),
  c("alibaba", "علي بابا", "Alibaba", "#FF6A00", "#18181B", "Al", "china commerce"),
  c("tencent", "تنسنت", "Tencent", "#0052D9", "#22D3EE", "TC", "wechat gaming"),
  c("bytedance", "بايت دانس", "ByteDance", "#3C8CFF", "#00F2EA", "BD", "tiktok video"),
  c("qualcomm", "كوالكوم", "Qualcomm", "#3253DC", "#0EA5E9", "QC", "snapdragon mobile"),
  c("tsmc", "تي إس إم سي", "TSMC", "#B91C1C", "#18181B", "TS", "foundry wafer"),
  c("asml", "إيه إس إم إل", "ASML", "#0F238C", "#38BDF8", "AS", "lithography euv"),
  c("adobe", "أدوبي", "Adobe", "#FF0000", "#18181B", "Ad", "creative design"),
  c("salesforce", "سيلزفورس", "Salesforce", "#00A1E0", "#1E3A8A", "SF", "crm cloud"),
  c("stripe", "سترايب", "Stripe", "#635BFF", "#22D3EE", "St", "fintech payments"),
  c("shopify", "شوبيفاي", "Shopify", "#95BF47", "#065F46", "Sh", "ecommerce store"),

  // ===================== 2. SOFTWARE & APPS (36) =====================
  sw("photoshop", "فوتوشوب", "Photoshop", "#31A8FF", "#001E36", "Ps", "adobe photo edit"),
  sw("illustrator", "إليستريتور", "Illustrator", "#FF9A00", "#330000", "Ai", "adobe vector"),
  sw("premiere", "بريمير برو", "Premiere Pro", "#9999FF", "#00005B", "Pr", "video edit"),
  sw("aftereffects", "أفتر إفكتس", "After Effects", "#9999FF", "#00005B", "Ae", "motion vfx"),
  sw("blender", "بليندر 3D", "Blender", "#EA7600", "#265787", "Bl", "3d animation"),
  sw("unreal", "أنريل إنجن", "Unreal Engine", "#0E1128", "#60A5FA", "UE", "game 3d epic"),
  sw("unity", "يونيتي 3D", "Unity", "#18181B", "#38BDF8", "U3", "game engine"),
  sw("maya", "مايا 3D", "Autodesk Maya", "#0696D7", "#111827", "Ma", "rigging 3d"),
  sw("vscode", "في إس كود", "VS Code", "#007ACC", "#38BDF8", "VS", "ide coding"),
  sw("github", "جيت هب", "GitHub", "#18181B", "#64748B", "GH", "git repo code"),
  sw("gitlab", "جيت لاب", "GitLab", "#FC6D26", "#6B4FBB", "GL", "devops git"),
  sw("docker", "دوكر", "Docker", "#2496ED", "#0284C7", "Dk", "container cloud"),
  sw("k8s", "كوبرنيتيس", "Kubernetes", "#326CE5", "#60A5FA", "K8", "cluster orchestration"),
  sw("figma", "فيجما", "Figma", "#F24E1E", "#A259FF", "Fg", "ui ux design", "figma_dots"),
  sw("notion", "نوشن", "Notion", "#18181B", "#94A3B8", "N", "docs notes"),
  sw("slack", "سلاك", "Slack", "#4A154B", "#36C5F0", "Sl", "chat team"),
  sw("zoom", "زوم", "Zoom", "#2D8CFF", "#0B5CFF", "Zm", "video meeting"),
  sw("youtube", "يوتيوب", "YouTube", "#FF0000", "#111827", "YT", "video creator", "yt_play"),
  sw("tiktok", "تيك توك", "TikTok", "#000000", "#00F2EA", "TT", "short video", "tiktok_note"),
  sw("instagram", "إنستغرام", "Instagram", "#E1306C", "#FCAF45", "IG", "social photo"),
  sw("x_twitter", "إكس / تويتر", "X (Twitter)", "#09090B", "#71717A", "X", "social news"),
  sw("whatsapp", "واتساب", "WhatsApp", "#25D366", "#075E54", "WA", "messaging chat"),
  sw("telegram", "تيليجرام", "Telegram", "#26A5E4", "#0284C7", "TG", "messaging channel"),
  sw("discord", "ديسكورد", "Discord", "#5865F2", "#312E81", "Dc", "gaming community"),
  sw("linkedin", "لينكدإن", "LinkedIn", "#0A66C2", "#38BDF8", "in", "jobs network"),
  sw("excel", "إكسيل", "Excel", "#107C41", "#34D399", "X", "spreadsheet data"),
  sw("word", "وورد", "Word", "#185ABD", "#60A5FA", "W", "document text"),
  sw("powerpoint", "باوربوينت", "PowerPoint", "#C43E1C", "#F97316", "P", "slides deck"),
  sw("python", "بايثون", "Python", "#3776AB", "#FFD43B", "Py", "ai coding language"),
  sw("javascript", "جافاسكربت", "JavaScript", "#F7DF1E", "#18181B", "JS", "web code"),
  sw("typescript", "تايب سكربت", "TypeScript", "#3178C6", "#93C5FD", "TS", "web code"),
  sw("rust", "رَست", "Rust", "#EA580C", "#18181B", "Rs", "systems code"),
  sw("linux", "لينكس", "Linux", "#18181B", "#F59E0B", "Lx", "os kernel"),
  sw("chrome", "كروم", "Chrome", "#4285F4", "#34A853", "Ch", "browser web", "chrome_ring"),
  sw("wordpress", "ووردبريس", "WordPress", "#21759B", "#1E293B", "WP", "cms web"),
  sw("canva", "كانفا", "Canva", "#00C4CC", "#7D2AE8", "Cv", "design graphic"),

  // ===================== 3. INTERNATIONAL ORGS (24) =====================
  org("un", "الأمم المتحدة", "United Nations", "#009EDB", "#FFFFFF", "UN", "peace diplomacy"),
  org("who", "منظمة الصحة العالمية", "WHO", "#008DC9", "#E0F2FE", "WHO", "health medicine"),
  org("imf", "صندوق النقد الدولي", "IMF", "#004C97", "#F59E0B", "IMF", "finance economy"),
  org("wb", "البنك الدولي", "World Bank", "#002244", "#009FDA", "WB", "development finance"),
  org("nato", "حلف الناتو", "NATO", "#004990", "#FFFFFF", "NATO", "defense alliance"),
  org("eu", "الاتحاد الأوروبي", "European Union", "#003399", "#FFCC00", "EU", "europe policy"),
  org("unesco", "اليونسكو", "UNESCO", "#0069B4", "#E0F2FE", "UNS", "culture heritage"),
  org("unicef", "اليونيسف", "UNICEF", "#1CABE2", "#FFFFFF", "UNI", "children aid"),
  org("wto", "منظمة التجارة العالمية", "WTO", "#0072BC", "#DC2626", "WTO", "trade commerce"),
  org("opec", "أوبك", "OPEC", "#006699", "#F59E0B", "OPEC", "oil energy"),
  org("redcross", "الصليب والهلال الأحمر", "Red Cross / Crescent", "#DC2626", "#FFFFFF", "RC", "aid medical"),
  org("nasa", "ناسا", "NASA", "#0B3D91", "#FC3D21", "NASA", "space rocket"),
  org("esa", "وكالة الفضاء الأوروبية", "ESA", "#003247", "#38BDF8", "ESA", "space europe"),
  org("cern", "سيرن للأبحاث النووية", "CERN", "#0053A1", "#22D3EE", "CERN", "physics collider"),
  org("interpol", "الإنتربول", "Interpol", "#0C2340", "#D97706", "INT", "security police"),
  org("fifa", "فيفا", "FIFA", "#326295", "#FACC15", "FIFA", "football sport"),
  org("ioc", "اللجنة الأولمبية الدولية", "IOC Olympics", "#0081C8", "#FCB131", "IOC", "olympics sport"),
  org("g20", "مجموعة العشرين", "G20", "#1E3A8A", "#10B981", "G20", "summit economy"),
  org("arableague", "جامعة الدول العربية", "Arab League", "#006C35", "#D4AF37", "LAS", "arab diplomacy"),
  org("au", "الاتحاد الإفريقي", "African Union", "#007A3D", "#FCD116", "AU", "africa union"),
  org("brics", "بريكس", "BRICS", "#0F766E", "#F59E0B", "BRIC", "economy coalition"),
  org("ilo", "منظمة العمل الدولية", "ILO", "#1E40AF", "#60A5FA", "ILO", "labor workers"),
  org("fao", "منظمة الأغذية والزراعة", "FAO", "#0057B8", "#10B981", "FAO", "food agriculture"),
  org("oecd", "التعاون الاقتصادي والتنمية", "OECD", "#003B73", "#0EA5E9", "OECD", "policy stats"),

  // ===================== 4. INDICATORS, CURVES & NUMBERS (32) =====================
  custom("area_spline", "metrics", "منحنى مساحة زجاجي", "Area Spline", "#10B981", "#34D399", "AREA", "chart_area", "growth curve"),
  custom("line_curve", "metrics", "منحنى خطي متصاعد", "Line Curve", "#D96B43", "#F59E0B", "LINE", "chart_line", "trend analytics"),
  custom("candles", "metrics", "شموع مالية (بورصة)", "Candlesticks", "#10B981", "#EF4444", "OHLC", "chart_candles", "stock trading"),
  custom("radial_ring", "metrics", "حلقة قياس كرونوغراف", "Radial Ring", "#3B82F6", "#22D3EE", "94%", "chart_ring", "progress circle"),
  custom("gauge", "metrics", "عدّاد سرعة وأداء", "Precision Gauge", "#F59E0B", "#EF4444", "MAX", "chart_gauge", "meter speed"),
  custom("bar_race", "metrics", "أعمدة بيانية متدرجة", "Column Bars", "#6366F1", "#A855F7", "BAR", "chart_bars", "compare stats"),
  custom("h_bars", "metrics", "شريط ترتيب تنافسي", "Horizontal Ranking", "#0EA5E9", "#10B981", "TOP", "chart_hbar", "leaderboard"),
  custom("funnel", "metrics", "قمع تحويل المبيعات", "Conversion Funnel", "#8B5CF6", "#EC4899", "CVR", "chart_funnel", "marketing"),
  custom("donut", "metrics", "مخطط دائري مجزأ", "Donut Pie Chart", "#D96B43", "#10A37F", "PIE", "chart_donut", "market share"),
  custom("scatter", "metrics", "انتشار نقطي (Scatter)", "Scatter Plot", "#06B6D4", "#8B5CF6", "XY", "chart_scatter", "correlation"),
  custom("bell", "metrics", "منحنى التوزيع الطبيعي", "Bell Curve", "#4F46E5", "#38BDF8", "σ", "chart_bell", "statistics normal"),
  custom("radar", "metrics", "مخطط راداري متعدد", "Radar Spider", "#10A37F", "#60A5FA", "RDR", "chart_radar", "skills compare"),
  custom("kpi_up", "metrics", "مؤشر ارتفاع إيجابي", "KPI Growth Up", "#10B981", "#059669", "+42%", "chart_kpi_up", "bull positive"),
  custom("kpi_down", "metrics", "مؤشر انخفاض وتراجع", "KPI Drop Down", "#EF4444", "#B91C1C", "-12%", "chart_kpi_down", "bear negative"),
  custom("num_100", "metrics", "نسبة 100%", "100 Percent", "#10B981", "#059669", "100%", "number_badge", "complete perfect"),
  custom("num_10x", "metrics", "مضاعفة 10 أضعاف", "10x Growth", "#D96B43", "#F59E0B", "10×", "number_badge", "exponential"),
  custom("num_247", "metrics", "متاح 24/7", "24/7 Live", "#0EA5E9", "#2563EB", "24/7", "number_badge", "always on"),
  custom("num_1", "metrics", "المرتبة الأولى #1", "Rank #1", "#F59E0B", "#B45309", "#1", "number_badge", "winner leader"),
  custom("num_999", "metrics", "دقة 99.9%", "99.9% SLA", "#10A37F", "#0D9488", "99.9%", "number_badge", "reliability"),
  custom("num_q1", "metrics", "الربع الأول Q1", "Quarter Q1", "#334155", "#64748B", "Q1", "number_badge", "finance report"),
  custom("num_q4", "metrics", "الربع الرابع Q4", "Quarter Q4", "#4F46E5", "#7C3AED", "Q4", "number_badge", "finance report"),
  custom("num_roi", "metrics", "عائد الاستثمار ROI", "ROI Metric", "#059669", "#34D399", "ROI", "number_badge", "profit return"),
  custom("num_gdp", "metrics", "الناتج المحلي GDP", "GDP Index", "#1D4ED8", "#38BDF8", "GDP", "number_badge", "macro economy"),
  custom("num_cagr", "metrics", "النمو السنوي CAGR", "CAGR Rate", "#7C3AED", "#EC4899", "CAGR", "number_badge", "compound growth"),
  custom("sym_pct", "metrics", "رمز النسبة المئوية", "Percent %", "#18181B", "#D96B43", "%", "number_badge", "ratio"),
  custom("sym_usd", "metrics", "الدولار الأمريكي $", "US Dollar $", "#059669", "#10B981", "$", "number_badge", "currency"),
  custom("sym_eur", "metrics", "اليورو الأوروبي €", "Euro €", "#1D4ED8", "#60A5FA", "€", "number_badge", "currency"),
  custom("sym_gbp", "metrics", "الجنيه الإسترليني £", "Pound £", "#4C1D95", "#A855F7", "£", "number_badge", "currency"),
  custom("sym_jpy", "metrics", "الين الياباني ¥", "Yen ¥", "#DC2626", "#F97316", "¥", "number_badge", "currency"),
  custom("sym_inf", "metrics", "اللانهاية ∞", "Infinity ∞", "#0F172A", "#06B6D4", "∞", "number_badge", "math scale"),
  custom("sym_pm", "metrics", "هامش الخطأ ±", "Margin ±", "#475569", "#94A3B8", "±", "number_badge", "tolerance"),
  custom("sym_sum", "metrics", "المجموع الكلي Σ", "Summation Σ", "#1E293B", "#F59E0B", "Σ", "number_badge", "math total"),

  // ===================== 5. AI & TECHNOLOGY (24) =====================
  custom("astra_knot", "ai_tech", "شعار شات جي بي تي 6.3 أسترا", "ChatGPT 6.3 Astra", "#10A37F", "#0EA5E9", "6.3", "mark_astra", "openai astra llm"),
  custom("gemini_carbon", "ai_tech", "نجمة جيميناي كاربون", "Gemini Carbon", "#4285F4", "#8B5CF6", "GC", "mark_gemini", "google carbon ai"),
  custom("claude_opus", "ai_tech", "شرارة كلود أوبوس 5.6", "Claude Opus 5.6", "#D96B43", "#F59E0B", "5.6", "mark_claude", "anthropic opus"),
  custom("openai_node", "ai_tech", "عقدة الذكاء الاصطناعي", "AI Knot", "#18181B", "#10A37F", "AI", "mark_openai", "llm neural"),
  op("brain", "ai_tech", "شبكة عصبية دماغية", "Neural Brain", "#8B5CF6", "#EC4899", "brain", "llm deep learning"),
  op("cpu", "ai_tech", "معالج ذكاء GPU/TPU", "AI Processor", "#0284C7", "#38BDF8", "cpu", "chip hardware"),
  op("network", "ai_tech", "شبكة مترابطة / وكلاء", "Agent Network", "#10A37F", "#22D3EE", "network_nodes", "multi agent"),
  op("cloud", "ai_tech", "حوسبة سحابية", "Cloud Computing", "#0EA5E9", "#6366F1", "cloud_server", "saas server"),
  op("database", "ai_tech", "قواعد بيانات متجهة", "Vector Database", "#334155", "#0EA5E9", "database", "rag memory"),
  op("code", "ai_tech", "برمجة وخوارزميات", "Code & API", "#18181B", "#10B981", "code_brackets", "software dev"),
  op("shield", "ai_tech", "الأمن السيبراني", "Cyber Security", "#0F766E", "#10B981", "shield_check", "defense firewall"),
  op("lock", "ai_tech", "تشفير ومفاتيح", "Encryption", "#1E293B", "#F59E0B", "lock_key", "privacy crypto"),
  op("layers", "ai_tech", "طبقات النظام (Stack)", "AI Stack Layers", "#4F46E5", "#22D3EE", "layers", "architecture"),
  op("bolt", "ai_tech", "سرعة وزمن استجابة", "Ultra Latency", "#D97706", "#FACC15", "bolt", "fast speed"),
  op("rocket", "ai_tech", "إطلاق وتقنية فضائية", "Launch Tech", "#E11D48", "#F97316", "rocket", "startup aerospace"),
  op("search", "ai_tech", "بحث دلالي وRAG", "Semantic Search", "#2563EB", "#60A5FA", "search", "retrieval"),
  op("mic", "ai_tech", "ذكاء صوتي وتحويل", "Voice AI", "#D96B43", "#F43F5E", "microphone", "tts speech"),
  op("camera", "ai_tech", "رؤية حاسوبية", "Computer Vision", "#0EA5E9", "#A855F7", "camera", "multimodal image"),
  op("lightbulb", "ai_tech", "فكرة وإبداع ذكي", "AI Insight", "#F59E0B", "#FDE047", "lightbulb", "idea prompt"),
  op("key", "ai_tech", "مفتاح الوصول API", "API Key", "#B4532D", "#F59E0B", "key", "auth token"),
  op("target", "ai_tech", "دقة النموذج", "Model Accuracy", "#DC2626", "#F97316", "target", "benchmark"),
  op("compass", "ai_tech", "توجيه واستدلال", "Reasoning Compass", "#0F766E", "#14B8A6", "compass", "agent plan"),
  op("clock", "ai_tech", "تزامن لحظي", "Real-Time Sync", "#334155", "#38BDF8", "clock", "streaming live"),
  op("globe", "ai_tech", "إنترنت عالمي", "Global Web", "#1D4ED8", "#22D3EE", "globe", "worldwide"),

  // ===================== 6. NANO & PHYSICS (18) =====================
  custom("nanotube", "nano_physics", "أنبوب كربون نانوي", "Carbon Nanotube", "#06B6D4", "#0F172A", "CNT", "nano_tube", "nano graphene carbon"),
  custom("graphene", "nano_physics", "شبكة جرافين سداسية", "Graphene Sheet", "#0F766E", "#22D3EE", "GR", "nano_graphene", "2d material nano"),
  custom("nanobot", "nano_physics", "نانوبوت طبي دقيق", "Medical Nanobot", "#3B82F6", "#10B981", "NB", "nano_bot", "micro robot nano"),
  custom("qdot", "nano_physics", "نقطة كمومية (QDot)", "Quantum Dot", "#8B5CF6", "#22D3EE", "QD", "nano_dot", "semiconductor nano"),
  custom("blackhole", "nano_physics", "ثقب أسود وقرص تراكم", "Black Hole", "#F97316", "#09090B", "BH", "phys_blackhole", "gravity space einstein"),
  custom("prism", "nano_physics", "موشور انكسار الضوء", "Optical Prism", "#38BDF8", "#EC4899", "OPT", "phys_prism", "spectrum light"),
  custom("wave", "nano_physics", "موجة كمومية Ψ", "Quantum Wave Ψ", "#6366F1", "#22D3EE", "Ψ", "phys_wave", "schrodinger physics"),
  custom("magnet", "nano_physics", "مجال مغناطيسي", "Magnetic Field", "#DC2626", "#2563EB", "MAG", "phys_magnet", "electromagnetism"),
  custom("laser", "nano_physics", "شعاع ليزر دقيق", "Laser Beam", "#EF4444", "#FDE047", "LSR", "phys_laser", "optics photon"),
  custom("collider", "nano_physics", "مصادم جسيمات (CERN)", "Particle Collider", "#0EA5E9", "#8B5CF6", "LHC", "phys_collider", "higgs physics"),
  op("atom", "nano_physics", "الذرة ومدارات الإلكترون", "Atom & Orbits", "#0284C7", "#38BDF8", "atom", "quantum nuclear"),
  op("flask", "nano_physics", "كيمياء ومواد نانو", "Nano Chemistry", "#10B981", "#06B6D4", "flask", "materials lab"),
  op("microscope", "nano_physics", "مجهر إلكتروني (SEM)", "Electron Microscope", "#334155", "#0EA5E9", "microscope", "imaging nano"),
  op("sun_energy", "nano_physics", "إشعاع وفوتونات شمسية", "Solar Photons", "#EA580C", "#FACC15", "sun_energy", "energy physics"),
  op("scale", "nano_physics", "توازن وقوانين نيوتن", "Physical Balance", "#475569", "#D97706", "scale_balance", "mechanics"),
  op("clock_rel", "nano_physics", "النسبية وتمدد الزمن", "Time Dilation", "#4F46E5", "#60A5FA", "clock", "einstein"),
  op("layers_q", "nano_physics", "طبقات المواد الخارقة", "Metamaterials", "#0D9488", "#22D3EE", "layers", "nano"),
  op("bolt_plasma", "nano_physics", "طاقة البلازما", "Plasma Energy", "#A855F7", "#FDE047", "bolt", "fusion"),

  // ===================== 7. ECONOMY & FINANCE (14) =====================
  op("coins", "economy", "عملات وعوائد مالية", "Coins & Revenue", "#D97706", "#FACC15", "coins", "money profit"),
  op("bank", "economy", "بنك مركزي / خزينة", "Central Bank", "#1E293B", "#D4AF37", "bank", "reserve interest"),
  op("briefcase", "economy", "أعمال واستثمار", "Business & VC", "#475569", "#0EA5E9", "briefcase", "startup corporate"),
  op("chart_up", "economy", "سوق صاعد (Bull)", "Bull Market", "#10B981", "#059669", "chart_up", "stocks growth"),
  op("factory", "economy", "الإنتاج الصناعي", "Industrial Output", "#334155", "#F97316", "factory", "manufacturing gdp"),
  op("ship", "economy", "الشحن والتجارة العالمية", "Global Shipping", "#0284C7", "#1E3A8A", "ship", "supply chain"),
  op("wheat", "economy", "أسعار السلع والغذاء", "Commodities", "#CA8A04", "#65A30D", "wheat", "agriculture trade"),
  op("droplet", "economy", "النفط والطاقة", "Oil & Energy", "#111827", "#0EA5E9", "droplet", "crude brent"),
  op("skyline", "economy", "العقارات والأسواق", "Real Estate", "#1E293B", "#64748B", "city_skyline", "property"),
  custom("bull_up", "economy", "صعود مؤشر الأسهم", "Stock Surge", "#10B981", "#34D399", "IPO", "chart_kpi_up", "nasdaq sp500"),
  custom("bear_dn", "economy", "انكماش وتضخم", "Inflation Drop", "#EF4444", "#F87171", "CPI", "chart_kpi_down", "recession"),
  custom("candles_eco", "economy", "تداول العملات الفوركس", "Forex Trading", "#059669", "#EF4444", "FX", "chart_candles", "market"),
  custom("gold_bar", "economy", "سبائك الذهب", "Gold Reserve", "#D4AF37", "#B45309", "AU", "number_badge", "commodity"),
  custom("btc_idx", "economy", "مؤشر الأصول الرقمية", "Digital Assets", "#F59E0B", "#EA580C", "BTC", "number_badge", "crypto"),

  // ===================== 8. MEDICINE & BIO (14) =====================
  custom("ecg", "medicine", "تخطيط نبض القلب", "Heart ECG", "#EF4444", "#F43F5E", "ECG", "med_ecg", "cardiology health"),
  custom("virus", "medicine", "فيروس ومناعة", "Virus & Virology", "#DC2626", "#10B981", "VIR", "med_virus", "pandemic immune"),
  custom("vaccine", "medicine", "لقاح وحقنة طبية", "Vaccine", "#0EA5E9", "#10B981", "VAC", "med_vaccine", "mrna dose"),
  custom("pill", "medicine", "كبسولة ودواء", "Pharmacology", "#3B82F6", "#EF4444", "RX", "med_pill", "medicine drug"),
  custom("crispr", "medicine", "تعديل جيني CRISPR", "CRISPR Editing", "#8B5CF6", "#10B981", "DNA", "med_crispr", "genetics gene"),
  custom("antibody", "medicine", "أجسام مضادة", "Antibody Y", "#10B981", "#0EA5E9", "IgG", "med_antibody", "immunology"),
  op("dna", "medicine", "الحمض النووي DNA", "DNA Helix", "#0F766E", "#10B981", "dna", "biology genetics"),
  op("heart", "medicine", "القلب والأوعية", "Cardiology", "#E11D48", "#FB7185", "heart_pulse", "health"),
  op("stethoscope", "medicine", "سماعة طبيب", "Diagnostics", "#0284C7", "#334155", "stethoscope", "clinic doctor"),
  op("microscope_m", "medicine", "مختبر التحاليل", "Pathology Lab", "#4F46E5", "#38BDF8", "microscope", "research"),
  op("flask_m", "medicine", "عقاقير وأبحاث", "Clinical Lab", "#0D9488", "#22D3EE", "flask", "chemistry"),
  op("brain_m", "medicine", "الأعصاب والدماغ", "Neurology", "#7C3AED", "#EC4899", "brain", "psychology"),
  op("leaf_m", "medicine", "الطب الطبيعي والتغذية", "Nutrition", "#16A34A", "#84CC16", "leaf", "organic"),
  op("shield_m", "medicine", "الوقاية والمناعة", "Immunity Shield", "#059669", "#34D399", "shield_check", "health"),

  // ===================== 9. ALL DOMAINS (18) =====================
  op("gavel", "all_domains", "القانون والقضاء", "Law & Justice", "#78350F", "#D97706", "gavel", "court"),
  op("scale_j", "all_domains", "العدالة والتشريع", "Scale of Justice", "#1E293B", "#D4AF37", "scale_balance", "law"),
  op("grad", "all_domains", "التعليم والجامعات", "Education", "#1D4ED8", "#60A5FA", "graduation_cap", "school"),
  op("book", "all_domains", "الأدب والكتب", "Literature", "#9A3412", "#F59E0B", "book", "reading"),
  op("palette", "all_domains", "الفنون والتصميم", "Fine Arts", "#EC4899", "#8B5CF6", "palette", "creative"),
  op("music", "all_domains", "الموسيقى والصوت", "Music", "#7C3AED", "#38BDF8", "music_note", "audio"),
  op("trophy", "all_domains", "الرياضة والبطولات", "Sports", "#D97706", "#FACC15", "trophy", "championship"),
  op("plane", "all_domains", "الطيران والسفر", "Aviation", "#0284C7", "#38BDF8", "plane", "travel"),
  op("train", "all_domains", "القطارات والنقل", "Rail Transit", "#334155", "#0EA5E9", "train", "transport"),
  op("car", "all_domains", "السيارات والتنقل", "Automotive", "#DC2626", "#18181B", "car_sedan", "vehicle"),
  op("mountain", "all_domains", "الجغرافيا والطبيعة", "Geography", "#0F766E", "#64748B", "mountain", "nature"),
  op("home", "all_domains", "العمارة والإسكان", "Architecture", "#475569", "#D96B43", "home_building", "building"),
  op("wrench", "all_domains", "الهندسة والصيانة", "Engineering", "#334155", "#F59E0B", "wrench", "mechanical"),
  op("hammer", "all_domains", "البناء والتشييد", "Construction", "#B45309", "#1E293B", "hammer", "infrastructure"),
  op("flag", "all_domains", "السياسة والدول", "Geopolitics", "#1E3A8A", "#DC2626", "flag_banner", "diplomacy"),
  op("utensils", "all_domains", "الطهي والضيافة", "Culinary", "#EA580C", "#F59E0B", "utensils", "food"),
  op("apple_f", "all_domains", "الزراعة والغذاء", "Food Security", "#16A34A", "#FACC15", "apple_fruit", "health"),
  op("users_d", "all_domains", "المجتمع والديموغرافيا", "Society", "#4F46E5", "#22D3EE", "users", "population"),

  // ===================== 10. CITIES & CAPITALS (32) =====================
  city("mecca", "مكة المكرمة", "Mecca", "#18181B", "#D4AF37", "MKK", "kaaba", "saudi islam"),
  city("medina", "المدينة المنورة", "Medina", "#047857", "#D4AF37", "MED", "dome", "saudi islam"),
  city("riyadh", "الرياض", "Riyadh", "#006C35", "#38BDF8", "RUH", "kingdom", "saudi capital"),
  city("cairo", "القاهرة", "Cairo", "#C2410C", "#D4AF37", "CAI", "pyramid", "egypt capital"),
  city("dubai", "دبي", "Dubai", "#0EA5E9", "#D4AF37", "DXB", "burj", "uae skyscraper"),
  city("abudhabi", "أبوظبي", "Abu Dhabi", "#0F766E", "#F59E0B", "AUH", "dome", "uae capital"),
  city("doha", "الدوحة", "Doha", "#8A1538", "#F8FAFC", "DOH", "tower", "qatar capital"),
  city("casablanca", "الدار البيضاء", "Casablanca", "#0369A1", "#C2410C", "CMN", "tower", "morocco"),
  city("algiers", "الجزائر العاصمة", "Algiers", "#006233", "#D21034", "ALG", "monument", "algeria capital"),
  city("tunis", "تونس العاصمة", "Tunis", "#E70013", "#FFFFFF", "TUN", "dome", "tunisia capital"),
  city("amman", "عمّان", "Amman", "#0F766E", "#DC2626", "AMM", "arch", "jordan capital"),
  city("beirut", "بيروت", "Beirut", "#0284C7", "#16A34A", "BEY", "tower", "lebanon capital"),
  city("baghdad", "بغداد", "Baghdad", "#1E293B", "#D97706", "BGW", "dome", "iraq capital"),
  city("damascus", "دمشق", "Damascus", "#065F46", "#D97706", "DAM", "dome", "syria capital"),
  city("jerusalem", "القدس", "Jerusalem", "#D4AF37", "#0369A1", "JRS", "dome", "palestine"),
  city("kuwait", "الكويت", "Kuwait City", "#007A3D", "#0EA5E9", "KWI", "spheres", "kuwait capital"),
  city("muscat", "مسقط", "Muscat", "#B91C1C", "#059669", "MCT", "dome", "oman capital"),
  city("london", "لندن", "London", "#1E3A8A", "#DC2626", "LON", "bigben", "uk capital"),
  city("paris", "باريس", "Paris", "#1D4ED8", "#E11D48", "PAR", "eiffel", "france capital"),
  city("berlin", "برلين", "Berlin", "#18181B", "#F59E0B", "BER", "arch", "germany capital"),
  city("rome", "روما", "Rome", "#15803D", "#DC2626", "ROM", "arch", "italy capital"),
  city("madrid", "مدريد", "Madrid", "#C60B1E", "#FFC400", "MAD", "tower", "spain capital"),
  city("geneva", "جنيف", "Geneva", "#DC2626", "#FFFFFF", "GVA", "tower", "swiss un"),
  city("brussels", "بروكسل", "Brussels", "#1E3A8A", "#FACC15", "BRU", "spheres", "belgium eu"),
  city("istanbul", "إسطنبول", "Istanbul", "#DC2626", "#0EA5E9", "IST", "dome", "turkey"),
  city("moscow", "موسكو", "Moscow", "#B91C1C", "#1D4ED8", "MOW", "dome", "russia capital"),
  city("tokyo", "طوكيو", "Tokyo", "#E11D48", "#18181B", "TYO", "tower", "japan capital"),
  city("seoul", "سيول", "Seoul", "#0047A0", "#CD2E3A", "SEL", "tower", "korea capital"),
  city("beijing", "بكين", "Beijing", "#DE2910", "#FFDE00", "PEK", "arch", "china capital"),
  city("singapore", "سنغافورة", "Singapore", "#EF3340", "#0EA5E9", "SIN", "burj", "asia hub"),
  city("nyc", "نيويورك", "New York", "#1E293B", "#38BDF8", "NYC", "burj", "usa finance"),
  city("sf", "سان فرانسيسكو", "San Francisco", "#EA580C", "#0284C7", "SFO", "bridge", "usa tech silicon"),

  // ===================== 11. CONTINENTS & REGIONS (12) =====================
  cont("asia", "قارة آسيا", "Asia", "#E11D48", "#F59E0B", "AS", "continent"),
  cont("africa", "قارة إفريقيا", "Africa", "#16A34A", "#FACC15", "AF", "continent"),
  cont("europe", "قارة أوروبا", "Europe", "#1D4ED8", "#60A5FA", "EU", "continent"),
  cont("north_america", "أمريكا الشمالية", "North America", "#0284C7", "#6366F1", "NA", "continent"),
  cont("south_america", "أمريكا الجنوبية", "South America", "#059669", "#F59E0B", "SA", "continent"),
  cont("oceania", "أوقيانوسيا / أستراليا", "Oceania", "#0891B2", "#34D399", "OC", "continent"),
  cont("antarctica", "القارة القطبية الجنوبية", "Antarctica", "#38BDF8", "#E2E8F0", "AQ", "continent"),
  cont("mena", "الشرق الأوسط وشمال إفريقيا", "MENA Region", "#006C35", "#D4AF37", "MN", "arab region"),
  cont("gcc", "دول الخليج العربي", "Gulf (GCC)", "#0F766E", "#0EA5E9", "GCC", "region"),
  cont("mediterranean", "حوض المتوسط", "Mediterranean", "#0369A1", "#F59E0B", "MED", "sea region"),
  cont("east_asia", "شرق آسيا", "East Asia", "#DC2626", "#38BDF8", "EA", "region"),
  cont("world", "العالم أجمع", "Planet Earth", "#1D4ED8", "#10B981", "GLB", "global earth"),

  // ===================== 12. ANIMALS (24) =====================
  ani("lion", "الأسد", "Lion", "#D97706", "#78350F", "LN", "king wild"),
  ani("eagle", "النسر", "Eagle", "#334155", "#D4AF37", "EG", "bird sky"),
  ani("falcon", "الصقر", "Falcon", "#78350F", "#F59E0B", "FL", "arab bird"),
  ani("wolf", "الذئب", "Wolf", "#475569", "#0EA5E9", "WF", "wild pack"),
  ani("whale", "الحوت", "Whale", "#0284C7", "#1E3A8A", "WH", "ocean giant"),
  ani("dolphin", "الدلفين", "Dolphin", "#06B6D4", "#3B82F6", "DL", "sea smart"),
  ani("shark", "القرش", "Shark", "#334155", "#0EA5E9", "SH", "ocean predator"),
  ani("horse", "الحصان العربي", "Arabian Horse", "#92400E", "#D97706", "HR", "fast noble"),
  ani("camel", "الجمل", "Camel", "#B45309", "#F59E0B", "CM", "desert ship"),
  ani("elephant", "الفيل", "Elephant", "#64748B", "#94A3B8", "EL", "giant memory"),
  ani("tiger", "النمر", "Tiger", "#EA580C", "#18181B", "TG", "wild stripe"),
  ani("panda", "الباندا", "Panda", "#18181B", "#F4F4F5", "PD", "china bamboo"),
  ani("owl", "البومة (الحكمة)", "Owl", "#6B4F35", "#D97706", "OW", "wisdom night"),
  ani("phoenix", "العنقاء (الفينيق)", "Phoenix", "#DC2626", "#FACC15", "PX", "myth rebirth"),
  ani("bee", "النحلة", "Bee", "#FACC15", "#18181B", "BE", "work honey"),
  ani("butterfly", "الفراشة", "Butterfly", "#EC4899", "#8B5CF6", "BF", "transform"),
  ani("turtle", "السلحفاة البحرية", "Sea Turtle", "#059669", "#0D9488", "TR", "slow ocean"),
  ani("penguin", "البطريق", "Penguin", "#0F172A", "#38BDF8", "PG", "arctic ice"),
  ani("fox", "الثعلب", "Fox", "#EA580C", "#FDE68A", "FX", "clever wild"),
  ani("deer", "الغزال", "Deer", "#B45309", "#16A34A", "DR", "forest grace"),
  ani("cobra", "الكوبرا", "Cobra", "#15803D", "#FACC15", "CB", "snake desert"),
  ani("octopus", "الأخطبوط", "Octopus", "#7C3AED", "#EC4899", "OC", "sea smart"),
  ani("bear", "الدب", "Bear", "#78350F", "#334155", "BR", "strong market"),
  ani("giraffe", "الزرافة", "Giraffe", "#D97706", "#FEF08A", "GF", "africa tall"),

  // ===================== 13. HUMANS & ROLES (24) =====================
  hum("scientist", "عالِم وباحث", "Scientist", "#0284C7", "#22D3EE", "SC", "glasses", "lab research"),
  hum("doctor", "طبيب وجرّاح", "Doctor", "#0F766E", "#EF4444", "DR", "medical", "hospital health"),
  hum("engineer", "مهندس", "Engineer", "#D97706", "#334155", "EN", "hardhat", "build tech"),
  hum("astronaut", "رائد فضاء", "Astronaut", "#1E3A8A", "#38BDF8", "AS", "helmet", "nasa space"),
  hum("developer", "مبرمج ومطور", "Developer", "#4F46E5", "#10B981", "DV", "headset", "coding ai"),
  hum("teacher", "معلم وأستاذ", "Teacher", "#0369A1", "#F59E0B", "TC", "grad", "school education"),
  hum("journalist", "صحفي ومذيع", "Journalist", "#DC2626", "#1E293B", "JR", "mic", "media news"),
  hum("judge", "قاضٍ وحقوقي", "Judge", "#18181B", "#D4AF37", "JG", "crown", "law court"),
  hum("pilot", "طيار وقبطان", "Pilot", "#1E3A8A", "#FACC15", "PL", "cap", "aviation"),
  hum("chef", "طاهٍ / شيف", "Chef", "#EA580C", "#F8FAFC", "CF", "chefhat", "food kitchen"),
  hum("farmer", "مزارع وفلاح", "Farmer", "#16A34A", "#CA8A04", "FM", "hat", "agriculture"),
  hum("athlete", "رياضي وبطل", "Athlete", "#E11D48", "#FACC15", "AT", "headband", "sports"),
  hum("artist", "فنان ورسام", "Artist", "#EC4899", "#8B5CF6", "AR", "beret", "painting"),
  hum("musician", "موسيقي", "Musician", "#7C3AED", "#38BDF8", "MU", "headset", "music"),
  hum("architect", "مهندس معماري", "Architect", "#475569", "#D96B43", "AC", "glasses", "design"),
  hum("trader", "رجل أعمال / متداول", "Executive / Trader", "#0F172A", "#10B981", "EX", "tie", "finance ceo"),
  hum("student", "طالب علم", "Student", "#2563EB", "#60A5FA", "ST", "grad", "university"),
  hum("child", "طفل", "Child", "#F472B6", "#38BDF8", "CH", "kid", "kids youth"),
  hum("elder", "كبير سن / حكيم", "Elder / Wise", "#64748B", "#D97706", "EL", "glasses", "senior wisdom"),
  hum("family", "أسرة وعائلة", "Family", "#059669", "#F59E0B", "FM", "group", "home"),
  hum("team", "فريق عمل", "Team / Crew", "#4F46E5", "#22D3EE", "TM", "group", "collab"),
  hum("diplomat", "دبلوماسي", "Diplomat", "#1E3A8A", "#D4AF37", "DP", "tie", "un politics"),
  hum("explorer", "مستكشف ورحالة", "Explorer", "#B45309", "#0F766E", "XP", "hat", "adventure"),
  hum("firefighter", "منقذ وإطفائي", "Firefighter", "#DC2626", "#FACC15", "FF", "hardhat", "rescue"),
];

const FONT_SANS = `"IBM Plex Sans Arabic", "Outfit", "Cairo", system-ui, sans-serif`;
const FONT_MONO = `"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace`;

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

/**
 * Draws any icon from the Universal Icon Atlas in museum-grade vector Canvas 2D quality
 * across 4 presentation styles (Opus 3D Ceramic, Gemini Carbon Glass, Astra Minimal, Editorial Seal).
 */
export function drawUniversalIcon(
  ctx: CanvasRenderingContext2D,
  item: UniversalIconItem,
  cx: number,
  cy: number,
  size: number,
  styleMode: IconPresentationStyle = "ceramic_3d"
) {
  ctx.save();
  ctx.translate(cx, cy);

  const isDarkTile = styleMode === "glass_carbon";
  const r = size * 0.44;
  const box = size * 0.86;
  const rad = box * 0.27;

  // Background pedestal/tile based on presentation style
  if (styleMode === "ceramic_3d") {
    const lip = Math.max(2.5, size * 0.045);
    ctx.shadowColor = "rgba(15, 23, 42, 0.24)";
    ctx.shadowBlur = size * 0.14;
    ctx.shadowOffsetY = size * 0.06;
    rr(ctx, -box / 2, -box / 2 + lip, box, box, rad);
    ctx.fillStyle = "#D4CFC5";
    ctx.fill();
    ctx.shadowColor = "transparent";

    rr(ctx, -box / 2, -box / 2, box, box, rad);
    const g = ctx.createLinearGradient(0, -box / 2, 0, box / 2);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(1, "#F3EFE8");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "rgba(24,24,27,0.08)";
    ctx.lineWidth = Math.max(1, size * 0.014);
    ctx.stroke();
  } else if (styleMode === "glass_carbon") {
    rr(ctx, -box / 2, -box / 2, box, box, rad);
    const g = ctx.createLinearGradient(-box / 2, -box / 2, box / 2, box / 2);
    g.addColorStop(0, "#1E2538");
    g.addColorStop(1, "#0B0E17");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = `${item.primary}99`;
    ctx.lineWidth = Math.max(1.2, size * 0.02);
    ctx.stroke();
  } else if (styleMode === "astra_minimal") {
    rr(ctx, -box / 2, -box / 2, box, box, rad);
    ctx.fillStyle = "#F7FAFC";
    ctx.fill();
    ctx.strokeStyle = `${item.primary}44`;
    ctx.lineWidth = Math.max(1, size * 0.016);
    ctx.stroke();
  } else {
    // Editorial seal
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = "#FAF7F2";
    ctx.fill();
    ctx.strokeStyle = item.primary;
    ctx.lineWidth = Math.max(1.8, size * 0.026);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.87, 0, Math.PI * 2);
    ctx.strokeStyle = `${item.secondary}66`;
    ctx.lineWidth = Math.max(1, size * 0.012);
    ctx.stroke();
  }

  const fg = isDarkTile ? "#F8FAFC" : item.primary;
  const fg2 = isDarkTile ? "#93C5FD" : item.secondary;
  const s = size * 0.56;

  switch (item.renderKind) {
    case "opus":
      if (item.opusKind) {
        drawOpusVectorIcon(ctx, item.opusKind, 0, 0, s * 1.15, fg, fg2, `${item.primary}22`);
      }
      break;

    case "mark_astra":
    case "mark_openai": {
      const isAstra = item.renderKind === "mark_astra";
      ctx.strokeStyle = isAstra ? "#10A37F" : fg;
      ctx.lineWidth = Math.max(1.6, s * 0.068);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.17, s * 0.15, s * 0.27, 0.34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (isAstra) {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = "#10A37F";
        ctx.fill();
      }
      break;
    }

    case "mark_gemini": {
      const ro = s * 0.46;
      const rc = s * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -ro);
      ctx.quadraticCurveTo(rc, -rc, ro, 0);
      ctx.quadraticCurveTo(rc, rc, 0, ro);
      ctx.quadraticCurveTo(-rc, rc, -ro, 0);
      ctx.quadraticCurveTo(-rc, -rc, 0, -ro);
      ctx.closePath();
      const gg = ctx.createLinearGradient(-ro, -ro, ro, ro);
      gg.addColorStop(0, "#22D3EE");
      gg.addColorStop(0.5, "#4285F4");
      gg.addColorStop(1, "#A855F7");
      ctx.fillStyle = gg;
      ctx.fill();
      break;
    }

    case "mark_claude": {
      ctx.strokeStyle = "#D96B43";
      ctx.lineWidth = Math.max(2, s * 0.085);
      ctx.lineCap = "round";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.12;
        const len = s * (i % 2 === 0 ? 0.44 : 0.29);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.stroke();
      }
      break;
    }

    case "brand_mark": {
      // Distinctive vector shapes for iconic brands & apps
      const v = item.variant;
      if (v === "ms_grid") {
        const cols = ["#F25022", "#7FBA00", "#00A4EF", "#FFB900"];
        const q = s * 0.36;
        const g = s * 0.06;
        [
          [-q - g / 2, -q - g / 2],
          [g / 2, -q - g / 2],
          [-q - g / 2, g / 2],
          [g / 2, g / 2],
        ].forEach(([qx, qy], idx) => {
          ctx.fillStyle = cols[idx];
          ctx.fillRect(qx, qy, q, q);
        });
      } else if (v === "meta_inf") {
        ctx.strokeStyle = "#0668E1";
        ctx.lineWidth = Math.max(2.5, s * 0.11);
        ctx.beginPath();
        ctx.ellipse(-s * 0.2, 0, s * 0.24, s * 0.19, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(s * 0.2, 0, s * 0.24, s * 0.19, -0.35, 0, Math.PI * 2);
        ctx.stroke();
      } else if (v === "mc_rings") {
        ctx.fillStyle = "#EB001B";
        ctx.beginPath();
        ctx.arc(-s * 0.16, 0, s * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(247, 158, 27, 0.88)";
        ctx.beginPath();
        ctx.arc(s * 0.16, 0, s * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === "yt_play") {
        rr(ctx, -s * 0.44, -s * 0.31, s * 0.88, s * 0.62, s * 0.16);
        ctx.fillStyle = "#FF0000";
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.moveTo(-s * 0.12, -s * 0.17);
        ctx.lineTo(s * 0.22, 0);
        ctx.lineTo(-s * 0.12, s * 0.17);
        ctx.closePath();
        ctx.fill();
      } else if (v === "spotify_waves") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = "#1DB954";
        ctx.fill();
        ctx.strokeStyle = "#111827";
        ctx.lineCap = "round";
        [0.14, 0.0, -0.14].forEach((dy, i) => {
          ctx.lineWidth = Math.max(1.8, s * (0.075 - i * 0.01));
          ctx.beginPath();
          ctx.arc(0, s * (0.28 + dy * 0.25), s * (0.34 - i * 0.07), -Math.PI * 0.72, -Math.PI * 0.28);
          ctx.stroke();
        });
      } else if (v === "figma_dots") {
        const cols = ["#F24E1E", "#FF7262", "#A259FF", "#1ABCFE", "#0ACF83"];
        [
          [-s * 0.14, -s * 0.28],
          [s * 0.14, -s * 0.28],
          [-s * 0.14, 0],
          [s * 0.14, 0],
          [-s * 0.14, s * 0.28],
        ].forEach(([dx, dy], i) => {
          ctx.fillStyle = cols[i];
          ctx.beginPath();
          ctx.arc(dx, dy, s * 0.135, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (v === "openai_knot") {
        ctx.strokeStyle = "#10A37F";
        ctx.lineWidth = Math.max(1.8, s * 0.068);
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.17, s * 0.15, s * 0.27, 0.34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (v === "claude_spark") {
        ctx.strokeStyle = "#D96B43";
        ctx.lineWidth = Math.max(2, s * 0.085);
        ctx.lineCap = "round";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + 0.12;
          const len = s * (i % 2 === 0 ? 0.44 : 0.29);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
          ctx.stroke();
        }
      } else if (v === "gemini_star") {
        const ro = s * 0.46;
        const rc = s * 0.1;
        ctx.beginPath();
        ctx.moveTo(0, -ro);
        ctx.quadraticCurveTo(rc, -rc, ro, 0);
        ctx.quadraticCurveTo(rc, rc, 0, ro);
        ctx.quadraticCurveTo(-rc, rc, -ro, 0);
        ctx.quadraticCurveTo(-rc, -rc, 0, -ro);
        ctx.closePath();
        const gg = ctx.createLinearGradient(-ro, -ro, ro, ro);
        gg.addColorStop(0, "#22D3EE");
        gg.addColorStop(0.5, "#4285F4");
        gg.addColorStop(1, "#A855F7");
        ctx.fillStyle = gg;
        ctx.fill();
      } else if (v === "chrome_ring") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = "#EA4335";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s * 0.42, -0.3, Math.PI * 0.65);
        ctx.closePath();
        ctx.fillStyle = "#FBBC05";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s * 0.42, Math.PI * 0.65, Math.PI * 1.4);
        ctx.closePath();
        ctx.fillStyle = "#34A853";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.19, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = "#4285F4";
        ctx.fill();
      } else if (v === "adi_bars") {
        ctx.fillStyle = isDarkTile ? "#F8FAFC" : "#111827";
        [0, 1, 2].forEach((i) => {
          ctx.save();
          ctx.translate(-s * 0.22 + i * s * 0.22, s * 0.26);
          ctx.rotate(-0.48);
          ctx.fillRect(-s * 0.06, -s * (0.24 + i * 0.16), s * 0.13, s * (0.24 + i * 0.16));
          ctx.restore();
        });
      } else if (v === "bmw_quad") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = "#18181B";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s * 0.3, -Math.PI, -Math.PI / 2);
        ctx.closePath();
        ctx.fillStyle = "#0066B1";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s * 0.3, 0, Math.PI / 2);
        ctx.closePath();
        ctx.fillStyle = "#0066B1";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s * 0.3, -Math.PI / 2, 0);
        ctx.closePath();
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, s * 0.3, Math.PI / 2, Math.PI);
        ctx.closePath();
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      } else {
        // Sleek geometric brand monogram badge with accent corner bar
        rr(ctx, -s * 0.44, -s * 0.44, s * 0.88, s * 0.88, s * 0.22);
        ctx.fillStyle = item.primary;
        ctx.fill();
        ctx.fillStyle = item.secondary;
        ctx.fillRect(-s * 0.28, s * 0.28, s * 0.56, s * 0.08);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `900 ${Math.round(s * (item.code.length > 2 ? 0.34 : 0.46))}px ${FONT_SANS}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.code.slice(0, 3), 0, -s * 0.02);
      }
      break;
    }

    case "org_seal": {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = `${item.primary}18`;
      ctx.fill();
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(1.8, s * 0.055);
      ctx.stroke();

      // Laurel wreath side ticks
      ctx.strokeStyle = item.secondary === "#FFFFFF" ? item.primary : item.secondary;
      ctx.lineWidth = Math.max(1.3, s * 0.036);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.37, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.37, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();

      ctx.fillStyle = isDarkTile ? "#F8FAFC" : item.primary;
      ctx.font = `900 ${Math.round(s * (item.code.length >= 4 ? 0.24 : 0.3))}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.code, 0, 1);
      break;
    }

    case "chart_area":
    case "chart_line": {
      const pts = [
        [-0.42, 0.26],
        [-0.18, 0.08],
        [0.02, 0.16],
        [0.24, -0.14],
        [0.42, -0.32],
      ];
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
      pts.slice(1).forEach(([x, y]) => ctx.lineTo(x * s, y * s));
      if (item.renderKind === "chart_area") {
        ctx.lineTo(0.42 * s, 0.36 * s);
        ctx.lineTo(-0.42 * s, 0.36 * s);
        ctx.closePath();
        ctx.fillStyle = `${item.primary}38`;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
        pts.slice(1).forEach(([x, y]) => ctx.lineTo(x * s, y * s));
      }
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(2, s * 0.075);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0.42 * s, -0.32 * s, s * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.stroke();
      break;
    }

    case "chart_candles": {
      const cs = [
        { x: -0.3, o: 0.22, c: -0.02, up: true },
        { x: -0.1, o: -0.04, c: 0.12, up: false },
        { x: 0.1, o: 0.1, c: -0.22, up: true },
        { x: 0.3, o: -0.12, c: -0.34, up: true },
      ];
      cs.forEach((b) => {
        const col = b.up ? "#10B981" : "#EF4444";
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(1.5, s * 0.04);
        ctx.beginPath();
        ctx.moveTo(b.x * s, (Math.min(b.o, b.c) - 0.1) * s);
        ctx.lineTo(b.x * s, (Math.max(b.o, b.c) + 0.1) * s);
        ctx.stroke();
        ctx.fillStyle = col;
        const y1 = Math.min(b.o, b.c) * s;
        const h = Math.max(s * 0.08, Math.abs(b.o - b.c) * s);
        ctx.fillRect(b.x * s - s * 0.06, y1, s * 0.12, h);
      });
      break;
    }

    case "chart_ring":
    case "chart_donut": {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
      ctx.strokeStyle = `${item.primary}2A`;
      ctx.lineWidth = s * 0.13;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.45);
      ctx.strokeStyle = item.primary;
      ctx.lineCap = "round";
      ctx.stroke();
      if (item.renderKind === "chart_donut") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.36, Math.PI * 0.98, Math.PI * 1.42);
        ctx.strokeStyle = item.secondary;
        ctx.stroke();
      } else {
        ctx.fillStyle = fg;
        ctx.font = `900 ${Math.round(s * 0.24)}px ${FONT_MONO}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.code, 0, 1);
      }
      break;
    }

    case "chart_gauge": {
      ctx.beginPath();
      ctx.arc(0, s * 0.12, s * 0.38, Math.PI, Math.PI * 2);
      ctx.strokeStyle = `${item.primary}30`;
      ctx.lineWidth = s * 0.12;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.12, s * 0.38, Math.PI, Math.PI * 1.72);
      ctx.strokeStyle = item.primary;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.strokeStyle = isDarkTile ? "#FFFFFF" : "#18181B";
      ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.12);
      ctx.lineTo(s * 0.22, -s * 0.12);
      ctx.stroke();
      break;
    }

    case "chart_bars": {
      [0.34, 0.56, 0.8, 0.64].forEach((hv, i) => {
        ctx.fillStyle = i === 2 ? item.primary : `${item.primary}88`;
        rr(ctx, (-0.42 + i * 0.22) * s, (0.38 - hv * 0.72) * s, 0.16 * s, hv * 0.72 * s, s * 0.04);
        ctx.fill();
      });
      break;
    }

    case "chart_hbar": {
      [0.82, 0.6, 0.42].forEach((wv, i) => {
        ctx.fillStyle = i === 0 ? item.primary : `${item.primary}88`;
        rr(ctx, -0.4 * s, (-0.28 + i * 0.24) * s, wv * s, 0.14 * s, s * 0.06);
        ctx.fill();
      });
      break;
    }

    case "chart_funnel": {
      [
        { y: -0.34, w: 0.82, col: item.primary },
        { y: -0.06, w: 0.58, col: item.secondary },
        { y: 0.22, w: 0.34, col: "#10B981" },
      ].forEach((l) => {
        ctx.fillStyle = l.col;
        rr(ctx, (-l.w / 2) * s, l.y * s, l.w * s, 0.2 * s, s * 0.05);
        ctx.fill();
      });
      break;
    }

    case "chart_scatter": {
      [
        [-0.3, 0.2],
        [-0.14, 0.08],
        [0.02, 0.14],
        [0.12, -0.14],
        [0.28, -0.26],
        [0.34, -0.05],
      ].forEach(([dx, dy], i) => {
        ctx.fillStyle = i % 2 === 0 ? item.primary : item.secondary;
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case "chart_bell": {
      ctx.beginPath();
      ctx.moveTo(-0.44 * s, 0.32 * s);
      ctx.bezierCurveTo(-0.18 * s, 0.32 * s, -0.16 * s, -0.34 * s, 0, -0.34 * s);
      ctx.bezierCurveTo(0.16 * s, -0.34 * s, 0.18 * s, 0.32 * s, 0.44 * s, 0.32 * s);
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(2, s * 0.075);
      ctx.stroke();
      ctx.lineTo(-0.44 * s, 0.32 * s);
      ctx.fillStyle = `${item.primary}30`;
      ctx.fill();
      break;
    }

    case "chart_radar": {
      const n = 5;
      ctx.strokeStyle = `${item.primary}55`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * s * 0.4;
        const py = Math.sin(a) * s * 0.4;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath();
      [0.36, 0.28, 0.38, 0.22, 0.3].forEach((rv, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * s * rv;
        const py = Math.sin(a) * s * rv;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = `${item.primary}40`;
      ctx.fill();
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = 2;
      ctx.stroke();
      break;
    }

    case "chart_kpi_up":
    case "chart_kpi_down": {
      const up = item.renderKind === "chart_kpi_up";
      ctx.fillStyle = up ? "#10B981" : "#EF4444";
      ctx.beginPath();
      ctx.moveTo(0, (up ? -0.34 : 0.34) * s);
      ctx.lineTo(0.28 * s, (up ? 0.04 : -0.04) * s);
      ctx.lineTo(-0.28 * s, (up ? 0.04 : -0.04) * s);
      ctx.closePath();
      ctx.fill();
      ctx.font = `900 ${Math.round(s * 0.24)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.code, 0, (up ? 0.26 : -0.24) * s);
      break;
    }

    case "number_badge": {
      ctx.fillStyle = isDarkTile ? "#FFFFFF" : item.primary;
      ctx.font = `900 ${Math.round(s * (item.code.length >= 4 ? 0.32 : item.code.length >= 3 ? 0.4 : 0.56))}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.code, 0, 1);
      break;
    }

    case "nano_tube":
    case "nano_graphene":
    case "nano_dot":
    case "nano_bot": {
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(1.6, s * 0.05);
      // Hexagonal molecular lattice
      const hex = (hx: number, hy: number, hr: number) => {
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = hx + Math.cos(a) * hr;
          const py = hy + Math.sin(a) * hr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      };
      if (item.renderKind === "nano_dot") {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = `${item.primary}44`;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = fg;
        ctx.fill();
        ctx.strokeStyle = fg2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        hex(0, 0, s * 0.22);
        hex(-s * 0.28, 0, s * 0.14);
        hex(s * 0.28, 0, s * 0.14);
      }
      break;
    }

    case "phys_blackhole": {
      ctx.strokeStyle = "#F97316";
      ctx.lineWidth = Math.max(2, s * 0.09);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.44, s * 0.14, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = "#09090B";
      ctx.fill();
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = Math.max(1.2, s * 0.03);
      ctx.stroke();
      break;
    }

    case "phys_prism": {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.36);
      ctx.lineTo(s * 0.36, s * 0.3);
      ctx.lineTo(-s * 0.36, s * 0.3);
      ctx.closePath();
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(2, s * 0.055);
      ctx.stroke();
      ["#EF4444", "#F59E0B", "#10B981", "#3B82F6"].forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s * 0.14, -s * 0.04 + i * s * 0.06);
        ctx.lineTo(s * 0.46, -s * 0.1 + i * s * 0.11);
        ctx.stroke();
      });
      break;
    }

    case "phys_wave": {
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(2, s * 0.075);
      ctx.beginPath();
      for (let x = -0.44; x <= 0.44; x += 0.04) {
        const y = Math.sin(x * 16) * 0.28 * Math.cos(x * 2);
        if (x === -0.44) ctx.moveTo(x * s, y * s);
        else ctx.lineTo(x * s, y * s);
      }
      ctx.stroke();
      break;
    }

    case "phys_magnet": {
      ctx.strokeStyle = "#DC2626";
      ctx.lineWidth = Math.max(3, s * 0.14);
      ctx.beginPath();
      ctx.arc(0, -s * 0.05, s * 0.28, 0, Math.PI, false);
      ctx.stroke();
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(-s * 0.35, -s * 0.32, s * 0.14, s * 0.28);
      ctx.fillStyle = "#2563EB";
      ctx.fillRect(s * 0.21, -s * 0.32, s * 0.14, s * 0.28);
      break;
    }

    case "phys_laser": {
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = Math.max(2.5, s * 0.09);
      ctx.beginPath();
      ctx.moveTo(-s * 0.44, 0);
      ctx.lineTo(s * 0.44, 0);
      ctx.stroke();
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "phys_collider": {
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(1.8, s * 0.055);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.42, s * 0.22, 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.42, s * 0.22, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = fg2;
      ctx.fill();
      break;
    }

    case "med_ecg": {
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = Math.max(2, s * 0.075);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-0.44 * s, 0);
      ctx.lineTo(-0.2 * s, 0);
      ctx.lineTo(-0.1 * s, -0.32 * s);
      ctx.lineTo(0.05 * s, 0.3 * s);
      ctx.lineTo(0.16 * s, -0.1 * s);
      ctx.lineTo(0.24 * s, 0);
      ctx.lineTo(0.44 * s, 0);
      ctx.stroke();
      break;
    }

    case "med_virus": {
      ctx.fillStyle = `${item.primary}30`;
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * s * 0.24, Math.sin(a) * s * 0.24);
        ctx.lineTo(Math.cos(a) * s * 0.4, Math.sin(a) * s * 0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42, s * 0.05, 0, Math.PI * 2);
        ctx.fillStyle = item.primary;
        ctx.fill();
      }
      break;
    }

    case "med_pill": {
      ctx.save();
      ctx.rotate(-0.6);
      rr(ctx, -s * 0.4, -s * 0.18, s * 0.8, s * 0.36, s * 0.18);
      ctx.fillStyle = item.primary;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = item.secondary;
      ctx.fillRect(0, -s * 0.2, s * 0.45, s * 0.4);
      ctx.restore();
      ctx.restore();
      break;
    }

    case "med_vaccine":
    case "med_crispr":
    case "med_antibody": {
      ctx.strokeStyle = fg;
      ctx.lineWidth = Math.max(2.2, s * 0.08);
      ctx.lineCap = "round";
      if (item.renderKind === "med_antibody") {
        ctx.beginPath();
        ctx.moveTo(0, s * 0.38);
        ctx.lineTo(0, 0);
        ctx.lineTo(-s * 0.28, -s * 0.32);
        ctx.moveTo(0, 0);
        ctx.lineTo(s * 0.28, -s * 0.32);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-s * 0.32, s * 0.32);
        ctx.lineTo(s * 0.32, -s * 0.32);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-s * 0.18, -s * 0.18);
        ctx.lineTo(s * 0.18, s * 0.18);
        ctx.strokeStyle = item.secondary;
        ctx.stroke();
      }
      break;
    }

    case "city_landmark": {
      // Stylized architectural landmark silhouette + crisp IATA city code badge
      ctx.fillStyle = fg;
      const lv = item.variant;
      if (lv === "pyramid") {
        ctx.beginPath();
        ctx.moveTo(-s * 0.4, s * 0.16);
        ctx.lineTo(-s * 0.08, -s * 0.34);
        ctx.lineTo(s * 0.24, s * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = fg2;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.16);
        ctx.lineTo(s * 0.22, -s * 0.18);
        ctx.lineTo(s * 0.44, s * 0.16);
        ctx.closePath();
        ctx.fill();
      } else if (lv === "eiffel") {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.42);
        ctx.lineTo(s * 0.28, s * 0.18);
        ctx.lineTo(s * 0.14, s * 0.18);
        ctx.lineTo(0, -s * 0.02);
        ctx.lineTo(-s * 0.14, s * 0.18);
        ctx.lineTo(-s * 0.28, s * 0.18);
        ctx.closePath();
        ctx.fill();
      } else if (lv === "burj" || lv === "tower") {
        ctx.fillRect(-s * 0.06, -s * 0.42, s * 0.12, s * 0.6);
        ctx.fillRect(-s * 0.22, -s * 0.14, s * 0.14, s * 0.32);
        ctx.fillRect(s * 0.1, -s * 0.22, s * 0.14, s * 0.4);
      } else if (lv === "kaaba") {
        ctx.fillRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.46);
        ctx.fillStyle = "#D4AF37";
        ctx.fillRect(-s * 0.28, -s * 0.12, s * 0.56, s * 0.08);
      } else if (lv === "dome") {
        ctx.beginPath();
        ctx.arc(0, -s * 0.06, s * 0.28, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-s * 0.34, -s * 0.06, s * 0.68, s * 0.22);
      } else if (lv === "bridge") {
        ctx.strokeStyle = fg;
        ctx.lineWidth = Math.max(2, s * 0.07);
        ctx.beginPath();
        ctx.moveTo(-s * 0.44, s * 0.06);
        ctx.lineTo(s * 0.44, s * 0.06);
        ctx.stroke();
        ctx.fillRect(-s * 0.24, -s * 0.28, s * 0.08, s * 0.44);
        ctx.fillRect(s * 0.16, -s * 0.28, s * 0.08, s * 0.44);
      } else {
        ctx.fillRect(-s * 0.3, -s * 0.26, s * 0.18, s * 0.44);
        ctx.fillRect(-s * 0.08, -s * 0.36, s * 0.2, s * 0.54);
        ctx.fillRect(s * 0.16, -s * 0.18, s * 0.16, s * 0.36);
      }
      // Crisp airport/city code pill underneath
      rr(ctx, -s * 0.34, s * 0.22, s * 0.68, s * 0.28, s * 0.08);
      ctx.fillStyle = item.primary;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.round(s * 0.2)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.code, 0, s * 0.365);
      break;
    }

    case "continent_map": {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = `${item.primary}22`;
      ctx.fill();
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(1.8, s * 0.055);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.22, s * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `${item.primary}55`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = fg;
      ctx.font = `900 ${Math.round(s * 0.28)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.code, 0, 1);
      break;
    }

    case "animal_totem": {
      // Clean geometric animal crest badge
      ctx.beginPath();
      ctx.arc(0, -s * 0.04, s * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = `${item.primary}24`;
      ctx.fill();
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(2, s * 0.065);
      ctx.stroke();
      // Stylized ears/wings hints
      ctx.fillStyle = item.primary;
      if (["lion", "wolf", "fox", "bear", "tiger", "panda", "owl"].includes(item.variant || "")) {
        [-0.24, 0.24].forEach((ex) => {
          ctx.beginPath();
          ctx.arc(ex * s, -s * 0.32, s * 0.11, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (["eagle", "falcon", "phoenix", "butterfly", "bee"].includes(item.variant || "")) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.46, -s * 0.16);
        ctx.lineTo(-s * 0.24, -s * 0.04);
        ctx.lineTo(-s * 0.4, s * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(s * 0.46, -s * 0.16);
        ctx.lineTo(s * 0.24, -s * 0.04);
        ctx.lineTo(s * 0.4, s * 0.14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = isDarkTile ? "#FFFFFF" : item.primary;
      ctx.font = `900 ${Math.round(s * 0.26)}px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.code, 0, -s * 0.02);
      break;
    }

    case "human_role": {
      // Crisp human portrait medallion with role headgear
      const roleV = item.variant;
      ctx.fillStyle = item.primary;
      ctx.beginPath();
      ctx.arc(0, s * 0.38, s * 0.32, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isDarkTile ? "#E2E8F0" : "#F3C69F";
      ctx.strokeStyle = item.primary;
      ctx.lineWidth = Math.max(1.5, s * 0.04);
      ctx.beginPath();
      ctx.arc(0, -s * 0.1, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (roleV === "hardhat" || roleV === "helmet") {
        ctx.fillStyle = item.secondary;
        ctx.beginPath();
        ctx.arc(0, -s * 0.16, s * 0.25, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      } else if (roleV === "grad" || roleV === "cap") {
        ctx.fillStyle = item.primary;
        ctx.fillRect(-s * 0.28, -s * 0.32, s * 0.56, s * 0.08);
      } else if (roleV === "crown") {
        ctx.fillStyle = "#D4AF37";
        ctx.beginPath();
        ctx.moveTo(-s * 0.22, -s * 0.26);
        ctx.lineTo(-s * 0.14, -s * 0.42);
        ctx.lineTo(0, -s * 0.3);
        ctx.lineTo(s * 0.14, -s * 0.42);
        ctx.lineTo(s * 0.22, -s * 0.26);
        ctx.closePath();
        ctx.fill();
      } else if (roleV === "glasses") {
        ctx.strokeStyle = isDarkTile ? "#FFFFFF" : "#18181B";
        ctx.lineWidth = 2;
        ctx.strokeRect(-s * 0.16, -s * 0.16, s * 0.13, s * 0.1);
        ctx.strokeRect(s * 0.03, -s * 0.16, s * 0.13, s * 0.1);
      } else if (roleV === "medical") {
        ctx.fillStyle = "#EF4444";
        ctx.fillRect(-s * 0.05, s * 0.14, s * 0.1, s * 0.22);
        ctx.fillRect(-s * 0.11, s * 0.2, s * 0.22, s * 0.1);
      }
      break;
    }
  }

  ctx.restore();
}
