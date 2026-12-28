import type { OutfitStyle } from "./stickmanArt";

export type ExtendedStudioStyle =
  | "disney_3d"
  | "spiderverse"
  | "arcane"
  | "claymation"
  | "makoto_shinkai"
  | "retro_anime_90s"
  | "chibi"
  | "kyoto_animation"
  | "tim_burton"
  | "rubber_hose"
  | "calarts"
  | "funko_pop"
  | "voxel"
  | "papercraft"
  | "crochet"
  | "needle_felting"
  | "embroidery"
  | "quilting"
  | "crystal_glass"
  | "porcelain"
  | "wood_carving"
  | "vinyl_toy"
  | "collage"
  | "risograph"
  | "paper_cut_lightbox"
  | "cyberpunk_neon"
  | "vintage_film"
  | "light_painting";

export type StyleCategoryId =
  | "core"
  | "cinema_3d"
  | "anime_cartoon"
  | "toys_blocks"
  | "craft_textile"
  | "material_print_light";

export interface StyleCategoryMeta {
  id: StyleCategoryId;
  ar: string;
  en: string;
}

export const STYLIZED_CATEGORIES: StyleCategoryMeta[] = [
  { id: "core", ar: "الأساسية", en: "Core" },
  { id: "cinema_3d", ar: "3D والسينما", en: "3D & Cinema" },
  { id: "anime_cartoon", ar: "الأنمي والكرتون", en: "Anime & Cartoon" },
  { id: "toys_blocks", ar: "الألعاب والمجسمات", en: "Toys & Voxel" },
  { id: "craft_textile", ar: "الحرف والورق والنسيج", en: "Craft & Textile" },
  { id: "material_print_light", ar: "الخامات والطباعة والضوء", en: "Material & Light" },
];

export interface ExtendedStyleMeta {
  id: ExtendedStudioStyle;
  category: Exclude<StyleCategoryId, "core">;
  ar: string;
  en: string;
  subtitleAr: string;
  subtitleEn: string;
  swatch: string;
  accentHex: string;
  badgeClass: string;
  borderClass: string;
  buttonGradient: string;
  isLightBg: boolean;
  background: "storybook_sky" | "dark_neon" | "sunset" | "cyber_grid" | "whiteboard";
  textAnimation: "slide_up" | "pop_bounce" | "typewriter" | "neon_glitch";
  actorGlow: boolean;
  actorPalette: string[];
  allowParticles: boolean;
  allowSpeedLines: boolean;
  inkColor: string;
  skinColor: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  floorTop: string;
  floorBottom: string;
}

