import type {
  CameraMoveKind,
  CharacterArchetype,
  ExpressionStyle,
  SceneSetting,
  ScriptType,
  StickmanAction,
} from "./stickmanEngine";

export type JournalistFormatId =
  | "news_desk"
  | "interview"
  | "field_report"
  | "press_conference"
  | "live_audience"
  | "documentary";

export interface JournalistFormatMeta {
  id: JournalistFormatId;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  badgeAr: string;
  badgeEn: string;
  accentColor: string;
  defaultSetting: SceneSetting;
  defaultCamera: CameraMoveKind;
  defaultScriptType: ScriptType;
  anchorAction: StickmanAction;
  guestAction: StickmanAction;
  hasGuest: boolean;
  isLiveDefault: boolean;
  showTickerDefault: boolean;
  showDeskDefault: boolean;
  showAudienceDefault: boolean;
  defaultGuestArchetype: CharacterArchetype;
  defaultExpression: ExpressionStyle;
}

export const JOURNALIST_FORMATS: JournalistFormatMeta[] = [
  {
    id: "news_desk",
    ar: "نشرة أخبار",
    en: "News Bulletin",
    descAr: "صحفي خلف مكتب أخبار احترافي وشاشة خريطة العالم وشريط عاجل.",
    descEn: "News anchor behind a broadcast desk with glowing world LED wall and breaking ticker.",
    badgeAr: "مباشر • نشرة",
    badgeEn: "LIVE • NEWS",
    accentColor: "#ef4444",
    defaultSetting: "stage",
    defaultCamera: "zoom_in",
    defaultScriptType: "news_article",
    anchorAction: "present",
    guestAction: "talk",
    hasGuest: false,
    isLiveDefault: true,
    showTickerDefault: true,
    showDeskDefault: true,
    showAudienceDefault: false,
    defaultGuestArchetype: "standard",
    defaultExpression: "determined",
  },
  {
    id: "interview",
    ar: "حوار ومقابلة",
    en: "1-on-1 Interview",
    descAr: "صحفي يحاور ضيفاً وجهاً لوجه داخل استوديو إضاءة دافئة مع بطاقات أسماء.",
    descEn: "Intimate broadcast studio interview with anchor and guest seated facing each other.",
    badgeAr: "حوار خاص",
    badgeEn: "EXCLUSIVE",
    accentColor: "#0ea5e9",
    defaultSetting: "home_inside",
    defaultCamera: "orbit_sway",
    defaultScriptType: "faithful_facts",
    anchorAction: "interview",
    guestAction: "sit_converse",
    hasGuest: true,
    isLiveDefault: false,
    showTickerDefault: false,
    showDeskDefault: true,
    showAudienceDefault: false,
    defaultGuestArchetype: "scholar",
    defaultExpression: "curious",
  },
  {
    id: "field_report",
    ar: "من قلب الحدث",
    en: "Live Field Report",
    descAr: "مراسل ميداني بميكروفون وسط موقع الحدث مع بث مباشر وكاميرا متحركة.",
    descEn: "On-location field reporter delivering live coverage with press mic and breaking bar.",
    badgeAr: "مباشر • الميدان",
    badgeEn: "LIVE • FIELD",
    accentColor: "#f97316",
    defaultSetting: "city",
    defaultCamera: "follow",
    defaultScriptType: "news_article",
    anchorAction: "interview",
    guestAction: "look_around",
    hasGuest: false,
    isLiveDefault: true,
    showTickerDefault: true,
    showDeskDefault: false,
    showAudienceDefault: false,
    defaultGuestArchetype: "explorer",
    defaultExpression: "determined",
  },
  {
    id: "press_conference",
    ar: "ملتقى صحفي",
    en: "Press Conference",
    descAr: "منصة رسمية بميكروفونات وجدار صحفي ووميض كاميرات المصورين والصحفيين.",
    descEn: "Official press podium, media backdrop wall, and flashing camera silhouettes.",
    badgeAr: "مؤتمر صحفي",
    badgeEn: "PRESS CONF",
    accentColor: "#3b82f6",
    defaultSetting: "stage",
    defaultCamera: "dolly_out",
    defaultScriptType: "faithful_facts",
    anchorAction: "present",
    guestAction: "sit_converse",
    hasGuest: true,
    isLiveDefault: true,
    showTickerDefault: true,
    showDeskDefault: true,
    showAudienceDefault: true,
    defaultGuestArchetype: "royal",
    defaultExpression: "determined",
  },
  {
    id: "live_audience",
    ar: "حصة بالجمهور",
    en: "Live Audience Show",
    descAr: "مسرح حواري مضيء مع جمهور متفاعل وصفوف مقاعد وإضاءة أقواس المسرح.",
    descEn: "Studio talk show on a glowing curved stage with animated live audience silhouettes.",
    badgeAr: "مباشر • الجمهور",
    badgeEn: "LIVE • SHOW",
    accentColor: "#8b5cf6",
    defaultSetting: "stage",
    defaultCamera: "orbit_sway",
    defaultScriptType: "story",
    anchorAction: "present",
    guestAction: "wave",
    hasGuest: true,
    isLiveDefault: true,
    showTickerDefault: false,
    showDeskDefault: false,
    showAudienceDefault: true,
    defaultGuestArchetype: "teacher",
    defaultExpression: "happy",
  },
  {
    id: "documentary",
    ar: "تقديم وثائقي",
    en: "Documentary Host",
    descAr: "أسلوب وثائقي سينمائي رصين بشريطين سوداوين وبطاقات فصول وألوان عميقة.",
    descEn: "Moody cinematic documentary framing with chapter slate and objective narration.",
    badgeAr: "وثائقي خاص",
    badgeEn: "DOCUMENTARY",
    accentColor: "#d97706",
    defaultSetting: "mountain",
    defaultCamera: "drift_up",
    defaultScriptType: "documentary",
    anchorAction: "present",
    guestAction: "examine",
    hasGuest: false,
    isLiveDefault: false,
    showTickerDefault: false,
    showDeskDefault: false,
    showAudienceDefault: false,
    defaultGuestArchetype: "scholar",
    defaultExpression: "calm",
  },
];

