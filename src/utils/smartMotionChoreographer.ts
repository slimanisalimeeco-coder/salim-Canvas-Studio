import type {
  ComicCharacterRole,
  ComicEmotionId,
  ComicPoseId,
  ComicPropId,
  ComicScene,
  ComicSettingId,
  ComicSfxId,
  SceneMotionConfig,
  SceneMotionSyncAxes,
} from "./comicStudioTypes";

export const DEFAULT_SYNC_AXES: SceneMotionSyncAxes = {
  topic: true,
  emotion: true,
  character: true,
  props: true,
  setting: true,
};

export function createDefaultMotionConfig(
  enabled = true,
  syncByOverrides?: Partial<SceneMotionSyncAxes>,
  mode: SceneMotionConfig["mode"] = "auto"
): SceneMotionConfig {
  return {
    enabled,
    mode,
    syncBy: {
      ...DEFAULT_SYNC_AXES,
      ...(syncByOverrides || {}),
    },
  };
}

export function mapRawEmotionToComicEmotion(raw?: string, textHint?: string): ComicEmotionId {
  const s = `${raw || ""} ${textHint || ""}`.toLowerCase();
  if (/(angry|furious|rage|mad|غضب|غاضب|تحد|صدام|ثائر|معركة)/.test(s)) return "angry";
  if (/(shock|gasp|surpris|wow|panic|afraid|fear|scared|صدمة|ذهول|مفاجأ|رعب|خوف|فجأة)/.test(s)) {
    return "shocked";
  }
  if (/(sad|grief|cry|lonely|sorrow|tragic|defeat|حزن|حزين|ألم|دموع|وداع|خسارة|انكسار)/.test(s)) {
    return "sad";
  }
  if (/(curious|wonder|mystery|investigat|think|analyz|question|فضول|لغز|تحقيق|بحث|اكتشاف|تساؤل|تفكير)/.test(s)) {
    return "curious";
  }
  if (/(happy|joy|laugh|smile|fun|party|celebrat|سعادة|فرح|مرح|احتفال|ضحك|ابتسام|نجاح|انتصار)/.test(s)) {
    return "happy";
  }
  if (/(excit|hype|thrill|energ|action|fast|race|حماس|إثارة|انطلاق|سرعة|سباق|مغامرة)/.test(s)) {
    return "excited";
  }
  if (/(calm|peace|serene|gentle|quiet|relax|هدوء|سكينة|سلام|تأمل|راحة)/.test(s)) return "calm";
  if (/(determin|focus|serious|resolut|courage|عزيمة|إصرار|تركيز|شجاعة|ثبات)/.test(s)) return "determined";
  return "heroic";
}

export interface SmartMotionInput {
  headline?: string;
  narration?: string;
  dialogue?: string;
  rawEmotion?: string;
  emotion?: ComicEmotionId;
  character: ComicCharacterRole;
  secondCharacter?: ComicCharacterRole | "none";
  props?: ComicPropId[];
  settingId: ComicSettingId;
  syncBy?: Partial<SceneMotionSyncAxes>;
  sceneIndex?: number;
}

export interface SmartMotionResult {
  pose: ComicPoseId;
  secondPose: ComicPoseId;
  emotion: ComicEmotionId;
  cameraZoom: number;
  sfxSuggestion: ComicSfxId;
  reasonAr: string;
  reasonEn: string;
}

function addScore(scores: Map<ComicPoseId, number>, pose: ComicPoseId, weight: number) {
  scores.set(pose, (scores.get(pose) || 0) + weight);
}

const ALL_POSES: ComicPoseId[] = [
  "hero_stance",
  "dash",
  "punch",
  "jump",
  "point",
  "think",
  "shock",
  "wave",
  "celebrate",
  "sad_slump",
  "examine",
  "guard",
  "dance",
  "present",
];

