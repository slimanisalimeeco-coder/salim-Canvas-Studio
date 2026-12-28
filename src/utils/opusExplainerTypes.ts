import type { MusicMood } from "./storyAudioEngine";
import type { StoryLanguage, WordTiming } from "./stickmanEngine";
import type { OpusIconKind } from "./opusExplainerIcons";

export type { OpusIconKind } from "./opusExplainerIcons";

export type OpusAspect = "16:9" | "9:16" | "1:1";

export type OpusThemeId =
  | "warm_alabaster"
  | "claude_obsidian"
  | "chatgpt_astra"
  | "gemini_carbon"
  | "editorial_sage"
  | "midnight_indigo"
  | "sandstone_editorial"
  | "botanical_slate";

export type OpusSceneLayout =
  | "concept_hero"
  | "step_flow"
  | "radial_hub"
  | "matrix_grid"
  | "quote_spotlight"
  | "comparison_chart"
  | "pros_cons_split"
  | "timeline"
  | "code_formula"
  | "summary_callout";

export type OpusBackdropStyle =
  | "dot_grid"
  | "editorial_lines"
  | "blueprint_mesh"
  | "contour_waves"
  | "topographic_rings";

export type OpusDepthLayer = "subtle" | "layered_cards" | "glass_depth";

export type OpusAccentShift = "primary" | "secondary" | "tertiary";

export interface OpusSceneVisualLayers {
  backdropStyle: OpusBackdropStyle;
  depthLayer: OpusDepthLayer;
  accentShift: OpusAccentShift;
}

export interface OpusIconShape {
  kind: "circle" | "rect" | "line" | "polygon" | "arc";
  strokeRole?: "primary" | "secondary" | "none";
  fillRole?: "soft" | "primary" | "secondary" | "none";
  dashed?: boolean;
  strokeWidthScale?: number; // 0.5..1.8
  // Circle / Arc
  cx?: number; // -0.9..0.9
  cy?: number; // -0.9..0.9
  r?: number; // 0.05..0.95
  startAngle?: number; // radians
  endAngle?: number; // radians
  // Rect
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rx?: number;
  // Line
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  // Polygon (flattened [x, y] pairs in -0.95..0.95)
  points?: Array<[number, number]>;
}

export interface OpusCustomIconSpec {
  id: string;
  nameAr: string;
  nameEn: string;
  concept: string;
  shapes: OpusIconShape[];
}

export type OpusEmotion =
  | "calm"
  | "curious"
  | "determined"
  | "excited"
  | "happy";

export interface OpusThemePalette {
  id: OpusThemeId;
  ar: string;
  en: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  ink: string;
  mutedInk: string;
  accent: string;
  accentSoft: string;
  secondaryAccent: string;
  tertiaryAccent: string;
  codeBg: string;
  codeInk: string;
  isDark: boolean;
}

