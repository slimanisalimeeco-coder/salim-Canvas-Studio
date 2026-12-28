// Core Domain Schemas for AI MOTION COLLAGE – SMART CARTOON STORY STUDIO
// 12+ Languages (4 Independent Language Channels), 16 Visual Styles,
// 8 Voice Archetypes, 10 AI Production Agents, Duration Math & Subtitle Exporters

export type StoryMotionNavTab =
  | "dashboard"
  | "import_sources"
  | "story_generator"
  | "characters_studio"
  | "animation_studio"
  | "voice_studio"
  | "storyboard"
  | "video_editor"
  | "export_center"
  | "my_projects";

export type UiLang = "en" | "ar" | "fr";

export type StoryMotionLangCode =
  | "ar_msa"
  | "ar_dz"
  | "en"
  | "fr"
  | "es"
  | "de"
  | "it"
  | "tr"
  | "zh"
  | "ja"
  | "pt"
  | "ru";

export type VoiceProfileRole =
  | "male_narrator"
  | "female_narrator"
  | "child_friendly"
  | "pro_narrator"
  | "dramatic_cinematic"
  | "documentary_voice"
  | "educational_voice"
  | "conversational_voice";

export interface LanguageMeta {
  code: StoryMotionLangCode;
  nameEn: string;
  nativeName: string;
  rtl: boolean;
  ttsLangCode: string;
  voices: Record<VoiceProfileRole, { voiceId: string; label: string }>;
}

export const VOICE_ROLE_LABELS: Record<VoiceProfileRole, { en: string; ar: string }> = {
  male_narrator: { en: "Male Voice", ar: "صوت رجالي" },
  female_narrator: { en: "Female Voice", ar: "صوت نسائي" },
  child_friendly: { en: "Child-Friendly Fictional", ar: "صوت كرتوني للأطفال" },
  pro_narrator: { en: "Narrator Voice", ar: "صوت راوي" },
  dramatic_cinematic: { en: "Dramatic Voice", ar: "صوت درامي" },
  documentary_voice: { en: "Documentary Voice", ar: "صوت وثائقي" },
  educational_voice: { en: "Educational Voice", ar: "صوت تعليمي" },
  conversational_voice: { en: "Conversational Voice", ar: "صوت حواري طبيعي" },
};

