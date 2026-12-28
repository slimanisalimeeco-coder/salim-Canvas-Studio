export type ComicStyleCategory =
  | "superhero"
  | "anime_studio"
  | "anime_series"
  | "cartoon_studio"
  | "pop_gaming";

export type ComicOverlayKind =
  | "halftone"
  | "rain_noir"
  | "bullseye"
  | "rubberhose"
  | "pastel_sparkle"
  | "ukiyo_wave"
  | "hud_grid"
  | "speed_burst"
  | "painted_clouds"
  | "glam_bokeh"
  | "mixed_media"
  | "mecha_grid"
  | "court_lines"
  | "classic_ink";

export type ComicStyleId =
  // Original 12
  | "marvel_heroic"
  | "dc_noir"
  | "manga_bw"
  | "manga_color"
  | "nickelodeon_90s"
  | "cartoon_network"
  | "spiderverse_pop"
  | "european_bd"
  | "cyber_comic"
  | "retro_golden"
  | "webtoon_vertical"
  | "chibi_kids"
  // Requested Superheroes
  | "batman_gotham"
  | "superman_metropolis"
  | "spiderman_web"
  | "hulk_smash"
  | "ironman_tech"
  // Requested Cartoons / Studios / Gaming / Pop
  | "super_mario"
  | "mr_bean_comedy"
  | "hello_kitty_pastel"
  | "barbie_dream"
  | "disney_classic"
  | "mickey_vintage"
  | "tom_jerry_chase"
  | "warner_bros_acme"
  | "bugs_bunny_looney"
  | "gumball_mixed"
  | "finn_jake_ooo"
  | "maruko_nostalgia"
  // Requested Anime Series
  | "demon_slayer_ukiyo"
  | "bleach_shinigami"
  | "slam_dunk_court"
  | "conan_mystery"
  // Major Anime Studios
  | "studio_ghibli"
  | "toei_shonen"
  | "mappa_cinematic"
  | "ufotable_vfx"
  | "kyoto_animation"
  | "madhouse_action"
  | "trigger_hyper"
  | "wit_epic"
  | "bones_sakuga"
  | "shinkai_comix"
  | "pierrot_chakra"
  | "sunrise_mecha"
  | "production_ig";

export type ComicLayoutId =
  | "single_hero"
  | "split_2"
  | "classic_3"
  | "manga_grid_4"
  | "diagonal_action"
  | "splash_cover";

export type ComicSettingId =
  | "city_rooftops"
  | "gotham_rain"
  | "dojo_sunset"
  | "space_station"
  | "slime_studio"
  | "desert_canyon"
  | "school_hallway"
  | "cyber_alley"
  | "castle_storm"
  | "neon_arena"
  | "beach_day"
  | "lab_portal"
  // New Style-Matched Worlds
  | "gotham_batlight"
  | "metropolis_sun"
  | "mushroom_kingdom"
  | "pastel_cafe"
  | "dream_palace"
  | "vintage_stage"
  | "acme_studio"
  | "basketball_court"
  | "detective_office"
  | "ooo_meadow"
  | "london_park"
  | "ghibli_hills"
  | "demon_forest"
  | "soul_shrine";

export type ComicCharacterRole =
  // Original 10
  | "hero_cape"
  | "ninja_shadow"
  | "detective_noir"
  | "speedster"
  | "mage_mystic"
  | "mecha_bot"
  | "kid_spark"
  | "villain_boss"
  | "cat_sidekick"
  | "reporter_host"
  // New Iconic Style-Matched Characters (20 more = 30 total)
  | "dark_knight"
  | "man_of_steel"
  | "web_crawler"
  | "gamma_titan"
  | "armor_tech"
  | "plumber_hero"
  | "slayer_samurai"
  | "soul_reaper"
  | "hoop_star"
  | "kid_detective"
  | "school_girl_retro"
  | "comedy_gent"
  | "bow_kitten"
  | "glam_icon"
  | "vintage_mouse"
  | "clever_bunny"
  | "chase_cat"
  | "chase_mouse"
  | "blue_cat_toon"
  | "sword_adventurer"
  | "fairy_princess";

export type ComicPropId =
  // Superheroes & Sci-Fi
  | "bat_beacon"
  | "krypton_crystal"
  | "spider_web"
  | "gamma_barrel"
  | "arc_reactor"
  | "shield_star"
  | "katana_flame"
  | "soul_blade"
  | "mecha_wing"
  // Gaming & Classic Comedy
  | "gold_coin"
  | "warp_pipe"
  | "power_mushroom"
  | "star_power"
  | "giant_mallet"
  | "acme_anvil"
  | "cheese_wedge"
  | "carrot_bunch"
  | "teddy_bear"
  | "mini_car"
  | "magic_wand"
  | "castle_sparkle"
  // Cute / Glam / Lifestyle
  | "pink_bow"
  | "cupcake"
  | "teacup_set"
  | "vanity_mirror"
  | "heart_balloon"
  | "sunglasses"
  | "crown_tiara"
  | "gift_box"
  // Anime / Mystery / Sports
  | "basketball"
  | "scoreboard"
  | "magnifying_glass"
  | "bow_tie_gadget"
  | "ramen_bowl"
  | "lantern_paper"
  | "cherry_blossom"
  | "vintage_film";

export type ComicPropCategory = "hero" | "cartoon" | "cute" | "anime";

export type ComicPoseId =
  | "hero_stance"
  | "dash"
  | "punch"
  | "jump"
  | "point"
  | "think"
  | "shock"
  | "wave"
  | "celebrate"
  | "sad_slump"
  | "examine"
  | "guard"
  | "dance"
  | "present";

export type ComicEmotionId =
  | "heroic"
  | "happy"
  | "excited"
  | "curious"
  | "shocked"
  | "angry"
  | "sad"
  | "calm"
  | "determined";

export interface SceneMotionSyncAxes {
  topic: boolean;
  emotion: boolean;
  character: boolean;
  props: boolean;
  setting: boolean;
}

export interface SceneMotionConfig {
  enabled: boolean;
  mode: "auto" | "minimal" | "dynamic";
  syncBy: SceneMotionSyncAxes;
}

export type ComicBubbleKind = "speech" | "shout" | "thought" | "caption" | "whisper";

export type ComicSfxId =
  | "none"
  | "boom"
  | "pow"
  | "zap"
  | "whoosh"
  | "bam"
  | "crash"
  | "wow"
  | "magic"
  | "shock";

export interface ComicStyleDef {
  id: ComicStyleId;
  category: ComicStyleCategory;
  ar: string;
  en: string;
  taglineAr: string;
  taglineEn: string;
  bg1: string;
  bg2: string;
  paper: string;
  gutter: string;
  ink: string;
  primary: string;
  secondary: string;
  accent: string;
  bubbleBg: string;
  bubbleText: string;
  captionBg: string;
  captionText: string;
  isDark: boolean;
  halftoneAlpha: number;
  speedLines: boolean;
  outlineWidth: number;
  badgeColor: string;
  fontWeight: number;
  overlay: ComicOverlayKind;
  defaultChar: ComicCharacterRole;
  defaultSecondChar: ComicCharacterRole | "none";
  defaultSetting: ComicSettingId;
  defaultProps: ComicPropId[];
}

export const COMIC_STYLE_CATEGORIES: Array<{
  id: ComicStyleCategory | "all";
  ar: string;
  en: string;
}> = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "superhero", ar: "أبطال خارقون", en: "Superheroes" },
  { id: "anime_studio", ar: "شركات الأنمي", en: "Anime Studios" },
  { id: "anime_series", ar: "أنمي ومانجا", en: "Anime & Manga" },
  { id: "cartoon_studio", ar: "كرتون وكلاسيك", en: "Cartoons" },
  { id: "pop_gaming", ar: "ألعاب ولطيف", en: "Pop & Cute" },
];

export const COMIC_PROP_CATEGORIES: Array<{
  id: ComicPropCategory | "all";
  ar: string;
  en: string;
}> = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "hero", ar: "أبطال وقوى", en: "Hero & Sci-Fi" },
  { id: "cartoon", ar: "كرتون وألعاب", en: "Toon & Game" },
  { id: "cute", ar: "لطيف وجمال", en: "Cute & Glam" },
  { id: "anime", ar: "أنمي ورياضة", en: "Anime & Sports" },
];

