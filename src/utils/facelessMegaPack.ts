import type { FacelessSceneAsset, FacelessStyleId } from "./facelessStylesTypes";

export type MegaBgPattern =
  | "sunburst"
  | "grid"
  | "dot_grid"
  | "lined"
  | "blueprint"
  | "chalkboard"
  | "corkboard"
  | "halftone"
  | "film_strip"
  | "world_map"
  | "watercolor"
  | "cosmos"
  | "kraft"
  | "hatch_sky"
  | "radar"
  | "split_editorial"
  | "postal"
  | "legal_pad"
  | "art_deco"
  | "cyber_grid"
  | "concrete"
  | "sticky_wall"
  | "botanical"
  | "crumpled"
  | "sunset"
  | "tv_static"
  | "magazine"
  | "coffee_stain"
  | "newsprint"
  | "chevron"
  | "waves"
  | "diagonal_stripes"
  | "speed_lines";

export interface MegaBackgroundPreset {
  id: string;
  ar: string;
  en: string;
  target: "both" | "motion_collage" | "doodle_animation" | "motion_comics";
  bg1: string;
  bg2: string;
  accent: string;
  ink: string;
  pattern: MegaBgPattern;
  isDark?: boolean;
}

export const MEGA_BACKGROUND_PRESETS: MegaBackgroundPreset[] = [
  // Motion Collage Signature Backgrounds (16)
  { id: "mc_sunburst_orange", ar: "أشعة شمسية برتقالية", en: "Orange Sunburst", target: "motion_collage", bg1: "#f5efe2", bg2: "#dfd4be", accent: "#c85214", ink: "#1c1917", pattern: "sunburst" },
  { id: "mc_aged_newsprint", ar: "جريدة أرشيفية قديمة", en: "Aged Newsprint", target: "motion_collage", bg1: "#efe6d3", bg2: "#d3c3a5", accent: "#b91c1c", ink: "#1c1917", pattern: "newsprint" },
  { id: "mc_corkboard", ar: "لوحة تحقيقات وفلين", en: "Detective Corkboard", target: "motion_collage", bg1: "#b98652", bg2: "#8f6134", accent: "#dc2626", ink: "#fef3c7", pattern: "corkboard", isDark: true },
  { id: "mc_vintage_map", ar: "خريطة عالم أثرية", en: "Vintage World Map", target: "motion_collage", bg1: "#e6d8b9", bg2: "#c2ab7f", accent: "#9a3412", ink: "#292524", pattern: "world_map" },
  { id: "mc_film_noir", ar: "شريط سينما نوار", en: "Film Strip Noir", target: "motion_collage", bg1: "#1f242d", bg2: "#0d1117", accent: "#f59e0b", ink: "#f8fafc", pattern: "film_strip", isDark: true },
  { id: "mc_coffee_manuscript", ar: "مخطوطة بقع قهوة", en: "Coffee Manuscript", target: "motion_collage", bg1: "#e8dac0", bg2: "#c8b08a", accent: "#78350f", ink: "#271c10", pattern: "coffee_stain" },
  { id: "mc_sepia_postal", ar: "طوابع بريد سيبيا", en: "Sepia Postal Archive", target: "motion_collage", bg1: "#dfd0b6", bg2: "#bda682", accent: "#991b1b", ink: "#292018", pattern: "postal" },
  { id: "mc_editorial_split", ar: "انقسام صحفي كريم/داكن", en: "Editorial Split", target: "motion_collage", bg1: "#f5f1e8", bg2: "#18202c", accent: "#ea580c", ink: "#111827", pattern: "split_editorial" },
  { id: "mc_art_deco", ar: "آرت ديكو ذهبي فاخر", en: "Art Deco Gold", target: "motion_collage", bg1: "#1b2029", bg2: "#0f141c", accent: "#eab308", ink: "#fef9c3", pattern: "art_deco", isDark: true },
  { id: "mc_kraft_cardboard", ar: "ورق كرافت بني", en: "Kraft Cardboard", target: "motion_collage", bg1: "#c79e72", bg2: "#a67c52", accent: "#7c2d12", ink: "#1c1917", pattern: "kraft" },
  { id: "mc_urban_concrete", ar: "ملصق خرسانة حضرية", en: "Urban Concrete Poster", target: "motion_collage", bg1: "#cbd5e1", bg2: "#94a3b8", accent: "#e11d48", ink: "#0f172a", pattern: "concrete" },
  { id: "mc_magazine_spread", ar: "صفحة مجلة عصرية", en: "Magazine Spread", target: "motion_collage", bg1: "#f8f4ed", bg2: "#e7e0d2", accent: "#0284c7", ink: "#0f172a", pattern: "magazine" },
  { id: "mc_retro_tv", ar: "تلفاز ريترو عتيق", en: "Retro TV Static", target: "motion_collage", bg1: "#334155", bg2: "#1e293b", accent: "#38bdf8", ink: "#f1f5f9", pattern: "tv_static", isDark: true },
  { id: "mc_comic_halftone", ar: "نقاط هالفتون كريمية", en: "Cream Pop Halftone", target: "motion_collage", bg1: "#fef3c7", bg2: "#fde68a", accent: "#dc2626", ink: "#111827", pattern: "halftone" },
  { id: "mc_radar_intel", ar: "شاشة رادار استخبارات", en: "Intel Radar Scope", target: "motion_collage", bg1: "#0c1f1a", bg2: "#050e0c", accent: "#10b981", ink: "#d1fae5", pattern: "radar", isDark: true },
  { id: "mc_warm_sunset", ar: "غروب دافئ وثائقي", en: "Documentary Sunset", target: "motion_collage", bg1: "#fde68a", bg2: "#fb923c", accent: "#9a3412", ink: "#1c1917", pattern: "sunset" },

  // Doodle Animation Signature Backgrounds (16)
  { id: "dd_notebook_grid", ar: "دفتر مربعات + مسطرة", en: "Grid Paper + Ruler", target: "doodle_animation", bg1: "#f9f7ef", bg2: "#f1ede0", accent: "#f97316", ink: "#111827", pattern: "grid" },
  { id: "dd_dot_journal", ar: "دفتر نقاط (Bullet Journal)", en: "Bullet Dot Grid", target: "doodle_animation", bg1: "#fbfaf6", bg2: "#f0ece1", accent: "#0ea5e9", ink: "#0f172a", pattern: "dot_grid" },
  { id: "dd_lined_notebook", ar: "دفتر مدرسي مسطر", en: "School Lined Paper", target: "doodle_animation", bg1: "#fffdf7", bg2: "#f5f1e6", accent: "#ef4444", ink: "#1e293b", pattern: "lined" },
  { id: "dd_yellow_legal", ar: "ورقة ملاحظات صفراء", en: "Yellow Legal Pad", target: "doodle_animation", bg1: "#fef9c3", bg2: "#fef08a", accent: "#dc2626", ink: "#1c1917", pattern: "legal_pad" },
  { id: "dd_chalkboard", ar: "سبورة سوداء طباشيرية", en: "Dark Chalkboard", target: "doodle_animation", bg1: "#1f2933", bg2: "#12181f", accent: "#fde047", ink: "#f8fafc", pattern: "chalkboard", isDark: true },
  { id: "dd_greenboard", ar: "سبورة مدرسية خضراء", en: "Classic Greenboard", target: "doodle_animation", bg1: "#1c4a35", bg2: "#113022", accent: "#fef08a", ink: "#f8fafc", pattern: "chalkboard", isDark: true },
  { id: "dd_blueprint", ar: "مخطط هندسي أزرق (Blueprint)", en: "Engineering Blueprint", target: "doodle_animation", bg1: "#134e9c", bg2: "#0c356d", accent: "#7dd3fc", ink: "#ffffff", pattern: "blueprint", isDark: true },
  { id: "dd_sky_hatch", ar: "تظليل ماركر سماوي", en: "Sky Marker Hatch", target: "doodle_animation", bg1: "#f9f7ef", bg2: "#e0f2fe", accent: "#0284c7", ink: "#0f172a", pattern: "hatch_sky" },
  { id: "dd_watercolor", ar: "ورق ألوان مائية باستيل", en: "Pastel Watercolor", target: "doodle_animation", bg1: "#fdf2f8", bg2: "#e0f2fe", accent: "#ec4899", ink: "#1e293b", pattern: "watercolor" },
  { id: "dd_cosmos_sketch", ar: "فضاء كوني مرسوم باليد", en: "Cosmic Starfield Sketch", target: "doodle_animation", bg1: "#1e1b4b", bg2: "#0f172a", accent: "#fde047", ink: "#f8fafc", pattern: "cosmos", isDark: true },
  { id: "dd_cyber_grid", ar: "شبكة نيون رقمية", en: "Neon Cyber Grid", target: "doodle_animation", bg1: "#0f172a", bg2: "#020617", accent: "#22d3ee", ink: "#f8fafc", pattern: "cyber_grid", isDark: true },
  { id: "dd_sticky_wall", ar: "جدار ملاحظات باستيل", en: "Pastel Sticky Wall", target: "doodle_animation", bg1: "#f1f5f9", bg2: "#e2e8f0", accent: "#f59e0b", ink: "#0f172a", pattern: "sticky_wall" },
  { id: "dd_botanical", ar: "رق نباتي طبيعي", en: "Botanical Parchment", target: "doodle_animation", bg1: "#f2f7ec", bg2: "#dce9cd", accent: "#16a34a", ink: "#14532d", pattern: "botanical" },
  { id: "dd_crumpled_white", ar: "ورقة رسم بيضاء مجعدة", en: "Crumpled Sketch Paper", target: "doodle_animation", bg1: "#ffffff", bg2: "#e5e7eb", accent: "#3b82f6", ink: "#111827", pattern: "crumpled" },
  { id: "dd_chevron_pop", ar: "خطوط متعرجة مرحة", en: "Pop Chevron Doodle", target: "doodle_animation", bg1: "#fff7ed", bg2: "#ffedd5", accent: "#ea580c", ink: "#1c1917", pattern: "chevron" },
  { id: "dd_wave_notebook", ar: "موجات هادئة للتعليم", en: "Calm Study Waves", target: "doodle_animation", bg1: "#eff6ff", bg2: "#dbeafe", accent: "#2563eb", ink: "#1e3a8a", pattern: "waves" },

  // Extra Motion Collage Backgrounds (+8 = 24 Collage)
  { id: "mc_crimson_noir", ar: "أرشيف قرمزي درامي", en: "Crimson Noir Archive", target: "motion_collage", bg1: "#450a0a", bg2: "#1c0505", accent: "#f87171", ink: "#fef2f2", pattern: "halftone", isDark: true },
  { id: "mc_mint_retro", ar: "بوستر نعناع ريترو", en: "Retro Mint Poster", target: "motion_collage", bg1: "#d1fae5", bg2: "#6ee7b7", accent: "#065f46", ink: "#022c22", pattern: "sunburst" },
  { id: "mc_cobalt_press", ar: "صفحة صحفية زرقاء", en: "Cobalt Press Cutout", target: "motion_collage", bg1: "#1e3a8a", bg2: "#0f172a", accent: "#fbbf24", ink: "#f8fafc", pattern: "magazine", isDark: true },
  { id: "mc_sand_desert", ar: "رمال صحراوية تاريخية", en: "Historic Desert Sand", target: "motion_collage", bg1: "#f5deb3", bg2: "#d2a679", accent: "#7c2d12", ink: "#291809", pattern: "world_map" },
  { id: "mc_stripes_editorial", ar: "شرائط تحريرية مائلة", en: "Editorial Diagonal Stripes", target: "motion_collage", bg1: "#f8fafc", bg2: "#e2e8f0", accent: "#f97316", ink: "#0f172a", pattern: "diagonal_stripes" },
  { id: "mc_teal_intel", ar: "ملف استخبارات فيروزي", en: "Teal Dossier Wall", target: "motion_collage", bg1: "#134e4a", bg2: "#042f2e", accent: "#2dd4bf", ink: "#ecfdf5", pattern: "corkboard", isDark: true },
  { id: "mc_gold_documentary", ar: "وثائقي ذهبي فاخر", en: "Luxury Gold Doc", target: "motion_collage", bg1: "#292524", bg2: "#0c0a09", accent: "#eab308", ink: "#fefce8", pattern: "art_deco", isDark: true },
  { id: "mc_rose_editorial", ar: "مجلة وردية كلاسيكية", en: "Rose Editorial Spread", target: "motion_collage", bg1: "#ffe4e6", bg2: "#fecdd3", accent: "#be123c", ink: "#4c0519", pattern: "newsprint" },

  // Extra Doodle Animation Backgrounds (+8 = 24 Doodle)
  { id: "dd_purple_chalk", ar: "سبورة بنفسجية إبداعية", en: "Creative Purple Board", target: "doodle_animation", bg1: "#3b0764", bg2: "#1e1b4b", accent: "#f0abfc", ink: "#faf5ff", pattern: "chalkboard", isDark: true },
  { id: "dd_orange_sketch", ar: "دفتر برتقالي حماس", en: "Warm Orange Sketch", target: "doodle_animation", bg1: "#fff7ed", bg2: "#fed7aa", accent: "#c2410c", ink: "#431407", pattern: "dot_grid" },
  { id: "dd_mint_study", ar: "ورق دراسة أخضر هادئ", en: "Mint Study Grid", target: "doodle_animation", bg1: "#ecfdf5", bg2: "#d1fae5", accent: "#059669", ink: "#064e3b", pattern: "grid" },
  { id: "dd_pink_marker", ar: "تظليل ماركر وردي", en: "Pink Marker Hatch", target: "doodle_animation", bg1: "#fff1f2", bg2: "#ffe4e6", accent: "#e11d48", ink: "#4c0519", pattern: "hatch_sky" },
  { id: "dd_dark_blueprint", ar: "مخطط ليلي هندسي", en: "Midnight Blueprint", target: "doodle_animation", bg1: "#0c1e35", bg2: "#06101e", accent: "#38bdf8", ink: "#e0f2fe", pattern: "blueprint", isDark: true },
  { id: "dd_sunny_rays", ar: "خلفية تعليمية مشرقة", en: "Sunny Classroom Rays", target: "doodle_animation", bg1: "#fefce8", bg2: "#fef08a", accent: "#ea580c", ink: "#1c1917", pattern: "sunburst" },
  { id: "dd_notebook_pink", ar: "دفتر ملاحظات باستيل", en: "Pastel Lined Pad", target: "doodle_animation", bg1: "#fdf4ff", bg2: "#fae8ff", accent: "#c026d3", ink: "#4a044e", pattern: "lined" },
  { id: "dd_doodle_stripes", ar: "دفتر شرائط مائلة", en: "Diagonal Doodle Pad", target: "doodle_animation", bg1: "#f0f9ff", bg2: "#e0f2fe", accent: "#0284c7", ink: "#0c4a6e", pattern: "diagonal_stripes" },

  // Motion Comics Signature Backgrounds (+24 = 72 Total!)
  { id: "mcx_action_blue_red", ar: "كوميكس أزرق × قرمزي", en: "Comic Blue vs Crimson", target: "motion_comics", bg1: "#1d4ed8", bg2: "#7f1d1d", accent: "#22d3ee", ink: "#f8fafc", pattern: "halftone", isDark: true },
  { id: "mcx_speed_yellow", ar: "خطوط سرعة مانجا صفراء", en: "Manga Yellow Speedlines", target: "motion_comics", bg1: "#facc15", bg2: "#f97316", accent: "#0f172a", ink: "#0f172a", pattern: "speed_lines" },
  { id: "mcx_speed_crimson", ar: "انفجار سرعة قرمزي", en: "Crimson Action Speed", target: "motion_comics", bg1: "#dc2626", bg2: "#450a0a", accent: "#fde047", ink: "#ffffff", pattern: "speed_lines", isDark: true },
  { id: "mcx_speed_cyan", ar: "خطوط طاقة سماوية", en: "Cyan Energy Speedlines", target: "motion_comics", bg1: "#0891b2", bg2: "#082f49", accent: "#67e8f9", ink: "#f0f9ff", pattern: "speed_lines", isDark: true },
  { id: "mcx_noir_shadow", ar: "زقاق نوار مظلم", en: "Dark Noir Alley", target: "motion_comics", bg1: "#18181b", bg2: "#09090b", accent: "#ef4444", ink: "#f4f4f5", pattern: "film_strip", isDark: true },
  { id: "mcx_horror_blood", ar: "رعب وضباب قرمزي", en: "Horror Crimson Fog", target: "motion_comics", bg1: "#4c0519", bg2: "#090406", accent: "#fb7185", ink: "#fff1f2", pattern: "halftone", isDark: true },
  { id: "mcx_cyber_city", ar: "مدينة سايبر نيون", en: "Cyberpunk Neon Grid", target: "motion_comics", bg1: "#3b0764", bg2: "#090d16", accent: "#22d3ee", ink: "#f8fafc", pattern: "cyber_grid", isDark: true },
  { id: "mcx_neon_pink", ar: "أكشن نيون وردي/بنفسجي", en: "Vaporwave Comic Pop", target: "motion_comics", bg1: "#db2777", bg2: "#312e81", accent: "#fde047", ink: "#ffffff", pattern: "diagonal_stripes", isDark: true },
  { id: "mcx_lava_boss", ar: "حمم مواجهة الزعيم", en: "Volcano Boss Battle", target: "motion_comics", bg1: "#b91c1c", bg2: "#1c0a00", accent: "#fb923c", ink: "#fef3c7", pattern: "sunburst", isDark: true },
  { id: "mcx_space_war", ar: "معركة الفضاء والنجوم", en: "Cosmic Star Battle", target: "motion_comics", bg1: "#0f172a", bg2: "#020617", accent: "#a855f7", ink: "#f8fafc", pattern: "cosmos", isDark: true },
  { id: "mcx_pop_orange", ar: "بوب آرت برتقالي كوميكس", en: "Pop Art Orange", target: "motion_comics", bg1: "#ffedd5", bg2: "#fb923c", accent: "#9a3412", ink: "#0f172a", pattern: "halftone" },
  { id: "mcx_toxic_green", ar: "مختبر إشعاعي أخضر", en: "Toxic Lab Green", target: "motion_comics", bg1: "#14532d", bg2: "#052e16", accent: "#4ade80", ink: "#dcfce7", pattern: "radar", isDark: true },
  { id: "mcx_detective_red", ar: "لوحة أدلة وجريمة", en: "Crime Evidence Board", target: "motion_comics", bg1: "#451a03", bg2: "#1c0a00", accent: "#ef4444", ink: "#fef3c7", pattern: "corkboard", isDark: true },
  { id: "mcx_golden_hero", ar: "هالة بطل ذهبية", en: "Golden Hero Aura", target: "motion_comics", bg1: "#fde047", bg2: "#d97706", accent: "#1e293b", ink: "#0f172a", pattern: "sunburst" },
  { id: "mcx_stealth_teal", ar: "مهمة تجسس ليلية", en: "Stealth Teal Mission", target: "motion_comics", bg1: "#115e59", bg2: "#042f2e", accent: "#2dd4bf", ink: "#f0fdfa", pattern: "blueprint", isDark: true },
  { id: "mcx_lightning_indigo", ar: "عاصفة رعدية بنفسجية", en: "Thunder Storm Indigo", target: "motion_comics", bg1: "#312e81", bg2: "#0f172a", accent: "#facc15", ink: "#e0e7ff", pattern: "speed_lines", isDark: true },
  { id: "mcx_retro_magenta", ar: "كوميكس الثمانينات وردي", en: "80s Retro Magenta", target: "motion_comics", bg1: "#be185d", bg2: "#1f2937", accent: "#38bdf8", ink: "#fdf2f8", pattern: "halftone", isDark: true },
  { id: "mcx_ice_freeze", ar: "ضربة جليد زرقاء", en: "Arctic Freeze Burst", target: "motion_comics", bg1: "#e0f2fe", bg2: "#0284c7", accent: "#0369a1", ink: "#0f172a", pattern: "speed_lines" },
  { id: "mcx_sepia_pulp", ar: "قصة مجلة بولب قديمة", en: "Vintage Pulp Magazine", target: "motion_comics", bg1: "#f5e6c8", bg2: "#d4b483", accent: "#b91c1c", ink: "#1c1917", pattern: "newsprint" },
  { id: "mcx_matrix_hack", ar: "اختراق خزنة رقمية", en: "Matrix Hack Grid", target: "motion_comics", bg1: "#022c22", bg2: "#020617", accent: "#10b981", ink: "#a7f3d0", pattern: "cyber_grid", isDark: true },
  { id: "mcx_sunset_chase", ar: "مطاردة غروب المدينة", en: "Rooftop Sunset Chase", target: "motion_comics", bg1: "#fb923c", bg2: "#4c1d95", accent: "#fde047", ink: "#ffffff", pattern: "diagonal_stripes", isDark: true },
  { id: "mcx_silver_manga", ar: "مانجا أبيض وأسود حبر", en: "Classic Ink Manga", target: "motion_comics", bg1: "#f8fafc", bg2: "#cbd5e1", accent: "#0f172a", ink: "#0f172a", pattern: "speed_lines" },
  { id: "mcx_deep_ocean", ar: "أعماق الغواصة والوحش", en: "Deep Trench Mystery", target: "motion_comics", bg1: "#0c4a6e", bg2: "#020617", accent: "#38bdf8", ink: "#e0f2fe", pattern: "waves", isDark: true },
  { id: "mcx_hazard_stripes", ar: "منطقة خطر محظورة", en: "Hazard Zone Stripes", target: "motion_comics", bg1: "#18181b", bg2: "#27272a", accent: "#facc15", ink: "#fef08a", pattern: "diagonal_stripes", isDark: true },
];