export const STORYMOTION_LANGUAGES: LanguageMeta[] = [
  {
    code: "ar_msa",
    nameEn: "Arabic (MSA)",
    nativeName: "العربية الفصحى",
    rtl: true,
    ttsLangCode: "ar",
    voices: {
      male_narrator: { voiceId: "ar-SA-HamedNeural", label: "حامد (فصيح)" },
      female_narrator: { voiceId: "ar-SA-ZariyahNeural", label: "زارية (فصيحة)" },
      child_friendly: { voiceId: "ar-AE-FatimaNeural", label: "فاطمة (لطيفة)" },
      pro_narrator: { voiceId: "ar-JO-TaimNeural", label: "تيم (راوي)" },
      dramatic_cinematic: { voiceId: "ar-QA-MoazNeural", label: "معاذ (درامي)" },
      documentary_voice: { voiceId: "ar-JO-TaimNeural", label: "تيم (وثائقي)" },
      educational_voice: { voiceId: "ar-EG-SalmaNeural", label: "سلمى (تعليمي)" },
      conversational_voice: { voiceId: "ar-KW-FahedNeural", label: "فهد (حواري)" },
    },
  },
  {
    code: "ar_dz",
    nameEn: "Algerian Arabic",
    nativeName: "العربية الجزائرية",
    rtl: true,
    ttsLangCode: "ar",
    voices: {
      male_narrator: { voiceId: "ar-DZ-IsmaelNeural", label: "إسماعيل (الجزائر)" },
      female_narrator: { voiceId: "ar-DZ-AminaNeural", label: "أمينة (الجزائر)" },
      child_friendly: { voiceId: "ar-DZ-AminaNeural", label: "أمينة (ودودة)" },
      pro_narrator: { voiceId: "ar-MA-JamalNeural", label: "جمال (مغاربي)" },
      dramatic_cinematic: { voiceId: "ar-DZ-IsmaelNeural", label: "إسماعيل (درامي)" },
      documentary_voice: { voiceId: "ar-TN-HediNeural", label: "هادي (وثائقي)" },
      educational_voice: { voiceId: "ar-DZ-AminaNeural", label: "أمينة (تعليمية)" },
      conversational_voice: { voiceId: "ar-DZ-IsmaelNeural", label: "إسماعيل (طبيعي)" },
    },
  },
  {
    code: "en",
    nameEn: "English",
    nativeName: "English",
    rtl: false,
    ttsLangCode: "en",
    voices: {
      male_narrator: { voiceId: "en-US-AndrewMultilingualNeural", label: "Andrew HD" },
      female_narrator: { voiceId: "en-US-AvaMultilingualNeural", label: "Ava HD" },
      child_friendly: { voiceId: "en-US-AnaNeural", label: "Ana (Cheerful)" },
      pro_narrator: { voiceId: "en-US-BrianMultilingualNeural", label: "Brian HD" },
      dramatic_cinematic: { voiceId: "en-GB-RyanNeural", label: "Ryan UK (Drama)" },
      documentary_voice: { voiceId: "en-GB-SoniaNeural", label: "Sonia UK (Doc)" },
      educational_voice: { voiceId: "en-US-EmmaMultilingualNeural", label: "Emma HD (Edu)" },
      conversational_voice: { voiceId: "en-US-JennyNeural", label: "Jenny (Natural)" },
    },
  },
  {
    code: "fr",
    nameEn: "French",
    nativeName: "Français",
    rtl: false,
    ttsLangCode: "fr",
    voices: {
      male_narrator: { voiceId: "fr-FR-YvesNeural", label: "Yves" },
      female_narrator: { voiceId: "fr-FR-YvetteNeural", label: "Yvette" },
      child_friendly: { voiceId: "fr-FR-EloiseNeural", label: "Eloïse" },
      pro_narrator: { voiceId: "fr-FR-HenriNeural", label: "Henri" },
      dramatic_cinematic: { voiceId: "fr-FR-RemyMultilingualNeural", label: "Rémy (Drame)" },
      documentary_voice: { voiceId: "fr-FR-HenriNeural", label: "Henri (Doc)" },
      educational_voice: { voiceId: "fr-FR-VivienneMultilingualNeural", label: "Vivienne" },
      conversational_voice: { voiceId: "fr-FR-DeniseNeural", label: "Denise" },
    },
  },
  {
    code: "es",
    nameEn: "Spanish",
    nativeName: "Español",
    rtl: false,
    ttsLangCode: "es",
    voices: {
      male_narrator: { voiceId: "es-ES-AlvaroNeural", label: "Álvaro" },
      female_narrator: { voiceId: "es-ES-ElviraNeural", label: "Elvira" },
      child_friendly: { voiceId: "es-MX-DaliaNeural", label: "Dalia" },
      pro_narrator: { voiceId: "es-MX-JorgeNeural", label: "Jorge" },
      dramatic_cinematic: { voiceId: "es-ES-AlvaroNeural", label: "Álvaro (Drama)" },
      documentary_voice: { voiceId: "es-MX-JorgeNeural", label: "Jorge (Doc)" },
      educational_voice: { voiceId: "es-ES-XimenaNeural", label: "Ximena" },
      conversational_voice: { voiceId: "es-ES-ElviraNeural", label: "Elvira" },
    },
  },
  {
    code: "de",
    nameEn: "German",
    nativeName: "Deutsch",
    rtl: false,
    ttsLangCode: "de",
    voices: {
      male_narrator: { voiceId: "de-DE-ChristophNeural", label: "Christoph" },
      female_narrator: { voiceId: "de-DE-TanjaNeural", label: "Tanja" },
      child_friendly: { voiceId: "de-DE-GiselaNeural", label: "Gisela" },
      pro_narrator: { voiceId: "de-DE-ConradNeural", label: "Conrad" },
      dramatic_cinematic: { voiceId: "de-DE-KillianNeural", label: "Killian" },
      documentary_voice: { voiceId: "de-DE-ConradNeural", label: "Conrad (Dok)" },
      educational_voice: { voiceId: "de-DE-KatjaNeural", label: "Katja" },
      conversational_voice: { voiceId: "de-DE-AmalaNeural", label: "Amala" },
    },
  },
  {
    code: "it",
    nameEn: "Italian",
    nativeName: "Italiano",
    rtl: false,
    ttsLangCode: "it",
    voices: {
      male_narrator: { voiceId: "it-IT-DiegoNeural", label: "Diego" },
      female_narrator: { voiceId: "it-IT-ElsaNeural", label: "Elsa" },
      child_friendly: { voiceId: "it-IT-IsabellaNeural", label: "Isabella" },
      pro_narrator: { voiceId: "it-IT-GiuseppeNeural", label: "Giuseppe" },
      dramatic_cinematic: { voiceId: "it-IT-DiegoNeural", label: "Diego" },
      documentary_voice: { voiceId: "it-IT-GiuseppeNeural", label: "Giuseppe" },
      educational_voice: { voiceId: "it-IT-PalmiraNeural", label: "Palmira" },
      conversational_voice: { voiceId: "it-IT-ElsaNeural", label: "Elsa" },
    },
  },
  {
    code: "tr",
    nameEn: "Turkish",
    nativeName: "Türkçe",
    rtl: false,
    ttsLangCode: "tr",
    voices: {
      male_narrator: { voiceId: "tr-TR-AhmetNeural", label: "Ahmet" },
      female_narrator: { voiceId: "tr-TR-EmelNeural", label: "Emel" },
      child_friendly: { voiceId: "tr-TR-EmelNeural", label: "Emel" },
      pro_narrator: { voiceId: "tr-TR-AhmetNeural", label: "Ahmet" },
      dramatic_cinematic: { voiceId: "tr-TR-AhmetNeural", label: "Ahmet" },
      documentary_voice: { voiceId: "tr-TR-AhmetNeural", label: "Ahmet" },
      educational_voice: { voiceId: "tr-TR-EmelNeural", label: "Emel" },
      conversational_voice: { voiceId: "tr-TR-EmelNeural", label: "Emel" },
    },
  },
  {
    code: "zh",
    nameEn: "Chinese",
    nativeName: "中文",
    rtl: false,
    ttsLangCode: "zh",
    voices: {
      male_narrator: { voiceId: "zh-CN-YunxiNeural", label: "Yunxi" },
      female_narrator: { voiceId: "zh-CN-XiaoxiaoNeural", label: "Xiaoxiao" },
      child_friendly: { voiceId: "zh-CN-XiaoyiNeural", label: "Xiaoyi" },
      pro_narrator: { voiceId: "zh-CN-YunjianNeural", label: "Yunjian" },
      dramatic_cinematic: { voiceId: "zh-CN-YunzeNeural", label: "Yunze" },
      documentary_voice: { voiceId: "zh-CN-YunjianNeural", label: "Yunjian" },
      educational_voice: { voiceId: "zh-CN-XiaoxiaoNeural", label: "Xiaoxiao" },
      conversational_voice: { voiceId: "zh-CN-YunxiNeural", label: "Yunxi" },
    },
  },
  {
    code: "ja",
    nameEn: "Japanese",
    nativeName: "日本語",
    rtl: false,
    ttsLangCode: "ja",
    voices: {
      male_narrator: { voiceId: "ja-JP-KeitaNeural", label: "Keita" },
      female_narrator: { voiceId: "ja-JP-NanamiNeural", label: "Nanami" },
      child_friendly: { voiceId: "ja-JP-AoiNeural", label: "Aoi" },
      pro_narrator: { voiceId: "ja-JP-DaichiNeural", label: "Daichi" },
      dramatic_cinematic: { voiceId: "ja-JP-KeitaNeural", label: "Keita" },
      documentary_voice: { voiceId: "ja-JP-DaichiNeural", label: "Daichi" },
      educational_voice: { voiceId: "ja-JP-ShioriNeural", label: "Shiori" },
      conversational_voice: { voiceId: "ja-JP-NanamiNeural", label: "Nanami" },
    },
  },
  {
    code: "pt",
    nameEn: "Portuguese",
    nativeName: "Português",
    rtl: false,
    ttsLangCode: "pt",
    voices: {
      male_narrator: { voiceId: "pt-BR-AntonioNeural", label: "Antônio" },
      female_narrator: { voiceId: "pt-BR-FranciscaNeural", label: "Francisca" },
      child_friendly: { voiceId: "pt-BR-ThalitaNeural", label: "Thalita" },
      pro_narrator: { voiceId: "pt-PT-DuarteNeural", label: "Duarte" },
      dramatic_cinematic: { voiceId: "pt-BR-AntonioNeural", label: "Antônio" },
      documentary_voice: { voiceId: "pt-PT-DuarteNeural", label: "Duarte" },
      educational_voice: { voiceId: "pt-BR-FranciscaNeural", label: "Francisca" },
      conversational_voice: { voiceId: "pt-BR-ThalitaNeural", label: "Thalita" },
    },
  },
  {
    code: "ru",
    nameEn: "Russian",
    nativeName: "Русский",
    rtl: false,
    ttsLangCode: "ru",
    voices: {
      male_narrator: { voiceId: "ru-RU-DmitryNeural", label: "Dmitry" },
      female_narrator: { voiceId: "ru-RU-SvetlanaNeural", label: "Svetlana" },
      child_friendly: { voiceId: "ru-RU-DariyaNeural", label: "Dariya" },
      pro_narrator: { voiceId: "ru-RU-DmitryNeural", label: "Dmitry" },
      dramatic_cinematic: { voiceId: "ru-RU-DmitryNeural", label: "Dmitry" },
      documentary_voice: { voiceId: "ru-RU-DmitryNeural", label: "Dmitry" },
      educational_voice: { voiceId: "ru-RU-SvetlanaNeural", label: "Svetlana" },
      conversational_voice: { voiceId: "ru-RU-SvetlanaNeural", label: "Svetlana" },
    },
  },
];