export const COMIC_STYLES: ComicStyleDef[] = [
  // ===================== SUPERHEROES & COMICS =====================
  {
    id: "marvel_heroic",
    category: "superhero",
    ar: "مارفل سينمائي (Marvel)",
    en: "Marvel Heroic",
    taglineAr: "أبطال خارقون، نقاط بن-داي وألوان أساسية صاخبة",
    taglineEn: "Bold primaries, Ben-Day halftones & heroic energy",
    bg1: "#1B3B7A",
    bg2: "#8F1D2C",
    paper: "#FAF3E0",
    gutter: "#0B0D14",
    ink: "#090B10",
    primary: "#E11D2E",
    secondary: "#1D4ED8",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0B0D14",
    captionBg: "#FEF08A",
    captionText: "#0B0D14",
    isDark: false,
    halftoneAlpha: 0.16,
    speedLines: true,
    outlineWidth: 4.4,
    badgeColor: "#E11D2E",
    fontWeight: 900,
    overlay: "halftone",
    defaultChar: "hero_cape",
    defaultSecondChar: "armor_tech",
    defaultSetting: "city_rooftops",
    defaultProps: ["shield_star", "arc_reactor"],
  },
  {
    id: "dc_noir",
    category: "superhero",
    ar: "دي سي مظلم (DC Noir)",
    en: "DC Noir",
    taglineAr: "أجواء ليلية ممطرة، ظلال حادة وتباين درامي",
    taglineEn: "Moody midnight rain, high-contrast ink & amber lamps",
    bg1: "#090D16",
    bg2: "#1E293B",
    paper: "#0F172A",
    gutter: "#020408",
    ink: "#020408",
    primary: "#F59E0B",
    secondary: "#38BDF8",
    accent: "#E2E8F0",
    bubbleBg: "#0F172A",
    bubbleText: "#F8FAFC",
    captionBg: "#1E293B",
    captionText: "#FCD34D",
    isDark: true,
    halftoneAlpha: 0.14,
    speedLines: false,
    outlineWidth: 4.2,
    badgeColor: "#F59E0B",
    fontWeight: 800,
    overlay: "rain_noir",
    defaultChar: "detective_noir",
    defaultSecondChar: "dark_knight",
    defaultSetting: "gotham_rain",
    defaultProps: ["bat_beacon", "magnifying_glass"],
  },
  {
    id: "batman_gotham",
    category: "superhero",
    ar: "بات مان / جوثام (Batman)",
    en: "Batman Gothic Noir",
    taglineAr: "فارس الليل، ضوء الكشاف الذهبي وأبراج جوثام القوطية",
    taglineEn: "Dark gothic skyline, golden bat-beam & rain reflections",
    bg1: "#03050B",
    bg2: "#182032",
    paper: "#0A0E17",
    gutter: "#000000",
    ink: "#020306",
    primary: "#FACC15",
    secondary: "#334155",
    accent: "#FDE047",
    bubbleBg: "#0B1120",
    bubbleText: "#F8FAFC",
    captionBg: "#FACC15",
    captionText: "#090B10",
    isDark: true,
    halftoneAlpha: 0.15,
    speedLines: false,
    outlineWidth: 4.4,
    badgeColor: "#FACC15",
    fontWeight: 900,
    overlay: "rain_noir",
    defaultChar: "dark_knight",
    defaultSecondChar: "villain_boss",
    defaultSetting: "gotham_batlight",
    defaultProps: ["bat_beacon", "castle_sparkle"],
  },
  {
    id: "superman_metropolis",
    category: "superhero",
    ar: "سوبر مان / ميتروبوليس (Superman)",
    en: "Superman Heroic",
    taglineAr: "شمس ذهبية، أزرق ملكي، رداء أحمر وبطولة كلاسيكية",
    taglineEn: "Radiant Metropolis skies, royal blue, crimson & gold",
    bg1: "#0284C7",
    bg2: "#38BDF8",
    paper: "#F8FAFC",
    gutter: "#0C4A6E",
    ink: "#090D16",
    primary: "#DC2626",
    secondary: "#1D4ED8",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#DC2626",
    captionText: "#FEF08A",
    isDark: false,
    halftoneAlpha: 0.12,
    speedLines: true,
    outlineWidth: 4.0,
    badgeColor: "#2563EB",
    fontWeight: 900,
    overlay: "painted_clouds",
    defaultChar: "man_of_steel",
    defaultSecondChar: "reporter_host",
    defaultSetting: "metropolis_sun",
    defaultProps: ["krypton_crystal", "star_power"],
  },
  {
    id: "spiderman_web",
    category: "superhero",
    ar: "سبيدرمان / شباك المدينة (Spider-Man)",
    en: "Spider-Man Web Action",
    taglineAr: "قفزات بهلوانية، أحمر وأزرق نيون وخيوط عنكبوت سريعة",
    taglineEn: "Agile rooftop swings, crimson-cyan webs & punchy action",
    bg1: "#991B1B",
    bg2: "#1E3A8A",
    paper: "#FFF1F2",
    gutter: "#090D16",
    ink: "#05070E",
    primary: "#EF4444",
    secondary: "#2563EB",
    accent: "#38BDF8",
    bubbleBg: "#FFFFFF",
    bubbleText: "#090D16",
    captionBg: "#1D4ED8",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.18,
    speedLines: true,
    outlineWidth: 4.2,
    badgeColor: "#EF4444",
    fontWeight: 900,
    overlay: "speed_burst",
    defaultChar: "web_crawler",
    defaultSecondChar: "villain_boss",
    defaultSetting: "city_rooftops",
    defaultProps: ["spider_web", "sunglasses"],
  },
  {
    id: "hulk_smash",
    category: "superhero",
    ar: "هالك / غضب جاما (Hulk)",
    en: "Hulk Gamma Smash",
    taglineAr: "طاقة جاما خضراء متفجرة، ظلال بنفسجية واهتزازات قوية",
    taglineEn: "Explosive gamma green, bold purple shadows & smash ink",
    bg1: "#14532D",
    bg2: "#3B0764",
    paper: "#ECFDF5",
    gutter: "#052E16",
    ink: "#050A06",
    primary: "#22C55E",
    secondary: "#7E22CE",
    accent: "#BEF264",
    bubbleBg: "#FEF9C3",
    bubbleText: "#052E16",
    captionBg: "#7E22CE",
    captionText: "#BEF264",
    isDark: false,
    halftoneAlpha: 0.18,
    speedLines: true,
    outlineWidth: 5.0,
    badgeColor: "#16A34A",
    fontWeight: 900,
    overlay: "speed_burst",
    defaultChar: "gamma_titan",
    defaultSecondChar: "mecha_bot",
    defaultSetting: "neon_arena",
    defaultProps: ["gamma_barrel", "giant_mallet"],
  },
  {
    id: "ironman_tech",
    category: "superhero",
    ar: "ايرون مان / الدرع التقني (Iron Man)",
    en: "Iron Man Tech HUD",
    taglineAr: "درع معدني أحمر وذهبي، قلب طاقة مضيء وشاشات هولوجرام",
    taglineEn: "Metallic crimson-gold armor, glowing arc HUD & laser grid",
    bg1: "#450A0A",
    bg2: "#0F172A",
    paper: "#1C1917",
    gutter: "#09090B",
    ink: "#0A0606",
    primary: "#DC2626",
    secondary: "#F59E0B",
    accent: "#38BDF8",
    bubbleBg: "rgba(12, 24, 42, 0.94)",
    bubbleText: "#E0F2FE",
    captionBg: "#B91C1C",
    captionText: "#FDE047",
    isDark: true,
    halftoneAlpha: 0.1,
    speedLines: true,
    outlineWidth: 3.4,
    badgeColor: "#F59E0B",
    fontWeight: 900,
    overlay: "hud_grid",
    defaultChar: "armor_tech",
    defaultSecondChar: "mecha_bot",
    defaultSetting: "lab_portal",
    defaultProps: ["arc_reactor", "mecha_wing"],
  },
  {
    id: "spiderverse_pop",
    category: "superhero",
    ar: "سبايدرفيرس بوب (Pop-Art)",
    en: "Spider-Verse Pop",
    taglineAr: "انزياح ألوان CMYK، نقاط هالفتون متفجرة وكادرات مائلة",
    taglineEn: "Chromatic CMYK offsets, punchy halftones & kinetic gutters",
    bg1: "#12092E",
    bg2: "#E11D48",
    paper: "#0F0A22",
    gutter: "#000000",
    ink: "#000000",
    primary: "#EC4899",
    secondary: "#22D3EE",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F0A22",
    captionBg: "#22D3EE",
    captionText: "#0F0A22",
    isDark: true,
    halftoneAlpha: 0.2,
    speedLines: true,
    outlineWidth: 4.4,
    badgeColor: "#EC4899",
    fontWeight: 900,
    overlay: "halftone",
    defaultChar: "web_crawler",
    defaultSecondChar: "speedster",
    defaultSetting: "cyber_alley",
    defaultProps: ["spider_web", "star_power"],
  },
  {
    id: "european_bd",
    category: "superhero",
    ar: "كوميكس أوروبي (Ligne Claire)",
    en: "European BD (Clean Line)",
    taglineAr: "خطوط نظيفة متوازنة، ألوان باستيل معمارية وحنين كلاسيكي",
    taglineEn: "Crisp uniform linework & warm architectural pastel tones",
    bg1: "#DCEEFF",
    bg2: "#F6E3C5",
    paper: "#FBF7EE",
    gutter: "#2C241E",
    ink: "#261E18",
    primary: "#C2410C",
    secondary: "#0369A1",
    accent: "#CA8A04",
    bubbleBg: "#FFFDF8",
    bubbleText: "#261E18",
    captionBg: "#FDE68A",
    captionText: "#261E18",
    isDark: false,
    halftoneAlpha: 0.05,
    speedLines: false,
    outlineWidth: 2.8,
    badgeColor: "#0369A1",
    fontWeight: 700,
    overlay: "classic_ink",
    defaultChar: "reporter_host",
    defaultSecondChar: "detective_noir",
    defaultSetting: "london_park",
    defaultProps: ["magnifying_glass", "mini_car"],
  },
  {
    id: "cyber_comic",
    category: "superhero",
    ar: "سايبر كوميك (Cyberpunk)",
    en: "Cyberpunk Comic",
    taglineAr: "مستقبل نيون داكن، إضاءة سيان وماجنتا وشاشات هولوجرام",
    taglineEn: "Neon-lit dystopian alleys, holo-frames & laser rims",
    bg1: "#050712",
    bg2: "#161B38",
    paper: "#090B1C",
    gutter: "#02030A",
    ink: "#05070E",
    primary: "#00F5D4",
    secondary: "#F72585",
    accent: "#FEE440",
    bubbleBg: "#0B1024",
    bubbleText: "#E0FDFB",
    captionBg: "#F72585",
    captionText: "#FFFFFF",
    isDark: true,
    halftoneAlpha: 0.14,
    speedLines: true,
    outlineWidth: 3.4,
    badgeColor: "#00F5D4",
    fontWeight: 800,
    overlay: "hud_grid",
    defaultChar: "armor_tech",
    defaultSecondChar: "ninja_shadow",
    defaultSetting: "cyber_alley",
    defaultProps: ["arc_reactor", "sunglasses"],
  },
  {
    id: "retro_golden",
    category: "superhero",
    ar: "كلاسيكي عتيق (Golden Age)",
    en: "Retro Golden Age",
    taglineAr: "ورق جرائد دافئ، حبر قديم وحنين كوميكس الستينات",
    taglineEn: "Aged newsprint texture, vintage teal & mustard inks",
    bg1: "#E8D5B5",
    bg2: "#C7A87D",
    paper: "#F3E5C8",
    gutter: "#2B1D12",
    ink: "#26180E",
    primary: "#B91C1C",
    secondary: "#0F766E",
    accent: "#D97706",
    bubbleBg: "#FAF0D7",
    bubbleText: "#26180E",
    captionBg: "#D97706",
    captionText: "#FFFBEB",
    isDark: false,
    halftoneAlpha: 0.18,
    speedLines: false,
    outlineWidth: 3.8,
    badgeColor: "#B91C1C",
    fontWeight: 800,
    overlay: "halftone",
    defaultChar: "hero_cape",
    defaultSecondChar: "reporter_host",
    defaultSetting: "city_rooftops",
    defaultProps: ["shield_star", "vintage_film"],
  },

  // ===================== CARTOON STUDIOS & CLASSICS =====================
  {
    id: "disney_classic",
    category: "cartoon_studio",
    ar: "ديزني كلاسيك (Disney)",
    en: "Disney Classic Fairytale",
    taglineAr: "سحر القصص، إضاءة ذهبية دافئة، غبار نجوم وقلاع حالمة",
    taglineEn: "Warm fairytale glow, enchanted castles & golden stardust",
    bg1: "#1D4ED8",
    bg2: "#7C3AED",
    paper: "#FFFBF0",
    gutter: "#172554",
    ink: "#1E1B4B",
    primary: "#3B82F6",
    secondary: "#F59E0B",
    accent: "#FDE68A",
    bubbleBg: "#FFFFFF",
    bubbleText: "#1E1B4B",
    captionBg: "#1E3A8A",
    captionText: "#FDE68A",
    isDark: false,
    halftoneAlpha: 0.04,
    speedLines: false,
    outlineWidth: 3.0,
    badgeColor: "#3B82F6",
    fontWeight: 800,
    overlay: "pastel_sparkle",
    defaultChar: "fairy_princess",
    defaultSecondChar: "vintage_mouse",
    defaultSetting: "dream_palace",
    defaultProps: ["castle_sparkle", "magic_wand", "crown_tiara"],
  },
  {
    id: "mickey_vintage",
    category: "cartoon_studio",
    ar: "ميكي ماوس / كارتون الثلاثينات (Mickey)",
    en: "Mickey Vintage Rubberhose",
    taglineAr: "أسلوب الثلاثينات العتيق، عيون فطيرة وقفازات بيضاء وأحمر دافئ",
    taglineEn: "1930s rubberhose charm, pie-cut eyes & vintage reel grain",
    bg1: "#FDE68A",
    bg2: "#D6C5A5",
    paper: "#F5EBD6",
    gutter: "#181410",
    ink: "#12100E",
    primary: "#DC2626",
    secondary: "#181410",
    accent: "#FACC15",
    bubbleBg: "#FFFDF5",
    bubbleText: "#12100E",
    captionBg: "#181410",
    captionText: "#FDE68A",
    isDark: false,
    halftoneAlpha: 0.14,
    speedLines: false,
    outlineWidth: 4.5,
    badgeColor: "#DC2626",
    fontWeight: 900,
    overlay: "rubberhose",
    defaultChar: "vintage_mouse",
    defaultSecondChar: "chase_cat",
    defaultSetting: "vintage_stage",
    defaultProps: ["vintage_film", "star_power"],
  },
  {
    id: "warner_bros_acme",
    category: "cartoon_studio",
    ar: "وورنر بروس (Warner Bros)",
    en: "Warner Bros Studio",
    taglineAr: "حلقات الهدف الحمراء الشهيرة، ألوان كوميديا ذهبية وحركة مبالغة",
    taglineEn: "Iconic concentric studio rings, slapstick props & bright gold",
    bg1: "#991B1B",
    bg2: "#F59E0B",
    paper: "#FEF3C7",
    gutter: "#1C1917",
    ink: "#111111",
    primary: "#EF4444",
    secondary: "#F59E0B",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#111111",
    captionBg: "#991B1B",
    captionText: "#FEF08A",
    isDark: false,
    halftoneAlpha: 0.1,
    speedLines: true,
    outlineWidth: 4.4,
    badgeColor: "#EF4444",
    fontWeight: 900,
    overlay: "bullseye",
    defaultChar: "clever_bunny",
    defaultSecondChar: "chase_cat",
    defaultSetting: "acme_studio",
    defaultProps: ["acme_anvil", "giant_mallet"],
  },
  {
    id: "bugs_bunny_looney",
    category: "cartoon_studio",
    ar: "باغس باني / لوني تونز (Bugs Bunny)",
    en: "Bugs Bunny Looney",
    taglineAr: "حلقات لوني تونز الدائرية، جزرة طازجة وكوميديا مطاردة مجنونة",
    taglineEn: "Looney bullseye backdrop, witty antics & golden slapstick",
    bg1: "#B91C1C",
    bg2: "#EA580C",
    paper: "#FFFBEB",
    gutter: "#0F172A",
    ink: "#09090B",
    primary: "#F97316",
    secondary: "#FACC15",
    accent: "#22C55E",
    bubbleBg: "#FFFFFF",
    bubbleText: "#09090B",
    captionBg: "#F97316",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.08,
    speedLines: false,
    outlineWidth: 4.4,
    badgeColor: "#F97316",
    fontWeight: 900,
    overlay: "bullseye",
    defaultChar: "clever_bunny",
    defaultSecondChar: "chase_mouse",
    defaultSetting: "desert_canyon",
    defaultProps: ["carrot_bunch", "acme_anvil"],
  },
  {
    id: "tom_jerry_chase",
    category: "cartoon_studio",
    ar: "توم و جيري (Tom & Jerry)",
    en: "Tom & Jerry Classic Chase",
    taglineAr: "مطاردة القط والفأر الكلاسيكية، ألوان باستيل دافئة وجبنة ومطرقة",
    taglineEn: "Warm mid-century home colors, playful chase & giant props",
    bg1: "#0284C7",
    bg2: "#FDE68A",
    paper: "#FFFDF4",
    gutter: "#451A03",
    ink: "#1C1917",
    primary: "#F59E0B",
    secondary: "#3B82F6",
    accent: "#EF4444",
    bubbleBg: "#FFFFFF",
    bubbleText: "#1C1917",
    captionBg: "#F59E0B",
    captionText: "#1C1917",
    isDark: false,
    halftoneAlpha: 0.06,
    speedLines: true,
    outlineWidth: 4.0,
    badgeColor: "#F59E0B",
    fontWeight: 900,
    overlay: "classic_ink",
    defaultChar: "chase_cat",
    defaultSecondChar: "chase_mouse",
    defaultSetting: "acme_studio",
    defaultProps: ["cheese_wedge", "giant_mallet"],
  },
  {
    id: "cartoon_network",
    category: "cartoon_studio",
    ar: "كارتون نتورك (Cartoon Network)",
    en: "Cartoon Network",
    taglineAr: "رسوم هندسية مسطحة، حدود سوداء سميكة ولوحات ألوان جريئة",
    taglineEn: "Chunky geometric shapes, ultra-bold black ink & cyan/magenta",
    bg1: "#00B8E6",
    bg2: "#111111",
    paper: "#FFFFFF",
    gutter: "#000000",
    ink: "#000000",
    primary: "#00B8E6",
    secondary: "#FF0090",
    accent: "#FFE600",
    bubbleBg: "#FFFFFF",
    bubbleText: "#000000",
    captionBg: "#000000",
    captionText: "#FFE600",
    isDark: false,
    halftoneAlpha: 0.08,
    speedLines: false,
    outlineWidth: 5.0,
    badgeColor: "#00B8E6",
    fontWeight: 900,
    overlay: "mixed_media",
    defaultChar: "blue_cat_toon",
    defaultSecondChar: "sword_adventurer",
    defaultSetting: "lab_portal",
    defaultProps: ["star_power", "gift_box"],
  },
  {
    id: "nickelodeon_90s",
    category: "cartoon_studio",
    ar: "نيكلوديون (Nickelodeon 90s)",
    en: "Nickelodeon 90s",
    taglineAr: "طاقة التسعينات المرحة: سلايم أخضر وبرتقالي ومرح متفجر",
    taglineEn: "Playful slime-green, tangerine pops & bouncy outlines",
    bg1: "#FF6B00",
    bg2: "#7C3AED",
    paper: "#FFFBEB",
    gutter: "#1E1B4B",
    ink: "#18181B",
    primary: "#FF6B00",
    secondary: "#84CC16",
    accent: "#8B5CF6",
    bubbleBg: "#FEF9C3",
    bubbleText: "#18181B",
    captionBg: "#84CC16",
    captionText: "#111827",
    isDark: false,
    halftoneAlpha: 0.12,
    speedLines: false,
    outlineWidth: 4.8,
    badgeColor: "#84CC16",
    fontWeight: 900,
    overlay: "mixed_media",
    defaultChar: "kid_spark",
    defaultSecondChar: "cat_sidekick",
    defaultSetting: "slime_studio",
    defaultProps: ["giant_mallet", "gift_box"],
  },
  {
    id: "gumball_mixed",
    category: "cartoon_studio",
    ar: "غامبول (Gumball)",
    en: "Gumball Mixed Media",
    taglineAr: "مزج ألوان باستيل حية، ملصقات كولاج وكوميديا مدرسية عصرية",
    taglineEn: "Bright mixed-media cutouts, playful stickers & toon chaos",
    bg1: "#38BDF8",
    bg2: "#A78BFA",
    paper: "#F0F9FF",
    gutter: "#0F172A",
    ink: "#0F172A",
    primary: "#0EA5E9",
    secondary: "#F97316",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#0EA5E9",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.09,
    speedLines: false,
    outlineWidth: 4.2,
    badgeColor: "#0EA5E9",
    fontWeight: 900,
    overlay: "mixed_media",
    defaultChar: "blue_cat_toon",
    defaultSecondChar: "kid_spark",
    defaultSetting: "school_hallway",
    defaultProps: ["sunglasses", "gift_box"],
  },
  {
    id: "finn_jake_ooo",
    category: "cartoon_studio",
    ar: "فين و جيك (Finn & Jake)",
    en: "Adventure Pop (Ooo)",
    taglineAr: "مروج خضراء ساطعة، ألوان حلوى وسيف مغامرات بروح مرحة",
    taglineEn: "Sunny candy meadows, rounded rubber limbs & hero quests",
    bg1: "#38BDF8",
    bg2: "#4ADE80",
    paper: "#F0FDF4",
    gutter: "#064E3B",
    ink: "#0F172A",
    primary: "#0EA5E9",
    secondary: "#FACC15",
    accent: "#EC4899",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#FACC15",
    captionText: "#0F172A",
    isDark: false,
    halftoneAlpha: 0.05,
    speedLines: false,
    outlineWidth: 4.0,
    badgeColor: "#22C55E",
    fontWeight: 800,
    overlay: "painted_clouds",
    defaultChar: "sword_adventurer",
    defaultSecondChar: "cat_sidekick",
    defaultSetting: "ooo_meadow",
    defaultProps: ["katana_flame", "crown_tiara"],
  },
  {
    id: "mr_bean_comedy",
    category: "cartoon_studio",
    ar: "مستر بين (Mr. Bean)",
    en: "Mr. Bean British Comedy",
    taglineAr: "ألوان لندن الدافئة، سيارة ميني خضراء ودبدوب تيدي وكوميديا صامتة",
    taglineEn: "Quirky London greens, mini car, teddy bear & crisp ink",
    bg1: "#84CC16",
    bg2: "#0EA5E9",
    paper: "#FEFCE8",
    gutter: "#1C1917",
    ink: "#18181B",
    primary: "#65A30D",
    secondary: "#B91C1C",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#18181B",
    captionBg: "#65A30D",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.06,
    speedLines: false,
    outlineWidth: 3.6,
    badgeColor: "#65A30D",
    fontWeight: 800,
    overlay: "classic_ink",
    defaultChar: "comedy_gent",
    defaultSecondChar: "chase_cat",
    defaultSetting: "london_park",
    defaultProps: ["teddy_bear", "mini_car"],
  },

  // ===================== POP, GAMING & KAWAII =====================
  {
    id: "super_mario",
    category: "pop_gaming",
    ar: "سوبر ماريو (Super Mario)",
    en: "Super Mario Arcade",
    taglineAr: "سماء ألعاب زرقاء، عملات ذهبية، أنابيب خضراء وفطر الطاقة",
    taglineEn: "Bright arcade skies, golden coins, warp pipes & power-ups",
    bg1: "#2563EB",
    bg2: "#38BDF8",
    paper: "#FFFBEB",
    gutter: "#7F1D1D",
    ink: "#090D16",
    primary: "#EF4444",
    secondary: "#22C55E",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#090D16",
    captionBg: "#EF4444",
    captionText: "#FEF08A",
    isDark: false,
    halftoneAlpha: 0.07,
    speedLines: false,
    outlineWidth: 4.2,
    badgeColor: "#EF4444",
    fontWeight: 900,
    overlay: "painted_clouds",
    defaultChar: "plumber_hero",
    defaultSecondChar: "fairy_princess",
    defaultSetting: "mushroom_kingdom",
    defaultProps: ["gold_coin", "power_mushroom", "warp_pipe"],
  },
  {
    id: "hello_kitty_pastel",
    category: "pop_gaming",
    ar: "لولو كيتي / باستيل لطيف (Hello Kitty)",
    en: "Hello Kitty Kawaii Pastel",
    taglineAr: "عالم باستيل وردي وأبيض، فيونكة حمراء لطيفة وحلويات وقلوب",
    taglineEn: "Soft kawaii pink & cream, signature red bow & sparkles",
    bg1: "#FBCFE8",
    bg2: "#E0F2FE",
    paper: "#FFF5F7",
    gutter: "#BE185D",
    ink: "#4A1D35",
    primary: "#F43F5E",
    secondary: "#F472B6",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#4A1D35",
    captionBg: "#EC4899",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.04,
    speedLines: false,
    outlineWidth: 3.4,
    badgeColor: "#F472B6",
    fontWeight: 800,
    overlay: "pastel_sparkle",
    defaultChar: "bow_kitten",
    defaultSecondChar: "cat_sidekick",
    defaultSetting: "pastel_cafe",
    defaultProps: ["pink_bow", "cupcake", "heart_balloon"],
  },
  {
    id: "barbie_dream",
    category: "pop_gaming",
    ar: "باربي / دريم بينك (Barbie)",
    en: "Barbie Dream Glam",
    taglineAr: "وردي متلألئ فاخر، بريق ذهبي، أزياء راقية وأجواء قصر الأحلام",
    taglineEn: "Glamorous hot-pink shimmer, golden bokeh & dreamhouse chic",
    bg1: "#DB2777",
    bg2: "#F9A8D4",
    paper: "#FDF2F8",
    gutter: "#831843",
    ink: "#500724",
    primary: "#EC4899",
    secondary: "#F472B6",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#831843",
    captionBg: "#DB2777",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.05,
    speedLines: false,
    outlineWidth: 3.0,
    badgeColor: "#EC4899",
    fontWeight: 800,
    overlay: "glam_bokeh",
    defaultChar: "glam_icon",
    defaultSecondChar: "bow_kitten",
    defaultSetting: "dream_palace",
    defaultProps: ["vanity_mirror", "crown_tiara", "sunglasses"],
  },
  {
    id: "webtoon_vertical",
    category: "pop_gaming",
    ar: "ويب تون عصري (Webtoon)",
    en: "Modern Webtoon",
    taglineAr: "تدرجات رقمية ناعمة، إضاءة بوكيه حالمة وفقاعات شفافة",
    taglineEn: "Silky digital gradients, glowing bokeh & soft bubbles",
    bg1: "#EEF2FF",
    bg2: "#FCE7F3",
    paper: "#FFFFFF",
    gutter: "#E2E8F0",
    ink: "#1E293B",
    primary: "#6366F1",
    secondary: "#EC4899",
    accent: "#14B8A6",
    bubbleBg: "rgba(255,255,255,0.96)",
    bubbleText: "#1E293B",
    captionBg: "#312E81",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.04,
    speedLines: false,
    outlineWidth: 2.4,
    badgeColor: "#6366F1",
    fontWeight: 700,
    overlay: "glam_bokeh",
    defaultChar: "school_girl_retro",
    defaultSecondChar: "reporter_host",
    defaultSetting: "school_hallway",
    defaultProps: ["cherry_blossom", "teacup_set"],
  },
  {
    id: "chibi_kids",
    category: "pop_gaming",
    ar: "تشيبي مرح للأطفال (Chibi)",
    en: "Chibi Kids Fun",
    taglineAr: "ألوان حلوى مشرقة، فقاعات سحابية ونجوم مرحة للأطفال",
    taglineEn: "Sunny pastel candy palette, fluffy bubbles & sparkles",
    bg1: "#FEF3C7",
    bg2: "#BAE6FD",
    paper: "#FFFBEB",
    gutter: "#1E3A8A",
    ink: "#1E293B",
    primary: "#F472B6",
    secondary: "#38BDF8",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#1E293B",
    captionBg: "#F472B6",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.06,
    speedLines: false,
    outlineWidth: 4.0,
    badgeColor: "#F472B6",
    fontWeight: 800,
    overlay: "pastel_sparkle",
    defaultChar: "kid_spark",
    defaultSecondChar: "bow_kitten",
    defaultSetting: "beach_day",
    defaultProps: ["heart_balloon", "cupcake"],
  },

  // ===================== ANIME SERIES & MANGA =====================
  {
    id: "demon_slayer_ukiyo",
    category: "anime_series",
    ar: "دراغون سلاير / قاتل الشياطين (Demon Slayer)",
    en: "Demon Slayer Ukiyo-e",
    taglineAr: "أمواج أوكييو-إي، نصل اللهب والماء، زخارف يابانية وإضاءة مذهلة",
    taglineEn: "Ukiyo-e wave strokes, flame katana & rich forest mist",
    bg1: "#064E3B",
    bg2: "#7C2D12",
    paper: "#0F172A",
    gutter: "#042F2E",
    ink: "#090B0E",
    primary: "#10B981",
    secondary: "#F97316",
    accent: "#38BDF8",
    bubbleBg: "#FFFBEB",
    bubbleText: "#0F172A",
    captionBg: "#065F46",
    captionText: "#FEF08A",
    isDark: true,
    halftoneAlpha: 0.12,
    speedLines: true,
    outlineWidth: 3.8,
    badgeColor: "#10B981",
    fontWeight: 900,
    overlay: "ukiyo_wave",
    defaultChar: "slayer_samurai",
    defaultSecondChar: "villain_boss",
    defaultSetting: "demon_forest",
    defaultProps: ["katana_flame", "lantern_paper"],
  },
  {
    id: "bleach_shinigami",
    category: "anime_series",
    ar: "بليتش / السيف والظل (Bleach)",
    en: "Bleach High-Contrast",
    taglineAr: "تباين حبر أبيض وأسود حاد مع لمسات برتقالي وسيوف ضخمة",
    taglineEn: "Razor-sharp black-white ink, stark shadows & blazing orange",
    bg1: "#09090B",
    bg2: "#27272A",
    paper: "#FAFAFA",
    gutter: "#000000",
    ink: "#000000",
    primary: "#F97316",
    secondary: "#09090B",
    accent: "#38BDF8",
    bubbleBg: "#FFFFFF",
    bubbleText: "#000000",
    captionBg: "#000000",
    captionText: "#F97316",
    isDark: true,
    halftoneAlpha: 0.2,
    speedLines: true,
    outlineWidth: 4.0,
    badgeColor: "#F97316",
    fontWeight: 900,
    overlay: "speed_burst",
    defaultChar: "soul_reaper",
    defaultSecondChar: "ninja_shadow",
    defaultSetting: "soul_shrine",
    defaultProps: ["soul_blade", "cherry_blossom"],
  },
  {
    id: "slam_dunk_court",
    category: "anime_series",
    ar: "سلام دانك (Slam Dunk)",
    en: "Slam Dunk Sports Manga",
    taglineAr: "حماس ملعب السلة، أحمر قرمزي، خشب لامع وخطوط حركة سريعة",
    taglineEn: "High-energy hardwood court, crimson #10 vibes & sweat sparks",
    bg1: "#B45309",
    bg2: "#7C2D12",
    paper: "#FFFBEB",
    gutter: "#18181B",
    ink: "#09090B",
    primary: "#DC2626",
    secondary: "#F97316",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#09090B",
    captionBg: "#DC2626",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.14,
    speedLines: true,
    outlineWidth: 3.8,
    badgeColor: "#DC2626",
    fontWeight: 900,
    overlay: "court_lines",
    defaultChar: "hoop_star",
    defaultSecondChar: "speedster",
    defaultSetting: "basketball_court",
    defaultProps: ["basketball", "scoreboard"],
  },
  {
    id: "conan_mystery",
    category: "anime_series",
    ar: "المحقق كونان (Detective Conan)",
    en: "Detective Conan Mystery",
    taglineAr: "أجواء غموض والتحقيق، أزرق كحلي، عدسة مكبرة وضوء الكشف",
    taglineEn: "Classic anime mystery blue, clue spotlight & sharp deduction",
    bg1: "#0F172A",
    bg2: "#1E3A8A",
    paper: "#F8FAFC",
    gutter: "#020617",
    ink: "#0B1120",
    primary: "#2563EB",
    secondary: "#DC2626",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#1E3A8A",
    captionText: "#FDE047",
    isDark: true,
    halftoneAlpha: 0.1,
    speedLines: false,
    outlineWidth: 3.2,
    badgeColor: "#2563EB",
    fontWeight: 800,
    overlay: "rain_noir",
    defaultChar: "kid_detective",
    defaultSecondChar: "detective_noir",
    defaultSetting: "detective_office",
    defaultProps: ["magnifying_glass", "bow_tie_gadget"],
  },
  {
    id: "maruko_nostalgia",
    category: "anime_series",
    ar: "ماروكو الصغيرة (Chibi Maruko)",
    en: "Chibi Maruko Nostalgic",
    taglineAr: "حنين الطفولة اليابانية، ألوان مائية دافئة وفصول مدرسية لطيفة",
    taglineEn: "Warm nostalgic slice-of-life watercolor & gentle lines",
    bg1: "#FED7AA",
    bg2: "#FEF3C7",
    paper: "#FFFBF2",
    gutter: "#7C2D12",
    ink: "#451A03",
    primary: "#EF4444",
    secondary: "#F59E0B",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#451A03",
    captionBg: "#DC2626",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.05,
    speedLines: false,
    outlineWidth: 3.2,
    badgeColor: "#EF4444",
    fontWeight: 700,
    overlay: "pastel_sparkle",
    defaultChar: "school_girl_retro",
    defaultSecondChar: "cat_sidekick",
    defaultSetting: "school_hallway",
    defaultProps: ["ramen_bowl", "cherry_blossom"],
  },
  {
    id: "manga_bw",
    category: "anime_series",
    ar: "مانجا يابانية (Manga B&W)",
    en: "Japanese Manga (B&W)",
    taglineAr: "أبيض وأسود كلاسيكي، سكرين تون وخطوط سرعة يابانية",
    taglineEn: "Crisp monochrome ink, screentones & dramatic speed lines",
    bg1: "#FFFFFF",
    bg2: "#E5E7EB",
    paper: "#FDFDFB",
    gutter: "#0A0A0A",
    ink: "#09090B",
    primary: "#111827",
    secondary: "#52525B",
    accent: "#DC2626",
    bubbleBg: "#FFFFFF",
    bubbleText: "#09090B",
    captionBg: "#09090B",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.22,
    speedLines: true,
    outlineWidth: 3.6,
    badgeColor: "#111827",
    fontWeight: 900,
    overlay: "halftone",
    defaultChar: "ninja_shadow",
    defaultSecondChar: "soul_reaper",
    defaultSetting: "dojo_sunset",
    defaultProps: ["katana_flame", "lantern_paper"],
  },
  {
    id: "manga_color",
    category: "anime_series",
    ar: "مانجا ملوّنة / أنمي",
    en: "Color Manga / Anime",
    taglineAr: "سماء أنمي نابضة، تظليل سيل شيد وهالات ضوئية",
    taglineEn: "Vibrant anime skies, cel-shading & kinetic glow",
    bg1: "#FF7E5F",
    bg2: "#2E1A47",
    paper: "#FFF7ED",
    gutter: "#1A1026",
    ink: "#1E102B",
    primary: "#F43F5E",
    secondary: "#38BDF8",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#1E102B",
    captionBg: "#1E102B",
    captionText: "#FDE047",
    isDark: false,
    halftoneAlpha: 0.1,
    speedLines: true,
    outlineWidth: 3.4,
    badgeColor: "#F43F5E",
    fontWeight: 800,
    overlay: "speed_burst",
    defaultChar: "slayer_samurai",
    defaultSecondChar: "mage_mystic",
    defaultSetting: "dojo_sunset",
    defaultProps: ["cherry_blossom", "lantern_paper"],
  },

  // ===================== MAJOR ANIME STUDIOS =====================
  {
    id: "studio_ghibli",
    category: "anime_studio",
    ar: "ستوديو جيبلي (Studio Ghibli)",
    en: "Studio Ghibli",
    taglineAr: "سحب مرسومة باليد، تلال خضراء ناعمة ودفء شاعري ساحر",
    taglineEn: "Lush hand-painted clouds, emerald hills & poetic daylight",
    bg1: "#38BDF8",
    bg2: "#86EFAC",
    paper: "#F7FEE7",
    gutter: "#14532D",
    ink: "#1E293B",
    primary: "#16A34A",
    secondary: "#0284C7",
    accent: "#FDE047",
    bubbleBg: "#FFFDF7",
    bubbleText: "#1E293B",
    captionBg: "#166534",
    captionText: "#FEF9C3",
    isDark: false,
    halftoneAlpha: 0.02,
    speedLines: false,
    outlineWidth: 2.4,
    badgeColor: "#16A34A",
    fontWeight: 700,
    overlay: "painted_clouds",
    defaultChar: "fairy_princess",
    defaultSecondChar: "cat_sidekick",
    defaultSetting: "ghibli_hills",
    defaultProps: ["cherry_blossom", "lantern_paper"],
  },
  {
    id: "toei_shonen",
    category: "anime_studio",
    ar: "توي أنيميشن (Toei Animation)",
    en: "Toei Classic Shonen",
    taglineAr: "روح الشونين الأسطورية: هالات ذهبية، سحب سريعة وطاقة قتالية",
    taglineEn: "Classic golden aura shonen, punchy action & bold sky beams",
    bg1: "#0EA5E9",
    bg2: "#F97316",
    paper: "#FFFBEB",
    gutter: "#7C2D12",
    ink: "#0F172A",
    primary: "#F97316",
    secondary: "#2563EB",
    accent: "#FDE047",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#EA580C",
    captionText: "#FEF08A",
    isDark: false,
    halftoneAlpha: 0.09,
    speedLines: true,
    outlineWidth: 3.6,
    badgeColor: "#F97316",
    fontWeight: 900,
    overlay: "speed_burst",
    defaultChar: "hero_cape",
    defaultSecondChar: "speedster",
    defaultSetting: "desert_canyon",
    defaultProps: ["star_power", "ramen_bowl"],
  },
  {
    id: "mappa_cinematic",
    category: "anime_studio",
    ar: "مابا السينمائي (MAPPA)",
    en: "MAPPA Dark Cinematic",
    taglineAr: "تباين سينمائي مظلم، إضاءة حمراء وسماوية وخطوط قتال حادة",
    taglineEn: "Gritty cinematic contrast, crimson-cyan rim light & impact ink",
    bg1: "#090D16",
    bg2: "#450A0A",
    paper: "#09090B",
    gutter: "#000000",
    ink: "#020306",
    primary: "#EF4444",
    secondary: "#06B6D4",
    accent: "#F8FAFC",
    bubbleBg: "#0F172A",
    bubbleText: "#F8FAFC",
    captionBg: "#991B1B",
    captionText: "#FFFFFF",
    isDark: true,
    halftoneAlpha: 0.12,
    speedLines: true,
    outlineWidth: 3.4,
    badgeColor: "#EF4444",
    fontWeight: 900,
    overlay: "rain_noir",
    defaultChar: "soul_reaper",
    defaultSecondChar: "villain_boss",
    defaultSetting: "cyber_alley",
    defaultProps: ["soul_blade", "lantern_paper"],
  },
  {
    id: "ufotable_vfx",
    category: "anime_studio",
    ar: "يوفوتيبل (Ufotable VFX)",
    en: "Ufotable Luminous VFX",
    taglineAr: "مؤثرات ضوئية مبهرة، شرارات لهب وماء وإضاءة ثلاثية الأبعاد",
    taglineEn: "Dazzling elemental blade trails, ember bokeh & luminous ink",
    bg1: "#0B1120",
    bg2: "#1E1B4B",
    paper: "#05070E",
    gutter: "#000000",
    ink: "#060913",
    primary: "#06B6D4",
    secondary: "#F97316",
    accent: "#FDE047",
    bubbleBg: "#0B1120",
    bubbleText: "#E0F2FE",
    captionBg: "#0E7490",
    captionText: "#FFFFFF",
    isDark: true,
    halftoneAlpha: 0.06,
    speedLines: true,
    outlineWidth: 3.0,
    badgeColor: "#06B6D4",
    fontWeight: 800,
    overlay: "ukiyo_wave",
    defaultChar: "slayer_samurai",
    defaultSecondChar: "mage_mystic",
    defaultSetting: "demon_forest",
    defaultProps: ["katana_flame", "lantern_paper"],
  },
  {
    id: "kyoto_animation",
    category: "anime_studio",
    ar: "كيوتو أنيميشن (Kyoto Animation)",
    en: "Kyoto Animation Soft",
    taglineAr: "بوكيه زهر الكرز، إضاءة شمس ذهبية ناعمة وتفاصيل عيون متألقة",
    taglineEn: "Golden sakura bokeh, crystal-soft lighting & delicate ink",
    bg1: "#FCE7F3",
    bg2: "#BAE6FD",
    paper: "#FFFBF7",
    gutter: "#9D174D",
    ink: "#334155",
    primary: "#F472B6",
    secondary: "#38BDF8",
    accent: "#FDE047",
    bubbleBg: "rgba(255,255,255,0.95)",
    bubbleText: "#334155",
    captionBg: "#EC4899",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.02,
    speedLines: false,
    outlineWidth: 2.2,
    badgeColor: "#F472B6",
    fontWeight: 700,
    overlay: "glam_bokeh",
    defaultChar: "school_girl_retro",
    defaultSecondChar: "reporter_host",
    defaultSetting: "school_hallway",
    defaultProps: ["cherry_blossom", "teacup_set"],
  },
  {
    id: "madhouse_action",
    category: "anime_studio",
    ar: "مادهاوس (Madhouse)",
    en: "Madhouse High-Impact",
    taglineAr: "أكشن مكثف، ظلال حادة، ضربة قاضية بتباين ذهبي وأسود",
    taglineEn: "Explosive sakuga framing, bold noir shading & punchy gold",
    bg1: "#18181B",
    bg2: "#713F12",
    paper: "#111113",
    gutter: "#000000",
    ink: "#000000",
    primary: "#FACC15",
    secondary: "#DC2626",
    accent: "#FFFFFF",
    bubbleBg: "#FFFFFF",
    bubbleText: "#09090B",
    captionBg: "#FACC15",
    captionText: "#09090B",
    isDark: true,
    halftoneAlpha: 0.16,
    speedLines: true,
    outlineWidth: 4.2,
    badgeColor: "#FACC15",
    fontWeight: 900,
    overlay: "speed_burst",
    defaultChar: "hero_cape",
    defaultSecondChar: "gamma_titan",
    defaultSetting: "neon_arena",
    defaultProps: ["giant_mallet", "star_power"],
  },
  {
    id: "trigger_hyper",
    category: "anime_studio",
    ar: "ستوديو تريجر (Studio Trigger)",
    en: "Studio Trigger Hyper",
    taglineAr: "انفجار نيون فوشيا وأصفر، زوايا مائلة وطاقة أنمي مجنونة",
    taglineEn: "Hyper-saturated neon magenta, cyan flashes & wild angles",
    bg1: "#4C1D95",
    bg2: "#DB2777",
    paper: "#17072B",
    gutter: "#000000",
    ink: "#05020A",
    primary: "#FF0080",
    secondary: "#00F5D4",
    accent: "#FFE600",
    bubbleBg: "#FFFFFF",
    bubbleText: "#090214",
    captionBg: "#FFE600",
    captionText: "#090214",
    isDark: true,
    halftoneAlpha: 0.16,
    speedLines: true,
    outlineWidth: 4.6,
    badgeColor: "#FF0080",
    fontWeight: 900,
    overlay: "mixed_media",
    defaultChar: "speedster",
    defaultSecondChar: "mecha_bot",
    defaultSetting: "space_station",
    defaultProps: ["star_power", "mecha_wing"],
  },
  {
    id: "wit_epic",
    category: "anime_studio",
    ar: "ويت ستوديو (WIT Studio)",
    en: "WIT Studio Epic",
    taglineAr: "ملحمي، خطوط تحديد سميكة، غيوم عاصفة ونصل متطاير",
    taglineEn: "Thick heroic outlines, stormy skies & soaring action",
    bg1: "#334155",
    bg2: "#7C2D12",
    paper: "#F8FAFC",
    gutter: "#0F172A",
    ink: "#090D16",
    primary: "#B45309",
    secondary: "#0F766E",
    accent: "#FDE68A",
    bubbleBg: "#FFFBEB",
    bubbleText: "#0F172A",
    captionBg: "#334155",
    captionText: "#FDE68A",
    isDark: false,
    halftoneAlpha: 0.1,
    speedLines: true,
    outlineWidth: 4.0,
    badgeColor: "#B45309",
    fontWeight: 900,
    overlay: "painted_clouds",
    defaultChar: "slayer_samurai",
    defaultSecondChar: "ninja_shadow",
    defaultSetting: "castle_storm",
    defaultProps: ["katana_flame", "shield_star"],
  },
  {
    id: "bones_sakuga",
    category: "anime_studio",
    ar: "ستوديو بونز (Studio Bones)",
    en: "Studio Bones Sakuga",
    taglineAr: "طاقة بطولية متجددة، ألوان أزرق وأحمر وأخضر وأثر حركة سريع",
    taglineEn: "Fluid action arcs, crisp hero colors & dynamic energy pops",
    bg1: "#0284C7",
    bg2: "#16A34A",
    paper: "#F0FDF4",
    gutter: "#0F172A",
    ink: "#090D16",
    primary: "#16A34A",
    secondary: "#EF4444",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#0284C7",
    captionText: "#FEF08A",
    isDark: false,
    halftoneAlpha: 0.12,
    speedLines: true,
    outlineWidth: 3.6,
    badgeColor: "#16A34A",
    fontWeight: 900,
    overlay: "speed_burst",
    defaultChar: "kid_spark",
    defaultSecondChar: "hero_cape",
    defaultSetting: "city_rooftops",
    defaultProps: ["star_power", "basketball"],
  },
  {
    id: "shinkai_comix",
    category: "anime_studio",
    ar: "كوميكس ويف / شينكاي (CoMix Wave)",
    en: "CoMix Wave Sky Glow",
    taglineAr: "سماء شفق ساحرة، مذنبات مضيئة، انعكاسات وبريق رومانسي",
    taglineEn: "Breathtaking twilight sky gradients, comet trails & lens flare",
    bg1: "#1D4ED8",
    bg2: "#F472B6",
    paper: "#FDF2F8",
    gutter: "#1E1B4B",
    ink: "#1E293B",
    primary: "#38BDF8",
    secondary: "#F472B6",
    accent: "#FEF08A",
    bubbleBg: "rgba(255,255,255,0.92)",
    bubbleText: "#1E1B4B",
    captionBg: "#1E3A8A",
    captionText: "#FDE68A",
    isDark: false,
    halftoneAlpha: 0.02,
    speedLines: false,
    outlineWidth: 2.2,
    badgeColor: "#38BDF8",
    fontWeight: 700,
    overlay: "painted_clouds",
    defaultChar: "school_girl_retro",
    defaultSecondChar: "speedster",
    defaultSetting: "ghibli_hills",
    defaultProps: ["cherry_blossom", "star_power"],
  },
  {
    id: "pierrot_chakra",
    category: "anime_studio",
    ar: "استوديو بييرو (Studio Pierrot)",
    en: "Studio Pierrot Chakra",
    taglineAr: "طاقة نينجا برتقالية وزرقاء، لفائف سرية، رامن ومواجهات أسطورية",
    taglineEn: "High-spirit ninja orange, chakra blue & dramatic showdown",
    bg1: "#EA580C",
    bg2: "#0369A1",
    paper: "#FFF7ED",
    gutter: "#1C1917",
    ink: "#0F172A",
    primary: "#F97316",
    secondary: "#0EA5E9",
    accent: "#FACC15",
    bubbleBg: "#FFFFFF",
    bubbleText: "#0F172A",
    captionBg: "#EA580C",
    captionText: "#FFFFFF",
    isDark: false,
    halftoneAlpha: 0.1,
    speedLines: true,
    outlineWidth: 3.6,
    badgeColor: "#EA580C",
    fontWeight: 900,
    overlay: "ukiyo_wave",
    defaultChar: "ninja_shadow",
    defaultSecondChar: "slayer_samurai",
    defaultSetting: "dojo_sunset",
    defaultProps: ["ramen_bowl", "lantern_paper"],
  },
  {
    id: "sunrise_mecha",
    category: "anime_studio",
    ar: "صنرايز / ميكا (Sunrise Mecha)",
    en: "Sunrise Mecha Sci-Fi",
    taglineAr: "روبوتات عملاقة، أزرق فضائي وأحمر معدني وشبكة رادار",
    taglineEn: "Classic giant mecha palette, hangar beams & orbital HUD",
    bg1: "#0F172A",
    bg2: "#1D4ED8",
    paper: "#E2E8F0",
    gutter: "#020617",
    ink: "#090D16",
    primary: "#2563EB",
    secondary: "#EF4444",
    accent: "#FACC15",
    bubbleBg: "#F8FAFC",
    bubbleText: "#0F172A",
    captionBg: "#1E3A8A",
    captionText: "#FDE047",
    isDark: true,
    halftoneAlpha: 0.08,
    speedLines: true,
    outlineWidth: 3.4,
    badgeColor: "#2563EB",
    fontWeight: 900,
    overlay: "mecha_grid",
    defaultChar: "mecha_bot",
    defaultSecondChar: "armor_tech",
    defaultSetting: "space_station",
    defaultProps: ["mecha_wing", "arc_reactor"],
  },
  {
    id: "production_ig",
    category: "anime_studio",
    ar: "برودكشن آي جي (Production I.G)",
    en: "Production I.G Cyber",
    taglineAr: "خيال علمي واقعي، سيان بارد، واجهات رقمية وأجواء مدينة مستقبلية",
    taglineEn: "Sleek tactical sci-fi, cool teal holograms & crisp noir rain",
    bg1: "#042F2E",
    bg2: "#0F172A",
    paper: "#020617",
    gutter: "#000000",
    ink: "#020617",
    primary: "#14B8A6",
    secondary: "#38BDF8",
    accent: "#F43F5E",
    bubbleBg: "rgba(6, 28, 34, 0.92)",
    bubbleText: "#CCFBF1",
    captionBg: "#0F766E",
    captionText: "#FFFFFF",
    isDark: true,
    halftoneAlpha: 0.08,
    speedLines: false,
    outlineWidth: 2.8,
    badgeColor: "#14B8A6",
    fontWeight: 800,
    overlay: "hud_grid",
    defaultChar: "detective_noir",
    defaultSecondChar: "mecha_bot",
    defaultSetting: "cyber_alley",
    defaultProps: ["arc_reactor", "magnifying_glass"],
  },
];