export function getJournalistFormatMeta(id?: JournalistFormatId): JournalistFormatMeta {
  return JOURNALIST_FORMATS.find((f) => f.id === id) ?? JOURNALIST_FORMATS[0];
}

export type JournalistCamAngle = "wide" | "anchor_cu" | "guest_cu" | "over_shoulder";
export type JournalistPipMode = "none" | "breaking_alert" | "live_stat" | "split_note";
export type JournalistDeskTheme =
  | "classic_navy"
  | "crimson_breaking"
  | "gold_doc"
  | "emerald_global"
  | "purple_show";
export type JournalistLowerThirdStyle = "bar" | "glass" | "angled";

export const JOURNALIST_CAM_ANGLES: Array<{ id: JournalistCamAngle; ar: string; en: string }> = [
  { id: "wide", ar: "واسع (CAM 1)", en: "Wide (CAM 1)" },
  { id: "anchor_cu", ar: "المذيع (CAM 2)", en: "Anchor CU (CAM 2)" },
  { id: "guest_cu", ar: "الضيف (CAM 3)", en: "Guest CU (CAM 3)" },
  { id: "over_shoulder", ar: "كتف (CAM 4)", en: "OTS (CAM 4)" },
];

export const JOURNALIST_PIP_MODES: Array<{ id: JournalistPipMode; ar: string; en: string }> = [
  { id: "none", ar: "بدون بطاقة", en: "No PiP Card" },
  { id: "breaking_alert", ar: "بطاقة عاجل", en: "Breaking Alert" },
  { id: "live_stat", ar: "رقم وإحصائية", en: "Live Stat Card" },
  { id: "split_note", ar: "ملاحظة مراسل", en: "Field Note" },
];

export const JOURNALIST_DESK_THEMES: Array<{
  id: JournalistDeskTheme;
  ar: string;
  en: string;
  accent: string;
  trim: string;
  deskTop: string;
  deskBot: string;
}> = [
  {
    id: "classic_navy",
    ar: "أزرق إخباري",
    en: "Classic Navy",
    accent: "#38bdf8",
    trim: "rgba(56, 189, 248, 0.65)",
    deskTop: "#1e293b",
    deskBot: "#020617",
  },
  {
    id: "crimson_breaking",
    ar: "أحمر عاجل",
    en: "Crimson Breaking",
    accent: "#ef4444",
    trim: "rgba(248, 113, 113, 0.7)",
    deskTop: "#2c1118",
    deskBot: "#0c0407",
  },
  {
    id: "gold_doc",
    ar: "ذهبي وثائقي",
    en: "Gold Documentary",
    accent: "#f59e0b",
    trim: "rgba(251, 191, 36, 0.65)",
    deskTop: "#271d0e",
    deskBot: "#0b0803",
  },
  {
    id: "emerald_global",
    ar: "أخضر اقتصادي",
    en: "Emerald Global",
    accent: "#10b981",
    trim: "rgba(52, 211, 153, 0.65)",
    deskTop: "#0e2920",
    deskBot: "#03110c",
  },
  {
    id: "purple_show",
    ar: "بنفسجي حواري",
    en: "Purple Talk Show",
    accent: "#a855f7",
    trim: "rgba(192, 132, 252, 0.68)",
    deskTop: "#211333",
    deskBot: "#090412",
  },
];

export const JOURNALIST_LOWER_THIRD_STYLES: Array<{
  id: JournalistLowerThirdStyle;
  ar: string;
  en: string;
}> = [
  { id: "bar", ar: "شريط كلاسيكي", en: "Classic Bar" },
  { id: "glass", ar: "زجاجي عصري", en: "Glass Card" },
  { id: "angled", ar: "رياضي مائل", en: "Angled Broadcast" },
];

export interface JournalistOverlayConfig {
  enabled: boolean;
  format: JournalistFormatId;
  channelName: string;
  anchorName: string;
  guestName: string;
  tickerText: string;
  locationLabel: string;
  showLiveBadge: boolean;
  showLowerThird: boolean;
  showTicker: boolean;
  camAngle?: JournalistCamAngle;
  pipMode?: JournalistPipMode;
  pipTitle?: string;
  pipValue?: string;
  showTimecode?: boolean;
  showSafeFrame?: boolean;
  deskTheme?: JournalistDeskTheme;
  lowerThirdStyle?: JournalistLowerThirdStyle;
}

export interface JournalistV2Template {
  id: string;
  format: JournalistFormatId;
  ar: string;
  en: string;
  headlineAr: string;
  headlineEn: string;
  narrationAr: string;
  narrationEn: string;
  channelAr: string;
  channelEn: string;
  locationAr: string;
  locationEn: string;
  anchorAr: string;
  anchorEn: string;
  guestAr: string;
  guestEn: string;
  tickerAr: string;
  tickerEn: string;
  pipMode: JournalistPipMode;
  pipTitleAr: string;
  pipTitleEn: string;
  pipValueAr: string;
  pipValueEn: string;
  deskTheme: JournalistDeskTheme;
  lowerThirdStyle: JournalistLowerThirdStyle;
  camAngle: JournalistCamAngle;
}

