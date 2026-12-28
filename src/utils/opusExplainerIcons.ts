import type { OpusCustomIconSpec } from "./opusExplainerTypes";
export type OpusIconKind =
  | "claude_spark"
  | "brain"
  | "layers"
  | "compass"
  | "target"
  | "shield_check"
  | "bolt"
  | "chart_up"
  | "scale_balance"
  | "book"
  | "code_brackets"
  | "globe"
  | "clock"
  | "lightbulb"
  | "key"
  | "search"
  | "database"
  | "atom"
  | "rocket"
  | "users"
  | "leaf"
  | "trophy"
  | "microscope"
  | "dna"
  | "stethoscope"
  | "heart_pulse"
  | "flask"
  | "cpu"
  | "network_nodes"
  | "cloud_server"
  | "lock_key"
  | "coins"
  | "briefcase"
  | "bank"
  | "gavel"
  | "graduation_cap"
  | "palette"
  | "camera"
  | "music_note"
  | "microphone"
  | "factory"
  | "wrench"
  | "hammer"
  | "wheat"
  | "sun_energy"
  | "droplet"
  | "mountain"
  | "home_building"
  | "city_skyline"
  | "car_sedan"
  | "plane"
  | "ship"
  | "train"
  | "flag_banner"
  | "utensils"
  | "apple_fruit";

export interface OpusIconMeta {
  id: OpusIconKind;
  domain:
    | "ai_tech"
    | "science_med"
    | "finance_law"
    | "arts_media"
    | "industry_tools"
    | "nature_food"
    | "places_transport";
  ar: string;
  en: string;
  keywords: string[];
}