export const COMIC_LAYOUTS: Array<{ id: ComicLayoutId; ar: string; en: string; icon: string }> = [
  { id: "single_hero", ar: "كادر بطل كامل", en: "Single Hero Panel", icon: "▢" },
  { id: "split_2", ar: "لوحتان متقابلتان", en: "Split 2-Panel", icon: "◫" },
  { id: "classic_3", ar: "صفحة 3 لوحات", en: "Classic 3-Panel", icon: "◰" },
  { id: "manga_grid_4", ar: "شبكة 4 لوحات", en: "4-Panel Grid", icon: "⊞" },
  { id: "diagonal_action", ar: "انقسام مائل أكشن", en: "Diagonal Action", icon: "◩" },
  { id: "splash_cover", ar: "غلاف عدد كوميك", en: "Issue Splash Cover", icon: "★" },
];

export const COMIC_SETTINGS: Array<{ id: ComicSettingId; ar: string; en: string }> = [
  { id: "city_rooftops", ar: "أسطح المدينة", en: "City Rooftops" },
  { id: "gotham_batlight", ar: "سماء جوثام والمنارة", en: "Gothic Batlight Sky" },
  { id: "gotham_rain", ar: "مدينة ليلية ممطرة", en: "Rainy Noir City" },
  { id: "metropolis_sun", ar: "أبراج ميتروبوليس الذهبية", en: "Golden Metropolis" },
  { id: "mushroom_kingdom", ar: "مملكة الفطر والألعاب", en: "Arcade Mushroom World" },
  { id: "pastel_cafe", ar: "مقهى الباستيل اللطيف", en: "Kawaii Pastel Cafe" },
  { id: "dream_palace", ar: "قصر الأحلام الوردي", en: "Dream Pink Palace" },
  { id: "vintage_stage", ar: "مسرح الثلاثينات الكلاسيكي", en: "1930s Vintage Stage" },
  { id: "acme_studio", ar: "استوديو الكوميديا والمطاردة", en: "Classic Chase Studio" },
  { id: "basketball_court", ar: "ملعب كرة السلة", en: "Hardwood Basket Court" },
  { id: "detective_office", ar: "مكتب التحقيق والأدلة", en: "Detective Office" },
  { id: "ooo_meadow", ar: "مروج المغامرات الخضراء", en: "Adventure Meadow" },
  { id: "london_park", ar: "حديقة وشارع لندن", en: "London Park & Street" },
  { id: "ghibli_hills", ar: "تلال السحب والرياح", en: "Painted Sky Hills" },
  { id: "demon_forest", ar: "غابة الضباب والسيوف", en: "Misty Bamboo Forest" },
  { id: "soul_shrine", ar: "معبد السيف والأبيض والأسود", en: "Ink Wash Shrine" },
  { id: "dojo_sunset", ar: "دوجو غروب الشمس", en: "Sunset Dojo" },
  { id: "space_station", ar: "محطة فضاء ومجرات", en: "Space Station" },
  { id: "slime_studio", ar: "استوديو سلايم مرح", en: "Slime Pop Studio" },
  { id: "desert_canyon", ar: "وادي الصحراء والمغامرة", en: "Desert Canyon" },
  { id: "school_hallway", ar: "مدرسة وأكاديمية أنمي", en: "Anime Academy" },
  { id: "cyber_alley", ar: "زقاق سايبر نيون", en: "Cyber Neon Alley" },
  { id: "castle_storm", ar: "قلعة العاصفة والبرق", en: "Stormy Castle" },
  { id: "neon_arena", ar: "حلبة قتال نيون", en: "Neon Battle Arena" },
  { id: "beach_day", ar: "شاطئ مشمس ومبهج", en: "Sunny Beach" },
  { id: "lab_portal", ar: "مختبر البوابة العلمية", en: "Portal Science Lab" },
];