export const OPUS_THEMES: Record<OpusThemeId, OpusThemePalette> = {
  warm_alabaster: {
    id: "warm_alabaster",
    ar: "ورق أوبوس الكريمي الكلاسيكي",
    en: "Opus Warm Alabaster",
    bg: "#FAF7F2",
    surface: "#F2ECE1",
    surfaceAlt: "#FFFFFF",
    border: "#DED5C5",
    ink: "#141413",
    mutedInk: "#5E5D59",
    accent: "#D97757",
    accentSoft: "rgba(217, 119, 87, 0.14)",
    secondaryAccent: "#2B5B84",
    tertiaryAccent: "#3A7D5B",
    codeBg: "#1A1918",
    codeInk: "#F4EFE6",
    isDark: false,
  },
  claude_obsidian: {
    id: "claude_obsidian",
    ar: "أوبوس الداكن (كينيوت ليلي)",
    en: "Opus Obsidian Keynote",
    bg: "#141413",
    surface: "#1F1E1C",
    surfaceAlt: "#282623",
    border: "#36332E",
    ink: "#F5F2EB",
    mutedInk: "#A8A298",
    accent: "#E08667",
    accentSoft: "rgba(224, 134, 103, 0.18)",
    secondaryAccent: "#6BA4D9",
    tertiaryAccent: "#62B58F",
    codeBg: "#0D0D0C",
    codeInk: "#F5F2EB",
    isDark: true,
  },
  chatgpt_astra: {
    id: "chatgpt_astra",
    ar: "شات جي بي تي 6.3 أسترا (لؤلؤي فضي + زمردي)",
    en: "ChatGPT 6.3 Astra (Pearl & Emerald)",
    bg: "#F5F8FC",
    surface: "#E9F0F7",
    surfaceAlt: "#FFFFFF",
    border: "#CCD8E5",
    ink: "#0B1220",
    mutedInk: "#52627A",
    accent: "#10A37F",
    accentSoft: "rgba(16, 163, 127, 0.14)",
    secondaryAccent: "#0EA5E9",
    tertiaryAccent: "#334155",
    codeBg: "#0B1220",
    codeInk: "#E6F4F1",
    isDark: false,
  },
  gemini_carbon: {
    id: "gemini_carbon",
    ar: "جيميناي كاربون (ألياف كربون + سافاير وبنفسجي)",
    en: "Gemini Carbon (Carbon Fiber & Prism)",
    bg: "#0D1017",
    surface: "#151A25",
    surfaceAlt: "#1D2434",
    border: "#2B3448",
    ink: "#F4F7FC",
    mutedInk: "#94A3B8",
    accent: "#60A5FA",
    accentSoft: "rgba(66, 133, 244, 0.18)",
    secondaryAccent: "#8B5CF6",
    tertiaryAccent: "#22D3EE",
    codeBg: "#07090E",
    codeInk: "#E2E8F0",
    isDark: true,
  },
  editorial_sage: {
    id: "editorial_sage",
    ar: "ورقي علمي (أخضر حكيم)",
    en: "Editorial Scientific Sage",
    bg: "#F6F7F4",
    surface: "#EAEFE8",
    surfaceAlt: "#FFFFFF",
    border: "#D2DBD0",
    ink: "#16201C",
    mutedInk: "#55645D",
    accent: "#2F6F5E",
    accentSoft: "rgba(47, 111, 94, 0.13)",
    secondaryAccent: "#C58B2A",
    tertiaryAccent: "#D97757",
    codeBg: "#16201C",
    codeInk: "#ECF2EE",
    isDark: false,
  },
  midnight_indigo: {
    id: "midnight_indigo",
    ar: "نيلي ليلي سينمائي",
    en: "Midnight Indigo Studio",
    bg: "#0F1422",
    surface: "#171F33",
    surfaceAlt: "#202A44",
    border: "#2E3B5C",
    ink: "#F1F5FB",
    mutedInk: "#9FB0CE",
    accent: "#F08C6C",
    accentSoft: "rgba(240, 140, 108, 0.18)",
    secondaryAccent: "#5CB8E4",
    tertiaryAccent: "#7BD3A8",
    codeBg: "#090D16",
    codeInk: "#E6EEF9",
    isDark: true,
  },
  sandstone_editorial: {
    id: "sandstone_editorial",
    ar: "صحيفة حجر رملي دافئة",
    en: "Sandstone Editorial",
    bg: "#F7F1E8",
    surface: "#EFE4D6",
    surfaceAlt: "#FCF9F4",
    border: "#D7C5AE",
    ink: "#221C16",
    mutedInk: "#6A5D50",
    accent: "#B85636",
    accentSoft: "rgba(184, 86, 54, 0.14)",
    secondaryAccent: "#2A6B78",
    tertiaryAccent: "#9C7526",
    codeBg: "#211B16",
    codeInk: "#F6EFE5",
    isDark: false,
  },
  botanical_slate: {
    id: "botanical_slate",
    ar: "أردواز علمي متوازن",
    en: "Botanical Slate Lab",
    bg: "#F3F5F7",
    surface: "#E5EAF0",
    surfaceAlt: "#FFFFFF",
    border: "#CBD4DF",
    ink: "#151D26",
    mutedInk: "#526273",
    accent: "#1F6F8B",
    accentSoft: "rgba(31, 111, 139, 0.14)",
    secondaryAccent: "#D97757",
    tertiaryAccent: "#2E8B6D",
    codeBg: "#111922",
    codeInk: "#EBF1F6",
    isDark: false,
  },
};