export const OPUS_ICON_CATALOG: OpusIconMeta[] = [
  { id: "claude_spark", domain: "ai_tech", ar: "شعار كلود / شرارة الإلهام", en: "Claude Starburst", keywords: ["claude", "opus", "ai", "spark", "magic", "كلود", "أوبوس", "الهام", "ذكاء", "شرارة"] },
  { id: "brain", domain: "ai_tech", ar: "شبكة عصبية / عقل", en: "Neural Brain", keywords: ["brain", "neural", "think", "mind", "reason", "عقل", "تفكير", "عصبية", "فهم", "دماغ", "استنتاج"] },
  { id: "layers", domain: "ai_tech", ar: "طبقات معمارية", en: "Architecture Layers", keywords: ["layer", "stack", "system", "model", "structure", "طبقات", "بنية", "نظام", "هيكل", "تنظيم"] },
  { id: "code_brackets", domain: "ai_tech", ar: "أقواس الكود البرمجي", en: "Code Brackets", keywords: ["code", "program", "software", "api", "algorithm", "function", "كود", "برمجة", "خوارزمية", "تطبيق", "دالة"] },
  { id: "cpu", domain: "ai_tech", ar: "معالج ورقاقة ذكية", en: "Silicon Processor", keywords: ["cpu", "chip", "hardware", "gpu", "compute", "معالج", "رقاقة", "عتاد", "حوسبة"] },
  { id: "network_nodes", domain: "ai_tech", ar: "شبكة عقد وترابط", en: "Network Topology", keywords: ["network", "graph", "node", "connect", "mesh", "شبكة", "عقد", "توصيل", "ترابط"] },
  { id: "cloud_server", domain: "ai_tech", ar: "خادم سحابي", en: "Cloud Server", keywords: ["cloud", "server", "hosting", "deploy", "سحابة", "خادم", "استضافة"] },
  { id: "database", domain: "ai_tech", ar: "قاعدة بيانات وسياق", en: "Context Memory", keywords: ["database", "memory", "storage", "context", "record", "بيانات", "ذاكرة", "سياق", "حفظ", "تخزين", "معلومات"] },
  { id: "lock_key", domain: "ai_tech", ar: "قفل التشفير والخصوصية", en: "Encryption Lock", keywords: ["lock", "encrypt", "privacy", "password", "auth", "قفل", "تشفير", "خصوصية", "كلمة سر"] },
  { id: "shield_check", domain: "ai_tech", ar: "درع الأمان والتحقق", en: "Verified Shield", keywords: ["shield", "safe", "security", "verify", "trust", "guard", "أمان", "حماية", "تحقق", "موثوق", "ثقة", "درع"] },
  { id: "search", domain: "ai_tech", ar: "عدسة البحث والتحليل", en: "Discovery Lens", keywords: ["search", "find", "analyze", "research", "discover", "بحث", "تحليل", "اكتشاف", "فحص", "عدسة"] },
  { id: "bolt", domain: "ai_tech", ar: "سرعة وطاقة", en: "Energy Bolt", keywords: ["fast", "speed", "power", "energy", "instant", "lightning", "سرعة", "طاقة", "فوري", "قوة", "برق"] },

  { id: "atom", domain: "science_med", ar: "ذرة وعلم وفيزياء", en: "Quantum Atom", keywords: ["quantum", "atom", "science", "physics", "molecule", "ذرة", "كموم", "فيزياء", "علوم"] },
  { id: "microscope", domain: "science_med", ar: "مجهر ومختبر", en: "Lab Microscope", keywords: ["microscope", "lab", "cell", "biology", "مجهر", "مختبر", "فحص", "أحياء"] },
  { id: "dna", domain: "science_med", ar: "الحمض النووي والجينات", en: "DNA Double Helix", keywords: ["dna", "gene", "genome", "heredity", "وراثة", "جين", "حمض نووي"] },
  { id: "stethoscope", domain: "science_med", ar: "سماعة طبية وطبيب", en: "Medical Stethoscope", keywords: ["doctor", "medical", "clinic", "physician", "طبيب", "طب", "سماعة", "فحص سريري"] },
  { id: "heart_pulse", domain: "science_med", ar: "القلب والنبض الحيوي", en: "Heart & Vital Pulse", keywords: ["heart", "pulse", "cardio", "health", "قلب", "نبض", "صحة", "حياة"] },
  { id: "flask", domain: "science_med", ar: "دورق كيميائي وتجربة", en: "Chemistry Flask", keywords: ["chemistry", "flask", "experiment", "reaction", "كيمياء", "دورق", "تفاعل", "تجربة"] },
  { id: "rocket", domain: "science_med", ar: "صاروخ الانطلاق والفضاء", en: "Launch Rocket", keywords: ["launch", "rocket", "space", "star", "mission", "انطلاق", "صاروخ", "فضاء", "نجم", "مهمة"] },
  { id: "compass", domain: "science_med", ar: "بوصلة التوجيه", en: "Editorial Compass", keywords: ["compass", "guide", "direction", "map", "journey", "بوصلة", "توجيه", "مسار", "رحلة"] },
  { id: "clock", domain: "science_med", ar: "زمن وتطور", en: "Timeline Clock", keywords: ["time", "timeline", "future", "past", "history", "ساعة", "زمن", "وقت", "تاريخ", "مستقبل"] },
  { id: "lightbulb", domain: "science_med", ar: "مصباح الفكرة", en: "Insight Bulb", keywords: ["idea", "insight", "creative", "invent", "solution", "فكرة", "إبداع", "ابتكار", "حل", "مصباح"] },

  { id: "chart_up", domain: "finance_law", ar: "نمو وبيانات صاعدة", en: "Growth Chart", keywords: ["chart", "growth", "metric", "data", "percent", "economy", "رسم", "بياني", "نمو", "إحصاء", "اقتصاد"] },
  { id: "coins", domain: "finance_law", ar: "عملات واستثمار ومال", en: "Finance & Coins", keywords: ["money", "coin", "invest", "budget", "profit", "مال", "عملة", "استثمار", "أرباح", "تمويل"] },
  { id: "briefcase", domain: "finance_law", ar: "حقيبة أعمال ومشاريع", en: "Business Briefcase", keywords: ["business", "work", "job", "project", "career", "أعمال", "وظيفة", "مشروع", "شركة", "مهنة"] },
  { id: "bank", domain: "finance_law", ar: "مؤسسة وبنك مركزي", en: "Bank & Institution", keywords: ["bank", "institution", "finance", "treasury", "بنك", "مصرف", "مؤسسة", "مالية"] },
  { id: "scale_balance", domain: "finance_law", ar: "ميزان العدالة والمقارنة", en: "Justice & Comparison Scale", keywords: ["compare", "balance", "versus", "law", "justice", "مقارنة", "توازن", "ميزان", "عدل", "قانون"] },
  { id: "gavel", domain: "finance_law", ar: "مطرقة القضاء والحكم", en: "Legal Gavel", keywords: ["court", "judge", "rule", "law", "policy", "قضاء", "محكمة", "حكم", "تشريع"] },
  { id: "target", domain: "finance_law", ar: "هدف ودقة", en: "Precision Target", keywords: ["target", "goal", "focus", "accuracy", "aim", "هدف", "دقة", "تركيز", "نتيجة"] },
  { id: "key", domain: "finance_law", ar: "مفتاح الحل", en: "Key Principle", keywords: ["key", "secret", "unlock", "rule", "مفتاح", "سر", "قاعدة", "أساس"] },
  { id: "trophy", domain: "finance_law", ar: "إنجاز وتميز", en: "Achievement Seal", keywords: ["win", "best", "master", "success", "trophy", "award", "نجاح", "تميز", "إنجاز", "فوز"] },

  { id: "book", domain: "arts_media", ar: "كتاب ومخطوطة", en: "Editorial Book", keywords: ["book", "read", "learn", "story", "article", "كتاب", "تعلم", "قراءة", "قصة", "مقال", "موسوعة"] },
  { id: "graduation_cap", domain: "arts_media", ar: "قبعة تخرج وتعليم", en: "Academic Cap", keywords: ["school", "university", "graduate", "teach", "education", "تعليم", "جامعة", "تخرج", "مدرسة", "أكاديمية"] },
  { id: "palette", domain: "arts_media", ar: "لوحة ألوان وفن", en: "Art Palette", keywords: ["art", "paint", "design", "color", "creative", "فن", "رسم", "تصميم", "ألوان", "فنان"] },
  { id: "camera", domain: "arts_media", ar: "كاميرا وتصوير", en: "Editorial Camera", keywords: ["camera", "photo", "cinema", "film", "كاميرا", "تصوير", "سينما", "فيديو"] },
  { id: "music_note", domain: "arts_media", ar: "نوتة وموسيقى", en: "Music Note", keywords: ["music", "melody", "song", "audio", "موسيقى", "لحن", "أغنية", "طرب"] },
  { id: "microphone", domain: "arts_media", ar: "ميكروفون وإلقاء", en: "Studio Microphone", keywords: ["mic", "podcast", "voice", "speak", "صوت", "ميكروفون", "بودكاست", "خطاب"] },
  { id: "users", domain: "arts_media", ar: "شخصيات ومجتمع", en: "People & Community", keywords: ["user", "people", "team", "human", "community", "ناس", "فريق", "مجتمع", "بشر", "شخصية"] },

  { id: "factory", domain: "industry_tools", ar: "مصنع وإنتاج صناعي", en: "Industry Factory", keywords: ["factory", "industry", "manufacture", "production", "مصنع", "صناعة", "إنتاج", "تصنيع"] },
  { id: "wrench", domain: "industry_tools", ar: "مفتاح ربط وصيانة", en: "Engineering Wrench", keywords: ["wrench", "repair", "engineer", "mechanic", "صيانة", "مهندس", "مفتاح ربط", "إصلاح"] },
  { id: "hammer", domain: "industry_tools", ar: "مطرقة وحرف يدوية", en: "Craft Hammer", keywords: ["hammer", "build", "carpenter", "craft", "مطرقة", "بناء", "حرفة", "نجار"] },

  { id: "leaf", domain: "nature_food", ar: "ورقة شجر وبيئة", en: "Organic Leaf", keywords: ["nature", "plant", "green", "eco", "leaf", "طبيعة", "نبات", "بيئة", "أخضر", "شجرة"] },
  { id: "wheat", domain: "nature_food", ar: "سنبلة زراعة ومحاصيل", en: "Agriculture Wheat", keywords: ["wheat", "farm", "harvest", "crop", "vegetable", "قمح", "زراعة", "مزرعة", "محصول", "خضار"] },
  { id: "apple_fruit", domain: "nature_food", ar: "فاكهة وتغذية", en: "Fresh Fruit", keywords: ["fruit", "apple", "vitamin", "diet", "فاكهة", "فواكه", "تفاح", "غذاء", "تغذية"] },
  { id: "utensils", domain: "nature_food", ar: "طعام ومأكولات", en: "Culinary Utensils", keywords: ["food", "cook", "meal", "kitchen", "restaurant", "طعام", "مأكولات", "طبخ", "مطبخ", "وجبة"] },
  { id: "sun_energy", domain: "nature_food", ar: "شمس وطاقة متجددة", en: "Solar Energy", keywords: ["sun", "solar", "climate", "day", "شمس", "طاقة شمسية", "مناخ"] },
  { id: "droplet", domain: "nature_food", ar: "قطرة ماء وموارد", en: "Water Droplet", keywords: ["water", "rain", "oil", "liquid", "ماء", "مياه", "قطرة", "مطر"] },
  { id: "mountain", domain: "nature_food", ar: "جبال وتضاريس", en: "Mountain Range", keywords: ["mountain", "nature", "terrain", "peak", "جبل", "جبال", "تضاريس", "قمة"] },

  { id: "globe", domain: "places_transport", ar: "الكرة الأرضية والعالم", en: "Global Earth", keywords: ["world", "global", "earth", "country", "عالم", "عالمي", "أرض", "دولة"] },
  { id: "flag_banner", domain: "places_transport", ar: "علم ودولة وعاصمة", en: "National Flag", keywords: ["flag", "country", "capital", "nation", "علم", "دولة", "عاصمة", "وطن"] },
  { id: "home_building", domain: "places_transport", ar: "منزل وعقار سكني", en: "Home & Real Estate", keywords: ["home", "house", "villa", "real estate", "منزل", "بيت", "عقار", "عقارات", "فيلا"] },
  { id: "city_skyline", domain: "places_transport", ar: "مدينة وأبراج", en: "City Skyline", keywords: ["city", "building", "tower", "urban", "مدينة", "أبراج", "عمارة", "مبنى"] },
  { id: "car_sedan", domain: "places_transport", ar: "سيارة ومركبة", en: "Modern Car", keywords: ["car", "auto", "drive", "vehicle", "سيارة", "سيارات", "مركبة", "قيادة"] },
  { id: "plane", domain: "places_transport", ar: "طائرة وسفر جوي", en: "Commercial Plane", keywords: ["plane", "flight", "airport", "travel", "طائرة", "طيران", "مطار", "سفر"] },
  { id: "ship", domain: "places_transport", ar: "سفينة ونقل بحري", en: "Maritime Ship", keywords: ["ship", "port", "ocean", "sea", "سفينة", "ميناء", "بحر", "شحن"] },
  { id: "train", domain: "places_transport", ar: "قطار وسكك حديدية", en: "Express Train", keywords: ["train", "rail", "metro", "express", "قطار", "مترو", "سكة"] },
];