export type CartoonStyleId =
  | "trad_2d"
  | "pixar_3d"
  | "anime"
  | "paper_cutout"
  | "motion_collage"
  | "mixed_media"
  | "stop_motion"
  | "watercolor"
  | "comic_book"
  | "flat_minimal"
  | "clay_animation"
  | "cinematic_story"
  | "whiteboard"
  | "vintage_cartoon"
  | "motion_infographic"
  | "photo_to_cartoon";

export interface CartoonStyleDef {
  id: CartoonStyleId;
  nameEn: string;
  nameAr: string;
  category: string;
  bg1: string;
  bg2: string;
  accent: string;
  outline: string;
  softShading: boolean;
  isPaperOrBoard?: boolean;
  descEn: string;
  charBehavior: string;
  bgStyle: string;
  animBehavior: string;
  transitionDefault: StoryMotionScene["transition"];
}

export const CARTOON_ANIMATION_STYLES: CartoonStyleDef[] = [
  {
    id: "trad_2d",
    nameEn: "2D Cartoon Animation",
    nameAr: "رسوم متحركة 2D",
    category: "2D Cartoon",
    bg1: "#0284C7",
    bg2: "#7DD3FC",
    accent: "#FACC15",
    outline: "#0F172A",
    softShading: false,
    descEn: "Crisp hand-inked outlines, expressive squash-and-stretch poses, vibrant Saturday morning palette.",
    charBehavior: "Bold outlines, lively eye blinks, bouncy hand gestures",
    bgStyle: "Layered painted sky & stylized rounded hills",
    animBehavior: "Smooth 60fps squash-and-stretch easing",
    transitionDefault: "slide_left",
  },
  {
    id: "pixar_3d",
    nameEn: "3D Pixar-Inspired Cartoon",
    nameAr: "أنيميشن ثلاثي الأبعاد",
    category: "3D Studio",
    bg1: "#0F172A",
    bg2: "#2563EB",
    accent: "#FB923C",
    outline: "#020617",
    softShading: true,
    descEn: "Original cinematic 3D cartoon aesthetics with volumetric rim lights and warm soft subsurface shading.",
    charBehavior: "Soft rounded 3D volumes, warm rim highlights",
    bgStyle: "Atmospheric bokeh depth & studio horizon",
    animBehavior: "Fluid overlapping cinematic dolly & idle arcs",
    transitionDefault: "zoom_dissolve",
  },
  {
    id: "anime",
    nameEn: "Anime",
    nameAr: "أنمي",
    category: "Eastern",
    bg1: "#1E1B4B",
    bg2: "#EC4899",
    accent: "#38BDF8",
    outline: "#0F172A",
    softShading: false,
    descEn: "Sharp two-tone cel shading, luminous sky flares, dynamic action speed lines.",
    charBehavior: "Large expressive highlights, sharp cel shadow bands",
    bgStyle: "Gradient dusk skies with dramatic motion rays",
    animBehavior: "Snappy accent poses + dynamic zoom kicks",
    transitionDefault: "slide_left",
  },
  {
    id: "paper_cutout",
    nameEn: "Paper Cutout Animation",
    nameAr: "قصاصات ورقية متحركة",
    category: "Cutout Craft",
    bg1: "#1C1917",
    bg2: "#44403C",
    accent: "#F59E0B",
    outline: "#FAFAF9",
    softShading: true,
    descEn: "Layered construction paper planes casting crisp physical drop shadows in stepped motion.",
    charBehavior: "Tactile layered paper joints with white trim edge",
    bgStyle: "Stacked folded paper ridges & cutout sun",
    animBehavior: "12fps crafted paper puppet pivots & parallax",
    transitionDefault: "wipe_mask",
  },
  {
    id: "motion_collage",
    nameEn: "Motion Collage",
    nameAr: "موشن كولاج احترافي",
    category: "Collage",
    bg1: "#090D16",
    bg2: "#1E293B",
    accent: "#22D3EE",
    outline: "#F8FAFC",
    softShading: true,
    descEn: "Editorial multi-layered collage blending torn paper cutouts, floating frames, halftone strips, and kinetic text.",
    charBehavior: "Sticker-rimmed character composited over editorial frames",
    bgStyle: "Grid paper + floating Polaroid layers + torn edge strips",
    animBehavior: "Multi-plane parallax drift + snap rotation + kinetic banners",
    transitionDefault: "morph",
  },
  {
    id: "mixed_media",
    nameEn: "Mixed Media",
    nameAr: "وسائط مختلطة",
    category: "Collage",
    bg1: "#1E1B4B",
    bg2: "#312E81",
    accent: "#F472B6",
    outline: "#E2E8F0",
    softShading: true,
    descEn: "Combines 2D inked doodles, halftone photography textures, glowing UI stickers, and paint strokes.",
    charBehavior: "Hand-inked character paired with chalk & tape doodles",
    bgStyle: "Textured dark canvas with neon scribble callouts",
    animBehavior: "Jittering marker overlays + layered camera pans",
    transitionDefault: "wipe_mask",
  },
  {
    id: "stop_motion",
    nameEn: "Stop Motion",
    nameAr: "ستوب موشن",
    category: "Tactile",
    bg1: "#27272A",
    bg2: "#52525B",
    accent: "#F59E0B",
    outline: "#18181B",
    softShading: true,
    descEn: "Miniature tabletop diorama aesthetics captured at classic 10fps tactile frame cadence.",
    charBehavior: "Sculpted miniature proportions with felt/wood textures",
    bgStyle: "Studio miniature tabletop stage & warm practical lamp",
    animBehavior: "Authentic stepped 10fps stop-motion cadence",
    transitionDefault: "iris",
  },
  {
    id: "watercolor",
    nameEn: "Watercolor Illustration",
    nameAr: "ألوان مائية فنية",
    category: "Illustrated",
    bg1: "#FFFBEB",
    bg2: "#FDE68A",
    accent: "#0D9488",
    outline: "#78350F",
    softShading: true,
    isPaperOrBoard: true,
    descEn: "Warm cold-press paper texture, soft pastel pigment blooms, storybook ink contours.",
    charBehavior: "Delicate sepia ink lines with soft wash fills",
    bgStyle: "Cold-press paper with bleeding pastel washes",
    animBehavior: "Gentle floating storybook camera drifts",
    transitionDefault: "fade",
  },
  {
    id: "comic_book",
    nameEn: "Comic Book",
    nameAr: "كوميكس مصورة",
    category: "Graphic",
    bg1: "#7C2D12",
    bg2: "#F59E0B",
    accent: "#EF4444",
    outline: "#090D16",
    softShading: false,
    descEn: "Bold halftone dot patterns, thick graphic ink borders, dynamic action bursts.",
    charBehavior: "Heavy comic inks & high-contrast pop lighting",
    bgStyle: "Halftone dot gradient + comic panel borders",
    animBehavior: "Punchy panel zooms & impact flashes",
    transitionDefault: "wipe_mask",
  },
  {
    id: "flat_minimal",
    nameEn: "Flat Vector Animation",
    nameAr: "رسوم فيكتور مسطحة",
    category: "Vector",
    bg1: "#F1F5F9",
    bg2: "#E2E8F0",
    accent: "#2563EB",
    outline: "transparent",
    softShading: false,
    descEn: "Clean borderless geometric forms with modern studio spacing and crisp pastel cards.",
    charBehavior: "Clean geometric silhouettes with zero heavy outlines",
    bgStyle: "Minimalist horizon layers & floating UI cards",
    animBehavior: "Crisp cubic-bezier motion sweeps",
    transitionDefault: "slide_left",
  },
  {
    id: "clay_animation",
    nameEn: "Clay Animation",
    nameAr: "أنيميشن صلصال",
    category: "Tactile",
    bg1: "#1E293B",
    bg2: "#475569",
    accent: "#FB7185",
    outline: "#334155",
    softShading: true,
    descEn: "Rounded matte polymer clay shading, cozy tactile curves, soft thumbprint highlights.",
    charBehavior: "Chunky rounded clay proportions with soft specular highlights",
    bgStyle: "Cozy sculpted clay landscape",
    animBehavior: "Stepped tactile 12fps clay morphing",
    transitionDefault: "morph",
  },
  {
    id: "cinematic_story",
    nameEn: "Cinematic Storytelling",
    nameAr: "سرد سينمائي",
    category: "Film",
    bg1: "#020617",
    bg2: "#0F172A",
    accent: "#F5C451",
    outline: "#020617",
    softShading: true,
    descEn: "2.39:1 letterbox framing, dramatic chiaroscuro depth, golden hour rim flares.",
    charBehavior: "Expressive shadowed contours with golden rim edge",
    bgStyle: "Widescreen letterbox stage & moody atmospheric haze",
    animBehavior: "Slow dramatic dolly-in & cross-dissolve",
    transitionDefault: "zoom_dissolve",
  },
  {
    id: "whiteboard",
    nameEn: "Whiteboard Animation",
    nameAr: "السبورة البيضاء",
    category: "Educational",
    bg1: "#FFFFFF",
    bg2: "#F8FAFC",
    accent: "#2563EB",
    outline: "#0F172A",
    softShading: false,
    isPaperOrBoard: true,
    descEn: "Hand-drawn dry-erase marker illustrations on a bright educational studio board.",
    charBehavior: "Crisp blue/black marker sketch lines on white",
    bgStyle: "Studio whiteboard grid & hand-drawn callout diagrams",
    animBehavior: "Progressive sketch reveal & crisp pointer cues",
    transitionDefault: "wipe_mask",
  },
  {
    id: "vintage_cartoon",
    nameEn: "Vintage Cartoon",
    nameAr: "كرتون كلاسيكي قديم",
    category: "Retro",
    bg1: "#292524",
    bg2: "#78716C",
    accent: "#FDE68A",
    outline: "#1C1917",
    softShading: false,
    descEn: "1930s–50s nostalgic sepia film vignette, ink rubber-hose curves, subtle projector grain.",
    charBehavior: "Classic ink rubber-hose silhouettes with pie-cut eyes",
    bgStyle: "Aged sepia horizon with subtle film scratches & vignette",
    animBehavior: "Rhythmic vintage bounce & iris-out transitions",
    transitionDefault: "iris",
  },
  {
    id: "motion_infographic",
    nameEn: "Educational Infographic",
    nameAr: "إنفوجرافيك تعليمي متحرك",
    category: "Explainer",
    bg1: "#0B1120",
    bg2: "#1E293B",
    accent: "#00E5FF",
    outline: "#38BDF8",
    softShading: true,
    descEn: "Animated HUD charts, live maps, step-by-step diagrams, and kinetic metric callouts.",
    charBehavior: "Clean explainer host pointing to live charts",
    bgStyle: "Tech blueprint grid + animated bar/ring diagrams",
    animBehavior: "Data-driven sweep reveals & glowing diagram nodes",
    transitionDefault: "morph",
  },
  {
    id: "photo_to_cartoon",
    nameEn: "Photo-to-Cartoon Transform",
    nameAr: "تحويل الصور إلى كرتون",
    category: "Hybrid",
    bg1: "#111827",
    bg2: "#374151",
    accent: "#38BDF8",
    outline: "#030712",
    softShading: true,
    descEn: "Transforms your uploaded reference photos into cel-shaded cartoon scenes with bold ink contours.",
    charBehavior: "High-contrast cel-inked hero over stylized photo canvas",
    bgStyle: "Stylized posterized reference photo backdrop with depth parallax",
    animBehavior: "2.5D Ken Burns parallax + comic contour overlay",
    transitionDefault: "zoom_dissolve",
  },
];