export interface ComicCharacterDef {
  id: ComicCharacterRole;
  ar: string;
  en: string;
  color: string;
  category: ComicPropCategory;
}

export const COMIC_CHARACTERS: ComicCharacterDef[] = [
  // Hero & Sci-Fi
  { id: "dark_knight", ar: "فارس الليل (بات مان)", en: "Dark Knight", color: "#1E293B", category: "hero" },
  { id: "man_of_steel", ar: "رجل الفولاذ (سوبر مان)", en: "Man of Steel", color: "#2563EB", category: "hero" },
  { id: "web_crawler", ar: "بطل الشباك (سبيدرمان)", en: "Web Hero", color: "#EF4444", category: "hero" },
  { id: "gamma_titan", ar: "عملاق جاما (هالك)", en: "Gamma Titan", color: "#22C55E", category: "hero" },
  { id: "armor_tech", ar: "الدرع الحديدي (ايرون مان)", en: "Armor Tech Hero", color: "#DC2626", category: "hero" },
  { id: "hero_cape", ar: "بطل خارق بالرداء", en: "Caped Superhero", color: "#E11D2E", category: "hero" },
  { id: "speedster", ar: "العدّاء البرقي", en: "Lightning Speedster", color: "#FACC15", category: "hero" },
  { id: "villain_boss", ar: "الشرير الغامض", en: "Shadow Villain", color: "#6D28D9", category: "hero" },
  { id: "mecha_bot", ar: "روبوت ميكا قتالي", en: "Mecha Robot", color: "#0EA5E9", category: "hero" },
  // Cartoon & Gaming
  { id: "plumber_hero", ar: "مغامر القفز (ماريو)", en: "Arcade Plumber", color: "#EF4444", category: "cartoon" },
  { id: "vintage_mouse", ar: "الفأر الكلاسيكي (ميكي)", en: "Vintage Mouse", color: "#18181B", category: "cartoon" },
  { id: "clever_bunny", ar: "الأرنب الماكر (باغس)", en: "Clever Bunny", color: "#94A3B8", category: "cartoon" },
  { id: "chase_cat", ar: "قط المطاردة (توم)", en: "Chase Cat", color: "#64748B", category: "cartoon" },
  { id: "chase_mouse", ar: "فأر المطاردة (جيري)", en: "Chase Mouse", color: "#A16207", category: "cartoon" },
  { id: "comedy_gent", ar: "السيد الكوميدي (مستر بين)", en: "Comedy Gent", color: "#65A30D", category: "cartoon" },
  { id: "blue_cat_toon", ar: "القط الأزرق (غامبول)", en: "Blue Toon Cat", color: "#0EA5E9", category: "cartoon" },
  { id: "sword_adventurer", ar: "مغامر السيف (فين)", en: "Sword Adventurer", color: "#38BDF8", category: "cartoon" },
  { id: "kid_spark", ar: "مغامر كرتوني مرح", en: "Toon Kid Hero", color: "#84CC16", category: "cartoon" },
  // Cute & Glam
  { id: "bow_kitten", ar: "قطة الفيونكة (لولو كيتي)", en: "Bow Kitten", color: "#F472B6", category: "cute" },
  { id: "glam_icon", ar: "أيقونة الموضة (باربي)", en: "Glam Icon", color: "#EC4899", category: "cute" },
  { id: "fairy_princess", ar: "أميرة القصص (ديزني)", en: "Fairytale Princess", color: "#F59E0B", category: "cute" },
  { id: "cat_sidekick", ar: "قط بطل لطيف", en: "Hero Cat Sidekick", color: "#F472B6", category: "cute" },
  { id: "school_girl_retro", ar: "طالبة كلاسيكية (ماروكو)", en: "Retro Schoolgirl", color: "#EF4444", category: "cute" },
  // Anime & Mystery
  { id: "slayer_samurai", ar: "صياد التنانين (سلاير)", en: "Dragon Slayer", color: "#10B981", category: "anime" },
  { id: "soul_reaper", ar: "مقاتل النصل (بليتش)", en: "Blade Reaper", color: "#F97316", category: "anime" },
  { id: "hoop_star", ar: "نجم السلة (سلام دانك)", en: "Hoop Star", color: "#DC2626", category: "anime" },
  { id: "kid_detective", ar: "المحقق الصغير (كونان)", en: "Kid Detective", color: "#2563EB", category: "anime" },
  { id: "ninja_shadow", ar: "نينجا الظل", en: "Shadow Ninja", color: "#1E293B", category: "anime" },
  { id: "detective_noir", ar: "محقق الليل (Noir)", en: "Noir Detective", color: "#D97706", category: "anime" },
  { id: "mage_mystic", ar: "ساحر البعد النجمي", en: "Mystic Mage", color: "#8B5CF6", category: "anime" },
  { id: "reporter_host", ar: "مراسل / راوي الكوميك", en: "Comic Reporter", color: "#14B8A6", category: "anime" },
];

