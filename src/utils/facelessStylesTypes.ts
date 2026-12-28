import type { StoryLanguage, AspectOption, WordTiming } from "./stickmanEngine";

export type FacelessStyleId =
  | "motion_collage"
  | "doodle_animation"
  | "motion_comics"
  | "kinetic_typography"
  | "threejs_roblox_3d";

export type GraphicLookType =
  | "mutqin_pro"
  | "editorial_grid"
  | "cinematic_dark"
  | "studio_viewfinder";

export const GRAPHIC_LOOK_OPTIONS: Array<{
  id: GraphicLookType;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
}> = [
  {
    id: "mutqin_pro",
    ar: "جرافيك متقن (بطاقة عائمة + شارة)",
    en: "Signature Pro Card",
    descAr: "بطاقة مائلة على شبكة هندسية مع شارة الرقم البرتقالية وكابشن مربعات",
    descEn: "Tilted stage card on subtle graph grid with orange corner badge & tile captions",
  },
  {
    id: "editorial_grid",
    ar: "شبكة بيضاء نظيفة (Editorial Grid)",
    en: "Light Graph Grid",
    descAr: "خلفية بيضاء شبكية نظيفة مع مجسمات ناعمة وأيقونات بارزة",
    descEn: "Clean off-white graph grid with soft 3D squircle surfaces",
  },
  {
    id: "cinematic_dark",
    ar: "استوديو داكن (Cinematic Dark)",
    en: "Dark Stage",
    descAr: "خلفية استوديو داكنة بإضاءة مركزة وتباين عالٍ",
    descEn: "Deep obsidian stage with dramatic focal contrast",
  },
  {
    id: "studio_viewfinder",
    ar: "كاميرا استوديو (REC + إضاءة)",
    en: "Studio Camera REC",
    descAr: "إطار عدسة كاميرا مع إضاءة سوفت بوكس، مايك علوي ومؤقت REC",
    descEn: "Studio backdrop with softboxes, boom mic, focus brackets & REC timecode",
  },
];

export type FacelessCameraMove =
  | "zoom_in"
  | "pan_sweep"
  | "dutch_tilt"
  | "whip_cut"
  | "orbit_hook"
  | "parallax_drift";

export type DoodleDiagramKind =
  | "space_earth_moon"
  | "doodle_studio"
  | "finance_chart"
  | "science_atom"
  | "brain_idea"
  | "language_bubbles"
  | "timeline_steps";

export type ComicLayoutKind = "split_2" | "triple_action" | "splash_hero" | "cards_showcase";
export type ComicMoodKind = "horror_noir" | "mystery_teal" | "adventure_gold";

export type KineticLayoutKind =
  | "metric_cards"
  | "center_slam"
  | "diagonal_cascade"
  | "split_statement"
  | "rhythm_bars";

export type ThreeDVariantKind =
  | "pixar_rocket"
  | "five_rockets"
  | "studio_set"
  | "roblox_action"
  | "cinematic_hook";

export type ThreeDActionKind =
  | "sprint_chase"
  | "hero_jump"
  | "boss_confront"
  | "victory_emote"
  | "inspect_artifact";

export type ThreeDArenaKind =
  | "obby_neon"
  | "city_rooftop"
  | "lava_bridge"
  | "cyber_vault";

export interface CollageSceneProps {
  paperTone: "aged_newsprint" | "archival_sepia" | "editorial_slate";
  mapRouteLabel: string;
  stampText: string;
  polaroidCaption: string;
  cardTitles: [string, string];
  pinCount: number;
  showRouteLine: boolean;
  useSunburst?: boolean;
  cutoutSubject?: "astronaut" | "ship" | "explorer" | "landmark";
  bgTheme?: string;
}

export interface DoodleSceneProps {
  paperKind: "notebook_lined" | "whiteboard_clean" | "dot_grid";
  diagram: DoodleDiagramKind;
  highlighterHex: string;
  inkHex: string;
  showCharacter: boolean;
  bgTheme?: string;
}

export interface ComicSceneProps {
  layout: ComicLayoutKind;
  mood: ComicMoodKind;
  sfxBurst: string;
  captionBox: string;
  halftoneIntensity: number;
  bgTheme?: string;
}