export const OPUS_ICON_SET = new Set<OpusIconKind>(OPUS_ICON_CATALOG.map((i) => i.id));

export interface SuggestedStoryObject {
  id: string;
  label: string;
  icon: OpusIconKind;
  role: "focal" | "supporting" | "accent";
  appearAtNorm: number;
}

export function detectOpusObjectsFromText(
  text: string,
  isAr = true,
  maxItems = 3
): SuggestedStoryObject[] {
  const lower = text.toLowerCase();
  const matched: Array<{ meta: OpusIconMeta; score: number; pos: number }> = [];

  for (const meta of OPUS_ICON_CATALOG) {
    let score = 0;
    let firstPos = 99999;
    for (const kw of meta.keywords) {
      const idx = lower.indexOf(kw.toLowerCase());
      if (idx !== -1) {
        score += kw.length >= 4 ? 2 : 1;
        if (idx < firstPos) firstPos = idx;
      }
    }
    if (score > 0) {
      matched.push({ meta, score, pos: firstPos });
    }
  }

  matched.sort((a, b) => a.pos - b.pos || b.score - a.score);

  const chosen = matched.slice(0, maxItems);
  if (chosen.length === 0) {
    return [
      { id: `obj-auto-0`, label: isAr ? "شرارة الفهم" : "Core Spark", icon: "claude_spark", role: "focal", appearAtNorm: 0.12 },
      { id: `obj-auto-1`, label: isAr ? "بنية الفكرة" : "Key Structure", icon: "layers", role: "supporting", appearAtNorm: 0.38 },
    ];
  }

  return chosen.map((entry, idx) => ({
    id: `obj-det-${idx}-${entry.meta.id}`,
    label: isAr ? entry.meta.ar.split("/")[0].trim() : entry.meta.en,
    icon: entry.meta.id,
    role: idx === 0 ? "focal" : idx === 1 ? "supporting" : "accent",
    appearAtNorm: Number(Math.min(0.75, 0.1 + idx * 0.24).toFixed(2)),
  }));
}

export function inferSingleIconForText(text: string, fallback: OpusIconKind = "claude_spark"): OpusIconKind {
  const lower = text.toLowerCase();
  for (const meta of OPUS_ICON_CATALOG) {
    for (const kw of meta.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return meta.id;
      }
    }
  }
  return fallback;
}

/**
 * Draws crisp Claude Opus geometric vector icons across all 56 categories onto Canvas 2D.
 */