export interface ComicPropDef {
  id: ComicPropId;
  ar: string;
  en: string;
  color: string;
  category: ComicPropCategory;
}

export const COMIC_PROPS: ComicPropDef[] = [
  // Hero & Sci-Fi
  { id: "bat_beacon", ar: "إشارة الخفاش المضيئة", en: "Bat Beacon", color: "#FACC15", category: "hero" },
  { id: "krypton_crystal", ar: "بلورة كريبتون", en: "Power Crystal", color: "#22D3EE", category: "hero" },
  { id: "spider_web", ar: "شبكة العنكبوت", en: "Web Burst", color: "#E2E8F0", category: "hero" },
  { id: "gamma_barrel", ar: "برميل جاما مشع", en: "Gamma Barrel", color: "#22C55E", category: "hero" },
  { id: "arc_reactor", ar: "قلب الطاقة (Arc)", en: "Arc Core", color: "#38BDF8", category: "hero" },
  { id: "shield_star", ar: "درع النجمة الخارق", en: "Star Shield", color: "#EF4444", category: "hero" },
  { id: "mecha_wing", ar: "جناح آلي متوهج", en: "Mecha Wing", color: "#60A5FA", category: "hero" },
  // Cartoon & Gaming
  { id: "gold_coin", ar: "عملة ذهبية لامعة", en: "Gold Coin", color: "#FACC15", category: "cartoon" },
  { id: "warp_pipe", ar: "أنبوب قفز أخضر", en: "Warp Pipe", color: "#22C55E", category: "cartoon" },
  { id: "power_mushroom", ar: "فطر الطاقة", en: "Power Mushroom", color: "#EF4444", category: "cartoon" },
  { id: "star_power", ar: "نجمة القوة الذهبية", en: "Super Star", color: "#FDE047", category: "cartoon" },
  { id: "giant_mallet", ar: "مطرقة كرتونية عملاقة", en: "Giant Mallet", color: "#92400E", category: "cartoon" },
  { id: "acme_anvil", ar: "سندان كوميدي", en: "Heavy Anvil", color: "#334155", category: "cartoon" },
  { id: "cheese_wedge", ar: "قطعة جبنة شهية", en: "Cheese Wedge", color: "#FACC15", category: "cartoon" },
  { id: "carrot_bunch", ar: "جزرة طازجة", en: "Fresh Carrot", color: "#F97316", category: "cartoon" },
  { id: "teddy_bear", ar: "دبدوب تيدي لطيف", en: "Teddy Bear", color: "#B45309", category: "cartoon" },
  { id: "mini_car", ar: "سيارة ميني خضراء", en: "Classic Mini Car", color: "#84CC16", category: "cartoon" },
  { id: "vintage_film", ar: "بكرة سينما كلاسيك", en: "Vintage Reel", color: "#18181B", category: "cartoon" },
  // Cute & Glam
  { id: "pink_bow", ar: "فيونكة حمراء لطيفة", en: "Signature Bow", color: "#EF4444", category: "cute" },
  { id: "cupcake", ar: "كب كيك وردي", en: "Kawaii Cupcake", color: "#F472B6", category: "cute" },
  { id: "teacup_set", ar: "كوب شاي أنيق", en: "Cute Teacup", color: "#FDA4AF", category: "cute" },
  { id: "vanity_mirror", ar: "مرآة ذهبية متألقة", en: "Glam Mirror", color: "#FDE047", category: "cute" },
  { id: "heart_balloon", ar: "بالون قلب عائم", en: "Heart Balloon", color: "#EC4899", category: "cute" },
  { id: "sunglasses", ar: "نظارات شمس أنيقة", en: "Cool Shades", color: "#0F172A", category: "cute" },
  { id: "crown_tiara", ar: "تاج أميرات ذهبي", en: "Golden Tiara", color: "#FACC15", category: "cute" },
  { id: "magic_wand", ar: "عصا سحرية مضيئة", en: "Magic Wand", color: "#A855F7", category: "cute" },
  { id: "castle_sparkle", ar: "قلعة سحرية صغيرة", en: "Mini Castle", color: "#60A5FA", category: "cute" },
  { id: "gift_box", ar: "صندوق هدية مفاجئة", en: "Gift Box", color: "#F43F5E", category: "cute" },
  // Anime & Sports
  { id: "katana_flame", ar: "سيف كاتانا باللهب", en: "Flame Katana", color: "#F97316", category: "anime" },
  { id: "soul_blade", ar: "نصل ضخم قاطع", en: "Giant Blade", color: "#38BDF8", category: "anime" },
  { id: "basketball", ar: "كرة سلة مشتعلة", en: "Basketball", color: "#EA580C", category: "anime" },
  { id: "scoreboard", ar: "لوحة نقاط المباراة", en: "Scoreboard", color: "#1E293B", category: "anime" },
  { id: "magnifying_glass", ar: "عدسة المحقق المكبرة", en: "Clue Lens", color: "#38BDF8", category: "anime" },
  { id: "bow_tie_gadget", ar: "ربطة عنق التحقيق", en: "Gadget Bow-Tie", color: "#EF4444", category: "anime" },
  { id: "ramen_bowl", ar: "وعاء رامن ساخن", en: "Ramen Bowl", color: "#F59E0B", category: "anime" },
  { id: "lantern_paper", ar: "فانوس ياباني مضيء", en: "Paper Lantern", color: "#EF4444", category: "anime" },
  { id: "cherry_blossom", ar: "بتلات زهر الكرز", en: "Sakura Bloom", color: "#F9A8D4", category: "anime" },
];