export interface KineticSceneProps {
  layout: KineticLayoutKind;
  bgTone: "obsidian" | "paper_light" | "crimson_noir" | "cobalt_studio";
  emphasisWord: string;
  subTag: string;
  metricValues?: [string, string, string];
  metricLabels?: [string, string, string];
  chartKind?: string;
  motionKind?: string;
  paletteKind?: string;
  metricIcons?: [string, string, string];
  curvePoints?: number[];
}

export interface ThreeDSceneProps {
  variant: ThreeDVariantKind;
  action: ThreeDActionKind;
  arena: ThreeDArenaKind;
  heroColor: string;
  rivalColor: string;
  showObstacles: boolean;
  isFirst5sHook: boolean;
}

export type FacelessLibraryCategoryId =
  | "collage_doodle_bgs"
  | "collage_doodle_chars"
  | "collage_doodle_objects"
  | "collage_doodle_icons"
  | "flags_intl"
  | "people_legends"
  | "vegetables"
  | "fruits"
  | "foods"
  | "countries_landmarks"
  | "currencies_indicators"
  | "objects_vehicles"
  | "comics_3d";

export type ThreeDAssetKind =
  | "globe"
  | "rocket_mini"
  | "gold_coin"
  | "flag_pole"
  | "trophy"
  | "building"
  | "heart_3d"
  | "diamond"
  | "car_3d"
  | "apple_3d"
  | "mic_studio"
  | "chart_bars";

export interface FacelessSceneAsset {
  id: string;
  libraryId: string;
  category: FacelessLibraryCategoryId;
  labelAr: string;
  labelEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
  iconKind: string;
  flagCode?: string;
  symbol?: string;
  portraitUrl?: string;
  colorHex: string;
  accentHex?: string;
  threeDProp?: ThreeDAssetKind;
  metricValue?: string;
  placement?: "auto" | "left" | "right" | "top";
}

export interface FacelessScene {
  id: string;
  sceneNumber: number;
  styleId: FacelessStyleId;
  graphicType: GraphicLookType;
  headline: string;
  hookText: string;
  narration: string;
  keywords: string[];
  statBadge: string;
  accentColor: string;
  durationSec: number;
  cameraMove: FacelessCameraMove;
  collageProps: CollageSceneProps;
  doodleProps: DoodleSceneProps;
  comicProps: ComicSceneProps;
  kineticProps: KineticSceneProps;
  threeDProps: ThreeDSceneProps;
  injectedAssets?: FacelessSceneAsset[];
  wordTimings?: WordTiming[];
  audioDurationSec?: number;
  audioLeadInSec?: number;
  audioTailSec?: number;
}

export interface FacelessStyleMeta {
  id: FacelessStyleId;
  badgeNumber: string;
  ar: string;
  en: string;
  nicheAr: string;
  nicheEn: string;
  summaryAr: string;
  summaryEn: string;
  accentHex: string;
  swatchBg: string;
}