export function drawOpusVectorIcon(
  ctx: CanvasRenderingContext2D,
  kind: OpusIconKind,
  cx: number,
  cy: number,
  size: number,
  primaryColor: string,
  secondaryColor: string,
  softFillColor: string
) {
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = primaryColor;
  ctx.fillStyle = softFillColor;
  ctx.lineWidth = Math.max(1.5, size * 0.082);

  switch (kind) {
    case "claude_spark": {
      const rays = 12;
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2;
        const major = i % 2 === 0;
        const r1 = r * (major ? 0.18 : 0.34);
        const r2 = r * (major ? 1.02 : 0.72);
        ctx.strokeStyle = major ? primaryColor : secondaryColor;
        ctx.lineWidth = Math.max(1.5, size * (major ? 0.095 : 0.065));
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
      break;
    }

    case "brain": {
      const pts: Array<[number, number]> = [
        [-r * 0.58, -r * 0.35],
        [r * 0.58, -r * 0.35],
        [0, -r * 0.68],
        [-r * 0.45, r * 0.48],
        [r * 0.45, r * 0.48],
        [0, r * 0.06],
      ];
      ctx.strokeStyle = secondaryColor;
      ctx.lineWidth = Math.max(1.2, size * 0.062);
      const links: Array<[number, number]> = [
        [0, 2], [2, 1], [0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [3, 4], [0, 3], [1, 4],
      ];
      for (const [a, b] of links) {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      }
      pts.forEach(([px, py], i) => {
        ctx.fillStyle = i === 5 ? primaryColor : softFillColor;
        ctx.strokeStyle = primaryColor;
        ctx.beginPath();
        ctx.arc(px, py, i === 5 ? r * 0.22 : r * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case "layers": {
      for (let i = 2; i >= 0; i--) {
        const oy = (i - 1) * r * 0.42;
        ctx.beginPath();
        ctx.moveTo(0, oy - r * 0.34);
        ctx.lineTo(r * 0.85, oy);
        ctx.lineTo(0, oy + r * 0.34);
        ctx.lineTo(-r * 0.85, oy);
        ctx.closePath();
        ctx.fillStyle = i === 0 ? softFillColor : "rgba(255,255,255,0.08)";
        ctx.strokeStyle = i === 0 ? primaryColor : secondaryColor;
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case "compass": {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -r * 0.45);
      ctx.lineTo(r * 0.14, r * 0.14);
      ctx.lineTo(-r * 0.45, r * 0.45);
      ctx.lineTo(-r * 0.14, -r * 0.14);
      ctx.closePath();
      ctx.fillStyle = primaryColor;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "target": {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "shield_check": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.94);
      ctx.lineTo(r * 0.78, -r * 0.58);
      ctx.quadraticCurveTo(r * 0.78, r * 0.45, 0, r * 0.95);
      ctx.quadraticCurveTo(-r * 0.78, r * 0.45, -r * 0.78, -r * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, r * 0.04);
      ctx.lineTo(-r * 0.08, r * 0.32);
      ctx.lineTo(r * 0.38, -r * 0.24);
      ctx.stroke();
      break;
    }

    case "bolt": {
      ctx.beginPath();
      ctx.moveTo(r * 0.16, -r * 0.96);
      ctx.lineTo(-r * 0.52, r * 0.08);
      ctx.lineTo(r * 0.02, r * 0.08);
      ctx.lineTo(-r * 0.18, r * 0.96);
      ctx.lineTo(r * 0.54, -r * 0.1);
      ctx.lineTo(0, -r * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case "chart_up": {
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, r * 0.75);
      ctx.lineTo(r * 0.85, r * 0.75);
      ctx.stroke();
      [0.45, 0.72, 1.05].forEach((bh, bi) => {
        const bx = -r * 0.62 + bi * r * 0.46;
        const bw = r * 0.28;
        const h = r * bh;
        ctx.fillStyle = bi === 2 ? primaryColor : softFillColor;
        ctx.strokeStyle = primaryColor;
        ctx.fillRect(bx, r * 0.75 - h, bw, h);
        ctx.strokeRect(bx, r * 0.75 - h, bw, h);
      });
      ctx.strokeStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.68, -r * 0.15);
      ctx.lineTo(-r * 0.05, -r * 0.45);
      ctx.lineTo(r * 0.68, -r * 0.88);
      ctx.stroke();
      break;
    }

    case "scale_balance": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.75);
      ctx.lineTo(0, r * 0.8);
      ctx.moveTo(-r * 0.45, r * 0.8);
      ctx.lineTo(r * 0.45, r * 0.8);
      ctx.moveTo(-r * 0.78, -r * 0.42);
      ctx.lineTo(r * 0.78, -r * 0.56);
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      [-0.7, 0.7].forEach((side, si) => {
        const px = side * r;
        const py = si === 0 ? -r * 0.42 : -r * 0.56;
        ctx.beginPath();
        ctx.moveTo(px - r * 0.24, py + r * 0.55);
        ctx.lineTo(px, py);
        ctx.lineTo(px + r * 0.24, py + r * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case "book": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.6);
      ctx.quadraticCurveTo(-r * 0.45, -r * 0.8, -r * 0.88, -r * 0.55);
      ctx.lineTo(-r * 0.88, r * 0.62);
      ctx.quadraticCurveTo(-r * 0.45, r * 0.45, 0, r * 0.72);
      ctx.quadraticCurveTo(r * 0.45, r * 0.45, r * 0.88, r * 0.62);
      ctx.lineTo(r * 0.88, -r * 0.55);
      ctx.quadraticCurveTo(r * 0.45, -r * 0.8, 0, -r * 0.6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.58);
      ctx.lineTo(0, r * 0.7);
      ctx.stroke();
      break;
    }

    case "code_brackets": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, -r * 0.48);
      ctx.lineTo(-r * 0.84, 0);
      ctx.lineTo(-r * 0.36, r * 0.48);
      ctx.moveTo(r * 0.36, -r * 0.48);
      ctx.lineTo(r * 0.84, 0);
      ctx.lineTo(r * 0.36, r * 0.48);
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(r * 0.18, -r * 0.65);
      ctx.lineTo(-r * 0.18, r * 0.65);
      ctx.stroke();
      break;
    }

    case "globe": {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.4, r * 0.88, 0, 0, Math.PI * 2);
      ctx.moveTo(-r * 0.86, 0);
      ctx.lineTo(r * 0.86, 0);
      ctx.stroke();
      break;
    }

    case "clock": {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.5);
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.42, r * 0.22);
      ctx.stroke();
      break;
    }

    case "lightbulb": {
      ctx.beginPath();
      ctx.arc(0, -r * 0.22, r * 0.58, Math.PI * 0.78, Math.PI * 0.22, false);
      ctx.lineTo(r * 0.28, r * 0.46);
      ctx.lineTo(-r * 0.28, r * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, r * 0.68);
      ctx.lineTo(r * 0.24, r * 0.68);
      ctx.moveTo(-r * 0.16, r * 0.86);
      ctx.lineTo(r * 0.16, r * 0.86);
      ctx.stroke();
      break;
    }

    case "key": {
      ctx.beginPath();
      ctx.arc(-r * 0.44, 0, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.06, 0);
      ctx.lineTo(r * 0.84, 0);
      ctx.lineTo(r * 0.84, r * 0.34);
      ctx.moveTo(r * 0.52, 0);
      ctx.lineTo(r * 0.52, r * 0.26);
      ctx.stroke();
      break;
    }

    case "search": {
      ctx.beginPath();
      ctx.arc(-r * 0.16, -r * 0.16, r * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(r * 0.26, r * 0.26);
      ctx.lineTo(r * 0.82, r * 0.82);
      ctx.stroke();
      break;
    }

    case "database": {
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.54, r * 0.72, r * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.54);
      ctx.lineTo(-r * 0.72, r * 0.54);
      ctx.ellipse(0, r * 0.54, r * 0.72, r * 0.26, 0, 0, Math.PI);
      ctx.lineTo(r * 0.72, -r * 0.54);
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.72, r * 0.24, 0, 0, Math.PI);
      ctx.stroke();
      break;
    }

    case "atom": {
      ctx.strokeStyle = secondaryColor;
      [0, Math.PI / 3, -Math.PI / 3].forEach((rot) => {
        ctx.save();
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.92, r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "rocket": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.quadraticCurveTo(r * 0.52, -r * 0.25, r * 0.32, r * 0.55);
      ctx.lineTo(-r * 0.32, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.52, -r * 0.25, 0, -r * 0.95);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.18, r * 0.6);
      ctx.lineTo(0, r * 0.96);
      ctx.lineTo(r * 0.18, r * 0.6);
      ctx.fill();
      break;
    }

    case "users": {
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.34, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.24, r * 0.62, r * 0.52, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(r * 0.42, -r * 0.26, r * 0.22, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case "leaf": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, r * 0.65);
      ctx.quadraticCurveTo(-r * 0.72, -r * 0.72, r * 0.78, -r * 0.78);
      ctx.quadraticCurveTo(r * 0.72, r * 0.72, -r * 0.65, r * 0.65);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.75, r * 0.75);
      ctx.lineTo(r * 0.38, -r * 0.38);
      ctx.stroke();
      break;
    }

    case "trophy": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, -r * 0.75);
      ctx.lineTo(r * 0.56, -r * 0.75);
      ctx.quadraticCurveTo(r * 0.5, r * 0.18, 0, r * 0.25);
      ctx.quadraticCurveTo(-r * 0.5, r * 0.18, -r * 0.56, -r * 0.75);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.25);
      ctx.lineTo(0, r * 0.74);
      ctx.moveTo(-r * 0.42, r * 0.74);
      ctx.lineTo(r * 0.42, r * 0.74);
      ctx.stroke();
      break;
    }

    case "microscope": {
      ctx.fillRect(-r * 0.55, r * 0.68, r * 1.1, r * 0.2);
      ctx.strokeRect(-r * 0.55, r * 0.68, r * 1.1, r * 0.2);
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.64, -Math.PI * 0.4, Math.PI * 0.48);
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, -r * 0.76);
      ctx.lineTo(r * 0.18, -r * 0.08);
      ctx.stroke();
      break;
    }

    case "dna": {
      for (let i = -2; i <= 2; i++) {
        const y = i * r * 0.34;
        const dx = Math.sin(i * 1.1) * r * 0.55;
        ctx.strokeStyle = secondaryColor;
        ctx.beginPath();
        ctx.moveTo(-dx, y);
        ctx.lineTo(dx, y);
        ctx.stroke();
        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        ctx.arc(-dx, y, r * 0.12, 0, Math.PI * 2);
        ctx.arc(dx, y, r * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "stethoscope": {
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.12, r * 0.52, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.76, -r * 0.72);
      ctx.lineTo(-r * 0.76, -r * 0.12);
      ctx.moveTo(r * 0.28, -r * 0.72);
      ctx.lineTo(r * 0.28, -r * 0.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, r * 0.4);
      ctx.quadraticCurveTo(-r * 0.24, r * 0.85, r * 0.36, r * 0.82);
      ctx.quadraticCurveTo(r * 0.76, r * 0.78, r * 0.68, r * 0.24);
      ctx.stroke();
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(r * 0.68, r * 0.18, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "heart_pulse": {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.82);
      ctx.bezierCurveTo(-r * 1.1, r * 0.15, -r * 0.85, -r * 0.8, 0, -r * 0.28);
      ctx.bezierCurveTo(r * 0.85, -r * 0.8, r * 1.1, r * 0.15, 0, r * 0.82);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, 0);
      ctx.lineTo(-r * 0.2, 0);
      ctx.lineTo(-r * 0.05, -r * 0.35);
      ctx.lineTo(r * 0.12, r * 0.32);
      ctx.lineTo(r * 0.28, 0);
      ctx.lineTo(r * 0.54, 0);
      ctx.stroke();
      break;
    }

    case "flask": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, -r * 0.86);
      ctx.lineTo(r * 0.24, -r * 0.86);
      ctx.lineTo(r * 0.2, -r * 0.25);
      ctx.lineTo(r * 0.78, r * 0.75);
      ctx.lineTo(-r * 0.78, r * 0.75);
      ctx.lineTo(-r * 0.2, -r * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.44, r * 0.28);
      ctx.lineTo(r * 0.44, r * 0.28);
      ctx.stroke();
      break;
    }

    case "cpu": {
      ctx.fillRect(-r * 0.52, -r * 0.52, r * 1.04, r * 1.04);
      ctx.strokeRect(-r * 0.52, -r * 0.52, r * 1.04, r * 1.04);
      ctx.strokeStyle = secondaryColor;
      ctx.strokeRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
      [-0.25, 0.25].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(off * r, -r * 0.52); ctx.lineTo(off * r, -r * 0.88);
        ctx.moveTo(off * r, r * 0.52); ctx.lineTo(off * r, r * 0.88);
        ctx.moveTo(-r * 0.52, off * r); ctx.lineTo(-r * 0.88, off * r);
        ctx.moveTo(r * 0.52, off * r); ctx.lineTo(r * 0.88, off * r);
        ctx.stroke();
      });
      break;
    }

    case "network_nodes": {
      const nodes: Array<[number, number]> = [[0, -r * 0.72], [-r * 0.72, r * 0.48], [r * 0.72, r * 0.48], [0, r * 0.08]];
      ctx.strokeStyle = secondaryColor;
      [[0, 3], [1, 3], [2, 3], [0, 1], [0, 2]].forEach(([a, b]) => {
        ctx.beginPath(); ctx.moveTo(nodes[a][0], nodes[a][1]); ctx.lineTo(nodes[b][0], nodes[b][1]); ctx.stroke();
      });
      nodes.forEach(([nx, ny], i) => {
        ctx.fillStyle = i === 3 ? primaryColor : softFillColor;
        ctx.strokeStyle = primaryColor;
        ctx.beginPath(); ctx.arc(nx, ny, r * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      break;
    }

    case "cloud_server": {
      ctx.beginPath();
      ctx.arc(-r * 0.35, r * 0.05, r * 0.38, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(0, -r * 0.24, r * 0.45, Math.PI, 0);
      ctx.arc(r * 0.42, r * 0.05, r * 0.34, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case "lock_key": {
      ctx.strokeRect(-r * 0.62, -r * 0.12, r * 1.24, r * 0.94);
      ctx.fillRect(-r * 0.62, -r * 0.12, r * 1.24, r * 0.94);
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 0.42, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(0, r * 0.34, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "coins": {
      ctx.beginPath();
      ctx.arc(-r * 0.2, r * 0.1, r * 0.56, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(r * 0.28, -r * 0.18, r * 0.52, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      break;
    }

    case "briefcase": {
      ctx.fillRect(-r * 0.8, -r * 0.38, r * 1.6, r * 1.1);
      ctx.strokeRect(-r * 0.8, -r * 0.38, r * 1.6, r * 1.1);
      ctx.beginPath();
      ctx.moveTo(-r * 0.32, -r * 0.38);
      ctx.lineTo(-r * 0.32, -r * 0.72);
      ctx.lineTo(r * 0.32, -r * 0.72);
      ctx.lineTo(r * 0.32, -r * 0.38);
      ctx.stroke();
      break;
    }

    case "bank": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85); ctx.lineTo(r * 0.85, -r * 0.34); ctx.lineTo(-r * 0.85, -r * 0.34); ctx.closePath();
      ctx.fill(); ctx.stroke();
      [-0.5, 0, 0.5].forEach((px) => {
        ctx.beginPath(); ctx.moveTo(px * r, -r * 0.34); ctx.lineTo(px * r, r * 0.65); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(-r * 0.85, r * 0.65); ctx.lineTo(r * 0.85, r * 0.65); ctx.stroke();
      break;
    }

    case "gavel": {
      ctx.save(); ctx.rotate(-Math.PI / 5);
      ctx.fillRect(-r * 0.45, -r * 0.65, r * 0.9, r * 0.42);
      ctx.strokeRect(-r * 0.45, -r * 0.65, r * 0.9, r * 0.42);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.23); ctx.lineTo(0, r * 0.75); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath(); ctx.moveTo(-r * 0.75, r * 0.8); ctx.lineTo(r * 0.75, r * 0.8); ctx.stroke();
      break;
    }

    case "graduation_cap": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68); ctx.lineTo(r * 0.92, -r * 0.18); ctx.lineTo(0, r * 0.32); ctx.lineTo(-r * 0.92, -r * 0.18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath(); ctx.moveTo(-r * 0.46, r * 0.1); ctx.lineTo(-r * 0.46, r * 0.62); ctx.lineTo(r * 0.46, r * 0.62); ctx.lineTo(r * 0.46, r * 0.1); ctx.stroke();
      break;
    }

    case "palette": {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0.4, Math.PI * 1.9);
      ctx.quadraticCurveTo(r * 0.2, r * 0.1, r * 0.6, r * 0.35);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      [[-0.3, -0.3], [0.15, -0.45], [-0.42, 0.15]].forEach(([dx, dy]) => {
        ctx.fillStyle = secondaryColor; ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.13, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }

    case "camera": {
      ctx.fillRect(-r * 0.82, -r * 0.45, r * 1.64, r * 1.1);
      ctx.strokeRect(-r * 0.82, -r * 0.45, r * 1.64, r * 1.1);
      ctx.beginPath(); ctx.moveTo(-r * 0.32, -r * 0.45); ctx.lineTo(-r * 0.18, -r * 0.72); ctx.lineTo(r * 0.18, -r * 0.72); ctx.lineTo(r * 0.32, -r * 0.45); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.32, 0, Math.PI * 2); ctx.stroke();
      break;
    }

    case "music_note": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * 0.52); ctx.lineTo(-r * 0.2, -r * 0.68); ctx.lineTo(r * 0.6, -r * 0.82); ctx.lineTo(r * 0.6, r * 0.36);
      ctx.stroke();
      ctx.fillStyle = primaryColor;
      ctx.beginPath(); ctx.arc(-r * 0.42, r * 0.54, r * 0.24, 0, Math.PI * 2); ctx.arc(r * 0.38, r * 0.38, r * 0.24, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case "microphone": {
      ctx.beginPath();
      ctx.roundRect(-r * 0.28, -r * 0.84, r * 0.56, r * 0.96, r * 0.28);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.54, 0, Math.PI); ctx.moveTo(0, r * 0.42); ctx.lineTo(0, r * 0.84); ctx.moveTo(-r * 0.35, r * 0.84); ctx.lineTo(r * 0.35, r * 0.84); ctx.stroke();
      break;
    }

    case "factory": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, r * 0.72); ctx.lineTo(-r * 0.85, -r * 0.2); ctx.lineTo(-r * 0.3, r * 0.15);
      ctx.lineTo(-r * 0.3, -r * 0.2); ctx.lineTo(r * 0.25, r * 0.15); ctx.lineTo(r * 0.25, -r * 0.72);
      ctx.lineTo(r * 0.75, -r * 0.72); ctx.lineTo(r * 0.85, r * 0.72); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }

    case "wrench": {
      ctx.beginPath();
      ctx.arc(-r * 0.45, -r * 0.45, r * 0.36, 0.5, Math.PI * 1.75);
      ctx.moveTo(-r * 0.2, -r * 0.2);
      ctx.lineTo(r * 0.72, r * 0.72);
      ctx.stroke();
      break;
    }

    case "hammer": {
      ctx.fillRect(-r * 0.65, -r * 0.72, r * 1.3, r * 0.42);
      ctx.strokeRect(-r * 0.65, -r * 0.72, r * 1.3, r * 0.42);
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.3); ctx.lineTo(0, r * 0.84); ctx.stroke();
      break;
    }

    case "wheat": {
      ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.82); ctx.lineTo(r * 0.55, -r * 0.65); ctx.stroke();
      [[-0.1, 0.3], [0.15, 0], [0.35, -0.3]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.ellipse(px * r - r * 0.18, py * r - r * 0.1, r * 0.2, r * 0.1, -0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(px * r + r * 0.18, py * r + r * 0.1, r * 0.2, r * 0.1, 0.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      break;
    }

    case "sun_energy": {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
        ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
        ctx.stroke();
      }
      break;
    }

    case "droplet": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.quadraticCurveTo(r * 0.82, r * 0.15, 0, r * 0.88);
      ctx.quadraticCurveTo(-r * 0.82, r * 0.15, 0, -r * 0.9);
      ctx.fill(); ctx.stroke();
      break;
    }

    case "mountain": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, r * 0.68); ctx.lineTo(-r * 0.2, -r * 0.72); ctx.lineTo(r * 0.15, r * 0.05);
      ctx.lineTo(r * 0.48, -r * 0.42); ctx.lineTo(r * 0.92, r * 0.68); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }

    case "home_building": {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86); ctx.lineTo(r * 0.85, -r * 0.12); ctx.lineTo(r * 0.66, -r * 0.12);
      ctx.lineTo(r * 0.66, r * 0.78); ctx.lineTo(-r * 0.66, r * 0.78); ctx.lineTo(-r * 0.66, -r * 0.12);
      ctx.lineTo(-r * 0.85, -r * 0.12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.strokeRect(-r * 0.18, r * 0.2, r * 0.36, r * 0.58);
      break;
    }

    case "city_skyline": {
      ctx.fillRect(-r * 0.78, -r * 0.22, r * 0.44, r * 0.98);
      ctx.strokeRect(-r * 0.78, -r * 0.22, r * 0.44, r * 0.98);
      ctx.fillRect(-r * 0.26, -r * 0.78, r * 0.54, r * 1.54);
      ctx.strokeRect(-r * 0.26, -r * 0.78, r * 0.54, r * 1.54);
      ctx.fillRect(r * 0.36, -r * 0.04, r * 0.42, r * 0.8);
      ctx.strokeRect(r * 0.36, -r * 0.04, r * 0.42, r * 0.8);
      break;
    }

    case "car_sedan": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.35); ctx.lineTo(-r * 0.82, -r * 0.05); ctx.lineTo(-r * 0.45, -r * 0.48);
      ctx.lineTo(r * 0.36, -r * 0.48); ctx.lineTo(r * 0.78, -r * 0.05); ctx.lineTo(r * 0.86, r * 0.35); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = secondaryColor;
      ctx.beginPath(); ctx.arc(-r * 0.46, r * 0.45, r * 0.22, 0, Math.PI * 2); ctx.arc(r * 0.48, r * 0.45, r * 0.22, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case "plane": {
      ctx.beginPath();
      ctx.moveTo(r * 0.9, 0); ctx.lineTo(r * 0.12, -r * 0.18); ctx.lineTo(-r * 0.3, -r * 0.84);
      ctx.lineTo(-r * 0.48, -r * 0.84); ctx.lineTo(-r * 0.22, -r * 0.16); ctx.lineTo(-r * 0.78, -r * 0.18);
      ctx.lineTo(-r * 0.92, -r * 0.42); ctx.lineTo(-r * 0.9, 0);
      ctx.lineTo(-r * 0.78, r * 0.18); ctx.lineTo(-r * 0.22, r * 0.16); ctx.lineTo(-r * 0.48, r * 0.84);
      ctx.lineTo(-r * 0.3, r * 0.84); ctx.lineTo(r * 0.12, r * 0.18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }

    case "ship": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, r * 0.2); ctx.lineTo(r * 0.88, r * 0.2); ctx.lineTo(r * 0.62, r * 0.72); ctx.lineTo(-r * 0.62, r * 0.72); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeRect(-r * 0.42, -r * 0.32, r * 0.84, r * 0.52);
      ctx.beginPath(); ctx.moveTo(0, -r * 0.32); ctx.lineTo(0, -r * 0.72); ctx.stroke();
      break;
    }

    case "train": {
      ctx.beginPath();
      ctx.roundRect(-r * 0.56, -r * 0.8, r * 1.12, r * 1.32, r * 0.22);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.strokeRect(-r * 0.36, -r * 0.56, r * 0.72, r * 0.42);
      ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.85); ctx.lineTo(-r * 0.3, r * 0.52); ctx.moveTo(r * 0.5, r * 0.85); ctx.lineTo(r * 0.3, r * 0.52); ctx.stroke();
      break;
    }

    case "flag_banner": {
      ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.86); ctx.lineTo(-r * 0.62, r * 0.88); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.78);
      ctx.quadraticCurveTo(0, -r * 0.92, r * 0.72, -r * 0.68);
      ctx.lineTo(r * 0.72, r * 0.14);
      ctx.quadraticCurveTo(0, -r * 0.08, -r * 0.62, r * 0.08);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }

    case "utensils": {
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.8); ctx.lineTo(-r * 0.34, r * 0.82);
      ctx.moveTo(-r * 0.56, -r * 0.8); ctx.lineTo(-r * 0.56, -r * 0.25); ctx.lineTo(-r * 0.12, -r * 0.25); ctx.lineTo(-r * 0.12, -r * 0.8);
      ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath();
      ctx.arc(r * 0.38, -r * 0.42, r * 0.26, 0, Math.PI * 2);
      ctx.moveTo(r * 0.38, -r * 0.16); ctx.lineTo(r * 0.38, r * 0.82);
      ctx.stroke();
      break;
    }

    case "apple_fruit": {
      ctx.beginPath();
      ctx.arc(-r * 0.24, r * 0.12, r * 0.46, Math.PI * 0.45, Math.PI * 1.85);
      ctx.arc(r * 0.24, r * 0.12, r * 0.46, Math.PI * 1.15, Math.PI * 0.55);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = secondaryColor;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.35); ctx.quadraticCurveTo(r * 0.18, -r * 0.82, r * 0.38, -r * 0.72); ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws an AI- or procedurally-synthesized Claude Opus duotone geometric icon spec.
 */