export function resolveSmartSceneMotion(input: SmartMotionInput): SmartMotionResult {
  const axes: SceneMotionSyncAxes = {
    ...DEFAULT_SYNC_AXES,
    ...(input.syncBy || {}),
  };

  const fullText = `${input.headline || ""} ${input.narration || ""} ${input.dialogue || ""}`.toLowerCase();
  const resolvedEmotion: ComicEmotionId =
    input.emotion || mapRawEmotionToComicEmotion(input.rawEmotion, axes.topic ? fullText : undefined);

  const scores = new Map<ComicPoseId, number>();
  ALL_POSES.forEach((p) => scores.set(p, 0));

  const reasonsAr: string[] = [];
  const reasonsEn: string[] = [];

  // 1. Axis: Topic / Narration & Headline
  if (axes.topic && fullText.trim()) {
    if (/(فوز|انتصار|نجاح|مبروك|تتويج|بطولة|إنجاز|victory|win|won|triumph|champion|award|celebrat)/.test(fullText)) {
      addScore(scores, "celebrate", 4.5);
      addScore(scores, "jump", 2.0);
      reasonsAr.push("الموضوع (انتصار)");
      reasonsEn.push("Topic (victory)");
    }
    if (/(حزن|خسارة|ألم|دموع|فشل|مأساة|وداع|وحيد|sad|loss|defeat|grief|cry|tragic|broken)/.test(fullText)) {
      addScore(scores, "sad_slump", 4.8);
      addScore(scores, "think", 1.8);
      reasonsAr.push("الموضوع (تأثر)");
      reasonsEn.push("Topic (somber)");
    }
    if (/(تحقيق|لغز|دليل|بحث|فحص|علم|تجربة|مختبر|اكتشف|معلومات|مجهري|clue|mystery|investigat|science|research|discover|analyz|evidence)/.test(fullText)) {
      addScore(scores, "examine", 4.2);
      addScore(scores, "think", 2.2);
      addScore(scores, "point", 1.6);
      reasonsAr.push("الموضوع (تحقيق/علم)");
      reasonsEn.push("Topic (science/clue)");
    }
    if (/(دفاع|احترس|خطر|تهديد|حماية|حصن|كمين|ظلام|عاصفة|protect|guard|shield|danger|threat|ambush|defend)/.test(fullText)) {
      addScore(scores, "guard", 4.0);
      addScore(scores, "shock", 1.5);
      reasonsAr.push("الموضوع (دفاع/خطر)");
      reasonsEn.push("Topic (defense)");
    }
    if (/(رقص|أغنية|حفلة|موسيقى|مهرجان|غناء|إيقاع|dance|music|party|song|rhythm|festival)/.test(fullText)) {
      addScore(scores, "dance", 4.5);
      addScore(scores, "celebrate", 2.0);
      reasonsAr.push("الموضوع (إيقاع/مرح)");
      reasonsEn.push("Topic (rhythm)");
    }
    if (/(أهلاً|مرحباً|اليوم|تقرير|نشرة|قصة|لنتعرف|حكاية|أولاً|شاهد|welcome|today|report|story|explain|present|introduce)/.test(fullText)) {
      addScore(scores, "present", 3.6);
      addScore(scores, "wave", 2.2);
      addScore(scores, "point", 1.8);
      reasonsAr.push("الموضوع (تقديم/سرد)");
      reasonsEn.push("Topic (narration)");
    }
    if (/(انطلاق|سرعة|مطاردة|هروب|سباق|ركض|عاجل|سريع|dash|chase|race|speed|run|escape|rush)/.test(fullText)) {
      addScore(scores, "dash", 4.0);
      addScore(scores, "jump", 1.8);
      reasonsAr.push("الموضوع (حركة سريعة)");
      reasonsEn.push("Topic (action speed)");
    }
    if (/(قفز|طيران|تحليق|سماء|فضاء|صعود|قمة|jump|leap|fly|soar|sky|space|orbit)/.test(fullText)) {
      addScore(scores, "jump", 4.0);
      reasonsAr.push("الموضوع (قفز/تحليق)");
      reasonsEn.push("Topic (leap/flight)");
    }
    if (/(ضربة|صدام|قوة|معركة|قتال|انفجار|تحطيم|punch|fight|smash|battle|clash|boom|power)/.test(fullText)) {
      addScore(scores, "punch", 4.2);
      addScore(scores, "guard", 1.5);
      reasonsAr.push("الموضوع (مواجهة)");
      reasonsEn.push("Topic (clash)");
    }
    if (/(صدمة|مفاجأة|مستحيل|فجأة|ذهول|لا يصدق|shock|sudden|surpris|impossible|gasp|omg)/.test(fullText)) {
      addScore(scores, "shock", 4.4);
      reasonsAr.push("الموضوع (مفاجأة)");
      reasonsEn.push("Topic (twist)");
    }
    if (/(لماذا|كيف|تأمل|سؤال|فكرة|حكمة|تخيل|why|how|think|wonder|idea|ponder)/.test(fullText)) {
      addScore(scores, "think", 3.6);
      reasonsAr.push("الموضوع (تفكير)");
      reasonsEn.push("Topic (thought)");
    }
    if (/(انظر|هناك|الحقيقة|السبب|بوضوح|هنا|look|reveal|truth|behold|notice)/.test(fullText)) {
      addScore(scores, "point", 3.5);
      reasonsAr.push("الموضوع (إشارة/كشف)");
      reasonsEn.push("Topic (reveal)");
    }
  }

  // 2. Axis: Emotion
  if (axes.emotion) {
    reasonsAr.push("المشاعر");
    reasonsEn.push("Emotion");
    switch (resolvedEmotion) {
      case "heroic":
        addScore(scores, "hero_stance", 3.4);
        addScore(scores, "present", 1.6);
        addScore(scores, "guard", 1.4);
        break;
      case "excited":
        addScore(scores, "jump", 2.8);
        addScore(scores, "celebrate", 2.6);
        addScore(scores, "dash", 2.4);
        break;
      case "happy":
        addScore(scores, "celebrate", 3.0);
        addScore(scores, "dance", 2.6);
        addScore(scores, "wave", 2.4);
        break;
      case "curious":
        addScore(scores, "examine", 3.4);
        addScore(scores, "think", 2.6);
        addScore(scores, "point", 1.8);
        break;
      case "shocked":
        addScore(scores, "shock", 4.2);
        addScore(scores, "guard", 1.5);
        break;
      case "angry":
        addScore(scores, "punch", 3.8);
        addScore(scores, "guard", 2.4);
        addScore(scores, "dash", 1.8);
        break;
      case "sad":
        addScore(scores, "sad_slump", 4.5);
        addScore(scores, "think", 1.6);
        break;
      case "calm":
        addScore(scores, "present", 2.8);
        addScore(scores, "think", 2.2);
        addScore(scores, "wave", 1.6);
        break;
      case "determined":
        addScore(scores, "hero_stance", 2.6);
        addScore(scores, "dash", 2.4);
        addScore(scores, "guard", 2.2);
        break;
    }
  }

  // 3. Axis: Character Role
  if (axes.character) {
    reasonsAr.push("الشخصية");
    reasonsEn.push("Character");
    switch (input.character) {
      case "detective_noir":
      case "kid_detective":
        addScore(scores, "examine", 2.8);
        addScore(scores, "think", 2.0);
        addScore(scores, "point", 1.5);
        break;
      case "speedster":
      case "chase_mouse":
      case "clever_bunny":
      case "web_crawler":
      case "plumber_hero":
        addScore(scores, "dash", 2.5);
        addScore(scores, "jump", 2.4);
        break;
      case "gamma_titan":
      case "slayer_samurai":
      case "soul_reaper":
      case "dark_knight":
      case "ninja_shadow":
      case "villain_boss":
      case "mecha_bot":
      case "armor_tech":
        addScore(scores, "punch", 2.2);
        addScore(scores, "guard", 2.4);
        addScore(scores, "hero_stance", 1.8);
        break;
      case "hoop_star":
        addScore(scores, "jump", 2.8);
        addScore(scores, "celebrate", 1.8);
        addScore(scores, "dash", 1.6);
        break;
      case "bow_kitten":
      case "glam_icon":
      case "fairy_princess":
      case "cat_sidekick":
      case "vintage_mouse":
      case "blue_cat_toon":
      case "comedy_gent":
      case "kid_spark":
      case "school_girl_retro":
        addScore(scores, "dance", 2.3);
        addScore(scores, "wave", 2.1);
        addScore(scores, "celebrate", 2.0);
        break;
      case "reporter_host":
        addScore(scores, "present", 3.0);
        addScore(scores, "point", 2.0);
        break;
      default:
        addScore(scores, "hero_stance", 2.2);
        addScore(scores, "present", 1.4);
        break;
    }
  }

  // 4. Axis: Props / Tools
  if (axes.props && input.props && input.props.length > 0) {
    reasonsAr.push("الأدوات");
    reasonsEn.push("Props");
    for (const prop of input.props) {
      if (
        prop === "katana_flame" ||
        prop === "soul_blade" ||
        prop === "giant_mallet" ||
        prop === "acme_anvil" ||
        prop === "gamma_barrel"
      ) {
        addScore(scores, "punch", 2.1);
        addScore(scores, "guard", 1.9);
      } else if (prop === "shield_star" || prop === "bat_beacon" || prop === "spider_web") {
        addScore(scores, "guard", 2.3);
        addScore(scores, "hero_stance", 1.7);
      } else if (
        prop === "magnifying_glass" ||
        prop === "bow_tie_gadget" ||
        prop === "arc_reactor" ||
        prop === "krypton_crystal" ||
        prop === "scoreboard" ||
        prop === "vintage_film"
      ) {
        addScore(scores, "examine", 2.4);
        addScore(scores, "point", 1.7);
      } else if (
        prop === "basketball" ||
        prop === "mecha_wing" ||
        prop === "mini_car" ||
        prop === "warp_pipe" ||
        prop === "power_mushroom"
      ) {
        addScore(scores, "jump", 2.2);
        addScore(scores, "dash", 1.8);
      } else if (
        prop === "star_power" ||
        prop === "magic_wand" ||
        prop === "castle_sparkle" ||
        prop === "crown_tiara" ||
        prop === "heart_balloon" ||
        prop === "gift_box" ||
        prop === "gold_coin"
      ) {
        addScore(scores, "celebrate", 2.3);
        addScore(scores, "dance", 1.5);
      } else if (prop === "cupcake" || prop === "pink_bow" || prop === "vanity_mirror" || prop === "sunglasses") {
        addScore(scores, "dance", 2.0);
        addScore(scores, "wave", 1.9);
      } else {
        addScore(scores, "present", 1.8);
        addScore(scores, "wave", 1.3);
      }
    }
  }

  // 5. Axis: Background / Setting
  if (axes.setting) {
    reasonsAr.push("الخلفية");
    reasonsEn.push("Background");
    switch (input.settingId) {
      case "space_station":
      case "metropolis_sun":
      case "mushroom_kingdom":
      case "basketball_court":
        addScore(scores, "jump", 2.3);
        addScore(scores, "celebrate", 1.2);
        break;
      case "gotham_rain":
      case "gotham_batlight":
      case "castle_storm":
      case "demon_forest":
      case "soul_shrine":
      case "neon_arena":
        addScore(scores, "guard", 2.2);
        addScore(scores, "punch", 1.4);
        break;
      case "detective_office":
      case "lab_portal":
      case "school_hallway":
        addScore(scores, "examine", 2.4);
        addScore(scores, "think", 1.8);
        break;
      case "vintage_stage":
      case "pastel_cafe":
      case "dream_palace":
      case "slime_studio":
      case "beach_day":
        addScore(scores, "dance", 2.0);
        addScore(scores, "present", 1.8);
        addScore(scores, "wave", 1.4);
        break;
      case "cyber_alley":
      case "desert_canyon":
      case "dojo_sunset":
      case "acme_studio":
        addScore(scores, "dash", 2.0);
        addScore(scores, "hero_stance", 1.4);
        break;
      default:
        addScore(scores, "hero_stance", 1.6);
        addScore(scores, "present", 1.3);
        break;
    }
  }

  // Slight natural variety tie-breaker by scene index when all scores tie
  const tieOrder: ComicPoseId[] = [
    "hero_stance",
    "present",
    "examine",
    "dash",
    "celebrate",
    "guard",
    "point",
    "jump",
  ];
  const tieIdx = (input.sceneIndex || 0) % tieOrder.length;
  addScore(scores, tieOrder[tieIdx], 0.35);

  let bestPose: ComicPoseId = "hero_stance";
  let bestVal = -Infinity;
  for (const [pose, val] of scores.entries()) {
    if (val > bestVal) {
      bestVal = val;
      bestPose = pose;
    }
  }

  // Complementary reaction pose for secondary character
  const secondPoseMap: Record<ComicPoseId, ComicPoseId> = {
    hero_stance: "guard",
    dash: "jump",
    punch: "guard",
    jump: "celebrate",
    point: "examine",
    think: "present",
    shock: "guard",
    wave: "dance",
    celebrate: "dance",
    sad_slump: "think",
    examine: "point",
    guard: "punch",
    dance: "celebrate",
    present: "wave",
  };
  const secondPose = secondPoseMap[bestPose] || "hero_stance";

  // Emotion + pose calibrated camera zoom & SFX suggestion
  let cameraZoom = 1.08;
  if (bestPose === "punch" || bestPose === "shock" || resolvedEmotion === "angry") cameraZoom = 1.15;
  else if (bestPose === "dash" || bestPose === "jump") cameraZoom = 1.12;
  else if (bestPose === "examine" || bestPose === "think") cameraZoom = 1.09;
  else if (bestPose === "sad_slump" || resolvedEmotion === "calm") cameraZoom = 1.04;

  let sfxSuggestion: ComicSfxId = "whoosh";
  if (bestPose === "punch") sfxSuggestion = "pow";
  else if (bestPose === "shock") sfxSuggestion = "shock";
  else if (bestPose === "celebrate" || bestPose === "dance") sfxSuggestion = "wow";
  else if (bestPose === "examine") sfxSuggestion = "magic";
  else if (bestPose === "guard") sfxSuggestion = "bam";
  else if (bestPose === "dash" || bestPose === "jump") sfxSuggestion = "whoosh";
  else if (bestPose === "sad_slump" || bestPose === "present" || bestPose === "think") sfxSuggestion = "none";

  return {
    pose: bestPose,
    secondPose,
    emotion: resolvedEmotion,
    cameraZoom,
    sfxSuggestion,
    reasonAr:
      reasonsAr.length > 0 ? `تمت المزامنة مع: ${reasonsAr.join(" • ")}` : "حركة افتراضية هادئة",
    reasonEn:
      reasonsEn.length > 0 ? `Synced with: ${reasonsEn.join(" • ")}` : "Neutral default motion",
  };
}