export const FACELESS_STYLE_CATALOG: FacelessStyleMeta[] = [
  {
    id: "motion_collage",
    badgeNumber: "1",
    ar: "موشن كولاج",
    en: "Motion Collage",
    nicheAr: "تاريخ · وثائقيات · جرائد وأشعة شمسية",
    nicheEn: "History · Documentaries · Newsprint Cutouts",
    summaryAr:
      "أشعة شمسية، قصاصات جرائد عربية وإنجليزية ممزقة، شخصيات مقصوصة بإطار أبيض، أختام 1969 وخرائط.",
    summaryEn:
      "Sunburst rays, torn newspapers, sticker cutout subjects, red archive stamps & map routes.",
    accentHex: "#ea580c",
    swatchBg: "#292014",
  },
  {
    id: "doodle_animation",
    badgeNumber: "2",
    ar: "رسم بالإيد (Doodle)",
    en: "Doodle Animation",
    nicheAr: "تبسيط العلوم · الفضاء · المال · اللغات",
    nicheEn: "Science · Space · Finance · Languages",
    summaryAr:
      "دفتر مربعات بمسطرة سفلية، عنوان DOODLE بارز، كوكب الأرض والرائد والقمر أو مخططات تعليمية حية.",
    summaryEn:
      "Notebook grid card with ruler ticks, bold extruded DOODLE header, Earth/astronaut/moon & charts.",
    accentHex: "#f97316",
    swatchBg: "#0f202c",
  },
  {
    id: "motion_comics",
    badgeNumber: "3",
    ar: "كوميكس بيتحرك (Motion Comics)",
    en: "Motion Comics",
    nicheAr: "تشويق · مغامرات · رعب · قصص مصورة",
    nicheEn: "Suspense · Adventure · Horror Panels",
    summaryAr:
      "لوحات كوميكس مائلة، نقاط هالفتون، عيون درامية وزر إطلاق، قاعدة صواريخ، وانفجار SFX سماوي.",
    summaryEn:
      "Tilted comic panels, Ben-Day halftones, intense eyes & launch button, pad tower & cyan SFX burst.",
    accentHex: "#ef4444",
    swatchBg: "#2a1216",
  },
  {
    id: "kinetic_typography",
    badgeNumber: "4",
    ar: "بطاقات ذكية وتايبوجرافي حركي",
    en: "Metric Cards & Kinetic Type",
    nicheAr: "مقارنات الأرقام · تحريك النصوص · النسب",
    nicheEn: "3D Metric Squircles · Kinetic Text Motion",
    summaryAr:
      "بطاقات ثلاثية الأبعاد بأرقام بارزة وأيقونات عائمة (61 · 65 · 59) مع كلمات حركية متزامنة.",
    summaryEn:
      "Beveled 3D squircle metric cards with floating icon tiles & rhythmic beat-synced words.",
    accentHex: "#f97316",
    swatchBg: "#11241e",
  },
  {
    id: "threejs_roblox_3d",
    badgeNumber: "5",
    ar: "أنيميشن 3D (صاروخ فضاء · استوديو · روبلوكس)",
    en: "3D Rocket, Studio & Action",
    nicheAr: "صاروخ للقمر 3D · 5 ستايلات صواريخ · روبلوكس",
    nicheEn: "3D Moon Rocket · 5 Rockets Lineup · Roblox",
    summaryAr:
      "صاروخ 3D لامع يتجه للقمر، استعراض 5 صواريخ بستايلات مختلفة، استوديو تصوير أو مطاردة روبلوكس.",
    summaryEn:
      "Real Three.js glossy rocket ascending to cratered moon, 5-style rocket lineup, studio or Roblox.",
    accentHex: "#38bdf8",
    swatchBg: "#102033",
  },
];

export interface FacelessTemplateItem {
  id: string;
  styleId: FacelessStyleId;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  scenes: FacelessScene[];
}

export function createDefaultSceneForStyle(
  styleId: FacelessStyleId,
  isAr: boolean,
  index = 0
): FacelessScene {
  const meta =
    FACELESS_STYLE_CATALOG.find((s) => s.id === styleId) ?? FACELESS_STYLE_CATALOG[0];
  return {
    id: `fl-sc-${Date.now()}-${index}-${Math.floor(Math.random() * 999)}`,
    sceneNumber: index + 1,
    styleId,
    graphicType: "mutqin_pro",
    headline: isAr ? `${meta.ar} — المشهد ${index + 1}` : `${meta.en} — Scene ${index + 1}`,
    hookText: isAr ? "5 ستايلات في نص واحد" : "5 Video Styles Showcase",
    narration: isAr
      ? "شاهد كيف يتحول النص البسيط إلى مشهد احترافي متقن بالذكاء الاصطناعي."
      : "Watch any script transform into high-retention broadcast animation.",
    keywords: isAr ? ["التاريخ", "تحليل", "نتيجة"] : ["History", "Signal", "Focus"],
    statBadge: "1969",
    accentColor: meta.accentHex,
    durationSec: 6,
    cameraMove:
      styleId === "threejs_roblox_3d"
        ? "orbit_hook"
        : styleId === "motion_comics"
        ? "dutch_tilt"
        : styleId === "kinetic_typography"
        ? "whip_cut"
        : "parallax_drift",
    collageProps: {
      paperTone: "aged_newsprint",
      mapRouteLabel: isAr ? "أخبار الفضاء · The Daily Orbit" : "Space Chronicle · 1969",
      stampText: "1969",
      polaroidCaption: isAr ? "الإنسان يصل إلى القمر" : "MAN ON THE MOON",
      cardTitles: isAr ? ["أخبار الفضاء", "The Daily Orbit"] : ["Daily Orbit", "Moon File"],
      pinCount: 4,
      showRouteLine: false,
      useSunburst: true,
      cutoutSubject: "astronaut",
    },
    doodleProps: {
      paperKind: "dot_grid",
      diagram: "space_earth_moon",
      highlighterHex: "#fde047",
      inkHex: "#111827",
      showCharacter: true,
    },
    comicProps: {
      layout: "triple_action",
      mood: "mystery_teal",
      sfxBurst: "MOTION COMICS",
      captionBox: isAr ? "قاعدة الإطلاق ٥" : "LAUNCH PAD 5",
      halftoneIntensity: 0.85,
    },
    kineticProps: {
      layout: "metric_cards",
      bgTone: "paper_light",
      emphasisWord: isAr ? "لسه" : "AHEAD",
      subTag: isAr ? "الذكاء العام" : "General Intelligence",
      metricValues: ["61", "65", "59"],
      metricLabels: ["OpenAI", "Claude", "Anthropic"],
    },
    threeDProps: {
      variant: "pixar_rocket",
      action: "sprint_chase",
      arena: "obby_neon",
      heroColor: "#f97316",
      rivalColor: "#f43f5e",
      showObstacles: true,
      isFirst5sHook: true,
    },
    injectedAssets: [],
  };
}