export const EXTENDED_STUDIO_LIST: ExtendedStyleMeta[] = [
  {
    id: "disney_3d",
    category: "cinema_3d",
    ar: "ديزني 3D",
    en: "Disney 3D",
    subtitleAr: "استوديو ديزني ثلاثي الأبعاد الساحر (نفس مميزات ستيك مان)",
    subtitleEn: "Disney 3D Enchanted Studio (All Stickman Features)",
    swatch: "#60a5fa",
    accentHex: "#fbbf24",
    badgeClass: "bg-sky-500/15 border-sky-400/45 text-sky-200",
    borderClass: "border-sky-400/65 bg-sky-500/20 text-sky-100",
    buttonGradient: "from-sky-400 via-indigo-400 to-amber-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "pop_bounce",
    actorGlow: true,
    actorPalette: ["#3b82f6", "#ec4899", "#fbbf24", "#10b981"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#312e81",
    skinColor: "#fde0c7",
    bgTop: "#1d4ed8",
    bgMid: "#60a5fa",
    bgBottom: "#ffedd5",
    floorTop: "#34d399",
    floorBottom: "#047857",
  },
  {
    id: "spiderverse",
    category: "cinema_3d",
    ar: "سبايدر-فيرس",
    en: "Spider-Verse",
    subtitleAr: "استوديو سبايدر-فيرس كوميك ثلاثي الأبعاد (نفس مميزات ستيك مان)",
    subtitleEn: "Spider-Verse Comic 3D Studio (All Stickman Features)",
    swatch: "#f43f5e",
    accentHex: "#22d3ee",
    badgeClass: "bg-rose-500/15 border-rose-400/45 text-rose-200",
    borderClass: "border-rose-400/65 bg-rose-500/20 text-rose-100",
    buttonGradient: "from-rose-500 via-fuchsia-500 to-cyan-400",
    isLightBg: false,
    background: "cyber_grid",
    textAnimation: "neon_glitch",
    actorGlow: true,
    actorPalette: ["#ef4444", "#06b6d4", "#facc15", "#d946ef"],
    allowParticles: true,
    allowSpeedLines: true,
    inkColor: "#09090b",
    skinColor: "#f3c6a5",
    bgTop: "#111827",
    bgMid: "#4c1d95",
    bgBottom: "#be123c",
    floorTop: "#1e1b4b",
    floorBottom: "#09090b",
  },
  {
    id: "arcane",
    category: "cinema_3d",
    ar: "أركين",
    en: "Arcane",
    subtitleAr: "استوديو أركين الزيتي الدرامي (نفس مميزات ستيك مان)",
    subtitleEn: "Arcane Painterly Dramatic Studio (All Stickman Features)",
    swatch: "#f59e0b",
    accentHex: "#38bdf8",
    badgeClass: "bg-amber-500/15 border-amber-400/45 text-amber-200",
    borderClass: "border-amber-400/65 bg-amber-500/20 text-amber-100",
    buttonGradient: "from-amber-400 via-teal-400 to-indigo-400",
    isLightBg: false,
    background: "dark_neon",
    textAnimation: "slide_up",
    actorGlow: true,
    actorPalette: ["#0ea5e9", "#f59e0b", "#ec4899", "#14b8a6"],
    allowParticles: true,
    allowSpeedLines: true,
    inkColor: "#111827",
    skinColor: "#e6b89c",
    bgTop: "#0f172a",
    bgMid: "#134e4a",
    bgBottom: "#451a03",
    floorTop: "#1c1917",
    floorBottom: "#0c0a09",
  },
  {
    id: "claymation",
    category: "cinema_3d",
    ar: "كلايماشن صلصال",
    en: "Claymation",
    subtitleAr: "استوديو الكلايماشن والصلصال (نفس مميزات ستيك مان)",
    subtitleEn: "Claymation / Aardman Studio (All Stickman Features)",
    swatch: "#fb923c",
    accentHex: "#fcd34d",
    badgeClass: "bg-orange-500/15 border-orange-400/45 text-orange-200",
    borderClass: "border-orange-400/65 bg-orange-500/20 text-orange-100",
    buttonGradient: "from-orange-400 via-amber-400 to-lime-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#ea580c", "#16a34a", "#2563eb", "#d97706"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#431407",
    skinColor: "#f3c7a2",
    bgTop: "#7dd3fc",
    bgMid: "#fef3c7",
    bgBottom: "#fed7aa",
    floorTop: "#65a30d",
    floorBottom: "#3f6212",
  },
  {
    id: "makoto_shinkai",
    category: "anime_cartoon",
    ar: "ماكوتو شينكاي",
    en: "Makoto Shinkai",
    subtitleAr: "استوديو ماكوتو شينكاي السماوي السينمائي (نفس مميزات ستيك مان)",
    subtitleEn: "Makoto Shinkai Luminous Sky Studio (All Stickman Features)",
    swatch: "#38bdf8",
    accentHex: "#f472b6",
    badgeClass: "bg-cyan-500/15 border-cyan-400/45 text-cyan-200",
    borderClass: "border-cyan-400/65 bg-cyan-500/20 text-cyan-100",
    buttonGradient: "from-sky-400 via-pink-400 to-amber-300",
    isLightBg: false,
    background: "sunset",
    textAnimation: "slide_up",
    actorGlow: true,
    actorPalette: ["#38bdf8", "#fb7185", "#fde047", "#a78bfa"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#1e1b4b",
    skinColor: "#ffe4d6",
    bgTop: "#0c4a6e",
    bgMid: "#4f46e5",
    bgBottom: "#fb923c",
    floorTop: "#312e81",
    floorBottom: "#0f172a",
  },
  {
    id: "retro_anime_90s",
    category: "anime_cartoon",
    ar: "أنمي تسعيني",
    en: "90s Retro Anime",
    subtitleAr: "استوديو الأنمي الكلاسيكي التسعيني (نفس مميزات ستيك مان)",
    subtitleEn: "90s Cel-Shaded Retro Anime Studio (All Stickman Features)",
    swatch: "#c084fc",
    accentHex: "#fde047",
    badgeClass: "bg-purple-500/15 border-purple-400/45 text-purple-200",
    borderClass: "border-purple-400/65 bg-purple-500/20 text-purple-100",
    buttonGradient: "from-purple-400 via-rose-400 to-amber-300",
    isLightBg: true,
    background: "sunset",
    textAnimation: "slide_up",
    actorGlow: false,
    actorPalette: ["#e11d48", "#2563eb", "#9333ea", "#0d9488"],
    allowParticles: true,
    allowSpeedLines: true,
    inkColor: "#1e1b4b",
    skinColor: "#f7d4bc",
    bgTop: "#3b0764",
    bgMid: "#9333ea",
    bgBottom: "#fbcfe8",
    floorTop: "#4c1d95",
    floorBottom: "#1e1b4b",
  },
  {
    id: "chibi",
    category: "anime_cartoon",
    ar: "تشيبي",
    en: "Chibi",
    subtitleAr: "استوديو تشيبي اللطيف والباستيل (نفس مميزات ستيك مان)",
    subtitleEn: "Chibi Super-Deformed Studio (All Stickman Features)",
    swatch: "#f9a8d4",
    accentHex: "#f472b6",
    badgeClass: "bg-pink-500/15 border-pink-400/45 text-pink-200",
    borderClass: "border-pink-400/65 bg-pink-500/20 text-pink-100",
    buttonGradient: "from-pink-300 via-purple-300 to-sky-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#ec4899", "#8b5cf6", "#0ea5e9", "#10b981"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#4a1d4f",
    skinColor: "#ffe8db",
    bgTop: "#fbcfe8",
    bgMid: "#e9d5ff",
    bgBottom: "#bae6fd",
    floorTop: "#86efac",
    floorBottom: "#34d399",
  },
  {
    id: "kyoto_animation",
    category: "anime_cartoon",
    ar: "كيوتو أنيميشن",
    en: "Kyoto Animation",
    subtitleAr: "استوديو كيوتو أنيميشن الحالم والناعم (نفس مميزات ستيك مان)",
    subtitleEn: "Kyoto Animation Soft Dreamy Studio (All Stickman Features)",
    swatch: "#fda4af",
    accentHex: "#fbbf24",
    badgeClass: "bg-rose-400/15 border-rose-300/45 text-rose-100",
    borderClass: "border-rose-300/65 bg-rose-400/20 text-rose-50",
    buttonGradient: "from-rose-300 via-amber-200 to-sky-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "slide_up",
    actorGlow: false,
    actorPalette: ["#3b82f6", "#f43f5e", "#10b981", "#8b5cf6"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#47353c",
    skinColor: "#ffeadc",
    bgTop: "#93c5fd",
    bgMid: "#ffe4e6",
    bgBottom: "#fef3c7",
    floorTop: "#a7f3d0",
    floorBottom: "#6ee7b7",
  },
  {
    id: "tim_burton",
    category: "anime_cartoon",
    ar: "تيم برتون قوطي",
    en: "Tim Burton Gothic",
    subtitleAr: "استوديو تيم برتون القوطي السريالي (نفس مميزات ستيك مان)",
    subtitleEn: "Tim Burton Gothic Studio (All Stickman Features)",
    swatch: "#94a3b8",
    accentHex: "#e2e8f0",
    badgeClass: "bg-slate-500/20 border-slate-400/45 text-slate-200",
    borderClass: "border-slate-300/65 bg-slate-600/25 text-slate-100",
    buttonGradient: "from-slate-400 via-indigo-400 to-slate-200",
    isLightBg: false,
    background: "dark_neon",
    textAnimation: "typewriter",
    actorGlow: false,
    actorPalette: ["#334155", "#64748b", "#475569", "#1e293b"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#020617",
    skinColor: "#e2e8f0",
    bgTop: "#020617",
    bgMid: "#1e293b",
    bgBottom: "#334155",
    floorTop: "#0f172a",
    floorBottom: "#020617",
  },
  {
    id: "rubber_hose",
    category: "anime_cartoon",
    ar: "كرتون الثلاثينيات",
    en: "Rubber Hose",
    subtitleAr: "استوديو كرتون الثلاثينيات الكلاسيكي / كب هيد (نفس مميزات ستيك مان)",
    subtitleEn: "1930s Rubber Hose / Cuphead Studio (All Stickman Features)",
    swatch: "#d6b27c",
    accentHex: "#d97706",
    badgeClass: "bg-amber-700/20 border-amber-500/45 text-amber-200",
    borderClass: "border-amber-400/65 bg-amber-600/20 text-amber-100",
    buttonGradient: "from-amber-200 via-yellow-500 to-stone-400",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#1c1917", "#b91c1c", "#1d4ed8", "#d97706"],
    allowParticles: false,
    allowSpeedLines: true,
    inkColor: "#14110f",
    skinColor: "#f5ebd6",
    bgTop: "#efe1c2",
    bgMid: "#e2cda3",
    bgBottom: "#c9aa78",
    floorTop: "#a68555",
    floorBottom: "#6e5430",
  },
  {
    id: "calarts",
    category: "anime_cartoon",
    ar: "كرتون نتورك حديث",
    en: "CalArts / Modern",
    subtitleAr: "استوديو كرتون نتورك الحديث / أدفنتشر تايم (نفس مميزات ستيك مان)",
    subtitleEn: "CalArts / Adventure Time Studio (All Stickman Features)",
    swatch: "#4ade80",
    accentHex: "#22d3ee",
    badgeClass: "bg-green-500/15 border-green-400/45 text-green-200",
    borderClass: "border-green-400/65 bg-green-500/20 text-green-100",
    buttonGradient: "from-lime-400 via-cyan-400 to-yellow-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#06b6d4", "#facc15", "#f43f5e", "#22c55e"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#0f172a",
    skinColor: "#fde4cf",
    bgTop: "#38bdf8",
    bgMid: "#7dd3fc",
    bgBottom: "#e0f2fe",
    floorTop: "#4ade80",
    floorBottom: "#16a34a",
  },
  {
    id: "funko_pop",
    category: "toys_blocks",
    ar: "فانكو بوب",
    en: "Funko Pop",
    subtitleAr: "استوديو مجسمات فانكو بوب (نفس مميزات ستيك مان)",
    subtitleEn: "Funko Pop Collectible Studio (All Stickman Features)",
    swatch: "#a78bfa",
    accentHex: "#38bdf8",
    badgeClass: "bg-violet-500/15 border-violet-400/45 text-violet-200",
    borderClass: "border-violet-400/65 bg-violet-500/20 text-violet-100",
    buttonGradient: "from-violet-400 via-sky-400 to-pink-400",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#3b82f6", "#ef4444", "#10b981", "#8b5cf6"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#18181b",
    skinColor: "#f6d3b6",
    bgTop: "#dbeafe",
    bgMid: "#eff6ff",
    bgBottom: "#e2e8f0",
    floorTop: "#cbd5e1",
    floorBottom: "#94a3b8",
  },
  {
    id: "voxel",
    category: "toys_blocks",
    ar: "فوكسل ماينكرافت",
    en: "Voxel Art",
    subtitleAr: "استوديو الفوكسل وماينكرافت المكعبي (نفس مميزات ستيك مان)",
    subtitleEn: "Voxel / Minecraft Blocky Studio (All Stickman Features)",
    swatch: "#22c55e",
    accentHex: "#84cc16",
    badgeClass: "bg-emerald-500/15 border-emerald-400/45 text-emerald-200",
    borderClass: "border-emerald-400/65 bg-emerald-500/20 text-emerald-100",
    buttonGradient: "from-emerald-400 via-lime-400 to-amber-400",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "typewriter",
    actorGlow: false,
    actorPalette: ["#06b6d4", "#ef4444", "#a855f7", "#eab308"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#1e293b",
    skinColor: "#eab68f",
    bgTop: "#38bdf8",
    bgMid: "#7dd3fc",
    bgBottom: "#bae6fd",
    floorTop: "#22c55e",
    floorBottom: "#78350f",
  },
  {
    id: "vinyl_toy",
    category: "toys_blocks",
    ar: "فينيل لامع",
    en: "Glossy Vinyl Toy",
    subtitleAr: "استوديو مجسمات الفينيل اللامع (نفس مميزات ستيك مان)",
    subtitleEn: "Glossy Vinyl Art Toy Studio (All Stickman Features)",
    swatch: "#fb7185",
    accentHex: "#2dd4bf",
    badgeClass: "bg-pink-500/15 border-pink-400/45 text-pink-200",
    borderClass: "border-teal-400/65 bg-teal-500/20 text-teal-100",
    buttonGradient: "from-rose-400 via-teal-400 to-amber-300",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "pop_bounce",
    actorGlow: true,
    actorPalette: ["#fb7185", "#2dd4bf", "#fbbf24", "#818cf8"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#1e293b",
    skinColor: "#ffe0c8",
    bgTop: "#e0e7ff",
    bgMid: "#f8fafc",
    bgBottom: "#cbd5e1",
    floorTop: "#e2e8f0",
    floorBottom: "#94a3b8",
  },
  {
    id: "papercraft",
    category: "craft_textile",
    ar: "أوريغامي / ورق",
    en: "Papercraft",
    subtitleAr: "استوديو البيبر كرافت والأوريغامي (نفس مميزات ستيك مان)",
    subtitleEn: "Papercraft / Origami Folded Studio (All Stickman Features)",
    swatch: "#fef3c7",
    accentHex: "#f59e0b",
    badgeClass: "bg-amber-400/15 border-amber-300/45 text-amber-100",
    borderClass: "border-amber-300/65 bg-amber-400/20 text-amber-50",
    buttonGradient: "from-amber-200 via-orange-300 to-rose-300",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "slide_up",
    actorGlow: false,
    actorPalette: ["#ef4444", "#0284c7", "#16a34a", "#f59e0b"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#44403c",
    skinColor: "#f5d7b8",
    bgTop: "#bae6fd",
    bgMid: "#e0f2fe",
    bgBottom: "#fef9c3",
    floorTop: "#a3e635",
    floorBottom: "#65a30d",
  },
  {
    id: "crochet",
    category: "craft_textile",
    ar: "كروشيه وصوف",
    en: "Crochet / Wool",
    subtitleAr: "استوديو الكروشيه والأميجورومي المحبوك (نفس مميزات ستيك مان)",
    subtitleEn: "Crochet / Amigurumi Yarn Studio (All Stickman Features)",
    swatch: "#f472b6",
    accentHex: "#fde68a",
    badgeClass: "bg-pink-400/15 border-pink-300/45 text-pink-100",
    borderClass: "border-pink-300/65 bg-pink-400/20 text-pink-50",
    buttonGradient: "from-pink-300 via-amber-200 to-teal-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#ec4899", "#0d9488", "#f59e0b", "#6366f1"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#5b2140",
    skinColor: "#f4d2b4",
    bgTop: "#fef3c7",
    bgMid: "#fce7f3",
    bgBottom: "#e0f2fe",
    floorTop: "#fda4af",
    floorBottom: "#be123c",
  },
  {
    id: "needle_felting",
    category: "craft_textile",
    ar: "لباد إبري",
    en: "Needle Felting",
    subtitleAr: "استوديو اللباد الإبري الصوفي الناعم (نفس مميزات ستيك مان)",
    subtitleEn: "Needle Felted Wool Studio (All Stickman Features)",
    swatch: "#d6a47e",
    accentHex: "#f59e0b",
    badgeClass: "bg-amber-600/15 border-amber-400/45 text-amber-200",
    borderClass: "border-amber-300/65 bg-amber-500/20 text-amber-100",
    buttonGradient: "from-amber-200 via-emerald-200 to-orange-300",
    isLightBg: true,
    background: "storybook_sky",
    textAnimation: "slide_up",
    actorGlow: false,
    actorPalette: ["#c2410c", "#15803d", "#0369a1", "#9d174d"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#574337",
    skinColor: "#f0cfb2",
    bgTop: "#e7e5e4",
    bgMid: "#fef3c7",
    bgBottom: "#d6d3d1",
    floorTop: "#84a98c",
    floorBottom: "#52796f",
  },
  {
    id: "embroidery",
    category: "craft_textile",
    ar: "تطريز",
    en: "Embroidery",
    subtitleAr: "استوديو فن التطريز على القماش (نفس مميزات ستيك مان)",
    subtitleEn: "Stitched Embroidery Art Studio (All Stickman Features)",
    swatch: "#e11d48",
    accentHex: "#d97706",
    badgeClass: "bg-rose-500/15 border-rose-400/45 text-rose-200",
    borderClass: "border-rose-300/65 bg-rose-500/20 text-rose-100",
    buttonGradient: "from-rose-400 via-amber-300 to-emerald-400",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "typewriter",
    actorGlow: false,
    actorPalette: ["#be123c", "#0f766e", "#1d4ed8", "#b45309"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#3f2e24",
    skinColor: "#f1d4b8",
    bgTop: "#f5efe6",
    bgMid: "#ede4d3",
    bgBottom: "#e5d8c0",
    floorTop: "#7c9a68",
    floorBottom: "#4e6b3d",
  },
  {
    id: "quilting",
    category: "craft_textile",
    ar: "ترقيع / كويلت",
    en: "Quilting",
    subtitleAr: "استوديو الترقيع والكويلت القماشي (نفس مميزات ستيك مان)",
    subtitleEn: "Patchwork Quilting Studio (All Stickman Features)",
    swatch: "#14b8a6",
    accentHex: "#f43f5e",
    badgeClass: "bg-teal-500/15 border-teal-400/45 text-teal-200",
    borderClass: "border-teal-300/65 bg-teal-500/20 text-teal-100",
    buttonGradient: "from-teal-300 via-rose-300 to-amber-300",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "slide_up",
    actorGlow: false,
    actorPalette: ["#0d9488", "#e11d48", "#f59e0b", "#4f46e5"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#334155",
    skinColor: "#f3cfb2",
    bgTop: "#e0f2fe",
    bgMid: "#fef3c7",
    bgBottom: "#fce7f3",
    floorTop: "#6ee7b7",
    floorBottom: "#0f766e",
  },
  {
    id: "paper_cut_lightbox",
    category: "craft_textile",
    ar: "قطع ورقي مضيء",
    en: "Paper Lightbox",
    subtitleAr: "استوديو القطع الورقي المضيء بالطبقات (نفس مميزات ستيك مان)",
    subtitleEn: "Paper Cut Lightbox Studio (All Stickman Features)",
    swatch: "#fdba74",
    accentHex: "#fef08a",
    badgeClass: "bg-orange-400/15 border-orange-300/45 text-orange-100",
    borderClass: "border-amber-300/65 bg-orange-400/20 text-amber-50",
    buttonGradient: "from-amber-200 via-orange-400 to-rose-500",
    isLightBg: false,
    background: "sunset",
    textAnimation: "slide_up",
    actorGlow: true,
    actorPalette: ["#1e1b4b", "#312e81", "#4c1d95", "#581c87"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#fef3c7",
    skinColor: "#fde68a",
    bgTop: "#fef9c3",
    bgMid: "#fdba74",
    bgBottom: "#9a3412",
    floorTop: "#431407",
    floorBottom: "#1c0a00",
  },
  {
    id: "crystal_glass",
    category: "material_print_light",
    ar: "زجاج كريستال",
    en: "Crystal Glass",
    subtitleAr: "استوديو الزجاج المنفوخ والكريستال الشفاف (نفس مميزات ستيك مان)",
    subtitleEn: "Translucent Glass / Crystal Studio (All Stickman Features)",
    swatch: "#67e8f9",
    accentHex: "#a5f3fc",
    badgeClass: "bg-cyan-400/15 border-cyan-300/45 text-cyan-100",
    borderClass: "border-cyan-300/65 bg-cyan-400/20 text-cyan-50",
    buttonGradient: "from-cyan-300 via-sky-300 to-fuchsia-300",
    isLightBg: false,
    background: "dark_neon",
    textAnimation: "slide_up",
    actorGlow: true,
    actorPalette: ["#67e8f9", "#c084fc", "#fda4af", "#6ee7b7"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#ecfeff",
    skinColor: "#cffafe",
    bgTop: "#042f2e",
    bgMid: "#083344",
    bgBottom: "#0f172a",
    floorTop: "#164e63",
    floorBottom: "#020617",
  },
  {
    id: "porcelain",
    category: "material_print_light",
    ar: "خزف وبورسلين",
    en: "Porcelain",
    subtitleAr: "استوديو الخزف والبورسلين المصقول (نفس مميزات ستيك مان)",
    subtitleEn: "Porcelain / Ceramic Studio (All Stickman Features)",
    swatch: "#1d4ed8",
    accentHex: "#2563eb",
    badgeClass: "bg-blue-500/15 border-blue-400/45 text-blue-200",
    borderClass: "border-blue-300/65 bg-blue-500/20 text-blue-100",
    buttonGradient: "from-blue-200 via-white to-blue-500",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "slide_up",
    actorGlow: false,
    actorPalette: ["#1d4ed8", "#1e40af", "#0369a1", "#b45309"],
    allowParticles: false,
    allowSpeedLines: false,
    inkColor: "#1e3a8a",
    skinColor: "#f8fafc",
    bgTop: "#f8fafc",
    bgMid: "#eff6ff",
    bgBottom: "#dbeafe",
    floorTop: "#bfdbfe",
    floorBottom: "#93c5fd",
  },
  {
    id: "wood_carving",
    category: "material_print_light",
    ar: "نحت خشبي",
    en: "Wood Carving",
    subtitleAr: "استوديو النحت الخشبي الدافئ (نفس مميزات ستيك مان)",
    subtitleEn: "Hand-Carved Wood Studio (All Stickman Features)",
    swatch: "#b45309",
    accentHex: "#f59e0b",
    badgeClass: "bg-amber-700/20 border-amber-500/45 text-amber-200",
    borderClass: "border-amber-500/65 bg-amber-700/25 text-amber-100",
    buttonGradient: "from-amber-400 via-orange-600 to-stone-500",
    isLightBg: false,
    background: "sunset",
    textAnimation: "typewriter",
    actorGlow: false,
    actorPalette: ["#b45309", "#92400e", "#78350f", "#a16207"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#291507",
    skinColor: "#d9a066",
    bgTop: "#78350f",
    bgMid: "#92400e",
    bgBottom: "#451a03",
    floorTop: "#5c2d0c",
    floorBottom: "#291507",
  },
  {
    id: "collage",
    category: "material_print_light",
    ar: "كولاج فني",
    en: "Collage",
    subtitleAr: "استوديو الكولاج والوسائط المختلطة (نفس مميزات ستيك مان)",
    subtitleEn: "Mixed Media Collage Studio (All Stickman Features)",
    swatch: "#fbbf24",
    accentHex: "#ec4899",
    badgeClass: "bg-yellow-500/15 border-yellow-400/45 text-yellow-100",
    borderClass: "border-pink-400/65 bg-yellow-500/20 text-yellow-50",
    buttonGradient: "from-yellow-300 via-pink-400 to-sky-400",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "pop_bounce",
    actorGlow: false,
    actorPalette: ["#ec4899", "#0ea5e9", "#f59e0b", "#10b981"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#18181b",
    skinColor: "#f3d5b5",
    bgTop: "#fef08a",
    bgMid: "#f5f5f4",
    bgBottom: "#dbeafe",
    floorTop: "#fda4af",
    floorBottom: "#be185d",
  },
  {
    id: "risograph",
    category: "material_print_light",
    ar: "ريزوغراف / حريرية",
    en: "Risograph",
    subtitleAr: "استوديو الطباعة بالشاشة الحريرية / ريزوغراف (نفس مميزات ستيك مان)",
    subtitleEn: "Screen Print / Risograph Studio (All Stickman Features)",
    swatch: "#ff5c8a",
    accentHex: "#009999",
    badgeClass: "bg-rose-500/15 border-teal-400/45 text-rose-100",
    borderClass: "border-rose-400/65 bg-teal-500/20 text-white",
    buttonGradient: "from-rose-400 via-amber-300 to-teal-400",
    isLightBg: true,
    background: "whiteboard",
    textAnimation: "typewriter",
    actorGlow: false,
    actorPalette: ["#ff5c8a", "#009999", "#f59e0b", "#2d3b8e"],
    allowParticles: false,
    allowSpeedLines: true,
    inkColor: "#1f2937",
    skinColor: "#fde2c4",
    bgTop: "#fcf6e8",
    bgMid: "#f7eed8",
    bgBottom: "#efe3c2",
    floorTop: "#009999",
    floorBottom: "#134e4a",
  },
  {
    id: "cyberpunk_neon",
    category: "material_print_light",
    ar: "نيون سايبربانك",
    en: "Cyberpunk Neon",
    subtitleAr: "استوديو النيون والسايبربانك المستقبلي (نفس مميزات ستيك مان)",
    subtitleEn: "Neon Cyberpunk Studio (All Stickman Features)",
    swatch: "#e879f9",
    accentHex: "#22d3ee",
    badgeClass: "bg-fuchsia-500/15 border-fuchsia-400/45 text-fuchsia-200",
    borderClass: "border-fuchsia-400/65 bg-fuchsia-500/20 text-fuchsia-100",
    buttonGradient: "from-fuchsia-500 via-cyan-400 to-yellow-300",
    isLightBg: false,
    background: "cyber_grid",
    textAnimation: "neon_glitch",
    actorGlow: true,
    actorPalette: ["#22d3ee", "#e879f9", "#facc15", "#fb7185"],
    allowParticles: true,
    allowSpeedLines: true,
    inkColor: "#22d3ee",
    skinColor: "#1e1b4b",
    bgTop: "#05010f",
    bgMid: "#1e1040",
    bgBottom: "#4a044e",
    floorTop: "#090d16",
    floorBottom: "#020617",
  },
  {
    id: "vintage_film",
    category: "material_print_light",
    ar: "فيلم قديم 35mm",
    en: "Vintage 35mm",
    subtitleAr: "استوديو البولارويد والفيلم القديم 35mm (نفس مميزات ستيك مان)",
    subtitleEn: "Vintage Polaroid / 35mm Film Studio (All Stickman Features)",
    swatch: "#eab308",
    accentHex: "#f59e0b",
    badgeClass: "bg-yellow-600/15 border-yellow-500/45 text-yellow-200",
    borderClass: "border-yellow-400/65 bg-yellow-600/20 text-yellow-100",
    buttonGradient: "from-amber-200 via-amber-500 to-orange-700",
    isLightBg: true,
    background: "sunset",
    textAnimation: "typewriter",
    actorGlow: false,
    actorPalette: ["#92400e", "#3f6212", "#1e3a8a", "#9f1239"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#2c221a",
    skinColor: "#ecd1b0",
    bgTop: "#e6ccb2",
    bgMid: "#d9b99b",
    bgBottom: "#c49a6c",
    floorTop: "#7f6a4d",
    floorBottom: "#4a3d2b",
  },
  {
    id: "light_painting",
    category: "material_print_light",
    ar: "رسم بالضوء",
    en: "Light Painting",
    subtitleAr: "استوديو الرسم بالضوء والتألق الحيوي (نفس مميزات ستيك مان)",
    subtitleEn: "Light Painting / Bioluminescence Studio (All Stickman Features)",
    swatch: "#2dd4bf",
    accentHex: "#34d399",
    badgeClass: "bg-teal-500/15 border-teal-400/45 text-teal-200",
    borderClass: "border-emerald-300/65 bg-teal-500/20 text-teal-50",
    buttonGradient: "from-cyan-400 via-emerald-400 to-fuchsia-400",
    isLightBg: false,
    background: "dark_neon",
    textAnimation: "slide_up",
    actorGlow: true,
    actorPalette: ["#2dd4bf", "#38bdf8", "#a855f7", "#f472b6"],
    allowParticles: true,
    allowSpeedLines: false,
    inkColor: "#5eead4",
    skinColor: "#0f766e",
    bgTop: "#020617",
    bgMid: "#022c22",
    bgBottom: "#083344",
    floorTop: "#042f2e",
    floorBottom: "#020617",
  },
];

const EXTENDED_META_MAP = new Map<string, ExtendedStyleMeta>(
  EXTENDED_STUDIO_LIST.map((m) => [m.id, m])
);

export function isExtendedStyle(id: string): id is ExtendedStudioStyle {
  return EXTENDED_META_MAP.has(id);
}

export function getExtendedStyleMeta(id: string): ExtendedStyleMeta | undefined {
  return EXTENDED_META_MAP.get(id);
}

interface Vec2 {
  x: number;
  y: number;
}

interface Pose {
  hip: Vec2;
  chest: Vec2;
  head: Vec2;
  lElbow: Vec2;
  lHand: Vec2;
  rElbow: Vec2;
  rHand: Vec2;
  lKnee: Vec2;
  lFoot: Vec2;
  rKnee: Vec2;
  rFoot: Vec2;
  spinRad: number;
  faceCamera?: boolean;
  gazeX?: number;
  gazeY?: number;
  blinkAmt?: number;
  headTilt?: number;
}

interface Actor {
  id: string;
  name: string;
  color: string;
  strokeWidth: number;
  scale: number;
  facingRight: boolean;
  headStyle: "classic" | "visor" | "ninja" | "cap" | "crown";
  outfit?: OutfitStyle;
  expression:
    | "happy"
    | "excited"
    | "sad"
    | "scared"
    | "angry"
    | "surprised"
    | "determined"
    | "curious"
    | "calm";
  glow: boolean;
}

function parseRgb(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || "#38bdf8").replace("#", "").trim();
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16) || 56,
      g: parseInt(clean[1] + clean[1], 16) || 189,
      b: parseInt(clean[2] + clean[2], 16) || 248,
    };
  }
  if (clean.length >= 6) {
    return {
      r: parseInt(clean.slice(0, 2), 16) || 56,
      g: parseInt(clean.slice(2, 4), 16) || 189,
      b: parseInt(clean.slice(4, 6), 16) || 248,
    };
  }
  return { r: 56, g: 189, b: 248 };
}

function shade(hex: string, delta: number, alpha = 1): string {
  const { r, g, b } = parseRgb(hex);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return alpha < 1
    ? `rgba(${c(r + delta)}, ${c(g + delta)}, ${c(b + delta)}, ${alpha})`
    : `rgb(${c(r + delta)}, ${c(g + delta)}, ${c(b + delta)})`;
}

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, rad);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  a: Vec2,
  b: Vec2,
  w: number,
  fill: string,
  outline: string,
  ow: number,
  dash?: number[]
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (ow > 0) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = w + ow * 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.strokeStyle = fill;
  ctx.lineWidth = w;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function drawHalftoneOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  color: string,
  step: number,
  radius: number,
  alpha = 0.2
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let y = 0; y < height; y += step) {
    const off = (Math.floor(y / step) % 2) * (step * 0.5);
    for (let x = off; x < width; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* =========================================================================
 *  1. EXTENDED BACKDROPS (Distinct Art Direction for Every Style)
 * ========================================================================= */

export function drawExtendedBackdrop(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  renderMode: ExtendedStudioStyle;
  accentColor: string;
}) {
  const { ctx, width, height, tNorm, renderMode } = opts;
  const meta = getExtendedStyleMeta(renderMode)!;
  ctx.save();

  // Base vertical gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, meta.bgTop);
  grad.addColorStop(0.55, meta.bgMid);
  grad.addColorStop(1, meta.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  if (renderMode === "disney_3d") {
    // Volumetric fairy-tale light beams + distant castle silhouette + glowing hills
    const sunG = ctx.createRadialGradient(width * 0.72, height * 0.2, 10, width * 0.72, height * 0.2, width * 0.4);
    sunG.addColorStop(0, "rgba(255,251,235,0.95)");
    sunG.addColorStop(0.35, "rgba(253,230,138,0.4)");
    sunG.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, width, height);
    // Castle towers silhouette
    ctx.fillStyle = "rgba(67, 56, 202, 0.24)";
    const cx = width * 0.5;
    const baseY = height * 0.74;
    ctx.fillRect(cx - 56, baseY - 90, 112, 90);
    [
      { dx: -48, h: 128, w: 22 },
      { dx: -16, h: 162, w: 32 },
      { dx: 26, h: 135, w: 24 },
    ].forEach((t) => {
      ctx.fillRect(cx + t.dx, baseY - t.h, t.w, t.h);
      ctx.beginPath();
      ctx.moveTo(cx + t.dx - 4, baseY - t.h);
      ctx.lineTo(cx + t.dx + t.w * 0.5, baseY - t.h - 36);
      ctx.lineTo(cx + t.dx + t.w + 4, baseY - t.h);
      ctx.closePath();
      ctx.fill();
    });
    // Fluffy storybook hills
    ctx.fillStyle = "rgba(52, 211, 153, 0.42)";
    ctx.beginPath();
    ctx.moveTo(-20, height);
    ctx.quadraticCurveTo(width * 0.28, height * 0.62, width * 0.6, height * 0.74);
    ctx.quadraticCurveTo(width * 0.85, height * 0.62, width + 20, height * 0.72);
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();
  } else if (renderMode === "spiderverse") {
    // Halftone comic sky + angled action stripes + cyan/magenta skyscraper horizon
    drawHalftoneOverlay(ctx, width, height * 0.72, "#f43f5e", 22, 4.2, 0.22);
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#22d3ee";
    for (let i = 0; i < 6; i++) {
      const sx = width * (i * 0.2 - 0.1) + tNorm * 25;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 60, 0);
      ctx.lineTo(sx - 120, height);
      ctx.lineTo(sx - 180, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // Comic skyline with chromatic double edge
    for (let i = 0; i < 14; i++) {
      const bw = width / 11;
      const bx = i * bw * 0.82 - 10;
      const bh = 90 + ((i * 67) % 180);
      ctx.fillStyle = "rgba(34,211,238,0.4)";
      ctx.fillRect(bx - 5, height * 0.76 - bh, bw * 0.72, bh + 40);
      ctx.fillStyle = "rgba(244,63,94,0.4)";
      ctx.fillRect(bx + 5, height * 0.76 - bh, bw * 0.72, bh + 40);
      ctx.fillStyle = "#09090b";
      ctx.fillRect(bx, height * 0.76 - bh, bw * 0.72, bh + 40);
    }
  } else if (renderMode === "arcane") {
    // Oil-painted diagonal brush sweeps + Piltover brass sun disc + industrial spires
    ctx.save();
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 20; i++) {
      ctx.save();
      ctx.fillStyle = i % 2 === 0 ? "#14b8a6" : "#f59e0b";
      const bx = ((i * 97) % 100) / 100 * width;
      const by = ((i * 53) % 75) / 100 * height;
      ctx.translate(bx, by);
      ctx.rotate(-0.35 + (i % 5) * 0.12);
      ctx.fillRect(-90, -14, 180, 28);
      ctx.restore();
    }
    ctx.restore();
    // Giant warm amber disc light
    ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
    ctx.beginPath();
    ctx.arc(width * 0.52, height * 0.34, Math.min(width, height) * 0.22, 0, Math.PI * 2);
    ctx.fill();
    // Angular gothic spires
    ctx.fillStyle = "#0c0a09";
    for (let i = 0; i < 9; i++) {
      const bx = i * (width / 8) - 20;
      const bh = 80 + ((i * 59) % 140);
      ctx.beginPath();
      ctx.moveTo(bx, height * 0.8);
      ctx.lineTo(bx + 18, height * 0.8 - bh);
      ctx.lineTo(bx + 54, height * 0.8 - bh * 0.78);
      ctx.lineTo(bx + 76, height * 0.8);
      ctx.closePath();
      ctx.fill();
    }
  } else if (renderMode === "claymation") {
    // Cozy sculpted softbox backdrop with lumpy plasticine clouds & rolling hills
    const softbox = ctx.createRadialGradient(width * 0.5, height * 0.2, 20, width * 0.5, height * 0.3, width * 0.65);
    softbox.addColorStop(0, "rgba(255,255,255,0.45)");
    softbox.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = softbox;
    ctx.fillRect(0, 0, width, height);
    // Chunky clay clouds
    [0.2, 0.72].forEach((cx, idx) => {
      const x = cx * width + Math.sin(tNorm * Math.PI * 2 + idx) * 14;
      const y = height * (0.18 + idx * 0.08);
      ctx.fillStyle = "#d6d3d1";
      ctx.beginPath(); ctx.ellipse(x, y + 6, 56, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fafaf9";
      ctx.beginPath();
      ctx.arc(x - 24, y, 24, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 10, 30, 0, Math.PI * 2);
      ctx.arc(x + 34, y + 2, 22, 0, Math.PI * 2);
      ctx.fill();
    });
    // Rounded matte clay hills
    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.moveTo(-20, height);
    ctx.quadraticCurveTo(width * 0.26, height * 0.56, width * 0.55, height * 0.72);
    ctx.quadraticCurveTo(width * 0.82, height * 0.58, width + 20, height * 0.7);
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();
  } else if (renderMode === "makoto_shinkai") {
    // Iconic blazing comet streak + luminous twilight clouds + lens bloom
    ctx.save();
    const cometX = width * (0.28 + tNorm * 0.35);
    const cometY = height * (0.12 + tNorm * 0.14);
    const tailG = ctx.createLinearGradient(cometX, cometY, cometX - 280, cometY - 120);
    tailG.addColorStop(0, "rgba(255,255,255,0.95)");
    tailG.addColorStop(0.25, "rgba(103,232,249,0.7)");
    tailG.addColorStop(0.65, "rgba(244,114,182,0.35)");
    tailG.addColorStop(1, "rgba(244,114,182,0)");
    ctx.strokeStyle = tailG;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cometX, cometY);
    ctx.lineTo(cometX - 280, cometY - 120);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(cometX, cometY, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Twinkling high-altitude stars
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 79) % 100) / 100 * width;
      const sy = ((i * 41) % 46) / 100 * height;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * Math.abs(Math.sin(tNorm * 5 + i))})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.3 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    // Glowing rim-lit twilight cumulus ridge
    ctx.fillStyle = "rgba(254, 215, 170, 0.38)";
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(i * (width / 6), height * 0.66 + Math.sin(i) * 18, 68 + (i % 2) * 26, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (renderMode === "retro_anime_90s") {
    // Bold cel-painted sunset stripes + distant Tokyo radio tower + warm glow
    ctx.fillStyle = "rgba(253, 224, 71, 0.8)";
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.58, Math.min(width, height) * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3b0764";
    for (let i = 0; i < 12; i++) {
      const bx = i * (width / 10) - 20;
      const bh = 65 + ((i * 47) % 130);
      ctx.fillRect(bx, height * 0.78 - bh, width / 11, bh + 30);
    }
  } else if (renderMode === "chibi") {
    // Pastel rainbow arc + floating tiny stars & hearts
    const colors = ["rgba(244,114,182,0.28)", "rgba(251,191,36,0.28)", "rgba(134,239,172,0.28)", "rgba(125,211,252,0.28)"];
    colors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.78, Math.min(width, height) * (0.58 - i * 0.06), Math.PI, 0);
      ctx.stroke();
    });
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 89) % 100) / 100 * width;
      const sy = ((i * 53) % 62) / 100 * height + Math.sin(tNorm * 4 + i) * 8;
      ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#f9a8d4";
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (renderMode === "kyoto_animation") {
    // Soft glowing backlit sakura sky + hazy sunlit bokeh orbs + distant hills
    const sunG = ctx.createRadialGradient(width * 0.25, height * 0.22, 10, width * 0.25, height * 0.22, width * 0.55);
    sunG.addColorStop(0, "rgba(255,251,235,0.88)");
    sunG.addColorStop(0.4, "rgba(254,205,211,0.35)");
    sunG.addColorStop(1, "rgba(254,205,211,0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(167, 243, 208, 0.5)";
    ctx.beginPath();
    ctx.moveTo(-20, height);
    ctx.quadraticCurveTo(width * 0.35, height * 0.62, width * 0.72, height * 0.74);
    ctx.lineTo(width + 20, height * 0.68);
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();
  } else if (renderMode === "tim_burton") {
    // Giant eerie full moon + twisted spiral hill silhouette + crooked trees
    ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
    ctx.beginPath();
    ctx.arc(width * 0.72, height * 0.24, Math.min(width, height) * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#020617";
    ctx.beginPath();
    ctx.moveTo(-20, height);
    ctx.quadraticCurveTo(width * 0.3, height * 0.52, width * 0.58, height * 0.72);
    ctx.quadraticCurveTo(width * 0.8, height * 0.6, width + 20, height * 0.76);
    ctx.lineTo(width + 20, height);
    ctx.closePath();
    ctx.fill();
    // Swirly gothic curl on hill
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(width * 0.26, height * 0.65, 36, Math.PI * 0.2, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width * 0.26, height * 0.65, 19, Math.PI * 0.1, Math.PI * 1.8);
    ctx.stroke();
  } else if (renderMode === "rubber_hose") {
    // 1930s sunburst radial vintage sepia stage
    const cx = width * 0.5;
    const cy = height * 0.55;
    ctx.save();
    ctx.fillStyle = "rgba(180, 140, 84, 0.22)";
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * Math.PI * 2 + tNorm * 0.12;
      const a1 = a0 + Math.PI / 16;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, Math.max(width, height), a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (renderMode === "calarts") {
    // Crisp flat candy-blue sky + rounded pill clouds + bubbly hills
    [0.18, 0.68].forEach((px, idx) => {
      const cx = px * width + Math.sin(tNorm * 3 + idx) * 20;
      const cy = height * (0.18 + idx * 0.08);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      rr(ctx, cx - 54, cy - 16, 108, 32, 16);
      ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = "#22d3ee";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(width * 0.25, height * 0.86, width * 0.28, Math.PI, 0);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.88, width * 0.3, Math.PI, 0);
    ctx.fill(); ctx.stroke();
  } else if (renderMode === "funko_pop") {
    // Collector's display box backdrop with subtle shelf lines & studio spotlight
    const spot = ctx.createRadialGradient(width * 0.5, height * 0.28, 30, width * 0.5, height * 0.4, width * 0.65);
    spot.addColorStop(0, "#ffffff");
    spot.addColorStop(1, "rgba(148,163,184,0.35)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(100,116,139,0.22)";
    ctx.lineWidth = 3;
    rr(ctx, width * 0.06, height * 0.08, width * 0.88, height * 0.82, 26);
    ctx.stroke();
  } else if (renderMode === "voxel") {
    // Stepped blocky clouds & pixelated sun
    const px = Math.max(14, Math.round(width / 64));
    ctx.fillStyle = "#fde047";
    ctx.fillRect(width * 0.78, height * 0.14, px * 4, px * 4);
    ctx.fillStyle = "#ffffff";
    [
      { x: 0.14, y: 0.16, w: 6 },
      { x: 0.48, y: 0.22, w: 5 },
    ].forEach((cl) => {
      const cx = cl.x * width + ((tNorm * 40) % 120);
      ctx.fillRect(cx, cl.y * height, cl.w * px, px);
      ctx.fillRect(cx + px, cl.y * height - px, (cl.w - 2) * px, px);
    });
    // Distant voxel mountains
    for (let i = 0; i < 18; i++) {
      const mx = i * (width / 16);
      const mh = Math.round((3 + ((i * 5) % 6))) * px;
      ctx.fillStyle = i % 2 === 0 ? "#16a34a" : "#15803d";
      ctx.fillRect(mx, height * 0.78 - mh, width / 15, mh + 60);
    }
  } else if (renderMode === "papercraft") {
    // Low-poly folded paper triangular mountain facets with drop shadows
    const drawFacet = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, fill: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    drawFacet(0, height * 0.8, width * 0.22, height * 0.44, width * 0.34, height * 0.8, "#f8fafc");
    drawFacet(width * 0.22, height * 0.44, width * 0.44, height * 0.8, width * 0.34, height * 0.8, "#cbd5e1");
    drawFacet(width * 0.56, height * 0.8, width * 0.78, height * 0.4, width * 0.88, height * 0.8, "#fef3c7");
    drawFacet(width * 0.78, height * 0.4, width + 10, height * 0.8, width * 0.88, height * 0.8, "#fcd34d");
  } else if (renderMode === "crochet" || renderMode === "needle_felting") {
    // Cozy soft woven knit grid pattern across sky
    ctx.save();
    ctx.globalAlpha = renderMode === "crochet" ? 0.14 : 0.1;
    ctx.strokeStyle = "#be185d";
    ctx.lineWidth = 1.6;
    const step = 28;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y + 6);
        ctx.quadraticCurveTo(x + step * 0.25, y - 4, x + step * 0.5, y + 6);
        ctx.quadraticCurveTo(x + step * 0.75, y + 16, x + step, y + 6);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Cozy yarn clouds
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    [0.22, 0.74].forEach((px) => {
      ctx.beginPath();
      ctx.arc(px * width, height * 0.2, 42, 0, Math.PI * 2);
      ctx.arc(px * width + 36, height * 0.22, 30, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (renderMode === "embroidery") {
    // Natural linen cross-weave texture + circular wooden hoop rim frame!
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = "#57534e";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    for (let y = 0; y < height; y += 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
    ctx.restore();
    // Subtle decorative embroidery dashed arch
    ctx.save();
    ctx.strokeStyle = "rgba(190, 18, 60, 0.28)";
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    rr(ctx, 26, 22, width - 52, height - 44, 30);
    ctx.stroke();
    ctx.restore();
  } else if (renderMode === "quilting") {
    // Patchwork fabric tiles across background with visible dashed white quilting seams
    const tile = Math.max(88, Math.round(width / 10));
    const patches = ["#fde68a", "#fecdd3", "#bfdbfe", "#bbf7d0", "#e9d5ff", "#fed7aa"];
    ctx.save();
    for (let r = 0; r * tile < height; r++) {
      for (let c = 0; c * tile < width; c++) {
        ctx.fillStyle = patches[(r * 3 + c) % patches.length];
        ctx.globalAlpha = 0.52;
        ctx.fillRect(c * tile, r * tile, tile, tile);
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 6]);
        ctx.strokeRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
      }
    }
    ctx.restore();
  } else if (renderMode === "paper_cut_lightbox") {
    // Dramatic backlit multi-layered shadow-box arches glowing warm amber from center!
    const cx = width * 0.5;
    const cy = height * 0.42;
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(width, height) * 0.65);
    glow.addColorStop(0, "#fffbeb");
    glow.addColorStop(0.28, "#fde68a");
    glow.addColorStop(0.6, "#fb923c");
    glow.addColorStop(1, "#7c2d12");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    // 4 stacked paper cutout silhouettes with shadow depth
    const layers = [
      { r: 0.56, col: "rgba(194,65,12,0.42)" },
      { r: 0.49, col: "rgba(154,52,18,0.58)" },
      { r: 0.43, col: "rgba(124,45,18,0.74)" },
    ];
    layers.forEach((ly, i) => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = ly.col;
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.arc(cx, cy + i * 24, Math.min(width, height) * ly.r, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
      ctx.restore();
    });
  } else if (renderMode === "crystal_glass") {
    // Prismatic rainbow caustic shafts over deep obsidian-teal studio
    const colors = ["rgba(103,232,249,0.22)", "rgba(192,132,252,0.2)", "rgba(253,164,175,0.18)"];
    colors.forEach((col, i) => {
      const x = width * (0.25 + i * 0.24) + Math.sin(tNorm * 2 + i) * 35;
      const g = ctx.createRadialGradient(x, height * 0.42, 10, x, height * 0.42, width * 0.36);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });
  } else if (renderMode === "porcelain") {
    // Delicate Ming cobalt floral corner motifs on pure glazed ivory ceramic
    ctx.strokeStyle = "rgba(29, 78, 216, 0.24)";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, width - 48, height - 48);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(34, 34, width - 68, height - 68);
    // Decorative cobalt floral medallions
    [
      { x: 64, y: 64 },
      { x: width - 64, y: 64 },
    ].forEach((p) => {
      ctx.fillStyle = "rgba(29,78,216,0.2)";
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(p.x + Math.cos(a) * 14, p.y + Math.sin(a) * 14, 10, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
    });
  } else if (renderMode === "wood_carving") {
    // Warm horizontal wood-grain planks & carved rings
    ctx.save();
    ctx.strokeStyle = "rgba(41, 21, 7, 0.28)";
    ctx.lineWidth = 2;
    for (let y = 14; y < height; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= width; x += 90) {
        ctx.quadraticCurveTo(x + 45, y + Math.sin(x * 0.01 + y * 0.05) * 9, x + 90, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  } else if (renderMode === "collage") {
    // Layered torn paper color scraps + masking tape tabs!
    ctx.save();
    ctx.translate(width * 0.16, height * 0.24); ctx.rotate(-0.08);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(-130, -60, 260, 120);
    ctx.restore();

    ctx.save();
    ctx.translate(width * 0.8, height * 0.3); ctx.rotate(0.11);
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(-120, -70, 240, 140);
    ctx.restore();

    // Tape strips in corners
    ctx.save();
    ctx.fillStyle = "rgba(254, 249, 195, 0.78)";
    ctx.translate(46, 30); ctx.rotate(-0.4);
    ctx.fillRect(-36, -12, 72, 24);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(254, 249, 195, 0.78)";
    ctx.translate(width - 46, 30); ctx.rotate(0.4);
    ctx.fillRect(-36, -12, 72, 24);
    ctx.restore();
  } else if (renderMode === "risograph") {
    // Duo-tone screen-printed sun circle with misregistered offset ink!
    const r = Math.min(width, height) * 0.24;
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(255, 92, 138, 0.55)";
    ctx.beginPath(); ctx.arc(width * 0.5 - 8, height * 0.36 - 4, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(0, 153, 153, 0.45)";
    ctx.beginPath(); ctx.arc(width * 0.5 + 8, height * 0.36 + 5, r * 0.94, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    drawHalftoneOverlay(ctx, width, height, "#009999", 18, 2.3, 0.14);
  } else if (renderMode === "cyberpunk_neon") {
    // Rain-slicked neon skyscraper skyline + glowing pink/cyan signs
    for (let i = 0; i < 15; i++) {
      const bw = width / 12;
      const bx = i * bw * 0.85 - 10;
      const bh = 95 + ((i * 73) % 210);
      ctx.fillStyle = "#090418";
      ctx.fillRect(bx, height * 0.78 - bh, bw * 0.78, bh + 40);
      ctx.strokeStyle = i % 2 === 0 ? "#22d3ee" : "#e879f9";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 6, height * 0.78 - bh + 12, bw * 0.52, 8);
    }
  } else if (renderMode === "vintage_film") {
    // Warm faded golden-hour sun halo & analog corner light leak
    const leak = ctx.createRadialGradient(width * 0.08, height * 0.2, 10, width * 0.1, height * 0.3, width * 0.55);
    leak.addColorStop(0, "rgba(251, 146, 60, 0.42)");
    leak.addColorStop(1, "rgba(251, 146, 60, 0)");
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, width, height);
  } else if (renderMode === "light_painting") {
    // Deep bioluminescent glowing spore aura waves
    for (let i = 0; i < 5; i++) {
      const rx = width * (0.15 + i * 0.18) + Math.sin(tNorm * 2.5 + i) * 30;
      const ry = height * (0.3 + (i % 2) * 0.2);
      const rg = ctx.createRadialGradient(rx, ry, 5, rx, ry, 180);
      rg.addColorStop(0, i % 2 === 0 ? "rgba(45,212,191,0.28)" : "rgba(192,132,252,0.25)");
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, width, height);
    }
  }

  ctx.restore();
}

/* =========================================================================
 *  2. EXTENDED FLOORS
 * ========================================================================= */

export function drawExtendedFloor(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  floorY: number;
  tNorm: number;
  renderMode: ExtendedStudioStyle;
}) {
  const { ctx, width, height, floorY, renderMode } = opts;
  const meta = getExtendedStyleMeta(renderMode)!;
  ctx.save();

  const g = ctx.createLinearGradient(0, floorY - 4, 0, height);
  g.addColorStop(0, meta.floorTop);
  g.addColorStop(1, meta.floorBottom);
  ctx.fillStyle = g;
  ctx.fillRect(-60, floorY - 4, width + 120, height - floorY + 60);

  if (renderMode === "voxel") {
    // Terraced Minecraft dirt/grass block pixels along floor lip
    const bx = Math.max(26, Math.round(width / 34));
    for (let x = -bx; x < width + bx; x += bx) {
      ctx.fillStyle = (Math.floor(x / bx) % 2 === 0) ? "#22c55e" : "#16a34a";
      ctx.fillRect(x, floorY - 4, bx - 1, 14);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(x, floorY + 10, bx - 1, 24);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(x + 4, floorY + 16, 6, 6);
    }
  } else if (renderMode === "cyberpunk_neon" || renderMode === "spiderverse") {
    // Glowing perspective neon floor grid
    ctx.strokeStyle = renderMode === "cyberpunk_neon" ? "rgba(34,211,238,0.45)" : "rgba(244,63,94,0.4)";
    ctx.lineWidth = 2;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + i * 50, floorY - 4);
      ctx.lineTo(width * 0.5 + i * 175, height + 20);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-40, floorY - 4); ctx.lineTo(width + 40, floorY - 4); ctx.stroke();
  } else if (renderMode === "quilting" || renderMode === "embroidery") {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(-40, floorY + 6); ctx.lineTo(width + 40, floorY + 6); ctx.stroke();
  } else if (renderMode === "porcelain") {
    ctx.strokeStyle = "rgba(29,78,216,0.3)";
    ctx.lineWidth = 2;
    for (let x = -40; x < width + 60; x += 68) {
      ctx.beginPath(); ctx.moveTo(x, floorY - 4); ctx.lineTo(x + 28, height); ctx.stroke();
    }
  } else if (renderMode === "crystal_glass") {
    const sheen = ctx.createLinearGradient(0, floorY - 4, width, floorY + 40);
    sheen.addColorStop(0, "rgba(103,232,249,0.35)");
    sheen.addColorStop(0.5, "rgba(192,132,252,0.35)");
    sheen.addColorStop(1, "rgba(253,164,175,0.35)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-40, floorY - 4, width + 80, 10);
  }

  ctx.restore();
}

/* =========================================================================
 *  3. EXTENDED FOREGROUND OVERLAYS
 * ========================================================================= */

export function drawExtendedForeground(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  renderMode: ExtendedStudioStyle;
}) {
  const { ctx, width, height, tNorm, renderMode } = opts;
  ctx.save();

  if (renderMode === "kyoto_animation") {
    for (let i = 0; i < 18; i++) {
      const px = (((i * 89 + tNorm * 130) % 100) / 100) * width;
      const py = (((i * 59 + Math.sin(tNorm * 4 + i) * 6) % 100) / 100) * height;
      ctx.save(); ctx.translate(px, py); ctx.rotate(tNorm * 3.5 + i);
      ctx.fillStyle = "rgba(254,205,211,0.78)";
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (renderMode === "retro_anime_90s") {
    // Classic subtle VHS scanlines
    ctx.fillStyle = "rgba(15, 23, 42, 0.09)";
    for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1.4);
  } else if (renderMode === "rubber_hose") {
    // Vintage 1930s film scratches & warm sepia vignette
    const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.25, width * 0.5, height * 0.5, width * 0.65);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(41,28,12,0.45)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,250,235,0.28)";
    ctx.lineWidth = 1.5;
    const sx = ((tNorm * 917) % 1) * width;
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, height); ctx.stroke();
  } else if (renderMode === "vintage_film") {
    // Classic Polaroid crisp border frame overlay + date stamp warmth
    ctx.strokeStyle = "rgba(255, 250, 240, 0.86)";
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, width - 22, height - 22);
    ctx.fillStyle = "rgba(251, 146, 60, 0.1)";
    ctx.fillRect(0, 0, width, height);
  } else if (renderMode === "cyberpunk_neon") {
    // Slanted glowing neon rain streaks
    ctx.strokeStyle = "rgba(103, 232, 249, 0.28)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 73 + tNorm * 140) % 100) / 100 * width;
      const ry = ((i * 53 + tNorm * 420) % 100) / 100 * height;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 26); ctx.stroke();
    }
  } else if (renderMode === "light_painting") {
    // Bioluminescent drifting glowing spores
    for (let i = 0; i < 18; i++) {
      const px = ((i * 97) % 100) / 100 * width + Math.sin(tNorm * 3 + i) * 20;
      const py = ((i * 61 + tNorm * 40) % 100) / 100 * height;
      ctx.fillStyle = i % 2 === 0 ? "rgba(45,212,191,0.75)" : "rgba(244,114,182,0.65)";
      ctx.beginPath(); ctx.arc(px, py, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
    }
  } else if (renderMode === "paper_cut_lightbox") {
    // Crisp dark shadow-box inner frame rim
    ctx.strokeStyle = "rgba(28, 10, 0, 0.72)";
    ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, width, height);
  } else if (renderMode === "spiderverse") {
    // Subtle corner comic halftone fade
    drawHalftoneOverlay(ctx, width, 90, "#22d3ee", 20, 2.8, 0.18);
  }

  ctx.restore();
}

/* =========================================================================
 *  4. EXTENDED CHARACTER RENDERER (Distinct Silhouettes, Material & Faces)
 * ========================================================================= */

export function drawExtendedCharacter(
  ctx: CanvasRenderingContext2D,
  renderMode: ExtendedStudioStyle,
  actor: Actor,
  pose: Pose,
  cx: number,
  groundY: number,
  alpha: number,
  unitScale: number,
  mouthOpen = 0
) {
  const meta = getExtendedStyleMeta(renderMode)!;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, groundY);
  const sc = actor.scale * unitScale;
  const front = Boolean(pose.faceCamera);
  ctx.scale(front ? sc : actor.facingRight ? sc : -sc, sc);
  if (pose.spinRad !== 0) {
    ctx.translate(pose.hip.x, pose.hip.y);
    ctx.rotate(pose.spinRad);
    ctx.translate(-pose.hip.x, -pose.hip.y);
  }

  const ink = meta.inkColor;
  const rawColor = (actor.color || "").toLowerCase();
  const bodyColor =
    !rawColor || rawColor === "#0f172a" || rawColor === "#090d16" || rawColor === "#1e293b"
      ? meta.actorPalette[0]
      : actor.color;
  const skin = meta.skinColor;
  const isNeon = renderMode === "cyberpunk_neon" || renderMode === "light_painting";
  const isGlass = renderMode === "crystal_glass";
  const isVoxel = renderMode === "voxel";
  const isChibi = renderMode === "chibi";
  const isFunko = renderMode === "funko_pop";
  const isBurton = renderMode === "tim_burton";
  const isRubber = renderMode === "rubber_hose";
  const isCrochet = renderMode === "crochet" || renderMode === "needle_felting";
  const isEmbroidery = renderMode === "embroidery" || renderMode === "quilting";
  const isPaper = renderMode === "papercraft" || renderMode === "collage";

  const limbW = isBurton ? 8 : isRubber ? 11 : isChibi || isFunko ? 12 : isVoxel ? 14 : 13;
  const ow = isPaper ? 2.2 : isNeon ? 2.6 : renderMode === "calarts" ? 3 : 2.3;
  const dash = isEmbroidery ? [5, 4] : undefined;

  if (isNeon) {
    ctx.shadowColor = renderMode === "light_painting" ? bodyColor : "#22d3ee";
    ctx.shadowBlur = 18;
  }

  // Spider-Verse chromatic cyan/magenta ghost offset behind character
  if (renderMode === "spiderverse") {
    ctx.save();
    ctx.translate(-4, -2);
    ctx.globalAlpha = alpha * 0.4;
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(pose.head.x, pose.head.y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.translate(8, 4);
    ctx.strokeStyle = "#f43f5e";
    ctx.beginPath(); ctx.arc(pose.head.x, pose.head.y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Needle felting / crochet soft fuzzy halo
  if (isCrochet) {
    ctx.save();
    ctx.strokeStyle = shade(bodyColor, 40, 0.35);
    ctx.lineWidth = 10;
    ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.arc(pose.head.x, pose.head.y, 28, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Back arm & leg
  const limbFill = isGlass ? shade(bodyColor, 30, 0.55) : isRubber ? "#1c1917" : shade(bodyColor, -20);
  drawLimb(ctx, pose.chest, pose.lElbow, limbW * 0.9, limbFill, ink, ow, dash);
  drawLimb(ctx, pose.lElbow, pose.lHand, limbW * 0.84, isRubber ? "#1c1917" : skin, ink, ow, dash);
  drawLimb(ctx, pose.hip, pose.lKnee, limbW, isRubber ? "#1c1917" : shade(ink, 25), ink, ow, dash);
  drawLimb(ctx, pose.lKnee, pose.lFoot, limbW * 0.94, isRubber ? "#1c1917" : shade(ink, 25), ink, ow, dash);

  // Shoes / feet
  ctx.fillStyle = isRubber ? "#f5ebd6" : isGlass ? "rgba(207,250,254,0.75)" : "#1e293b";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  rr(ctx, pose.lFoot.x - 8, pose.lFoot.y - 8, isRubber ? 26 : 21, isRubber ? 12 : 10, isVoxel ? 1 : 5);
  ctx.fill(); ctx.stroke();

  // Torso (shaped distinctly by style!)
  const ch = pose.chest;
  const hp = pose.hip;
  const outfit: OutfitStyle = actor.outfit ?? "none";
  const torsoColor =
    outfit === "gulf" ? "#f8fafc" :
    outfit === "chinese" ? "#dc2626" :
    outfit === "african" ? "#059669" :
    bodyColor;

  ctx.save();
  if (isGlass) ctx.fillStyle = shade(torsoColor, 40, 0.55);
  else if (renderMode === "porcelain") ctx.fillStyle = "#f8fafc";
  else if (renderMode === "paper_cut_lightbox") ctx.fillStyle = "#1c0a00";
  else ctx.fillStyle = torsoColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = ow + 0.5;
  if (dash) ctx.setLineDash(dash);

  if (isVoxel) {
    rr(ctx, ch.x - 20, ch.y - 6, 40, hp.y - ch.y + 14, 1);
    ctx.fill(); ctx.stroke();
  } else if (isPaper) {
    // Low-poly folded angular origami torso!
    ctx.beginPath();
    ctx.moveTo(ch.x - 20, ch.y - 4);
    ctx.lineTo(ch.x + 20, ch.y - 4);
    ctx.lineTo(hp.x + 24, hp.y + 10);
    ctx.lineTo(hp.x, hp.y + 16);
    ctx.lineTo(hp.x - 24, hp.y + 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.moveTo(ch.x - 20, ch.y - 4); ctx.lineTo(ch.x + 2, ch.y - 4); ctx.lineTo(hp.x, hp.y + 16); ctx.closePath(); ctx.fill();
  } else if (isChibi || isFunko) {
    rr(ctx, ch.x - 16, ch.y - 4, 32, Math.max(26, hp.y - ch.y + 10), 12);
    ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(ch.x - (isBurton ? 13 : 18), ch.y - 5);
    ctx.quadraticCurveTo(ch.x, ch.y - 12, ch.x + (isBurton ? 13 : 18), ch.y - 5);
    ctx.quadraticCurveTo(hp.x + 22, (ch.y + hp.y) * 0.55, hp.x + (outfit === "gulf" ? 22 : 18), hp.y + (outfit === "gulf" ? 40 : 8));
    ctx.lineTo(hp.x - (outfit === "gulf" ? 22 : 18), hp.y + (outfit === "gulf" ? 40 : 8));
    ctx.quadraticCurveTo(hp.x - 22, (ch.y + hp.y) * 0.55, ch.x - (isBurton ? 13 : 18), ch.y - 5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Signature torso material details
  if (renderMode === "tim_burton") {
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.4;
    [-8, -2, 4, 10].forEach((ox) => {
      ctx.beginPath(); ctx.moveTo(ch.x + ox, ch.y - 2); ctx.lineTo(hp.x + ox, hp.y + 6); ctx.stroke();
    });
  } else if (renderMode === "porcelain") {
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ch.x, (ch.y + hp.y) * 0.5, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillRect(ch.x - 13, ch.y - 2, 5, 22);
  } else if (renderMode === "crochet") {
    ctx.strokeStyle = shade(torsoColor, 55, 0.55);
    ctx.lineWidth = 1.6;
    for (let y = ch.y + 4; y < hp.y + 4; y += 8) {
      ctx.beginPath();
      ctx.moveTo(ch.x - 12, y); ctx.lineTo(ch.x - 4, y + 4); ctx.lineTo(ch.x + 4, y); ctx.lineTo(ch.x + 12, y + 4);
      ctx.stroke();
    }
  } else if (renderMode === "quilting") {
    ctx.fillStyle = "#fde047";
    ctx.fillRect(ch.x - 14, ch.y + 2, 14, 14);
    ctx.fillStyle = "#fb7185";
    ctx.fillRect(ch.x, ch.y + 16, 14, 14);
  } else if (renderMode === "vinyl_toy" || renderMode === "disney_3d") {
    ctx.fillStyle = "rgba(255,255,255,0.38)";
    rr(ctx, ch.x - 12, ch.y, 6, 22, 3);
    ctx.fill();
  } else if (renderMode === "claymation") {
    // Subtle thumbprint concentric arc on clay chest
    ctx.strokeStyle = shade(torsoColor, -35, 0.35);
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(ch.x, ch.y + 16, 6, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(ch.x, ch.y + 16, 10, 0.2, Math.PI - 0.2); ctx.stroke();
  } else if (renderMode === "wood_carving") {
    ctx.strokeStyle = "rgba(41,21,7,0.4)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ch.x - 6, ch.y); ctx.lineTo(hp.x - 4, hp.y + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ch.x + 5, ch.y); ctx.lineTo(hp.x + 7, hp.y + 6); ctx.stroke();
  } else if (renderMode === "arcane") {
    // Hard planar amber rim highlight
    ctx.fillStyle = "rgba(251,191,36,0.45)";
    ctx.beginPath();
    ctx.moveTo(ch.x + 6, ch.y - 5); ctx.lineTo(ch.x + 18, ch.y - 5); ctx.lineTo(hp.x + 18, hp.y + 6); ctx.lineTo(hp.x + 8, hp.y + 6);
    ctx.closePath(); ctx.fill();
  }

  // Front leg & arm
  drawLimb(ctx, pose.hip, pose.rKnee, limbW, isRubber ? "#1c1917" : isGlass ? shade(bodyColor, 40, 0.5) : shade(bodyColor, -15), ink, ow, dash);
  drawLimb(ctx, pose.rKnee, pose.rFoot, limbW * 0.94, isRubber ? "#1c1917" : isGlass ? shade(bodyColor, 40, 0.5) : shade(bodyColor, -15), ink, ow, dash);
  ctx.fillStyle = isRubber ? "#f5ebd6" : isGlass ? "rgba(207,250,254,0.75)" : "#334155";
  rr(ctx, pose.rFoot.x - 8, pose.rFoot.y - 8, isRubber ? 28 : 22, isRubber ? 13 : 11, isVoxel ? 1 : 5);
  ctx.fill(); ctx.stroke();

  drawLimb(ctx, pose.chest, pose.rElbow, limbW * 0.94, isRubber ? "#1c1917" : torsoColor, ink, ow, dash);
  drawLimb(ctx, pose.rElbow, pose.rHand, limbW * 0.86, isRubber ? "#1c1917" : skin, ink, ow, dash);
  // Hand (white cartoon glove for rubber hose!)
  ctx.fillStyle = isRubber ? "#ffffff" : skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(pose.rHand.x, pose.rHand.y, isRubber ? 9.5 : 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Head!
  const hr = isChibi ? 34 : isFunko ? 33 : isBurton ? 25 : 26;
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = ow + 0.6;
  if (dash) ctx.setLineDash(dash);

  if (isFunko || isVoxel) {
    const hw = isFunko ? 58 : 44;
    const hh = isFunko ? 48 : 44;
    ctx.fillStyle = isGlass ? "rgba(207,250,254,0.65)" : skin;
    rr(ctx, pose.head.x - hw * 0.5, pose.head.y - hh * 0.55, hw, hh, isVoxel ? 2 : 14);
    ctx.fill(); ctx.stroke();
  } else if (renderMode === "paper_cut_lightbox") {
    ctx.fillStyle = "#1c0a00";
    ctx.beginPath(); ctx.arc(pose.head.x, pose.head.y, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (isPaper) {
    // Low-poly octagonal origami head
    ctx.fillStyle = skin;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const px = pose.head.x + Math.cos(a) * hr;
      const py = pose.head.y + Math.sin(a) * hr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    const hg = ctx.createRadialGradient(pose.head.x - 8, pose.head.y - 10, 4, pose.head.x, pose.head.y, hr + 3);
    hg.addColorStop(0, isGlass ? "rgba(255,255,255,0.85)" : shade(skin, 28));
    hg.addColorStop(1, isGlass ? "rgba(103,232,249,0.5)" : shade(skin, -22));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(pose.head.x, pose.head.y, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Signature Vinyl / Glass Specular Gloss Pill on Head
  if (renderMode === "vinyl_toy" || renderMode === "disney_3d" || isGlass || renderMode === "porcelain") {
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.beginPath();
    ctx.ellipse(pose.head.x - hr * 0.42, pose.head.y - hr * 0.36, 7, 3.6, -0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes & Expressions
  if (alpha > 0.65) {
    const front = Boolean(pose.faceCamera);
    const gx = (pose.gazeX ?? 0) * 1.8;
    const gy = (pose.gazeY ?? 0) * 1.2;
    const blink = Math.max(0, Math.min(1, pose.blinkAmt ?? 0));
    const eyeScaleY = Math.max(0.14, 1 - blink * 0.88);
    const eyeY = pose.head.y - 2;
    const exp = actor.expression;

    if (actor.headStyle === "visor" || renderMode === "cyberpunk_neon") {
      ctx.fillStyle = renderMode === "cyberpunk_neon" ? "#e879f9" : "#22d3ee";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      rr(ctx, front ? pose.head.x - 13 : pose.head.x - 1, eyeY - 6, front ? 26 : 22, 10, 4);
      ctx.fill(); ctx.stroke();
    } else if (isFunko) {
      // Signature solid black button Funko eyes!
      ctx.fillStyle = "#09090b";
      (front ? [-11, 11] : [0, 18]).forEach((ox) => {
        ctx.beginPath(); ctx.ellipse(pose.head.x + ox, eyeY + 4, 7.2, 7.2 * eyeScaleY, 0, 0, Math.PI * 2); ctx.fill();
        if (blink < 0.7) {
          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.beginPath(); ctx.arc(pose.head.x + ox - 2.2 + (front ? gx * 0.4 : 0), eyeY + 1.8 + (front ? gy * 0.4 : 0), 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#09090b";
        }
      });
    } else if (isRubber) {
      // Classic 1930s pie-cut black cartoon eyes!
      (front ? [-8, 8] : [4, 15]).forEach((ox) => {
        ctx.fillStyle = "#14110f";
        ctx.beginPath();
        ctx.ellipse(pose.head.x + ox, eyeY - 1, 4.2, 8.2 * eyeScaleY, 0, 0.25 * Math.PI, 1.9 * Math.PI);
        ctx.lineTo(pose.head.x + ox, eyeY - 1);
        ctx.closePath();
        ctx.fill();
      });
    } else if (isBurton) {
      // Hollow ringed gothic eyes
      (front ? [-9, 9] : [4, 16]).forEach((ox) => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#020617";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(pose.head.x + ox, eyeY, 6.6, 6.6 * eyeScaleY, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (blink < 0.7) {
          ctx.fillStyle = "#020617";
          ctx.beginPath(); ctx.arc(pose.head.x + ox + (front ? gx : 1), eyeY + (front ? gy : 0), 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });
    } else if (isVoxel) {
      // Pixel square eyes
      (front ? [-11, 4] : [2, 13]).forEach((ox) => {
        ctx.fillStyle = "#ffffff"; ctx.fillRect(pose.head.x + ox, eyeY - 4, 7, 7 * eyeScaleY);
        if (blink < 0.7) {
          ctx.fillStyle = "#1d4ed8"; ctx.fillRect(pose.head.x + ox + (front ? 1.5 : 3), eyeY - 2, 4, 5 * eyeScaleY);
        }
      });
    } else if (renderMode === "calarts") {
      // Tiny charming Adventure Time dot eyes
      ctx.fillStyle = "#0f172a";
      (front ? [-8, 8] : [5, 16]).forEach((ox) => {
        ctx.beginPath(); ctx.ellipse(pose.head.x + ox + (front ? gx * 0.5 : 0), eyeY + (front ? gy * 0.5 : 0), 2.8, 2.8 * eyeScaleY, 0, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      // Expressive anime/storybook eyes scaled per style
      const isBigEye = isChibi || renderMode === "disney_3d" || renderMode === "kyoto_animation" || renderMode === "retro_anime_90s" || renderMode === "makoto_shinkai";
      const er = isBigEye ? 6.4 : 4.2;
      (front ? [-9, 9] : [4, 16]).forEach((ox) => {
        const ex = pose.head.x + ox;
        const eyH = (exp === "surprised" ? er * 1.25 : er) * eyeScaleY;
        ctx.fillStyle = renderMode === "paper_cut_lightbox" ? "#fef08a" : "#ffffff";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(ex, eyeY, er * 0.78, Math.max(0.8, eyH), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (blink < 0.7) {
          const ix = front ? ex + gx : ex + 1;
          const iy = front ? eyeY + gy : eyeY + 0.5;
          ctx.fillStyle = isGlass ? "#06b6d4" : renderMode === "makoto_shinkai" ? "#3b82f6" : renderMode === "kyoto_animation" ? "#f43f5e" : "#1e293b";
          ctx.beginPath(); ctx.arc(ix, iy, Math.min(er * 0.52, eyH * 0.75), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(ix - 0.8, iy - 1.4, er * 0.24, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    // Mouth / lip-sync (Funko omits mouth unless speaking)
    const mx = front ? pose.head.x : pose.head.x + 10;
    if (mouthOpen > 0.08) {
      ctx.fillStyle = renderMode === "paper_cut_lightbox" ? "#fef08a" : "#7f1d1d";
      ctx.beginPath();
      ctx.ellipse(mx, pose.head.y + 11, isFunko ? 4.5 : 5.8, Math.max(2, mouthOpen * 6.2), 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (!isFunko) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      if (exp === "sad" || exp === "scared" || exp === "angry") {
        ctx.arc(mx, pose.head.y + 16, 5.2, 1.15 * Math.PI, 1.85 * Math.PI);
      } else if (isBurton) {
        ctx.moveTo(mx - 8, pose.head.y + 11);
        ctx.lineTo(mx + 8, pose.head.y + 10);
      } else {
        ctx.arc(mx, pose.head.y + 7, 6.2, 0.12 * Math.PI, 0.88 * Math.PI);
      }
      ctx.stroke();
    }

    // Subtle rosy cheek blush for cute/storybook styles
    if (isChibi || renderMode === "disney_3d" || renderMode === "kyoto_animation" || renderMode === "crochet" || renderMode === "needle_felting") {
      ctx.fillStyle = "rgba(251, 113, 133, 0.38)";
      if (front) {
        ctx.beginPath();
        ctx.ellipse(pose.head.x - 15, pose.head.y + 6, 5.2, 3.0, 0, 0, Math.PI * 2);
        ctx.ellipse(pose.head.x + 15, pose.head.y + 6, 5.2, 3.0, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(pose.head.x + 18, pose.head.y + 6, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Subtle crown/cap/ninja accent if actor has headStyle
    if (actor.headStyle === "crown") {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pose.head.x - 16, pose.head.y - hr + 2);
      ctx.lineTo(pose.head.x - 14, pose.head.y - hr - 14);
      ctx.lineTo(pose.head.x, pose.head.y - hr - 6);
      ctx.lineTo(pose.head.x + 14, pose.head.y - hr - 14);
      ctx.lineTo(pose.head.x + 16, pose.head.y - hr + 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (actor.headStyle === "cap") {
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pose.head.x, pose.head.y - 6, hr + 1, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      rr(ctx, pose.head.x + 2, pose.head.y - 10, hr + 12, 6, 3); ctx.fill(); ctx.stroke();
    } else if (actor.headStyle === "ninja") {
      ctx.fillStyle = "#e11d48";
      rr(ctx, pose.head.x - hr - 1, pose.head.y - 12, hr * 2 + 2, 7, 3); ctx.fill();
    }
  }

  ctx.restore();
}
