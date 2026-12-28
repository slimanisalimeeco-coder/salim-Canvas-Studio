import type {
  CameraMoveKind,
  PixarLightingMood,
  StickmanAction,
  StickmanActor,
  StoryPropItem,
  StoryScene,
} from "./stickmanEngine";
import type { SceneSetting } from "./stickmanArt";
import type {
  PixarAction,
  PixarCameraMove,
  PixarCharacterAccessory,
  PixarCharacterActor,
  PixarCharacterArchetype,
  PixarCharacterHairStyle,
  PixarCustom3DObject,
  PixarEnvironmentDesign,
  PixarWorldProp,
} from "./pixar3DTypes";

const SKIN_TONES = ["#f5cda8", "#ecc09b", "#d9a074", "#b57c52", "#f0c8a8"];
const HAIR_COLORS = ["#1e1b18", "#3b2314", "#5c3419", "#0f172a", "#d97706", "#e2e8f0"];
const EYE_COLORS = ["#0284c7", "#10b981", "#78350f", "#4f46e5", "#0ea5e9"];
const HAIR_STYLES: PixarCharacterHairStyle[] = [
  "hero_sweep",
  "short_tousled",
  "long_flowing",
  "classic_bob",
  "curly_crown",
  "noble_bun",
  "wizard_locks",
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mapStickmanActionToPixar(action: StickmanAction): PixarAction {
  if (action === "kick") return "run";
  if (action === "hero_landing" || action === "climb_reach") return "jump";
  if (action === "dance") return "celebrate";
  if (action === "present" || action === "interview" || action === "sit_converse") return "talk";
  if (action === "read_study" || action === "type_work" || action === "pray_reflect") return "think";
  if (action === "examine") return "look_around";
  if (action === "shield_guard") return "idle";
  if (action === "bow_greet") return "wave";
  if (action === "drive_steer") return "walk";
  return action as PixarAction;
}

export function mapCameraToPixar3D(cam: CameraMoveKind): PixarCameraMove {
  if (cam === "zoom_in") return "dolly_in";
  if (cam === "dolly_out") return "crane_up";
  if (cam === "pan_lr" || cam === "whip_pan") return "pan_sweep";
  if (cam === "drift_up" || cam === "shake") return "crane_up";
  if (cam === "follow" || cam === "orbit_sway" || cam === "dramatic_tilt") return "orbit_gentle";
  return "orbit_gentle";
}

export function mapStickmanPropsToPixar3D(list: StoryPropItem[]): PixarWorldProp[] {
  return list.map((p, idx) => ({
    id: p.id,
    kind: p.kind,
    x: (p.x - 0.5) * 7.2,
    z: -1.1 - (idx % 3) * 0.65,
    scale: p.scale || 1,
    rotationY: p.x > 0.5 ? -0.45 : 0.45,
  }));
}

export function mapStickmanActorsToPixar3D(
  list: StickmanActor[],
  opts?: { isJournalist?: boolean }
): PixarCharacterActor[] {
  return list.map((a, idx) => {
    const seed = hashSeed(`${a.characterId || a.id}|${a.name}|${idx}`);
    const arch = a.archetype ?? "standard";
    const nameLower = (a.name || "").toLowerCase();
    const isFemale = /سارة|ليلى|مريم|نور|فاطمة|هند|ليان|أمل|سلمى|luna|sara|emma|maya|noor|layla|hostess/i.test(
      nameLower
    );

    let archetype: PixarCharacterArchetype = "hero_kid";
    if (a.headStyle === "visor" || arch === "robot_unit") {
      archetype = "cute_robot";
    } else if (arch === "elder" || arch === "scholar" || a.headStyle === "crown" || arch === "royal") {
      archetype = "elder_mentor";
    } else if (arch === "explorer" || arch === "journalist" || arch === "scientist" || arch === "doctor") {
      archetype = "explorer";
    } else if (idx % 3 === 1 && (a.outfit ?? "none") === "none" && arch === "standard") {
      archetype = "explorer";
    } else if (idx % 4 === 2 && arch === "standard") {
      archetype = "fox_companion";
    }

    let hairStyle: PixarCharacterHairStyle = HAIR_STYLES[seed % HAIR_STYLES.length];
    if (isFemale) {
      hairStyle = seed % 2 === 0 ? "long_flowing" : "classic_bob";
    } else if (arch === "elder" || arch === "scholar") {
      hairStyle = "wizard_locks";
    } else if (arch === "journalist") {
      hairStyle = isFemale ? "classic_bob" : "hero_sweep";
    }

    let accessory: PixarCharacterAccessory = "none";
    if (a.headStyle === "crown" || arch === "royal") {
      accessory = "crown";
    } else if (arch === "scientist" || arch === "doctor" || arch === "scholar" || arch === "teacher") {
      accessory = "glasses";
    } else if (arch === "explorer") {
      accessory = seed % 2 === 0 ? "explorer_hat" : "backpack";
    } else if (arch === "journalist" && opts?.isJournalist) {
      accessory = idx === 0 ? "none" : "glasses";
    } else if (a.headStyle === "cap") {
      accessory = "explorer_hat";
    } else if (seed % 5 === 0) {
      accessory = "cape";
    }

    const isJournalistRole =
      opts?.isJournalist && (arch === "journalist" || idx === 0);
    const hasMicProp =
      Boolean(isJournalistRole) || a.action === "interview";
    const roleBadge: PixarCharacterActor["roleBadge"] =
      arch === "journalist" || isJournalistRole
        ? "press"
        : arch === "scientist" || arch === "doctor" || arch === "engineer"
        ? "science"
        : arch === "royal"
        ? "royal"
        : "none";

    return {
      id: a.id,
      characterId: a.characterId,
      name: a.name,
      archetype,
      primaryColor: a.color || (idx === 0 ? "#0ea5e9" : "#f59e0b"),
      secondaryColor: idx === 0 ? "#f59e0b" : "#38bdf8",
      skinTone: SKIN_TONES[seed % SKIN_TONES.length],
      hairColor:
        arch === "elder" ? "#e2e8f0" : HAIR_COLORS[(seed >> 3) % (HAIR_COLORS.length - 1)],
      eyeColor: EYE_COLORS[(seed >> 5) % EYE_COLORS.length],
      hairStyle,
      accessory,
      capeColor: "#fb7185",
      outfit: a.outfit ?? "none",
      scale: a.scale || 1,
      startX: (a.startX - 0.5) * 6.8,
      endX: (a.endX - 0.5) * 6.8,
      zPos: idx === 0 ? 0.28 : -0.15 + (idx % 2) * 0.4,
      facingRight: a.facingRight,
      faceCamera:
        typeof a.faceCamera === "boolean"
          ? a.faceCamera
          : Boolean(isJournalistRole && a.action !== "walk" && a.action !== "run" && a.action !== "jump"),
      action: mapStickmanActionToPixar(a.action),
      expression: a.expression,
      hasMicProp,
      roleBadge,
    };
  });
}

export function deriveFallbackEnvironmentDesign(opts: {
  setting: SceneSetting;
  mood: PixarLightingMood;
  sceneText: string;
}): PixarEnvironmentDesign {
  const t = opts.sceneText.toLowerCase();
  const moodPresets: Record<
    PixarLightingMood,
    { skyTop: string; skyHor: string; fog: string; ground: string; hill: string; glow: string; flower: string }
  > = {
    golden_toybox: {
      skyTop: "#1d4ed8",
      skyHor: "#fdba74",
      fog: "#d8a47f",
      ground: "#65a30d",
      hill: "#4d7c0f",
      glow: "#fbbf24",
      flower: "#f472b6",
    },
    up_sky: {
      skyTop: "#0284c7",
      skyHor: "#bae6fd",
      fog: "#93c5fd",
      ground: "#4d7c0f",
      hill: "#15803d",
      glow: "#38bdf8",
      flower: "#facc15",
    },
    inside_pastel: {
      skyTop: "#4c1d95",
      skyHor: "#f0abfc",
      fog: "#7e22ce",
      ground: "#3f6212",
      hill: "#581c87",
      glow: "#e879f9",
      flower: "#fda4af",
    },
    coco_fiesta: {
      skyTop: "#1e1b4b",
      skyHor: "#fb7185",
      fog: "#4c1d4b",
      ground: "#475569",
      hill: "#312e81",
      glow: "#fb923c",
      flower: "#fbbf24",
    },
    soul_jazz: {
      skyTop: "#090d16",
      skyHor: "#1e3a8a",
      fog: "#0f1e36",
      ground: "#1e293b",
      hill: "#1e1b4b",
      glow: "#22d3ee",
      flower: "#38bdf8",
    },
  };
  const base = moodPresets[opts.mood] ?? moodPresets.golden_toybox;

  let groundHex = base.ground;
  let hillColorHex = base.hill;
  let heroLandmark: PixarEnvironmentDesign["heroLandmark"] = "auto";
  let waterFeature: PixarEnvironmentDesign["waterFeature"] = "none";
  let celestialBody: PixarEnvironmentDesign["celestialBody"] = "sun";

  if (opts.setting === "stage") {
    groundHex = "#0f172a";
    hillColorHex = "#1e293b";
    heroLandmark = "auto";
    celestialBody = "none";
  } else if (opts.setting === "lab") {
    groundHex = "#1e293b";
    hillColorHex = "#334155";
    heroLandmark = "observatory";
    celestialBody = "aurora";
  } else if (opts.setting === "desert") {
    groundHex = "#eab364";
    hillColorHex = "#c27d38";
    heroLandmark = "market_bazaar";
  } else if (opts.setting === "ocean") {
    groundHex = "#0369a1";
    hillColorHex = "#0e7490";
    heroLandmark = "lighthouse";
    waterFeature = "stream";
  } else if (opts.setting === "space") {
    groundHex = "#1e1b4b";
    hillColorHex = "#312e81";
    heroLandmark = "observatory";
    celestialBody = "dual_moons";
  } else if (opts.setting === "forest") {
    heroLandmark = "waterfall";
    waterFeature = "stream";
  } else if (opts.setting === "mosque" || opts.setting === "village") {
    heroLandmark = "fountain";
    waterFeature = "pond";
  } else if (opts.setting === "home_outside") {
    heroLandmark = "garden_gazebo";
    waterFeature = "pond";
  } else if (opts.setting === "home_inside" || opts.setting === "classroom") {
    groundHex = "#9a5b32";
    hillColorHex = "#78350f";
    heroLandmark = "auto";
  } else if (opts.setting === "city") {
    groundHex = "#334155";
    hillColorHex = "#1e293b";
    heroLandmark = "bridge";
    celestialBody = "moon";
  }

  if (/(شلال|waterfall|river|نهر)/.test(t)) {
    heroLandmark = "waterfall";
    waterFeature = "stream";
  } else if (/(كريستال|crystal|magic|سحر)/.test(t)) {
    heroLandmark = "crystal_arch";
  }

  return {
    skyTopHex: base.skyTop,
    skyHorizonHex: base.skyHor,
    fogHex: base.fog,
    groundHex,
    hillColorHex,
    accentGlowHex: base.glow,
    flowerTintHex: base.flower,
    celestialBody,
    waterFeature,
    cloudDensity: opts.setting === "stage" || opts.setting === "home_inside" ? 0 : 0.65,
    lushness: "rich",
    heroLandmark,
  };
}

export function deriveFallbackCustom3DObjects(opts: {
  sceneText: string;
  setting: SceneSetting;
  step: number;
  isJournalist?: boolean;
}): PixarCustom3DObject[] {
  const t = opts.sceneText.toLowerCase();
  if (opts.isJournalist || opts.setting === "stage" || /(أخبار|صحف|بث|نشرة|مقابلة|news|broadcast|press)/.test(t)) {
    return [
      {
        id: `smart-3d-globe-${opts.step}`,
        label: "Holographic News Satellite",
        x: opts.step % 2 === 0 ? -2.75 : 2.75,
        y: 0.25,
        z: -1.85,
        scale: 0.92,
        floatBob: true,
        spinSpeed: 0.55,
        parts: [
          { shape: "cylinder", pos: [0, 0.2, 0], scale: [0.42, 0.35, 0.42], color: "#0f172a", metalness: 0.8, roughness: 0.25 },
          { shape: "sphere", pos: [0, 0.78, 0], scale: [0.56, 0.56, 0.56], color: "#0284c7", emissive: "#0ea5e9", emissiveIntensity: 0.75, roughness: 0.2 },
          { shape: "ring", pos: [0, 0.78, 0], rot: [1.05, 0.35, 0], scale: [0.76, 0.76, 0.76], color: "#ef4444", emissive: "#dc2626", emissiveIntensity: 0.85 },
          { shape: "ring", pos: [0, 0.78, 0], rot: [-0.85, 0.6, 0.2], scale: [0.68, 0.68, 0.68], color: "#facc15", metalness: 0.85, roughness: 0.2 },
        ],
      },
    ];
  }
  if (/(فضاء|نجم|كوكب|صاروخ|علم|مختبر|science|space|lab|dna|ai|ذكاء|robot)/.test(t) || opts.setting === "space" || opts.setting === "lab") {
    return [
      {
        id: `smart-3d-astrolabe-${opts.step}`,
        label: "Orbital Discovery Core",
        x: 2.65,
        y: 0.12,
        z: -1.65,
        scale: 0.95,
        floatBob: true,
        spinSpeed: 0.6,
        parts: [
          { shape: "cylinder", pos: [0, 0.22, 0], scale: [0.46, 0.42, 0.46], color: "#1e293b", metalness: 0.75, roughness: 0.28 },
          { shape: "ring", pos: [0, 0.85, 0], rot: [0.65, 0.25, 0], scale: [0.78, 0.78, 0.78], color: "#f59e0b", metalness: 0.85, roughness: 0.2 },
          { shape: "ring", pos: [0, 0.85, 0], rot: [-0.55, 0.75, 0.3], scale: [0.58, 0.58, 0.58], color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.6 },
          { shape: "dodecahedron", pos: [0, 0.85, 0], scale: [0.3, 0.3, 0.3], color: "#67e8f9", emissive: "#22d3ee", emissiveIntensity: 1.1 },
        ],
      },
    ];
  }
  if (/(طبيعة|غابة|زهرة|شجرة|بيئة|زراعة|tree|forest|nature|flower|garden)/.test(t) || opts.setting === "forest" || opts.setting === "home_outside") {
    return [
      {
        id: `smart-3d-bloom-${opts.step}`,
        label: "Luminous Story Tree Spirit",
        x: 2.6,
        y: 0.04,
        z: -1.6,
        scale: 0.95,
        floatBob: true,
        spinSpeed: 0.32,
        parts: [
          { shape: "cylinder", pos: [0, 0.26, 0], scale: [0.34, 0.52, 0.34], color: "#78350f", roughness: 0.78 },
          { shape: "sphere", pos: [0, 0.78, 0], scale: [0.68, 0.62, 0.68], color: "#22c55e", roughness: 0.55 },
          { shape: "sphere", pos: [0.22, 0.96, 0.14], scale: [0.22, 0.22, 0.22], color: "#fb7185", emissive: "#f43f5e", emissiveIntensity: 0.7 },
          { shape: "sphere", pos: [-0.24, 0.88, -0.1], scale: [0.2, 0.2, 0.2], color: "#fde047", emissive: "#facc15", emissiveIntensity: 0.75 },
        ],
      },
    ];
  }
  if (/(كتاب|تاريخ|علم|فلسفة|حضارة|مسجد|أدب|book|history|scholar|temple|mosque)/.test(t)) {
    return [
      {
        id: `smart-3d-lantern-${opts.step}`,
        label: "Scholarly Wisdom Lantern",
        x: -2.45,
        y: 0.05,
        z: -1.5,
        scale: 0.95,
        floatBob: true,
        spinSpeed: 0.4,
        parts: [
          { shape: "box", pos: [0, 0.18, 0], scale: [0.65, 0.18, 0.48], color: "#0284c7", roughness: 0.35 },
          { shape: "octahedron", pos: [0, 0.62, 0], scale: [0.38, 0.52, 0.38], color: "#fef08a", emissive: "#f59e0b", emissiveIntensity: 1.15 },
          { shape: "cone", pos: [0, 1.0, 0], scale: [0.42, 0.32, 0.42], color: "#f59e0b", metalness: 0.85, roughness: 0.2 },
          { shape: "ring", pos: [0, 0.62, 0], rot: [1.1, 0.4, 0], scale: [0.62, 0.62, 0.62], color: "#fbbf24", metalness: 0.9, roughness: 0.2 },
        ],
      },
    ];
  }
  return [
    {
      id: `smart-3d-crystal-${opts.step}`,
      label: "Radiant Story Crystal",
      x: 2.55,
      y: 0.04,
      z: -1.6,
      scale: 0.95,
      floatBob: true,
      spinSpeed: 0.45,
      parts: [
        { shape: "cylinder", pos: [0, 0.18, 0], scale: [0.5, 0.34, 0.5], color: "#cbd5e1", roughness: 0.5 },
        { shape: "dodecahedron", pos: [0, 0.68, 0], scale: [0.4, 0.56, 0.4], color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.9 },
        { shape: "ring", pos: [0, 0.68, 0], rot: [1.15, 0.35, 0], scale: [0.64, 0.64, 0.64], color: "#fbbf24", metalness: 0.85, roughness: 0.22 },
      ],
    },
  ];
}

export async function enhanceScenesWithThreeJsAI(opts: {
  scenes: StoryScene[];
  storyTitle?: string;
  outputLang: string;
  lightingMood: PixarLightingMood;
  isJournalist?: boolean;
  journalistFormat?: string;
}): Promise<StoryScene[]> {
  try {
    const resp = await fetch("/api/threejs/smart-scene", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storyTitle: opts.storyTitle || "",
        outputLang: opts.outputLang,
        lightingMood: opts.lightingMood,
        beautyLevel: "fantastical",
        isJournalist: Boolean(opts.isJournalist),
        journalistFormat: opts.journalistFormat,
        scenes: opts.scenes.map((s) => ({
          id: s.id,
          headline: s.headline,
          narration: s.narration,
          setting: s.setting || "village",
        })),
      }),
    });
    if (!resp.ok) throw new Error("3D enrich failed");
    const data = (await resp.json()) as {
      scenes?: Array<{
        id?: string;
        environmentDesign?: PixarEnvironmentDesign;
        customObjects?: PixarCustom3DObject[];
        pixarMood?: PixarLightingMood;
      }>;
    };
    if (!Array.isArray(data.scenes)) throw new Error("Invalid 3D scenes");

    return opts.scenes.map((sc, idx) => {
      const enriched = data.scenes?.[idx];
      const setting = !sc.setting || sc.setting === "none" ? (opts.isJournalist ? "stage" : "village") : sc.setting;
      const sceneText = `${opts.storyTitle || ""} ${sc.headline} ${sc.narration}`;
      return {
        ...sc,
        setting,
        pixarMood: enriched?.pixarMood ?? sc.pixarMood ?? opts.lightingMood,
        environmentDesign:
          enriched?.environmentDesign ??
          deriveFallbackEnvironmentDesign({ setting, mood: opts.lightingMood, sceneText }),
        custom3DObjects:
          enriched?.customObjects && enriched.customObjects.length > 0
            ? enriched.customObjects
            : deriveFallbackCustom3DObjects({
                sceneText,
                setting,
                step: idx,
                isJournalist: opts.isJournalist,
              }),
      };
    });
  } catch {
    return opts.scenes.map((sc, idx) => {
      const setting = !sc.setting || sc.setting === "none" ? (opts.isJournalist ? "stage" : "village") : sc.setting;
      const sceneText = `${opts.storyTitle || ""} ${sc.headline} ${sc.narration}`;
      return {
        ...sc,
        setting,
        pixarMood: sc.pixarMood ?? opts.lightingMood,
        environmentDesign: deriveFallbackEnvironmentDesign({ setting, mood: opts.lightingMood, sceneText }),
        custom3DObjects: deriveFallbackCustom3DObjects({
          sceneText,
          setting,
          step: idx,
          isJournalist: opts.isJournalist,
        }),
      };
    });
  }
}