export const FACELESS_TEMPLATES: FacelessTemplateItem[] = [
  {
    id: "moon_collage_1969",
    styleId: "motion_collage",
    ar: "الإنسان يصل للقمر 1969 (موشن كولاج)",
    en: "Man on the Moon 1969 (Motion Collage)",
    subAr: "أشعة شمسية + جرائد ممزقة + رائد فضاء + ختم 1969",
    subEn: "Sunburst + Torn Newspapers + Astronaut Cutout",
    scenes: [
      {
        ...createDefaultSceneForStyle("motion_collage", true, 0),
        id: "tpl-mc69-1",
        graphicType: "mutqin_pro",
        headline: "الإنسان يصل إلى القمر",
        hookText: "أخبار الفضاء · The Daily Orbit",
        narration: "في خطوة غيرت تاريخ البشرية، نجحت رحلة أبولو في الهبوط على سطح القمر وسط متابعة العالم.",
        keywords: ["1969", "القمر", "أخبار الفضاء"],
        statBadge: "1969",
        durationSec: 6.5,
        collageProps: {
          paperTone: "aged_newsprint",
          mapRouteLabel: "Cape Kennedy → Moon Orbit",
          stampText: "1969",
          polaroidCaption: "MAN ON THE MOON",
          cardTitles: ["الإنسان يصل إلى القمر", "The Daily Orbit"],
          pinCount: 3,
          showRouteLine: false,
          useSunburst: true,
          cutoutSubject: "astronaut",
        },
      },
      {
        ...createDefaultSceneForStyle("motion_collage", true, 1),
        id: "tpl-mc69-2",
        sceneNumber: 2,
        graphicType: "mutqin_pro",
        headline: "سر الأسطول الأصفر في قناة السويس",
        hookText: "15 سفينة حوصرت 8 سنوات!",
        narration: "أغلقت قناة السويس فجأة لتبقى خمس عشرة سفينة عالقة في البحيرات المرة لمدة ثماني سنوات.",
        keywords: ["1967", "15 سفينة", "البحيرات المرة"],
        statBadge: "1967",
        durationSec: 6.5,
        collageProps: {
          paperTone: "archival_sepia",
          mapRouteLabel: "بورسعيد ← البحيرات المرة ← السويس",
          stampText: "ARCHIVE 1967",
          polaroidCaption: "سفينة البحيرات المرة",
          cardTitles: ["قائمة السفن الـ 15", "سجل ملاحي"],
          pinCount: 5,
          showRouteLine: true,
          useSunburst: false,
          cutoutSubject: "ship",
        },
      },
    ],
  },
  {
    id: "doodle_space_earth",
    styleId: "doodle_animation",
    ar: "الرحلة إلى القمر (رسم بالإيد DOODLE)",
    en: "Earth to Moon (Hand-Drawn DOODLE)",
    subAr: "الأرض + الجاذبية + الرائد + الصاروخ + القمر ٢٨٤,٤٠٠ كم",
    subEn: "Hand-drawn Earth, Gravity, Astronaut & Rocket",
    scenes: [
      {
        ...createDefaultSceneForStyle("doodle_animation", true, 0),
        id: "tpl-dd-space-1",
        graphicType: "mutqin_pro",
        headline: "DOODLE",
        hookText: "٢٨٤,٤٠٠ كم نحو القمر",
        narration: "رسم بالإيد يبسط المفاهيم العلمية من الجاذبية الأرضية حتى مدار القمر بأسلوب بصري محبب.",
        keywords: ["جاذبية", "٢٨٤,٤٠٠ كم", "القمر"],
        statBadge: "2",
        durationSec: 6.5,
        doodleProps: {
          paperKind: "dot_grid",
          diagram: "space_earth_moon",
          highlighterHex: "#f97316",
          inkHex: "#111827",
          showCharacter: true,
        },
      },
      {
        ...createDefaultSceneForStyle("doodle_animation", true, 1),
        id: "tpl-dd-space-2",
        sceneNumber: 2,
        graphicType: "mutqin_pro",
        headline: "استوديو التصوير الدودل",
        hookText: "إضاءة سوفت بوكس وكادر رسم يدوي",
        narration: "بدون كاميرات معقدة أو تجهيزات إضاءة مكلفة، حوّل أفكارك إلى فيديوهات تعليمية فورية.",
        keywords: ["رسم", "تبسيط", "إبداع"],
        statBadge: "2",
        durationSec: 6,
        doodleProps: {
          paperKind: "notebook_lined",
          diagram: "doodle_studio",
          highlighterHex: "#38bdf8",
          inkHex: "#111827",
          showCharacter: true,
        },
      },
    ],
  },
  {
    id: "comics_launch_pad_5",
    styleId: "motion_comics",
    ar: "قاعدة الإطلاق ٥ (كوميكس بيتحرك)",
    en: "Launch Pad 5 (Motion Comics)",
    subAr: "عيون درامية + زر الإطلاق + صاروخ + انفجار MOTION COMICS",
    subEn: "Comic Eyes + Launch Button + Pad Tower + SFX",
    scenes: [
      {
        ...createDefaultSceneForStyle("motion_comics", true, 0),
        id: "tpl-comic-lp-1",
        graphicType: "mutqin_pro",
        headline: "قاعدة الإطلاق ٥",
        hookText: "تشويق · مغامرات · رعب",
        narration: "كوميكس بيتحرك يجمع بين الإطارات الدرامية ونقاط الهالفتون وتفاصيل الرعب والمغامرة.",
        keywords: ["تشويق", "مغامرات", "رعب"],
        statBadge: "3",
        durationSec: 6.5,
        comicProps: {
          layout: "triple_action",
          mood: "mystery_teal",
          sfxBurst: "MOTION COMICS",
          captionBox: "قاعدة الإطلاق ٥",
          halftoneIntensity: 0.9,
        },
      },
      {
        ...createDefaultSceneForStyle("motion_comics", true, 1),
        id: "tpl-comic-lp-2",
        sceneNumber: 2,
        graphicType: "cinematic_dark",
        headline: "تصنيفات القصص المصورة",
        hookText: "تشويق · مغامرات · رعب",
        narration: "مثالي لقنوات الرعب والغموض والمغامرات الحماسية مع بطاقات عرض ثلاثية مائلة.",
        keywords: ["تشويق", "مغامرات", "رعب"],
        statBadge: "3",
        durationSec: 6,
        comicProps: {
          layout: "cards_showcase",
          mood: "horror_noir",
          sfxBurst: "تشويق!",
          captionBox: "اختر التصنيف",
          halftoneIntensity: 0.8,
        },
      },
    ],
  },
  {
    id: "metric_cards_ai_bench",
    styleId: "kinetic_typography",
    ar: "الذكاء العام — بطاقات مقارنة (61 · 65 · 59)",
    en: "General Intelligence Metric Cards",
    subAr: "بطاقات 3D مائلة + أيقونات عائمة + كابشن متزامن",
    subEn: "3D Squircle Benchmark Cards + Floating Icons",
    scenes: [
      {
        ...createDefaultSceneForStyle("kinetic_typography", true, 0),
        id: "tpl-kt-bench-1",
        graphicType: "editorial_grid",
        headline: "الذكاء العام",
        hookText: "لسه سابقينه",
        narration: "لسه سابقينه في اختبارات الذكاء العام بأرقام دقيقة ومقارنة بصرية واضحة.",
        keywords: ["61", "65", "59"],
        statBadge: "65",
        durationSec: 6,
        kineticProps: {
          layout: "metric_cards",
          bgTone: "paper_light",
          emphasisWord: "لسه",
          subTag: "الذكاء العام",
          metricValues: ["61", "65", "59"],
          metricLabels: ["ChatGPT", "Claude 5.6", "Sonnet"],
        },
      },
      {
        ...createDefaultSceneForStyle("kinetic_typography", true, 1),
        id: "tpl-kt-bench-2",
        sceneNumber: 2,
        graphicType: "cinematic_dark",
        headline: "5 ستايلات في نص واحد",
        hookText: "تحريك نصوص متزامن مع الصوت",
        narration: "كل كلمة تظهر بإيقاع متناغم مع ألوان متباينة تجذب انتباه المشاهد من الثانية الأولى.",
        keywords: ["5 ستايلات", "نص واحد", "تباين"],
        statBadge: "05",
        durationSec: 5.5,
        kineticProps: {
          layout: "center_slam",
          bgTone: "obsidian",
          emphasisWord: "ستايلات",
          subTag: "متقن | STUDIO",
        },
      },
    ],
  },
  {
    id: "rocket_3d_moon_showcase",
    styleId: "threejs_roblox_3d",
    ar: "صاروخ طالع القمر 3D (روكيت + 5 صواريخ + استوديو)",
    en: "3D Moon Rocket & 5-Style Lineup",
    subAr: "صاروخ 3D لامع للقمر + استعراض 5 ستايلات + استوديو REC",
    subEn: "Three.js Rocket to Moon + 5 Rockets + Studio",
    scenes: [
      {
        ...createDefaultSceneForStyle("threejs_roblox_3d", true, 0),
        id: "tpl-3d-moon-1",
        graphicType: "cinematic_dark",
        headline: "صاروخ طالع القمر",
        hookText: "أنيميشن 3D بالكود",
        narration: "صاروخ طالع القمر بتجسيد ثلاثي الأبعاد حقيقي وإضاءة سينمائية متكاملة عبر Three.js.",
        keywords: ["صاروخ", "طالع", "القمر"],
        statBadge: "3D",
        durationSec: 6,
        threeDProps: {
          variant: "pixar_rocket",
          action: "hero_jump",
          arena: "obby_neon",
          heroColor: "#f97316",
          rivalColor: "#38bdf8",
          showObstacles: true,
          isFirst5sHook: true,
        },
      },
      {
        ...createDefaultSceneForStyle("threejs_roblox_3d", true, 1),
        id: "tpl-3d-moon-2",
        sceneNumber: 2,
        graphicType: "cinematic_dark",
        headline: "5 ستايلات في نص واحد",
        hookText: "تنوع الأسلوب لنفس الفكرة",
        narration: "نفس الصاروخ يتحول بين خمسة ستايلات بصرية مختلفة من الكولاج إلى المجسم ثلاثي الأبعاد.",
        keywords: ["5", "ستايلات", "في نص"],
        statBadge: "5",
        durationSec: 6,
        threeDProps: {
          variant: "five_rockets",
          action: "inspect_artifact",
          arena: "city_rooftop",
          heroColor: "#f97316",
          rivalColor: "#60a5fa",
          showObstacles: true,
          isFirst5sHook: false,
        },
      },
      {
        ...createDefaultSceneForStyle("threejs_roblox_3d", true, 2),
        id: "tpl-3d-moon-3",
        sceneNumber: 3,
        graphicType: "studio_viewfinder",
        headline: "استوديو التصوير الافتراضي",
        hookText: "00:00:02:06 REC",
        narration: "إعداد كامل بالإضاءة والمايكروفون بدون كاميرا حقيقية وبجودة بث احترافية.",
        keywords: ["REC", "إضاءة", "استوديو"],
        statBadge: "REC",
        durationSec: 5.5,
        threeDProps: {
          variant: "studio_set",
          action: "victory_emote",
          arena: "cyber_vault",
          heroColor: "#0284c7",
          rivalColor: "#f59e0b",
          showObstacles: false,
          isFirst5sHook: false,
        },
      },
    ],
  },
];

export interface FacelessGenerateRequest {
  sourceType: "topic" | "paste" | "youtube";
  topic: string;
  pastedText?: string;
  youtubeUrl?: string;
  styleMode: FacelessStyleId | "auto_mix";
  graphicType: GraphicLookType;
  outputLang: StoryLanguage;
  sceneCount: number;
  targetDurationSec: number;
  aspect: AspectOption;
}

export interface FacelessGenerateResponse {
  title: string;
  summary: string;
  scenes: FacelessScene[];
}
