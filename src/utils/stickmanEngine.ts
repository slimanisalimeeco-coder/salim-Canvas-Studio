import {
  drawArtisticFxBack,
  drawArtisticFxFront,
  drawAtmosphere,
  drawSceneSetting,
  drawStoryProp,
  ATMOSPHERE_OPTIONS,
  OUTFIT_STYLES,
  PROP_CATALOG,
  SCENE_SETTINGS,
  type AtmosphereKind,
  type OutfitStyle,
  type SceneSetting,
  type StoryPropItem,
  type StoryPropKind,
} from "./stickmanArt";
import { computeLipSyncAndWordIndex } from "./subtitleSync";
import { OPUS_THEMES, type OpusStoryObject, type OpusThemePalette } from "./opusExplainerTypes";
import { drawStoryObjectVisual } from "./opusSpecialDrawers";
import {
  drawJournalistBackdropAndSet,
  drawJournalistForegroundAndBroadcastHud,
  type JournalistOverlayConfig,
} from "./journalistStudioTypes";
import type {
  PixarCustom3DObject,
  PixarEnvironmentDesign,
} from "./pixar3DTypes";
import {
  CORE_STUDIO_LIST,
  drawExtendedCharacter,
  drawGhibliCharacter,
  drawLegoCharacter,
  drawPixar2DCharacter,
  drawStylizedBackdrop,
  drawStylizedFloor,
  drawStylizedForeground,
  EXTENDED_STUDIO_LIST,
  getStylizedStudioMeta,
  isExtendedStyle,
  STYLIZED_CATEGORIES,
  STYLIZED_STUDIO_LIST,
  type ExtendedStudioStyle,
  type StyleCategoryId,
  type StyleCategoryMeta,
  type StylizedRenderMode,
  type StylizedStudioMeta,
  type StylizedStudioStyle,
} from "./stickmanStylizedRenderers";

export {
  CORE_STUDIO_LIST,
  EXTENDED_STUDIO_LIST,
  STYLIZED_CATEGORIES,
  STYLIZED_STUDIO_LIST,
  getStylizedStudioMeta,
  isExtendedStyle,
  type ExtendedStudioStyle,
  type StyleCategoryId,
  type StyleCategoryMeta,
  type StylizedRenderMode,
  type StylizedStudioMeta,
  type StylizedStudioStyle,
};

export {
  ATMOSPHERE_OPTIONS,
  OUTFIT_STYLES,
  PROP_CATALOG,
  SCENE_SETTINGS,
  type AtmosphereKind,
  type OutfitStyle,
  type SceneSetting,
  type StoryPropItem,
  type StoryPropKind,
};

export type StickmanAction =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "wave"
  | "kick"
  | "hero_landing"
  | "dance"
  | "talk"
  | "look_around"
  | "point"
  | "think"
  | "sad_slump"
  | "scared_recoil"
  | "celebrate"
  | "present"
  | "read_study"
  | "type_work"
  | "examine"
  | "interview"
  | "pray_reflect"
  | "climb_reach"
  | "shield_guard"
  | "sit_converse"
  | "bow_greet"
  | "drive_steer";

export type CharacterArchetype =
  | "standard"
  | "scientist"
  | "doctor"
  | "scholar"
  | "engineer"
  | "teacher"
  | "journalist"
  | "explorer"
  | "athlete"
  | "royal"
  | "elder"
  | "child"
  | "robot_unit"
  | "chef"
  | "farmer";

export const STICKMAN_ARCHETYPES: Array<{ id: CharacterArchetype; ar: string; en: string }> = [
  { id: "standard", ar: "قياسي", en: "Standard" },
  { id: "scientist", ar: "عالم وباحث", en: "Scientist" },
  { id: "doctor", ar: "طبيب", en: "Doctor" },
  { id: "scholar", ar: "مفكر / عالم تاريخي", en: "Scholar" },
  { id: "engineer", ar: "مهندس", en: "Engineer" },
  { id: "teacher", ar: "معلم / أستاذ", en: "Teacher" },
  { id: "journalist", ar: "صحفي / مراسل", en: "Journalist" },
  { id: "explorer", ar: "مستكشف / رحالة", en: "Explorer" },
  { id: "athlete", ar: "رياضي", en: "Athlete" },
  { id: "royal", ar: "قائد / ملك", en: "Leader / Royal" },
  { id: "elder", ar: "حكيم / كبير السن", en: "Elder / Mentor" },
  { id: "child", ar: "طفل / شاب صغير", en: "Child / Youth" },
  { id: "robot_unit", ar: "روبوت ذكي", en: "Smart Robot" },
  { id: "chef", ar: "طاهٍ", en: "Chef" },
  { id: "farmer", ar: "مزارع", en: "Farmer" },
];

export type HeadStyle = "classic" | "visor" | "ninja" | "cap" | "crown";
export type ExpressionStyle =
  | "happy"
  | "excited"
  | "sad"
  | "scared"
  | "angry"
  | "surprised"
  | "determined"
  | "curious"
  | "calm";

export const EXPRESSION_STYLES: Array<{ id: ExpressionStyle; ar: string; en: string }> = [
  { id: "happy", ar: "سعيد ومبتسم", en: "Happy" },
  { id: "excited", ar: "متحمس ومنبهر", en: "Excited" },
  { id: "curious", ar: "فضولي ومتسائل", en: "Curious" },
  { id: "determined", ar: "عازم وشجاع", en: "Determined" },
  { id: "surprised", ar: "متفاجئ ومندهش", en: "Surprised" },
  { id: "sad", ar: "حزين ومتأثر", en: "Sad" },
  { id: "scared", ar: "خائف ومتوتر", en: "Scared" },
  { id: "angry", ar: "غاضب ومستاء", en: "Angry" },
  { id: "calm", ar: "هادئ ومطمئن", en: "Calm" },
];

export type TitleAnimStyle = "slide_up" | "pop_bounce" | "typewriter" | "neon_glitch";
export type BackgroundTheme =
  | "dark_neon"
  | "whiteboard"
  | "chalkboard"
  | "sunset"
  | "cyber_grid"
  | "storybook_sky"
  | "green_screen";
export type CameraMoveKind =
  | "static"
  | "zoom_in"
  | "dolly_out"
  | "pan_lr"
  | "drift_up"
  | "orbit_sway"
  | "whip_pan"
  | "dramatic_tilt"
  | "shake"
  | "follow";
export type AspectOption = "16:9" | "9:16" | "1:1";
export type VideoStyleId =
  | "cinematic_neon"
  | "cyber_action"
  | "whiteboard_edu"
  | "chalkboard_class"
  | "sunset_cinema"
  | "kids_playful"
  | "pixar_3d"
  | "pixar_2d"
  | "ghibli"
  | "lego"
  | ExtendedStudioStyle;

export type PixarLightingMood =
  | "golden_toybox"
  | "inside_pastel"
  | "coco_fiesta"
  | "up_sky"
  | "soul_jazz";

export const PIXAR_LIGHTING_MOODS: Array<{
  id: PixarLightingMood;
  ar: string;
  en: string;
  swatch: string;
  keyColor: string;
  rimColor: string;
  skyTop: string;
  skyBottom: string;
  accentColor: string;
}> = [
  {
    id: "golden_toybox",
    ar: "دفء بيكسار الذهبي (Toybox)",
    en: "Golden Toybox Warmth",
    swatch: "#f59e0b",
    keyColor: "rgba(254, 240, 138, 0.34)",
    rimColor: "rgba(56, 189, 248, 0.28)",
    skyTop: "#1e3a5f",
    skyBottom: "#f59e0b",
    accentColor: "#fbbf24",
  },
  {
    id: "up_sky",
    ar: "سماء المغامرات المشرقة (Up Sky)",
    en: "Up Sunlit Sky",
    swatch: "#38bdf8",
    keyColor: "rgba(255, 247, 200, 0.36)",
    rimColor: "rgba(125, 211, 252, 0.32)",
    skyTop: "#0284c7",
    skyBottom: "#bae6fd",
    accentColor: "#38bdf8",
  },
  {
    id: "inside_pastel",
    ar: "أستوديو باستيل ناعم (Inside Out)",
    en: "Pastel Dream Studio",
    swatch: "#c084fc",
    keyColor: "rgba(244, 114, 182, 0.26)",
    rimColor: "rgba(167, 139, 250, 0.34)",
    skyTop: "#3b0764",
    skyBottom: "#7e22ce",
    accentColor: "#e879f9",
  },
  {
    id: "coco_fiesta",
    ar: "فوانيس دافئة وساحرة (Fiesta Glow)",
    en: "Fiesta Lantern Glow",
    swatch: "#fb7185",
    keyColor: "rgba(251, 146, 60, 0.34)",
    rimColor: "rgba(129, 140, 248, 0.28)",
    skyTop: "#1e1b4b",
    skyBottom: "#9d174d",
    accentColor: "#fb923c",
  },
  {
    id: "soul_jazz",
    ar: "إضاءة سينمائية زرقاء وذهبية (Soul)",
    en: "Soul Blue-Gold Cinema",
    swatch: "#22d3ee",
    keyColor: "rgba(56, 189, 248, 0.3)",
    rimColor: "rgba(250, 204, 21, 0.32)",
    skyTop: "#090d16",
    skyBottom: "#1e293b",
    accentColor: "#22d3ee",
  },
];

export interface WordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

export interface CharacterBibleEntry {
  id: string;
  name: string;
  role: "hero" | "companion" | "rival" | "mentor" | "npc";
  archetype?: CharacterArchetype;
  color: string;
  headStyle: HeadStyle;
  outfit?: OutfitStyle;
  strokeWidth: number;
  scale: number;
  glow: boolean;
  defaultExpression: ExpressionStyle;
}

export interface StickmanActor {
  id: string;
  characterId?: string;
  name: string;
  archetype?: CharacterArchetype;
  color: string;
  strokeWidth: number;
  scale: number;
  /** Normalized stage coordinates: x in [0..1], y = ground ratio [0..1] */
  startX: number;
  endX: number;
  groundY: number;
  facingRight: boolean;
  /** When true, character squares up and looks directly into the camera lens to address viewers. */
  faceCamera?: boolean;
  action: StickmanAction;
  headStyle: HeadStyle;
  outfit?: OutfitStyle;
  expression: ExpressionStyle;
  glow: boolean;
}

export interface MotionTextLayer {
  enabled: boolean;
  headline: string;
  subtitle: string;
  position: "top" | "center" | "bottom";
  accentColor: string;
  animation: TitleAnimStyle;
}

export interface MotionFxFlags {
  speedLines: boolean;
  shockwave: boolean;
  slashArc: boolean;
  particles: boolean;
  platforms: boolean;
  onionSkin: boolean;
  godRays?: boolean;
  bokeh?: boolean;
  energyAura?: boolean;
  lensFlare?: boolean;
  vignette?: boolean;
  cinematicBars?: boolean;
}

export interface StickmanScenePreset {
  id: string;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  aspect: AspectOption;
  durationSec: number;
  background: BackgroundTheme;
  setting?: SceneSetting;
  atmosphere?: AtmosphereKind;
  props?: StoryPropItem[];
  cameraMove: CameraMoveKind;
  fx: MotionFxFlags;
  text: MotionTextLayer;
  actors: StickmanActor[];
}

export type StorySourceType = "topic" | "youtube" | "file_url" | "pdf" | "paste";
export type StoryTone = "cinematic" | "educational" | "comedy" | "dramatic" | "kids";
export type ScriptType =
  | "faithful_facts"
  | "press_report"
  | "news_bulletin"
  | "news_article"
  | "scientific_article"
  | "documentary"
  | "educational_explainer"
  | "summary"
  | "story"
  | "drama"
  | "comedy"
  | "kids_story"
  | "adult_story"
  | "coded_allegory"
  | "political_story"
  | "novel";

export const SCRIPT_TYPES: Array<{
  id: ScriptType;
  ar: string;
  en: string;
  hintAr: string;
  hintEn: string;
}> = [
  {
    id: "faithful_facts",
    ar: "نقل الحقائق كما هي (تعديل خفيف)",
    en: "Faithful Facts (Light Edit)",
    hintAr: "ينقل المعلومات والوقائع كما هي من المصدر مع تحسين بسيط للصياغة الصوتية دون تأليف.",
    hintEn: "Keeps source facts, names, dates, and numbers as-is with light narration polishing.",
  },
  {
    id: "press_report",
    ar: "تقرير صحفي",
    en: "Press Report",
    hintAr: "تقرير ميداني استقصائي متوازن يعرض الخبر، خلفياته، الأطراف المعنية، وتداعياته الميدانية.",
    hintEn: "Balanced field press report covering facts, background, stakeholders, and real impact.",
  },
  {
    id: "news_bulletin",
    ar: "نشرة أخبار",
    en: "News Bulletin",
    hintAr: "صياغة مذيع نشرة إخبارية مباشرة: افتتاحية عاجلة، عناوين، مستجدات، وردود فعل وختام.",
    hintEn: "Broadcast anchor news bulletin with breaking lead, updates, reactions, and sign-off.",
  },
  {
    id: "news_article",
    ar: "مقال صحفي",
    en: "News Article",
    hintAr: "هرم مقلوب صحفي يبدأ بالخلاصة الأهم (من/ماذا/متى/أين) ثم التفاصيل والتحليل المتوازن.",
    hintEn: "Inverted-pyramid news article with sharp lead, context, and balanced perspectives.",
  },
  {
    id: "scientific_article",
    ar: "مقال علمي",
    en: "Scientific Article",
    hintAr: "أسلوب علمي رصين: فرضية وسؤال بحثي، آلية العمل، أدلة وملاحظات، وتطبيقات ونتائج.",
    hintEn: "Rigorous scientific script covering hypothesis, mechanism, evidence, and applications.",
  },
  {
    id: "documentary",
    ar: "وثائقي",
    en: "Documentary",
    hintAr: "أسلوب وثائقي سينمائي موضوعي يعرض الجذور، التسلسل الزمني، الأسباب، والأثر التاريخي.",
    hintEn: "Authoritative documentary narration grounded in origins, chronology, and evidence.",
  },
  {
    id: "educational_explainer",
    ar: "شرح تعليمي مبسّط",
    en: "Educational Explainer",
    hintAr: "يشرح الفكرة خطوة بخطوة بلغة سلسة وأمثلة واضحة مع تصحيح المفاهيم الشائعة.",
    hintEn: "Step-by-step accessible explanation with concrete examples and a clear recap.",
  },
  {
    id: "summary",
    ar: "تلخيص مركّز",
    en: "Summary",
    hintAr: "تلخيص تنفيذي مركّز يستخلص أهم النقاط والحقائق والنتائج بإيجاز شديد.",
    hintEn: "Concise executive summary distilling core facts and key takeaways.",
  },
  {
    id: "story",
    ar: "قصة سردية",
    en: "Story",
    hintAr: "بناء قصصي متكامل حول الموضوع ببداية مشوّقة وتصاعد وذروة ونهاية مقنعة.",
    hintEn: "Engaging narrative arc built around your topic with hook, turn, climax, and ending.",
  },
  {
    id: "drama",
    ar: "قصة درامية",
    en: "Dramatic Story",
    hintAr: "سيناريو درامي مؤثّر يركز على الصراع الإنساني والقرارات الصعبة ونقاط التحول.",
    hintEn: "Emotionally charged drama focused on human stakes, tension, and turning points.",
  },
  {
    id: "comedy",
    ar: "قصة فكاهية وساخرة",
    en: "Comedy / Satire",
    hintAr: "سيناريو طريف وخفيف الظل يوظف المفارقات الذكية والسخرية الهادفة حول الموضوع.",
    hintEn: "Witty lighthearted script using clever irony, playful timing, and humor.",
  },
  {
    id: "kids_story",
    ar: "قصة للأطفال",
    en: "Kids Story",
    hintAr: "حكاية دافئة ومبسطة بلغة محببة ومشوقة ورسالة تربوية لطيفة تناسب الصغار.",
    hintEn: "Warm, imaginative, easy-to-follow tale with curiosity, teamwork, and a gentle lesson.",
  },
  {
    id: "adult_story",
    ar: "قصة للكبار (ناضجة)",
    en: "Adult / Mature Story",
    hintAr: "سرد ناضج وعميق بطرح واقعي، تعقيد نفسي، وأسئلة أخلاقية وفكرية للكبار.",
    hintEn: "Thought-provoking mature storytelling with psychological nuance and realistic themes.",
  },
  {
    id: "coded_allegory",
    ar: "حكاية مشفّرة ورمزية",
    en: "Coded / Allegorical Tale",
    hintAr: "قصة رمزية مشفّرة توصل الفكرة عبر الاستعارات والإسقاطات والإشارات الخفية الذكية.",
    hintEn: "Layered symbolic allegory using metaphors, riddles, and veiled meaning.",
  },
  {
    id: "political_story",
    ar: "تحليل / قصة سياسية",
    en: "Political Analysis / Story",
    hintAr: "طرح سياسي واستراتيجي يتناول موازين القوى، المصالح، الكواليس، والتحالفات والسيناريوهات.",
    hintEn: "Strategic political script unpacking interests, power balances, and behind-the-scenes moves.",
  },
  {
    id: "novel",
    ar: "رواية أدبية",
    en: "Novel",
    hintAr: "سرد روائي أدبي عميق يركّز على الوصف والمشاعر وتطوّر الشخصيات والأجواء.",
    hintEn: "Literary novelistic pacing with evocative atmosphere and deep character nuance.",
  },
];

export type StoryLanguage = "ar" | "en" | "fr" | "es" | "tr" | "de";

export interface StoryScene {
  id: string;
  sceneNumber: number;
  headline: string;
  narration: string;
  durationSec: number;
  audioDurationSec?: number;
  audioLeadInSec?: number;
  audioTailSec?: number;
  emotion?: ExpressionStyle;
  wordTimings?: WordTiming[];
  background: BackgroundTheme;
  setting?: SceneSetting;
  atmosphere?: AtmosphereKind;
  props?: StoryPropItem[];
  cameraMove: CameraMoveKind;
  accentColor: string;
  textAnimation: TitleAnimStyle;
  textPosition: "top" | "center" | "bottom";
  fx: MotionFxFlags;
  actors: StickmanActor[];
  storyObjects?: OpusStoryObject[];
  renderMode?: StylizedRenderMode;
  pixarMood?: PixarLightingMood;
  environmentDesign?: PixarEnvironmentDesign;
  custom3DObjects?: PixarCustom3DObject[];
}

export interface GeneratedStoryScript {
  storyTitle: string;
  summary: string;
  sourceSummary: string;
  aspect: AspectOption;
  outputLang?: StoryLanguage;
  scriptType?: ScriptType;
  targetDurationSec?: number;
  videoStyle?: VideoStyleId;
  renderMode?: StylizedRenderMode;
  pixarMood?: PixarLightingMood;
  styleLocked?: boolean;
  threeJsSmartEnabled?: boolean;
  voiceId?: string;
  characterBible?: CharacterBibleEntry[];
  scenes: StoryScene[];
  usedModel?: string;
}