export function drawOpusCustomIcon(
  ctx: CanvasRenderingContext2D,
  spec: OpusCustomIconSpec,
  cx: number,
  cy: number,
  size: number,
  primaryColor: string,
  secondaryColor: string,
  softFillColor: string
) {
  const r = size * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const baseLw = Math.max(1.4, size * 0.08);

  const resolveFill = (role?: string): string | null => {
    if (role === "primary") return primaryColor;
    if (role === "secondary") return secondaryColor;
    if (role === "soft") return softFillColor;
    return null;
  };

  const resolveStroke = (role?: string): string | null => {
    if (role === "secondary") return secondaryColor;
    if (role === "none") return null;
    return primaryColor;
  };

  for (const shape of spec.shapes || []) {
    const lwScale = typeof shape.strokeWidthScale === "number" ? shape.strokeWidthScale : 1;
    ctx.lineWidth = Math.max(1.1, baseLw * lwScale);
    ctx.setLineDash(shape.dashed ? [Math.max(2, size * 0.09), Math.max(2, size * 0.09)] : []);

    const fillC = resolveFill(shape.fillRole);
    const strokeC = resolveStroke(shape.strokeRole);

    if (shape.kind === "circle") {
      const sx = (shape.cx ?? 0) * r;
      const sy = (shape.cy ?? 0) * r;
      const sr = Math.max(1.5, (shape.r ?? 0.35) * r);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      if (fillC) {
        ctx.fillStyle = fillC;
        ctx.fill();
      }
      if (strokeC) {
        ctx.strokeStyle = strokeC;
        ctx.stroke();
      }
    } else if (shape.kind === "arc") {
      const sx = (shape.cx ?? 0) * r;
      const sy = (shape.cy ?? 0) * r;
      const sr = Math.max(1.5, (shape.r ?? 0.45) * r);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, shape.startAngle ?? 0, shape.endAngle ?? Math.PI);
      if (fillC) {
        ctx.fillStyle = fillC;
        ctx.fill();
      }
      if (strokeC) {
        ctx.strokeStyle = strokeC;
        ctx.stroke();
      }
    } else if (shape.kind === "rect") {
      const sx = (shape.x ?? -0.45) * r;
      const sy = (shape.y ?? -0.45) * r;
      const sw = (shape.w ?? 0.9) * r;
      const sh = (shape.h ?? 0.9) * r;
      const srx = (shape.rx ?? 0.08) * r;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, srx);
      if (fillC) {
        ctx.fillStyle = fillC;
        ctx.fill();
      }
      if (strokeC) {
        ctx.strokeStyle = strokeC;
        ctx.stroke();
      }
    } else if (shape.kind === "line") {
      ctx.beginPath();
      ctx.moveTo((shape.x1 ?? -0.5) * r, (shape.y1 ?? 0) * r);
      ctx.lineTo((shape.x2 ?? 0.5) * r, (shape.y2 ?? 0) * r);
      if (strokeC) {
        ctx.strokeStyle = strokeC;
        ctx.stroke();
      }
    } else if (shape.kind === "polygon" && Array.isArray(shape.points) && shape.points.length >= 3) {
      ctx.beginPath();
      shape.points.forEach(([px, py], pi) => {
        if (pi === 0) ctx.moveTo(px * r, py * r);
        else ctx.lineTo(px * r, py * r);
      });
      ctx.closePath();
      if (fillC) {
        ctx.fillStyle = fillC;
        ctx.fill();
      }
      if (strokeC) {
        ctx.strokeStyle = strokeC;
        ctx.stroke();
      }
    }
  }

  ctx.setLineDash([]);
  ctx.restore();
}
