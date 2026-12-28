import type { AtmosphereKind, OutfitStyle, SceneSetting, StoryPropKind } from "./stickmanArt";

export type PixarLightingMood =
  | "golden_toybox"
  | "inside_pastel"
  | "coco_fiesta"
  | "up_sky"
  | "soul_jazz";

export type PixarAspect = "16:9" | "9:16" | "1:1";

export type PixarCharacterArchetype =
  | "hero_kid"
  | "explorer"
  | "elder_mentor"
  | "cute_robot"
  | "fox_companion";

export type PixarAction =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "wave"
  | "talk"
  | "celebrate"
  | "look_around"
  | "point"
  | "think"
  | "sad_slump"
  | "scared_recoil";

export type PixarExpression =
  | "happy"
  | "excited"
  | "sad"
  | "scared"
  | "angry"
  | "surprised"
  | "determined"
  | "curious"
  | "calm";

export const PIXAR_EXPRESSIONS: Array<{ id: PixarExpression; ar: string; en: string }> = [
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

export type PixarCameraMove =
  | "dolly_in"
  | "orbit_gentle"
  | "pan_sweep"
  | "crane_up"
  | "static";

export type PixarStoryLanguage = "ar" | "en" | "fr" | "es" | "tr" | "de";
export type PixarStoryTone = "cinematic" | "educational" | "comedy" | "dramatic" | "kids";

export interface PixarWordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

export type PixarCharacterHairStyle =
  | "short_tousled"
  | "long_flowing"
  | "curly_crown"
  | "classic_bob"
  | "hero_sweep"
  | "noble_bun"
  | "wizard_locks";

export type PixarCharacterAccessory =
  | "none"
  | "glasses"
  | "crown"
  | "explorer_hat"
  | "wizard_hat"
  | "backpack"
  | "wings"
  | "cape"
  | "lantern_staff"
  | "headphones";

export type PixarWorldBeautyLevel = "clean" | "rich" | "fantastical";

export type PixarEnvironmentLandmark =
  | "auto"
  | "fountain"
  | "waterfall"
  | "crystal_arch"
  | "market_bazaar"
  | "observatory"
  | "bridge"
  | "lighthouse"
  | "garden_gazebo";

export interface PixarEnvironmentDesign {
  skyTopHex: string;
  skyHorizonHex: string;
  fogHex: string;
  groundHex: string;
  hillColorHex: string;
  accentGlowHex: string;
  flowerTintHex?: string;
  celestialBody: "sun" | "moon" | "dual_moons" | "aurora" | "none";
  waterFeature: "none" | "pond" | "stream";
  cloudDensity: number;
  lushness: PixarWorldBeautyLevel;
  heroLandmark: PixarEnvironmentLandmark;
}

export type PixarCustom3DShape =
  | "sphere"
  | "box"
  | "cylinder"
  | "cone"
  | "torus"
  | "octahedron"
  | "capsule"
  | "dodecahedron"
  | "ring";

export interface PixarCustom3DPart {
  shape: PixarCustom3DShape;
  pos: [number, number, number];
  rot?: [number, number, number];
  scale: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

export interface PixarCustom3DObject {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  rotationY?: number;
  floatBob?: boolean;
  spinSpeed?: number;
  parts: PixarCustom3DPart[];
}

export interface PixarCharacterActor {
  id: string;
  characterId?: string;
  name: string;
  archetype: PixarCharacterArchetype;
  primaryColor: string;
  secondaryColor: string;
  skinTone: string;
  hairColor: string;
  eyeColor?: string;
  hairStyle?: PixarCharacterHairStyle;
  accessory?: PixarCharacterAccessory;
  capeColor?: string;
  outfit: OutfitStyle;
  scale: number;
  startX: number; // -3.6 .. 3.6 world units
  endX: number;
  zPos: number; // -1.8 .. 1.8
  facingRight: boolean;
  faceCamera?: boolean;
  action: PixarAction;
  expression: PixarExpression;
  hasMicProp?: boolean;
  roleBadge?: "press" | "science" | "royal" | "none";
}

export interface PixarWorldProp {
  id: string;
  kind: StoryPropKind;
  x: number; // -4.5 .. 4.5
  z: number; // -4.5 .. 2.5
  scale: number;
  rotationY?: number;
}

export type PixarPhysicsPreset =
  | "standard"
  | "bouncy_playground"
  | "domino_cascade"
  | "celebration_drop"
  | "zero_g_float"
  | "storm_wind";

export type PixarPhysicsBodyKind =
  | "ball"
  | "toy_cube"
  | "star_orb"
  | "lantern"
  | "gift_box"
  | "domino";

export interface PixarPhysicsConfig {
  enabled: boolean;
  preset: PixarPhysicsPreset;
  gravity: number; // m/s^2 (0..22)
  restitution: number; // bounciness 0..0.95
  windX: number; // -8..8 lateral wind acceleration
  squashIntensity: number; // 0..1.5 character squash & stretch multiplier
}

export const DEFAULT_PIXAR_PHYSICS: PixarPhysicsConfig = {
  enabled: true,
  preset: "bouncy_playground",
  gravity: 9.8,
  restitution: 0.74,
  windX: 0.8,
  squashIntensity: 1.0,
};

export const PIXAR_PHYSICS_PRESETS: Array<{
  id: PixarPhysicsPreset;
  ar: string;
  en: string;
  gravity: number;
  restitution: number;
  windX: number;
  squashIntensity: number;
}> = [
  {
    id: "bouncy_playground",
    ar: "ألعاب بيكسار المرنة (كرات ومكعبات)",
    en: "Bouncy Pixar Toybox",
    gravity: 9.8,
    restitution: 0.82,
    windX: 0.4,
    squashIntensity: 1.15,
  },
  {
    id: "celebration_drop",
    ar: "إسقاط هدايا ونجوم احتفالية",
    en: "Celebration Gift & Star Drop",
    gravity: 8.6,
    restitution: 0.76,
    windX: 1.2,
    squashIntensity: 1.2,
  },
  {
    id: "domino_cascade",
    ar: "تساقط قطع الدومينو والاصطدام",
    en: "Domino Cascade & Collisions",
    gravity: 11.5,
    restitution: 0.45,
    windX: 0.0,
    squashIntensity: 0.9,
  },
  {
    id: "storm_wind",
    ar: "عاصفة ورياح قوية مع تطاير",
    en: "Storm Wind & Gust Physics",
    gravity: 10.2,
    restitution: 0.65,
    windX: 5.5,
    squashIntensity: 1.05,
  },
  {
    id: "zero_g_float",
    ar: "انعدام الجاذبية الفضائية (Zero-G)",
    en: "Zero-G Floating Space",
    gravity: 0.35,
    restitution: 0.9,
    windX: 0.9,
    squashIntensity: 0.75,
  },
  {
    id: "standard",
    ar: "فيزياء واقعية متوازنة (أرضية)",
    en: "Realistic Earth Gravity",
    gravity: 9.8,
    restitution: 0.58,
    windX: 0.2,
    squashIntensity: 0.85,
  },
];

export interface PixarStoryScene {
  id: string;
  sceneNumber: number;
  headline: string;
  narration: string;
  durationSec: number;
  audioDurationSec?: number;
  audioLeadInSec?: number;
  emotion?: PixarExpression;
  setting: SceneSetting;
  atmosphere: AtmosphereKind;
  lightingMood: PixarLightingMood;
  cameraMove: PixarCameraMove;
  physics?: PixarPhysicsConfig;
  environmentDesign?: PixarEnvironmentDesign;
  customObjects?: PixarCustom3DObject[];
  actors: PixarCharacterActor[];
  props: PixarWorldProp[];
  wordTimings?: PixarWordTiming[];
}

export interface PixarCharacterBibleEntry {
  id: string;
  name: string;
  role: "hero" | "companion" | "mentor" | "rival";
  archetype: PixarCharacterArchetype;
  primaryColor: string;
  secondaryColor: string;
  skinTone: string;
  hairColor: string;
  eyeColor?: string;
  hairStyle?: PixarCharacterHairStyle;
  accessory?: PixarCharacterAccessory;
  capeColor?: string;
  outfit: OutfitStyle;
  scale: number;
}

export interface PixarStoryScript {
  storyTitle: string;
  summary: string;
  sourceSummary?: string;
  aspect: PixarAspect;
  outputLang?: PixarStoryLanguage;
  lightingMood: PixarLightingMood;
  targetDurationSec?: number;
  usedModel?: string;
  characterBible: PixarCharacterBibleEntry[];
  scenes: PixarStoryScene[];
}

export interface PixarStudioPreset {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  lightingMood: PixarLightingMood;
  setting: SceneSetting;
  atmosphere: AtmosphereKind;
  cameraMove: PixarCameraMove;
  physics?: PixarPhysicsConfig;
  environmentDesign?: PixarEnvironmentDesign;
  customObjects?: PixarCustom3DObject[];
  durationSec: number;
  headlineAr: string;
  headlineEn: string;
  subtitleAr: string;
  subtitleEn: string;
  actors: PixarCharacterActor[];
  props: PixarWorldProp[];
}

export const PIXAR_MOOD_CONFIGS: Array<{
  id: PixarLightingMood;
  ar: string;
  en: string;
  swatch: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  keyHex: number;
  keyIntensity: number;
  rimHex: number;
  rimIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  accentColor: string;
}> = [
  {
    id: "golden_toybox",
    ar: "دفء بيكسار الذهبي (Toybox)",
    en: "Golden Toybox Warmth",
    swatch: "#f59e0b",
    skyTop: "#1d3557",
    skyBottom: "#f4a261",
    fogColor: "#c78b5e",
    keyHex: 0xffe5b4,
    keyIntensity: 2.35,
    rimHex: 0x7dd3fc,
    rimIntensity: 1.15,
    hemiSkyHex: 0xffeedd,
    hemiGroundHex: 0x4a3525,
    accentColor: "#fbbf24",
  },
  {
    id: "up_sky",
    ar: "سماء المغامرات المشرقة (Up Sky)",
    en: "Sunlit Adventure Sky",
    swatch: "#38bdf8",
    skyTop: "#0284c7",
    skyBottom: "#bae6fd",
    fogColor: "#93c5fd",
    keyHex: 0xfff8dc,
    keyIntensity: 2.5,
    rimHex: 0xbae6fd,
    rimIntensity: 1.0,
    hemiSkyHex: 0xe0f2fe,
    hemiGroundHex: 0x3b5c3b,
    accentColor: "#38bdf8",
  },
  {
    id: "inside_pastel",
    ar: "أستوديو باستيل حالم (Pastel)",
    en: "Pastel Dream Studio",
    swatch: "#c084fc",
    skyTop: "#3b0764",
    skyBottom: "#a855f7",
    fogColor: "#6d28d9",
    keyHex: 0xfde4cf,
    keyIntensity: 2.1,
    rimHex: 0xf472b6,
    rimIntensity: 1.4,
    hemiSkyHex: 0xf3e8ff,
    hemiGroundHex: 0x2e1065,
    accentColor: "#e879f9",
  },
  {
    id: "coco_fiesta",
    ar: "فوانيس دافئة وساحرة (Fiesta)",
    en: "Lantern Fiesta Glow",
    swatch: "#fb7185",
    skyTop: "#1e1b4b",
    skyBottom: "#9d174d",
    fogColor: "#4c1d4b",
    keyHex: 0xfdba74,
    keyIntensity: 2.25,
    rimHex: 0x818cf8,
    rimIntensity: 1.35,
    hemiSkyHex: 0xffedd5,
    hemiGroundHex: 0x27173a,
    accentColor: "#fb923c",
  },
  {
    id: "soul_jazz",
    ar: "إضاءة سينمائية زرقاء وذهبية (Soul)",
    en: "Blue-Gold Cinema",
    swatch: "#22d3ee",
    skyTop: "#090d16",
    skyBottom: "#1e3a5f",
    fogColor: "#0f1e36",
    keyHex: 0x7dd3fc,
    keyIntensity: 2.0,
    rimHex: 0xfacc15,
    rimIntensity: 1.5,
    hemiSkyHex: 0x93c5fd,
    hemiGroundHex: 0x0f172a,
    accentColor: "#22d3ee",
  },
];

export const PIXAR_ARCHETYPES: Array<{
  id: PixarCharacterArchetype;
  ar: string;
  en: string;
}> = [
  { id: "hero_kid", ar: "بطل أنيميشن (شاب)", en: "Pixar Hero Kid" },
  { id: "explorer", ar: "مستكشف مغامر", en: "Adventurer Explorer" },
  { id: "elder_mentor", ar: "حكيم / مرشد", en: "Wise Elder Mentor" },
  { id: "cute_robot", ar: "روبوت بيكسار لطيف", en: "Cute Pixar Robot" },
  { id: "fox_companion", ar: "رفيق ثعلب 3D لطيف", en: "Cute 3D Fox Buddy" },
];

export const PIXAR_HAIR_STYLES: Array<{
  id: PixarCharacterHairStyle;
  ar: string;
  en: string;
}> = [
  { id: "hero_sweep", ar: "تسريحة بطل أنيقة", en: "Hero Sweep" },
  { id: "long_flowing", ar: "شعر طويل متموج", en: "Long Flowing" },
  { id: "curly_crown", ar: "شعر مجعد كثيف", en: "Curly Crown" },
  { id: "classic_bob", ar: "قصة بوب ناعمة", en: "Classic Bob" },
  { id: "noble_bun", ar: "كعكة ملكية أنيقة", en: "Noble Bun" },
  { id: "short_tousled", ar: "شعر قصير حيوي", en: "Short Tousled" },
  { id: "wizard_locks", ar: "شعر حكيم طويل", en: "Sage Locks" },
];

export const PIXAR_ACCESSORIES: Array<{
  id: PixarCharacterAccessory;
  ar: string;
  en: string;
}> = [
  { id: "none", ar: "بدون إكسسوار", en: "None" },
  { id: "cape", ar: "وشاح بطل متطاير", en: "Flowing Cape" },
  { id: "crown", ar: "تاج ملكي ذهبي", en: "Golden Crown" },
  { id: "glasses", ar: "نظارات أنيقة", en: "Round Glasses" },
  { id: "explorer_hat", ar: "قبعة مستكشف", en: "Explorer Hat" },
  { id: "wizard_hat", ar: "قبعة ساحر نجوم", en: "Star Wizard Hat" },
  { id: "wings", ar: "أجنحة متلألئة", en: "Glowing Wings" },
  { id: "backpack", ar: "حقيبة مغامر", en: "Explorer Backpack" },
  { id: "lantern_staff", ar: "عصا الفانوس المضيء", en: "Lantern Staff" },
  { id: "headphones", ar: "سماعات عصرية", en: "Studio Headphones" },
];

export const PIXAR_ACTIONS: Array<{ id: PixarAction; ar: string; en: string }> = [
  { id: "walk", ar: "مشي طبيعي", en: "Walk" },
  { id: "run", ar: "جري سريع", en: "Run" },
  { id: "jump", ar: "قفزة مرحة", en: "Joyful Jump" },
  { id: "wave", ar: "تلويح ترحيبي", en: "Friendly Wave" },
  { id: "talk", ar: "حوار وتعابير", en: "Expressive Talk" },
  { id: "celebrate", ar: "احتفال وفرح", en: "Celebrate" },
  { id: "look_around", ar: "تأمل واستكشاف", en: "Look Around" },
  { id: "point", ar: "إشارة نحو الهدف", en: "Point Ahead" },
  { id: "think", ar: "تفكير وتأمل", en: "Think" },
  { id: "sad_slump", ar: "انحناء وحزن", en: "Sad Slump" },
  { id: "scared_recoil", ar: "تراجع وخوف", en: "Scared Recoil" },
  { id: "idle", ar: "وقوف هادئ", en: "Gentle Idle" },
];

export const PIXAR_CAMERA_MOVES: Array<{ id: PixarCameraMove; ar: string; en: string }> = [
  { id: "orbit_gentle", ar: "دوران سينمائي ناعم", en: "Gentle Orbit" },
  { id: "dolly_in", ar: "اقتراب درامي (Dolly)", en: "Dolly In" },
  { id: "pan_sweep", ar: "مسح أفقي واسع", en: "Pan Sweep" },
  { id: "crane_up", ar: "رافعة سينمائية", en: "Crane Lift" },
  { id: "static", ar: "كاميرا ثابتة", en: "Static Framing" },
];

export const PIXAR_STUDIO_PRESETS: PixarStudioPreset[] = [
  {
    id: "gulf_heritage",
    nameAr: "رحلة الضيافة الخليجية والمسجد",
    nameEn: "Gulf Courtyard & Mosque Dawn",
    descAr: "شخصية ثلاثية الأبعاد بزي خليجي مع روبوت لطيف أمام مسجد بضوء ذهبي",
    descEn: "3D sculpted Gulf hero & cute robot buddy at a golden-hour mosque courtyard",
    lightingMood: "golden_toybox",
    setting: "mosque",
    atmosphere: "dust",
    cameraMove: "orbit_gentle",
    physics: {
      enabled: true,
      preset: "bouncy_playground",
      gravity: 9.8,
      restitution: 0.78,
      windX: 0.8,
      squashIntensity: 1.1,
    },
    durationSec: 7,
    headlineAr: "صباح النور والأمل",
    headlineEn: "A Golden Morning Promise",
    subtitleAr: "استوديو بيكسار ثلاثي الأبعاد • إضاءة دافئة وشخصيات مجسمة",
    subtitleEn: "Pixar 3D Studio • Volumetric Glow & Sculpted Cast",
    actors: [
      {
        id: "px-1",
        name: "راشد",
        archetype: "hero_kid",
        primaryColor: "#f8fafc",
        secondaryColor: "#d97706",
        skinTone: "#e0a97d",
        hairColor: "#1e1b18",
        outfit: "gulf",
        scale: 1.05,
        startX: -1.6,
        endX: 0.4,
        zPos: 0.3,
        facingRight: true,
        action: "walk",
        expression: "happy",
      },
      {
        id: "px-2",
        name: "نور بوت",
        archetype: "cute_robot",
        primaryColor: "#f8fafc",
        secondaryColor: "#38bdf8",
        skinTone: "#f8fafc",
        hairColor: "#38bdf8",
        outfit: "none",
        scale: 0.85,
        startX: 1.8,
        endX: 1.3,
        zPos: -0.2,
        facingRight: false,
        action: "wave",
        expression: "curious",
      },
    ],
    props: [
      { id: "p-1", kind: "palm", x: -3.2, z: -2.2, scale: 1.05 },
      { id: "p-2", kind: "car", x: 3.1, z: -1.3, scale: 0.95, rotationY: -0.5 },
    ],
  },
  {
    id: "cozy_home_story",
    nameAr: "دفء المنزل والمستكشف الصغير",
    nameEn: "Cozy Living Room Wonder",
    descAr: "مغامر ثلاثي الأبعاد ورفيقه الثعلب داخل غرفة معيشة دافئة مضاءة بمصباح",
    descEn: "3D explorer & fox companion inside a warmly lit Pixar living room",
    lightingMood: "coco_fiesta",
    setting: "home_inside",
    atmosphere: "fireflies",
    cameraMove: "dolly_in",
    physics: {
      enabled: true,
      preset: "celebration_drop",
      gravity: 8.8,
      restitution: 0.74,
      windX: 0.15,
      squashIntensity: 1.15,
    },
    durationSec: 7,
    headlineAr: "حكاية قبل المغامرة",
    headlineEn: "Before the Great Journey",
    subtitleAr: "مشهد داخلي ثلاثي الأبعاد بإضاءة مصباح دافئة",
    subtitleEn: "Indoor 3D Scene with Warm Practical Lamp Light",
    actors: [
      {
        id: "px-3",
        name: "ليان",
        archetype: "explorer",
        primaryColor: "#fb7185",
        secondaryColor: "#fbbf24",
        skinTone: "#f1c29b",
        hairColor: "#4a2c18",
        outfit: "none",
        scale: 1.0,
        startX: -1.2,
        endX: -0.3,
        zPos: 0.4,
        facingRight: true,
        action: "talk",
        expression: "happy",
      },
      {
        id: "px-4",
        name: "روبي",
        archetype: "fox_companion",
        primaryColor: "#ea580c",
        secondaryColor: "#fff7ed",
        skinTone: "#fff7ed",
        hairColor: "#ea580c",
        outfit: "none",
        scale: 0.95,
        startX: 1.2,
        endX: 0.9,
        zPos: 0.5,
        facingRight: false,
        action: "jump",
        expression: "excited",
      },
    ],
    props: [{ id: "p-3", kind: "book", x: 0.2, z: 0.9, scale: 1.0 }],
  },
  {
    id: "space_orbit_buddy",
    nameAr: "بعثة الفضاء والروبوت الودود",
    nameEn: "Cosmic Orbit & Robot Buddy",
    descAr: "بطل أنيميشن ثلاثي الأبعاد وروبوت لامع على كوكب متوهج تحت السديم الأزرق",
    descEn: "Glossy 3D Pixar hero & cute robot under glowing cosmic rim lighting",
    lightingMood: "soul_jazz",
    setting: "space",
    atmosphere: "stars",
    cameraMove: "crane_up",
    physics: {
      enabled: true,
      preset: "zero_g_float",
      gravity: 0.35,
      restitution: 0.9,
      windX: 0.9,
      squashIntensity: 0.85,
    },
    durationSec: 7,
    headlineAr: "ما وراء النجوم",
    headlineEn: "Beyond the Starlight",
    subtitleAr: "إضاءة سينمائية زرقاء وذهبية ثلاثية الأبعاد",
    subtitleEn: "Blue-Gold Rim Lit 3D Pixar Space Tale",
    actors: [
      {
        id: "px-5",
        name: "آدم",
        archetype: "hero_kid",
        primaryColor: "#0ea5e9",
        secondaryColor: "#facc15",
        skinTone: "#eab38f",
        hairColor: "#27272a",
        outfit: "none",
        scale: 1.0,
        startX: -1.4,
        endX: 0.0,
        zPos: 0.2,
        facingRight: true,
        action: "celebrate",
        expression: "determined",
      },
      {
        id: "px-6",
        name: "إيفا",
        archetype: "cute_robot",
        primaryColor: "#e2e8f0",
        secondaryColor: "#22d3ee",
        skinTone: "#e2e8f0",
        hairColor: "#22d3ee",
        outfit: "none",
        scale: 0.95,
        startX: 1.5,
        endX: 1.2,
        zPos: 0.1,
        facingRight: false,
        action: "jump",
        expression: "happy",
      },
    ],
    props: [{ id: "p-4", kind: "rocket", x: -3.0, z: -2.4, scale: 1.1 }],
  },
];