export function getMegaBackgroundById(id?: string): MegaBackgroundPreset | undefined {
  if (!id) return undefined;
  return MEGA_BACKGROUND_PRESETS.find((b) => b.id === id);
}

/**
 * Renders any of the 32 rich Motion Collage & Doodle Animation backgrounds cleanly on Canvas 2D.
 */
export function drawMegaBackgroundPreset(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  preset: MegaBackgroundPreset,
  tNorm: number
) {
  ctx.save();
  const baseGrad = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  baseGrad.addColorStop(0, preset.bg1);
  baseGrad.addColorStop(1, preset.bg2);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  const p = preset.pattern;
  if (p === "sunburst") {
    const cx = w * 0.5;
    const cy = h * 0.44;
    const rot = tNorm * 0.14;
    for (let i = 0; i < 16; i++) {
      const a1 = (i / 16) * Math.PI * 2 + rot;
      const a2 = a1 + Math.PI / 16;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * w * 1.15, cy + Math.sin(a1) * w * 1.15);
      ctx.lineTo(cx + Math.cos(a2) * w * 1.15, cy + Math.sin(a2) * w * 1.15);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? `${preset.accent}cc` : "rgba(255,255,255,0.2)";
      ctx.fill();
    }
  } else if (p === "grid" || p === "blueprint" || p === "cyber_grid") {
    const step = Math.round(Math.min(w, h) * 0.068);
    ctx.strokeStyle =
      p === "blueprint"
        ? "rgba(255,255,255,0.16)"
        : p === "cyber_grid"
        ? "rgba(34,211,238,0.2)"
        : "rgba(100,116,139,0.2)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    if (p === "blueprint") {
      ctx.strokeStyle = "rgba(125,211,252,0.28)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.strokeRect(28, 28, w - 56, h - 56);
    }
  } else if (p === "dot_grid") {
    const step = Math.round(Math.min(w, h) * 0.062);
    ctx.fillStyle = "rgba(71,85,105,0.28)";
    for (let x = step; x < w; x += step) {
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (p === "lined" || p === "legal_pad") {
    const step = Math.round(h * 0.075);
    ctx.strokeStyle = p === "legal_pad" ? "rgba(59,130,246,0.28)" : "rgba(148,163,184,0.36)";
    ctx.lineWidth = 1.2;
    for (let y = step * 1.3; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(220,38,38,0.48)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.1, 0);
    ctx.lineTo(w * 0.1, h);
    ctx.stroke();
  } else if (p === "chalkboard") {
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 18;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.05 + i * 0.16), h * 0.1);
      ctx.lineTo(w * (0.18 + i * 0.14), h * 0.9);
      ctx.stroke();
    }
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, w - 16, h - 16);
  } else if (p === "corkboard") {
    for (let i = 0; i < 240; i++) {
      const x = ((i * 197) % 1000) / 1000 * w;
      const y = ((i * 353) % 1000) / 1000 * h;
      ctx.fillStyle = i % 2 === 0 ? "rgba(254,243,199,0.09)" : "rgba(69,26,3,0.16)";
      ctx.fillRect(x, y, 4 + (i % 5), 3 + (i % 4));
    }
    // Red detective string lines
    ctx.strokeStyle = "rgba(220,38,38,0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.22);
    ctx.lineTo(w * 0.48, h * 0.14);
    ctx.lineTo(w * 0.84, h * 0.28);
    ctx.lineTo(w * 0.62, h * 0.72);
    ctx.stroke();
  } else if (p === "world_map") {
    ctx.fillStyle = "rgba(120,83,38,0.22)";
    [
      [0.18, 0.34, 0.16, 0.18],
      [0.26, 0.6, 0.09, 0.17],
      [0.52, 0.32, 0.22, 0.14],
      [0.5, 0.56, 0.12, 0.2],
      [0.78, 0.62, 0.1, 0.1],
    ].forEach(([cx, cy, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(w * cx, h * cy, w * rx, h * ry, 0.15, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "rgba(120,83,38,0.2)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (h * i) / 6);
      ctx.lineTo(w, (h * i) / 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((w * i) / 6, 0);
      ctx.lineTo((w * i) / 6, h);
      ctx.stroke();
    }
  } else if (p === "halftone") {
    ctx.fillStyle = `${preset.accent}2e`;
    const step = 18;
    for (let x = 10; x < w; x += step) {
      for (let y = 10; y < h; y += step) {
        const dist = Math.hypot(x - w / 2, y - h / 2) / Math.hypot(w / 2, h / 2);
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + dist * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (p === "film_strip") {
    ctx.fillStyle = "#090b10";
    ctx.fillRect(0, 0, w, h * 0.1);
    ctx.fillRect(0, h * 0.9, w, h * 0.1);
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    const holeW = 28;
    const step = 56;
    const shift = (tNorm * 40) % step;
    for (let x = -step; x < w + step; x += step) {
      ctx.fillRect(x - shift, h * 0.025, holeW, h * 0.05);
      ctx.fillRect(x - shift, h * 0.925, holeW, h * 0.05);
    }
  } else if (p === "cosmos") {
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 173) % 1000) / 1000 * w;
      const sy = ((i * 293) % 1000) / 1000 * h;
      const r = 1.2 + (i % 3) * 1.4;
      ctx.fillStyle = i % 5 === 0 ? "#fde047" : "rgba(255,255,255,0.78)";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "radar") {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.45;
    ctx.strokeStyle = "rgba(16,185,129,0.28)";
    ctx.lineWidth = 1.6;
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
      ctx.stroke();
    });
    const sweepA = tNorm * Math.PI * 2;
    ctx.strokeStyle = "rgba(52,211,153,0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepA) * maxR, cy + Math.sin(sweepA) * maxR);
    ctx.stroke();
  } else if (p === "split_editorial") {
    ctx.fillStyle = preset.bg2;
    ctx.fillRect(w * 0.5, 0, w * 0.5, h);
    ctx.fillStyle = preset.accent;
    ctx.fillRect(w * 0.5 - 4, 0, 8, h);
  } else if (p === "hatch_sky") {
    ctx.strokeStyle = "rgba(125,211,252,0.45)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    for (let y = -40; y < h + 40; y += 26) {
      ctx.beginPath();
      ctx.moveTo(w * 0.08, y + 20);
      ctx.lineTo(w * 0.92, y - 24);
      ctx.stroke();
    }
  } else if (p === "watercolor") {
    const blobs = [
      [0.22, 0.28, 0.28, "rgba(244,114,182,0.22)"],
      [0.75, 0.25, 0.26, "rgba(56,189,248,0.22)"],
      [0.52, 0.72, 0.32, "rgba(250,204,21,0.18)"],
    ] as const;
    blobs.forEach(([bx, by, br, col]) => {
      const g = ctx.createRadialGradient(w * bx, h * by, 10, w * bx, h * by, w * br);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w * bx, h * by, w * br, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (p === "newsprint" || p === "magazine") {
    ctx.fillStyle = "rgba(28,25,23,0.08)";
    for (let col = 0; col < 5; col++) {
      const x = w * (0.06 + col * 0.185);
      for (let row = 0; row < 18; row++) {
        ctx.fillRect(x, h * 0.08 + row * (h * 0.045), w * 0.14, 5);
      }
    }
  } else if (p === "coffee_stain") {
    ctx.strokeStyle = "rgba(120,53,15,0.22)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.26, Math.min(w, h) * 0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.18, h * 0.76, Math.min(w, h) * 0.11, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p === "art_deco") {
    ctx.strokeStyle = "rgba(234,179,8,0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(w / 2, h, Math.min(w, h) * (0.2 + i * 0.12), Math.PI, 0);
      ctx.stroke();
    }
  } else if (p === "postal") {
    ctx.strokeStyle = "rgba(153,27,27,0.24)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const y = h * (0.2 + i * 0.06);
      ctx.beginPath();
      ctx.moveTo(w * 0.58, y);
      ctx.bezierCurveTo(w * 0.66, y - 10, w * 0.74, y + 10, w * 0.88, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.3, 46, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p === "sticky_wall") {
    const notes = [
      [0.08, 0.12, "#fef08a", -0.05],
      [0.82, 0.14, "#bfdbfe", 0.06],
      [0.12, 0.7, "#fbcfe8", 0.04],
      [0.78, 0.68, "#bbf7d0", -0.04],
    ] as const;
    notes.forEach(([nx, ny, col, rot]) => {
      ctx.save();
      ctx.translate(w * nx, h * ny);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.fillRect(-48, -42, 96, 84);
      ctx.restore();
    });
  } else if (p === "chevron" || p === "waves") {
    ctx.strokeStyle = `${preset.accent}24`;
    ctx.lineWidth = 4;
    for (let row = 0; row < 10; row++) {
      ctx.beginPath();
      const baseY = row * (h / 9);
      for (let x = 0; x <= w; x += 28) {
        const y = p === "waves" ? baseY + Math.sin(x * 0.02 + row) * 14 : baseY + ((x / 28) % 2 === 0 ? -12 : 12);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (p === "kraft" || p === "concrete" || p === "crumpled" || p === "tv_static" || p === "botanical" || p === "sunset") {
    for (let i = 0; i < 120; i++) {
      const gx = ((i * 211) % 1000) / 1000 * w;
      const gy = ((i * 389) % 1000) / 1000 * h;
      ctx.fillStyle = p === "tv_static" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.045)";
      ctx.fillRect(gx, gy, p === "tv_static" ? 18 : 6, p === "tv_static" ? 2 : 6);
    }
    if (p === "botanical") {
      ctx.fillStyle = "rgba(22,163,74,0.16)";
      ctx.beginPath();
      ctx.ellipse(w * 0.1, h * 0.2, 70, 26, 0.6, 0, Math.PI * 2);
      ctx.ellipse(w * 0.9, h * 0.8, 80, 28, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "diagonal_stripes") {
    ctx.strokeStyle = `${preset.accent}22`;
    ctx.lineWidth = 22;
    for (let x = -h; x < w + h; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.75, h);
      ctx.stroke();
    }
  } else if (p === "speed_lines") {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const count = 44;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + tNorm * 0.25;
      const innerR = Math.min(w, h) * (0.28 + ((i * 19) % 10) * 0.018);
      const outerR = Math.hypot(w, h) * 0.65;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a - 0.024) * outerR, cy + Math.sin(a - 0.024) * outerR);
      ctx.lineTo(cx + Math.cos(a + 0.024) * outerR, cy + Math.sin(a + 0.024) * outerR);
      ctx.closePath();
      ctx.fillStyle = i % 3 === 0 ? `${preset.accent}66` : "rgba(255,255,255,0.16)";
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export interface MegaPackItemDef {
  id: string;
  category: "collage_doodle_chars" | "collage_doodle_objects" | "collage_doodle_icons";
  labelAr: string;
  labelEn: string;
  subtitleAr: string;
  subtitleEn: string;
  iconKind: string;
  symbol: string;
  colorHex: string;
  accentHex: string;
  keywords: string[];
}

// 40 Characters (Cutouts for Motion Collage + Hand-Drawn Sketches for Doodle Animation)
export const MEGA_PACK_CHARACTERS: MegaPackItemDef[] = [
  { id: "mc_ch_astro", category: "collage_doodle_chars", labelAr: "رائد فضاء", labelEn: "Astronaut", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_astro", symbol: "👨‍🚀", colorHex: "#0284c7", accentHex: "#bae6fd", keywords: ["رائد فضاء", "فضاء", "astronaut"] },
  { id: "mc_ch_journalist", category: "collage_doodle_chars", labelAr: "صحفي / مذيع أخبار", labelEn: "Journalist Anchor", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_news", symbol: "🧑‍💼", colorHex: "#dc2626", accentHex: "#fecaca", keywords: ["صحفي", "مذيع", "journalist", "news"] },
  { id: "mc_ch_scientist", category: "collage_doodle_chars", labelAr: "عالم مختبر", labelEn: "Lab Scientist", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_sci", symbol: "🧑‍🔬", colorHex: "#0d9488", accentHex: "#ccfbf1", keywords: ["عالم", "مختبر", "scientist"] },
  { id: "mc_ch_doctor", category: "collage_doodle_chars", labelAr: "طبيب", labelEn: "Doctor", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_doc", symbol: "👨‍⚕️", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["طبيب", "دكتور", "doctor"] },
  { id: "mc_ch_detective", category: "collage_doodle_chars", labelAr: "محقق غموض", labelEn: "Detective", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_det", symbol: "🕵️", colorHex: "#475569", accentHex: "#fde68a", keywords: ["محقق", "لغز", "detective"] },
  { id: "mc_ch_teacher", category: "collage_doodle_chars", labelAr: "معلم / أستاذ", labelEn: "Teacher", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_teach", symbol: "👨‍🏫", colorHex: "#15803d", accentHex: "#bbf7d0", keywords: ["معلم", "أستاذ", "teacher"] },
  { id: "mc_ch_chef", category: "collage_doodle_chars", labelAr: "طاهٍ / شيف", labelEn: "Chef", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_chef", symbol: "👨‍🍳", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["شيف", "طاه", "chef"] },
  { id: "mc_ch_coder", category: "collage_doodle_chars", labelAr: "مبرمج / مطور", labelEn: "Developer", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_code", symbol: "👨‍💻", colorHex: "#6366f1", accentHex: "#e0e7ff", keywords: ["مبرمج", "مطور", "developer", "coder"] },
  { id: "mc_ch_pilot", category: "collage_doodle_chars", labelAr: "طيار", labelEn: "Pilot", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_pilot", symbol: "👨‍✈️", colorHex: "#1e40af", accentHex: "#bfdbfe", keywords: ["طيار", "طائرة", "pilot"] },
  { id: "mc_ch_fire", category: "collage_doodle_chars", labelAr: "رجل إطفاء", labelEn: "Firefighter", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_fire", symbol: "🧑‍🚒", colorHex: "#b91c1c", accentHex: "#fed7aa", keywords: ["إطفاء", "firefighter"] },
  { id: "mc_ch_artist", category: "collage_doodle_chars", labelAr: "فنان رسام", labelEn: "Artist", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_art", symbol: "👨‍🎨", colorHex: "#db2777", accentHex: "#fbcfe8", keywords: ["فنان", "رسام", "artist"] },
  { id: "mc_ch_musician", category: "collage_doodle_chars", labelAr: "موسيقي وعازف", labelEn: "Musician", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_music", symbol: "🧑‍🎤", colorHex: "#7c3aed", accentHex: "#ede9fe", keywords: ["موسيقي", "مطرب", "musician"] },
  { id: "mc_ch_farmer", category: "collage_doodle_chars", labelAr: "مزارع", labelEn: "Farmer", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_farm", symbol: "👨‍🌾", colorHex: "#65a30d", accentHex: "#ecfccb", keywords: ["مزارع", "زراعة", "farmer"] },
  { id: "mc_ch_engineer", category: "collage_doodle_chars", labelAr: "مهندس موقع", labelEn: "Engineer", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_eng", symbol: "👷", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["مهندس", "بناء", "engineer"] },
  { id: "mc_ch_judge", category: "collage_doodle_chars", labelAr: "قاضٍ", labelEn: "Judge", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_judge", symbol: "👨‍⚖️", colorHex: "#334155", accentHex: "#e2e8f0", keywords: ["قاض", "محكمة", "عدالة", "judge"] },
  { id: "mc_ch_robot", category: "collage_doodle_chars", labelAr: "روبوت ذكاء اصطناعي", labelEn: "AI Robot", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_bot", symbol: "🤖", colorHex: "#0ea5e9", accentHex: "#cffafe", keywords: ["روبوت", "ذكاء اصطناعي", "robot", "ai"] },
  { id: "mc_ch_pirate", category: "collage_doodle_chars", labelAr: "قبطان مغامر", labelEn: "Pirate Captain", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_pir", symbol: "🏴‍☠️", colorHex: "#78350f", accentHex: "#fde68a", keywords: ["قبطان", "قرصان", "بحار", "pirate"] },
  { id: "mc_ch_pharaoh", category: "collage_doodle_chars", labelAr: "فرعون مصري قديم", labelEn: "Ancient Pharaoh", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_phar", symbol: "𓂀", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["فرعون", "مصر", "تاريخ", "pharaoh"] },
  { id: "mc_ch_knight", category: "collage_doodle_chars", labelAr: "فارس مدرع", labelEn: "Medieval Knight", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_kni", symbol: "🛡️", colorHex: "#475569", accentHex: "#cbd5e1", keywords: ["فارس", "قلعة", "knight"] },
  { id: "mc_ch_wizard", category: "collage_doodle_chars", labelAr: "حكيم / خيميائي", labelEn: "Wise Alchemist", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_wiz", symbol: "🧙", colorHex: "#6d28d9", accentHex: "#ddd6fe", keywords: ["حكيم", "ساحر", "خيميائي", "wizard"] },
  { id: "mc_ch_soccer", category: "collage_doodle_chars", labelAr: "لاعب كرة قدم", labelEn: "Football Player", subtitleAr: "شخصية رياضية", subtitleEn: "Sports", iconKind: "mega_char_soc", symbol: "⚽", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["لاعب", "كرة قدم", "رياضة", "soccer"] },
  { id: "mc_ch_basket", category: "collage_doodle_chars", labelAr: "نجم كرة سلة", labelEn: "Basketball Star", subtitleAr: "شخصية رياضية", subtitleEn: "Sports", iconKind: "mega_char_bas", symbol: "🏀", colorHex: "#f97316", accentHex: "#ffedd5", keywords: ["كرة سلة", "رياضة", "basketball"] },
  { id: "mc_ch_runner", category: "collage_doodle_chars", labelAr: "عداء أولمبي", labelEn: "Sprint Runner", subtitleAr: "شخصية رياضية", subtitleEn: "Sports", iconKind: "mega_char_run", symbol: "🏃", colorHex: "#e11d48", accentHex: "#ffe4e6", keywords: ["عداء", "سباق", "runner"] },
  { id: "mc_ch_cyclist", category: "collage_doodle_chars", labelAr: "دراج محترف", labelEn: "Cyclist", subtitleAr: "شخصية رياضية", subtitleEn: "Sports", iconKind: "mega_char_cyc", symbol: "🚴", colorHex: "#0891b2", accentHex: "#cffafe", keywords: ["دراج", "سباق", "cyclist"] },
  { id: "mc_ch_boxer", category: "collage_doodle_chars", labelAr: "ملاكم بطل", labelEn: "Champion Boxer", subtitleAr: "شخصية رياضية", subtitleEn: "Sports", iconKind: "mega_char_box", symbol: "🥊", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["ملاكم", "boxing", "boxer"] },
  { id: "mc_ch_explorer", category: "collage_doodle_chars", labelAr: "مستكشف صحراء", labelEn: "Explorer", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_exp", symbol: "🧭", colorHex: "#a16207", accentHex: "#fef3c7", keywords: ["مستكشف", "رحالة", "explorer"] },
  { id: "mc_ch_archaeo", category: "collage_doodle_chars", labelAr: "عالم آثار", labelEn: "Archaeologist", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_arc", symbol: "🏺", colorHex: "#b45309", accentHex: "#ffedd5", keywords: ["آثار", "أهرامات", "archaeologist"] },
  { id: "mc_ch_photog", category: "collage_doodle_chars", labelAr: "مصور صحفي", labelEn: "Photojournalist", subtitleAr: "شخصية كولاج/دودل", subtitleEn: "Cutout / Sketch", iconKind: "mega_char_pho", symbol: "📸", colorHex: "#334155", accentHex: "#f1f5f9", keywords: ["مصور", "كاميرا", "photographer"] },
  { id: "mc_ch_investor", category: "collage_doodle_chars", labelAr: "مستثمر مالي", labelEn: "Investor", subtitleAr: "أعمال واقتصاد", subtitleEn: "Business", iconKind: "mega_char_inv", symbol: "💼", colorHex: "#0f766e", accentHex: "#ccfbf1", keywords: ["مستثمر", "مال", "أعمال", "investor"] },
  { id: "mc_ch_speaker", category: "collage_doodle_chars", labelAr: "متحدث على منصة", labelEn: "Keynote Speaker", subtitleAr: "أعمال وتعليم", subtitleEn: "Business", iconKind: "mega_char_spk", symbol: "🗣️", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["متحدث", "محاضرة", "speaker"] },
  { id: "mc_ch_student", category: "collage_doodle_chars", labelAr: "طالب جامعي", labelEn: "University Student", subtitleAr: "تعليم ودراسة", subtitleEn: "Education", iconKind: "mega_char_stu", symbol: "🎓", colorHex: "#4f46e5", accentHex: "#e0e7ff", keywords: ["طالب", "تخرج", "student"] },
  { id: "mc_ch_scholar", category: "collage_doodle_chars", labelAr: "مؤرخ / باحث قديم", labelEn: "Scholar", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_sch", symbol: "📜", colorHex: "#92400e", accentHex: "#fef3c7", keywords: ["مؤرخ", "باحث", "عالم", "scholar"] },
  { id: "mc_ch_king", category: "collage_doodle_chars", labelAr: "ملك / حاكم", labelEn: "Royal King", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_king", symbol: "🤴", colorHex: "#d97706", accentHex: "#fef08a", keywords: ["ملك", "حاكم", "king"] },
  { id: "mc_ch_queen", category: "collage_doodle_chars", labelAr: "ملكة", labelEn: "Royal Queen", subtitleAr: "شخصية تاريخية", subtitleEn: "Historical", iconKind: "mega_char_qun", symbol: "👸", colorHex: "#be185d", accentHex: "#fce7f3", keywords: ["ملكة", "queen"] },
  { id: "mc_ch_owl", category: "collage_doodle_chars", labelAr: "البومة البروفيسور", labelEn: "Owl Professor", subtitleAr: "دودل تعليمي", subtitleEn: "Doodle Mascot", iconKind: "mega_char_owl", symbol: "🦉", colorHex: "#78350f", accentHex: "#fef3c7", keywords: ["بومة", "حكمة", "owl"] },
  { id: "mc_ch_cat_ast", category: "collage_doodle_chars", labelAr: "قطة رائدة فضاء", labelEn: "Astro Cat", subtitleAr: "دودل مرح", subtitleEn: "Doodle Mascot", iconKind: "mega_char_cat", symbol: "🐱", colorHex: "#f59e0b", accentHex: "#fef9c3", keywords: ["قطة", "فضاء", "cat"] },
  { id: "mc_ch_fox", category: "collage_doodle_chars", labelAr: "ثعلب محقق ذكي", labelEn: "Fox Detective", subtitleAr: "دودل مرح", subtitleEn: "Doodle Mascot", iconKind: "mega_char_fox", symbol: "🦊", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["ثعلب", "ذكي", "fox"] },
  { id: "mc_ch_ninja", category: "collage_doodle_chars", labelAr: "نينجا الظل", labelEn: "Shadow Ninja", subtitleAr: "أكشن وكوميكس", subtitleEn: "Action", iconKind: "mega_char_nin", symbol: "🥷", colorHex: "#1e293b", accentHex: "#ef4444", keywords: ["نينجا", "ninja"] },
  { id: "mc_ch_alien", category: "collage_doodle_chars", labelAr: "كائن فضائي", labelEn: "Friendly Alien", subtitleAr: "خيال علمي", subtitleEn: "Sci-Fi", iconKind: "mega_char_ali", symbol: "👽", colorHex: "#16a34a", accentHex: "#bbf7d0", keywords: ["فضائي", "alien"] },
  { id: "mc_ch_ghost", category: "collage_doodle_chars", labelAr: "شبح كوميدي / رعب", labelEn: "Comic Ghost", subtitleAr: "رعب وقصص", subtitleEn: "Horror / Mystery", iconKind: "mega_char_gho", symbol: "👻", colorHex: "#64748b", accentHex: "#f1f5f9", keywords: ["شبح", "رعب", "ghost"] },
  // +16 Extra Characters (Total 56)
  { id: "mc_ch_mechanic", category: "collage_doodle_chars", labelAr: "ميكانيكي محترف", labelEn: "Mechanic", subtitleAr: "مهن وصناعة", subtitleEn: "Craft", iconKind: "mega_char_mec", symbol: "🧑‍🔧", colorHex: "#475569", accentHex: "#e2e8f0", keywords: ["ميكانيكي", "صيانة", "mechanic"] },
  { id: "mc_ch_baker", category: "collage_doodle_chars", labelAr: "خباز وحلواني", labelEn: "Baker", subtitleAr: "طعام ومهن", subtitleEn: "Food", iconKind: "mega_char_bak", symbol: "🧑‍🍳", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["خباز", "حلواني", "baker"] },
  { id: "mc_ch_office", category: "collage_doodle_chars", labelAr: "موظف شركات", labelEn: "Office Manager", subtitleAr: "أعمال", subtitleEn: "Business", iconKind: "mega_char_off", symbol: "🧑‍💻", colorHex: "#1e40af", accentHex: "#dbeafe", keywords: ["موظف", "مدير", "office"] },
  { id: "mc_ch_police", category: "collage_doodle_chars", labelAr: "ضابط شرطة", labelEn: "Police Officer", subtitleAr: "تحقيق وأمن", subtitleEn: "Security", iconKind: "mega_char_pol", symbol: "👮", colorHex: "#1d4ed8", accentHex: "#bfdbfe", keywords: ["شرطة", "ضابط", "police"] },
  { id: "mc_ch_guard", category: "collage_doodle_chars", labelAr: "حارس ملكي", labelEn: "Royal Guard", subtitleAr: "تاريخ", subtitleEn: "History", iconKind: "mega_char_grd", symbol: "💂", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["حارس", "guard"] },
  { id: "mc_ch_sailor", category: "collage_doodle_chars", labelAr: "بحّار وملاح", labelEn: "Sailor", subtitleAr: "سفر وتاريخ", subtitleEn: "Maritime", iconKind: "mega_char_sai", symbol: "⚓", colorHex: "#0369a1", accentHex: "#e0f2fe", keywords: ["بحار", "ملاح", "sailor"] },
  { id: "mc_ch_singer", category: "collage_doodle_chars", labelAr: "مغني راب / بوب", labelEn: "Pop Singer", subtitleAr: "موسيقى", subtitleEn: "Music", iconKind: "mega_char_sng", symbol: "🎤", colorHex: "#9333ea", accentHex: "#f3e8ff", keywords: ["مغني", "حفلة", "singer"] },
  { id: "mc_ch_swimmer", category: "collage_doodle_chars", labelAr: "سبّاح أولمبي", labelEn: "Swimmer", subtitleAr: "رياضة", subtitleEn: "Sports", iconKind: "mega_char_swm", symbol: "🏊", colorHex: "#0284c7", accentHex: "#cffafe", keywords: ["سباح", "سباحة", "swimmer"] },
  { id: "mc_ch_climber", category: "collage_doodle_chars", labelAr: "متسلق جبال", labelEn: "Mountain Climber", subtitleAr: "مغامرة", subtitleEn: "Adventure", iconKind: "mega_char_clm", symbol: "🧗", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["متسلق", "جبل", "climber"] },
  { id: "mc_ch_weight", category: "collage_doodle_chars", labelAr: "ربّاع أثقال", labelEn: "Weightlifter", subtitleAr: "رياضة", subtitleEn: "Fitness", iconKind: "mega_char_wgt", symbol: "🏋️", colorHex: "#b91c1c", accentHex: "#fee2e2", keywords: ["أثقال", "قوة", "weightlifter"] },
  { id: "mc_ch_elder", category: "collage_doodle_chars", labelAr: "حكيم / جد راوي", labelEn: "Wise Storyteller", subtitleAr: "قصص وتراث", subtitleEn: "Story", iconKind: "mega_char_eld", symbol: "👴", colorHex: "#78350f", accentHex: "#fef3c7", keywords: ["حكيم", "جد", "راوي", "elder"] },
  { id: "mc_ch_kid", category: "collage_doodle_chars", labelAr: "طفل مستكشف", labelEn: "Curious Kid", subtitleAr: "تعليم وقصص", subtitleEn: "Kids", iconKind: "mega_char_kid", symbol: "🧒", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["طفل", "تلميذ", "kid"] },
  { id: "mc_ch_hero", category: "collage_doodle_chars", labelAr: "بطل خارق", labelEn: "Super Hero", subtitleAr: "كوميكس", subtitleEn: "Comics", iconKind: "mega_char_hro", symbol: "🦸", colorHex: "#dc2626", accentHex: "#fef08a", keywords: ["بطل", "خارق", "hero"] },
  { id: "mc_ch_lion", category: "collage_doodle_chars", labelAr: "أسد ملك الغابة", labelEn: "Lion Mascot", subtitleAr: "شخصية دودل", subtitleEn: "Mascot", iconKind: "mega_char_lio", symbol: "🦁", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["أسد", "lion"] },
  { id: "mc_ch_eagle", category: "collage_doodle_chars", labelAr: "نسر محلق", labelEn: "Golden Eagle", subtitleAr: "شخصية دودل", subtitleEn: "Mascot", iconKind: "mega_char_eag", symbol: "🦅", colorHex: "#78350f", accentHex: "#fde68a", keywords: ["نسر", "eagle"] },
  { id: "mc_ch_penguin", category: "collage_doodle_chars", labelAr: "بطريق لطيف", labelEn: "Cute Penguin", subtitleAr: "شخصية دودل", subtitleEn: "Mascot", iconKind: "mega_char_pen", symbol: "🐧", colorHex: "#334155", accentHex: "#e0f2fe", keywords: ["بطريق", "penguin"] },
  // +24 Motion Comics Characters (Total 80)
  { id: "mcx_ch_villain", category: "collage_doodle_chars", labelAr: "شرير خارق", labelEn: "Super Villain", subtitleAr: "موشن كوميكس", subtitleEn: "Comic", iconKind: "mega_char_vil", symbol: "🦹", colorHex: "#7e22ce", accentHex: "#f3e8ff", keywords: ["شرير", "عدو", "villain"] },
  { id: "mcx_ch_ninja", category: "collage_doodle_chars", labelAr: "نينجا ظل", labelEn: "Shadow Ninja", subtitleAr: "أكشن كوميكس", subtitleEn: "Action", iconKind: "mega_char_nin", symbol: "🥷", colorHex: "#0f172a", accentHex: "#cbd5e1", keywords: ["نينجا", "قتال", "ninja"] },
  { id: "mcx_ch_mage", category: "collage_doodle_chars", labelAr: "ساحر خيالي", labelEn: "Arcane Mage", subtitleAr: "فانتازيا", subtitleEn: "Fantasy", iconKind: "mega_char_mag", symbol: "🧙", colorHex: "#4f46e5", accentHex: "#e0e7ff", keywords: ["ساحر", "خيال", "mage"] },
  { id: "mcx_ch_vamp", category: "collage_doodle_chars", labelAr: "مصاص دماء رعب", labelEn: "Horror Vampire", subtitleAr: "رعب كوميكس", subtitleEn: "Horror", iconKind: "mega_char_vmp", symbol: "🧛", colorHex: "#991b1b", accentHex: "#fee2e2", keywords: ["رعب", "فامباير", "vampire"] },
  { id: "mcx_ch_zombie", category: "collage_doodle_chars", labelAr: "زومبي ليلي", labelEn: "Night Zombie", subtitleAr: "رعب كوميكس", subtitleEn: "Horror", iconKind: "mega_char_zom", symbol: "🧟", colorHex: "#3f6212", accentHex: "#ecfccb", keywords: ["زومبي", "رعب", "zombie"] },
  { id: "mcx_ch_ghost", category: "collage_doodle_chars", labelAr: "شبح غامض", labelEn: "Mystery Ghost", subtitleAr: "رعب وتشويق", subtitleEn: "Horror", iconKind: "mega_char_ghs", symbol: "👻", colorHex: "#64748b", accentHex: "#f1f5f9", keywords: ["شبح", "رعب", "ghost"] },
  { id: "mcx_ch_alien", category: "collage_doodle_chars", labelAr: "كائن فضائي", labelEn: "Space Alien", subtitleAr: "خيال علمي", subtitleEn: "Sci-Fi", iconKind: "mega_char_aln", symbol: "👽", colorHex: "#15803d", accentHex: "#dcfce7", keywords: ["فضائي", "alien"] },
  { id: "mcx_ch_monster", category: "collage_doodle_chars", labelAr: "وحش كوميكس", labelEn: "Comic Monster", subtitleAr: "أكشن ورعب", subtitleEn: "Monster", iconKind: "mega_char_mon", symbol: "👹", colorHex: "#b91c1c", accentHex: "#fecaca", keywords: ["وحش", "monster"] },
  { id: "mcx_ch_robot_hero", category: "collage_doodle_chars", labelAr: "روبوت مقاتل", labelEn: "Mech Robot", subtitleAr: "سايبر كوميكس", subtitleEn: "Mecha", iconKind: "mega_char_mch", symbol: "🦾", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["روبوت", "ميكا", "mech"] },
  { id: "mcx_ch_pirate", category: "collage_doodle_chars", labelAr: "قرصان البحار", labelEn: "Sea Pirate", subtitleAr: "مغامرة", subtitleEn: "Adventure", iconKind: "mega_char_pir", symbol: "🏴‍☠️", colorHex: "#1e293b", accentHex: "#e2e8f0", keywords: ["قرصان", "مغامرة", "pirate"] },
  { id: "mcx_ch_cowboy", category: "collage_doodle_chars", labelAr: "رجل الغرب", labelEn: "Desert Ranger", subtitleAr: "مغامرة", subtitleEn: "Western", iconKind: "mega_char_cwb", symbol: "🤠", colorHex: "#92400e", accentHex: "#fde68a", keywords: ["راعي", "مغامرة", "cowboy"] },
  { id: "mcx_ch_elf", category: "collage_doodle_chars", labelAr: "رامي سهام خيالي", labelEn: "Forest Archer", subtitleAr: "فانتازيا", subtitleEn: "Fantasy", iconKind: "mega_char_elf", symbol: "🧝", colorHex: "#047857", accentHex: "#d1fae5", keywords: ["رامي", "خيال", "elf"] },
  { id: "mcx_ch_genie", category: "collage_doodle_chars", labelAr: "جني المصباح", labelEn: "Magic Genie", subtitleAr: "أساطير", subtitleEn: "Myth", iconKind: "mega_char_gen", symbol: "🧞", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["جني", "سحر", "genie"] },
  { id: "mcx_ch_mermaid", category: "collage_doodle_chars", labelAr: "حورية أعماق", labelEn: "Deep Sea Siren", subtitleAr: "بحار", subtitleEn: "Ocean", iconKind: "mega_char_mer", symbol: "🧜", colorHex: "#0891b2", accentHex: "#cffafe", keywords: ["بحر", "حورية", "ocean"] },
  { id: "mcx_ch_guard", category: "collage_doodle_chars", labelAr: "حارس ملكي", labelEn: "Royal Guard", subtitleAr: "تشويق", subtitleEn: "Action", iconKind: "mega_char_grd", symbol: "💂", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["حارس", "guard"] },
  { id: "mcx_ch_officer", category: "collage_doodle_chars", labelAr: "ضابط شرطة نوار", labelEn: "Noir Officer", subtitleAr: "تحقيق", subtitleEn: "Crime", iconKind: "mega_char_off", symbol: "👮", colorHex: "#1d4ed8", accentHex: "#dbeafe", keywords: ["شرطة", "محقق", "police"] },
  { id: "mcx_ch_agent", category: "collage_doodle_chars", labelAr: "عميل استخبارات", labelEn: "Secret Agent", subtitleAr: "تجسس", subtitleEn: "Spy", iconKind: "mega_char_agt", symbol: "🕴️", colorHex: "#0f172a", accentHex: "#e2e8f0", keywords: ["عميل", "جاسوس", "spy"] },
  { id: "mcx_ch_skater", category: "collage_doodle_chars", labelAr: "بطل شوارع", labelEn: "Street Runner", subtitleAr: "أكشن", subtitleEn: "Action", iconKind: "mega_char_run", symbol: "🏃", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["مطاردة", "جري", "runner"] },
  { id: "mcx_ch_boxer", category: "collage_doodle_chars", labelAr: "ملاكم الحلبة", labelEn: "Ring Fighter", subtitleAr: "مواجهة", subtitleEn: "Fight", iconKind: "mega_char_box", symbol: "🥊", colorHex: "#b91c1c", accentHex: "#fecaca", keywords: ["ملاكم", "قتال", "fighter"] },
  { id: "mcx_ch_dragon", category: "collage_doodle_chars", labelAr: "تنين ناري", labelEn: "Fire Dragon", subtitleAr: "زعيم كوميكس", subtitleEn: "Boss", iconKind: "mega_char_drg", symbol: "🐉", colorHex: "#dc2626", accentHex: "#fef08a", keywords: ["تنين", "وحش", "dragon"] },
  { id: "mcx_ch_wolf", category: "collage_doodle_chars", labelAr: "ذئب الليل", labelEn: "Night Wolf", subtitleAr: "رعب ومغامرة", subtitleEn: "Beast", iconKind: "mega_char_wlf", symbol: "🐺", colorHex: "#334155", accentHex: "#cbd5e1", keywords: ["ذئب", "رعب", "wolf"] },
  { id: "mcx_ch_bat", category: "collage_doodle_chars", labelAr: "خفاش الظلام", labelEn: "Dark Bat", subtitleAr: "رعب نوار", subtitleEn: "Horror", iconKind: "mega_char_bat", symbol: "🦇", colorHex: "#18181b", accentHex: "#e4e4e7", keywords: ["خفاش", "رعب", "bat"] },
  { id: "mcx_ch_trex", category: "collage_doodle_chars", labelAr: "ديناصور عملاق", labelEn: "Giant T-Rex", subtitleAr: "مغامرة", subtitleEn: "Dino", iconKind: "mega_char_trx", symbol: "🦖", colorHex: "#15803d", accentHex: "#bbf7d0", keywords: ["ديناصور", "trex"] },
  { id: "mcx_ch_skull", category: "collage_doodle_chars", labelAr: "جمجمة الرعب", labelEn: "Dread Skull", subtitleAr: "رعب", subtitleEn: "Horror", iconKind: "mega_char_skl", symbol: "💀", colorHex: "#18181b", accentHex: "#fee2e2", keywords: ["جمجمة", "رعب", "skull"] },
];

// 56 Objects & Props (Motion Collage Cutouts + Doodle Sketches)
export const MEGA_PACK_OBJECTS: MegaPackItemDef[] = [
  { id: "mc_ob_rocket", category: "collage_doodle_objects", labelAr: "صاروخ فضاء", labelEn: "Space Rocket", subtitleAr: "فضاء وعلوم", subtitleEn: "Space", iconKind: "mega_obj_rocket", symbol: "🚀", colorHex: "#ea580c", accentHex: "#fed7aa", keywords: ["صاروخ", "فضاء", "rocket"] },
  { id: "mc_ob_sat", category: "collage_doodle_objects", labelAr: "قمر صناعي", labelEn: "Satellite", subtitleAr: "فضاء وتقنية", subtitleEn: "Tech", iconKind: "mega_obj_sat", symbol: "🛰️", colorHex: "#0284c7", accentHex: "#bae6fd", keywords: ["قمر صناعي", "satellite"] },
  { id: "mc_ob_tele", category: "collage_doodle_objects", labelAr: "تلسكوب فلكي", labelEn: "Telescope", subtitleAr: "علوم", subtitleEn: "Science", iconKind: "mega_obj_tele", symbol: "🔭", colorHex: "#1d4ed8", accentHex: "#dbeafe", keywords: ["تلسكوب", "نجوم", "telescope"] },
  { id: "mc_ob_micro", category: "collage_doodle_objects", labelAr: "مجهر مختبر", labelEn: "Microscope", subtitleAr: "علوم وطب", subtitleEn: "Science", iconKind: "mega_obj_micro", symbol: "🔬", colorHex: "#0f766e", accentHex: "#ccfbf1", keywords: ["مجهر", "مختبر", "microscope"] },
  { id: "mc_ob_dna", category: "collage_doodle_objects", labelAr: "حمض نووي DNA", labelEn: "DNA Helix", subtitleAr: "طب وجينات", subtitleEn: "Biology", iconKind: "mega_obj_dna", symbol: "🧬", colorHex: "#7c3aed", accentHex: "#ddd6fe", keywords: ["dna", "جينات", "طب"] },
  { id: "mc_ob_flask", category: "collage_doodle_objects", labelAr: "دورق كيمياء", labelEn: "Chemistry Flask", subtitleAr: "علوم", subtitleEn: "Chemistry", iconKind: "mega_obj_flask", symbol: "⚗️", colorHex: "#06b6d4", accentHex: "#cffafe", keywords: ["كيمياء", "تجربة", "flask"] },
  { id: "mc_ob_syringe", category: "collage_doodle_objects", labelAr: "لقاح وحقنة طبية", labelEn: "Medical Vaccine", subtitleAr: "صحة وطب", subtitleEn: "Health", iconKind: "mega_obj_syr", symbol: "💉", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["لقاح", "دواء", "vaccine"] },
  { id: "mc_ob_steth", category: "collage_doodle_objects", labelAr: "سماعة طبيب", labelEn: "Stethoscope", subtitleAr: "صحة وطب", subtitleEn: "Medical", iconKind: "mega_obj_ste", symbol: "🩺", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["سماعة", "طبيب", "stethoscope"] },
  { id: "mc_ob_brain", category: "collage_doodle_objects", labelAr: "دماغ / تفكير", labelEn: "Human Brain", subtitleAr: "ذكاء ونفس", subtitleEn: "Mind", iconKind: "mega_obj_brain", symbol: "🧠", colorHex: "#ec4899", accentHex: "#fce7f3", keywords: ["دماغ", "عقل", "تفكير", "brain"] },
  { id: "mc_ob_paper", category: "collage_doodle_objects", labelAr: "صحيفة يومية", labelEn: "Daily Newspaper", subtitleAr: "إعلام وأخبار", subtitleEn: "Media", iconKind: "mega_obj_news", symbol: "📰", colorHex: "#57534e", accentHex: "#e7e5e4", keywords: ["جريدة", "صحيفة", "أخبار", "newspaper"] },
  { id: "mc_ob_cam", category: "collage_doodle_objects", labelAr: "كاميرا عتيقة", labelEn: "Vintage Camera", subtitleAr: "تصوير وإعلام", subtitleEn: "Photo", iconKind: "mega_obj_cam", symbol: "📷", colorHex: "#334155", accentHex: "#cbd5e1", keywords: ["كاميرا", "تصوير", "camera"] },
  { id: "mc_ob_film", category: "collage_doodle_objects", labelAr: "لوحة كلاكيت سينما", labelEn: "Film Clapper", subtitleAr: "سينما وإخراج", subtitleEn: "Cinema", iconKind: "mega_obj_clap", symbol: "🎬", colorHex: "#111827", accentHex: "#f59e0b", keywords: ["فيلم", "سينما", "كلاكيت", "cinema"] },
  { id: "mc_ob_mic", category: "collage_doodle_objects", labelAr: "ميكروفون بودكاست", labelEn: "Studio Mic", subtitleAr: "صوت وإعلام", subtitleEn: "Audio", iconKind: "mega_obj_mic", symbol: "🎙️", colorHex: "#b91c1c", accentHex: "#fee2e2", keywords: ["مايك", "بودكاست", "mic"] },
  { id: "mc_ob_mega", category: "collage_doodle_objects", labelAr: "مكبر صوت / إعلان", labelEn: "Megaphone", subtitleAr: "إعلام وتسويق", subtitleEn: "Marketing", iconKind: "mega_obj_mega", symbol: "📢", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["مكبر", "إعلان", "megaphone"] },
  { id: "mc_ob_phones", category: "collage_doodle_objects", labelAr: "سماعات رأس", labelEn: "Headphones", subtitleAr: "موسيقى وصوت", subtitleEn: "Audio", iconKind: "mega_obj_hp", symbol: "🎧", colorHex: "#4f46e5", accentHex: "#e0e7ff", keywords: ["سماعات", "موسيقى", "headphones"] },
  { id: "mc_ob_guitar", category: "collage_doodle_objects", labelAr: "غيتار موسيقي", labelEn: "Guitar", subtitleAr: "موسيقى", subtitleEn: "Music", iconKind: "mega_obj_gtr", symbol: "🎸", colorHex: "#b45309", accentHex: "#fde68a", keywords: ["غيتار", "موسيقى", "guitar"] },
  { id: "mc_ob_globe", category: "collage_doodle_objects", labelAr: "كرة أرضية", labelEn: "World Globe", subtitleAr: "جغرافيا", subtitleEn: "Geography", iconKind: "mega_obj_globe", symbol: "🌍", colorHex: "#0284c7", accentHex: "#86efac", keywords: ["أرض", "عالم", "globe"] },
  { id: "mc_ob_compass", category: "collage_doodle_objects", labelAr: "بوصلة رحلات", labelEn: "Compass", subtitleAr: "ملاحة وتاريخ", subtitleEn: "Navigation", iconKind: "mega_obj_comp", symbol: "🧭", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["بوصلة", "خريطة", "compass"] },
  { id: "mc_ob_map", category: "collage_doodle_objects", labelAr: "خريطة كنز", labelEn: "Treasure Map", subtitleAr: "تاريخ ومغامرة", subtitleEn: "Adventure", iconKind: "mega_obj_map", symbol: "🗺️", colorHex: "#a16207", accentHex: "#fef3c7", keywords: ["خريطة", "مغامرة", "map"] },
  { id: "mc_ob_anchor", category: "collage_doodle_objects", labelAr: "مرساة سفينة", labelEn: "Ship Anchor", subtitleAr: "بحر وتاريخ", subtitleEn: "Maritime", iconKind: "mega_obj_anc", symbol: "⚓", colorHex: "#1e3a8a", accentHex: "#dbeafe", keywords: ["مرساة", "سفينة", "anchor"] },
  { id: "mc_ob_glass", category: "collage_doodle_objects", labelAr: "ساعة رملية", labelEn: "Hourglass", subtitleAr: "وقت وتاريخ", subtitleEn: "Time", iconKind: "mega_obj_hour", symbol: "⏳", colorHex: "#b45309", accentHex: "#fde68a", keywords: ["وقت", "ساعة رملية", "hourglass"] },
  { id: "mc_ob_clock", category: "collage_doodle_objects", labelAr: "ساعة حائط كلاسيكية", labelEn: "Antique Clock", subtitleAr: "وقت", subtitleEn: "Time", iconKind: "mega_obj_clk", symbol: "🕰️", colorHex: "#78350f", accentHex: "#fed7aa", keywords: ["ساعة", "تاريخ", "clock"] },
  { id: "mc_ob_type", category: "collage_doodle_objects", labelAr: "آلة كاتبة قديمة", labelEn: "Typewriter", subtitleAr: "تاريخ وكتابة", subtitleEn: "Vintage", iconKind: "mega_obj_type", symbol: "⌨️", colorHex: "#334155", accentHex: "#e2e8f0", keywords: ["آلة كاتبة", "كتابة", "typewriter"] },
  { id: "mc_ob_laptop", category: "collage_doodle_objects", labelAr: "حاسوب محمول", labelEn: "Laptop", subtitleAr: "تقنية وعمل", subtitleEn: "Tech", iconKind: "mega_obj_lap", symbol: "💻", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["لابتوب", "حاسوب", "كمبيوتر", "laptop"] },
  { id: "mc_ob_phone", category: "collage_doodle_objects", labelAr: "هاتف ذكي", labelEn: "Smartphone", subtitleAr: "تقنية", subtitleEn: "Mobile", iconKind: "mega_obj_ph", symbol: "📱", colorHex: "#0ea5e9", accentHex: "#e0f2fe", keywords: ["هاتف", "موبايل", "جوال", "phone"] },
  { id: "mc_ob_cpu", category: "collage_doodle_objects", labelAr: "شريحة معالج AI", labelEn: "AI Microchip", subtitleAr: "تقنية", subtitleEn: "Hardware", iconKind: "mega_obj_cpu", symbol: "🎛️", colorHex: "#0891b2", accentHex: "#cffafe", keywords: ["شريحة", "معالج", "cpu", "ai"] },
  { id: "mc_ob_server", category: "collage_doodle_objects", labelAr: "خادم بيانات", labelEn: "Data Server", subtitleAr: "إنترنت وسحابة", subtitleEn: "Cloud", iconKind: "mega_obj_srv", symbol: "🗄️", colorHex: "#1e293b", accentHex: "#38bdf8", keywords: ["سيرفر", "بيانات", "server"] },
  { id: "mc_ob_drone", category: "collage_doodle_objects", labelAr: "طائرة درون", labelEn: "Quad Drone", subtitleAr: "تقنية", subtitleEn: "Drone", iconKind: "mega_obj_drn", symbol: "🛸", colorHex: "#475569", accentHex: "#38bdf8", keywords: ["درون", "طائرة", "drone"] },
  { id: "mc_ob_plane", category: "collage_doodle_objects", labelAr: "طائرة مسافرين", labelEn: "Airplane", subtitleAr: "نقل وسفر", subtitleEn: "Travel", iconKind: "mega_obj_pln", symbol: "✈️", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["طائرة", "سفر", "airplane"] },
  { id: "mc_ob_train", category: "collage_doodle_objects", labelAr: "قطار سريع", labelEn: "Express Train", subtitleAr: "نقل ومواصلات", subtitleEn: "Transport", iconKind: "mega_obj_trn", symbol: "🚄", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["قطار", "train"] },
  { id: "mc_ob_ship", category: "collage_doodle_objects", labelAr: "سفينة شحن", labelEn: "Cargo Ship", subtitleAr: "تجارة وبحر", subtitleEn: "Trade", iconKind: "mega_obj_shp", symbol: "🚢", colorHex: "#1d4ed8", accentHex: "#bfdbfe", keywords: ["سفينة", "تجارة", "ship"] },
  { id: "mc_ob_car", category: "collage_doodle_objects", labelAr: "سيارة حديثة", labelEn: "Modern Car", subtitleAr: "مركبات", subtitleEn: "Vehicle", iconKind: "mega_obj_car", symbol: "🚗", colorHex: "#e11d48", accentHex: "#ffe4e6", keywords: ["سيارة", "car"] },
  { id: "mc_ob_balloon", category: "collage_doodle_objects", labelAr: "منطاد هوائي", labelEn: "Hot Air Balloon", subtitleAr: "مغامرة وسفر", subtitleEn: "Travel", iconKind: "mega_obj_bal", symbol: "🎈", colorHex: "#f97316", accentHex: "#fef08a", keywords: ["منطاد", "balloon"] },
  { id: "mc_ob_sub", category: "collage_doodle_objects", labelAr: "غواصة بحرية", labelEn: "Submarine", subtitleAr: "أعماق ومغامرة", subtitleEn: "Ocean", iconKind: "mega_obj_sub", symbol: "🤿", colorHex: "#ca8a04", accentHex: "#fef9c3", keywords: ["غواصة", "بحر", "submarine"] },
  { id: "mc_ob_lighth", category: "collage_doodle_objects", labelAr: "منارة بحرية", labelEn: "Lighthouse", subtitleAr: "إرشاد وسواحل", subtitleEn: "Landmark", iconKind: "mega_obj_lht", symbol: "🗼", colorHex: "#b91c1c", accentHex: "#fef2f2", keywords: ["منارة", "lighthouse"] },
  { id: "mc_ob_wind", category: "collage_doodle_objects", labelAr: "طاقة الرياح", labelEn: "Wind Turbine", subtitleAr: "طاقة متجددة", subtitleEn: "Energy", iconKind: "mega_obj_wnd", symbol: "🌬️", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["رياح", "طاقة", "wind"] },
  { id: "mc_ob_solar", category: "collage_doodle_objects", labelAr: "ألواح شمسية", labelEn: "Solar Panel", subtitleAr: "طاقة نظيفة", subtitleEn: "Solar", iconKind: "mega_obj_sol", symbol: "☀️", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["شمسية", "طاقة", "solar"] },
  { id: "mc_ob_vault", category: "collage_doodle_objects", labelAr: "خزنة أموال", labelEn: "Money Safe Vault", subtitleAr: "مال وأعمال", subtitleEn: "Finance", iconKind: "mega_obj_vlt", symbol: "🏦", colorHex: "#334155", accentHex: "#fde047", keywords: ["خزنة", "أموال", "بنك", "vault"] },
  { id: "mc_ob_bag", category: "collage_doodle_objects", labelAr: "كيس نقود", labelEn: "Money Bag", subtitleAr: "اقتصاد", subtitleEn: "Finance", iconKind: "mega_obj_bag", symbol: "💰", colorHex: "#15803d", accentHex: "#fef08a", keywords: ["نقود", "مال", "أرباح", "money"] },
  { id: "mc_ob_lock", category: "collage_doodle_objects", labelAr: "قفل حماية", labelEn: "Security Lock", subtitleAr: "أمان وسرية", subtitleEn: "Security", iconKind: "mega_obj_lck", symbol: "🔒", colorHex: "#0f766e", accentHex: "#99f6e4", keywords: ["قفل", "أمان", "lock"] },
  { id: "mc_ob_key", category: "collage_doodle_objects", labelAr: "مفتاح ذهبي", labelEn: "Golden Key", subtitleAr: "أسرار وفرص", subtitleEn: "Mystery", iconKind: "mega_obj_key", symbol: "🗝️", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["مفتاح", "سر", "key"] },
  { id: "mc_ob_books", category: "collage_doodle_objects", labelAr: "كومة كتب", labelEn: "Stack of Books", subtitleAr: "تعليم ومعرفة", subtitleEn: "Education", iconKind: "mega_obj_bks", symbol: "📚", colorHex: "#9a3412", accentHex: "#ffedd5", keywords: ["كتب", "قراءة", "books"] },
  { id: "mc_ob_scroll", category: "collage_doodle_objects", labelAr: "مخطوطة ورقية", labelEn: "Ancient Scroll", subtitleAr: "تاريخ ووثائق", subtitleEn: "History", iconKind: "mega_obj_scr", symbol: "📜", colorHex: "#a16207", accentHex: "#fef3c7", keywords: ["مخطوطة", "وثيقة", "scroll"] },
  { id: "mc_ob_pen", category: "collage_doodle_objects", labelAr: "قلم حبر كلاسيكي", labelEn: "Fountain Pen", subtitleAr: "كتابة وإبداع", subtitleEn: "Writing", iconKind: "mega_obj_pen", symbol: "🖋️", colorHex: "#1e293b", accentHex: "#fde047", keywords: ["قلم", "كتابة", "pen"] },
  { id: "mc_ob_brush", category: "collage_doodle_objects", labelAr: "فرشاة ألوان", labelEn: "Paint Brush", subtitleAr: "فن وتصميم", subtitleEn: "Art", iconKind: "mega_obj_brs", symbol: "🖌️", colorHex: "#db2777", accentHex: "#fbcfe8", keywords: ["فرشاة", "رسم", "أداة", "brush"] },
  { id: "mc_ob_search", category: "collage_doodle_objects", labelAr: "عدسة مكبرة", labelEn: "Magnifying Glass", subtitleAr: "تحقيق وبحث", subtitleEn: "Research", iconKind: "mega_obj_mag", symbol: "🔍", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["عدسة", "بحث", "تحقيق", "search"] },
  { id: "mc_ob_medal", category: "collage_doodle_objects", labelAr: "ميدالية ذهبية", labelEn: "Gold Medal", subtitleAr: "رياضة وتكريم", subtitleEn: "Award", iconKind: "mega_obj_med", symbol: "🥇", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["ميدالية", "فوز", "medal"] },
  { id: "mc_ob_dumb", category: "collage_doodle_objects", labelAr: "أثقال رياضية", labelEn: "Dumbbell", subtitleAr: "لياقة وصحة", subtitleEn: "Fitness", iconKind: "mega_obj_dmb", symbol: "🏋️", colorHex: "#334155", accentHex: "#94a3b8", keywords: ["رياضة", "لياقة", "gym"] },
  { id: "mc_ob_coffee", category: "collage_doodle_objects", labelAr: "فنجان قهوة", labelEn: "Coffee Cup", subtitleAr: "أسلوب حياة", subtitleEn: "Lifestyle", iconKind: "mega_obj_cof", symbol: "☕", colorHex: "#78350f", accentHex: "#fde68a", keywords: ["قهوة", "مكتب", "coffee"] },
  { id: "mc_ob_cart", category: "collage_doodle_objects", labelAr: "عربة تسوق", labelEn: "Shopping Cart", subtitleAr: "تجارة واستهلاك", subtitleEn: "E-Commerce", iconKind: "mega_obj_crt", symbol: "🛒", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["تسوق", "شراء", "cart"] },
  { id: "mc_ob_bulb", category: "collage_doodle_objects", labelAr: "مصباح فكرة مضيء", labelEn: "Idea Lightbulb", subtitleAr: "إبداع وابتكار", subtitleEn: "Idea", iconKind: "mega_obj_blb", symbol: "💡", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["فكرة", "مصباح", "bulb", "idea"] },
  { id: "mc_ob_magnet", category: "collage_doodle_objects", labelAr: "مغناطيس جذب", labelEn: "Magnet", subtitleAr: "فيزياء وتسويق", subtitleEn: "Physics", iconKind: "mega_obj_mgt", symbol: "🧲", colorHex: "#dc2626", accentHex: "#cbd5e1", keywords: ["مغناطيس", "جذب", "magnet"] },
  { id: "mc_ob_gear", category: "collage_doodle_objects", labelAr: "تروس وميكانيكا", labelEn: "Mechanical Gear", subtitleAr: "صناعة وتطوير", subtitleEn: "Industry", iconKind: "mega_obj_ger", symbol: "⚙️", colorHex: "#475569", accentHex: "#cbd5e1", keywords: ["ترس", "صناعة", "gear"] },
  { id: "mc_ob_puzzle", category: "collage_doodle_objects", labelAr: "قطعة أحجية (Puzzle)", labelEn: "Puzzle Piece", subtitleAr: "حلول واستراتيجية", subtitleEn: "Strategy", iconKind: "mega_obj_pzl", symbol: "🧩", colorHex: "#16a34a", accentHex: "#bbf7d0", keywords: ["أحجية", "حل", "puzzle"] },
  { id: "mc_ob_crane", category: "collage_doodle_objects", labelAr: "رافعة بناء", labelEn: "Construction Crane", subtitleAr: "عقارات وتنمية", subtitleEn: "Construction", iconKind: "mega_obj_crn", symbol: "🏗️", colorHex: "#f59e0b", accentHex: "#fef3c7", keywords: ["بناء", "عقار", "crane"] },
  { id: "mc_ob_house", category: "collage_doodle_objects", labelAr: "منزل كلاسيكي", labelEn: "Classic House", subtitleAr: "عقارات", subtitleEn: "Real Estate", iconKind: "mega_obj_hse", symbol: "🏠", colorHex: "#b45309", accentHex: "#fde68a", keywords: ["منزل", "بيت", "عقار", "house"] },
  // +20 Extra Objects (Total 76)
  { id: "mc_ob_castle", category: "collage_doodle_objects", labelAr: "قلعة تاريخية", labelEn: "Historic Castle", subtitleAr: "تاريخ", subtitleEn: "History", iconKind: "mega_obj_cst", symbol: "🏰", colorHex: "#64748b", accentHex: "#e2e8f0", keywords: ["قلعة", "قصر", "castle"] },
  { id: "mc_ob_factory", category: "collage_doodle_objects", labelAr: "مصنع وصناعة", labelEn: "Factory", subtitleAr: "اقتصاد", subtitleEn: "Industry", iconKind: "mega_obj_fac", symbol: "🏭", colorHex: "#475569", accentHex: "#cbd5e1", keywords: ["مصنع", "صناعة", "factory"] },
  { id: "mc_ob_stadium", category: "collage_doodle_objects", labelAr: "ملعب رياضي", labelEn: "Stadium", subtitleAr: "رياضة", subtitleEn: "Sports", iconKind: "mega_obj_std", symbol: "🏟️", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["ملعب", "استاد", "stadium"] },
  { id: "mc_ob_hospital", category: "collage_doodle_objects", labelAr: "مستشفى", labelEn: "Hospital", subtitleAr: "صحة", subtitleEn: "Medical", iconKind: "mega_obj_hsp", symbol: "🏥", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["مستشفى", "صحة", "hospital"] },
  { id: "mc_ob_school", category: "collage_doodle_objects", labelAr: "مدرسة وجامعة", labelEn: "School Building", subtitleAr: "تعليم", subtitleEn: "Education", iconKind: "mega_obj_sch", symbol: "🏫", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["مدرسة", "جامعة", "school"] },
  { id: "mc_ob_bridge", category: "collage_doodle_objects", labelAr: "جسر معلق", labelEn: "Suspension Bridge", subtitleAr: "معالم", subtitleEn: "Architecture", iconKind: "mega_obj_brg", symbol: "🌉", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["جسر", "كوبري", "bridge"] },
  { id: "mc_ob_tent", category: "collage_doodle_objects", labelAr: "خيمة رحلات", labelEn: "Camping Tent", subtitleAr: "مغامرة", subtitleEn: "Outdoor", iconKind: "mega_obj_tnt", symbol: "⛺", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["خيمة", "مخيم", "tent"] },
  { id: "mc_ob_diamond", category: "collage_doodle_objects", labelAr: "الماس فاخر", labelEn: "Diamond", subtitleAr: "ثروة", subtitleEn: "Wealth", iconKind: "mega_obj_dmd", symbol: "💎", colorHex: "#06b6d4", accentHex: "#cffafe", keywords: ["الماس", "مجوهرات", "diamond"] },
  { id: "mc_ob_wallet", category: "collage_doodle_objects", labelAr: "محفظة أموال", labelEn: "Wallet", subtitleAr: "مالية", subtitleEn: "Finance", iconKind: "mega_obj_wlt", symbol: "👛", colorHex: "#78350f", accentHex: "#fde68a", keywords: ["محفظة", "نقود", "wallet"] },
  { id: "mc_ob_card", category: "collage_doodle_objects", labelAr: "بطاقة بنكية", labelEn: "Credit Card", subtitleAr: "مالية", subtitleEn: "Banking", iconKind: "mega_obj_crd", symbol: "💳", colorHex: "#1d4ed8", accentHex: "#dbeafe", keywords: ["بطاقة", "بنك", "card"] },
  { id: "mc_ob_receipt", category: "collage_doodle_objects", labelAr: "فاتورة وإيصال", labelEn: "Receipt", subtitleAr: "تجارة", subtitleEn: "Commerce", iconKind: "mega_obj_rcp", symbol: "🧾", colorHex: "#64748b", accentHex: "#f1f5f9", keywords: ["فاتورة", "إيصال", "receipt"] },
  { id: "mc_ob_box", category: "collage_doodle_objects", labelAr: "صندوق شحن", labelEn: "Shipping Box", subtitleAr: "تجارة", subtitleEn: "Logistics", iconKind: "mega_obj_box", symbol: "📦", colorHex: "#b45309", accentHex: "#fef3c7", keywords: ["شحن", "طرد", "box"] },
  { id: "mc_ob_gift", category: "collage_doodle_objects", labelAr: "هدية ومفاجأة", labelEn: "Gift Box", subtitleAr: "عروض", subtitleEn: "Gift", iconKind: "mega_obj_gft", symbol: "🎁", colorHex: "#e11d48", accentHex: "#ffe4e6", keywords: ["هدية", "gift"] },
  { id: "mc_ob_envelope", category: "collage_doodle_objects", labelAr: "رسالة ومظروف", labelEn: "Envelope", subtitleAr: "تواصل", subtitleEn: "Mail", iconKind: "mega_obj_env", symbol: "✉️", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["رسالة", "بريد", "mail"] },
  { id: "mc_ob_clipboard", category: "collage_doodle_objects", labelAr: "لوح ملاحظات وتقرير", labelEn: "Clipboard Report", subtitleAr: "عمل", subtitleEn: "Work", iconKind: "mega_obj_clp", symbol: "📋", colorHex: "#0f766e", accentHex: "#ccfbf1", keywords: ["تقرير", "ملاحظات", "clipboard"] },
  { id: "mc_ob_palette", category: "collage_doodle_objects", labelAr: "لوحة ألوان رسم", labelEn: "Color Palette", subtitleAr: "تصميم", subtitleEn: "Art", iconKind: "mega_obj_plt", symbol: "🎨", colorHex: "#db2777", accentHex: "#fce7f3", keywords: ["ألوان", "رسم", "palette"] },
  { id: "mc_ob_tv", category: "collage_doodle_objects", labelAr: "شاشة تلفاز", labelEn: "TV Screen", subtitleAr: "إعلام", subtitleEn: "Broadcast", iconKind: "mega_obj_tvs", symbol: "📺", colorHex: "#1e293b", accentHex: "#38bdf8", keywords: ["تلفاز", "بث", "tv"] },
  { id: "mc_ob_radio", category: "collage_doodle_objects", labelAr: "راديو كلاسيكي", labelEn: "Vintage Radio", subtitleAr: "إعلام قديم", subtitleEn: "Audio", iconKind: "mega_obj_rad", symbol: "📻", colorHex: "#92400e", accentHex: "#fde68a", keywords: ["راديو", "إذاعة", "radio"] },
  { id: "mc_ob_volcano", category: "collage_doodle_objects", labelAr: "بركان نشط", labelEn: "Volcano", subtitleAr: "طبيعة وجغرافيا", subtitleEn: "Nature", iconKind: "mega_obj_vlc", symbol: "🌋", colorHex: "#b91c1c", accentHex: "#fed7aa", keywords: ["بركان", "volcano"] },
  { id: "mc_ob_mountain", category: "collage_doodle_objects", labelAr: "قمة جبل ثلجي", labelEn: "Snow Mountain", subtitleAr: "طبيعة", subtitleEn: "Nature", iconKind: "mega_obj_mtn", symbol: "🏔️", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["جبل", "قمة", "mountain"] },
  // +24 Motion Comics Objects & Gadgets (Total 100)
  { id: "mcx_ob_ufo", category: "collage_doodle_objects", labelAr: "طبق طائر UFO", labelEn: "Alien UFO", subtitleAr: "خيال علمي", subtitleEn: "Sci-Fi", iconKind: "mega_obj_ufo", symbol: "🛸", colorHex: "#0891b2", accentHex: "#cffafe", keywords: ["طبق طائر", "فضائي", "ufo"] },
  { id: "mcx_ob_bomb", category: "collage_doodle_objects", labelAr: "قنبلة موقوتة", labelEn: "Time Bomb", subtitleAr: "أكشن كوميكس", subtitleEn: "Action", iconKind: "mega_obj_bmb", symbol: "💣", colorHex: "#18181b", accentHex: "#fecaca", keywords: ["قنبلة", "تفجير", "bomb"] },
  { id: "mcx_ob_swords", category: "collage_doodle_objects", labelAr: "سيوف مواجهة", labelEn: "Crossed Swords", subtitleAr: "قتال كوميكس", subtitleEn: "Fight", iconKind: "mega_obj_swd", symbol: "⚔️", colorHex: "#64748b", accentHex: "#f1f5f9", keywords: ["سيف", "معركة", "sword"] },
  { id: "mcx_ob_shield2", category: "collage_doodle_objects", labelAr: "درع البطل", labelEn: "Hero Shield", subtitleAr: "دفاع كوميكس", subtitleEn: "Comic", iconKind: "mega_obj_shd", symbol: "🛡️", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["درع", "بطل", "shield"] },
  { id: "mcx_ob_bow", category: "collage_doodle_objects", labelAr: "قوس وسهم", labelEn: "Bow & Arrow", subtitleAr: "مغامرة", subtitleEn: "Adventure", iconKind: "mega_obj_bow", symbol: "🏹", colorHex: "#b45309", accentHex: "#fef3c7", keywords: ["قوس", "سهم", "bow"] },
  { id: "mcx_ob_crystal", category: "collage_doodle_objects", labelAr: "كرة التنبؤ", labelEn: "Crystal Ball", subtitleAr: "غموض وسحر", subtitleEn: "Mystery", iconKind: "mega_obj_cry", symbol: "🔮", colorHex: "#7c3aed", accentHex: "#ede9fe", keywords: ["كرة", "سحر", "غموض", "crystal"] },
  { id: "mcx_ob_portal", category: "collage_doodle_objects", labelAr: "بوابة زمنية", labelEn: "Time Portal", subtitleAr: "خيال علمي", subtitleEn: "Portal", iconKind: "mega_obj_prt", symbol: "🌀", colorHex: "#0284c7", accentHex: "#bae6fd", keywords: ["بوابة", "زمن", "portal"] },
  { id: "mcx_ob_red_btn", category: "collage_doodle_objects", labelAr: "زر الإطلاق الأحمر", labelEn: "Launch Button", subtitleAr: "تشويق كوميكس", subtitleEn: "Comic", iconKind: "mega_obj_rbt", symbol: "🔴", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["زر", "إطلاق", "button"] },
  { id: "mcx_ob_dossier", category: "collage_doodle_objects", labelAr: "ملف سري للغاية", labelEn: "Secret Dossier", subtitleAr: "تحقيق", subtitleEn: "Crime", iconKind: "mega_obj_dos", symbol: "🗂️", colorHex: "#b45309", accentHex: "#fde68a", keywords: ["ملف", "سري", "dossier"] },
  { id: "mcx_ob_flashlight", category: "collage_doodle_objects", labelAr: "كشاف ليلي", labelEn: "Noir Flashlight", subtitleAr: "تحقيق ورعب", subtitleEn: "Noir", iconKind: "mega_obj_fls", symbol: "🔦", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["كشاف", "تحقيق", "flashlight"] },
  { id: "mcx_ob_siren", category: "collage_doodle_objects", labelAr: "صافرة إنذار 🚨", labelEn: "Emergency Siren", subtitleAr: "خطر وأكشن", subtitleEn: "Alert", iconKind: "mega_obj_srn", symbol: "🚨", colorHex: "#dc2626", accentHex: "#fecaca", keywords: ["إنذار", "شرطة", "siren"] },
  { id: "mcx_ob_radio_wt", category: "collage_doodle_objects", labelAr: "لاسلكي مهمة", labelEn: "Mission Radio", subtitleAr: "تجسس", subtitleEn: "Spy", iconKind: "mega_obj_wkt", symbol: "📡", colorHex: "#0f766e", accentHex: "#ccfbf1", keywords: ["رادار", "لاسلكي", "radar"] },
  { id: "mcx_ob_helix", category: "collage_doodle_objects", labelAr: "مصل مختبر", labelEn: "Lab Serum", subtitleAr: "خيال علمي", subtitleEn: "Bio", iconKind: "mega_obj_srm", symbol: "🧪", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["مصل", "مختبر", "serum"] },
  { id: "mcx_ob_biohaz", category: "collage_doodle_objects", labelAr: "رمز إشعاع خطر", labelEn: "Biohazard Sign", subtitleAr: "رعب وخيال", subtitleEn: "Hazard", iconKind: "mega_obj_bio", symbol: "☣️", colorHex: "#ca8a04", accentHex: "#fef08a", keywords: ["خطر", "إشعاع", "biohazard"] },
  { id: "mcx_ob_radioact", category: "collage_doodle_objects", labelAr: "طاقة نووية", labelEn: "Nuclear Core", subtitleAr: "أكشن", subtitleEn: "Energy", iconKind: "mega_obj_radc", symbol: "☢️", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["نووي", "nuclear"] },
  { id: "mcx_ob_sub", category: "collage_doodle_objects", labelAr: "غواصة أعماق", labelEn: "Deep Submarine", subtitleAr: "مغامرة", subtitleEn: "Ocean", iconKind: "mega_obj_sub", symbol: "🛥️", colorHex: "#0369a1", accentHex: "#e0f2fe", keywords: ["غواصة", "بحر", "sub"] },
  { id: "mcx_ob_heli", category: "collage_doodle_objects", labelAr: "مروحية إنقاذ", labelEn: "Chopper", subtitleAr: "مطاردة", subtitleEn: "Action", iconKind: "mega_obj_hli", symbol: "🚁", colorHex: "#334155", accentHex: "#e2e8f0", keywords: ["مروحية", "هليكوبتر", "heli"] },
  { id: "mcx_ob_policecar", category: "collage_doodle_objects", labelAr: "سيارة مطاردة", labelEn: "Pursuit Car", subtitleAr: "أكشن", subtitleEn: "Chase", iconKind: "mega_obj_plc", symbol: "🚓", colorHex: "#1d4ed8", accentHex: "#dbeafe", keywords: ["مطاردة", "شرطة", "car"] },
  { id: "mcx_ob_train_spd", category: "collage_doodle_objects", labelAr: "قطار سريع", labelEn: "Bullet Train", subtitleAr: "مغامرة", subtitleEn: "Speed", iconKind: "mega_obj_trn", symbol: "🚄", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["قطار", "سريع", "train"] },
  { id: "mcx_ob_key_old", category: "collage_doodle_objects", labelAr: "مفتاح قديم غامض", labelEn: "Old Mystery Key", subtitleAr: "ألغاز", subtitleEn: "Mystery", iconKind: "mega_obj_oky", symbol: "🗝️", colorHex: "#b45309", accentHex: "#fef3c7", keywords: ["مفتاح", "لغز", "key"] },
  { id: "mcx_ob_door", category: "collage_doodle_objects", labelAr: "باب سري", labelEn: "Secret Door", subtitleAr: "رعب وتشويق", subtitleEn: "Mystery", iconKind: "mega_obj_dor", symbol: "🚪", colorHex: "#78350f", accentHex: "#fed7aa", keywords: ["باب", "رعب", "door"] },
  { id: "mcx_ob_chain", category: "collage_doodle_objects", labelAr: "سلاسل وخزنة", labelEn: "Vault Chains", subtitleAr: "سرقة وتشويق", subtitleEn: "Heist", iconKind: "mega_obj_chn", symbol: "⛓️", colorHex: "#475569", accentHex: "#e2e8f0", keywords: ["سلسلة", "خزنة", "chains"] },
  { id: "mcx_ob_magnet", category: "collage_doodle_objects", labelAr: "مغناطيس خارق", labelEn: "Power Magnet", subtitleAr: "أكشن", subtitleEn: "Gadget", iconKind: "mega_obj_mgn", symbol: "🧲", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["مغناطيس", "magnet"] },
  { id: "mcx_ob_firework", category: "collage_doodle_objects", labelAr: "انفجار ناري", labelEn: "Blast Spark", subtitleAr: "مؤثرات", subtitleEn: "FX", iconKind: "mega_obj_blt", symbol: "💥", colorHex: "#ea580c", accentHex: "#fef08a", keywords: ["انفجار", "boom", "blast"] },
];

// 56 Icons, Badges, Arrows, Stamps & Stickers
export const MEGA_PACK_ICONS: MegaPackItemDef[] = [
  { id: "mc_ic_arrow_up", category: "collage_doodle_icons", labelAr: "سهم صاعد أخضر", labelEn: "Up Arrow", subtitleAr: "مؤشر ورمز", subtitleEn: "Arrow", iconKind: "mega_icon_badge", symbol: "↗️", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["سهم", "صعود", "up"] },
  { id: "mc_ic_arrow_dn", category: "collage_doodle_icons", labelAr: "سهم هابط أحمر", labelEn: "Down Arrow", subtitleAr: "مؤشر ورمز", subtitleEn: "Arrow", iconKind: "mega_icon_badge", symbol: "↘️", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["سهم", "هبوط", "down"] },
  { id: "mc_ic_arrow_r", category: "collage_doodle_icons", labelAr: "سهم توجيه يمين", labelEn: "Right Arrow", subtitleAr: "توجيه", subtitleEn: "Arrow", iconKind: "mega_icon_badge", symbol: "➡️", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["سهم", "يمين", "arrow"] },
  { id: "mc_ic_arrow_l", category: "collage_doodle_icons", labelAr: "سهم توجيه يسار", labelEn: "Left Arrow", subtitleAr: "توجيه", subtitleEn: "Arrow", iconKind: "mega_icon_badge", symbol: "⬅️", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["سهم", "يسار", "arrow"] },
  { id: "mc_ic_arrow_loop", category: "collage_doodle_icons", labelAr: "سهم دائري متكرر", labelEn: "Cycle Loop", subtitleAr: "عملية", subtitleEn: "Process", iconKind: "mega_icon_badge", symbol: "🔄", colorHex: "#0d9488", accentHex: "#ccfbf1", keywords: ["دورة", "تكرار", "loop"] },
  { id: "mc_ic_check", category: "collage_doodle_icons", labelAr: "علامة صح ✓", labelEn: "Check Verified", subtitleAr: "تأكيد", subtitleEn: "Badge", iconKind: "mega_icon_badge", symbol: "✅", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["صح", "تأكيد", "check"] },
  { id: "mc_ic_cross", category: "collage_doodle_icons", labelAr: "علامة خطأ ✕", labelEn: "Red Cross X", subtitleAr: "تحذير", subtitleEn: "Badge", iconKind: "mega_icon_badge", symbol: "❌", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["خطأ", "رفض", "x"] },
  { id: "mc_ic_warn", category: "collage_doodle_icons", labelAr: "مثلث تحذير ⚠️", labelEn: "Warning Sign", subtitleAr: "تنبيه", subtitleEn: "Alert", iconKind: "mega_icon_badge", symbol: "⚠️", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["تحذير", "خطر", "warning"] },
  { id: "mc_ic_excl", category: "collage_doodle_icons", labelAr: "علامة تعجب قوية !", labelEn: "Exclamation Burst", subtitleAr: "تشديد", subtitleEn: "Alert", iconKind: "mega_icon_badge", symbol: "❗", colorHex: "#e11d48", accentHex: "#ffe4e6", keywords: ["تعجب", "مهم", "urgent"] },
  { id: "mc_ic_quest", category: "collage_doodle_icons", labelAr: "علامة استفهام ؟", labelEn: "Question Mark", subtitleAr: "تساؤل ولغز", subtitleEn: "Question", iconKind: "mega_icon_badge", symbol: "❓", colorHex: "#7c3aed", accentHex: "#ede9fe", keywords: ["سؤال", "استفهام", "question"] },
  { id: "mc_ic_speech", category: "collage_doodle_icons", labelAr: "فقاعة حوار", labelEn: "Speech Bubble", subtitleAr: "نصوص وكوميكس", subtitleEn: "Comic", iconKind: "mega_icon_badge", symbol: "💬", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["فقاعة", "حوار", "speech"] },
  { id: "mc_ic_thought", category: "collage_doodle_icons", labelAr: "سحابة تفكير", labelEn: "Thought Cloud", subtitleAr: "أفكار", subtitleEn: "Comic", iconKind: "mega_icon_badge", symbol: "💭", colorHex: "#64748b", accentHex: "#f1f5f9", keywords: ["تفكير", "سحابة", "thought"] },
  { id: "mc_ic_bolt", category: "collage_doodle_icons", labelAr: "صاعقة طاقة ⚡", labelEn: "Lightning Bolt", subtitleAr: "سرعة وأكشن", subtitleEn: "Power", iconKind: "mega_icon_badge", symbol: "⚡", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["برق", "طاقة", "bolt"] },
  { id: "mc_ic_fire", category: "collage_doodle_icons", labelAr: "لهب / ترند 🔥", labelEn: "Trending Fire", subtitleAr: "شعبية وحماس", subtitleEn: "Hot", iconKind: "mega_icon_badge", symbol: "🔥", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["نار", "ترند", "fire"] },
  { id: "mc_ic_sparkle", category: "collage_doodle_icons", labelAr: "بريق ونجوم ✨", labelEn: "Sparkles", subtitleAr: "تأثيرات", subtitleEn: "FX", iconKind: "mega_icon_badge", symbol: "✨", colorHex: "#f59e0b", accentHex: "#fef3c7", keywords: ["نجوم", "بريق", "sparkle"] },
  { id: "mc_ic_star", category: "collage_doodle_icons", labelAr: "نجمة ذهبية ⭐", labelEn: "Golden Star", subtitleAr: "تقييم", subtitleEn: "Rating", iconKind: "mega_icon_badge", symbol: "⭐", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["نجمة", "star"] },
  { id: "mc_ic_sstar", category: "collage_doodle_icons", labelAr: "نجمة ساقطة", labelEn: "Shooting Star", subtitleAr: "خيال", subtitleEn: "FX", iconKind: "mega_icon_badge", symbol: "🌠", colorHex: "#4338ca", accentHex: "#e0e7ff", keywords: ["شهاب", "نجمة", "star"] },
  { id: "mc_ic_heart", category: "collage_doodle_icons", labelAr: "قلب أحمر ❤️", labelEn: "Red Heart", subtitleAr: "حب وتفاعل", subtitleEn: "Emotion", iconKind: "mega_icon_badge", symbol: "❤️", colorHex: "#e11d48", accentHex: "#ffe4e6", keywords: ["قلب", "حب", "heart"] },
  { id: "mc_ic_bheart", category: "collage_doodle_icons", labelAr: "قلب منكسر 💔", labelEn: "Broken Heart", subtitleAr: "مشاعر", subtitleEn: "Emotion", iconKind: "mega_icon_badge", symbol: "💔", colorHex: "#9f1239", accentHex: "#ffe4e6", keywords: ["حزن", "قلب", "heart"] },
  { id: "mc_ic_thumb", category: "collage_doodle_icons", labelAr: "إعجاب 👍", labelEn: "Thumbs Up", subtitleAr: "تفاعل", subtitleEn: "Social", iconKind: "mega_icon_badge", symbol: "👍", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["لايك", "إعجاب", "like"] },
  { id: "mc_ic_pin", category: "collage_doodle_icons", labelAr: "دبوس لوحة 📌", labelEn: "Red Push Pin", subtitleAr: "كولاج", subtitleEn: "Collage", iconKind: "mega_icon_badge", symbol: "📌", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["دبوس", "لوحة", "pin"] },
  { id: "mc_ic_clip", category: "collage_doodle_icons", labelAr: "مشبك ورق 📎", labelEn: "Paperclip", subtitleAr: "كولاج ومكتب", subtitleEn: "Collage", iconKind: "mega_icon_badge", symbol: "📎", colorHex: "#475569", accentHex: "#e2e8f0", keywords: ["مشبك", "ورق", "paperclip"] },
  { id: "mc_ic_tape", category: "collage_doodle_icons", labelAr: "شريط لاصق شفاف", labelEn: "Adhesive Tape", subtitleAr: "كولاج", subtitleEn: "Collage", iconKind: "mega_icon_badge", symbol: "🩹", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["لاصق", "شريط", "tape"] },
  { id: "mc_ic_target", category: "collage_doodle_icons", labelAr: "هدف دقيق 🎯", labelEn: "Bullseye Target", subtitleAr: "أهداف", subtitleEn: "Goal", iconKind: "mega_icon_badge", symbol: "🎯", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["هدف", "دقة", "target"] },
  { id: "mc_ic_bell", category: "collage_doodle_icons", labelAr: "جرس تنبيهات 🔔", labelEn: "Alert Bell", subtitleAr: "تفاعل", subtitleEn: "Alert", iconKind: "mega_icon_badge", symbol: "🔔", colorHex: "#f59e0b", accentHex: "#fef3c7", keywords: ["جرس", "تنبيه", "bell"] },
  { id: "mc_ic_wifi", category: "collage_doodle_icons", labelAr: "إشارة إنترنت", labelEn: "Signal Wave", subtitleAr: "اتصال", subtitleEn: "Tech", iconKind: "mega_icon_badge", symbol: "📶", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["واي فاي", "إشارة", "wifi"] },
  { id: "mc_ic_cloud", category: "collage_doodle_icons", labelAr: "سحابة تخزين ☁️", labelEn: "Cloud Sync", subtitleAr: "تقنية", subtitleEn: "Tech", iconKind: "mega_icon_badge", symbol: "☁️", colorHex: "#38bdf8", accentHex: "#e0f2fe", keywords: ["سحابة", "cloud"] },
  { id: "mc_ic_batt", category: "collage_doodle_icons", labelAr: "بطارية ممتلئة 🔋", labelEn: "Full Battery", subtitleAr: "طاقة", subtitleEn: "Energy", iconKind: "mega_icon_badge", symbol: "🔋", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["بطارية", "طاقة", "battery"] },
  { id: "mc_ic_eye", category: "collage_doodle_icons", labelAr: "عين المراقبة 👁️", labelEn: "Watch Eye", subtitleAr: "تحقيق", subtitleEn: "Mystery", iconKind: "mega_icon_badge", symbol: "👁️", colorHex: "#1e293b", accentHex: "#e2e8f0", keywords: ["عين", "مراقبة", "eye"] },
  { id: "mc_ic_cal", category: "collage_doodle_icons", labelAr: "تقويم وتاريخ 📅", labelEn: "Calendar Date", subtitleAr: "زمن", subtitleEn: "Time", iconKind: "mega_icon_badge", symbol: "📅", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["تاريخ", "تقويم", "calendar"] },
  { id: "mc_ic_bar", category: "collage_doodle_icons", labelAr: "مخطط أعمدة 📊", labelEn: "Bar Chart", subtitleAr: "إحصاء", subtitleEn: "Data", iconKind: "mega_icon_badge", symbol: "📊", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["مخطط", "إحصاء", "chart"] },
  { id: "mc_ic_upch", category: "collage_doodle_icons", labelAr: "رسم بياني صاعد 📈", labelEn: "Trend Up Chart", subtitleAr: "نمو", subtitleEn: "Data", iconKind: "mega_icon_badge", symbol: "📈", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["نمو", "ربح", "أسهم", "growth"] },
  { id: "mc_ic_dnch", category: "collage_doodle_icons", labelAr: "رسم بياني هابط 📉", labelEn: "Trend Down Chart", subtitleAr: "هبوط", subtitleEn: "Data", iconKind: "mega_icon_badge", symbol: "📉", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["هبوط", "خسارة", "crash"] },
  { id: "mc_ic_pct", category: "collage_doodle_icons", labelAr: "نسبة مئوية %", labelEn: "Percent Badge", subtitleAr: "أرقام", subtitleEn: "KPI", iconKind: "mega_icon_badge", symbol: "％", colorHex: "#f97316", accentHex: "#ffedd5", keywords: ["نسبة", "مئوية", "percent"] },
  { id: "mc_ic_hash", category: "collage_doodle_icons", labelAr: "هاشتاق #", labelEn: "Hashtag", subtitleAr: "سوشيال", subtitleEn: "Social", iconKind: "mega_icon_badge", symbol: "＃", colorHex: "#0ea5e9", accentHex: "#e0f2fe", keywords: ["هاشتاق", "ترند", "hashtag"] },
  { id: "mc_ic_play", category: "collage_doodle_icons", labelAr: "زر تشغيل ▶️", labelEn: "Play Button", subtitleAr: "فيديو", subtitleEn: "Media", iconKind: "mega_icon_badge", symbol: "▶️", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["تشغيل", "فيديو", "play"] },
  { id: "mc_ic_pause", category: "collage_doodle_icons", labelAr: "زر إيقاف ⏸️", labelEn: "Pause Button", subtitleAr: "فيديو", subtitleEn: "Media", iconKind: "mega_icon_badge", symbol: "⏸️", colorHex: "#334155", accentHex: "#e2e8f0", keywords: ["إيقاف", "pause"] },
  { id: "mc_ic_sound", category: "collage_doodle_icons", labelAr: "موجة صوت 🔊", labelEn: "Sound Wave", subtitleAr: "صوت", subtitleEn: "Audio", iconKind: "mega_icon_badge", symbol: "🔊", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["صوت", "سماعة", "audio"] },
  { id: "mc_ic_note", category: "collage_doodle_icons", labelAr: "نوتة موسيقية 🎵", labelEn: "Music Note", subtitleAr: "موسيقى", subtitleEn: "Audio", iconKind: "mega_icon_badge", symbol: "🎵", colorHex: "#7c3aed", accentHex: "#ede9fe", keywords: ["نوتة", "موسيقى", "music"] },
  { id: "mc_ic_crown", category: "collage_doodle_icons", labelAr: "تاج ملكي 👑", labelEn: "Crown Icon", subtitleAr: "تميز", subtitleEn: "Badge", iconKind: "mega_icon_badge", symbol: "👑", colorHex: "#d97706", accentHex: "#fef3c7", keywords: ["تاج", "ملك", "crown"] },
  { id: "mc_ic_gem", category: "collage_doodle_icons", labelAr: "جوهرة ماس 💎", labelEn: "Diamond Gem", subtitleAr: "قيمة", subtitleEn: "Badge", iconKind: "mega_icon_badge", symbol: "💎", colorHex: "#06b6d4", accentHex: "#cffafe", keywords: ["ماس", "جوهرة", "gem"] },
  { id: "mc_ic_eco", category: "collage_doodle_icons", labelAr: "ورقة خضراء بيئة 🌿", labelEn: "Eco Leaf", subtitleAr: "طبيعة", subtitleEn: "Nature", iconKind: "mega_icon_badge", symbol: "🌿", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["بيئة", "طبيعة", "eco"] },
  { id: "mc_ic_rec", category: "collage_doodle_icons", labelAr: "إعادة تدوير ♻️", labelEn: "Recycle Symbol", subtitleAr: "بيئة", subtitleEn: "Nature", iconKind: "mega_icon_badge", symbol: "♻️", colorHex: "#15803d", accentHex: "#dcfce7", keywords: ["تدوير", "بيئة", "recycle"] },
  { id: "mc_ic_atom", category: "collage_doodle_icons", labelAr: "ذرة علمية ⚛️", labelEn: "Atom Symbol", subtitleAr: "علوم", subtitleEn: "Science", iconKind: "mega_icon_badge", symbol: "⚛️", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["ذرة", "فيزياء", "atom"] },
  { id: "mc_ic_rib", category: "collage_doodle_icons", labelAr: "شارة تفوق 🏅", labelEn: "Award Ribbon", subtitleAr: "جائزة", subtitleEn: "Award", iconKind: "mega_icon_badge", symbol: "🏅", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["جائزة", "تفوق", "award"] },
  { id: "mc_ic_st_ok", category: "collage_doodle_icons", labelAr: "ختم «معتمد»", labelEn: "APPROVED Stamp", subtitleAr: "ختم كولاج", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "معتمد", colorHex: "#15803d", accentHex: "#dcfce7", keywords: ["ختم", "معتمد", "approved"] },
  { id: "mc_ic_st_sec", category: "collage_doodle_icons", labelAr: "ختم «سري للغاية»", labelEn: "TOP SECRET", subtitleAr: "ختم كولاج", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "سري", colorHex: "#b91c1c", accentHex: "#fee2e2", keywords: ["ختم", "سري", "secret"] },
  { id: "mc_ic_st_brk", category: "collage_doodle_icons", labelAr: "ختم «عاجل»", labelEn: "BREAKING", subtitleAr: "ختم إخباري", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "عاجل", colorHex: "#dc2626", accentHex: "#fecaca", keywords: ["ختم", "عاجل", "breaking"] },
  { id: "mc_ic_st_new", category: "collage_doodle_icons", labelAr: "شارة «جديد»", labelEn: "NEW Badge", subtitleAr: "ملصق", subtitleEn: "Sticker", iconKind: "mega_icon_stamp", symbol: "جديد", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["جديد", "شارة", "new"] },
  { id: "mc_ic_st_fact", category: "collage_doodle_icons", labelAr: "ختم «حقيقة»", labelEn: "FACT Stamp", subtitleAr: "ملصق", subtitleEn: "Sticker", iconKind: "mega_icon_stamp", symbol: "حقيقة", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["حقيقة", "معلومة", "fact"] },
  { id: "mc_ic_st_myth", category: "collage_doodle_icons", labelAr: "ختم «خرافة»", labelEn: "MYTH Stamp", subtitleAr: "ملصق", subtitleEn: "Sticker", iconKind: "mega_icon_stamp", symbol: "خرافة", colorHex: "#9333ea", accentHex: "#f3e8ff", keywords: ["خرافة", "أسطورة", "myth"] },
  { id: "mc_ic_hand", category: "collage_doodle_icons", labelAr: "يد تشير 👆", labelEn: "Pointing Hand", subtitleAr: "إشارة دودل", subtitleEn: "Pointer", iconKind: "mega_icon_badge", symbol: "👆", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["إشارة", "يد", "point"] },
  { id: "mc_ic_cursor", category: "collage_doodle_icons", labelAr: "مؤشر نقر 🖱️", labelEn: "Click Cursor", subtitleAr: "ويب", subtitleEn: "UI", iconKind: "mega_icon_badge", symbol: "🖱️", colorHex: "#334155", accentHex: "#e2e8f0", keywords: ["مؤشر", "نقر", "cursor"] },
  { id: "mc_ic_sun", category: "collage_doodle_icons", labelAr: "شمس مشرقة ☀️", labelEn: "Bright Sun", subtitleAr: "طقس", subtitleEn: "Weather", iconKind: "mega_icon_badge", symbol: "☀️", colorHex: "#f59e0b", accentHex: "#fef9c3", keywords: ["شمس", "طقس", "sun"] },
  { id: "mc_ic_moon", category: "collage_doodle_icons", labelAr: "هلال وقمر 🌙", labelEn: "Crescent Moon", subtitleAr: "ليل وفضاء", subtitleEn: "Space", iconKind: "mega_icon_badge", symbol: "🌙", colorHex: "#4338ca", accentHex: "#e0e7ff", keywords: ["قمر", "هلال", "moon"] },
  { id: "mc_ic_rain", category: "collage_doodle_icons", labelAr: "غيوم ومطر 🌧️", labelEn: "Rain Cloud", subtitleAr: "طقس", subtitleEn: "Weather", iconKind: "mega_icon_badge", symbol: "🌧️", colorHex: "#0284c7", accentHex: "#dbeafe", keywords: ["مطر", "غيوم", "rain"] },
  // +20 Extra Icons, Stamps & Stickers (Total 76)
  { id: "mc_ic_st_hot", category: "collage_doodle_icons", labelAr: "ختم «حصري»", labelEn: "EXCLUSIVE", subtitleAr: "ختم كولاج", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "حصري", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["حصري", "ختم", "exclusive"] },
  { id: "mc_ic_st_warn", category: "collage_doodle_icons", labelAr: "ختم «تحذير»", labelEn: "WARNING", subtitleAr: "ختم كولاج", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "تحذير", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["تحذير", "ختم", "warning"] },
  { id: "mc_ic_st_done", category: "collage_doodle_icons", labelAr: "ختم «مكتمل»", labelEn: "DONE Stamp", subtitleAr: "ختم كولاج", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "مكتمل", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["مكتمل", "تم", "done"] },
  { id: "mc_ic_st_top", category: "collage_doodle_icons", labelAr: "ختم «الأول»", labelEn: "TOP #1", subtitleAr: "شارة تفوق", subtitleEn: "Sticker", iconKind: "mega_icon_stamp", symbol: "الأول", colorHex: "#d97706", accentHex: "#fef9c3", keywords: ["الأول", "رقم 1", "top"] },
  { id: "mc_ic_st_live", category: "collage_doodle_icons", labelAr: "ختم «مباشر»", labelEn: "LIVE Stamp", subtitleAr: "بث", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "مباشر", colorHex: "#b91c1c", accentHex: "#fee2e2", keywords: ["مباشر", "لايف", "live"] },
  { id: "mc_ic_st_arch", category: "collage_doodle_icons", labelAr: "ختم «أرشيف»", labelEn: "ARCHIVE", subtitleAr: "تاريخ", subtitleEn: "Stamp", iconKind: "mega_icon_stamp", symbol: "أرشيف", colorHex: "#475569", accentHex: "#e2e8f0", keywords: ["أرشيف", "archive"] },
  { id: "mc_ic_st_why", category: "collage_doodle_icons", labelAr: "ملصق «لماذا؟»", labelEn: "WHY?", subtitleAr: "تساؤل", subtitleEn: "Sticker", iconKind: "mega_icon_stamp", symbol: "لماذا؟", colorHex: "#7c3aed", accentHex: "#ede9fe", keywords: ["لماذا", "سؤال", "why"] },
  { id: "mc_ic_st_how", category: "collage_doodle_icons", labelAr: "ملصق «كيف؟»", labelEn: "HOW?", subtitleAr: "شرح", subtitleEn: "Sticker", iconKind: "mega_icon_stamp", symbol: "كيف؟", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["كيف", "شرح", "how"] },
  { id: "mc_ic_num1", category: "collage_doodle_icons", labelAr: "شارة رقم 1️⃣", labelEn: "Number 1", subtitleAr: "ترقيم", subtitleEn: "Number", iconKind: "mega_icon_badge", symbol: "1️⃣", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["1", "أول", "one"] },
  { id: "mc_ic_num2", category: "collage_doodle_icons", labelAr: "شارة رقم 2️⃣", labelEn: "Number 2", subtitleAr: "ترقيم", subtitleEn: "Number", iconKind: "mega_icon_badge", symbol: "2️⃣", colorHex: "#2563eb", accentHex: "#dbeafe", keywords: ["2", "ثاني", "two"] },
  { id: "mc_ic_num3", category: "collage_doodle_icons", labelAr: "شارة رقم 3️⃣", labelEn: "Number 3", subtitleAr: "ترقيم", subtitleEn: "Number", iconKind: "mega_icon_badge", symbol: "3️⃣", colorHex: "#16a34a", accentHex: "#dcfce7", keywords: ["3", "ثالث", "three"] },
  { id: "mc_ic_trophy", category: "collage_doodle_icons", labelAr: "كأس فوز 🏆", labelEn: "Victory Cup", subtitleAr: "إنجاز", subtitleEn: "Award", iconKind: "mega_icon_badge", symbol: "🏆", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["كأس", "فوز", "trophy"] },
  { id: "mc_ic_party", category: "collage_doodle_icons", labelAr: "احتفال ونجاح 🎉", labelEn: "Success Confetti", subtitleAr: "مناسبات", subtitleEn: "Party", iconKind: "mega_icon_badge", symbol: "🎉", colorHex: "#ec4899", accentHex: "#fce7f3", keywords: ["احتفال", "نجاح", "party"] },
  { id: "mc_ic_clap", category: "collage_doodle_icons", labelAr: "تصفيق 👏", labelEn: "Applause", subtitleAr: "تفاعل", subtitleEn: "Social", iconKind: "mega_icon_badge", symbol: "👏", colorHex: "#f59e0b", accentHex: "#fef3c7", keywords: ["تصفيق", "تشجيع", "clap"] },
  { id: "mc_ic_stop", category: "collage_doodle_icons", labelAr: "علامة قف 🛑", labelEn: "Stop Sign", subtitleAr: "تنبيه", subtitleEn: "Alert", iconKind: "mega_icon_badge", symbol: "🛑", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["قف", "توقف", "stop"] },
  { id: "mc_ic_shield", category: "collage_doodle_icons", labelAr: "درع أمان 🛡️", labelEn: "Shield Icon", subtitleAr: "حماية", subtitleEn: "Security", iconKind: "mega_icon_badge", symbol: "🛡️", colorHex: "#0f766e", accentHex: "#ccfbf1", keywords: ["درع", "أمان", "shield"] },
  { id: "mc_ic_timer", category: "collage_doodle_icons", labelAr: "مؤقت زمني ⏱️", labelEn: "Stopwatch", subtitleAr: "سرعة", subtitleEn: "Time", iconKind: "mega_icon_badge", symbol: "⏱️", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["مؤقت", "وقت", "timer"] },
  { id: "mc_ic_link", category: "collage_doodle_icons", labelAr: "رابط 🔗", labelEn: "Link Chain", subtitleAr: "ويب", subtitleEn: "Web", iconKind: "mega_icon_badge", symbol: "🔗", colorHex: "#475569", accentHex: "#e2e8f0", keywords: ["رابط", "لينك", "link"] },
  { id: "mc_ic_globe2", category: "collage_doodle_icons", labelAr: "إنترنت عالمي 🌐", labelEn: "Global Web", subtitleAr: "عالمي", subtitleEn: "Web", iconKind: "mega_icon_badge", symbol: "🌐", colorHex: "#0284c7", accentHex: "#dbeafe", keywords: ["عالمي", "ويب", "web"] },
  { id: "mc_ic_megaphone2", category: "collage_doodle_icons", labelAr: "إشعار هام 📣", labelEn: "Shoutout", subtitleAr: "إعلان", subtitleEn: "Alert", iconKind: "mega_icon_badge", symbol: "📣", colorHex: "#ea580c", accentHex: "#ffedd5", keywords: ["إعلان", "هاشتاق", "shout"] },
  // +24 Motion Comics SFX Bursts & Action Stickers (Total 100!)
  { id: "mcx_ic_boom", category: "collage_doodle_icons", labelAr: "انفجار BOOM!", labelEn: "BOOM! Burst", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "BOOM!", colorHex: "#dc2626", accentHex: "#fde047", keywords: ["بوم", "انفجار", "boom"] },
  { id: "mcx_ic_pow", category: "collage_doodle_icons", labelAr: "ضربة POW!", labelEn: "POW! Burst", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "POW!", colorHex: "#ea580c", accentHex: "#22d3ee", keywords: ["باو", "ضربة", "pow"] },
  { id: "mcx_ic_zap", category: "collage_doodle_icons", labelAr: "صعقة ZAP!", labelEn: "ZAP! Burst", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "ZAP!", colorHex: "#2563eb", accentHex: "#facc15", keywords: ["زاب", "برق", "zap"] },
  { id: "mcx_ic_crash", category: "collage_doodle_icons", labelAr: "تحطم CRASH!", labelEn: "CRASH! Burst", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "CRASH!", colorHex: "#b91c1c", accentHex: "#fed7aa", keywords: ["كراش", "تحطم", "crash"] },
  { id: "mcx_ic_whoosh", category: "collage_doodle_icons", labelAr: "سرعة WHOOSH!", labelEn: "WHOOSH!", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "WHOOSH", colorHex: "#0284c7", accentHex: "#bae6fd", keywords: ["سرعة", "whoosh"] },
  { id: "mcx_ic_bang", category: "collage_doodle_icons", labelAr: "طرقعة BANG!", labelEn: "BANG! Burst", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "BANG!", colorHex: "#e11d48", accentHex: "#fde047", keywords: ["بانج", "bang"] },
  { id: "mcx_ic_snap", category: "collage_doodle_icons", labelAr: "مفاجأة SNAP!", labelEn: "SNAP! Burst", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "SNAP!", colorHex: "#7c3aed", accentHex: "#f5d0fe", keywords: ["سناب", "snap"] },
  { id: "mcx_ic_ko", category: "collage_doodle_icons", labelAr: "ضربة قاضية K.O!", labelEn: "K.O!", subtitleAr: "مواجهة", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "K.O!", colorHex: "#dc2626", accentHex: "#fef08a", keywords: ["ضربة قاضية", "ko"] },
  { id: "mcx_ic_wow", category: "collage_doodle_icons", labelAr: "دهشة WOW!", labelEn: "WOW!", subtitleAr: "تفاعل", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "WOW!", colorHex: "#db2777", accentHex: "#fde047", keywords: ["واو", "دهشة", "wow"] },
  { id: "mcx_ic_omg", category: "collage_doodle_icons", labelAr: "صدمة OMG!", labelEn: "OMG!", subtitleAr: "صدمة", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "OMG!", colorHex: "#9333ea", accentHex: "#22d3ee", keywords: ["صدمة", "omg"] },
  { id: "mcx_ic_epic", category: "collage_doodle_icons", labelAr: "ملحمي EPIC!", labelEn: "EPIC!", subtitleAr: "حماس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "EPIC!", colorHex: "#ea580c", accentHex: "#fef08a", keywords: ["ملحمي", "epic"] },
  { id: "mcx_ic_danger", category: "collage_doodle_icons", labelAr: "خطر DANGER!", labelEn: "DANGER!", subtitleAr: "رعب وتشويق", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "خطر!", colorHex: "#b91c1c", accentHex: "#fde047", keywords: ["خطر", "danger"] },
  { id: "mcx_ic_ar_boom", category: "collage_doodle_icons", labelAr: "بوم! 💥", labelEn: "Boom AR", subtitleAr: "موشن كوميكس", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "بوم!", colorHex: "#dc2626", accentHex: "#facc15", keywords: ["بوم", "انفجار"] },
  { id: "mcx_ic_ar_shock", category: "collage_doodle_icons", labelAr: "مفاجأة! ⚡", labelEn: "Plot Twist AR", subtitleAr: "تشويق", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "مفاجأة!", colorHex: "#7c3aed", accentHex: "#22d3ee", keywords: ["مفاجأة", "twist"] },
  { id: "mcx_ic_ar_stop", category: "collage_doodle_icons", labelAr: "توقف!", labelEn: "STOP AR", subtitleAr: "أكشن", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "توقف!", colorHex: "#e11d48", accentHex: "#fef08a", keywords: ["توقف", "stop"] },
  { id: "mcx_ic_ar_run", category: "collage_doodle_icons", labelAr: "اهرب!", labelEn: "RUN AR", subtitleAr: "رعب ومطاردة", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "اهرب!", colorHex: "#991b1b", accentHex: "#fed7aa", keywords: ["اهرب", "رعب", "run"] },
  { id: "mcx_ic_ar_secret", category: "collage_doodle_icons", labelAr: "لغز غامض", labelEn: "Mystery AR", subtitleAr: "تحقيق", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "لغز!", colorHex: "#0f766e", accentHex: "#fef08a", keywords: ["لغز", "mystery"] },
  { id: "mcx_ic_ar_horror", category: "collage_doodle_icons", labelAr: "رعب!", labelEn: "Horror AR", subtitleAr: "رعب", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "رعب!", colorHex: "#450a0a", accentHex: "#fb7185", keywords: ["رعب", "horror"] },
  { id: "mcx_ic_ar_epic", category: "collage_doodle_icons", labelAr: "أكشن!", labelEn: "Action AR", subtitleAr: "أكشن", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "أكشن!", colorHex: "#1d4ed8", accentHex: "#fde047", keywords: ["أكشن", "action"] },
  { id: "mcx_ic_ar_win", category: "collage_doodle_icons", labelAr: "انتصار!", labelEn: "Victory AR", subtitleAr: "نهاية", subtitleEn: "SFX", iconKind: "mega_comic_sfx", symbol: "نصر!", colorHex: "#15803d", accentHex: "#fef08a", keywords: ["نصر", "victory"] },
  { id: "mcx_ic_boom_em", category: "collage_doodle_icons", labelAr: "انفجار كارتوني", labelEn: "Collision Emoji", subtitleAr: "كوميكس", subtitleEn: "FX", iconKind: "mega_icon_badge", symbol: "💥", colorHex: "#dc2626", accentHex: "#fef08a", keywords: ["انفجار", "collision"] },
  { id: "mcx_ic_dizzy", category: "collage_doodle_icons", labelAr: "نجوم دوار", labelEn: "Dizzy Stars", subtitleAr: "كوميكس", subtitleEn: "FX", iconKind: "mega_icon_badge", symbol: "💫", colorHex: "#eab308", accentHex: "#fef9c3", keywords: ["دوار", "نجوم", "dizzy"] },
  { id: "mcx_ic_dash", category: "collage_doodle_icons", labelAr: "غبار سرعة", labelEn: "Dash Cloud", subtitleAr: "حركة", subtitleEn: "FX", iconKind: "mega_icon_badge", symbol: "💨", colorHex: "#0284c7", accentHex: "#e0f2fe", keywords: ["سرعة", "غبار", "dash"] },
  { id: "mcx_ic_anger", category: "collage_doodle_icons", labelAr: "شارة غضب كوميكس", labelEn: "Comic Anger", subtitleAr: "مشاعر", subtitleEn: "Comic", iconKind: "mega_icon_badge", symbol: "💢", colorHex: "#dc2626", accentHex: "#fee2e2", keywords: ["غضب", "كوميكس", "anger"] },
];

export const MEGA_PACK_ALL_ITEMS: MegaPackItemDef[] = [
  ...MEGA_PACK_CHARACTERS,
  ...MEGA_PACK_OBJECTS,
  ...MEGA_PACK_ICONS,
];

/**
 * Renders any Mega Pack character, object, stamp, or icon sticker cleanly inside Canvas 2D.
 * Works seamlessly across Motion Collage (paper cutout) & Doodle Animation (hand-drawn ink badge).
 */
export function drawMegaPackGraphic(
  ctx: CanvasRenderingContext2D,
  asset: FacelessSceneAsset,
  size: number,
  styleId?: FacelessStyleId
) {
  const r = size * 0.44;
  const col = asset.colorHex || "#ea580c";
  const acc = asset.accentHex || "#fef3c7";
  const k = asset.iconKind || "";

  ctx.save();
  if (k === "mega_icon_stamp") {
    // Tilted vintage rubber ink stamp badge
    ctx.rotate(-0.14);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(-r * 1.05, -r * 0.5, r * 2.1, r * 1.0);
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(3, size * 0.05);
    ctx.strokeRect(-r * 1.05, -r * 0.5, r * 2.1, r * 1.0);
    ctx.fillStyle = col;
    ctx.font = `900 ${Math.round(size * 0.34)}px "Cairo", "IBM Plex Mono", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(asset.symbol || asset.labelAr.slice(0, 6), 0, 2, r * 1.9);
    ctx.restore();
    return;
  }

  if (k === "mega_comic_sfx") {
    // Spiky comic action starburst SFX sticker
    ctx.rotate(-0.08);
    ctx.beginPath();
    const spikes = 12;
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? r * 1.16 : r * 0.68;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const px = Math.cos(a) * rad * 1.18;
      const py = Math.sin(a) * rad * 0.88;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.strokeStyle = "#09090b";
    ctx.lineWidth = Math.max(3, size * 0.045);
    ctx.stroke();

    const lbl = asset.symbol || "BOOM!";
    ctx.font = `900 ${Math.round(size * 0.31)}px Impact, "Cairo", "Arial Black", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#09090b";
    ctx.fillText(lbl, 3, 4, r * 1.7);
    ctx.fillStyle = col;
    ctx.fillText(lbl, 0, 1, r * 1.7);
    ctx.restore();
    return;
  }

  // Stylized sticker backdrop disc / rounded badge matching the active style
  ctx.beginPath();
  if (styleId === "doodle_animation") {
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (styleId === "motion_comics") {
    ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.strokeStyle = "#09090b";
    ctx.lineWidth = Math.max(4, size * 0.055);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else {
    ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(3, size * 0.04);
    ctx.stroke();
  }

  // Crisp inner colored ring for characters
  if (k.startsWith("mega_char_")) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crisp large glyph/emoji emblem rendered cleanly on offscreen & live canvas (zero network dependency, zero taint!)
  const sym = asset.symbol || (asset.labelEn || "★").slice(0, 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(size * 0.5)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Cairo", sans-serif`;
  ctx.fillStyle = col;
  ctx.fillText(sym, 0, 3);
  ctx.restore();
}