export const OPUS_SCENE_LAYOUTS: Array<{
  id: OpusSceneLayout;
  ar: string;
  en: string;
}> = [
  { id: "concept_hero", ar: "مفهوم رئيسي وأركان", en: "Concept Hero & Pillars" },
  { id: "step_flow", ar: "مخطط تدفق خطوات", en: "Step-by-Step Flow" },
  { id: "radial_hub", ar: "مخطط مركزي متشعب", en: "Radial Hub Constellation" },
  { id: "matrix_grid", ar: "مصفوفة أبعاد رباعية", en: "2×2 Architectural Matrix" },
  { id: "quote_spotlight", ar: "بصيرة واقتباس مضيء", en: "Editorial Insight Spotlight" },
  { id: "comparison_chart", ar: "رسم بياني للمقارنة", en: "Metric Comparison Chart" },
  { id: "pros_cons_split", ar: "مقارنة ثنائية (قبل / بعد)", en: "Side-by-Side Split" },
  { id: "timeline", ar: "خط زمني ومسار تطور", en: "Editorial Timeline" },
  { id: "code_formula", ar: "معادلة أو كود برمجي", en: "Formula / Code Spotlight" },
  { id: "summary_callout", ar: "خلاصة وأهم النقاط", en: "Key Takeaway Summary" },
];

export const OPUS_BACKDROP_STYLES: Array<{
  id: OpusBackdropStyle;
  ar: string;
  en: string;
}> = [
  { id: "dot_grid", ar: "شبكة نقطية تحريرية", en: "Editorial Dot Grid" },
  { id: "editorial_lines", ar: "خطوط دفتر معماري", en: "Ruled Editorial Lines" },
  { id: "blueprint_mesh", ar: "شبكة هندسية دقيقة", en: "Precision Blueprint Mesh" },
  { id: "contour_waves", ar: "موجات كنتورية هادئة", en: "Organic Contour Waves" },
  { id: "topographic_rings", ar: "حلقات مدارية متراكزة", en: "Concentric Orbit Rings" },
];

export const OPUS_DEPTH_LAYERS: Array<{
  id: OpusDepthLayer;
  ar: string;
  en: string;
}> = [
  { id: "subtle", ar: "مسطح كلاسيكي هادئ", en: "Subtle Flat Editorial" },
  { id: "layered_cards", ar: "طبقات بطاقات متراكبة", en: "Layered Offset Plates" },
  { id: "glass_depth", ar: "عمق ضوئي وطبقات زجاجية", en: "Atmospheric Glass Depth" },
];

export const OPUS_ACCENT_SHIFTS: Array<{
  id: OpusAccentShift;
  ar: string;
  en: string;
}> = [
  { id: "primary", ar: "أساسي دافئ", en: "Primary Warm" },
  { id: "secondary", ar: "ثانوي تحليلي", en: "Secondary Steel" },
  { id: "tertiary", ar: "ثالثي حيوي", en: "Tertiary Emerald" },
];

export interface OpusDiagramNode {
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: OpusIconKind;
  customIconSpec?: OpusCustomIconSpec;
  value?: number; // 0..100 for comparison bars or numeric displays
  unit?: string;
  highlight?: boolean;
}

export interface OpusStoryObject {
  id: string;
  label: string;
  subtitle?: string;
  icon: OpusIconKind;
  customIconSpec?: OpusCustomIconSpec;
  role: "focal" | "supporting" | "accent";
  appearAtNorm: number; // 0..1 normalized appearance time synced to story narration
  visualKind?: "icon" | "person" | "flag" | "domain_item" | "custom_icon";
  libraryCategory?: string;
  itemId?: string;
  portraitUrl?: string;
  flagCode?: string;
}

export interface OpusSplitColumn {
  heading: string;
  points: string[];
  tone?: "accent" | "neutral" | "secondary";
}

export interface OpusExplainerScene {
  id: string;
  sceneNumber: number;
  layout: OpusSceneLayout;
  visualLayers?: OpusSceneVisualLayers;
  kicker: string;
  headline: string;
  subheadline: string;
  narration: string;
  emotion: OpusEmotion;
  durationSec: number;
  audioDurationSec?: number;
  audioLeadInSec?: number;
  wordTimings?: WordTiming[];
  items: OpusDiagramNode[];
  storyObjects?: OpusStoryObject[];
  scriptDirective?: string;
  leftColumn?: OpusSplitColumn;
  rightColumn?: OpusSplitColumn;
  codeSnippet?: string[];
  formulaLine?: string;
  takeaway?: string;
}

export type OpusCompletionMode = "all" | "single";

export interface OpusExplainerScript {
  title: string;
  subtitle: string;
  sourceSummary?: string;
  outputLang: StoryLanguage;
  aspect: OpusAspect;
  theme: OpusThemeId;
  targetDurationSec: number;
  completionMode?: OpusCompletionMode;
  usedModel: string;
  scenes: OpusExplainerScene[];
}