export type StorytellingMode = "educational" | "cinematic_cartoon" | "documentary_motion";

export type StoryGenre =
  | "general"
  | "historical"
  | "scientific"
  | "economic"
  | "children"
  | "adventure_fantasy"
  | "business"
  | "social_awareness"
  | "educational_course";

export const STORY_GENRE_LABELS: Record<StoryGenre, { en: string; ar: string }> = {
  general: { en: "General Adaptation", ar: "اقتباس عام" },
  historical: { en: "Historical Story", ar: "قصة تاريخية" },
  scientific: { en: "Scientific Explanation", ar: "شرح علمي" },
  economic: { en: "Economic Story", ar: "قصة اقتصادية" },
  children: { en: "Children's Story", ar: "قصة للأطفال" },
  adventure_fantasy: { en: "Adventure & Fantasy", ar: "مغامرة وخيال" },
  business: { en: "Business Storytelling", ar: "سرد لريادة الأعمال" },
  social_awareness: { en: "Social Awareness", ar: "توعية مجتمعية" },
  educational_course: { en: "Educational Course", ar: "درس أو دورة تعليمية" },
};

export interface PipelineAgentStage {
  id: number;
  name: string;
  role: string;
  status: "idle" | "running" | "done" | "fallback";
  outputNote: string;
}