export const COMIC_POSES: Array<{ id: ComicPoseId; ar: string; en: string }> = [
  { id: "hero_stance", ar: "وقفة بطل واثقة", en: "Hero Stance" },
  { id: "dash", ar: "انطلاق سريع", en: "Power Dash" },
  { id: "punch", ar: "ضربة خارقة", en: "Super Punch" },
  { id: "jump", ar: "قفزة في الهواء", en: "Epic Leap" },
  { id: "point", ar: "إشارة درامية", en: "Dramatic Point" },
  { id: "think", ar: "تفكير وغموض", en: "Deep Thought" },
  { id: "shock", ar: "صدمة ومفاجأة", en: "Shocked" },
  { id: "wave", ar: "تحية ومرح", en: "Friendly Wave" },
  { id: "celebrate", ar: "احتفال وانتصار", en: "Celebrate Victory" },
  { id: "sad_slump", ar: "حزن وتأثر", en: "Sad Slump" },
  { id: "examine", ar: "فحص وتحقيق", en: "Inspect & Clue" },
  { id: "guard", ar: "استعداد ودفاع", en: "Combat Guard" },
  { id: "dance", ar: "رقص وإيقاع", en: "Rhythmic Dance" },
  { id: "present", ar: "تقديم وشرح", en: "Host Present" },
];