export interface OpusExplainerPreset {
  id: string;
  ar: string;
  en: string;
  theme: OpusThemeId;
  musicMood: MusicMood;
  script: OpusExplainerScript;
}

export const OPUS_EXPLAINER_PRESETS: OpusExplainerPreset[] = [
  {
    id: "attention_explained",
    ar: "كيف تفكر نماذج الذكاء الاصطناعي؟",
    en: "How AI Reasoning & Context Work",
    theme: "warm_alabaster",
    musicMood: "calm",
    script: {
      title: "كيف تفهم النماذج السياق وتستنتج الإجابة؟",
      subtitle: "رحلة سريعة داخل معالجة السياق والاستدلال المنطقي",
      outputLang: "ar",
      aspect: "16:9",
      theme: "warm_alabaster",
      targetDurationSec: 26,
      usedModel: "opus-editorial-preset",
      scenes: [
        {
          id: "op-pre-1",
          sceneNumber: 1,
          layout: "concept_hero",
          kicker: "01 · الفكرة الجوهرية",
          headline: "من قراءة الكلمات إلى بناء الفهم العميق",
          subheadline: "الذكاء الاصطناعي الحديث لا يبحث عن كلمة فقط، بل يربط العلاقات والمعاني عبر السياق الكامل.",
          narration: "عندما تطرح سؤالاً معقداً، لا يبحث النموذج عن كلمات متشابهة فقط، بل يبني خريطة علاقات تربط كل فكرة بما قبلها.",
          emotion: "curious",
          durationSec: 6.5,
          items: [
            { title: "فهم السياق", subtitle: "تحليل الروابط الخفية", badge: "01", icon: "brain", highlight: true },
            { title: "التفكير المتدرج", subtitle: "تفكيك المسألة لخطوات", badge: "02", icon: "layers" },
            { title: "توليد منضبط", subtitle: "صياغة دقيقة ومباشرة", badge: "03", icon: "shield_check" },
          ],
          storyObjects: [
            { id: "st-1", label: "خريطة السياق العصبية", icon: "brain", role: "focal", appearAtNorm: 0.1 },
            { id: "st-2", label: "شعار كلود أوبوس", icon: "claude_spark", role: "supporting", appearAtNorm: 0.35 },
            { id: "st-3", label: "درع الدقة", icon: "shield_check", role: "accent", appearAtNorm: 0.62 },
          ],
          scriptDirective: "الأشياء المضافة للسيناريو: خريطة سياق عصبية + شعار كلود أوبوس + درع التحقق",
          takeaway: "الوضوح يبدأ من تنظيم السياق قبل كتابة الإجابة.",
        },
        {
          id: "op-pre-2",
          sceneNumber: 2,
          layout: "step_flow",
          kicker: "02 · آلية العمل",
          headline: "أربع مراحل لتحويل السؤال إلى حل متكامل",
          subheadline: "كل مرحلة تضيف طبقة من التحقق والترابط المنطقي.",
          narration: "يمر النص بأربع مراحل متسلسلة: تقسيم السؤال، ربط المعاني بالانتباه، التحقق المنطقي، ثم إخراج النتيجة النهائية.",
          emotion: "calm",
          durationSec: 6.5,
          items: [
            { title: "تقطيع المدخلات", subtitle: "تحويل النص إلى وحدات معنى", badge: "1", icon: "book" },
            { title: "شبكة الانتباه", subtitle: "قياس أهمية كل جزء", badge: "2", icon: "brain", highlight: true },
            { title: "التدقيق الداخلي", subtitle: "اختبار الاحتمالات والمنطق", badge: "3", icon: "search" },
            { title: "النتيجة المصقولة", subtitle: "إجابة واضحة ومنسقة", badge: "4", icon: "lightbulb" },
          ],
          storyObjects: [
            { id: "st-4", label: "وحدات النص", icon: "book", role: "supporting", appearAtNorm: 0.12 },
            { id: "st-5", label: "عدسة التدقيق", icon: "search", role: "accent", appearAtNorm: 0.48 },
          ],
          scriptDirective: "الأشياء المضافة للسيناريو: وحدات النص + شبكة الانتباه + عدسة التدقيق + مصباح الفكرة",
        },
        {
          id: "op-pre-3",
          sceneNumber: 3,
          layout: "comparison_chart",
          kicker: "03 · قياس الدقة",
          headline: "تأثير التفكير المنظّم على جودة الشرح",
          subheadline: "مقارنة بين الإجابة الفورية السريعة والتحليل المتدرج.",
          narration: "تشير الاختبارات إلى أن التفكير المتدرج يرفع دقة الاستنتاج المنطقي والتحليلي بنسبة واضحة مقارنة بالتخمين المباشر.",
          emotion: "determined",
          durationSec: 6.5,
          items: [
            { title: "التخمين المباشر", subtitle: "بدون تخطيط مسبق", value: 54, unit: "%", icon: "clock" },
            { title: "التحليل بالسياق", subtitle: "مع أمثلة منظمة", value: 78, unit: "%", icon: "layers" },
            { title: "التفكير المتدرج (Opus)", subtitle: "تفكيك وتحقق ذاتي", value: 94, unit: "%", icon: "claude_spark", highlight: true },
          ],
          storyObjects: [
            { id: "st-6", label: "مؤشر الدقة الصاعد", icon: "chart_up", role: "focal", appearAtNorm: 0.15 },
            { id: "st-7", label: "هدف الموثوقية", icon: "target", role: "accent", appearAtNorm: 0.55 },
          ],
          scriptDirective: "الأشياء المضافة للسيناريو: مؤشر الدقة الصاعد + شعار أوبوس + هدف الموثوقية",
          takeaway: "الجمع بين السياق العميق والتحليل المتدرج يضاعف موثوقية النتائج.",
        },
        {
          id: "op-pre-4",
          sceneNumber: 4,
          layout: "summary_callout",
          kicker: "04 · الخلاصة العملية",
          headline: "كيف تستفيد من هذا الأسلوب يومياً؟",
          subheadline: "ثلاث قواعد ذهبية للحصول على شرح ونتائج احترافية.",
          narration: "لتحصل على أفضل شرح: حدد السياق بوضوح، اطلب تفكيك الفكرة إلى أمثلة، واطلب ملخصاً عملياً في النهاية.",
          emotion: "happy",
          durationSec: 6.5,
          items: [
            { title: "قدّم سياقاً واضحاً", subtitle: "اذكر الهدف والجمهور المستهدف", badge: "01", icon: "compass", highlight: true },
            { title: "اطلب التدفق المنطقي", subtitle: "من الفكرة العامة إلى التفاصيل", badge: "02", icon: "layers" },
            { title: "اختم بخلاصة عملية", subtitle: "نقطة قرار واضحة وقابلة للتنفيذ", badge: "03", icon: "trophy" },
          ],
          storyObjects: [
            { id: "st-8", label: "بوصلة السياق", icon: "compass", role: "supporting", appearAtNorm: 0.15 },
            { id: "st-9", label: "وسام الإتقان", icon: "trophy", role: "accent", appearAtNorm: 0.52 },
          ],
          scriptDirective: "الأشياء المضافة للسيناريو: بوصلة السياق + طبقات المنطق + وسام الإتقان",
          takeaway: "الشرح العظيم يبسّط التعقيد دون أن يفقد العمق.",
        },
      ],
    },
  },
  {
    id: "quantum_computing_en",
    ar: "الحوسبة الكمومية ببساطة (إنجليزي)",
    en: "Quantum Bits Explained Visually",
    theme: "claude_obsidian",
    musicMood: "cinematic",
    script: {
      title: "Why Quantum Computers Think Differently",
      subtitle: "From binary switches to interference & probability amplitudes",
      outputLang: "en",
      aspect: "16:9",
      theme: "claude_obsidian",
      targetDurationSec: 26,
      usedModel: "opus-editorial-preset",
      scenes: [
        {
          id: "op-en-1",
          sceneNumber: 1,
          layout: "pros_cons_split",
          kicker: "01 · THE CORE SHIFT",
          headline: "Classical Bits vs. Quantum Qubits",
          subheadline: "A single coin on a table versus a spinning coin in mid-air.",
          narration: "A classical bit must settle on zero or one. A qubit holds a weighted blend of both states until it is measured.",
          emotion: "curious",
          durationSec: 6.5,
          items: [],
          leftColumn: {
            heading: "Classical Bit",
            tone: "neutral",
            points: [
              "Strictly 0 or 1 at any instant",
              "Evaluates paths one by one",
              "Predictable deterministic logic",
            ],
          },
          rightColumn: {
            heading: "Quantum Qubit",
            tone: "accent",
            points: [
              "Superposition of 0 and 1 amplitudes",
              "Interference cancels wrong answers",
              "Scales exponentially with entanglement",
            ],
          },
          storyObjects: [
            { id: "qe-1", label: "Scale Comparison", icon: "scale_balance", role: "focal", appearAtNorm: 0.14 },
            { id: "qe-2", label: "Quantum Atom", icon: "atom", role: "supporting", appearAtNorm: 0.45 },
          ],
          scriptDirective: "Required objects: Balance Scale + Quantum Atom",
        },
        {
          id: "op-en-2",
          sceneNumber: 2,
          layout: "code_formula",
          kicker: "02 · THE STATE VECTOR",
          headline: "Representing a Superposition State",
          subheadline: "Complex amplitudes determine measurement probability.",
          narration: "In quantum notation, a qubit state combines alpha zero and beta one, where squared magnitudes sum to one hundred percent.",
          emotion: "calm",
          durationSec: 6.5,
          items: [
            { title: "|α|² Probability of 0", subtitle: "Measured collapse weight", badge: "P(0)", icon: "atom", highlight: true },
            { title: "|β|² Probability of 1", subtitle: "Always |α|² + |β|² = 1", badge: "P(1)", icon: "code_brackets" },
          ],
          storyObjects: [
            { id: "qe-3", label: "Code Circuit", icon: "code_brackets", role: "focal", appearAtNorm: 0.18 },
            { id: "qe-4", label: "State Key", icon: "key", role: "accent", appearAtNorm: 0.56 },
          ],
          scriptDirective: "Required objects: Quantum Circuit Code + State Key",
          formulaLine: "|ψ⟩ = α|0⟩ + β|1⟩    where    |α|² + |β|² = 1",
          codeSnippet: [
            "from qiskit import QuantumCircuit",
            "qc = QuantumCircuit(2)",
            "qc.h(0)        # Put qubit 0 into superposition",
            "qc.cx(0, 1)    # Entangle qubit 0 & qubit 1",
            "qc.measure_all()",
          ],
        },
        {
          id: "op-en-3",
          sceneNumber: 3,
          layout: "timeline",
          kicker: "03 · HOW ALGORITHMS CONVERGE",
          headline: "Inside a Single Quantum Computation",
          subheadline: "Four disciplined steps from preparation to readout.",
          narration: "Every quantum algorithm initializes clean states, creates superposition, amplifies correct solutions through interference, and reads out the result.",
          emotion: "determined",
          durationSec: 6.5,
          items: [
            { title: "Initialize |0⟩", subtitle: "Reset register", badge: "T1", icon: "clock" },
            { title: "Hadamard Gate", subtitle: "Open possibilities", badge: "T2", icon: "claude_spark", highlight: true },
            { title: "Phase Oracle", subtitle: "Amplify target", badge: "T3", icon: "target", highlight: true },
            { title: "Measurement", subtitle: "Collapse to answer", badge: "T4", icon: "bolt" },
          ],
          storyObjects: [
            { id: "qe-5", label: "Wave Interference", icon: "atom", role: "supporting", appearAtNorm: 0.2 },
            { id: "qe-6", label: "Readout Bolt", icon: "bolt", role: "accent", appearAtNorm: 0.6 },
          ],
          scriptDirective: "Required objects: Clock Register + Spark Gate + Precision Target",
        },
        {
          id: "op-en-4",
          sceneNumber: 4,
          layout: "summary_callout",
          kicker: "04 · KEY INSIGHT",
          headline: "It Is Interference, Not Brute Force",
          subheadline: "Quantum speedup comes from choreographing waves of probability.",
          narration: "Quantum computers do not try every answer at once; instead, they sculpt probability waves so wrong answers cancel out.",
          emotion: "happy",
          durationSec: 6.5,
          items: [
            { title: "Chemistry & Materials", subtitle: "Simulate molecular bonds natively", badge: "01", icon: "atom", highlight: true },
            { title: "Optimization", subtitle: "Routing and supply chains", badge: "02", icon: "compass" },
            { title: "Cryptography", subtitle: "Post-quantum security standards", badge: "03", icon: "shield_check" },
          ],
          storyObjects: [
            { id: "qe-7", label: "Molecular Atom", icon: "atom", role: "focal", appearAtNorm: 0.14 },
            { id: "qe-8", label: "Security Shield", icon: "shield_check", role: "accent", appearAtNorm: 0.55 },
          ],
          scriptDirective: "Required objects: Molecular Atom + Compass + Security Shield",
          takeaway: "Nature computes in amplitudes—quantum hardware finally speaks its language.",
        },
      ],
    },
  },
];