export const AI_PRODUCTION_AGENTS: Array<{ id: number; name: string; role: string }> = [
  { id: 1, name: "Agent 1: Source Analyzer", role: "Extracts facts, entities, dates & structure from all sources" },
  { id: 2, name: "Agent 2: Story Writer", role: "Builds coherent narrative arc respecting source truth" },
  { id: 3, name: "Agent 3: Script Editor", role: "Polishes pacing, clarity & target audience language" },
  { id: 4, name: "Agent 4: Character Designer", role: "Locks consistent faces, outfits & visual identity" },
  { id: 5, name: "Agent 5: Scene Designer", role: "Plans backgrounds, props & spatial staging" },
  { id: 6, name: "Agent 6: Visual Prompt Engineer", role: "Crafts style-faithful image & collage prompts" },
  { id: 7, name: "Agent 7: Animation Director", role: "Choreographs parallax, cutouts, camera & actions" },
  { id: 8, name: "Agent 8: Voice Director", role: "Assigns neural voices, accents, pitch & emotions" },
  { id: 9, name: "Agent 9: Sound Designer", role: "Synchronizes SFX, ambient beds & music mood" },
  { id: 10, name: "Agent 10: Video Quality Controller", role: "Verifies duration math, subtitles & export render" },
];

export type VideoFormatAspect = "16:9" | "9:16" | "1:1" | "4:5" | "custom";
export type VideoQualityTier = "720p" | "1080p" | "4k";
export type ExportFileFormat =
  | "mp4"
  | "webm"
  | "gif"
  | "mp3"
  | "srt"
  | "vtt"
  | "storyboard_pdf"
  | "scene_pngs"
  | "project_json";