export const COMIC_EMOTIONS: Array<{ id: ComicEmotionId; ar: string; en: string }> = [
  { id: "heroic", ar: "بطولي واثق", en: "Heroic" },
  { id: "excited", ar: "حماس وإثارة", en: "Excited" },
  { id: "happy", ar: "سعادة ومرح", en: "Happy" },
  { id: "curious", ar: "فضول واستكشاف", en: "Curious" },
  { id: "shocked", ar: "صدمة وذهول", en: "Shocked" },
  { id: "angry", ar: "غضب وتحدٍ", en: "Angry" },
  { id: "sad", ar: "حزن وتأثر", en: "Sad" },
  { id: "calm", ar: "هدوء وتركيز", en: "Calm" },
  { id: "determined", ar: "عزيمة وإصرار", en: "Determined" },
];

export const COMIC_BUBBLES: Array<{ id: ComicBubbleKind; ar: string; en: string }> = [
  { id: "speech", ar: "فقاعة حوار", en: "Speech Bubble" },
  { id: "shout", ar: "صيحة أكشن", en: "Shout Burst" },
  { id: "thought", ar: "سحابة تفكير", en: "Thought Cloud" },
  { id: "caption", ar: "مربع راوي", en: "Narrator Box" },
  { id: "whisper", ar: "همس متقطع", en: "Whisper Dashed" },
];

export const COMIC_SFX_LIST: Array<{ id: ComicSfxId; ar: string; en: string; color: string }> = [
  { id: "none", ar: "بدون مؤثر", en: "None", color: "#64748B" },
  { id: "boom", ar: "بوووم!", en: "BOOM!", color: "#EF4444" },
  { id: "pow", ar: "بااو!", en: "POW!", color: "#FACC15" },
  { id: "zap", ar: "زااب!", en: "ZAP!", color: "#38BDF8" },
  { id: "whoosh", ar: "ووش!", en: "WHOOSH!", color: "#22D3EE" },
  { id: "bam", ar: "بام!", en: "BAM!", color: "#F97316" },
  { id: "crash", ar: "كراش!", en: "CRASH!", color: "#EC4899" },
  { id: "wow", ar: "واااو!", en: "WOW!", color: "#84CC16" },
  { id: "magic", ar: "سِحر!", en: "SHING!", color: "#A855F7" },
  { id: "shock", ar: "صدمة!", en: "GASP!", color: "#F43F5E" },
];

export interface ComicScene {
  id: string;
  sceneNumber: number;
  headline: string;
  narration: string;
  dialogue: string;
  speaker: string;
  styleId: ComicStyleId;
  layoutId: ComicLayoutId;
  settingId: ComicSettingId;
  character: ComicCharacterRole;
  secondCharacter?: ComicCharacterRole | "none";
  props?: ComicPropId[];
  graphicOverlays?: import("./megaGraphicLibrary").SceneGraphicOverlay[];
  iconOverlays?: import("./autoMediaMatcher").SceneIconOverlay[];
  pose: ComicPoseId;
  emotion?: ComicEmotionId;
  motion?: SceneMotionConfig;
  bubbleKind: ComicBubbleKind;
  sfx: ComicSfxId;
  durationSec: number;
  cameraZoom: number; // 1.0 to 1.25
}

export interface ComicStarterTemplate {
  id: string;
  ar: string;
  en: string;
  styleId: ComicStyleId;
  issueTitleAr: string;
  issueTitleEn: string;
  scenes: Array<Omit<ComicScene, "id">>;
}

export function getComicStyleDef(id?: string): ComicStyleDef {
  return COMIC_STYLES.find((s) => s.id === id) ?? COMIC_STYLES[0];
}