export interface MotionPhysicsOffsets {
  enabled: boolean;
  bobY: number;
  driftX: number;
  tiltRad: number;
  scalePulse: number;
  propFloatY: number;
  propTilt: number;
  cameraFactor: number;
  ambientSpeed: number;
}

export function getMotionPhysicsOffsets(
  scene: ComicScene,
  _tNorm: number,
  elapsedSec: number
): MotionPhysicsOffsets {
  const cfg = scene.motion;
  // Explicit OFF: calm comic freeze frame with ultra-gentle breathing only
  if (cfg && cfg.enabled === false) {
    return {
      enabled: false,
      bobY: Math.sin(elapsedSec * 1.4) * 1.0,
      driftX: 0,
      tiltRad: 0,
      scalePulse: 1,
      propFloatY: 0,
      propTilt: 0,
      cameraFactor: 0.25,
      ambientSpeed: 0.2,
    };
  }

  const syncBy = { ...DEFAULT_SYNC_AXES, ...(cfg?.syncBy || {}) };
  const intensity = cfg?.mode === "minimal" ? 0.42 : cfg?.mode === "dynamic" ? 1.28 : 1.0;
  const pose = scene.pose;
  const emotion = scene.emotion || "heroic";

  // Emotion tempo modifier
  const emotionTempo =
    syncBy.emotion === false
      ? 1.0
      : emotion === "excited" || emotion === "angry"
      ? 1.32
      : emotion === "happy"
      ? 1.18
      : emotion === "sad" || emotion === "calm"
      ? 0.58
      : emotion === "shocked"
      ? 1.45
      : 1.0;

  const t = elapsedSec * emotionTempo;

  // Base pose choreography
  let bobY = Math.sin(t * 3.1) * 3.5;
  let driftX = 0;
  let tiltRad = 0;
  let scalePulse = 1;

  if (pose === "jump") {
    bobY = -18 + Math.sin(t * 4.4) * 7;
    tiltRad = Math.sin(t * 2.2) * 0.04;
  } else if (pose === "dash") {
    bobY = Math.sin(t * 9) * 3.2;
    driftX = Math.sin(t * 5) * 6;
    tiltRad = 0.16;
  } else if (pose === "punch") {
    bobY = Math.sin(t * 6) * 2.5;
    driftX = Math.max(0, Math.sin(t * 5.2)) * 8;
    tiltRad = 0.08;
  } else if (pose === "celebrate") {
    bobY = -Math.abs(Math.sin(t * 5.6)) * 12;
    tiltRad = Math.sin(t * 5.6) * 0.06;
  } else if (pose === "dance") {
    bobY = Math.sin(t * 6.4) * 5;
    driftX = Math.sin(t * 3.2) * 9;
    tiltRad = Math.sin(t * 3.2) * 0.09;
  } else if (pose === "sad_slump") {
    bobY = 6 + Math.sin(t * 1.6) * 2.2;
    tiltRad = -0.05;
  } else if (pose === "examine") {
    bobY = Math.sin(t * 2.4) * 2.0;
    driftX = Math.sin(t * 1.8) * 4.5;
    tiltRad = 0.06 + Math.sin(t * 1.8) * 0.03;
  } else if (pose === "guard") {
    bobY = 4 + Math.sin(t * 4.2) * 2.4;
    tiltRad = -0.04;
  } else if (pose === "present") {
    bobY = Math.sin(t * 2.6) * 2.6;
    driftX = Math.sin(t * 1.6) * 3;
  } else if (pose === "shock") {
    bobY = Math.sin(t * 12) * 2.8;
    scalePulse = 1 + Math.sin(t * 8) * 0.018;
  }

  // Setting ambient motion (space float, underwater/forest breeze, court bounce)
  if (syncBy.setting) {
    if (scene.settingId === "space_station" || scene.settingId === "dream_palace") {
      bobY += Math.sin(elapsedSec * 1.7) * 6;
      tiltRad += Math.cos(elapsedSec * 1.1) * 0.035;
    } else if (
      scene.settingId === "ghibli_hills" ||
      scene.settingId === "beach_day" ||
      scene.settingId === "demon_forest"
    ) {
      driftX += Math.sin(elapsedSec * 1.5) * 3.5;
    } else if (scene.settingId === "basketball_court" || scene.settingId === "neon_arena") {
      bobY += -Math.abs(Math.sin(elapsedSec * 4.2)) * 4;
    }
  }

  // Prop physics
  const propFloatY = syncBy.props ? Math.sin(elapsedSec * 2.8) * 5.5 * intensity : 0;
  const propTilt = syncBy.props ? Math.sin(elapsedSec * 2.0) * 0.1 * intensity : 0;

  return {
    enabled: true,
    bobY: bobY * intensity,
    driftX: driftX * intensity,
    tiltRad: tiltRad * intensity,
    scalePulse: 1 + (scalePulse - 1) * intensity,
    propFloatY,
    propTilt,
    cameraFactor: intensity,
    ambientSpeed: intensity,
  };
}