export const JOURNALIST_V2_TEMPLATES: JournalistV2Template[] = [
  {
    id: "prime_news",
    format: "news_desk",
    ar: "نشرة المساء الرئيسية",
    en: "Prime Evening Bulletin",
    headlineAr: "افتتاح أكبر محطة طاقة متجددة في المنطقة",
    headlineEn: "Region Opens Landmark Renewable Energy Hub",
    narrationAr: "مساء الخير، نبدأ نشرتنا بخبر افتتاح أكبر محطة للطاقة المتجددة بقدرة تغطي ملايين المنازل.",
    narrationEn: "Good evening. We lead tonight with the launch of a landmark clean energy hub powering millions of homes.",
    channelAr: "الإخبارية 24",
    channelEn: "GLOBAL 24",
    locationAr: "غرفة الأخبار",
    locationEn: "Newsroom HQ",
    anchorAr: "سليم المنصوري",
    anchorEn: "Alex Mercer",
    guestAr: "",
    guestEn: "",
    tickerAr: "عاجل: ارتفاع إنتاج الطاقة النظيفة بنسبة 42% هذا العام • تقارير مباشرة من العواصم",
    tickerEn: "BREAKING: Clean energy output climbs 42% this year • Live reports from major capitals",
    pipMode: "live_stat",
    pipTitleAr: "إنتاج الطاقة النظيفة",
    pipTitleEn: "Clean Output",
    pipValueAr: "+42%",
    pipValueEn: "+42%",
    deskTheme: "crimson_breaking",
    lowerThirdStyle: "angled",
    camAngle: "wide",
  },
  {
    id: "exclusive_interview",
    format: "interview",
    ar: "حوار خاص مع خبير",
    en: "Exclusive Expert Talk",
    headlineAr: "حوار: كيف يغيّر الذكاء الاصطناعي مستقبل الطب؟",
    headlineEn: "How Is AI Reshaping Modern Medicine?",
    narrationAr: "أهلاً بكم ضيفنا الكريم د. طارق، ما أبرز تحوّل شاهدتموه داخل المستشفيات هذا العام؟",
    narrationEn: "Welcome Dr. Sam. What is the single biggest breakthrough you have witnessed in hospitals this year?",
    channelAr: "حوار مباشر",
    channelEn: "DIALOGUE TV",
    locationAr: "استوديو الحوار",
    locationEn: "Studio B",
    anchorAr: "نادية الصحفية",
    anchorEn: "Nadia Cole",
    guestAr: "د. طارق العلي",
    guestEn: "Dr. Sam Hayes",
    tickerAr: "لقاء خاص • مستقبل التشخيص الطبي الذكي والأبحاث السريرية",
    tickerEn: "EXCLUSIVE • The future of smart diagnostics and clinical breakthroughs",
    pipMode: "split_note",
    pipTitleAr: "محور الحوار",
    pipTitleEn: "Key Topic",
    pipValueAr: "الطب الذكي",
    pipValueEn: "Smart Health",
    deskTheme: "classic_navy",
    lowerThirdStyle: "glass",
    camAngle: "wide",
  },
  {
    id: "breaking_field",
    format: "field_report",
    ar: "تغطية ميدانية عاجلة",
    en: "Breaking Field Coverage",
    headlineAr: "مباشر من الميدان: تطورات المشروع الحضري الجديد",
    headlineEn: "Live On Scene: Major City Landmark Opens",
    narrationAr: "ننقل لكم الصورة مباشرة من وسط المدينة حيث تتواصل الاستعدادات لافتتاح الممر البيئي الجديد.",
    narrationEn: "Reporting live from downtown where final preparations are underway for the new green corridor.",
    channelAr: "مباشر الآن",
    channelEn: "LIVE NOW",
    locationAr: "وسط المدينة",
    locationEn: "Downtown Live",
    anchorAr: "كريم المراسل",
    anchorEn: "Leo Grant",
    guestAr: "",
    guestEn: "",
    tickerAr: "مباشر من قلب الحدث • توافد الآلاف لحضور الافتتاح الرسمي",
    tickerEn: "LIVE ON LOCATION • Crowds gather ahead of the official ribbon-cutting",
    pipMode: "breaking_alert",
    pipTitleAr: "عاجل • الميدان",
    pipTitleEn: "LIVE • FIELD",
    pipValueAr: "بث مباشر الآن",
    pipValueEn: "ON AIR NOW",
    deskTheme: "emerald_global",
    lowerThirdStyle: "angled",
    camAngle: "anchor_cu",
  },
  {
    id: "press_briefing",
    format: "press_conference",
    ar: "مؤتمر صحفي رسمي",
    en: "Official Press Briefing",
    headlineAr: "الملتقى الصحفي: إعلان المبادرة الاقتصادية الدولية",
    headlineEn: "Press Briefing: Global Innovation Pact",
    narrationAr: "في هذا الملتقى الصحفي نرصد أبرز التصريحات الرسمية وإجابات المسؤولين على أسئلة الإعلاميين.",
    narrationEn: "Inside today's press conference as officials unveil the new pact and take questions from reporters.",
    channelAr: "المركز الإعلامي",
    channelEn: "PRESS WIRE",
    locationAr: "قاعة المؤتمرات",
    locationEn: "Summit Hall",
    anchorAr: "رامي الخطيب",
    anchorEn: "Rami Reed",
    guestAr: "المتحدث الرسمي",
    guestEn: "Official Envoy",
    tickerAr: "مؤتمر صحفي • توقيع اتفاقية تعاون في البحث العلمي والتكنولوجيا",
    tickerEn: "BRIEFING • Joint research and technology accord signed today",
    pipMode: "live_stat",
    pipTitleAr: "الدول المشاركة",
    pipTitleEn: "Countries",
    pipValueAr: "28 دولة",
    pipValueEn: "28 Nations",
    deskTheme: "classic_navy",
    lowerThirdStyle: "bar",
    camAngle: "wide",
  },
  {
    id: "talk_show_audience",
    format: "live_audience",
    ar: "سهرة حوارية بالجمهور",
    en: "Prime Talk Show",
    headlineAr: "الليلة مع الجمهور: قصص نجاح شبابية ملهمة",
    headlineEn: "Live Tonight: Inspiring Youth Founders",
    narrationAr: "أهلاً بكم وبجمهورنا الرائع داخل الاستوديو في ليلة تحتفي بالإبداع ورواد الأعمال الشباب.",
    narrationEn: "Welcome back to our live studio audience celebrating bold creators and young entrepreneurs!",
    channelAr: "ستوديو الليلة",
    channelEn: "TONIGHT LIVE",
    locationAr: "المسرح الرئيسي",
    locationEn: "Main Stage",
    anchorAr: "ليلى مقدمـة",
    anchorEn: "Maya Lin",
    guestAr: "فريق المبتكرين",
    guestEn: "Founders Panel",
    tickerAr: "حصة مباشرة بالجمهور • تفاعل ومشاركات من داخل القاعة",
    tickerEn: "LIVE AUDIENCE SHOW • Q&A and highlights straight from the stage",
    pipMode: "split_note",
    pipTitleAr: "تفاعل الجمهور",
    pipTitleEn: "Live Crowd",
    pipValueAr: "98% إعجاب",
    pipValueEn: "98% Live",
    deskTheme: "purple_show",
    lowerThirdStyle: "glass",
    camAngle: "wide",
  },
  {
    id: "special_doc",
    format: "documentary",
    ar: "تقديم وثائقي سينمائي",
    en: "Cinema Documentary",
    headlineAr: "الفصل الأول: أسرار طريق القوافل عبر التاريخ",
    headlineEn: "Chapter I: Echoes of the Ancient Caravan Trail",
    narrationAr: "على امتداد هذه الجبال والصحاري عبرت حضارات وتبادلت العلوم والفنون لقرون طويلة.",
    narrationEn: "Across these quiet peaks and dunes, civilizations traded knowledge and art for centuries.",
    channelAr: "وثائقيات",
    channelEn: "HORIZON DOC",
    locationAr: "تغطية خاصة",
    locationEn: "Special Film",
    anchorAr: "طارق الراوي",
    anchorEn: "Owen Brooks",
    guestAr: "",
    guestEn: "",
    tickerAr: "",
    tickerEn: "",
    pipMode: "split_note",
    pipTitleAr: "الفصل الأول",
    pipTitleEn: "Chapter I",
    pipValueAr: "رحلة التاريخ",
    pipValueEn: "The Journey",
    deskTheme: "gold_doc",
    lowerThirdStyle: "bar",
    camAngle: "wide",
  },
];