export function makeComicSceneId(): string {
  return `cs_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function createDefaultComicScene(
  styleId: ComicStyleId,
  isAr: boolean,
  index = 0
): ComicScene {
  const st = getComicStyleDef(styleId);
  const layouts: ComicLayoutId[] = ["splash_cover", "split_2", "diagonal_action", "classic_3", "single_hero"];
  return {
    id: makeComicSceneId(),
    sceneNumber: index + 1,
    headline: isAr ? `الفصل ${index + 1}: لحظة التحول` : `Chapter ${index + 1}: The Turn`,
    narration: isAr
      ? "في لحظة مشوقة، انطلق البطل نحو التحدي الكبير وسط أضواء ومؤثرات مذهلة تملأ المشهد."
      : "In an unforgettable moment, the hero stepped into the spotlight as energy filled the entire frame.",
    dialogue: isAr ? "لقد حان وقت المغامرة الآن!" : "The adventure starts right now!",
    speaker: isAr ? "البطل" : "Hero",
    styleId,
    layoutId: layouts[index % layouts.length],
    settingId: st.defaultSetting,
    character: st.defaultChar,
    secondCharacter: index % 2 === 1 ? st.defaultSecondChar : "none",
    props: st.defaultProps.slice(0, 3),
    pose: index % 2 === 0 ? "hero_stance" : "punch",
    bubbleKind: index === 0 ? "caption" : "shout",
    sfx: index % 2 === 0 ? "whoosh" : "pow",
    durationSec: 7,
    cameraZoom: 1.08,
  };
}

export const COMIC_STARTER_TEMPLATES: ComicStarterTemplate[] = [
  {
    id: "tpl_marvel_dawn",
    ar: "مارفل: فجر الحماة الجدد (3)",
    en: "Marvel: Dawn of Guardians (3)",
    styleId: "marvel_heroic",
    issueTitleAr: "الحماة الخارقون",
    issueTitleEn: "THE GUARDIANS",
    scenes: [
      {
        sceneNumber: 1,
        headline: "العدد 01: شرارة السماء",
        narration: "اندلعت عاصفة طاقة فوق أبراج المدينة، وأعلن الإنذار الأحمر بدء معركة لم يشهدها التاريخ.",
        dialogue: "لن نسقط اليوم!",
        speaker: "الكابتن",
        styleId: "marvel_heroic",
        layoutId: "splash_cover",
        settingId: "city_rooftops",
        character: "hero_cape",
        secondCharacter: "armor_tech",
        props: ["shield_star", "arc_reactor"],
        pose: "hero_stance",
        bubbleKind: "shout",
        sfx: "boom",
        durationSec: 7,
        cameraZoom: 1.1,
      },
      {
        sceneNumber: 2,
        headline: "الاصطدام في قلب الساحة",
        narration: "انقض البطل بسرعة الضوء ليصدّ موجة الشرير الغامض في اشتباك هزّ أساسات المدينة بأكملها.",
        dialogue: "هذه قوتك الكاملة؟!",
        speaker: "البطل",
        styleId: "marvel_heroic",
        layoutId: "diagonal_action",
        settingId: "neon_arena",
        character: "gamma_titan",
        secondCharacter: "villain_boss",
        props: ["gamma_barrel", "shield_star"],
        pose: "punch",
        bubbleKind: "shout",
        sfx: "pow",
        durationSec: 7,
        cameraZoom: 1.14,
      },
      {
        sceneNumber: 3,
        headline: "انتصار الأمل",
        narration: "مع انقشاع الدخان وعودة الضوء للأفق، عاهد الحماة المدينة بأن تبقى آمنة إلى الأبد.",
        dialogue: "معاً دائماً!",
        speaker: "الفريق",
        styleId: "marvel_heroic",
        layoutId: "classic_3",
        settingId: "metropolis_sun",
        character: "web_crawler",
        secondCharacter: "armor_tech",
        props: ["spider_web", "arc_reactor"],
        pose: "point",
        bubbleKind: "speech",
        sfx: "wow",
        durationSec: 7,
        cameraZoom: 1.06,
      },
    ],
  },
  {
    id: "tpl_batman_gotham",
    ar: "بات مان: نداء الليل في جوثام (3)",
    en: "Batman: Signal Over Gotham (3)",
    styleId: "batman_gotham",
    issueTitleAr: "فارس الليل",
    issueTitleEn: "GOTHAM NIGHT",
    scenes: [
      {
        sceneNumber: 1,
        headline: "الضوء الذهبي في السماء",
        narration: "شقّ كشاف الليل سحب جوثام الممطرة ليعلن بداية مطاردة جديدة فوق الأسطح العالية.",
        dialogue: "حان وقت العدالة.",
        speaker: "فارس الليل",
        styleId: "batman_gotham",
        layoutId: "splash_cover",
        settingId: "gotham_batlight",
        character: "dark_knight",
        secondCharacter: "none",
        props: ["bat_beacon"],
        pose: "hero_stance",
        bubbleKind: "caption",
        sfx: "whoosh",
        durationSec: 7,
        cameraZoom: 1.1,
      },
      {
        sceneNumber: 2,
        headline: "كمين فوق البرج",
        narration: "انقض الظل الأسود من بين الأمطار ليوقف مخطط الخصم في اللحظة الحاسمة.",
        dialogue: "انتهت لعبتك هنا!",
        speaker: "فارس الليل",
        styleId: "batman_gotham",
        layoutId: "diagonal_action",
        settingId: "gotham_rain",
        character: "dark_knight",
        secondCharacter: "villain_boss",
        props: ["bat_beacon", "magnifying_glass"],
        pose: "punch",
        bubbleKind: "shout",
        sfx: "pow",
        durationSec: 7,
        cameraZoom: 1.14,
      },
      {
        sceneNumber: 3,
        headline: "هدوء قبل الفجر",
        narration: "قبل شروق الشمس عاد الصمت إلى المدينة وبقي الحارس يراقبها من الأعالي.",
        dialogue: "المدينة بأمان الليلة.",
        speaker: "المحقق",
        styleId: "batman_gotham",
        layoutId: "single_hero",
        settingId: "gotham_batlight",
        character: "dark_knight",
        secondCharacter: "detective_noir",
        props: ["bat_beacon", "lantern_paper"],
        pose: "think",
        bubbleKind: "caption",
        sfx: "none",
        durationSec: 7,
        cameraZoom: 1.07,
      },
    ],
  },
  {
    id: "tpl_demon_slayer",
    ar: "دراغون سلاير: نصل اللهب والأمواج (3)",
    en: "Demon Slayer: Flame & Wave (3)",
    styleId: "demon_slayer_ukiyo",
    issueTitleAr: "نصل التنين",
    issueTitleEn: "DRAGON SLAYER",
    scenes: [
      {
        sceneNumber: 1,
        headline: "غابة الضباب المشتعلة",
        narration: "وسط أشجار الخيزران الهادئة، لمع السيف بشرارات ذهبية وأمواج زرقاء متوهجة.",
        dialogue: "تنفس اللهب — الشكل الأول!",
        speaker: "الصياد",
        styleId: "demon_slayer_ukiyo",
        layoutId: "splash_cover",
        settingId: "demon_forest",
        character: "slayer_samurai",
        secondCharacter: "none",
        props: ["katana_flame", "lantern_paper"],
        pose: "dash",
        bubbleKind: "shout",
        sfx: "whoosh",
        durationSec: 7,
        cameraZoom: 1.12,
      },
      {
        sceneNumber: 2,
        headline: "اشتباك الفجر",
        narration: "في رمشة عين تقاطعت الضربات ورسمت قوساً مذهلاً من الضوء والنار في السماء.",
        dialogue: "لن أتراجع أبداً!",
        speaker: "الصياد",
        styleId: "demon_slayer_ukiyo",
        layoutId: "diagonal_action",
        settingId: "dojo_sunset",
        character: "slayer_samurai",
        secondCharacter: "villain_boss",
        props: ["katana_flame", "cherry_blossom"],
        pose: "punch",
        bubbleKind: "shout",
        sfx: "crash",
        durationSec: 7,
        cameraZoom: 1.15,
      },
      {
        sceneNumber: 3,
        headline: "فجر جديد فوق الجبال",
        narration: "تلاشت الغيوم المظلمة وتساقطت بتلات الكرز فوق نصر كتبه الصبر والشجاعة.",
        dialogue: "لقد أوفيت بوعدي.",
        speaker: "البطل",
        styleId: "demon_slayer_ukiyo",
        layoutId: "classic_3",
        settingId: "ghibli_hills",
        character: "slayer_samurai",
        secondCharacter: "cat_sidekick",
        props: ["cherry_blossom", "lantern_paper"],
        pose: "wave",
        bubbleKind: "speech",
        sfx: "magic",
        durationSec: 7,
        cameraZoom: 1.06,
      },
    ],
  },
  {
    id: "tpl_super_mario",
    ar: "سوبر ماريو: سباق النجوم الذهبية (3)",
    en: "Super Mario: Star Quest (3)",
    styleId: "super_mario",
    issueTitleAr: "مملكة النجوم",
    issueTitleEn: "SUPER QUEST",
    scenes: [
      {
        sceneNumber: 1,
        headline: "قفزة العملة الذهبية",
        narration: "تحت السماء الزرقاء المشرقة، قفز المغامر فوق الأنابيب الخضراء ليجمع أول نجمة ذهبية!",
        dialogue: "هيا بنا يا أصدقاء!",
        speaker: "ماريو",
        styleId: "super_mario",
        layoutId: "splash_cover",
        settingId: "mushroom_kingdom",
        character: "plumber_hero",
        secondCharacter: "none",
        props: ["gold_coin", "power_mushroom", "warp_pipe"],
        pose: "jump",
        bubbleKind: "shout",
        sfx: "wow",
        durationSec: 6.5,
        cameraZoom: 1.1,
      },
      {
        sceneNumber: 2,
        headline: "تحدي القلعة المضيئة",
        narration: "بفضل فطر الطاقة والسرعة الخارقة، تجاوز العقبات بابتسامة واسعة وحماس لا يتوقف.",
        dialogue: "قوة النجمة كاملة!",
        speaker: "ماريو",
        styleId: "super_mario",
        layoutId: "split_2",
        settingId: "ooo_meadow",
        character: "plumber_hero",
        secondCharacter: "fairy_princess",
        props: ["star_power", "gold_coin"],
        pose: "dash",
        bubbleKind: "shout",
        sfx: "zap",
        durationSec: 6.5,
        cameraZoom: 1.12,
      },
      {
        sceneNumber: 3,
        headline: "احتفال المملكة!",
        narration: "وصل الجميع إلى خط النهاية واحتفلوا وسط الألعاب النارية والموسيقى المبهجة.",
        dialogue: "مغامرة رائعة 100%!",
        speaker: "الفريق",
        styleId: "super_mario",
        layoutId: "classic_3",
        settingId: "dream_palace",
        character: "plumber_hero",
        secondCharacter: "fairy_princess",
        props: ["castle_sparkle", "crown_tiara", "star_power"],
        pose: "wave",
        bubbleKind: "speech",
        sfx: "magic",
        durationSec: 6.5,
        cameraZoom: 1.06,
      },
    ],
  },
  {
    id: "tpl_kawaii_barbie",
    ar: "لولو كيتي وباربي: حفلة الباستيل (3)",
    en: "Kawaii & Barbie Pastel Party (3)",
    styleId: "hello_kitty_pastel",
    issueTitleAr: "حفلة الأحلام",
    issueTitleEn: "PASTEL DREAMS",
    scenes: [
      {
        sceneNumber: 1,
        headline: "أجمل صباح في المقهى",
        narration: "في مقهى الباستيل الوردي، استقبلت القطة اللطيفة صديقاتها بالورود وكعك الفراولة الشهي.",
        dialogue: "أهلاً بكم يا أصدقاء!",
        speaker: "كيتي",
        styleId: "hello_kitty_pastel",
        layoutId: "splash_cover",
        settingId: "pastel_cafe",
        character: "bow_kitten",
        secondCharacter: "glam_icon",
        props: ["pink_bow", "cupcake", "heart_balloon"],
        pose: "wave",
        bubbleKind: "speech",
        sfx: "magic",
        durationSec: 6.5,
        cameraZoom: 1.08,
      },
      {
        sceneNumber: 2,
        headline: "إطلالة قصر الأحلام",
        narration: "مع بريق النجوم الذهبية والفيونكات الحمراء، تحولت الساحة إلى عرض أزياء مبهج وساحر.",
        dialogue: "كل لحظة هنا رائعة!",
        speaker: "باربي",
        styleId: "barbie_dream",
        layoutId: "split_2",
        settingId: "dream_palace",
        character: "glam_icon",
        secondCharacter: "bow_kitten",
        props: ["vanity_mirror", "crown_tiara", "sunglasses"],
        pose: "point",
        bubbleKind: "shout",
        sfx: "wow",
        durationSec: 6.5,
        cameraZoom: 1.1,
      },
      {
        sceneNumber: 3,
        headline: "صداقة تدوم للأبد",
        narration: "تبادل الأصدقاء الهدايا وضحكوا تحت سماء البالونات المتلألئة في ختام لا يُنسى.",
        dialogue: "أفضل يوم في حياتنا!",
        speaker: "الجميع",
        styleId: "hello_kitty_pastel",
        layoutId: "classic_3",
        settingId: "pastel_cafe",
        character: "bow_kitten",
        secondCharacter: "fairy_princess",
        props: ["gift_box", "teacup_set", "heart_balloon"],
        pose: "wave",
        bubbleKind: "caption",
        sfx: "magic",
        durationSec: 6.5,
        cameraZoom: 1.06,
      },
    ],
  },
  {
    id: "tpl_looney_tomjerry",
    ar: "وورنر بروس وتوم وجيري: مطاردة الجبنة (3)",
    en: "Classic Chase: Cheese Caper (3)",
    styleId: "warner_bros_acme",
    issueTitleAr: "المطاردة الكبرى",
    issueTitleEn: "ACME CHASE",
    scenes: [
      {
        sceneNumber: 1,
        headline: "خطة الفأر السريع",
        narration: "في استوديو الكوميديا الكلاسيكي، وضع الفأر الصغير خطته الذكية لالتقاط قطعة الجبنة العملاقة!",
        dialogue: "هل أنت مستعد أيها القط؟",
        speaker: "جيري",
        styleId: "warner_bros_acme",
        layoutId: "splash_cover",
        settingId: "acme_studio",
        character: "chase_mouse",
        secondCharacter: "chase_cat",
        props: ["cheese_wedge", "giant_mallet"],
        pose: "wave",
        bubbleKind: "speech",
        sfx: "whoosh",
        durationSec: 6.5,
        cameraZoom: 1.1,
      },
      {
        sceneNumber: 2,
        headline: "مفاجأة الأرنب الماكر!",
        narration: "ظهر الأرنب بجزرته الطازجة وسط حلقات الألوان الحمراء وأفسد الفخ بابتسامة ساخرة!",
        dialogue: "ما الأخبار يا صديقي؟",
        speaker: "باغس",
        styleId: "bugs_bunny_looney",
        layoutId: "diagonal_action",
        settingId: "desert_canyon",
        character: "clever_bunny",
        secondCharacter: "chase_cat",
        props: ["carrot_bunch", "acme_anvil"],
        pose: "point",
        bubbleKind: "shout",
        sfx: "bam",
        durationSec: 6.5,
        cameraZoom: 1.12,
      },
      {
        sceneNumber: 3,
        headline: "ختام كوميدي ذهبي",
        narration: "انتهت المطاردة بضحكة عالية من الجميع، وهذا كل ما لدينا اليوم!",
        dialogue: "انتهت الحلقة!",
        speaker: "الفريق",
        styleId: "mickey_vintage",
        layoutId: "single_hero",
        settingId: "vintage_stage",
        character: "vintage_mouse",
        secondCharacter: "comedy_gent",
        props: ["vintage_film", "teddy_bear"],
        pose: "wave",
        bubbleKind: "caption",
        sfx: "wow",
        durationSec: 6.5,
        cameraZoom: 1.06,
      },
    ],
  },
  {
    id: "tpl_conan_slamdunk",
    ar: "كونان وسلام دانك: أسرار الملعب (3)",
    en: "Conan & Slam Dunk File (3)",
    styleId: "conan_mystery",
    issueTitleAr: "لغز المباراة",
    issueTitleEn: "COURT MYSTERY",
    scenes: [
      {
        sceneNumber: 1,
        headline: "اختفاء كرة البطولة!",
        narration: "قبل صافرة النهاية بدقائق، لاحظ المحقق الصغير دليلاً غامضاً بجوار لوحة النتائج.",
        dialogue: "الحقيقة واحدة دائماً!",
        speaker: "كونان",
        styleId: "conan_mystery",
        layoutId: "splash_cover",
        settingId: "detective_office",
        character: "kid_detective",
        secondCharacter: "none",
        props: ["magnifying_glass", "bow_tie_gadget"],
        pose: "point",
        bubbleKind: "shout",
        sfx: "zap",
        durationSec: 7,
        cameraZoom: 1.1,
      },
      {
        sceneNumber: 2,
        headline: "الرمية الثلاثية الحاسمة",
        narration: "بعد كشف اللغز، عاد نجم السلة إلى الملعب ليحلق في الهواء نحو رمية لا تُصدّ!",
        dialogue: "العبقري لا ييأس أبداً!",
        speaker: "نجم السلة",
        styleId: "slam_dunk_court",
        layoutId: "diagonal_action",
        settingId: "basketball_court",
        character: "hoop_star",
        secondCharacter: "speedster",
        props: ["basketball", "scoreboard"],
        pose: "jump",
        bubbleKind: "shout",
        sfx: "boom",
        durationSec: 7,
        cameraZoom: 1.14,
      },
      {
        sceneNumber: 3,
        headline: "فوز مستحق وصفقة جمهور",
        narration: "انفجر الملعب بالتصفيق بعد أجمل تعاون بين الذكاء الرياضي ودقة الاستنتاج.",
        dialogue: "انتصرنا معاً!",
        speaker: "الفريق",
        styleId: "slam_dunk_court",
        layoutId: "classic_3",
        settingId: "basketball_court",
        character: "hoop_star",
        secondCharacter: "kid_detective",
        props: ["basketball", "star_power"],
        pose: "wave",
        bubbleKind: "speech",
        sfx: "wow",
        durationSec: 7,
        cameraZoom: 1.07,
      },
    ],
  },
];