export const DURATION_PRESETS: Array<{ sec: number; label: string }> = [
  { sec: 15, label: "15s" },
  { sec: 30, label: "30s" },
  { sec: 60, label: "60s" },
  { sec: 120, label: "2 min" },
  { sec: 180, label: "3 min" },
  { sec: 300, label: "5 min" },
  { sec: 600, label: "10 min" },
  { sec: 900, label: "15 min" },
  { sec: 1200, label: "20 min" },
];

export function calculateScenePlanForDuration(totalSec: number): {
  sceneCount: number;
  secPerScene: number;
  transitionSec: number;
  targetWordsPerScene: number;
} {
  const clamped = Math.max(15, Math.min(1200, Math.round(totalSec)));
  const sceneCount =
    clamped <= 20 ? 3 :
    clamped <= 45 ? 5 :
    clamped <= 90 ? 7 :
    clamped <= 180 ? 10 :
    clamped <= 360 ? 14 :
    clamped <= 720 ? 20 : 28;
  const secPerScene = Math.max(4, Math.round((clamped / sceneCount) * 10) / 10);
  const transitionSec = clamped <= 30 ? 0.35 : 0.55;
  const targetWordsPerScene = Math.max(10, Math.round(secPerScene * 2.3));
  return { sceneCount, secPerScene, transitionSec, targetWordsPerScene };
}

export type SourceInputKind = "youtube" | "file" | "website" | "text";

export interface ImportedSourceItem {
  id: string;
  kind: SourceInputKind;
  title: string;
  metaLabel: string;
  rawText: string;
  detectedLang: string;
  extractionMethod: string;
  thumbnailDataUrl?: string;
}

export interface StoryMotionCharacter {
  id: string;
  name: string;
  role: string;
  personality: string;
  voiceRole: VoiceProfileRole;
  voiceId: string;
  skinTone: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  posX: number;
}

export interface StoryMotionScene {
  id: string;
  sceneNumber: number;
  title: string;
  durationSec: number;
  visualDescription: string;
  visualPrompt: string;
  backgroundDesc: string;
  cameraAngle: "eye_level" | "wide" | "close_up" | "low_angle" | "overhead";
  cameraMovement: "static" | "zoom_in" | "zoom_out" | "pan_left" | "pan_right" | "dolly_push" | "rotate_tilt";
  animationInstructions: string;
  speakerName: string;
  speakerCharId: string;
  dialogue: string;
  narration: string;
  overlayText: string;
  sfx: string;
  musicMood: string;
  transition: "fade" | "slide_left" | "iris" | "zoom_dissolve" | "morph" | "wipe_mask";
  charPosX: number;
  charPosY: number;
  charScale: number;
  expression: "happy" | "curious" | "determined" | "surprised" | "calm";
  action: "idle" | "walk" | "point" | "celebrate" | "explain";
  customImageDataUrl?: string;
  sourceGrounded?: boolean;
}

export interface StoryMotionProject {
  id: string;
  name: string;
  updatedAt: string;
  // Independent 4-channel multilingual system
  storyLang: StoryMotionLangCode;
  narrationLang: StoryMotionLangCode;
  dialogueLang: StoryMotionLangCode;
  subtitleLang: StoryMotionLangCode;
  outputLang: StoryMotionLangCode;
  detectedSourceLang: string;
  preserveTechTerms: boolean;
  storytellingMode: StorytellingMode;
  storyGenre: StoryGenre;
  styleId: CartoonStyleId;
  referenceStyleImageDataUrl?: string;
  aspectRatio: VideoFormatAspect;
  customWidth: number;
  customHeight: number;
  quality: VideoQualityTier;
  targetDurationSec: number;
  animationIntensity: number;
  lightingMode: "studio_warm" | "cinematic_dramatic" | "bright_day" | "neon_cyber";
  voiceSettings: {
    role: VoiceProfileRole;
    voiceId: string;
    speed: number;
    pitchHz: number;
    emotion: "natural" | "enthusiastic" | "calm" | "dramatic" | "storyteller";
    volume: number;
    sentencePauseMs: number;
    muted: boolean;
  };
  bgmSettings: {
    enabled: boolean;
    mood: "cinematic" | "upbeat" | "calm" | "action" | "mystery";
    volume: number;
  };
  sources: ImportedSourceItem[];
  mainTopic: string;
  keyFacts: string[];
  creativeNotes: string[];
  characters: StoryMotionCharacter[];
  scenes: StoryMotionScene[];
}