export function createDefaultJournalistConfig(
  isAr: boolean,
  format: JournalistFormatId = "news_desk"
): JournalistOverlayConfig {
  const meta = getJournalistFormatMeta(format);
  return {
    enabled: true,
    format,
    channelName: isAr ? "شبكة الأخبار" : "NEWS NETWORK",
    anchorName: isAr ? "سليم الصحفي" : "Alex Mercer",
    guestName: isAr ? "د. طارق الخبير" : "Dr. Sam Hayes",
    tickerText: isAr
      ? "تغطية خاصة ومباشرة • أحدث التطورات والتحليلات الحصرية عبر استوديو الصحفي"
      : "SPECIAL LIVE COVERAGE • Latest verified developments and exclusive expert analysis",
    locationLabel: isAr ? "الاستوديو المركزي" : "Central Studio",
    showLiveBadge: meta.isLiveDefault,
    showLowerThird: true,
    showTicker: meta.showTickerDefault,
    camAngle: "wide",
    pipMode: "none",
    pipTitle: isAr ? "مؤشر مباشر" : "LIVE METRIC",
    pipValue: isAr ? "+42%" : "+42%",
    showTimecode: true,
    showSafeFrame: false,
    deskTheme:
      format === "news_desk"
        ? "crimson_breaking"
        : format === "documentary"
        ? "gold_doc"
        : format === "live_audience"
        ? "purple_show"
        : format === "field_report"
        ? "emerald_global"
        : "classic_navy",
    lowerThirdStyle: format === "interview" || format === "live_audience" ? "glass" : "bar",
  };
}

/**
 * Draws the broadcast studio architecture behind the actors (world-space, inside camera transform).
 */