export interface VideoStylePreset {
  id: VideoStyleId;
  ar: string;
  en: string;
  swatch: string;
  background: BackgroundTheme;
  accentColor: string;
  textAnimation: TitleAnimStyle;
  textPosition: "top" | "center" | "bottom";
  actorGlow: boolean;
  actorPalette: string[];
  allowParticles: boolean;
  allowSpeedLines: boolean;
}

export const VIDEO_STYLE_PRESETS: VideoStylePreset[] = [
  {
    id: "cinematic_neon",
    ar: "سينمائي نيون داكن",
    en: "Cinematic Neon",
    swatch: "#0f172a",
    background: "dark_neon",
    accentColor: "#22d3ee",
    textAnimation: "slide_up",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#22d3ee", "#f59e0b", "#fb7185", "#a3e635"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  {
    id: "cyber_action",
    ar: "أكشن سايبرنيتك",
    en: "Cyber Action",
    swatch: "#2e1065",
    background: "cyber_grid",
    accentColor: "#e879f9",
    textAnimation: "neon_glitch",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#38bdf8", "#e879f9", "#facc15", "#4ade80"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  {
    id: "whiteboard_edu",
    ar: "سبورة بيضاء تعليمية",
    en: "Whiteboard Explainer",
    swatch: "#f8fafc",
    background: "whiteboard",
    accentColor: "#0284c7",
    textAnimation: "typewriter",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#0f172a", "#0284c7", "#ea580c", "#16a34a"],
    allowParticles: false,
    allowSpeedLines: false,
  },
  {
    id: "chalkboard_class",
    ar: "سبورة طباشير كلاسيكية",
    en: "Chalkboard Class",
    swatch: "#17332b",
    background: "chalkboard",
    accentColor: "#fde047",
    textAnimation: "typewriter",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#f8fafc", "#fde047", "#67e8f9", "#fda4af"],
    allowParticles: false,
    allowSpeedLines: false,
  },
  {
    id: "sunset_cinema",
    ar: "غروب دافئ سينمائي",
    en: "Sunset Drama",
    swatch: "#db2777",
    background: "sunset",
    accentColor: "#fef08a",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#0f172a", "#fef08a", "#38bdf8", "#fda4af"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  {
    id: "kids_playful",
    ar: "قصص أطفال مبهجة",
    en: "Kids Storybook",
    swatch: "#38bdf8",
    background: "storybook_sky",
    accentColor: "#f59e0b",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#0f172a", "#ef4444", "#0284c7", "#16a34a"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  {
    id: "pixar_3d",
    ar: "ستايل بيكسار 3D سينمائي",
    en: "Pixar 3D Cinema",
    swatch: "#fbbf24",
    background: "sunset",
    accentColor: "#fbbf24",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: true,
    actorPalette: ["#38bdf8", "#fb7185", "#fbbf24", "#4ade80"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  {
    id: "pixar_2d",
    ar: "ستايل بيكسار 2D دافئ",
    en: "Pixar 2D Warm",
    swatch: "#fb923c",
    background: "storybook_sky",
    accentColor: "#fb923c",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#0ea5e9", "#fb7185", "#f59e0b", "#10b981"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  {
    id: "ghibli",
    ar: "ستايل جيبلي ألوان مائية",
    en: "Studio Ghibli",
    swatch: "#10b981",
    background: "storybook_sky",
    accentColor: "#fde68a",
    textAnimation: "slide_up",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#2f7d64", "#c85a3b", "#3c6e91", "#9b6b43"],
    allowParticles: true,
    allowSpeedLines: false,
  },
  {
    id: "lego",
    ar: "ستايل ليغو مكعبات",
    en: "LEGO Brick",
    swatch: "#facc15",
    background: "storybook_sky",
    accentColor: "#facc15",
    textAnimation: "pop_bounce",
    textPosition: "top",
    actorGlow: false,
    actorPalette: ["#ef4444", "#2563eb", "#16a34a", "#f97316"],
    allowParticles: true,
    allowSpeedLines: true,
  },
  ...EXTENDED_STUDIO_LIST.map((ext) => ({
    id: ext.id,
    ar: `ستايل ${ext.ar}`,
    en: ext.en,
    swatch: ext.swatch,
    background: ext.background,
    accentColor: ext.accentHex,
    textAnimation: ext.textAnimation,
    textPosition: "top" as const,
    actorGlow: ext.actorGlow,
    actorPalette: ext.actorPalette,
    allowParticles: ext.allowParticles,
    allowSpeedLines: ext.allowSpeedLines,
  })),
];

export function applyStyleAndCastToScenes(
  scenes: StoryScene[],
  styleId: VideoStyleId,
  characterBible?: CharacterBibleEntry[]
): StoryScene[] {
  const preset = VIDEO_STYLE_PRESETS.find((p) => p.id === styleId) ?? VIDEO_STYLE_PRESETS[0];
  const bibleById = new Map<string, CharacterBibleEntry>();
  const bibleByName = new Map<string, CharacterBibleEntry>();
  (characterBible ?? []).forEach((c) => {
    bibleById.set(c.id, c);
    bibleByName.set(c.name.trim().toLowerCase(), c);
  });

  return scenes.map((sc) => {
    const nextActors = sc.actors.map((a, idx) => {
      const matched =
        (a.characterId ? bibleById.get(a.characterId) : undefined) ??
        bibleByName.get(a.name.trim().toLowerCase()) ??
        (characterBible?.[idx] ?? undefined);
      if (!matched) {
        return {
          ...a,
          glow: preset.actorGlow,
        };
      }
      // On light backgrounds, avoid invisible pure-white actors
      let safeColor = matched.color;
      if (
        (preset.background === "whiteboard" || preset.background === "storybook_sky") &&
        (safeColor.toLowerCase() === "#ffffff" || safeColor.toLowerCase() === "#f8fafc")
      ) {
        safeColor = preset.actorPalette[idx % preset.actorPalette.length];
      }
      return {
        ...a,
        characterId: matched.id,
        name: matched.name,
        archetype: matched.archetype ?? a.archetype ?? "standard",
        color: safeColor,
        headStyle: matched.headStyle,
        outfit: matched.outfit ?? a.outfit ?? "none",
        strokeWidth: matched.strokeWidth,
        scale: matched.scale,
        glow: preset.actorGlow ? matched.glow : false,
      };
    });

    return {
      ...sc,
      background: preset.background,
      accentColor: preset.accentColor,
      textAnimation: preset.textAnimation,
      textPosition: preset.textPosition,
      renderMode:
        styleId === "pixar_3d"
          ? "pixar"
          : styleId === "pixar_2d"
          ? "pixar_2d"
          : styleId === "ghibli"
          ? "ghibli"
          : styleId === "lego"
          ? "lego"
          : isExtendedStyle(styleId)
          ? styleId
          : "stickman",
      fx: {
        ...sc.fx,
        particles: preset.allowParticles ? sc.fx.particles : false,
        speedLines: preset.allowSpeedLines ? sc.fx.speedLines : false,
      },
      actors: nextActors,
    };
  });
}

export const STICKMAN_ACTIONS: Array<{ id: StickmanAction; en: string; ar: string }> = [
  { id: "idle", en: "Idle Breath", ar: "وقفة هادئة" },
  { id: "walk", en: "Walk Cycle", ar: "مشي طبيعي" },
  { id: "run", en: "Sprint Run", ar: "ركض سريع" },
  { id: "jump", en: "Jump & Flip", ar: "قفزة بهلوانية" },
  { id: "wave", en: "Wave & Greet", ar: "تحية وترحيب" },
  { id: "talk", en: "Speak & Gesture", ar: "تحدث وحوار" },
  { id: "present", en: "Present & Explain", ar: "شرح وتقديم" },
  { id: "read_study", en: "Read & Study", ar: "قراءة وبحث" },
  { id: "type_work", en: "Work & Analyze", ar: "عمل وتحليل" },
  { id: "examine", en: "Inspect Clue", ar: "فحص وتدقيق" },
  { id: "interview", en: "Interview / Report", ar: "مقابلة ومراسلة" },
  { id: "point", en: "Point & Show", ar: "إشارة وتوجيه" },
  { id: "think", en: "Think & Wonder", ar: "تفكير وتساؤل" },
  { id: "look_around", en: "Look Around", ar: "التفات واستكشاف" },
  { id: "pray_reflect", en: "Pray & Reflect", ar: "تأمل ودعاء" },
  { id: "bow_greet", en: "Respectful Greet", ar: "تحية احترام" },
  { id: "sit_converse", en: "Calm Converse", ar: "جلسة حوار" },
  { id: "drive_steer", en: "Drive & Steer", ar: "قيادة مركبة" },
  { id: "climb_reach", en: "Reach Upward", ar: "صعود وطموح" },
  { id: "shield_guard", en: "Guard & Protect", ar: "دفاع وحماية" },
  { id: "sad_slump", en: "Sad Slump", ar: "انحناء حزن" },
  { id: "scared_recoil", en: "Scared Recoil", ar: "تراجع بخوف" },
  { id: "celebrate", en: "Celebrate", ar: "احتفال وفرح" },
  { id: "kick", en: "Action Kick", ar: "ركلة أكشن" },
  { id: "hero_landing", en: "Hero Landing", ar: "هبوط بطولي" },
  { id: "dance", en: "Victory Dance", ar: "رقصة فوز" },
];

export const CAMERA_MOVES: Array<{ id: CameraMoveKind; ar: string; en: string }> = [
  { id: "zoom_in", ar: "تقريب سينمائي", en: "Dolly In" },
  { id: "dolly_out", ar: "تباعد كاشف", en: "Reveal Dolly Out" },
  { id: "pan_lr", ar: "بانوراما أفقية", en: "Horizontal Pan" },
  { id: "drift_up", ar: "صعود سينمائي", en: "Crane Drift Up" },
  { id: "orbit_sway", ar: "انسياب مداري", en: "Orbit Sway" },
  { id: "whip_pan", ar: "انتقال سريع", en: "Dynamic Whip Pan" },
  { id: "dramatic_tilt", ar: "إمالة درامية", en: "Dramatic Tilt" },
  { id: "follow", ar: "تتبع الشخصية", en: "Track Follow" },
  { id: "shake", ar: "اهتزاز أكشن", en: "Action Shake" },
  { id: "static", ar: "ثابت متوازن", en: "Locked Tripod" },
];

/**
 * Deterministic script-to-action choreography matcher so character body language
 * directly enacts the narration rather than moving randomly.
 */
export function inferActionFromScript(
  text: string,
  setting?: string,
  emotion?: ExpressionStyle,
  roleIdx = 0
): StickmanAction {
  const t = (text || "").toLowerCase();
  if (/صلى|صلاة|دعا|دعاء|عبادة|خشوع|مسجد|كنيسة|معبد|pray|worship|mosque|church|temple|meditat/.test(t)) return "pray_reflect";
  if (/قاد|يقود|سيارة|سائق|طريق|سفر بالسيارة|drive|driving|steer|car|bus|truck/.test(t)) return "drive_steer";
  if (/قرأ|قراءة|كتاب|دراسة|بحث|درس|تعلم|تاريخ|مخطوط|علم|read|study|book|research|learn|scroll|library/.test(t)) return roleIdx === 0 ? "read_study" : "think";
  if (/حاسوب|كمبيوتر|برمج|مختبر|تحليل|بيانات|اختبار|جهاز|تجربة|code|laptop|lab|analyze|data|experiment|computer|server/.test(t)) return "type_work";
  if (/فحص|دقق|لاحظ|اكتشف|سر|دليل|منظار|ميكروسكوب|inspect|examine|clue|discover|secret|microscope|notice/.test(t)) return "examine";
  if (/مراسل|صحفي|مقابلة|تقرير|أخبار|عاجل|أعلن|نقل الخبر|interview|report|news|journalist|broadcast|announced|mic/.test(t)) return roleIdx === 0 ? "interview" : "talk";
  if (/شرح|يوضح|يعرض|قدم|أستاذ|معلم|درس|حقيقة|إحصاء|مقارنة|present|explain|teach|fact|chart|show|demonstrat/.test(t)) return roleIdx === 0 ? "present" : "point";
  if (/ركض|جرى|هرب|سابق|انطلق بسرعة|مطاردة|run|sprint|chase|race|escape|rush/.test(t)) return "run";
  if (/قفز|طار|تجاوز|وثب|jump|leap|vault|fly|soar/.test(t)) return "jump";
  if (/قاتل|دافع|حماية|درع|هجوم|صد|حرب|معركة|fight|defend|guard|protect|shield|battle|war/.test(t)) return roleIdx === 0 ? "shield_guard" : "kick";
  if (/حزن|بكى|خسر|فشل|وداع|دموع|ألم|معاناة|sad|cry|loss|lost|fail|grief|pain|suffer/.test(t)) return "sad_slump";
  if (/خوف|خاف|رعب|خطر|زلزال|عاصفة|تهديد|صدمة|fear|scared|danger|storm|terror|shock|threat/.test(t)) return "scared_recoil";
  if (/احتفل|فوز|نجاح|انتصار|إنجاز|جائزة|بطل|فرح|مبروك|celebrat|win|victory|success|trophy|award|joy|triumph/.test(t)) return roleIdx === 0 ? "celebrate" : "dance";
  if (/تسلق|قمة|جبل|هدف|طموح|صعود|وصل لأعلى|climb|summit|peak|reach|rise|goal/.test(t)) return "climb_reach";
  if (/رحب|تحية|السلام|أهلا|استقبل|ودع|greet|welcome|hello|bow|respect/.test(t)) return roleIdx === 0 ? "bow_greet" : "wave";
  if (/فكر|تأمل|سؤال|تساءل|حيرة|خطة|لماذا|think|wonder|plan|question|idea|why/.test(t)) return "think";
  if (/مشي|مشى|سار|تجول|رحلة|انتقل|walk|stroll|travel|journey|path/.test(t)) return roleIdx === 0 ? "walk" : "look_around";
  if (/قال|تحدث|حوار|ناقش|أخبر|قص|talk|speak|said|discuss|tell|conversation/.test(t)) return roleIdx === 0 ? "talk" : "sit_converse";
  if (setting === "classroom" || setting === "stage") return roleIdx === 0 ? "present" : "point";
  if (setting === "lab") return roleIdx === 0 ? "type_work" : "examine";
  if (setting === "mosque" || setting === "church" || setting === "temple") return "pray_reflect";
  if (setting === "home_inside") return roleIdx === 0 ? "sit_converse" : "talk";
  if (emotion === "sad") return "sad_slump";
  if (emotion === "scared") return "scared_recoil";
  if (emotion === "excited" || emotion === "happy") return roleIdx === 0 ? "celebrate" : "wave";
  if (emotion === "curious") return roleIdx === 0 ? "examine" : "look_around";
  if (emotion === "determined") return roleIdx === 0 ? "present" : "walk";
  return roleIdx === 0 ? "present" : "talk";
}

/**
 * Infers a distinctive character archetype from text/role so the cast looks varied
 * and authentic to the story.
 */
export function inferArchetypeFromScript(text: string, roleIdx = 0): CharacterArchetype {
  const t = (text || "").toLowerCase();
  if (/طبيب|طب|دكتور|مريض|مستشفى|دواء|صحة|doctor|medic|hospital|clinic|surgery|physician|health/.test(t)) return "doctor";
  if (/عالم|باحث|مختبر|كيمياء|فيزياء|ذرة|فلك|تجربة|scientist|researcher|physics|chemistry|lab|astronomy/.test(t)) return "scientist";
  if (/ابن سينا|الخوارزمي|ابن خلدون|فيلسوف|مفكر|تاريخ|مؤرخ|كتاب|حكمة|scholar|philosopher|historian|sage/.test(t)) return "scholar";
  if (/مهندس|بناء|جسر|معمار|تصميم|مصنع|آلة|engineer|architect|build|bridge|factory|machine/.test(t)) return "engineer";
  if (/معلم|أستاذ|مدرسة|طلاب|صف|تعليم|teacher|professor|school|classroom|lesson|educator/.test(t)) return "teacher";
  if (/صحفي|إعلام|أخبار|تقرير|مقال|مراسل|journalist|reporter|news|press|media|article/.test(t)) return "journalist";
  if (/روبوت|ذكاء اصطناعي|خوارزمية|تقنية|برمجة|robot|ai|android|tech|cyber|code/.test(t)) return "robot_unit";
  if (/ملك|أمير|سلطان|خليفة|قائد|رئيس|حاكم|king|queen|prince|sultan|leader|ruler|president/.test(t)) return "royal";
  if (/مطبخ|طبخ|طعام|طاهي|شيف|وصفة|خبز|أكل|chef|cook|kitchen|food|recipe|bake/.test(t)) return "chef";
  if (/مزرعة|فلاح|مزارع|زراعة|قمح|حقل|نبات|farmer|farm|crop|harvest|wheat|agriculture/.test(t)) return "farmer";
  if (/رياضة|كرة|لاعب|سباق|بطولة|عداء|athlete|sport|player|runner|champion|football|soccer/.test(t)) return "athlete";
  if (/طفل|ولد|بنت|صغير|تلميذ|child|kid|boy|girl|young|student/.test(t)) return "child";
  if (/جد|شيخ|عجوز|حكيم|معمر|elder|grandpa|mentor|wise/.test(t)) return "elder";
  if (/رحالة|مستكشف|مغامر|صحراء|جبل|بحر|غابة|explorer|traveler|adventure|voyage/.test(t)) return "explorer";
  const defaults: CharacterArchetype[] = ["standard", "explorer", "scholar", "teacher"];
  return defaults[roleIdx % defaults.length];
}

export const HEAD_STYLES: Array<{ id: HeadStyle; en: string; ar: string }> = [
  { id: "classic", en: "Classic", ar: "كلاسيكي" },
  { id: "visor", en: "Hero Visor", ar: "قناع بطل" },
  { id: "ninja", en: "Ninja Band", ar: "ربطة نينجا" },
  { id: "cap", en: "Cap", ar: "قبعة" },
  { id: "crown", en: "Crown", ar: "تاج" },
];

export const BACKGROUND_THEMES: Array<{
  id: BackgroundTheme;
  en: string;
  ar: string;
  swatch: string;
}> = [
  { id: "dark_neon", en: "Dark Neon", ar: "نيون داكن", swatch: "#090d16" },
  { id: "whiteboard", en: "Whiteboard", ar: "سبورة بيضاء", swatch: "#f8fafc" },
  { id: "chalkboard", en: "Chalkboard", ar: "سبورة طباشير", swatch: "#17332b" },
  { id: "sunset", en: "Sunset Sky", ar: "غروب سينمائي", swatch: "#f97316" },
  { id: "cyber_grid", en: "Cyber Grid", ar: "شبكة سايبر", swatch: "#1e1b4b" },
  { id: "storybook_sky", en: "Storybook Sky", ar: "سماء قصصية", swatch: "#38bdf8" },
  { id: "green_screen", en: "Green Screen", ar: "شاشة خضراء", swatch: "#00b140" },
];

export const STICKMAN_PRESETS: StickmanScenePreset[] = [
  {
    id: "action_duel",
    nameEn: "Action Duel Clash",
    nameAr: "مواجهة أكشن قتالية",
    descEn: "Two glowing stickmen clashing with slash arcs & speed lines",
    descAr: "بطلان متوهجان يتواجهان مع خطوط السرعة وموجات الصدمة",
    aspect: "16:9",
    durationSec: 4.5,
    background: "dark_neon",
    setting: "city",
    atmosphere: "sparks",
    props: [
      { id: "p_duel_1", kind: "sword", x: 0.14, y: 0.72, scale: 0.9 },
      { id: "p_duel_2", kind: "shield", x: 0.86, y: 0.72, scale: 0.9 },
    ],
    cameraMove: "shake",
    fx: {
      speedLines: true,
      shockwave: true,
      slashArc: true,
      particles: true,
      platforms: false,
      onionSkin: true,
      godRays: false,
      bokeh: true,
      energyAura: true,
      lensFlare: true,
      vignette: true,
      cinematicBars: true,
    },
    text: {
      enabled: true,
      headline: "EPIC CLASH",
      subtitle: "ROUND 01 • ACTION PREVIZ",
      position: "top",
      accentColor: "#f59e0b",
      animation: "neon_glitch",
    },
    actors: [
      {
        id: "hero",
        name: "Cyan Hero",
        color: "#22d3ee",
        strokeWidth: 9,
        scale: 1.08,
        startX: 0.24,
        endX: 0.41,
        groundY: 0.78,
        facingRight: true,
        action: "kick",
        headStyle: "ninja",
        expression: "determined",
        glow: true,
      },
      {
        id: "rival",
        name: "Crimson Rival",
        color: "#fb7185",
        strokeWidth: 9,
        scale: 1.08,
        startX: 0.76,
        endX: 0.59,
        groundY: 0.78,
        facingRight: false,
        action: "hero_landing",
        headStyle: "visor",
        expression: "angry",
        glow: true,
      },
    ],
  },
  {
    id: "explainer_whiteboard",
    nameEn: "Whiteboard Explainer",
    nameAr: "فيديو شرح على السبورة",
    descEn: "Clean presenter stickman waving beside crisp kinetic title cards",
    descAr: "شخصية مقدمة تشرح بجانب نصوص موشن غرافيك واضحة",
    aspect: "16:9",
    durationSec: 5.0,
    background: "whiteboard",
    setting: "classroom",
    atmosphere: "dust",
    props: [
      { id: "p_wb_1", kind: "lightbulb", x: 0.79, y: 0.44, scale: 1.05 },
      { id: "p_wb_2", kind: "chart", x: 0.74, y: 0.74, scale: 1.0 },
    ],
    cameraMove: "zoom_in",
    fx: {
      speedLines: false,
      shockwave: false,
      slashArc: false,
      particles: false,
      platforms: false,
      onionSkin: false,
      godRays: false,
      bokeh: false,
      energyAura: false,
      lensFlare: false,
      vignette: false,
      cinematicBars: false,
    },
    text: {
      enabled: true,
      headline: "HOW IT WORKS",
      subtitle: "Simple 3-Step Visual Story",
      position: "center",
      accentColor: "#0284c7",
      animation: "typewriter",
    },
    actors: [
      {
        id: "presenter",
        name: "Host",
        color: "#0f172a",
        strokeWidth: 8,
        scale: 1.05,
        startX: 0.25,
        endX: 0.28,
        groundY: 0.8,
        facingRight: true,
        action: "wave",
        headStyle: "cap",
        expression: "happy",
        glow: false,
      },
    ],
  },
  {
    id: "parkour_vertical",
    nameEn: "Vertical Parkour Reel",
    nameAr: "مقطع باركور عمودي 9:16",
    descEn: "Fast jumping stickman across neon ledges for Shorts & Reels",
    descAr: "ستيك مان يقفز فوق المنصات مخصص للريلز والشورتس",
    aspect: "9:16",
    durationSec: 4.0,
    background: "cyber_grid",
    setting: "city",
    atmosphere: "sparks",
    props: [
      { id: "p_pk_1", kind: "battery", x: 0.82, y: 0.34, scale: 0.9 },
      { id: "p_pk_2", kind: "trophy", x: 0.84, y: 0.65, scale: 0.85 },
    ],
    cameraMove: "follow",
    fx: {
      speedLines: true,
      shockwave: false,
      slashArc: false,
      particles: true,
      platforms: true,
      onionSkin: true,
      godRays: false,
      bokeh: true,
      energyAura: true,
      lensFlare: false,
      vignette: true,
      cinematicBars: false,
    },
    text: {
      enabled: true,
      headline: "LEVEL UP!",
      subtitle: "WATCH TILL THE END",
      position: "top",
      accentColor: "#22d3ee",
      animation: "pop_bounce",
    },
    actors: [
      {
        id: "runner",
        name: "Runner",
        color: "#38bdf8",
        strokeWidth: 9,
        scale: 0.96,
        startX: 0.22,
        endX: 0.78,
        groundY: 0.72,
        facingRight: true,
        action: "jump",
        headStyle: "ninja",
        expression: "happy",
        glow: true,
      },
    ],
  },
  {
    id: "victory_intro",
    nameEn: "YouTube Channel Intro",
    nameAr: "مقدمة قناة احترافية",
    descEn: "Celebratory sunset silhouette with bold sliding title & confetti",
    descAr: "مقدمة حماسية وقت الغروب مع عنوان متحرك وقصاصات احتفالية",
    aspect: "16:9",
    durationSec: 4.5,
    background: "sunset",
    setting: "stage",
    atmosphere: "confetti",
    props: [
      { id: "p_vi_1", kind: "trophy", x: 0.22, y: 0.74, scale: 0.95 },
      { id: "p_vi_2", kind: "flag", x: 0.78, y: 0.74, scale: 1.0 },
    ],
    cameraMove: "zoom_in",
    fx: {
      speedLines: false,
      shockwave: true,
      slashArc: false,
      particles: true,
      platforms: false,
      onionSkin: false,
      godRays: true,
      bokeh: true,
      energyAura: true,
      lensFlare: true,
      vignette: true,
      cinematicBars: true,
    },
    text: {
      enabled: true,
      headline: "RUSTCANVAS STUDIO",
      subtitle: "Create • Animate • Direct",
      position: "center",
      accentColor: "#fef08a",
      animation: "slide_up",
    },
    actors: [
      {
        id: "star",
        name: "Star",
        color: "#ffffff",
        strokeWidth: 8,
        scale: 1.0,
        startX: 0.5,
        endX: 0.5,
        groundY: 0.84,
        facingRight: true,
        action: "dance",
        headStyle: "crown",
        expression: "happy",
        glow: true,
      },
    ],
  },
];

export interface PixarDemoPreset extends StickmanScenePreset {
  pixarMood: PixarLightingMood;
}

export const PIXAR_DEMO_PRESETS: PixarDemoPreset[] = [
  {
    id: "pixar_toybox_friends",
    nameEn: "Golden Toybox Adventure",
    nameAr: "مغامرة الأصدقاء الذهبية",
    descEn: "Warm 3D Pixar-style duo strolling past cozy home & car in golden hour light",
    descAr: "ثنائي ثلاثي الأبعاد بستايل بيكسار مع إضاءة ذهبية ومنزل وسيارة",
    aspect: "16:9",
    durationSec: 5.0,
    background: "storybook_sky",
    setting: "home_outside",
    atmosphere: "fireflies",
    pixarMood: "golden_toybox",
    props: [
      { id: "px_1", kind: "suv", x: 0.78, y: 0.75, scale: 1.05 },
      { id: "px_2", kind: "tree", x: 0.14, y: 0.72, scale: 0.95 },
    ],
    cameraMove: "zoom_in",
    fx: {
      speedLines: false,
      shockwave: false,
      slashArc: false,
      particles: true,
      platforms: false,
      onionSkin: false,
      godRays: true,
      bokeh: true,
      energyAura: false,
      lensFlare: true,
      vignette: true,
      cinematicBars: true,
    },
    text: {
      enabled: true,
      headline: "BIG LITTLE JOURNEY",
      subtitle: "PIXAR 3D STUDIO",
      position: "top",
      accentColor: "#fbbf24",
      animation: "pop_bounce",
    },
    actors: [
      {
        id: "px_hero",
        name: "Leo",
        color: "#38bdf8",
        strokeWidth: 10,
        scale: 1.08,
        startX: 0.28,
        endX: 0.48,
        groundY: 0.79,
        facingRight: true,
        action: "walk",
        headStyle: "classic",
        outfit: "european",
        expression: "happy",
        glow: true,
      },
      {
        id: "px_buddy",
        name: "Milo",
        color: "#fb7185",
        strokeWidth: 10,
        scale: 0.94,
        startX: 0.56,
        endX: 0.64,
        groundY: 0.79,
        facingRight: false,
        action: "wave",
        headStyle: "classic",
        outfit: "none",
        expression: "happy",
        glow: true,
      },
    ],
  },
  {
    id: "pixar_lantern_fiesta",
    nameEn: "Lantern Festival Dream",
    nameAr: "ليلة الفوانيس الساحرة",
    descEn: "Soft volumetric glow around a cheerful Gulf traveler at twilight courtyard",
    descAr: "إضاءة احتفالية دافئة بستايل بيكسار مع زي خليجي وساحة تراثية",
    aspect: "16:9",
    durationSec: 5.0,
    background: "sunset",
    setting: "mosque",
    atmosphere: "fireflies",
    pixarMood: "coco_fiesta",
    props: [
      { id: "px_f1", kind: "solar_lamp", x: 0.2, y: 0.7, scale: 1.0 },
      { id: "px_f2", kind: "palm", x: 0.84, y: 0.72, scale: 1.05 },
    ],
    cameraMove: "pan_lr",
    fx: {
      speedLines: false,
      shockwave: false,
      slashArc: false,
      particles: true,
      platforms: false,
      onionSkin: false,
      godRays: true,
      bokeh: true,
      energyAura: true,
      lensFlare: true,
      vignette: true,
      cinematicBars: true,
    },
    text: {
      enabled: true,
      headline: "LANTERN LIGHTS",
      subtitle: "3D STORY CINEMA",
      position: "top",
      accentColor: "#fb923c",
      animation: "slide_up",
    },
    actors: [
      {
        id: "px_sami",
        name: "Sami",
        color: "#fbbf24",
        strokeWidth: 10,
        scale: 1.1,
        startX: 0.35,
        endX: 0.52,
        groundY: 0.8,
        facingRight: true,
        action: "wave",
        headStyle: "classic",
        outfit: "gulf",
        expression: "happy",
        glow: true,
      },
    ],
  },
  {
    id: "pixar_soul_stage",
    nameEn: "Blue-Gold Jazz Stage",
    nameAr: "مسرح الجاز والأضواء الحالمة",
    descEn: "Volumetric spotlight stage with expressive dancing 3D protagonist",
    descAr: "مسرح ثلاثي الأبعاد بإضاءة بيكسار الزرقاء والذهبية",
    aspect: "16:9",
    durationSec: 4.5,
    background: "dark_neon",
    setting: "stage",
    atmosphere: "dust",
    pixarMood: "soul_jazz",
    props: [
      { id: "px_s1", kind: "trophy", x: 0.8, y: 0.72, scale: 0.95 },
      { id: "px_s2", kind: "idea_spark", x: 0.22, y: 0.42, scale: 1.0 },
    ],
    cameraMove: "zoom_in",
    fx: {
      speedLines: false,
      shockwave: false,
      slashArc: false,
      particles: true,
      platforms: false,
      onionSkin: false,
      godRays: true,
      bokeh: true,
      energyAura: true,
      lensFlare: true,
      vignette: true,
      cinematicBars: true,
    },
    text: {
      enabled: true,
      headline: "FIND YOUR SPARK",
      subtitle: "PIXAR 3D EDITION",
      position: "top",
      accentColor: "#22d3ee",
      animation: "pop_bounce",
    },
    actors: [
      {
        id: "px_jazzer",
        name: "Maya",
        color: "#22d3ee",
        strokeWidth: 10,
        scale: 1.1,
        startX: 0.46,
        endX: 0.54,
        groundY: 0.8,
        facingRight: true,
        action: "dance",
        headStyle: "classic",
        outfit: "african",
        expression: "happy",
        glow: true,
      },
    ],
  },
];

interface Vec2 {
  x: number;
  y: number;
}

interface PoseJoints {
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

const SIDE_ONLY_ACTIONS = new Set<StickmanAction>([
  "walk",
  "run",
  "jump",
  "kick",
  "hero_landing",
  "drive_steer",
  "climb_reach",
]);

function shouldActorFaceCamera(
  actor: StickmanActor,
  actorIdx: number,
  journalistConfig?: JournalistOverlayConfig
): boolean {
  if (actor.faceCamera === true) return true;
  if (actor.faceCamera === false) return false;
  if (journalistConfig?.enabled) {
    const isAnchor = actorIdx === 0 || actor.archetype === "journalist";
    if (isAnchor && !SIDE_ONLY_ACTIONS.has(actor.action)) return true;
  }
  return false;
}

/** Procedural 2D Stickman FK Pose Solver (smooth articulated motion for every action & mood). */
function solvePose(
  action: StickmanAction,
  phase: number,
  tNorm: number,
  expression: ExpressionStyle = "calm",
  mouthOpen = 0,
  faceCamera = false
): PoseJoints {
  const s = (k: number, amp: number, off = 0) => Math.sin(phase * k + off) * amp;
  const c = (k: number, amp: number, off = 0) => Math.cos(phase * k + off) * amp;
  const blinkCycle = (phase * 0.24 + 0.7) % 3.5;
  const blinkAmt = blinkCycle < 0.16 ? Math.sin((blinkCycle / 0.16) * Math.PI) : 0;
  let gazeX = 0;
  let gazeY = 0;
  let headTilt = 0;

  let hip: Vec2 = { x: 0, y: -62 };
  let chest: Vec2 = { x: 0, y: -116 };
  let head: Vec2 = { x: 0, y: -144 };
  let lElbow: Vec2 = { x: -24, y: -92 };
  let lHand: Vec2 = { x: -34, y: -66 };
  let rElbow: Vec2 = { x: 24, y: -92 };
  let rHand: Vec2 = { x: 34, y: -66 };
  let lKnee: Vec2 = { x: -15, y: -32 };
  let lFoot: Vec2 = { x: -20, y: 0 };
  let rKnee: Vec2 = { x: 15, y: -32 };
  let rFoot: Vec2 = { x: 20, y: 0 };
  let spinRad = 0;

  if (action === "idle") {
    const breath = s(1.6, 3.2);
    chest = { x: 0, y: -116 + breath };
    head = { x: 2, y: -144 + breath * 1.15 };
    lElbow = { x: -22, y: -90 + breath };
    lHand = { x: -28, y: -60 + breath };
    rElbow = { x: 24, y: -90 + breath };
    rHand = { x: 30, y: -60 + breath };
  } else if (action === "walk") {
    const bob = Math.abs(s(2.0, 5));
    hip = { x: 0, y: -62 - bob };
    chest = { x: 6, y: -115 - bob };
    head = { x: 9, y: -143 - bob };
    const swing = s(2.0, 26);
    lKnee = { x: swing * 0.55, y: -32 - Math.max(0, c(2.0, 8)) };
    lFoot = { x: swing, y: -Math.max(0, c(2.0, 10)) };
    rKnee = { x: -swing * 0.55, y: -32 - Math.max(0, -c(2.0, 8)) };
    rFoot = { x: -swing, y: -Math.max(0, -c(2.0, 10)) };
    lElbow = { x: -swing * 0.55, y: -88 - bob };
    lHand = { x: -swing * 0.9 + 6, y: -66 - bob };
    rElbow = { x: swing * 0.55, y: -88 - bob };
    rHand = { x: swing * 0.9 + 6, y: -66 - bob };
  } else if (action === "run") {
    const bob = Math.abs(s(3.2, 12));
    hip = { x: 0, y: -64 - bob };
    chest = { x: 18, y: -112 - bob };
    head = { x: 26, y: -138 - bob };
    const stride = s(3.2, 42);
    lKnee = { x: stride * 0.68 + 8, y: -34 - Math.max(0, c(3.2, 18)) };
    lFoot = { x: stride, y: -Math.max(0, c(3.2, 22)) };
    rKnee = { x: -stride * 0.68 + 8, y: -34 - Math.max(0, -c(3.2, 18)) };
    rFoot = { x: -stride, y: -Math.max(0, -c(3.2, 22)) };
    lElbow = { x: -stride * 0.6 + 10, y: -88 - bob };
    lHand = { x: -stride * 0.9 + 26, y: -74 - bob };
    rElbow = { x: stride * 0.6 + 10, y: -88 - bob };
    rHand = { x: stride * 0.9 + 26, y: -74 - bob };
  } else if (action === "jump") {
    const arc = Math.sin(tNorm * Math.PI);
    const lift = arc * 96;
    hip = { x: 0, y: -62 - lift };
    chest = { x: 10 * arc, y: -114 - lift };
    head = { x: 14 * arc, y: -140 - lift };
    lKnee = { x: -18, y: -42 - lift };
    lFoot = { x: -34, y: -22 - lift };
    rKnee = { x: 26, y: -48 - lift };
    rFoot = { x: 12, y: -18 - lift };
    lElbow = { x: -34, y: -124 - lift };
    lHand = { x: -48, y: -152 - lift };
    rElbow = { x: 38, y: -124 - lift };
    rHand = { x: 54, y: -148 - lift };
    spinRad = tNorm > 0.15 && tNorm < 0.85 ? ((tNorm - 0.15) / 0.7) * Math.PI * 2 : 0;
  } else if (action === "wave") {
    const wave = s(3.4, 18);
    chest = { x: -2, y: -116 + s(1.5, 2) };
    head = { x: 0, y: -144 + s(1.5, 2.5) };
    lElbow = { x: -26, y: -92 };
    lHand = { x: -14, y: -68 };
    rElbow = { x: 34, y: -122 };
    rHand = { x: 48 + wave, y: -158 };
  } else if (action === "talk") {
    if (faceCamera) {
      const emphasis = 0.55 + Math.min(1, mouthOpen) * 0.35;
      const breath = s(0.85, 0.9);
      const talkCadence = s(1.5, 1.0) * emphasis;
      chest = { x: 0, y: -116 + breath };
      head = { x: 0, y: -144 + breath + talkCadence * 0.5 };
      headTilt = s(0.45, 0.022);
      lElbow = { x: -24, y: -92 };
      lHand = { x: -22 + s(1.0, 2.8) * emphasis, y: -88 + c(0.9, 2.0) * emphasis };
      rElbow = { x: 24, y: -92 };
      rHand = { x: 22 + c(1.0, 2.8) * emphasis, y: -88 + s(0.9, 2.0) * emphasis };
      const noteCycle = (phase * 0.14) % 1;
      if (noteCycle > 0.88 && noteCycle < 0.94) {
        gazeY = 0.45;
      }
    } else {
      const gestL = s(2.5, 10);
      const gestR = c(2.8, 12);
      chest = { x: 2, y: -116 + s(1.8, 2.2) };
      head = { x: 4, y: -144 + s(2.4, 3.2) };
      lElbow = { x: -20, y: -96 + gestL * 0.4 };
      lHand = { x: -8 + gestL, y: -102 + gestR * 0.5 };
      rElbow = { x: 28, y: -100 + gestR * 0.4 };
      rHand = { x: 46 + gestR * 0.7, y: -114 - Math.abs(gestL) * 0.5 };
    }
  } else if (action === "look_around") {
    const scan = s(1.4, 9);
    chest = { x: scan * 0.25, y: -116 };
    head = { x: scan * 0.65, y: -144 + Math.abs(scan) * 0.2 };
    lElbow = { x: -24, y: -92 };
    lHand = { x: -16, y: -74 };
    rElbow = { x: 26, y: -98 };
    rHand = { x: 36 + scan * 0.4, y: -118 };
  } else if (action === "point") {
    const pulse = s(2.2, 4);
    chest = { x: 8, y: -115 };
    head = { x: 12, y: -143 + pulse * 0.4 };
    lElbow = { x: -20, y: -92 };
    lHand = { x: -14, y: -66 };
    rElbow = { x: 36, y: -114 };
    rHand = { x: 68 + pulse, y: -118 };
  } else if (action === "think") {
    const sway = s(1.2, 3);
    chest = { x: -3 + sway * 0.3, y: -116 };
    head = { x: 5 + sway * 0.4, y: -142 };
    lElbow = { x: -22, y: -88 };
    lHand = { x: -4, y: -82 };
    rElbow = { x: 22, y: -106 };
    rHand = { x: 12, y: -128 + sway * 0.5 };
  } else if (action === "sad_slump") {
    const sigh = s(1.1, 2.5);
    hip = { x: -2, y: -58 };
    chest = { x: 8, y: -106 + sigh };
    head = { x: 18, y: -128 + sigh * 1.3 };
    lElbow = { x: -10, y: -80 + sigh };
    lHand = { x: 2, y: -56 + sigh };
    rElbow = { x: 18, y: -80 + sigh };
    rHand = { x: 12, y: -54 + sigh };
    lKnee = { x: -12, y: -29 };
    rKnee = { x: 12, y: -29 };
  } else if (action === "scared_recoil") {
    const tremble = s(14.0, 2.6);
    hip = { x: -8 + tremble, y: -58 };
    chest = { x: -18 + tremble, y: -108 };
    head = { x: -20 + tremble, y: -136 };
    lElbow = { x: -18 + tremble, y: -106 };
    lHand = { x: 2 + tremble, y: -124 };
    rElbow = { x: 16 + tremble, y: -104 };
    rHand = { x: 30 + tremble, y: -122 };
    lKnee = { x: -22, y: -32 };
    lFoot = { x: -26, y: 0 };
    rKnee = { x: 10, y: -32 };
    rFoot = { x: 18, y: 0 };
  } else if (action === "celebrate") {
    const bounce = Math.abs(s(3.2, 22));
    const cheer = s(4.5, 10);
    hip = { x: 0, y: -64 - bounce };
    chest = { x: 0, y: -118 - bounce };
    head = { x: 0, y: -146 - bounce };
    lElbow = { x: -34, y: -132 - bounce };
    lHand = { x: -46 + cheer, y: -168 - bounce };
    rElbow = { x: 34, y: -132 - bounce };
    rHand = { x: 46 - cheer, y: -168 - bounce };
    lKnee = { x: -18, y: -34 - bounce * 0.6 };
    lFoot = { x: -22, y: -bounce * 0.25 };
    rKnee = { x: 18, y: -34 - bounce * 0.6 };
    rFoot = { x: 22, y: -bounce * 0.25 };
  } else if (action === "kick") {
    const snap = Math.max(0, Math.sin(phase * 1.4));
    hip = { x: -6 * snap, y: -62 };
    chest = { x: -20 * snap, y: -112 };
    head = { x: -28 * snap, y: -138 };
    lKnee = { x: -14, y: -32 };
    lFoot = { x: -18, y: 0 };
    rKnee = { x: 34 * snap + 10, y: -68 * snap - 22 };
    rFoot = { x: 68 * snap + 18, y: -82 * snap - 6 };
    lElbow = { x: -36, y: -102 };
    lHand = { x: -56, y: -86 };
    rElbow = { x: 24, y: -104 };
    rHand = { x: 48, y: -124 };
  } else if (action === "hero_landing") {
    const settle = Math.min(1, tNorm * 2.2);
    const drop = Math.sin(settle * Math.PI * 0.5);
    hip = { x: 0, y: -62 + drop * 24 };
    chest = { x: 16 * drop, y: -114 + drop * 38 };
    head = { x: 24 * drop, y: -140 + drop * 42 };
    lKnee = { x: -26, y: -26 };
    lFoot = { x: -38, y: 0 };
    rKnee = { x: 24, y: -34 + drop * 16 };
    rFoot = { x: 32, y: 0 };
    lElbow = { x: -34, y: -74 + drop * 24 };
    lHand = { x: -54, y: -64 + drop * 28 };
    rElbow = { x: 26, y: -64 + drop * 24 };
    rHand = { x: 32, y: -2 * drop - 20 * (1 - drop) };
  } else if (action === "dance") {
    const gro = s(3.0, 14);
    const bounce = Math.abs(s(3.0, 10));
    hip = { x: gro * 0.55, y: -62 - bounce };
    chest = { x: -gro * 0.4, y: -116 - bounce };
    head = { x: -gro * 0.5, y: -144 - bounce };
    lElbow = { x: -36, y: -122 - bounce + gro };
    lHand = { x: -52, y: -158 - bounce + gro };
    rElbow = { x: 36, y: -122 - bounce - gro };
    rHand = { x: 52, y: -158 - bounce - gro };
    lKnee = { x: -20 + gro * 0.5, y: -32 - bounce * 0.5 };
    lFoot = { x: -26, y: 0 };
    rKnee = { x: 20 + gro * 0.5, y: -32 - bounce * 0.5 };
    rFoot = { x: 26, y: 0 };
  } else if (action === "present") {
    if (faceCamera) {
      // Composed, grounded TV News Anchor addressing the camera directly
      const energy = 0.45 + Math.min(1, mouthOpen) * 0.35;
      const breath = s(0.85, 0.9);
      const nod = s(1.3, 1.0) * energy + mouthOpen * 0.9;
      const phaseCycle = (tNorm * 1.4) % 1;
      chest = { x: 0, y: -116 + breath };
      head = { x: 0, y: -144 + breath + nod * 0.4 };
      headTilt = s(0.45, 0.022);

      // Direct steady eye contact with camera lens; occasional brief glance at script notes
      const glanceSlot = (phase * 0.13) % 1;
      if (glanceSlot > 0.88 && glanceSlot < 0.945) {
        gazeY = 0.5;
        gazeX = -0.12;
      } else {
        gazeX = s(0.35, 0.04);
        gazeY = 0;
      }

      if (phaseCycle < 0.5) {
        // Calm desk posture: left hand holds script/notes steadily, right rests calmly with tiny emphasis
        lElbow = { x: -24, y: -92 };
        lHand = { x: -16, y: -86 };
        rElbow = { x: 24, y: -92 };
        rHand = { x: 20 + s(1.0, 3.0) * energy, y: -88 - Math.abs(c(1.0, 2.5)) * energy };
      } else {
        // Subtle open-hand broadcast framing near chest/desk height
        lElbow = { x: -24, y: -92 };
        lHand = { x: -18 - s(0.9, 2.0) * energy, y: -86 };
        rElbow = { x: 25, y: -93 };
        rHand = { x: 24 + c(1.0, 3.8) * energy, y: -92 - Math.abs(s(0.95, 2.8)) * energy };
      }
      // Planted grounded stance (zero bouncing)
      hip = { x: 0, y: -62 };
      lKnee = { x: -16, y: -32 };
      lFoot = { x: -22, y: 0 };
      rKnee = { x: 16, y: -32 };
      rFoot = { x: 22, y: 0 };
    } else {
      const beatEmphasis = 1 + mouthOpen * 0.8;
      const sweep = s(1.8, 12) * beatEmphasis;
      const nod = s(2.4, 3);
      chest = { x: 4, y: -116 + s(1.4, 1.8) };
      head = { x: 8, y: -144 + nod };
      lElbow = { x: -18, y: -96 };
      lHand = { x: -4, y: -102 + c(2.0, 5) };
      rElbow = { x: 34, y: -114 - Math.abs(sweep) * 0.35 };
      rHand = { x: 64 + sweep * 0.65, y: -126 - Math.abs(sweep) * 0.4 };
    }
  } else if (action === "read_study") {
    const pageTurn = Math.sin(tNorm * Math.PI * 3) > 0.6 ? 4 : 0;
    const nod = s(1.6, 2.5);
    chest = { x: 10, y: -112 };
    head = { x: 18, y: -136 + nod };
    lElbow = { x: 14, y: -88 };
    lHand = { x: 32, y: -96 };
    rElbow = { x: 24, y: -86 };
    rHand = { x: 38 + pageTurn, y: -98 - pageTurn * 0.5 };
    lKnee = { x: -12, y: -32 };
    rKnee = { x: 16, y: -32 };
  } else if (action === "type_work") {
    const tapL = s(9.5, 4.2);
    const tapR = c(9.5, 4.2);
    chest = { x: 12, y: -110 };
    head = { x: 20, y: -135 + s(1.8, 2) };
    lElbow = { x: 12, y: -82 };
    lHand = { x: 32, y: -84 + tapL };
    rElbow = { x: 22, y: -82 };
    rHand = { x: 42, y: -84 + tapR };
  } else if (action === "examine") {
    const lean = Math.sin(tNorm * Math.PI) * 8;
    chest = { x: 14 + lean * 0.4, y: -108 };
    head = { x: 26 + lean * 0.6, y: -130 + s(1.5, 2.2) };
    lElbow = { x: -10, y: -86 };
    lHand = { x: -2, y: -64 };
    rElbow = { x: 34, y: -104 };
    rHand = { x: 52 + lean * 0.4, y: -116 + s(2.0, 4) };
    lKnee = { x: -18, y: -30 };
    lFoot = { x: -24, y: 0 };
    rKnee = { x: 22, y: -28 };
    rFoot = { x: 28, y: 0 };
  } else if (action === "interview") {
    if (faceCamera) {
      // Natural calm reporter: mic hand is COMPLETELY STILL, body stays grounded, free hand rests calmly
      const breath = s(0.85, 0.8);
      const nod = s(1.25, 0.9) + mouthOpen * 0.8;
      chest = { x: 0, y: -116 + breath };
      head = { x: 0, y: -144 + breath + nod * 0.35 };
      headTilt = s(0.42, 0.02);
      gazeX = s(0.32, 0.04);
      const glanceSlot = (phase * 0.14) % 1;
      if (glanceSlot > 0.9 && glanceSlot < 0.955) {
        gazeX = -0.26; // brief professional glance toward scene/guest
      }
      // Right hand holds broadcast microphone ROCK-STEADY near chest/chin (zero jitter or waving)
      rElbow = { x: 24, y: -102 };
      rHand = { x: 16, y: -116 };
      // Left free hand rests naturally and calmly near waist/chest (barely perceptible breathing)
      lElbow = { x: -24, y: -90 };
      lHand = { x: -22 + s(0.85, 1.8), y: -82 + c(0.85, 1.2) };
      hip = { x: 0, y: -62 };
      lKnee = { x: -16, y: -32 };
      lFoot = { x: -22, y: 0 };
      rKnee = { x: 16, y: -32 };
      rFoot = { x: 22, y: 0 };
    } else {
      const nod = s(2.6, 3.2) + mouthOpen * 3;
      const gest = s(2.2, 8);
      chest = { x: 4, y: -115 };
      head = { x: 8, y: -143 + nod * 0.6 };
      lElbow = { x: -18, y: -92 + gest * 0.3 };
      lHand = { x: 2 + gest * 0.4, y: -96 - Math.abs(gest) * 0.4 };
      rElbow = { x: 28, y: -104 };
      rHand = { x: 40, y: -124 + nod * 0.4 };
    }
  } else if (action === "pray_reflect") {
    const calmBreath = s(1.0, 2.4);
    chest = { x: 6, y: -112 + calmBreath };
    head = { x: 12, y: -136 + calmBreath * 1.3 };
    lElbow = { x: 10, y: -88 + calmBreath };
    lHand = { x: 24, y: -108 + calmBreath };
    rElbow = { x: 18, y: -88 + calmBreath };
    rHand = { x: 30, y: -108 + calmBreath };
    lKnee = { x: -10, y: -32 };
    rKnee = { x: 10, y: -32 };
  } else if (action === "climb_reach") {
    const reach = Math.sin(tNorm * Math.PI * 1.6);
    const lift = Math.max(0, reach) * 14;
    hip = { x: 0, y: -62 - lift * 0.5 };
    chest = { x: 6, y: -116 - lift };
    head = { x: 10, y: -144 - lift };
    lElbow = { x: -24, y: -122 - lift };
    lHand = { x: -18, y: -158 - lift + Math.sin(phase * 2) * 8 };
    rElbow = { x: 28, y: -128 - lift };
    rHand = { x: 40, y: -168 - lift - Math.sin(phase * 2) * 8 };
    lKnee = { x: -16, y: -38 - lift * 0.4 };
    lFoot = { x: -18, y: -6 };
    rKnee = { x: 18, y: -30 };
    rFoot = { x: 22, y: 0 };
  } else if (action === "shield_guard") {
    const brace = s(3.2, 2.5);
    hip = { x: -6, y: -56 };
    chest = { x: 4, y: -108 + brace * 0.5 };
    head = { x: 8, y: -134 + brace * 0.5 };
    lElbow = { x: -22, y: -96 };
    lHand = { x: -6, y: -116 };
    rElbow = { x: 30, y: -104 };
    rHand = { x: 44, y: -124 };
    lKnee = { x: -24, y: -28 };
    lFoot = { x: -34, y: 0 };
    rKnee = { x: 22, y: -28 };
    rFoot = { x: 32, y: 0 };
  } else if (action === "sit_converse") {
    const gest = s(2.1, 7) + mouthOpen * 6;
    hip = { x: -4, y: -44 };
    chest = { x: 2, y: -96 + s(1.3, 1.8) };
    head = { x: 6, y: -124 + s(1.8, 2.2) };
    lElbow = { x: -14, y: -76 };
    lHand = { x: 6 + gest * 0.4, y: -74 };
    rElbow = { x: 22, y: -80 };
    rHand = { x: 38 + gest * 0.6, y: -88 - Math.abs(gest) * 0.3 };
    lKnee = { x: 22, y: -38 };
    lFoot = { x: 20, y: 0 };
    rKnee = { x: 32, y: -36 };
    rFoot = { x: 34, y: 0 };
  } else if (action === "bow_greet") {
    const bowArc = Math.sin(tNorm * Math.PI);
    hip = { x: -2, y: -62 };
    chest = { x: 16 * bowArc, y: -114 + 10 * bowArc };
    head = { x: 26 * bowArc, y: -140 + 18 * bowArc };
    lElbow = { x: -16, y: -90 + 6 * bowArc };
    lHand = { x: 4, y: -104 + 6 * bowArc };
    rElbow = { x: 16 + 10 * bowArc, y: -90 + 8 * bowArc };
    rHand = { x: 10 + 12 * bowArc, y: -108 + 8 * bowArc };
  } else if (action === "drive_steer") {
    const bump = s(9.0, 2.2);
    const turn = s(1.8, 4);
    hip = { x: -2, y: -48 + bump };
    chest = { x: 6, y: -100 + bump };
    head = { x: 10, y: -128 + bump };
    lElbow = { x: 18, y: -86 + bump };
    lHand = { x: 36, y: -96 + turn + bump };
    rElbow = { x: 24, y: -84 + bump };
    rHand = { x: 42, y: -92 - turn + bump };
    lKnee = { x: 24, y: -42 };
    lFoot = { x: 34, y: -6 };
    rKnee = { x: 28, y: -38 };
    rFoot = { x: 42, y: -2 };
  }

  // Astra 6.3 Three-Beat Acting Polish: subtle arrival anticipation (0..18%),
  // natural speech-driven hand energy during core speech (mouthOpen > 0.1), and calm follow-through (82..100%)
  // Broadcast journalists/mic holders stay rock-steady and grounded (no jumping, bouncing, or mic hand jitter).
  const isGroundedBroadcast = faceCamera || action === "present" || action === "interview";
  if (mouthOpen > 0.1 && action !== "run" && action !== "jump" && action !== "sad_slump") {
    const amp = Math.min(1, mouthOpen) * 7;
    if (!isGroundedBroadcast) {
      rHand.y -= amp;
      head.y -= amp * 0.25;
    } else {
      head.y -= amp * 0.1;
    }
  }
  const enterBeat = Math.max(0, 1 - tNorm / 0.16);
  if (enterBeat > 0 && action !== "jump" && action !== "hero_landing" && !isGroundedBroadcast) {
    chest.y += enterBeat * 4;
    head.y += enterBeat * 5;
  }

  // Subtle emotional posture modifiers so facial emotion harmonizes with body language
  if (expression === "sad" && action !== "sad_slump") {
    head.x += 5;
    head.y += 7;
    chest.y += 4;
  } else if (expression === "scared" && action !== "scared_recoil") {
    const jit = s(12.0, 1.8);
    head.x += jit - 4;
    chest.x += jit - 2;
  } else if (expression === "curious") {
    head.x += 6;
    head.y += 2;
  } else if (expression === "excited" && action !== "jump" && action !== "celebrate" && !isGroundedBroadcast) {
    const perk = Math.abs(s(3.6, 5));
    chest.y -= perk;
    head.y -= perk;
  }

  return {
    hip,
    chest,
    head,
    lElbow,
    lHand,
    rElbow,
    rHand,
    lKnee,
    lFoot,
    rKnee,
    rFoot,
    spinRad,
    faceCamera,
    gazeX,
    gazeY,
    blinkAmt,
    headTilt,
  };
}

/**
 * Draws clean, script-accurate character archetype accessories (scientist glasses,
 * doctor stethoscope, engineer helmet, journalist mic, elder cane, royal cape, etc.)
 */
function drawArchetypeProps(
  ctx: CanvasRenderingContext2D,
  actor: StickmanActor,
  pose: PoseJoints,
  hr: number
) {
  const arch: CharacterArchetype = actor.archetype ?? "standard";
  if (arch === "standard") return;
  ctx.save();
  ctx.shadowBlur = 0;
  const hx = pose.head.x;
  const hy = pose.head.y;
  const ch = pose.chest;
  const hp = pose.hip;

  if (arch === "scientist" || arch === "doctor") {
    // Crisp white lab/doctor coat torso overlay
    if ((actor.outfit ?? "none") === "none") {
      ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
      ctx.strokeStyle = arch === "doctor" ? "#0ea5e9" : "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ch.x - 14, ch.y - 2);
      ctx.lineTo(ch.x + 14, ch.y - 2);
      ctx.lineTo(hp.x + 18, hp.y + 22);
      ctx.lineTo(hp.x - 18, hp.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (arch === "doctor") {
      // Stethoscope drape
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ch.x + 2, ch.y + 6, 10, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(ch.x - 10, ch.y + 10, 7, 2.5);
      ctx.fillRect(ch.x - 7.7, ch.y + 7.5, 2.5, 7);
    } else {
      // Round glasses (double lenses when facing camera)
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 2;
      if (pose.faceCamera) {
        ctx.beginPath();
        ctx.arc(hx - 8.5, hy - 3, 5.6, 0, Math.PI * 2);
        ctx.moveTo(hx - 2.9, hy - 3);
        ctx.lineTo(hx + 2.9, hy - 3);
        ctx.moveTo(hx + 14.1, hy - 3);
        ctx.arc(hx + 8.5, hy - 3, 5.6, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(hx + 9, hy - 3, 6.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else if (arch === "scholar" || arch === "teacher") {
    // Scholarly spectacles (double lenses when facing camera)
    ctx.strokeStyle = arch === "scholar" ? "#f59e0b" : "#334155";
    ctx.lineWidth = 2;
    if (pose.faceCamera) {
      ctx.beginPath();
      ctx.arc(hx - 8.5, hy - 3, 5.2, 0, Math.PI * 2);
      ctx.moveTo(hx - 3.3, hy - 3);
      ctx.lineTo(hx + 3.3, hy - 3);
      ctx.moveTo(hx + 13.7, hy - 3);
      ctx.arc(hx + 8.5, hy - 3, 5.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(hx + 9, hy - 3, 5.8, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (arch === "scholar" && (actor.outfit ?? "none") === "none") {
      // Classic scholar turban wrap
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(hx, hy - hr + 4, hr + 3, 10, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (arch === "engineer") {
    // Yellow safety hard hat
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx, hy - 6, hr + 2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(hx - hr - 4, hy - 8, hr * 2 + 12, 4.5);
  } else if (arch === "journalist") {
    // Authentic broadcast press microphone with red flag cube held in right hand
    if (pose.faceCamera && actor.action === "present") {
      // Anchor at desk holds sleek cue card/script tablet softly with left hand on low beat
      ctx.save();
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect?.(pose.lHand.x - 10, pose.lHand.y - 6, 20, 14, 2);
      if (!ctx.roundRect) ctx.rect(pose.lHand.x - 10, pose.lHand.y - 6, 20, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(pose.lHand.x - 7, pose.lHand.y - 3, 10, 2.2);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(pose.lHand.x - 7, pose.lHand.y + 1, 14, 1.8);
      ctx.restore();
    } else {
      const mx = pose.faceCamera ? pose.rHand.x - 2 : pose.rHand.x + 8;
      const my = pose.rHand.y - 16;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(pose.rHand.x, pose.rHand.y);
      ctx.lineTo(mx, my);
      ctx.stroke();
      // Branded red broadcast mic flag cube
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.fillRect(mx - 5, my + 2, 10, 8);
      ctx.strokeRect(mx - 5, my + 2, 10, 8);
      // Dark acoustic foam windscreen cap
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(mx, my - 3.5, 5.2, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(mx - 4.5, my - 1.5, 9, 2);
    }
  } else if (arch === "explorer") {
    // Safari explorer hat
    ctx.fillStyle = "#a16207";
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 1.8;
    ctx.fillRect(hx - hr - 8, hy - 14, hr * 2 + 16, 4.5);
    ctx.beginPath();
    ctx.arc(hx, hy - 14, hr - 5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (arch === "royal") {
    // Flowing royal cape behind torso
    ctx.fillStyle = "rgba(185, 28, 28, 0.88)";
    ctx.beginPath();
    ctx.moveTo(ch.x - 10, ch.y);
    ctx.lineTo(ch.x - 36, hp.y + 42);
    ctx.lineTo(ch.x + 4, hp.y + 38);
    ctx.closePath();
    ctx.fill();
  } else if (arch === "elder") {
    // Wooden walking cane in right hand
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(pose.rHand.x, pose.rHand.y);
    ctx.lineTo(pose.rHand.x + 8, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pose.rHand.x - 4, pose.rHand.y, 5, Math.PI, 0);
    ctx.stroke();
  } else if (arch === "chef") {
    // Puffy white chef toque hat
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.8;
    ctx.fillRect(hx - 14, hy - hr - 12, 28, 16);
    ctx.beginPath();
    ctx.arc(hx - 8, hy - hr - 14, 9, 0, Math.PI * 2);
    ctx.arc(hx + 8, hy - hr - 14, 9, 0, Math.PI * 2);
    ctx.arc(hx, hy - hr - 18, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === "farmer") {
    // Wide golden straw hat
    ctx.fillStyle = "#eab308";
    ctx.strokeStyle = "#a16207";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 14, hr + 12, 5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx, hy - 14, hr - 6, Math.PI, 0);
    ctx.fill();
  } else if (arch === "robot_unit") {
    // Glowing antenna atop head
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx, hy - hr);
    ctx.lineTo(hx, hy - hr - 16);
    ctx.stroke();
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(hx, hy - hr - 18, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === "athlete") {
    // Sporty sweatband
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(hx - hr, hy - 13, hr * 2, 5);
  }

  // Open book visual for read_study action
  if (actor.action === "read_study") {
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect?.(pose.lHand.x - 10, pose.lHand.y - 12, 26, 18, 3);
    if (!ctx.roundRect) ctx.rect(pose.lHand.x - 10, pose.lHand.y - 12, 26, 18);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawLimb(ctx: CanvasRenderingContext2D, a: Vec2, b: Vec2, c: Vec2) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.stroke();
}

function drawSingleStickman(
  ctx: CanvasRenderingContext2D,
  actor: StickmanActor,
  pose: PoseJoints,
  cx: number,
  groundY: number,
  alpha: number,
  unitScale: number,
  mouthOpen = 0
) {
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

  ctx.strokeStyle = actor.color;
  ctx.fillStyle = actor.color;
  ctx.lineWidth = actor.strokeWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (actor.glow && alpha > 0.6) {
    ctx.shadowColor = actor.color;
    ctx.shadowBlur = 18;
  }

  // Spine & limbs
  ctx.beginPath();
  ctx.moveTo(pose.hip.x, pose.hip.y);
  ctx.lineTo(pose.chest.x, pose.chest.y);
  ctx.stroke();

  drawLimb(ctx, pose.hip, pose.lKnee, pose.lFoot);
  drawLimb(ctx, pose.hip, pose.rKnee, pose.rFoot);
  drawLimb(ctx, pose.chest, pose.lElbow, pose.lHand);
  drawLimb(ctx, pose.chest, pose.rElbow, pose.rHand);

  // Cultural Body Outfits (articulated with torso & knee/foot positions)
  const outfit: OutfitStyle = actor.outfit ?? "none";
  if (outfit !== "none") {
    ctx.save();
    ctx.shadowBlur = 0;
    const ch = pose.chest;
    const hp = pose.hip;
    const hemY = Math.max(hp.y + 42, ((pose.lKnee.y + pose.rKnee.y) * 0.5) + 18);
    if (outfit === "gulf") {
      // Flowing cream-white Dishdasha / Thobe
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ch.x - 14, ch.y - 3);
      ctx.lineTo(ch.x + 14, ch.y - 3);
      ctx.lineTo(hp.x + 22, hemY);
      ctx.lineTo(hp.x - 22, hemY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Thobe collar & front placket
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ch.x + 4, ch.y - 2);
      ctx.lineTo(ch.x + 4, ch.y + 22);
      ctx.stroke();
      // Flowing upper sleeves
      ctx.strokeStyle = "#f1f5f9";
      ctx.lineWidth = actor.strokeWidth + 4;
      ctx.beginPath();
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.lElbow.x, pose.lElbow.y);
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.rElbow.x, pose.rElbow.y);
      ctx.stroke();
    } else if (outfit === "european") {
      // Tailored Navy Blazer / Coat + White Shirt V + Crimson Tie
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ch.x - 16, ch.y - 3);
      ctx.lineTo(ch.x + 16, ch.y - 3);
      ctx.lineTo(hp.x + 17, hp.y + 16);
      ctx.lineTo(hp.x - 17, hp.y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White shirt V & centered broadcast tie
      const tieShift = pose.faceCamera ? 0 : 2;
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(ch.x + (pose.faceCamera ? -7 : -5), ch.y - 2);
      ctx.lineTo(ch.x + (pose.faceCamera ? 7 : 8), ch.y - 2);
      ctx.lineTo(ch.x + (pose.faceCamera ? 0 : 3), ch.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(ch.x + tieShift, ch.y + 1);
      ctx.lineTo(ch.x + tieShift + 3.8, ch.y + 20);
      ctx.lineTo(ch.x + tieShift, ch.y + 29);
      ctx.lineTo(ch.x + tieShift - 3.5, ch.y + 20);
      ctx.closePath();
      ctx.fill();
      // Sleeves
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = actor.strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.lElbow.x, pose.lElbow.y);
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.rElbow.x, pose.rElbow.y);
      ctx.stroke();
    } else if (outfit === "chinese") {
      // Traditional Crimson & Gold Tang/Hanfu Tunic + Wide Sleeves + Silk Sash
      ctx.fillStyle = "#b91c1c";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ch.x - 15, ch.y - 3);
      ctx.lineTo(ch.x + 15, ch.y - 3);
      ctx.lineTo(hp.x + 21, hp.y + 28);
      ctx.lineTo(hp.x - 21, hp.y + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Diagonal golden collar trim & sash belt
      ctx.beginPath();
      ctx.moveTo(ch.x - 6, ch.y - 2);
      ctx.lineTo(ch.x + 10, ch.y + 18);
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(hp.x - 16, hp.y - 5, 32, 7);
      // Wide cuffs
      ctx.strokeStyle = "#991b1b";
      ctx.lineWidth = actor.strokeWidth + 5;
      ctx.beginPath();
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.lElbow.x, pose.lElbow.y);
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.rElbow.x, pose.rElbow.y);
      ctx.stroke();
    } else if (outfit === "african") {
      // Vibrant Emerald & Gold Kente Dashiki Tunic
      ctx.fillStyle = "#047857";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ch.x - 16, ch.y - 3);
      ctx.lineTo(ch.x + 16, ch.y - 3);
      ctx.lineTo(hp.x + 20, hp.y + 24);
      ctx.lineTo(hp.x - 20, hp.y + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Kente geometric amber & crimson stripes
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(ch.x - 8, ch.y);
      ctx.lineTo(ch.x + 8, ch.y);
      ctx.lineTo(ch.x + 2, ch.y + 22);
      ctx.lineTo(ch.x - 2, ch.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(hp.x - 18, hp.y + 14, 36, 6);
      // Sleeves
      ctx.strokeStyle = "#047857";
      ctx.lineWidth = actor.strokeWidth + 4;
      ctx.beginPath();
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.lElbow.x, pose.lElbow.y);
      ctx.moveTo(ch.x, ch.y); ctx.lineTo(pose.rElbow.x, pose.rElbow.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Head
  const hr = 22;
  ctx.beginPath();
  ctx.arc(pose.head.x, pose.head.y, hr, 0, Math.PI * 2);
  ctx.fill();

  // Head accessories & eyes (drawn without excessive glow blur)
  ctx.shadowBlur = 0;
  if (alpha > 0.65) {
    const eyeColor =
      actor.color.toLowerCase() === "#0f172a" || actor.color.toLowerCase() === "#1e293b"
        ? "#f8fafc"
        : "#090d16";
    const exp = actor.expression;
    const front = Boolean(pose.faceCamera);
    const gx = (pose.gazeX ?? 0) * 1.8;
    const gy = (pose.gazeY ?? 0) * 1.3;
    const blink = Math.max(0, Math.min(1, pose.blinkAmt ?? 0));
    const browLift = mouthOpen > 0.1 ? Math.min(2.6, mouthOpen * 2.8) : 0;
    ctx.save();
    if (front && pose.headTilt) {
      ctx.translate(pose.head.x, pose.head.y);
      ctx.rotate(pose.headTilt);
      ctx.translate(-pose.head.x, -pose.head.y);
    }
    ctx.fillStyle = eyeColor;
    if (actor.headStyle === "visor") {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(front ? pose.head.x - 12 : pose.head.x + 2, pose.head.y - 6, front ? 24 : 18, 7);
    } else if (front) {
      // True camera-facing symmetrical pair of eyes looking directly at viewers
      const eyeY = pose.head.y - 3;
      const baseEh =
        exp === "surprised" || exp === "scared"
          ? 5.2
          : exp === "excited"
          ? 4.3
          : exp === "sad"
          ? 2.8
          : 3.7;
      const eh = Math.max(0.65, baseEh * (1 - blink * 0.88));
      [-7.8, 7.8].forEach((ox) => {
        const ex = pose.head.x + ox + gx;
        const ey = eyeY + gy;
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.ellipse(ex, ey, exp === "scared" ? 3.5 : 3.0, eh, 0, 0, Math.PI * 2);
        ctx.fill();
        if (blink < 0.65 && eyeColor === "#090d16") {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex - 0.8, ey - eh * 0.35, 1.0, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Symmetrical expressive eyebrows reacting to voice emphasis
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      if (exp === "angry" || exp === "determined") {
        ctx.moveTo(pose.head.x - 13, eyeY - 8.5 - browLift * 0.45);
        ctx.lineTo(pose.head.x - 3.2, eyeY - 6.2 - browLift * 0.35);
        ctx.moveTo(pose.head.x + 13, eyeY - 8.5 - browLift * 0.45);
        ctx.lineTo(pose.head.x + 3.2, eyeY - 6.2 - browLift * 0.35);
      } else if (exp === "sad" || exp === "scared") {
        ctx.moveTo(pose.head.x - 13, eyeY - 5.5);
        ctx.lineTo(pose.head.x - 3.2, eyeY - 9.2);
        ctx.moveTo(pose.head.x + 13, eyeY - 5.5);
        ctx.lineTo(pose.head.x + 3.2, eyeY - 9.2);
      } else {
        ctx.moveTo(pose.head.x - 12.5, eyeY - 7.8 - browLift);
        ctx.quadraticCurveTo(pose.head.x - 7.8, eyeY - 11.2 - browLift, pose.head.x - 3, eyeY - 7.8 - browLift);
        ctx.moveTo(pose.head.x + 3, eyeY - 7.8 - browLift);
        ctx.quadraticCurveTo(pose.head.x + 7.8, eyeY - 11.2 - browLift, pose.head.x + 12.5, eyeY - 7.8 - browLift);
      }
      ctx.stroke();

      // Centered expressive speaking mouth / lip-sync
      if (mouthOpen > 0.08) {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.ellipse(
          pose.head.x,
          pose.head.y + 8.5,
          5.8,
          Math.max(1.6, mouthOpen * 6.0),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (exp === "happy" || exp === "excited" || exp === "calm") {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.arc(pose.head.x, pose.head.y + 5.2, exp === "excited" ? 7 : 5.8, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke();
      } else if (exp === "sad" || exp === "scared" || exp === "angry") {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pose.head.x, pose.head.y + 13.5, 5.5, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (exp === "surprised") {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.arc(pose.head.x, pose.head.y + 8.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(pose.head.x - 5.5, pose.head.y + 8.5);
        ctx.lineTo(pose.head.x + 5.5, pose.head.y + (exp === "curious" ? 7.2 : 8.5));
        ctx.stroke();
      }
    } else {
      const eyeY = pose.head.y - 3;
      const eh =
        exp === "surprised" || exp === "scared"
          ? 5.4
          : exp === "excited"
          ? 4.4
          : exp === "sad"
          ? 2.8
          : 3.5;
      ctx.beginPath();
      ctx.ellipse(pose.head.x + 9, eyeY, exp === "scared" ? 3.5 : 2.8, eh, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tear cue for sad or sweat cue for scared
      if (exp === "sad") {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(pose.head.x + 10, eyeY + 6.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (exp === "scared") {
        ctx.fillStyle = "#7dd3fc";
        ctx.beginPath();
        ctx.arc(pose.head.x - 10, eyeY - 6, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expressive Brows
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 2.4;
      if (exp === "angry" || exp === "determined") {
        ctx.beginPath();
        ctx.moveTo(pose.head.x + 3, eyeY - 8);
        ctx.lineTo(pose.head.x + 16, eyeY - 4);
        ctx.stroke();
      } else if (exp === "sad" || exp === "scared") {
        ctx.beginPath();
        ctx.moveTo(pose.head.x + 2, eyeY - 4.5);
        ctx.lineTo(pose.head.x + 15, eyeY - 8.5);
        ctx.stroke();
      } else if (exp === "curious" || exp === "surprised" || exp === "excited") {
        ctx.beginPath();
        ctx.moveTo(pose.head.x + 3, eyeY - 8);
        ctx.quadraticCurveTo(pose.head.x + 9.5, eyeY - 11.5, pose.head.x + 16, eyeY - 8);
        ctx.stroke();
      }

      // Expressive Mouth & Lip-Sync
      if (mouthOpen > 0.08) {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.ellipse(
          pose.head.x + 9,
          pose.head.y + 8,
          5.4,
          Math.max(1.5, mouthOpen * 6.0),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (exp === "happy" || exp === "excited") {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(
          pose.head.x + 8,
          pose.head.y + 5,
          exp === "excited" ? 7 : 6,
          0.08 * Math.PI,
          0.88 * Math.PI
        );
        ctx.stroke();
      } else if (exp === "sad" || exp === "scared" || exp === "angry") {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pose.head.x + 8.5, pose.head.y + 13, 5.5, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (exp === "surprised") {
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.arc(pose.head.x + 9, pose.head.y + 8.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (exp === "curious" || exp === "determined" || exp === "calm") {
        ctx.strokeStyle = eyeColor;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(pose.head.x + 4, pose.head.y + 8.5);
        ctx.lineTo(pose.head.x + 13.5, pose.head.y + (exp === "curious" ? 7 : 8.5));
        ctx.stroke();
      }
    }
    ctx.restore();
    if (actor.headStyle === "visor" && mouthOpen > 0.08) {
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.ellipse(pose.head.x + 9, pose.head.y + 9, 5, Math.max(1.5, mouthOpen * 5.2), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (actor.headStyle === "ninja") {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(pose.head.x - hr - 1, pose.head.y - 12, hr * 2 + 2, 6);
      ctx.beginPath();
      ctx.moveTo(pose.head.x - hr, pose.head.y - 9);
      ctx.lineTo(pose.head.x - hr - 24, pose.head.y - 16);
      ctx.lineTo(pose.head.x - hr - 18, pose.head.y - 2);
      ctx.closePath();
      ctx.fill();
    } else if (actor.headStyle === "cap") {
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(pose.head.x, pose.head.y - 6, hr + 1, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(pose.head.x + 2, pose.head.y - 10, hr + 12, 6);
    } else if (actor.headStyle === "crown") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(pose.head.x - 16, pose.head.y - hr + 2);
      ctx.lineTo(pose.head.x - 18, pose.head.y - hr - 16);
      ctx.lineTo(pose.head.x - 6, pose.head.y - hr - 5);
      ctx.lineTo(pose.head.x, pose.head.y - hr - 20);
      ctx.lineTo(pose.head.x + 6, pose.head.y - hr - 5);
      ctx.lineTo(pose.head.x + 18, pose.head.y - hr - 16);
      ctx.lineTo(pose.head.x + 16, pose.head.y - hr + 2);
      ctx.closePath();
      ctx.fill();
    } else if (outfit === "gulf") {
      // Gulf Red-and-White Shemagh drape + Black Double Agal ring
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pose.head.x - 2, pose.head.y - 4, hr + 3, Math.PI * 0.9, Math.PI * 2.02);
      ctx.lineTo(pose.head.x + 2, pose.head.y - 12);
      ctx.lineTo(pose.head.x - 18, pose.head.y + 34);
      ctx.lineTo(pose.head.x - 28, pose.head.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Black Agal headband
      ctx.fillStyle = "#090d16";
      ctx.fillRect(pose.head.x - hr - 1, pose.head.y - hr + 2, hr * 2 - 2, 7);
    } else if (outfit === "european") {
      // Classic European Fedora / Coat Hat
      ctx.fillStyle = "#334155";
      ctx.fillRect(pose.head.x - hr - 6, pose.head.y - 14, hr * 2 + 12, 5);
      ctx.fillRect(pose.head.x - 14, pose.head.y - 29, 28, 16);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(pose.head.x - 14, pose.head.y - 17, 28, 3);
    } else if (outfit === "chinese") {
      // Traditional Chinese Tang Silk Cap with Gold Knot
      ctx.fillStyle = "#991b1b";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pose.head.x, pose.head.y - 10, hr - 1, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(pose.head.x, pose.head.y - hr - 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit === "african") {
      // Embroidered African Kufi Cap
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect?.(pose.head.x - 16, pose.head.y - hr - 6, 32, 14, 5);
      if (!ctx.roundRect) {
        ctx.rect(pose.head.x - 16, pose.head.y - hr - 6, 32, 14);
      }
      ctx.fill();
      ctx.stroke();
    }
    drawArchetypeProps(ctx, actor, pose, hr);
  }

  ctx.restore();
}

function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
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

function adjustHexColor(hex: string, delta: number): string {
  const { r, g, b } = parseHexRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r + delta)}, ${clamp(g + delta)}, ${clamp(b + delta)})`;
}

function drawPixarCapsuleLimb(
  ctx: CanvasRenderingContext2D,
  a: { x: number; y: number },
  b: { x: number; y: number },
  radius: number,
  baseHex: string
) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const nx = -dy / len;
  const ny = dx / len;
  const gx0 = (a.x + b.x) * 0.5 - nx * radius;
  const gy0 = (a.y + b.y) * 0.5 - ny * radius;
  const gx1 = (a.x + b.x) * 0.5 + nx * radius;
  const gy1 = (a.y + b.y) * 0.5 + ny * radius;

  const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
  grad.addColorStop(0, adjustHexColor(baseHex, 68));
  grad.addColorStop(0.45, baseHex);
  grad.addColorStop(1, adjustHexColor(baseHex, -72));

  ctx.save();
  ctx.strokeStyle = grad;
  ctx.lineWidth = radius * 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function drawPixarSphereJoint(
  ctx: CanvasRenderingContext2D,
  p: { x: number; y: number },
  r: number,
  baseHex: string
) {
  const rad = Math.max(1.5, r);
  const g = ctx.createRadialGradient(p.x - rad * 0.35, p.y - rad * 0.35, rad * 0.1, p.x, p.y, rad);
  g.addColorStop(0, adjustHexColor(baseHex, 85));
  g.addColorStop(0.55, baseHex);
  g.addColorStop(1, adjustHexColor(baseHex, -75));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
  ctx.fill();
}

function drawPixarStickman(
  ctx: CanvasRenderingContext2D,
  actor: StickmanActor,
  pose: PoseJoints,
  cx: number,
  groundY: number,
  alpha: number,
  unitScale: number,
  mouthOpen = 0,
  pixarMood: PixarLightingMood = "golden_toybox"
) {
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

  const baseColor =
    actor.color.toLowerCase() === "#0f172a" ? "#334155" : actor.color || "#38bdf8";
  const limbRad = Math.max(6.2, actor.strokeWidth * 0.72);
  const torsoRad = Math.max(11.5, limbRad * 1.85);
  const moodMeta =
    PIXAR_LIGHTING_MOODS.find((m) => m.id === pixarMood) ?? PIXAR_LIGHTING_MOODS[0];

  // Warm Pixar rim aura behind character
  if (alpha > 0.6) {
    ctx.shadowColor = moodMeta.accentColor;
    ctx.shadowBlur = 14;
  }

  // Back arm & back leg first for subtle 3D depth separation
  drawPixarCapsuleLimb(ctx, pose.chest, pose.lElbow, limbRad * 0.9, adjustHexColor(baseColor, -18));
  drawPixarCapsuleLimb(ctx, pose.lElbow, pose.lHand, limbRad * 0.85, adjustHexColor(baseColor, -14));
  drawPixarSphereJoint(ctx, pose.lHand, limbRad * 1.05, "#fde68a");

  drawPixarCapsuleLimb(ctx, pose.hip, pose.lKnee, limbRad * 0.95, adjustHexColor(baseColor, -20));
  drawPixarCapsuleLimb(ctx, pose.lKnee, pose.lFoot, limbRad * 0.9, adjustHexColor(baseColor, -16));
  // Cute Pixar 3D rounded boot
  drawPixarSphereJoint(ctx, { x: pose.lFoot.x + 4, y: pose.lFoot.y - 2 }, limbRad * 1.25, "#1e293b");

  // Sculpted 3D Torso Capsule
  drawPixarCapsuleLimb(ctx, pose.hip, pose.chest, torsoRad, baseColor);
  ctx.shadowBlur = 0;

  // 3D Shaded Cultural Outfits
  const outfit: OutfitStyle = actor.outfit ?? "none";
  if (outfit !== "none") {
    ctx.save();
    const ch = pose.chest;
    const hp = pose.hip;
    const hemY = Math.max(hp.y + 42, (pose.lKnee.y + pose.rKnee.y) * 0.5 + 18);
    if (outfit === "gulf") {
      const g = ctx.createLinearGradient(hp.x - 22, ch.y, hp.x + 22, hemY);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.55, "#f1f5f9");
      g.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ch.x - 16, ch.y - 5);
      ctx.lineTo(ch.x + 16, ch.y - 5);
      ctx.quadraticCurveTo(hp.x + 26, (ch.y + hemY) * 0.55, hp.x + 23, hemY);
      ctx.lineTo(hp.x - 23, hemY);
      ctx.quadraticCurveTo(hp.x - 26, (ch.y + hemY) * 0.55, ch.x - 16, ch.y - 5);
      ctx.fill();
      ctx.stroke();
      drawPixarCapsuleLimb(ctx, ch, pose.lElbow, limbRad * 1.15, "#f1f5f9");
      drawPixarCapsuleLimb(ctx, ch, pose.rElbow, limbRad * 1.15, "#ffffff");
    } else if (outfit === "european") {
      const g = ctx.createLinearGradient(hp.x - 18, ch.y, hp.x + 18, hp.y + 18);
      g.addColorStop(0, "#334155");
      g.addColorStop(0.6, "#1e293b");
      g.addColorStop(1, "#0f172a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ch.x - 18, ch.y - 5);
      ctx.lineTo(ch.x + 18, ch.y - 5);
      ctx.lineTo(hp.x + 18, hp.y + 18);
      ctx.lineTo(hp.x - 18, hp.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(ch.x - 6, ch.y - 3);
      ctx.lineTo(ch.x + 8, ch.y - 3);
      ctx.lineTo(ch.x + 3, ch.y + 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(ch.x + 2, ch.y + 1);
      ctx.lineTo(ch.x + 6, ch.y + 20);
      ctx.lineTo(ch.x + 2, ch.y + 29);
      ctx.lineTo(ch.x - 1, ch.y + 20);
      ctx.closePath();
      ctx.fill();
      drawPixarCapsuleLimb(ctx, ch, pose.rElbow, limbRad * 1.12, "#334155");
    } else if (outfit === "chinese") {
      const g = ctx.createLinearGradient(hp.x - 20, ch.y, hp.x + 20, hp.y + 28);
      g.addColorStop(0, "#ef4444");
      g.addColorStop(0.55, "#b91c1c");
      g.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ch.x - 17, ch.y - 5);
      ctx.lineTo(ch.x + 17, ch.y - 5);
      ctx.lineTo(hp.x + 22, hp.y + 28);
      ctx.lineTo(hp.x - 22, hp.y + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(hp.x - 17, hp.y - 5, 34, 7);
      drawPixarCapsuleLimb(ctx, ch, pose.rElbow, limbRad * 1.2, "#dc2626");
    } else if (outfit === "african") {
      const g = ctx.createLinearGradient(hp.x - 20, ch.y, hp.x + 20, hp.y + 26);
      g.addColorStop(0, "#10b981");
      g.addColorStop(0.6, "#047857");
      g.addColorStop(1, "#064e3b");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ch.x - 17, ch.y - 5);
      ctx.lineTo(ch.x + 17, ch.y - 5);
      ctx.lineTo(hp.x + 21, hp.y + 25);
      ctx.lineTo(hp.x - 21, hp.y + 25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(ch.x - 8, ch.y);
      ctx.lineTo(ch.x + 8, ch.y);
      ctx.lineTo(ch.x + 2, ch.y + 22);
      ctx.lineTo(ch.x - 2, ch.y + 22);
      ctx.closePath();
      ctx.fill();
      drawPixarCapsuleLimb(ctx, ch, pose.rElbow, limbRad * 1.15, "#10b981");
    }
    ctx.restore();
  }

  // Front leg & front arm in foreground
  drawPixarCapsuleLimb(ctx, pose.hip, pose.rKnee, limbRad, baseColor);
  drawPixarCapsuleLimb(ctx, pose.rKnee, pose.rFoot, limbRad * 0.94, baseColor);
  drawPixarSphereJoint(ctx, { x: pose.rFoot.x + 5, y: pose.rFoot.y - 2 }, limbRad * 1.32, "#334155");

  drawPixarCapsuleLimb(ctx, pose.chest, pose.rElbow, limbRad * 0.95, baseColor);
  drawPixarCapsuleLimb(ctx, pose.rElbow, pose.rHand, limbRad * 0.9, baseColor);
  drawPixarSphereJoint(ctx, pose.rHand, limbRad * 1.12, "#fef3c7");

  // Pixar Sculpted 3D Head with Subsurface Scattering + Glossy Dual-Eye Catchlights
  const hr = 26;
  const headGrad = ctx.createRadialGradient(
    pose.head.x - hr * 0.32,
    pose.head.y - hr * 0.38,
    hr * 0.14,
    pose.head.x,
    pose.head.y,
    hr
  );
  headGrad.addColorStop(0, adjustHexColor(baseColor, 98));
  headGrad.addColorStop(0.58, baseColor);
  headGrad.addColorStop(1, adjustHexColor(baseColor, -82));

  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(pose.head.x, pose.head.y, hr, 0, Math.PI * 2);
  ctx.fill();

  // Warm rim specular crescent on top-left of 3D head
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(pose.head.x, pose.head.y, hr - 2.5, Math.PI * 1.08, Math.PI * 1.55);
  ctx.stroke();
  ctx.restore();

  if (alpha > 0.65) {
    const front = Boolean(pose.faceCamera);
    const gx = (pose.gazeX ?? 0) * 2.1;
    const gy = (pose.gazeY ?? 0) * 1.5;
    const blink = Math.max(0, Math.min(1, pose.blinkAmt ?? 0));
    const browLift = mouthOpen > 0.1 ? Math.min(3.0, mouthOpen * 3.2) : 0;
    ctx.save();
    if (front && pose.headTilt) {
      ctx.translate(pose.head.x, pose.head.y);
      ctx.rotate(pose.headTilt);
      ctx.translate(-pose.head.x, -pose.head.y);
    }

    // Rosy Subsurface Scattering Cheek Blush
    if (front) {
      [-12.5, 12.5].forEach((ox) => {
        ctx.save();
        const blushG = ctx.createRadialGradient(
          pose.head.x + ox,
          pose.head.y + 6.5,
          1,
          pose.head.x + ox,
          pose.head.y + 6.5,
          7.5
        );
        blushG.addColorStop(0, "rgba(251, 113, 133, 0.4)");
        blushG.addColorStop(1, "rgba(251, 113, 133, 0)");
        ctx.fillStyle = blushG;
        ctx.beginPath();
        ctx.arc(pose.head.x + ox, pose.head.y + 6.5, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else {
      ctx.save();
      const blushG = ctx.createRadialGradient(
        pose.head.x + 8,
        pose.head.y + 6,
        1,
        pose.head.x + 8,
        pose.head.y + 6,
        9
      );
      blushG.addColorStop(0, "rgba(251, 113, 133, 0.42)");
      blushG.addColorStop(1, "rgba(251, 113, 133, 0)");
      ctx.fillStyle = blushG;
      ctx.beginPath();
      ctx.arc(pose.head.x + 8, pose.head.y + 6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (actor.headStyle === "visor") {
      const vx = front ? pose.head.x - 13 : pose.head.x;
      const vw = front ? 26 : 22;
      const vg = ctx.createLinearGradient(vx, pose.head.y - 8, vx + vw, pose.head.y + 2);
      vg.addColorStop(0, "#fef08a");
      vg.addColorStop(1, "#f59e0b");
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.roundRect?.(vx, pose.head.y - 8, vw, 10, 5);
      if (!ctx.roundRect) ctx.rect(vx, pose.head.y - 8, vw, 10);
      ctx.fill();
    } else {
      // Big Expressive Glossy Pixar Eye Pair (direct eye contact when front=true)
      const drawPixarEye = (ex: number, ey: number, ew: number, eh: number) => {
        const effEh = Math.max(0.85, eh * (1 - blink * 0.88));
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(ex, ey, ew, effEh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(15,23,42,0.28)";
        ctx.lineWidth = 1;
        ctx.stroke();

        if (blink < 0.7) {
          const ix = front ? ex + gx : ex + 1.2;
          const iy = front ? ey + gy : ey + 0.3;
          const irisR = Math.max(2.0, Math.min(ew, effEh) * 0.68);
          const ig = ctx.createRadialGradient(ix - 0.3, iy - 0.8, 0.5, ix, iy, irisR);
          ig.addColorStop(0, "#38bdf8");
          ig.addColorStop(1, "#0369a1");
          ctx.fillStyle = ig;
          ctx.beginPath();
          ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#090d16";
          ctx.beginPath();
          ctx.arc(ix, iy, Math.max(1.1, irisR * 0.56), 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ix - irisR * 0.3, iy - irisR * 0.36, Math.max(0.95, irisR * 0.34), 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ix + irisR * 0.36, iy + irisR * 0.26, Math.max(0.55, irisR * 0.16), 0, Math.PI * 2);
          ctx.fill();
        }
      };

      const exp = actor.expression;
      const eyeY = pose.head.y - 3;
      const eh =
        exp === "surprised" || exp === "scared"
          ? 7.0
          : exp === "excited"
          ? 6.3
          : exp === "sad"
          ? 4.2
          : 5.4;
      if (front) {
        drawPixarEye(pose.head.x - 8.5, eyeY, exp === "scared" ? 5.3 : 4.8, eh);
        drawPixarEye(pose.head.x + 8.5, eyeY, exp === "scared" ? 5.3 : 4.8, eh);
      } else {
        drawPixarEye(pose.head.x + 4, eyeY, exp === "scared" ? 5.1 : 4.4, eh);
        drawPixarEye(pose.head.x + 14.5, eyeY, exp === "scared" ? 5.5 : 4.9, eh);
      }

      // Expressive Sculpted Eyebrows
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (front) {
        if (exp === "angry" || exp === "determined") {
          ctx.moveTo(pose.head.x - 14, eyeY - 9.8 - browLift * 0.5);
          ctx.lineTo(pose.head.x - 3.2, eyeY - 6.8 - browLift * 0.4);
          ctx.moveTo(pose.head.x + 14, eyeY - 9.8 - browLift * 0.5);
          ctx.lineTo(pose.head.x + 3.2, eyeY - 6.8 - browLift * 0.4);
        } else if (exp === "sad" || exp === "scared") {
          ctx.moveTo(pose.head.x - 14, eyeY - 6.2);
          ctx.lineTo(pose.head.x - 3.2, eyeY - 10.6);
          ctx.moveTo(pose.head.x + 14, eyeY - 6.2);
          ctx.lineTo(pose.head.x + 3.2, eyeY - 10.6);
        } else {
          ctx.moveTo(pose.head.x - 13.8, eyeY - 8.6 - browLift);
          ctx.quadraticCurveTo(pose.head.x - 8.5, eyeY - 12.6 - browLift, pose.head.x - 3, eyeY - 8.6 - browLift);
          ctx.moveTo(pose.head.x + 3, eyeY - 8.6 - browLift);
          ctx.quadraticCurveTo(pose.head.x + 8.5, eyeY - 12.6 - browLift, pose.head.x + 13.8, eyeY - 8.6 - browLift);
        }
      } else if (exp === "angry" || exp === "determined") {
        ctx.moveTo(pose.head.x + 1, eyeY - 9.8);
        ctx.lineTo(pose.head.x + 18, eyeY - 5.2);
      } else if (exp === "sad" || exp === "scared") {
        ctx.moveTo(pose.head.x + 1, eyeY - 5.6);
        ctx.quadraticCurveTo(pose.head.x + 9, eyeY - 8.5, pose.head.x + 18, eyeY - 10.2);
      } else if (exp === "curious") {
        ctx.moveTo(pose.head.x + 1, eyeY - 7.5);
        ctx.quadraticCurveTo(pose.head.x + 5, eyeY - 12.8, pose.head.x + 9, eyeY - 8.5);
        ctx.moveTo(pose.head.x + 11, eyeY - 8.2);
        ctx.lineTo(pose.head.x + 18, eyeY - 7.8);
      } else {
        ctx.moveTo(pose.head.x + 1, eyeY - 8.5);
        ctx.quadraticCurveTo(pose.head.x + 9, eyeY - 12.5, pose.head.x + 18, eyeY - 8);
      }
      ctx.stroke();

      // Expressive Pixar Mouth / Lip-Sync
      const mx = front ? pose.head.x : pose.head.x + 10.5;
      if (mouthOpen > 0.08) {
        ctx.fillStyle = "#450a0a";
        ctx.beginPath();
        ctx.ellipse(mx, pose.head.y + 10, 6.2, Math.max(2, mouthOpen * 6.4), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.ellipse(mx, pose.head.y + 12, 3.6, Math.max(1, mouthOpen * 2.4), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (exp === "happy" || exp === "excited" || exp === "calm") {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(
          front ? pose.head.x : pose.head.x + 9.5,
          pose.head.y + 7,
          exp === "excited" ? 7.6 : 6.8,
          0.1 * Math.PI,
          0.88 * Math.PI
        );
        ctx.stroke();
      } else if (exp === "sad" || exp === "scared" || exp === "angry") {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.arc(front ? pose.head.x : pose.head.x + 9.5, pose.head.y + 15.5, 6.0, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (exp === "surprised") {
        ctx.fillStyle = "#450a0a";
        ctx.beginPath();
        ctx.ellipse(mx, pose.head.y + 10, 4.2, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(mx - 5, pose.head.y + 10);
        ctx.lineTo(mx + 5, pose.head.y + (exp === "curious" ? 8.5 : 10));
        ctx.stroke();
      }
    }
    ctx.restore();

    // Volumetric 3D Headgear / Cultural Headwear
    if (actor.headStyle === "ninja") {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(pose.head.x - hr - 1, pose.head.y - 14, hr * 2 + 2, 7);
      ctx.beginPath();
      ctx.moveTo(pose.head.x - hr, pose.head.y - 10);
      ctx.lineTo(pose.head.x - hr - 24, pose.head.y - 18);
      ctx.lineTo(pose.head.x - hr - 18, pose.head.y - 3);
      ctx.closePath();
      ctx.fill();
    } else if (actor.headStyle === "cap") {
      const cg = ctx.createRadialGradient(pose.head.x - 6, pose.head.y - 18, 2, pose.head.x, pose.head.y - 10, hr + 4);
      cg.addColorStop(0, "#fde047");
      cg.addColorStop(1, "#d97706");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(pose.head.x, pose.head.y - 8, hr + 1, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(pose.head.x + 2, pose.head.y - 12, hr + 13, 6);
    } else if (actor.headStyle === "crown") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(pose.head.x - 18, pose.head.y - hr + 2);
      ctx.lineTo(pose.head.x - 20, pose.head.y - hr - 17);
      ctx.lineTo(pose.head.x - 7, pose.head.y - hr - 6);
      ctx.lineTo(pose.head.x, pose.head.y - hr - 22);
      ctx.lineTo(pose.head.x + 7, pose.head.y - hr - 6);
      ctx.lineTo(pose.head.x + 20, pose.head.y - hr - 17);
      ctx.lineTo(pose.head.x + 18, pose.head.y - hr + 2);
      ctx.closePath();
      ctx.fill();
    } else if (outfit === "gulf") {
      const sg = ctx.createLinearGradient(pose.head.x - 24, pose.head.y - 26, pose.head.x + 10, pose.head.y + 34);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = sg;
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pose.head.x - 2, pose.head.y - 5, hr + 4, Math.PI * 0.9, Math.PI * 2.02);
      ctx.lineTo(pose.head.x + 2, pose.head.y - 14);
      ctx.lineTo(pose.head.x - 20, pose.head.y + 36);
      ctx.lineTo(pose.head.x - 30, pose.head.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#090d16";
      ctx.beginPath();
      ctx.roundRect?.(pose.head.x - hr - 1, pose.head.y - hr + 1, hr * 2 - 2, 7.5, 4);
      if (!ctx.roundRect) ctx.rect(pose.head.x - hr - 1, pose.head.y - hr + 1, hr * 2 - 2, 7.5);
      ctx.fill();
    } else if (outfit === "european") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(pose.head.x - hr - 7, pose.head.y - 16, hr * 2 + 14, 5.5);
      ctx.fillRect(pose.head.x - 15, pose.head.y - 32, 30, 17);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(pose.head.x - 15, pose.head.y - 19, 30, 3);
    } else if (outfit === "chinese") {
      ctx.fillStyle = "#991b1b";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pose.head.x, pose.head.y - 12, hr, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(pose.head.x, pose.head.y - hr - 12, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit === "african") {
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect?.(pose.head.x - 18, pose.head.y - hr - 8, 36, 15, 6);
      if (!ctx.roundRect) ctx.rect(pose.head.x - 18, pose.head.y - hr - 8, 36, 15);
      ctx.fill();
      ctx.stroke();
    }
    drawArchetypeProps(ctx, actor, pose, hr);
  }

  ctx.restore();
}

export function renderStickmanFrame(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  durationSec: number;
  background: BackgroundTheme;
  setting?: SceneSetting;
  atmosphere?: AtmosphereKind;
  props?: StoryPropItem[];
  cameraMove: CameraMoveKind;
  fx: MotionFxFlags;
  text: MotionTextLayer;
  actors: StickmanActor[];
  captionText?: string;
  sceneBadge?: string;
  storyObjects?: OpusStoryObject[];
  isRtl?: boolean;
  transitionFade?: number;
  voiceTimeSec?: number;
  wordTimings?: WordTiming[];
  isSpeaking?: boolean;
  renderMode?: StylizedRenderMode;
  pixarMood?: PixarLightingMood;
  journalistConfig?: JournalistOverlayConfig;
}) {
  const {
    ctx,
    width,
    height,
    durationSec,
    background,
    setting = "none",
    atmosphere = "none",
    props = [],
    storyObjects = [],
    cameraMove,
    fx,
    text,
    actors,
    captionText,
    sceneBadge,
    isRtl,
    transitionFade,
    voiceTimeSec,
    wordTimings,
    isSpeaking,
    renderMode = "stickman",
    pixarMood = "golden_toybox",
    journalistConfig,
  } = opts;
  const isPixar = renderMode === "pixar";
  const isStylized2D =
    renderMode === "pixar_2d" ||
    renderMode === "ghibli" ||
    renderMode === "lego" ||
    isExtendedStyle(renderMode);
  const isLightStylizedBg =
    renderMode === "pixar_2d" ||
    renderMode === "ghibli" ||
    renderMode === "lego"
      ? true
      : isExtendedStyle(renderMode)
      ? getStylizedStudioMeta(renderMode).isLightBg
      : background === "whiteboard" || background === "storybook_sky";
  const pixarMeta =
    PIXAR_LIGHTING_MOODS.find((m) => m.id === pixarMood) ?? PIXAR_LIGHTING_MOODS[0];
  const rawT = Number.isFinite(opts.tNorm) ? opts.tNorm : 0;
  const tNorm = Math.max(0, Math.min(1, rawT));
  const speakingNow = Boolean(isSpeaking);
  const accentColor = isPixar ? text.accentColor || pixarMeta.accentColor : text.accentColor || "#22d3ee";
  ctx.save();

  // 1. Background
  if (isStylized2D && background !== "green_screen") {
    drawStylizedBackdrop({
      ctx,
      width,
      height,
      tNorm,
      renderMode: renderMode as StylizedStudioStyle,
      accentColor,
    });
  } else if (background === "dark_neon") {
    const g = ctx.createRadialGradient(width * 0.5, height * 0.45, 40, width * 0.5, height * 0.5, width * 0.72);
    g.addColorStop(0, "#18233a");
    g.addColorStop(1, "#080c15");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  } else if (background === "whiteboard") {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = 0; y < height; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  } else if (background === "chalkboard") {
    ctx.fillStyle = "#17332b";
    ctx.fillRect(0, 0, width, height);
  } else if (background === "sunset") {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, "#312e81");
    g.addColorStop(0.55, "#db2777");
    g.addColorStop(1, "#f59e0b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.62, Math.min(width, height) * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (background === "cyber_grid") {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, "#0b0820");
    g.addColorStop(1, "#2e1065");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.25)";
    ctx.lineWidth = 1.5;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + i * 40, height * 0.55);
      ctx.lineTo(width * 0.5 + i * 160, height);
      ctx.stroke();
    }
    for (let r = 0; r < 8; r++) {
      const yy = height * 0.55 + Math.pow(r / 7, 1.5) * height * 0.45;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(width, yy);
      ctx.stroke();
    }
  } else if (background === "storybook_sky") {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, "#38bdf8");
    g.addColorStop(0.62, "#bae6fd");
    g.addColorStop(0.63, "#86efac");
    g.addColorStop(1, "#22c55e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    // Warm sun & soft drifting clouds
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(width * 0.84, height * 0.2, Math.min(width, height) * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    const cShift = (tNorm * 40) % 120;
    [
      { x: width * 0.16 + cShift * 0.3, y: height * 0.18, s: 1.0 },
      { x: width * 0.52 - cShift * 0.25, y: height * 0.24, s: 0.8 },
    ].forEach((cl) => {
      ctx.beginPath();
      ctx.arc(cl.x, cl.y, 26 * cl.s, 0, Math.PI * 2);
      ctx.arc(cl.x + 28 * cl.s, cl.y - 8 * cl.s, 32 * cl.s, 0, Math.PI * 2);
      ctx.arc(cl.x + 56 * cl.s, cl.y, 24 * cl.s, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.fillStyle = "#00b140";
    ctx.fillRect(0, 0, width, height);
  }

  // 1b. Pixar 3D Key Light & Back artistic lighting FX
  if (isPixar && background !== "green_screen") {
    const keyGrad = ctx.createRadialGradient(
      width * 0.16,
      height * 0.14,
      10,
      width * 0.28,
      height * 0.34,
      width * 0.92
    );
    keyGrad.addColorStop(0, pixarMeta.keyColor);
    keyGrad.addColorStop(0.55, pixarMeta.rimColor);
    keyGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = keyGrad;
    ctx.fillRect(0, 0, width, height);
  }
  drawArtisticFxBack({
    ctx,
    width,
    height,
    tNorm,
    background,
    accentColor,
    godRays: fx.godRays || isPixar,
    bokeh: fx.bokeh || isPixar,
  });

  // 2. Astra 6.3 Cinematic Camera Rig (cubic ease-in-out + micro handheld breath)
  ctx.save();
  const easeT = tNorm < 0.5 ? 4 * tNorm * tNorm * tNorm : 1 - Math.pow(-2 * tNorm + 2, 3) / 2;
  let camZoom = 1;
  let camX = 0;
  let camY = 0;
  let camRot = 0;
  if (cameraMove === "zoom_in") {
    camZoom = 1 + easeT * 0.16;
  } else if (cameraMove === "dolly_out") {
    camZoom = 1.18 - easeT * 0.18;
  } else if (cameraMove === "pan_lr") {
    camX = (0.5 - easeT) * width * 0.09;
    camZoom = 1.07;
  } else if (cameraMove === "drift_up") {
    camY = (0.5 - easeT) * height * 0.08;
    camZoom = 1.08;
  } else if (cameraMove === "orbit_sway") {
    camX = Math.sin(tNorm * Math.PI * 2) * width * 0.032;
    camY = Math.cos(tNorm * Math.PI * 2) * height * 0.015;
    camZoom = 1.05 + Math.sin(tNorm * Math.PI) * 0.04;
    camRot = Math.sin(tNorm * Math.PI * 2) * 0.01;
  } else if (cameraMove === "whip_pan") {
    const wp = tNorm < 0.2 ? Math.pow(1 - tNorm / 0.2, 2) : 0;
    camX = wp * width * 0.18 + (0.5 - easeT) * width * 0.04;
    camZoom = 1.08 + wp * 0.04;
  } else if (cameraMove === "dramatic_tilt") {
    camRot = (0.5 - easeT) * 0.045;
    camZoom = 1.08 + easeT * 0.06;
  } else if (cameraMove === "shake") {
    camX = Math.sin(tNorm * 95) * 5.2;
    camY = Math.cos(tNorm * 82) * 4.0;
    camRot = Math.sin(tNorm * 65) * 0.008;
  } else if (cameraMove === "follow" && actors[0]) {
    const ax = actors[0].startX + (actors[0].endX - actors[0].startX) * easeT;
    camX = (0.5 - ax) * width * 0.26;
    camZoom = 1.06;
  } else {
    // Subtle organic cinema breathing even on "static"
    camZoom = 1.015 + Math.sin(tNorm * Math.PI) * 0.018;
  }

  // 2a. Multi-Cam broadcast framing when Journalist Studio camera angle is active
  if (journalistConfig?.enabled && journalistConfig.camAngle && journalistConfig.camAngle !== "wide") {
    const a0 = actors[0];
    const a1 = actors[1] ?? a0;
    if (journalistConfig.camAngle === "anchor_cu" && a0) {
      const targetX = a0.startX + (a0.endX - a0.startX) * easeT;
      camZoom *= 1.32;
      camX += (0.5 - targetX) * width * 0.92;
      camY += height * 0.1;
    } else if (journalistConfig.camAngle === "guest_cu" && a1) {
      const targetX = a1.startX + (a1.endX - a1.startX) * easeT;
      camZoom *= 1.32;
      camX += (0.5 - targetX) * width * 0.92;
      camY += height * 0.1;
    } else if (journalistConfig.camAngle === "over_shoulder") {
      camZoom *= 1.18;
      camX += isRtl ? -width * 0.08 : width * 0.08;
      camY += height * 0.05;
      camRot += isRtl ? 0.014 : -0.014;
    }
  }

  ctx.translate(width * 0.5 + camX, height * 0.5 + camY);
  if (Math.abs(camRot) > 0.0001) ctx.rotate(camRot);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-width * 0.5, -height * 0.5);

  const baseFloorY = actors[0] ? actors[0].groundY * height : height * 0.8;

  // 2b. Topic-matched parallax environment setting (palette-adapted to locked video style)
  drawSceneSetting({
    ctx,
    width,
    height,
    floorY: baseFloorY,
    tNorm,
    setting,
    background: isStylized2D ? "storybook_sky" : background,
    accentColor,
  });

  // 2c. Journalist Studio Broadcast Set (LED newsroom wall, interview lounge, press wall, live audience arches)
  if (journalistConfig?.enabled && background !== "green_screen") {
    drawJournalistBackdropAndSet({
      ctx,
      width,
      height,
      floorY: baseFloorY,
      tNorm,
      config: journalistConfig,
      accentColor,
    });
  }

  // 3. Speed lines FX
  if (fx.speedLines) {
    ctx.save();
    ctx.strokeStyle =
      background === "whiteboard" || background === "storybook_sky"
        ? "rgba(15,23,42,0.14)"
        : "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + tNorm * 0.4;
      const r0 = Math.min(width, height) * (0.34 + ((i * 7) % 10) * 0.015);
      const r1 = Math.max(width, height) * 0.85;
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + Math.cos(ang) * r0, height * 0.52 + Math.sin(ang) * r0);
      ctx.lineTo(width * 0.5 + Math.cos(ang) * r1, height * 0.52 + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Ground Line, Stylized Floor & Optional Parkour Platforms
  if (background !== "green_screen") {
    if (isStylized2D) {
      drawStylizedFloor({
        ctx,
        width,
        height,
        floorY: baseFloorY,
        tNorm,
        renderMode: renderMode as StylizedStudioStyle,
      });
    } else {
      ctx.strokeStyle =
        background === "whiteboard" || background === "storybook_sky"
          ? "rgba(15,23,42,0.32)"
          : "rgba(148,163,184,0.32)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, baseFloorY + 4);
      ctx.lineTo(width + 40, baseFloorY + 4);
      ctx.stroke();
    }
  }
  if (fx.platforms) {
    const platColors = ["#22d3ee", "#e879f9", "#f59e0b"];
    [0.18, 0.5, 0.82].forEach((px, i) => {
      const pw = width * 0.24;
      ctx.fillStyle = platColors[i % platColors.length];
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px * width - pw * 0.5, baseFloorY + 6 - (i === 1 ? 18 : 0), pw, 14);
      ctx.globalAlpha = 1;
    });
  }

  // 4b. Specular Ground Sheen & Dynamic Dual-Layer Grounded Contact Shadows
  if (background !== "green_screen") {
    if (!isLightStylizedBg && !isStylized2D) {
      ctx.save();
      const sheen = ctx.createLinearGradient(0, baseFloorY, 0, height);
      sheen.addColorStop(0, `${accentColor || "#38bdf8"}1c`);
      sheen.addColorStop(0.28, "rgba(15, 23, 42, 0.26)");
      sheen.addColorStop(1, "rgba(2, 6, 23, 0.65)");
      ctx.fillStyle = sheen;
      ctx.fillRect(-40, baseFloorY + 4, width + 80, height - baseFloorY + 40);
      ctx.restore();
    }

    ctx.save();
    actors.forEach((actor) => {
      const isTraveler = actor.action === "walk" || actor.action === "run" || actor.action === "jump";
      const moveP = isTraveler ? easeT : Math.min(1, easeT * 0.35);
      const ax = (actor.startX + (actor.endX - actor.startX) * moveP) * width;
      const ay = actor.groundY * height + 4;
      const airLift = actor.action === "jump" ? Math.sin(tNorm * Math.PI) : 0;
      const airScale = Math.max(0.45, 1 - airLift * 0.48);
      const sw = Math.max(18, 36 * actor.scale * (Math.min(width, height) / 560) * airScale);
      const sh = Math.max(5, 8.5 * actor.scale * (Math.min(width, height) / 560) * airScale);
      // Soft outer penumbra shadow
      ctx.fillStyle =
        background === "whiteboard" || background === "storybook_sky"
          ? `rgba(15, 23, 42, ${0.1 * airScale})`
          : `rgba(0, 0, 0, ${0.24 * airScale})`;
      ctx.beginPath();
      ctx.ellipse(ax, ay, sw * 1.45, sh * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();
      // Crisp inner ambient occlusion core
      ctx.fillStyle =
        background === "whiteboard" || background === "storybook_sky"
          ? `rgba(15, 23, 42, ${0.2 * airScale})`
          : `rgba(0, 0, 0, ${0.42 * airScale})`;
      ctx.beginPath();
      ctx.ellipse(ax, ay, sw * 0.85, sh * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 4c. Topic-matched animated story props / objects
  if (props && props.length > 0 && background !== "green_screen") {
    props.forEach((prop) => {
      drawStoryProp({
        ctx,
        prop,
        width,
        height,
        tNorm,
        accentColor,
      });
    });
  }

  // 4d. Library Story Objects (2,000+ Scholar/Celebrity Portraits, Flags, Vegetables/Fruits/Foods, Body, Tools, Cars, Places & AI Custom Topic Icons)
  if (storyObjects && storyObjects.length > 0 && background !== "green_screen") {
    const visibleObjs = storyObjects.slice(0, 4);
    const palette: OpusThemePalette = isLightStylizedBg
      ? {
          ...OPUS_THEMES.warm_alabaster,
          accent: accentColor || OPUS_THEMES.warm_alabaster.accent,
        }
      : {
          ...OPUS_THEMES.claude_obsidian,
          accent: accentColor || OPUS_THEMES.claude_obsidian.accent,
          secondaryAccent: "#38bdf8",
          accentSoft: "rgba(56, 189, 248, 0.16)",
        };
    const isPortraitAspect = height > width;
    const baseSize = Math.max(54, Math.min(width, height) * (isPortraitAspect ? 0.135 : 0.145));
    const slots = isPortraitAspect
      ? [
          { x: 0.2, y: 0.26 },
          { x: 0.8, y: 0.26 },
          { x: 0.2, y: 0.42 },
          { x: 0.8, y: 0.42 },
        ]
      : [
          { x: 0.125, y: 0.34 },
          { x: 0.875, y: 0.34 },
          { x: 0.255, y: 0.41 },
          { x: 0.745, y: 0.41 },
        ];

    visibleObjs.forEach((obj, idx) => {
      const startAt = Math.max(0, Math.min(0.65, obj.appearAtNorm ?? idx * 0.12));
      const localP = Math.max(0, Math.min(1, (tNorm - startAt) / 0.14));
      if (localP <= 0.01) return;
      // Smooth spring overshoot entrance
      const easeScale =
        localP < 1
          ? 0.5 + 0.5 * (1 - Math.pow(1 - localP, 3)) + Math.sin(localP * Math.PI) * 0.08
          : 1;
      const bobY = Math.sin(tNorm * Math.PI * 2 + idx * 1.4) * 5;
      const slot = slots[idx % slots.length];
      const cx = slot.x * width;
      const cy = slot.y * height + bobY;
      const cardR = baseSize * 0.62;

      ctx.save();
      ctx.globalAlpha = Math.min(1, localP * 1.35);
      ctx.translate(cx, cy);
      ctx.scale(easeScale, easeScale);

      // Astra 6.3 Glassmorphic Medallion with subtle glowing dual ring
      ctx.fillStyle = isLightStylizedBg
        ? "rgba(255, 253, 248, 0.94)"
        : "rgba(10, 17, 34, 0.86)";
      ctx.strokeStyle =
        obj.visualKind === "person" || obj.portraitUrl
          ? palette.accent
          : isLightStylizedBg
          ? "rgba(15, 23, 42, 0.16)"
          : "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = obj.visualKind === "person" || obj.portraitUrl ? 3 : 1.8;
      ctx.shadowColor =
        obj.visualKind === "person" || obj.portraitUrl
          ? `${palette.accent}55`
          : "rgba(0, 0, 0, 0.34)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(-cardR, -cardR, cardR * 2, cardR * 2, obj.visualKind === "person" ? cardR : 20);
      } else {
        ctx.arc(0, 0, cardR, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.stroke();

      // Subtle orbiting highlight arc around focal portraits & AI icons
      if (obj.visualKind === "person" || obj.visualKind === "custom_icon") {
        const arcA = tNorm * Math.PI * 2 + idx * 1.1;
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 2;
        ctx.globalAlpha = Math.min(1, localP * 0.72);
        ctx.beginPath();
        ctx.arc(0, 0, cardR + 5, arcA, arcA + 1.15);
        ctx.stroke();
        ctx.globalAlpha = Math.min(1, localP * 1.35);
      }

      // Render real portrait / flag / domain item / custom AI icon / Opus vector icon
      drawStoryObjectVisual(ctx, obj, 0, 0, baseSize * 0.86, palette);

      // Crisp short label pill underneath
      const label = (obj.label || "").trim().slice(0, 20);
      if (label) {
        const fontSize = Math.max(10, Math.round(baseSize * 0.165));
        ctx.font = `600 ${fontSize}px "IBM Plex Sans Arabic", "Inter", system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const tw = ctx.measureText(label).width;
        const pw = Math.min(cardR * 2.35, tw + 14);
        const ph = fontSize + 8;
        const py = cardR + ph * 0.5 + 4;
        ctx.fillStyle = isLightStylizedBg
          ? "rgba(15, 23, 42, 0.82)"
          : "rgba(2, 6, 23, 0.86)";
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, ph * 0.5);
        } else {
          ctx.rect(-pw * 0.5, py - ph * 0.5, pw, ph);
        }
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(label, 0, py + 0.5, pw - 8);
      }

      ctx.restore();
    });
  }

  // 5. Shockwave & Slash Arc FX behind/around impact center
  if (fx.shockwave) {
    const pulse = ((tNorm * 2.2) % 1 + 1) % 1;
    const rad = Math.max(1, 24 + pulse * Math.min(width, height) * 0.34);
    ctx.save();
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = Math.max(0, (1 - pulse) * 0.78);
    ctx.lineWidth = Math.max(0.5, 5 * (1 - pulse) + 1.5);
    ctx.beginPath();
    ctx.arc(width * 0.5, baseFloorY - 90, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (fx.slashArc) {
    ctx.save();
    const arcAng = tNorm * Math.PI * 2;
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(width * 0.5, baseFloorY - 88, 72, arcAng - 0.8, arcAng + 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Floating particles / confetti
  if (fx.particles) {
    const pColors = ["#22d3ee", "#f59e0b", "#fb7185", "#a3e635", "#f8fafc"];
    for (let i = 0; i < 32; i++) {
      const px = (((i * 97) % 100) / 100) * width + Math.sin(tNorm * 6 + i) * 26;
      const py = ((((i * 61) % 100) / 100) + tNorm * (0.4 + (i % 3) * 0.2)) % 1 * height;
      ctx.fillStyle = pColors[i % pColors.length];
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(px, py, 2.5 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 7. Stickman Cast (with synchronized WordBoundary lip-sync, Hero Energy Aura, Onion Skin trails)
  const unitScale = Math.min(width, height) / 560;
  const captionWords = captionText && captionText.trim() ? captionText.trim().split(/\s+/) : [];
  const { activeWordIdx, mouthOpen: lipMouthOpen } = computeLipSyncAndWordIndex({
    words: captionWords,
    wordTimings,
    voiceTimeSec,
    tNorm,
    speakingNow,
  });
  const mouthPulse = lipMouthOpen;
  actors.forEach((rawActor, actorIdx) => {
    const isJournalistAnchor = Boolean(
      journalistConfig?.enabled && (actorIdx === 0 || rawActor.archetype === "journalist")
    );
    const isNonStudioAction =
      rawActor.action === "jump" ||
      rawActor.action === "run" ||
      rawActor.action === "walk" ||
      rawActor.action === "celebrate" ||
      rawActor.action === "kick" ||
      rawActor.action === "hero_landing" ||
      rawActor.action === "dance" ||
      rawActor.action === "climb_reach" ||
      rawActor.action === "scared_recoil";
    const effectiveAction: StickmanAction =
      isJournalistAnchor && isNonStudioAction
        ? journalistConfig?.format === "field_report"
          ? "interview"
          : "present"
        : rawActor.action;
    const actor: StickmanActor =
      effectiveAction !== rawActor.action || isJournalistAnchor
        ? {
            ...rawActor,
            action: effectiveAction,
            ...(isJournalistAnchor ? { endX: rawActor.startX } : {}),
          }
        : rawActor;

    const phase = tNorm * durationSec * 4.2 + actorIdx * 0.85;
    const isTraveler = actor.action === "walk" || actor.action === "run" || actor.action === "jump";
    const moveP = isTraveler ? easeT : Math.min(1, easeT * 0.35);
    const xPos = isJournalistAnchor
      ? actor.startX * width
      : (actor.startX + (actor.endX - actor.startX) * moveP) * width;
    const yPos = actor.groundY * height;

    if (fx.energyAura && actorIdx === 0 && background !== "green_screen") {
      ctx.save();
      const auraR = Math.max(40, 118 * actor.scale * unitScale * (0.94 + 0.08 * Math.sin(tNorm * Math.PI * 6)));
      const auraY = yPos - 76 * actor.scale * unitScale;
      const ag = ctx.createRadialGradient(xPos, auraY, 8, xPos, auraY, auraR);
      ag.addColorStop(0, `${actor.color || accentColor}55`);
      ag.addColorStop(0.55, `${accentColor}22`);
      ag.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(xPos, auraY, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (fx.onionSkin && !isPixar) {
      for (const ghost of [0.06, 0.03]) {
        const gt = Math.max(0, tNorm - ghost);
        const ge = gt < 0.5 ? 4 * gt * gt * gt : 1 - Math.pow(-2 * gt + 2, 3) / 2;
        const gx = (actor.startX + (actor.endX - actor.startX) * (isTraveler ? ge : Math.min(1, ge * 0.35))) * width;
        const gPose = solvePose(actor.action, gt * durationSec * 4.2 + actorIdx * 0.85, gt, actor.expression);
        drawSingleStickman(ctx, actor, gPose, gx, yPos, ghost === 0.06 ? 0.16 : 0.3, unitScale, 0);
      }
    }

    const faceCamera = shouldActorFaceCamera(actor, actorIdx, journalistConfig);
    const actorMouth =
      actorIdx === 0 || actor.action === "talk" || actor.action === "present" || actor.action === "interview"
        ? mouthPulse
        : 0;
    const pose = solvePose(actor.action, phase, tNorm, actor.expression, actorMouth, faceCamera);
    if (isPixar) {
      drawPixarStickman(
        ctx,
        actor,
        pose,
        xPos,
        yPos,
        1,
        unitScale,
        actorMouth,
        pixarMood
      );
    } else if (renderMode === "pixar_2d") {
      drawPixar2DCharacter(ctx, actor, pose, xPos, yPos, 1, unitScale, actorMouth);
    } else if (renderMode === "ghibli") {
      drawGhibliCharacter(ctx, actor, pose, xPos, yPos, 1, unitScale, actorMouth);
    } else if (renderMode === "lego") {
      drawLegoCharacter(ctx, actor, pose, xPos, yPos, 1, unitScale, actorMouth);
    } else if (isExtendedStyle(renderMode)) {
      drawExtendedCharacter(ctx, renderMode, actor, pose, xPos, yPos, 1, unitScale, actorMouth);
    } else {
      drawSingleStickman(
        ctx,
        actor,
        pose,
        xPos,
        yPos,
        1,
        unitScale,
        actorMouth
      );
    }
    // Render archetype accessories (scientist glasses, doctor stethoscope, engineer helmet, mic, cane, book, etc.) on ALL 32 stylized renderers too
    if (
      isStylized2D &&
      ((actor.archetype && actor.archetype !== "standard") || actor.action === "read_study")
    ) {
      ctx.save();
      ctx.translate(xPos, yPos);
      const sc = actor.scale * unitScale;
      ctx.scale(faceCamera ? sc : actor.facingRight ? sc : -sc, sc);
      if (pose.spinRad !== 0) {
        ctx.translate(pose.hip.x, pose.hip.y);
        ctx.rotate(pose.spinRad);
        ctx.translate(-pose.hip.x, -pose.hip.y);
      }
      drawArchetypeProps(ctx, actor, pose, 22);
      ctx.restore();
    }
  });

  // 7b. Atmospheric particles/weather in world space
  if (atmosphere !== "none" && background !== "green_screen") {
    drawAtmosphere({
      ctx,
      width,
      height,
      tNorm,
      atmosphere,
      accentColor,
    });
  }

  // Restore camera transform so front FX, titles, badges, and subtitles stay frame-locked
  ctx.restore();

  // 7c. Foreground stylized & cinematic FX (lens flare, vignette, optional letterbox bars)
  if (background !== "green_screen") {
    if (isStylized2D) {
      drawStylizedForeground({
        ctx,
        width,
        height,
        tNorm,
        renderMode: renderMode as StylizedStudioStyle,
      });
    }
    drawArtisticFxFront({
      ctx,
      width,
      height,
      tNorm,
      accentColor,
      lensFlare: fx.lensFlare || isPixar,
      vignette: fx.vignette ?? isPixar,
      cinematicBars: fx.cinematicBars,
    });
  }

  // 8. Kinetic Motion Graphics Title Layer
  if (text.enabled && (text.headline.trim() || text.subtitle.trim())) {
    ctx.save();
    const anchorY =
      text.position === "top"
        ? height * 0.16
        : text.position === "center"
        ? height * 0.42
        : height * 0.88;

    let offsetY = 0;
    let alpha = 1;
    let scaleText = 1;
    let displayHead = text.headline;

    if (text.animation === "slide_up") {
      const e = Math.min(1, tNorm * 3.5);
      offsetY = (1 - Math.pow(1 - e, 3)) * 38;
      alpha = e;
    } else if (text.animation === "pop_bounce") {
      const e = Math.min(1, tNorm * 3.5);
      scaleText = e < 0.7 ? (e / 0.7) * 1.15 : 1.15 - ((e - 0.7) / 0.3) * 0.15;
    } else if (text.animation === "typewriter") {
      const chars = Math.max(1, Math.round(Math.min(1, tNorm * 2.4) * text.headline.length));
      displayHead = text.headline.slice(0, chars);
    } else if (text.animation === "neon_glitch") {
      const jitter = Math.sin(tNorm * 80) > 0.88 ? 6 : 0;
      ctx.shadowColor = text.accentColor;
      ctx.shadowBlur = 22;
      if (jitter) offsetY = jitter * 0.4;
    }

    ctx.globalAlpha = alpha;
    ctx.translate(width * 0.5, anchorY + offsetY);
    ctx.scale(scaleText, scaleText);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const headSize = Math.round(Math.min(width, height) * 0.088);
    ctx.font = `900 ${headSize}px system-ui, -apple-system, sans-serif`;
    if (text.animation !== "neon_glitch") {
      ctx.shadowColor = isLightStylizedBg ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
    }
    ctx.fillStyle = isLightStylizedBg ? "#0f172a" : "#ffffff";
    ctx.fillText(displayHead, 0, 0);
    ctx.shadowOffsetY = 0;

    if (text.subtitle.trim()) {
      ctx.shadowBlur = 0;
      const subSize = Math.round(headSize * 0.34);
      ctx.font = `700 ${subSize}px ui-monospace, monospace`;
      ctx.fillStyle = text.accentColor;
      ctx.fillText(text.subtitle, 0, headSize * 0.72);
    }

    ctx.restore();
  }

  const drawRoundedRectPath = (x: number, y: number, w: number, h: number, r: number) => {
    const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, w, h, rr);
    } else {
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    }
  };

  // 8b. Journalist Studio Foreground Desk/Podium/Audience & Broadcast TV HUD
  if (journalistConfig?.enabled && background !== "green_screen") {
    drawJournalistForegroundAndBroadcastHud({
      ctx,
      width,
      height,
      floorY: baseFloorY,
      tNorm,
      config: journalistConfig,
      accentColor,
      isRtl: Boolean(isRtl),
      captionActive: Boolean(captionText && captionText.trim()),
    });
  }

  // 9. Optional Story Scene Badge & Bottom Narration Subtitles (outside camera shake)
  if (sceneBadge && sceneBadge.trim() && !journalistConfig?.enabled) {
    ctx.save();
    ctx.direction = isRtl ? "rtl" : "ltr";
    const badgeFont = Math.max(14, Math.round(Math.min(width, height) * 0.026));
    ctx.font = `700 ${badgeFont}px ui-monospace, system-ui, sans-serif`;
    const padX = 16;
    const tw = ctx.measureText(sceneBadge).width;
    const bx = isRtl ? width - tw - padX * 2 - 24 : 24;
    const by = 22;
    const bh = badgeFont + 16;
    ctx.fillStyle = "rgba(8, 12, 21, 0.72)";
    ctx.strokeStyle = text.accentColor || "#22d3ee";
    ctx.lineWidth = 2;
    drawRoundedRectPath(bx, by, tw + padX * 2, bh, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sceneBadge, bx + (tw + padX * 2) * 0.5, by + bh * 0.5);
    ctx.restore();
  }

  if (captionText && captionText.trim() && captionWords.length > 0) {
    ctx.save();
    ctx.direction = isRtl ? "rtl" : "ltr";
    const capFont = Math.max(16, Math.round(Math.min(width, height) * 0.036));
    ctx.font = `600 ${capFont}px system-ui, -apple-system, sans-serif`;
    const maxLineW = width * 0.8;
    const words = captionWords;

    const lines: Array<{ words: Array<{ w: string; idx: number }>; width: number }> = [];
    let currentWords: Array<{ w: string; idx: number }> = [];
    let currentText = "";
    words.forEach((w, idx) => {
      const test = currentText ? `${currentText} ${w}` : w;
      if (ctx.measureText(test).width > maxLineW && currentWords.length > 0) {
        lines.push({ words: currentWords, width: ctx.measureText(currentText).width });
        currentWords = [{ w, idx }];
        currentText = w;
      } else {
        currentWords.push({ w, idx });
        currentText = test;
      }
    });
    if (currentWords.length > 0) {
      lines.push({ words: currentWords, width: ctx.measureText(currentText).width });
    }
    const shownLines = lines.slice(0, 3);
    const lineH = capFont * 1.42;
    const wavePad = speakingNow ? 26 : 0;
    const boxW = Math.min(
      width * 0.92,
      Math.max(...shownLines.map((l) => l.width)) + 54 + wavePad
    );
    const boxH = shownLines.length * lineH + 22;
    const bx = (width - boxW) * 0.5;
    const tickerOffset =
      journalistConfig?.enabled && journalistConfig.showTicker
        ? Math.max(32, Math.round(height * 0.056))
        : 0;
    const by = height - boxH - Math.max(20, height * 0.045) - tickerOffset;

    ctx.fillStyle = "rgba(8, 12, 21, 0.84)";
    ctx.strokeStyle = speakingNow ? text.accentColor || "#22d3ee" : "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = speakingNow ? 2 : 1.5;
    drawRoundedRectPath(bx, by, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();

    // Subtle animated audio waveform bars on side while speaking
    if (speakingNow) {
      const wx = isRtl ? bx + boxW - 22 : bx + 14;
      const wy = by + boxH * 0.5;
      ctx.fillStyle = text.accentColor || "#22d3ee";
      for (let b = 0; b < 3; b++) {
        const bh = 6 + 12 * Math.abs(Math.sin((voiceTimeSec ?? tNorm * durationSec) * 16 + b * 1.3));
        drawRoundedRectPath(wx + b * 5, wy - bh * 0.5, 3, bh, 2);
        ctx.fill();
      }
    }

    const spaceW = ctx.measureText(" ").width;
    ctx.textBaseline = "middle";
    ctx.textAlign = isRtl ? "right" : "left";
    shownLines.forEach((line, lIdx) => {
      const ly = by + 11 + lineH * (lIdx + 0.5);
      const centerOffset = speakingNow ? (isRtl ? -wavePad * 0.35 : wavePad * 0.35) : 0;
      let cursorX = isRtl
        ? width * 0.5 + line.width * 0.5 + centerOffset
        : width * 0.5 - line.width * 0.5 + centerOffset;
      line.words.forEach((item) => {
        const ww = ctx.measureText(item.w).width;
        const isCurrent = item.idx === activeWordIdx;
        const isSpoken = activeWordIdx >= 0 && item.idx < activeWordIdx;
        if (isCurrent) {
          ctx.save();
          ctx.fillStyle = text.accentColor || "#22d3ee";
          ctx.globalAlpha = 0.28;
          const px = isRtl ? cursorX - ww - 4 : cursorX - 4;
          drawRoundedRectPath(px, ly - capFont * 0.62, ww + 8, capFont * 1.24, 6);
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = text.accentColor || "#fde047";
        } else if (isSpoken) {
          ctx.fillStyle = "#f8fafc";
        } else {
          ctx.fillStyle = activeWordIdx >= 0 ? "rgba(226, 232, 240, 0.72)" : "#f8fafc";
        }
        ctx.fillText(item.w, cursorX, ly);
        cursorX += isRtl ? -(ww + spaceW) : ww + spaceW;
      });
    });
    ctx.restore();
  }

  // 10. Optional crossfade overlay for seamless scene transitions
  if (typeof transitionFade === "number" && transitionFade > 0.005) {
    ctx.save();
    ctx.fillStyle = `rgba(6, 9, 16, ${Math.max(0, Math.min(1, transitionFade))})`;
    ctx.fillRect(-width, -height, width * 3, height * 3);
    ctx.restore();
  }

  ctx.restore();
}