export function getResolutionForProject(
  aspect: VideoFormatAspect,
  quality: VideoQualityTier,
  cw = 1280,
  ch = 720
): { w: number; h: number } {
  const mult = quality === "4k" ? 2 : quality === "1080p" ? 1 : 0.6667;
  if (aspect === "custom") {
    return {
      w: Math.max(320, Math.min(3840, Math.round(cw / 2) * 2)),
      h: Math.max(320, Math.min(2160, Math.round(ch / 2) * 2)),
    };
  }
  const base =
    aspect === "9:16"
      ? { w: 1080, h: 1920 }
      : aspect === "1:1"
      ? { w: 1080, h: 1080 }
      : aspect === "4:5"
      ? { w: 1080, h: 1350 }
      : { w: 1920, h: 1080 };
  return {
    w: Math.round((base.w * mult) / 2) * 2,
    h: Math.round((base.h * mult) / 2) * 2,
  };
}

export function generateSrtSubtitles(scenes: StoryMotionScene[]): string {
  let cursor = 0;
  const fmt = (sec: number) => {
    const ms = Math.round((sec % 1) * 1000);
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
  };
  return scenes
    .map((sc, i) => {
      const start = cursor;
      const end = cursor + sc.durationSec;
      cursor = end;
      const line = sc.dialogue || sc.narration || sc.title;
      return `${i + 1}\n${fmt(start)} --> ${fmt(end)}\n${sc.speakerName}: ${line}\n`;
    })
    .join("\n");
}

export function generateVttSubtitles(scenes: StoryMotionScene[]): string {
  const srt = generateSrtSubtitles(scenes).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
  return `WEBVTT\n\n${srt}`;
}