export function drawJournalistBackdropAndSet(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  floorY: number;
  tNorm: number;
  config: JournalistOverlayConfig;
  accentColor: string;
}) {
  const { ctx, width, height, floorY, tNorm, config, accentColor } = opts;
  if (!config.enabled) return;
  const meta = getJournalistFormatMeta(config.format);
  const accent = accentColor || meta.accentColor;

  ctx.save();

  if (config.format === "news_desk") {
    // Sleek dark-blue broadcast studio curved LED wall with subtle world grid & glowing ribs
    const wallTop = height * 0.14;
    const wallBot = floorY + 12;
    const wallG = ctx.createLinearGradient(0, wallTop, 0, wallBot);
    wallG.addColorStop(0, "rgba(7, 22, 48, 0.9)");
    wallG.addColorStop(0.55, "rgba(12, 36, 74, 0.85)");
    wallG.addColorStop(1, "rgba(6, 15, 34, 0.94)");
    ctx.fillStyle = wallG;
    ctx.fillRect(-40, wallTop, width + 80, wallBot - wallTop);

    // Subtle animated glowing latitude/longitude broadcast screen grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
    ctx.lineWidth = 1.2;
    const gridGap = Math.max(36, width * 0.048);
    for (let x = -40; x < width + 60; x += gridGap) {
      ctx.beginPath();
      ctx.moveTo(x, wallTop);
      ctx.lineTo(x, wallBot);
      ctx.stroke();
    }
    for (let y = wallTop; y < wallBot; y += gridGap * 0.72) {
      ctx.beginPath();
      ctx.moveTo(-40, y);
      ctx.lineTo(width + 40, y);
      ctx.stroke();
    }

    // Glowing world-globe graphic ring behind anchor
    const gx = width * 0.5;
    const gy = (wallTop + wallBot) * 0.46;
    const gr = Math.min(width, height) * 0.24;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();
    for (const rx of [0.35, 0.68]) {
      ctx.beginPath();
      ctx.ellipse(gx, gy, gr * rx, gr, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const ry of [-0.45, 0, 0.45]) {
      const yy = gy + ry * gr;
      const hw = Math.sqrt(Math.max(0, 1 - ry * ry)) * gr;
      ctx.beginPath();
      ctx.moveTo(gx - hw, yy);
      ctx.lineTo(gx + hw, yy);
      ctx.stroke();
    }

    // Side glowing vertical broadcast pillars
    [0.08, 0.92].forEach((px) => {
      const x = px * width;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.68 + Math.sin(tNorm * Math.PI * 4) * 0.14;
      ctx.fillRect(x - 4, wallTop, 8, wallBot - wallTop);
      ctx.globalAlpha = 1;
    });

    // Overhead studio lighting truss
    ctx.fillStyle = "#020617";
    ctx.fillRect(-40, wallTop - 16, width + 80, 18);
  } else if (config.format === "interview") {
    // Warm modern interview lounge wall panels & soft dual spotlights
    const panelW = width * 0.18;
    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    ctx.fillRect(-40, height * 0.14, width + 80, floorY - height * 0.1);
    for (let i = 0; i < 6; i++) {
      const px = i * (width / 5.4) + 12;
      ctx.fillStyle = i % 2 === 0 ? "rgba(30, 41, 59, 0.52)" : "rgba(51, 65, 85, 0.36)";
      ctx.fillRect(px, height * 0.18, panelW * 0.82, floorY - height * 0.18);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, height * 0.18, panelW * 0.82, floorY - height * 0.18);
    }
    // Dual warm spotlight cones on anchor and guest
    [0.34, 0.66].forEach((sx) => {
      const g = ctx.createRadialGradient(width * sx, height * 0.22, 8, width * sx, floorY * 0.86, width * 0.28);
      g.addColorStop(0, "rgba(254, 240, 138, 0.22)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });
  } else if (config.format === "press_conference") {
    // Official step-and-repeat media backdrop wall
    const wallTop = height * 0.16;
    const wallBot = floorY + 10;
    const pg = ctx.createLinearGradient(0, wallTop, 0, wallBot);
    pg.addColorStop(0, "rgba(15, 31, 62, 0.92)");
    pg.addColorStop(1, "rgba(9, 19, 40, 0.95)");
    ctx.fillStyle = pg;
    ctx.fillRect(-40, wallTop, width + 80, wallBot - wallTop);

    // Repeating official diamond emblems across press wall
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1.2;
    const stepX = Math.max(78, width * 0.11);
    const stepY = Math.max(54, height * 0.1);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 11; c++) {
        const cx = c * stepX + (r % 2 === 0 ? 18 : 54);
        const cy = wallTop + 34 + r * stepY;
        if (cy > wallBot - 16) continue;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 10);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 10);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    // Top official accent ribbon
    ctx.fillStyle = accent;
    ctx.fillRect(-40, wallTop, width + 80, 6);
  } else if (config.format === "live_audience") {
    // Glowing concentric studio talk-show arches
    const cx = width * 0.5;
    const baseY = floorY + 8;
    const bg = ctx.createRadialGradient(cx, height * 0.36, 20, cx, baseY, width * 0.65);
    bg.addColorStop(0, `${accent}36`);
    bg.addColorStop(0.55, "rgba(19, 13, 46, 0.72)");
    bg.addColorStop(1, "rgba(6, 7, 20, 0.92)");
    ctx.fillStyle = bg;
    ctx.fillRect(-40, 0, width + 80, baseY);

    for (let i = 1; i <= 4; i++) {
      const r = Math.min(width, height) * (0.2 + i * 0.14);
      ctx.strokeStyle = i % 2 === 0 ? accent : "#38bdf8";
      ctx.globalAlpha = 0.24 + 0.08 * Math.sin(tNorm * Math.PI * 3 + i);
      ctx.lineWidth = i === 1 ? 6 : 3;
      ctx.beginPath();
      ctx.arc(cx, baseY - height * 0.06, r, Math.PI, 0);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Back-stage audience bokeh tier dots
    for (let row = 0; row < 2; row++) {
      const ry = floorY - height * (0.14 + row * 0.065);
      for (let i = 0; i < 18; i++) {
        const ax = width * (0.04 + (i / 17) * 0.92);
        const bob = Math.sin(tNorm * Math.PI * 5 + i * 0.9 + row) * 2.5;
        ctx.fillStyle = row === 0 ? "rgba(15, 23, 42, 0.78)" : "rgba(30, 41, 59, 0.62)";
        ctx.beginPath();
        ctx.arc(ax, ry + bob, 9 - row * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(ax, ry + 18 + bob, 14 - row * 2, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (config.format === "documentary") {
    // Moody desaturated documentary depth wash
    const dg = ctx.createLinearGradient(0, 0, width, height);
    dg.addColorStop(0, "rgba(12, 24, 38, 0.42)");
    dg.addColorStop(1, "rgba(38, 24, 12, 0.34)");
    ctx.fillStyle = dg;
    ctx.fillRect(-40, 0, width + 80, height);
  }

  ctx.restore();
}

/**
 * Draws foreground broadcast desk / podium / live audience silhouettes + TV broadcast HUD
 * (LIVE badge, channel name, lower-third banner, scrolling news ticker, press camera flashes).
 */
export function drawJournalistForegroundAndBroadcastHud(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  floorY: number;
  tNorm: number;
  config: JournalistOverlayConfig;
  accentColor: string;
  isRtl: boolean;
  captionActive: boolean;
}) {
  const { ctx, width, height, floorY, tNorm, config, accentColor, isRtl, captionActive } = opts;
  if (!config.enabled) return;
  const meta = getJournalistFormatMeta(config.format);
  const themeMeta =
    JOURNALIST_DESK_THEMES.find((d) => d.id === config.deskTheme) ?? JOURNALIST_DESK_THEMES[0];
  const accent = config.deskTheme ? themeMeta.accent : accentColor || meta.accentColor;

  ctx.save();

  // 1. Foreground Physical Broadcast Furniture (Desk / Podium / Table / Live Audience Crowd)
  if (config.format === "news_desk") {
    const deskW = width * 0.56;
    const deskH = Math.max(54, height * 0.145);
    const dx = width * 0.5 - deskW * 0.5;
    const dy = floorY - deskH * 0.68;

    const dg = ctx.createLinearGradient(dx, dy, dx, dy + deskH);
    dg.addColorStop(0, themeMeta.deskTop);
    dg.addColorStop(0.32, "#0f172a");
    dg.addColorStop(1, themeMeta.deskBot);
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(dx + 18, dy);
    ctx.lineTo(dx + deskW - 18, dy);
    ctx.lineTo(dx + deskW, dy + deskH);
    ctx.lineTo(dx, dy + deskH);
    ctx.closePath();
    ctx.fill();

    // Glowing broadcast desk trim
    ctx.fillStyle = accent;
    ctx.fillRect(dx + 18, dy, deskW - 36, 5);
    ctx.fillStyle = themeMeta.trim;
    ctx.fillRect(dx + deskW * 0.18, dy + deskH * 0.45, deskW * 0.64, 3);
    // Subtle desk top surface sheen
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(dx + 22, dy + 5, deskW - 44, 3);
  } else if (config.format === "interview") {
    // Minimal sleek glass coffee table between anchor & guest
    const tw = width * 0.18;
    const tx = width * 0.5 - tw * 0.5;
    const ty = floorY - height * 0.085;
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(tx, ty, tw, 9);
    ctx.fillStyle = "rgba(56, 189, 248, 0.42)";
    ctx.fillRect(tx, ty, tw, 2.5);
    ctx.fillStyle = "#334155";
    ctx.fillRect(width * 0.5 - 5, ty + 9, 10, floorY - ty - 5);
  } else if (config.format === "press_conference") {
    // Central press podium with 2 goose-neck microphones
    const pw = Math.max(72, width * 0.095);
    const ph = Math.max(66, height * 0.155);
    const px = width * 0.34 - pw * 0.5;
    const py = floorY - ph + 6;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = accent;
    ctx.fillRect(px, py, pw, 6);
    // Dual mics
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    [px + pw * 0.34, px + pw * 0.66].forEach((mx) => {
      ctx.beginPath();
      ctx.moveTo(mx, py);
      ctx.lineTo(mx, py - 18);
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(mx, py - 19, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    // Occasional camera flash pulses across press gallery
    const flash = Math.sin(tNorm * 37) > 0.94 || Math.sin(tNorm * 53 + 2) > 0.95;
    if (flash) {
      const fx = width * (0.2 + ((tNorm * 31) % 0.6));
      const fy = height * 0.72;
      const fg = ctx.createRadialGradient(fx, fy, 4, fx, fy, 95);
      fg.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      fg.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 95, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated foreground audience silhouettes for live_audience & press_conference
  if (config.format === "live_audience" || config.format === "press_conference") {
    const count = config.format === "live_audience" ? 20 : 14;
    const baseAudienceY = height - (config.showTicker ? 36 : 0);
    ctx.fillStyle = "rgba(4, 7, 16, 0.88)";
    for (let i = 0; i < count; i++) {
      const ax = (i / (count - 1)) * width;
      const bob = Math.sin(tNorm * Math.PI * 8 + i * 1.3) * (config.format === "live_audience" ? 4.5 : 1.8);
      const headR = Math.max(11, Math.min(20, width * 0.018));
      const hy = baseAudienceY - headR * 1.9 + bob;
      ctx.beginPath();
      ctx.arc(ax, hy, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ax, hy + headR * 1.8, headR * 1.65, headR * 1.35, 0, Math.PI, 0);
      ctx.fill();
    }
  }

  // 2. Top Corner Broadcast Bug (LIVE + Channel Name + Location)
  const pad = 18;
  const tagH = Math.max(24, Math.round(height * 0.044));
  const tagFont = Math.max(11, Math.round(tagH * 0.48));
  ctx.font = `700 ${tagFont}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.direction = isRtl ? "rtl" : "ltr";

  const bugX = isRtl ? width - pad : pad;
  let cursorX = bugX;

  if (config.showLiveBadge) {
    const pulse = 0.65 + 0.35 * Math.sin(tNorm * Math.PI * 10);
    const liveLabel = isRtl ? "مباشر" : "LIVE";
    const lw = ctx.measureText(liveLabel).width + 28;
    const lx = isRtl ? cursorX - lw : cursorX;
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.roundRect?.(lx, pad, lw, tagH, 6);
    if (!ctx.roundRect) ctx.rect(lx, pad, lw, tagH);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
    ctx.beginPath();
    ctx.arc(isRtl ? lx + lw - 11 : lx + 11, pad + tagH * 0.5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(liveLabel, lx + lw * 0.5 + (isRtl ? -5 : 5), pad + tagH * 0.5 + 0.5);
    cursorX = isRtl ? lx - 8 : lx + lw + 8;
  }

  if (config.channelName.trim()) {
    const cw = ctx.measureText(config.channelName.trim()).width + 22;
    const cx = isRtl ? cursorX - cw : cursorX;
    ctx.fillStyle = "rgba(8, 14, 28, 0.86)";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect?.(cx, pad, cw, tagH, 6);
    if (!ctx.roundRect) ctx.rect(cx, pad, cw, tagH);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.fillText(config.channelName.trim(), cx + cw * 0.5, pad + tagH * 0.5 + 0.5);
  }

  // Location / Format pill at opposite top corner
  const locText = (config.locationLabel.trim() || (isRtl ? meta.badgeAr : meta.badgeEn)).slice(0, 26);
  const locW = ctx.measureText(locText).width + 20;
  const locX = isRtl ? pad : width - pad - locW;
  ctx.fillStyle = "rgba(8, 14, 28, 0.72)";
  ctx.beginPath();
  ctx.roundRect?.(locX, pad, locW, tagH, 6);
  if (!ctx.roundRect) ctx.rect(locX, pad, locW, tagH);
  ctx.fill();
  ctx.fillStyle = "#cbd5e1";
  ctx.textAlign = "center";
  ctx.fillText(locText, locX + locW * 0.5, pad + tagH * 0.5 + 0.5);

  // 2b. Optional Broadcast Timecode & Camera Angle Indicator
  if (config.showTimecode) {
    const secTotal = Math.floor(tNorm * 59);
    const frameNum = Math.floor((tNorm * 59 * 25) % 25);
    const tcTxt = `TC 00:00:${String(secTotal).padStart(2, "0")}:${String(frameNum).padStart(2, "0")}`;
    const camTag =
      config.camAngle === "anchor_cu"
        ? "CAM 2"
        : config.camAngle === "guest_cu"
        ? "CAM 3"
        : config.camAngle === "over_shoulder"
        ? "CAM 4"
        : "CAM 1";
    ctx.font = `700 ${Math.max(10, Math.round(tagFont * 0.85))}px "JetBrains Mono", monospace`;
    const tcW = ctx.measureText(`${camTag} • ${tcTxt}`).width + 18;
    const tcX = isRtl ? pad : width - pad - tcW;
    const tcY = pad + tagH + 6;
    ctx.fillStyle = "rgba(6, 10, 20, 0.72)";
    ctx.beginPath();
    ctx.roundRect?.(tcX, tcY, tcW, 20, 4);
    if (!ctx.roundRect) ctx.rect(tcX, tcY, tcW, 20);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.textAlign = "center";
    ctx.fillText(`${camTag} • ${tcTxt}`, tcX + tcW * 0.5, tcY + 10.5);
  }

  // 2c. Optional Broadcast PiP / Data Callout Card
  if (config.pipMode && config.pipMode !== "none") {
    const pipW = Math.min(240, Math.max(150, width * 0.2));
    const pipH = config.pipMode === "breaking_alert" ? 64 : 74;
    const pipX = isRtl ? pad : width - pad - pipW;
    const pipY = pad + tagH + (config.showTimecode ? 34 : 12);
    const pipEnter = Math.min(1, tNorm * 6);
    const pipEase = 1 - Math.pow(1 - pipEnter, 3);
    ctx.save();
    ctx.globalAlpha = pipEase;
    ctx.fillStyle =
      config.pipMode === "breaking_alert"
        ? "rgba(153, 27, 27, 0.9)"
        : "rgba(9, 16, 32, 0.88)";
    ctx.strokeStyle = config.pipMode === "breaking_alert" ? "#fca5a5" : accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect?.(pipX, pipY, pipW, pipH, 8);
    if (!ctx.roundRect) ctx.rect(pipX, pipY, pipW, pipH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = config.pipMode === "breaking_alert" ? "#ef4444" : accent;
    ctx.fillRect(pipX, pipY, pipW, 4);

    const pTitle = (config.pipTitle || (isRtl ? "بطاقة البث" : "ON AIR")).slice(0, 26);
    const pValue = (config.pipValue || (isRtl ? "تغطية خاصة" : "LIVE")).slice(0, 20);
    ctx.textAlign = "center";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.font = `700 ${Math.max(10, Math.round(height * 0.018))}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = config.pipMode === "breaking_alert" ? "#fecaca" : "#cbd5e1";
    ctx.fillText(pTitle, pipX + pipW * 0.5, pipY + 22);
    ctx.font = `800 ${Math.max(15, Math.round(height * 0.032))}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(pValue, pipX + pipW * 0.5, pipY + (config.pipMode === "breaking_alert" ? 45 : 50));
    ctx.restore();
  }

  // 2d. Optional Broadcast Safe Frame Overlay (preview guide)
  if (config.showSafeFrame) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(width * 0.06, height * 0.06, width * 0.88, height * 0.88);
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(width * 0.5 - 10, height * 0.5);
    ctx.lineTo(width * 0.5 + 10, height * 0.5);
    ctx.moveTo(width * 0.5, height * 0.5 - 10);
    ctx.lineTo(width * 0.5, height * 0.5 + 10);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Lower-Third Nameplate Banner (automatically lifts above subtitles when active)
  if (config.showLowerThird && (config.anchorName.trim() || (meta.hasGuest && config.guestName.trim()))) {
    const enter = Math.min(1, tNorm * 5);
    const eased = 1 - Math.pow(1 - enter, 3);
    const ltStyle = config.lowerThirdStyle ?? "bar";
    const ltY =
      height -
      (config.showTicker ? 42 : 12) -
      (captionActive ? Math.max(66, height * 0.13) : 14) -
      48;
    const ltH = 44;
    const cards: Array<{ name: string; role: string; side: "left" | "right" }> = [];
    if (config.anchorName.trim()) {
      cards.push({
        name: config.anchorName.trim(),
        role: isRtl ? meta.ar : meta.en,
        side: isRtl ? "right" : "left",
      });
    }
    if (meta.hasGuest && config.guestName.trim()) {
      cards.push({
        name: config.guestName.trim(),
        role: isRtl ? "ضيف الحلقة" : "GUEST",
        side: isRtl ? "left" : "right",
      });
    }

    cards.forEach((card) => {
      const nFont = Math.max(12, Math.round(height * 0.025));
      ctx.font = `800 ${nFont}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
      const tw = Math.max(ctx.measureText(card.name).width, ctx.measureText(card.role).width);
      const cw = Math.min(width * 0.42, tw + 38);
      const slideOffset = (1 - eased) * 28;
      const cx =
        card.side === "right" ? width - pad - cw + slideOffset : pad - slideOffset;
      const barCol = card.side === "right" ? accent : "#38bdf8";
      ctx.save();
      ctx.globalAlpha = eased;
      if (ltStyle === "angled") {
        ctx.fillStyle = "rgba(7, 13, 27, 0.92)";
        ctx.beginPath();
        ctx.moveTo(cx + 10, ltY);
        ctx.lineTo(cx + cw, ltY);
        ctx.lineTo(cx + cw - 10, ltY + ltH);
        ctx.lineTo(cx, ltY + ltH);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = barCol;
        ctx.fillRect(cx + 8, ltY, cw - 16, 3.5);
      } else if (ltStyle === "glass") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.68)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect?.(cx, ltY, cw, ltH, 10);
        if (!ctx.roundRect) ctx.rect(cx, ltY, cw, ltH);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = barCol;
        ctx.beginPath();
        ctx.arc(card.side === "right" ? cx + cw - 12 : cx + 12, ltY + ltH * 0.5, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(7, 13, 27, 0.88)";
        ctx.beginPath();
        ctx.roundRect?.(cx, ltY, cw, ltH, 6);
        if (!ctx.roundRect) ctx.rect(cx, ltY, cw, ltH);
        ctx.fill();
        ctx.fillStyle = barCol;
        ctx.fillRect(card.side === "right" ? cx + cw - 5 : cx, ltY, 5, ltH);
      }
      ctx.textAlign = card.side === "right" ? "right" : "left";
      const tx =
        card.side === "right"
          ? cx + cw - (ltStyle === "glass" ? 24 : 14)
          : cx + (ltStyle === "glass" ? 24 : 14);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(card.name, tx, ltY + 16);
      ctx.font = `600 ${Math.max(10, Math.round(nFont * 0.72))}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
      ctx.fillStyle = card.side === "right" ? accent : "#7dd3fc";
      ctx.fillText(card.role, tx, ltY + 33);
      ctx.restore();
    });
  }

  // 4. Scrolling Breaking News Ticker along very bottom edge
  if (config.showTicker && config.tickerText.trim()) {
    const tkH = Math.max(28, Math.round(height * 0.052));
    const tkY = height - tkH;
    ctx.fillStyle = "rgba(7, 12, 24, 0.94)";
    ctx.fillRect(0, tkY, width, tkH);
    ctx.fillStyle = accent;
    ctx.fillRect(0, tkY, width, 2.5);

    const badgeTxt = isRtl ? "عاجل" : "BREAKING";
    const tkFont = Math.max(11, Math.round(tkH * 0.48));
    ctx.font = `800 ${tkFont}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
    const bw = ctx.measureText(badgeTxt).width + 24;
    const bx = isRtl ? width - bw : 0;
    ctx.fillStyle = accent;
    ctx.fillRect(bx, tkY, bw, tkH);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(badgeTxt, bx + bw * 0.5, tkY + tkH * 0.5 + 0.5);

    // Scrolling ticker message
    ctx.save();
    ctx.beginPath();
    if (isRtl) ctx.rect(0, tkY, width - bw - 6, tkH);
    else ctx.rect(bw + 6, tkY, width - bw - 6, tkH);
    ctx.clip();
    const scrollMsg = `  ${config.tickerText.trim()}   •   ${config.tickerText.trim()}  `;
    const msgW = Math.max(width, ctx.measureText(scrollMsg).width);
    const offset = (tNorm * msgW * 0.55) % msgW;
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.font = `600 ${tkFont}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
    ctx.fillText(
      scrollMsg,
      isRtl ? width - bw - 12 + offset * 0.5 : bw + 12 - offset * 0.5,
      tkY + tkH * 0.5 + 0.5
    );
    ctx.restore();
  }

  ctx.restore();
}