export function createStarterStoryMotionProject(
  lang: StoryMotionLangCode = "en"
): StoryMotionProject {
  const isAr = lang === "ar_msa" || lang === "ar_dz";
  const langMeta = STORYMOTION_LANGUAGES.find((l) => l.code === lang) ?? STORYMOTION_LANGUAGES[2];
  return {
    id: `proj_${Date.now()}`,
    name: isAr ? "موشن كولاج: مدن الطاقة النظيفة" : "Motion Collage: Solar Smart Cities",
    updatedAt: new Date().toISOString(),
    storyLang: lang,
    narrationLang: lang,
    dialogueLang: lang,
    subtitleLang: lang,
    outputLang: lang,
    detectedSourceLang: isAr ? "Arabic" : "English",
    preserveTechTerms: true,
    storytellingMode: "educational",
    storyGenre: "scientific",
    styleId: "motion_collage",
    aspectRatio: "16:9",
    customWidth: 1920,
    customHeight: 1080,
    quality: "1080p",
    targetDurationSec: 30,
    animationIntensity: 1.0,
    lightingMode: "studio_warm",
    voiceSettings: {
      role: "pro_narrator",
      voiceId: langMeta.voices.pro_narrator.voiceId,
      speed: 1.0,
      pitchHz: 0,
      emotion: "natural",
      volume: 0.95,
      sentencePauseMs: 250,
      muted: false,
    },
    bgmSettings: { enabled: true, mood: "cinematic", volume: 0.25 },
    sources: [
      {
        id: "src_starter_1",
        kind: "text",
        title: isAr ? "وثيقة مصدرية: الطاقة الشمسية" : "Source Note: Solar Grid Architecture",
        metaLabel: "Direct Text · Verified",
        rawText: isAr
          ? "تستقبل الصحراء إشعاعاً شمسياً يتجاوز 3000 ساعة سنوياً. تقوم الخلايا الكهروضوئية بتحويل الفوتونات إلى كهرباء مباشرة تُخزن في بطاريات ذكية لتغذية المدن والمزارع على مدار الساعة."
          : "Desert solar corridors receive over 3,000 sunshine hours every year. Photovoltaic silicon layers convert incoming photons directly into DC electricity stored in smart battery banks to power cities and farms 24/7.",
        detectedLang: isAr ? "ar" : "en",
        extractionMethod: "direct_text",
      },
    ],
    mainTopic: isAr ? "تحويل الطاقة الشمسية عبر الموشن كولاج" : "How Solar Smart Grids Power Cities",
    keyFacts: isAr
      ? [
          "أكثر من 3000 ساعة سطوع شمسي سنوياً في المناطق الصحراوية",
          "الخلايا الكهروضوئية تحول الفوتونات مباشرة إلى تيار كهربائي",
          "البطاريات الذكية تضمن استمرار الكهرباء بعد غروب الشمس",
        ]
      : [
          "Over 3,000 sunshine hours annually in solar corridors",
          "Photovoltaic cells convert photons directly into electricity",
          "Smart battery storage sustains clean energy after sunset",
        ],
    creativeNotes: [
      isAr ? "تقديم المعلومة بأسلوب كولاج بصري وشخصيتين تفاعليتين" : "Editorial motion collage layering with two animated hosts",
    ],
    characters: [
      {
        id: "char_hero",
        name: isAr ? "رامي" : "Rami",
        role: "Lead Host",
        personality: "Energetic science storyteller",
        voiceRole: "male_narrator",
        voiceId: langMeta.voices.male_narrator.voiceId,
        skinTone: "#F2C49B",
        hairColor: "#1E293B",
        outfitColor: "#0EA5E9",
        accentColor: "#F59E0B",
        posX: 0.35,
      },
      {
        id: "char_guide",
        name: isAr ? "ليلى" : "Lina",
        role: "Systems Architect",
        personality: "Analytical visual guide",
        voiceRole: "female_narrator",
        voiceId: langMeta.voices.female_narrator.voiceId,
        skinTone: "#E6B48F",
        hairColor: "#451A03",
        outfitColor: "#8B5CF6",
        accentColor: "#22D3EE",
        posX: 0.65,
      },
    ],
    scenes: [
      {
        id: "sm_sc_1",
        sceneNumber: 1,
        title: isAr ? "طاقة الشمس الوفيرة" : "3,000 Hours of Sunlight",
        durationSec: 6,
        visualDescription: "Cutout desert ridge with floating solar frames and kinetic daylight typography.",
        visualPrompt: "Motion collage editorial scene, golden desert ridge paper cutout, glowing sun beams, clean cyan data frames",
        backgroundDesc: "Layered desert collage grid",
        cameraAngle: "wide",
        cameraMovement: "zoom_in",
        animationInstructions: "Rami steps forward pointing at floating photon layers",
        speakerName: isAr ? "رامي" : "Rami",
        speakerCharId: "char_hero",
        dialogue: isAr
          ? "تستقبل المناطق الصحراوية أكثر من ثلاثة آلاف ساعة شمسية كل عام!"
          : "Desert solar corridors receive over three thousand sunshine hours every single year!",
        narration: isAr ? "مقدمة القصة" : "Opening fact",
        overlayText: "3,000+ Sunshine Hours",
        sfx: "warm_chime",
        musicMood: "cinematic",
        transition: "morph",
        charPosX: 0.36,
        charPosY: 0.78,
        charScale: 1.0,
        expression: "curious",
        action: "point",
        sourceGrounded: true,
      },
      {
        id: "sm_sc_2",
        sceneNumber: 2,
        title: isAr ? "آلية الخلايا الكهروضوئية" : "Inside Photovoltaic Cells",
        durationSec: 6,
        visualDescription: "Collage of silicon wafer diagram with glowing cyan electron streams.",
        visualPrompt: "Editorial mixed media illustration of solar panel layers transforming light photons into blue energy waves",
        backgroundDesc: "Blue studio diagram collage",
        cameraAngle: "eye_level",
        cameraMovement: "pan_right",
        animationInstructions: "Lina explains cleanly beside animated bar telemetry",
        speakerName: isAr ? "ليلى" : "Lina",
        speakerCharId: "char_guide",
        dialogue: isAr
          ? "تقوم الخلايا الكهروضوئية بتحويل الفوتونات مباشرة إلى تيار كهربائي نظيف."
          : "Photovoltaic silicon layers transform those photons directly into clean electric current.",
        narration: isAr ? "آلية التحويل" : "Conversion mechanics",
        overlayText: "Photons → DC Electricity",
        sfx: "spark_pop",
        musicMood: "upbeat",
        transition: "wipe_mask",
        charPosX: 0.64,
        charPosY: 0.78,
        charScale: 1.05,
        expression: "happy",
        action: "explain",
        sourceGrounded: true,
      },
      {
        id: "sm_sc_3",
        sceneNumber: 3,
        title: isAr ? "تخزين البطاريات الذكية" : "Smart Storage Banks",
        durationSec: 6,
        visualDescription: "Twilight cutout city silhouette powered by rising battery telemetry bars.",
        visualPrompt: "Layered paper cutout evening skyline illuminated by cyan smart grid battery nodes",
        backgroundDesc: "Twilight city collage",
        cameraAngle: "wide",
        cameraMovement: "dolly_push",
        animationInstructions: "Rami walks smoothly as grid storage indicators light up",
        speakerName: isAr ? "رامي" : "Rami",
        speakerCharId: "char_hero",
        dialogue: isAr
          ? "وبفضل البطاريات الذكية، تستمر الكهرباء بالوصول للمدن والمزارع ليلاً ونهاراً."
          : "With smart grid storage, clean energy keeps reaching cities and farms day and night.",
        narration: isAr ? "الاستمرارية" : "24/7 delivery",
        overlayText: "24/7 Smart Grid Storage",
        sfx: "whoosh",
        musicMood: "calm",
        transition: "slide_left",
        charPosX: 0.46,
        charPosY: 0.78,
        charScale: 1.0,
        expression: "determined",
        action: "walk",
        sourceGrounded: true,
      },
      {
        id: "sm_sc_4",
        sceneNumber: 4,
        title: isAr ? "مستقبل مستدام" : "Clean Energy Future",
        durationSec: 6,
        visualDescription: "Celebratory motion collage composition uniting solar arcs and vibrant city skyline.",
        visualPrompt: "Vibrant cartoon motion collage finale, sunlit green city valley, bold kinetic headline",
        backgroundDesc: "Sunlit eco-city horizon",
        cameraAngle: "low_angle",
        cameraMovement: "zoom_out",
        animationInstructions: "Lina celebrates cleanly while collage cards settle",
        speakerName: isAr ? "ليلى" : "Lina",
        speakerCharId: "char_guide",
        dialogue: isAr
          ? "كل شعاع شمس يتحول اليوم إلى طاقة ذكية تخدم مستقبلنا المشترك."
          : "Every beam of sunlight becomes reliable clean energy powering our shared future.",
        narration: isAr ? "الخاتمة" : "Conclusion",
        overlayText: "Clean Solar Future",
        sfx: "success_chime",
        musicMood: "cinematic",
        transition: "iris",
        charPosX: 0.5,
        charPosY: 0.78,
        charScale: 1.05,
        expression: "happy",
        action: "celebrate",
        sourceGrounded: true,
      },
    ],
  };
}
