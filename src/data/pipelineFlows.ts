import { CanvasNode, GraphEdge, NodeType } from "../types";

export type StudioTargetId =
  | "subdiv_studio"
  | "procedural_city"
  | "mesh_terrain"
  | "megalights"
  | "toon_snaps"
  | "party_games"
  | "broadcast_ar"
  | "ue59_tools"
  | "character_sheet"
  | "video_turnaround"
  | "viewport_restyle"
  | "segmentation"
  | "agent_mcp"
  | "viewport3d"
  | "canvas_graph";

export type PipelineCategory =
  | "film_aaa"
  | "games_worlds"
  | "stylized_broadcast"
  | "character_craft";

export interface StudioMeta {
  id: StudioTargetId;
  en: string;
  ar: string;
  colorClass: string;
  badgeClass: string;
  nodeType: NodeType;
}

export interface PipelineStageDef {
  id: string;
  studio: StudioTargetId;
  titleEn: string;
  titleAr: string;
  goalEn: string;
  goalAr: string;
  deliverableEn: string;
  deliverableAr: string;
  estMinutes: number;
}

export interface PipelineFlowDef {
  id: string;
  nameEn: string;
  nameAr: string;
  category: PipelineCategory;
  summaryEn: string;
  summaryAr: string;
  outputEn: string;
  outputAr: string;
  accent: string;
  isCustom?: boolean;
  stages: PipelineStageDef[];
}

export const STUDIO_META: Record<StudioTargetId, StudioMeta> = {
  subdiv_studio: {
    id: "subdiv_studio",
    en: "Subdiv Studio",
    ar: "أسطح التقسيم",
    colorClass: "border-cyan-500/50 bg-cyan-500/10 text-cyan-200",
    badgeClass: "bg-cyan-500/20 text-cyan-300",
    nodeType: "mesh_pipeline",
  },
  procedural_city: {
    id: "procedural_city",
    en: "PCG Cities",
    ar: "مدن إجرائية",
    colorClass: "border-emerald-500/50 bg-emerald-500/10 text-emerald-200",
    badgeClass: "bg-emerald-500/20 text-emerald-300",
    nodeType: "mesh_pipeline",
  },
  mesh_terrain: {
    id: "mesh_terrain",
    en: "Mesh Terrain",
    ar: "تضاريس شبكية",
    colorClass: "border-lime-500/50 bg-lime-500/10 text-lime-200",
    badgeClass: "bg-lime-500/20 text-lime-300",
    nodeType: "mesh_pipeline",
  },
  megalights: {
    id: "megalights",
    en: "MegaLights",
    ar: "إضاءة MegaLights",
    colorClass: "border-amber-500/50 bg-amber-500/10 text-amber-200",
    badgeClass: "bg-amber-500/20 text-amber-300",
    nodeType: "viewport_capture",
  },
  toon_snaps: {
    id: "toon_snaps",
    en: "Toon Snaps",
    ar: "كرتون 2D/3D",
    colorClass: "border-sky-500/50 bg-sky-500/10 text-sky-200",
    badgeClass: "bg-sky-500/20 text-sky-300",
    nodeType: "generation_output",
  },
  party_games: {
    id: "party_games",
    en: "Party Games",
    ar: "ألعاب كرتون",
    colorClass: "border-fuchsia-500/50 bg-fuchsia-500/10 text-fuchsia-200",
    badgeClass: "bg-fuchsia-500/20 text-fuchsia-300",
    nodeType: "generation_output",
  },
  broadcast_ar: {
    id: "broadcast_ar",
    en: "Broadcast AR",
    ar: "البث والواقع المعزز",
    colorClass: "border-rose-500/50 bg-rose-500/10 text-rose-200",
    badgeClass: "bg-rose-500/20 text-rose-300",
    nodeType: "viewport_capture",
  },
  ue59_tools: {
    id: "ue59_tools",
    en: "UE 5.9 Tools",
    ar: "أدوات UE 5.9",
    colorClass: "border-indigo-500/50 bg-indigo-500/10 text-indigo-200",
    badgeClass: "bg-indigo-500/20 text-indigo-300",
    nodeType: "mesh_pipeline",
  },
  character_sheet: {
    id: "character_sheet",
    en: "Character Sheet",
    ar: "ورقة شخصية",
    colorClass: "border-teal-500/50 bg-teal-500/10 text-teal-200",
    badgeClass: "bg-teal-500/20 text-teal-300",
    nodeType: "character_sheet",
  },
  video_turnaround: {
    id: "video_turnaround",
    en: "Video Turnaround",
    ar: "فيديو ودوران 360",
    colorClass: "border-violet-500/50 bg-violet-500/10 text-violet-200",
    badgeClass: "bg-violet-500/20 text-violet-300",
    nodeType: "video_generator",
  },
  viewport_restyle: {
    id: "viewport_restyle",
    en: "Viewport Restyle",
    ar: "إعادة تصميم المشهد",
    colorClass: "border-orange-500/50 bg-orange-500/10 text-orange-200",
    badgeClass: "bg-orange-500/20 text-orange-300",
    nodeType: "image_generator",
  },
  segmentation: {
    id: "segmentation",
    en: "Segmentation",
    ar: "عزل وقناع",
    colorClass: "border-pink-500/50 bg-pink-500/10 text-pink-200",
    badgeClass: "bg-pink-500/20 text-pink-300",
    nodeType: "image_generator",
  },
  agent_mcp: {
    id: "agent_mcp",
    en: "Agent MCP",
    ar: "وكيل MCP الذكي",
    colorClass: "border-yellow-500/50 bg-yellow-500/10 text-yellow-200",
    badgeClass: "bg-yellow-500/20 text-yellow-300",
    nodeType: "prompt_concept",
  },
  viewport3d: {
    id: "viewport3d",
    en: "3D Viewport",
    ar: "المنظور ثلاثي الأبعاد",
    colorClass: "border-slate-500/50 bg-slate-500/10 text-slate-200",
    badgeClass: "bg-slate-600/30 text-slate-200",
    nodeType: "viewport_capture",
  },
  canvas_graph: {
    id: "canvas_graph",
    en: "Master Canvas",
    ar: "اللوحة الرئيسية",
    colorClass: "border-blue-500/50 bg-blue-500/10 text-blue-200",
    badgeClass: "bg-blue-500/20 text-blue-300",
    nodeType: "generation_output",
  },
};

export const PIPELINE_CATEGORIES: Array<{
  id: PipelineCategory | "all";
  en: string;
  ar: string;
}> = [
  { id: "all", en: "All Pipelines", ar: "كل المسارات" },
  { id: "film_aaa", en: "Film & AAA", ar: "سينما وعوالم AAA" },
  { id: "games_worlds", en: "Games & Worlds", ar: "ألعاب وعوالم" },
  { id: "stylized_broadcast", en: "Stylized & AR", ar: "كرتون وبث حي" },
  { id: "character_craft", en: "Characters", ar: "تصميم الشخصيات" },
];

export const BUILT_IN_PIPELINE_FLOWS: PipelineFlowDef[] = [
  {
    id: "cyber-city-cinematic",
    nameEn: "Cyberpunk City Cinematic",
    nameAr: "لقطة سينمائية لمدينة نيون",
    category: "film_aaa",
    summaryEn:
      "Build a Neon Megablock city with PCG, illuminate overlapping neon signs with MegaLights, restyle the keyframe, and produce a motion turnaround.",
    summaryAr:
      "أنشئ مدينة نيون إجرائية، أضئها بنظام MegaLights، أعد تصميم الإطار بأسلوب سينمائي، ثم صدّر فيديو حركة متكامل.",
    outputEn: "4K Hero City Film Shot",
    outputAr: "لقطة فيلم مدينة 4K",
    accent: "from-emerald-500/30 via-amber-500/20 to-violet-500/30",
    stages: [
      {
        id: "cc-1",
        studio: "procedural_city",
        titleEn: "Generate Neon Megablock",
        titleAr: "توليد مدينة نيون إجرائية",
        goalEn: "Switch preset to Neon Megablock, enable night mode & animated traffic, then capture frame.",
        goalAr: "اختر نمط مدينة النيون، فعّل الليل وحركة المرور، ثم التقط لقطة للمشهد.",
        deliverableEn: "City OBJ + Capture",
        deliverableAr: "مجسم OBJ + لقطة",
        estMinutes: 3,
      },
      {
        id: "cc-2",
        studio: "megalights",
        titleEn: "Direct Lighting Lookdev",
        titleAr: "إضاءة MegaLights المباشرة",
        goalEn: "Balance overlapping spot/rect neon lights with stochastic denoising & ray-traced feel.",
        goalAr: "وازن أضواء النيون المتداخلة مع إزالة التشويش واستقرار الظلال.",
        deliverableEn: "Lit Beauty Pass",
        deliverableAr: "طبقة الإضاءة",
        estMinutes: 3,
      },
      {
        id: "cc-3",
        studio: "viewport_restyle",
        titleEn: "Atmosphere Restyle",
        titleAr: "إعادة تصميم الأجواء",
        goalEn: "Grade reflections, volumetric fog & cinematic rain mood onto the captured shot.",
        goalAr: "أضف طابع الانعكاسات والضباب السينمائي والمطر على اللقطة.",
        deliverableEn: "Graded Keyframe",
        deliverableAr: "إطار سينمائي نهائي",
        estMinutes: 2,
      },
      {
        id: "cc-4",
        studio: "video_turnaround",
        titleEn: "Cinematic Camera Reel",
        titleAr: "تسلسل فيديو سينمائي",
        goalEn: "Chain the keyframe into a sweeping multi-angle motion reel.",
        goalAr: "حوّل الإطار النهائي إلى حركة كاميرا متعددة الزوايا.",
        deliverableEn: "Video Reel",
        deliverableAr: "فيديو نهائي",
        estMinutes: 3,
      },
    ],
  },
  {
    id: "hero-character-film",
    nameEn: "Hero Character Film Pipeline",
    nameAr: "إنتاج شخصية بطلة للسينما",
    category: "character_craft",
    summaryEn:
      "Refine quad topology and joint deformation in Subdiv Studio, build a 4-view sheet, isolate masks, light with MegaLights, and capture a 360° reel.",
    summaryAr:
      "اضبط طوبولوجيا القفص الرباعي وحركة المفاصل، أنشئ ورقة شخصية رباعية، اعزل الأقنعة، أضئ الشخصية ثم التقط دوران 360°.",
    outputEn: "Production Subdiv Character Pack",
    outputAr: "حزمة شخصية سينمائية",
    accent: "from-cyan-500/30 via-teal-500/20 to-amber-500/30",
    stages: [
      {
        id: "hc-1",
        studio: "subdiv_studio",
        titleEn: "Quad Cage & Pole Audit",
        titleAr: "قفص التحكم وفحص الأقطاب",
        goalEn: "Inspect N/E-poles using Zebra Stripes, test joint bend, and export L2 OBJ + Info JSON.",
        goalAr: "افحص أقطاب N و E بوضع Zebra، اختبر الانحناء، وصدّر OBJ و Info JSON.",
        deliverableEn: "Subdiv OBJ + JSON",
        deliverableAr: "مجسم + بيانات تقسيم",
        estMinutes: 4,
      },
      {
        id: "hc-2",
        studio: "character_sheet",
        titleEn: "4-View Turnaround Sheet",
        titleAr: "ورقة دوران رباعية",
        goalEn: "Generate front, side, back, and facial expression design sheets for modeling parity.",
        goalAr: "أنشئ زوايا أمامية وجانبية وخلفية وتعابير الوجه للشخصية.",
        deliverableEn: "Character Sheet PNG",
        deliverableAr: "ورقة شخصية PNG",
        estMinutes: 3,
      },
      {
        id: "hc-3",
        studio: "segmentation",
        titleEn: "Silhouette & Armor Masks",
        titleAr: "عزل الشخصية وأقنعة الخامات",
        goalEn: "Clean background and create crisp cutout masks for compositing & material swaps.",
        goalAr: "نظّف الخلفية واستخرج أقنعة دقيقة للدمج وتبديل الخامات.",
        deliverableEn: "Cutout Mask",
        deliverableAr: "قناع شفاف",
        estMinutes: 2,
      },
      {
        id: "hc-4",
        studio: "megalights",
        titleEn: "Key & Rim Lookdev",
        titleAr: "إضاءة الحواف والملامح",
        goalEn: "Sculpt dramatic rim highlights across the character silhouette.",
        goalAr: "أبرز تفاصيل الشخصية باستخدام إضاءة درامية متعددة.",
        deliverableEn: "Hero Lookdev Shot",
        deliverableAr: "لقطة إضاءة بطلة",
        estMinutes: 2,
      },
      {
        id: "hc-5",
        studio: "video_turnaround",
        titleEn: "360° Portfolio Reel",
        titleAr: "عرض فيديو 360°",
        goalEn: "Compile the hero character into a smooth turntable showcase.",
        goalAr: "ادمج اللقطات في فيديو استعراضي متكامل.",
        deliverableEn: "Portfolio Video",
        deliverableAr: "فيديو عرض",
        estMinutes: 2,
      },
    ],
  },
  {
    id: "toon-party-game-factory",
    nameEn: "Living Toon Party Game Factory",
    nameAr: "مصنع ألعاب الكرتون والحفلات",
    category: "games_worlds",
    summaryEn:
      "Design a living 3D cartoon world in Toon Snaps, refine smooth mascot shells, assemble endless multi-level races, and export Web, Desktop & API builds.",
    summaryAr:
      "صمم عالماً كرتونياً حياً بعناصر 3D، صمّم مجسم البطولة الناعم، ابنِ مستويات سباق لانهائية، وصدّر اللعبة للويب وسطح المكتب والـ API.",
    outputEn: "Playable Web + Desktop + API Game",
    outputAr: "لعبة قابلة للعب + تصدير API",
    accent: "from-sky-500/30 via-fuchsia-500/20 to-rose-500/30",
    stages: [
      {
        id: "tg-1",
        studio: "toon_snaps",
        titleEn: "Living 3D Scene & AI",
        titleAr: "مشهد كرتون حي مع ذكاء",
        goalEn: "Drag 3D objects, adjust colors/shapes & evolve intelligent cartoon characters.",
        goalAr: "اسحب مجسمات 3D وخصص الألوان وطور الشخصيات الحية.",
        deliverableEn: "Toon Scene Capture",
        deliverableAr: "لقطة عالم كرتون",
        estMinutes: 4,
      },
      {
        id: "tg-2",
        studio: "subdiv_studio",
        titleEn: "Smooth Mascot Puppet",
        titleAr: "مجسم دمية كرتونية ناعم",
        goalEn: "Choose Creature Puppet preset, smooth to L2 & verify volume-preserving bend.",
        goalAr: "اختر قالب الدمية الكرتونية ونعّمه مع الحفاظ على الحجم.",
        deliverableEn: "Mascot OBJ",
        deliverableAr: "مجسم شخصية OBJ",
        estMinutes: 3,
      },
      {
        id: "tg-3",
        studio: "party_games",
        titleEn: "Endless Course & Export",
        titleAr: "مراحل السباق والتصدير",
        goalEn: "Add custom challenge stages and export playable HTML5, Electron/Tauri ZIP & API.",
        goalAr: "أضف مراحل تحديات مخصصة وصدّر اللعبة للويب وسطح المكتب والـ API.",
        deliverableEn: "Game Export Bundle",
        deliverableAr: "حزمة لعبة كاملة",
        estMinutes: 6,
      },
      {
        id: "tg-4",
        studio: "broadcast_ar",
        titleEn: "Live Winner Broadcast",
        titleAr: "عرض تتويج بالواقع المعزز",
        goalEn: "Stage a live virtual broadcast showcase celebrating the party game launch.",
        goalAr: "جهّز منصة بث حي احتفالية لإطلاق اللعبة.",
        deliverableEn: "Launch Promo Shot",
        deliverableAr: "صورة ترويجية حية",
        estMinutes: 2,
      },
    ],
  },
  {
    id: "aaa-open-world",
    nameEn: "AAA Open-World Environment",
    nameAr: "بيئة عالم مفتوح AAA",
    category: "film_aaa",
    summaryEn:
      "Sculpt large-scale terrain heightfields, populate urban districts with PCG Cities, validate Unreal 5.9 systems, and stage final golden-hour MegaLights.",
    summaryAr:
      "انحت التضاريس الضخمة، وزّع المدن الإجرائية، فعّل أنظمة UE 5.9، وأضئ العالم بأكمله بـ MegaLights.",
    outputEn: "Open-World Master Slice",
    outputAr: "مشهد عالم مفتوح متكامل",
    accent: "from-lime-500/30 via-emerald-500/20 to-indigo-500/30",
    stages: [
      {
        id: "ow-1",
        studio: "mesh_terrain",
        titleEn: "Sculpt Base Terrain",
        titleAr: "نحت التضاريس الأساسية",
        goalEn: "Generate ridges, valleys & flat basin zones for urban placement.",
        goalAr: "ولّد الجبال والوديان ومناطق مستوية لوضع المدينة.",
        deliverableEn: "Terrain Mesh",
        deliverableAr: "شبكة تضاريس",
        estMinutes: 3,
      },
      {
        id: "ow-2",
        studio: "procedural_city",
        titleEn: "Waterfront Mixed District",
        titleAr: "منطقة واجهة بحرية",
        goalEn: "Generate 6x4 waterfront district with plazas, mid-rises & boulevard trees.",
        goalAr: "ولّد منطقة ساحلية بساحات ومباني متنوعة وأشجار.",
        deliverableEn: "District OBJ + JSON",
        deliverableAr: "مجسم وتخطيط المدينة",
        estMinutes: 4,
      },
      {
        id: "ow-3",
        studio: "ue59_tools",
        titleEn: "Nanite & Script Validation",
        titleAr: "فحص Nanite وأدوات UE 5.9",
        goalEn: "Run mesh optimization scripts & verify target triangle budgets.",
        goalAr: "نفّذ أوامر تحسين الشبكات وتأكد من ميزانية المثلثات.",
        deliverableEn: "Validated Report",
        deliverableAr: "تقرير الأداء",
        estMinutes: 2,
      },
      {
        id: "ow-4",
        studio: "megalights",
        titleEn: "Golden-Hour Atmosphere",
        titleAr: "إضاءة الغروب الدرامية",
        goalEn: "Blend crisp sunset key lights across streets and landmarks.",
        goalAr: "امزج إضاءة الغروب على الشوارع والمعالم.",
        deliverableEn: "Master Slice Shot",
        deliverableAr: "اللقطة المرجعية",
        estMinutes: 3,
      },
    ],
  },
  {
    id: "virtual-broadcast-stage",
    nameEn: "Virtual Broadcast Live Stage",
    nameAr: "استوديو بث حي بالواقع المعزز",
    category: "stylized_broadcast",
    summaryEn:
      "Combine procedural city skylines, Broadcast AR live layers, dynamic MegaLights, and stylized overlays into a broadcast-ready production set.",
    summaryAr:
      "ادمج أفق المدينة الإجرائي مع منصة البث بالواقع المعزز وإضاءة MegaLights لإخراج حلقة بث مباشر مذهلة.",
    outputEn: "Live AR Broadcast Set",
    outputAr: "استوديو بث مباشر جاهز",
    accent: "from-rose-500/30 via-emerald-500/20 to-amber-500/30",
    stages: [
      {
        id: "vb-1",
        studio: "procedural_city",
        titleEn: "Backdrop City Skyline",
        titleAr: "خلفية أفق المدينة",
        goalEn: "Create a crisp high-rise sunset skyline backdrop for the virtual window.",
        goalAr: "اصنع أفق أبراج وقت الغروب كخلفية للاستوديو الافتراضي.",
        deliverableEn: "Skyline Capture",
        deliverableAr: "خلفية المدينة",
        estMinutes: 2,
      },
      {
        id: "vb-2",
        studio: "broadcast_ar",
        titleEn: "AR Stage & Camera Track",
        titleAr: "منصة AR وتتبع الكاميرا",
        goalEn: "Place virtual graphics, lower thirds & real-time tracked camera shots.",
        goalAr: "وزّع العناصر الافتراضية ورسوم الشاشة وتتبع الكاميرا.",
        deliverableEn: "AR Live Capture",
        deliverableAr: "لقطة بث حي",
        estMinutes: 4,
      },
      {
        id: "vb-3",
        studio: "megalights",
        titleEn: "Studio Lighting Rig",
        titleAr: "إضاءة استوديو البث",
        goalEn: "Dial balanced studio softboxes and neon accents.",
        goalAr: "اضبط كشافات الاستوديو الناعمة ولمسات النيون.",
        deliverableEn: "Lit Stage Frame",
        deliverableAr: "إطار مضاء",
        estMinutes: 2,
      },
      {
        id: "vb-4",
        studio: "video_turnaround",
        titleEn: "Broadcast Bumper Reel",
        titleAr: "مقدمة فيديو للبث",
        goalEn: "Render animated studio intro bumper for live stream playback.",
        goalAr: "ولّد مقدمة فيديو متحركة جاهزة للبث.",
        deliverableEn: "Intro Bumper",
        deliverableAr: "فيديو مقدمة",
        estMinutes: 2,
      },
    ],
  },
  {
    id: "creature-puppet-short",
    nameEn: "Creature Puppet Animated Short",
    nameAr: "فيلم قصير لدمية كرتونية",
    category: "stylized_broadcast",
    summaryEn:
      "Start with a low-res Creature Shop bend cage, dress a colorful 3D set, draw expression sheets, restyle frames, and compile a short clip.",
    summaryAr:
      "ابدأ بقفص دمية قابل للانحناء، جهّز المشهد الكرتوني، اصنع ورقة تعابير، أعد التلوين، واجمع فيلماً قصيراً.",
    outputEn: "Stylized Animated Short",
    outputAr: "مشهد فيلم كرتون قصير",
    accent: "from-cyan-500/30 via-sky-500/20 to-orange-500/30",
    stages: [
      {
        id: "cp-1",
        studio: "subdiv_studio",
        titleEn: "Puppet Bend Cage",
        titleAr: "قفص الدمية المرن",
        goalEn: "Use Creature Puppet preset, test ±45° volume-preserving bends.",
        goalAr: "جرّب انحناء الدمية مع الحفاظ على حجم العضلات.",
        deliverableEn: "Puppet OBJ",
        deliverableAr: "مجسم دمية",
        estMinutes: 3,
      },
      {
        id: "cp-2",
        studio: "toon_snaps",
        titleEn: "Colorful 3D Set",
        titleAr: "ديكور كرتون ثلاثي الأبعاد",
        goalEn: "Assemble props, colorful lighting & companion characters.",
        goalAr: "رتّب المجسمات والإضاءة المبهجة والشخصيات المرافقة.",
        deliverableEn: "3D Set Capture",
        deliverableAr: "لقطة الديكور",
        estMinutes: 3,
      },
      {
        id: "cp-3",
        studio: "character_sheet",
        titleEn: "Expression Sheet",
        titleAr: "ورقة تعابير الوجه",
        goalEn: "Build happy, surprised, heroic & mischievous facial poses.",
        goalAr: "ولّد تعابير فرح ومفاجأة وبطولة للشخصية.",
        deliverableEn: "Expression PNG",
        deliverableAr: "لوحة تعابير",
        estMinutes: 2,
      },
      {
        id: "cp-4",
        studio: "viewport_restyle",
        titleEn: "Painterly Look Pass",
        titleAr: "لمسة رسم فنية",
        goalEn: "Transform the 3D scene into hand-painted animated film lighting.",
        goalAr: "حوّل المشهد إلى أسلوب رسم كرتوني سينمائي.",
        deliverableEn: "Film Frame",
        deliverableAr: "إطار فيلم",
        estMinutes: 2,
      },
      {
        id: "cp-5",
        studio: "video_turnaround",
        titleEn: "Short Film Clip",
        titleAr: "مقطع فيديو قصير",
        goalEn: "Generate animated shot sequence from the final film frame.",
        goalAr: "أنشئ مقطعاً متحركاً من الإطار النهائي.",
        deliverableEn: "Animated Clip",
        deliverableAr: "مقطع فيلم",
        estMinutes: 3,
      },
    ],
  },
  {
    id: "endless-race-builder",
    nameEn: "Endless Obstacle Race World",
    nameAr: "إنتاج عالم سباق عقبات لانهائي",
    category: "games_worlds",
    summaryEn:
      "Shape giant canyon terrain, sketch track props, assemble unlimited custom levels in Bean Dash, and deploy ready-to-play Web & Desktop exports.",
    summaryAr:
      "انحت تضاريس السباق، أضف العقبات والمجسمات، ابنِ مستويات لانهائية في لعبة Bean Dash، وصدّرها فوراً.",
    outputEn: "Custom Multi-Level Race Game",
    outputAr: "لعبة سباق مراحل مخصصة",
    accent: "from-lime-500/30 via-fuchsia-500/20 to-cyan-500/30",
    stages: [
      {
        id: "er-1",
        studio: "mesh_terrain",
        titleEn: "Race Valley Terrain",
        titleAr: "تضاريس وادي السباق",
        goalEn: "Build dramatic elevation curves for race backdrops.",
        goalAr: "ابنِ ارتفاعات ومنحدرات رائعة كخلفية لمسار السباق.",
        deliverableEn: "Valley Capture",
        deliverableAr: "خلفية الوادي",
        estMinutes: 2,
      },
      {
        id: "er-2",
        studio: "toon_snaps",
        titleEn: "Track Props & Mascots",
        titleAr: "مجسمات المسار والشخصيات",
        goalEn: "Place vibrant arches, ramps & team mascots in 3D.",
        goalAr: "رتّب البوابات والمنصات والشخصيات الملونة ثلاثية الأبعاد.",
        deliverableEn: "Prop Concept",
        deliverableAr: "تصميم المجسمات",
        estMinutes: 3,
      },
      {
        id: "er-3",
        studio: "party_games",
        titleEn: "Level Builder & Challenges",
        titleAr: "محرر المستويات والتحديات",
        goalEn: "Stack up to 10 custom rounds with hammers, moving walls & falling tiles.",
        goalAr: "رتّب حتى 10 مراحل مخصصة بالمطارق والحوائط والبلاط المتساقط.",
        deliverableEn: "Exported Race ZIP/HTML",
        deliverableAr: "حزمة اللعبة المصدرة",
        estMinutes: 5,
      },
    ],
  },
  {
    id: "armor-mech-lookdev",
    nameEn: "Hard-Surface Armor & Mech Lookdev",
    nameAr: "تطوير دروع صلبة ومعدنية",
    category: "character_craft",
    summaryEn:
      "Author semi-sharp OpenSubdiv armor creases, audit UE 5.9 Nanite performance, light crisp metallic reflections, and isolate material parts.",
    summaryAr:
      "صمّم دروعاً بثنيات OpenSubdiv حادة، افحص أداء UE 5.9، اختبر الانعكاسات المعدنية، واعزل أجزاء الخامة.",
    outputEn: "AAA Armor Lookdev Kit",
    outputAr: "حزمة مظهر الدروع AAA",
    accent: "from-cyan-500/30 via-indigo-500/20 to-amber-500/30",
    stages: [
      {
        id: "am-1",
        studio: "subdiv_studio",
        titleEn: "Creased Armor Pauldron",
        titleAr: "درع كتف بحواف حادة",
        goalEn: "Select Creased Armor Crest, dial Crease Scale to 1.8+, inspect Wire & Zebra.",
        goalAr: "اختر درع الكتف واضبط حدة الثنيات وافحص الخطوط والانعكاس.",
        deliverableEn: "Armor OBJ + JSON",
        deliverableAr: "مجسم الدرع + JSON",
        estMinutes: 3,
      },
      {
        id: "am-2",
        studio: "ue59_tools",
        titleEn: "Nanite Geometry Audit",
        titleAr: "فحص Nanite والأداء",
        goalEn: "Validate armor density & runtime LOD budget for real-time engines.",
        goalAr: "تحقق من كثافة المضلعات وميزانية الأداء.",
        deliverableEn: "Perf Check",
        deliverableAr: "نتيجة الفحص",
        estMinutes: 2,
      },
      {
        id: "am-3",
        studio: "megalights",
        titleEn: "Metallic Specular Pass",
        titleAr: "اختبار لمعان المعادن",
        goalEn: "Dial specular grazing angles across armor bevels.",
        goalAr: "اختبر انعكاس الضوء على حواف الدرع المعدنية.",
        deliverableEn: "Lookdev Shot",
        deliverableAr: "لقطة خامات",
        estMinutes: 2,
      },
      {
        id: "am-4",
        studio: "segmentation",
        titleEn: "Trim & Decal Masks",
        titleAr: "أقنعة الزخارف والطلاء",
        goalEn: "Segment metal plates vs trim accents for color variations.",
        goalAr: "افصل الألواح المعدنية لتسهيل تبديل الألوان.",
        deliverableEn: "Part Masks",
        deliverableAr: "أقنعة الأجزاء",
        estMinutes: 2,
      },
    ],
  },
  {
    id: "euro-arch-flythrough",
    nameEn: "European Architectural Flythrough",
    nameAr: "جولة معمارية في حي أوروبي",
    category: "film_aaa",
    summaryEn:
      "Generate a warm tree-lined European courtyard city, pair with surrounding hills, light with crisp golden daylight, and create a smooth flythrough.",
    summaryAr:
      "أنشئ حياً أوروبياً دافئاً بالأشجار والساحات، اربطه بالتلال المحيطة، أضئه بضوء النهار، وصدّر جولة فيديو.",
    outputEn: "Architectural Viz Flythrough",
    outputAr: "جولة معمارية مرئية",
    accent: "from-amber-500/30 via-emerald-500/20 to-sky-500/30",
    stages: [
      {
        id: "ea-1",
        studio: "mesh_terrain",
        titleEn: "Surrounding Hills",
        titleAr: "التلال المحيطة",
        goalEn: "Carve soft rolling hills to frame the historic city horizon.",
        goalAr: "انحت تلالاً ناعمة تحيط بأفق المدينة التاريخية.",
        deliverableEn: "Horizon Terrain",
        deliverableAr: "تضاريس الأفق",
        estMinutes: 2,
      },
      {
        id: "ea-2",
        studio: "procedural_city",
        titleEn: "European Mid-Rise Blocks",
        titleAr: "مربعات أوروبية متوسطة",
        goalEn: "Use European Mid-Rise preset in Day mode with high tree density.",
        goalAr: "اختر نمط الأحياء الأوروبية بوضع النهار وكثافة أشجار عالية.",
        deliverableEn: "City OBJ + Layout",
        deliverableAr: "مجسم المدينة",
        estMinutes: 3,
      },
      {
        id: "ea-3",
        studio: "megalights",
        titleEn: "Natural Sun & Bounce",
        titleAr: "إضاءة شمسية طبيعية",
        goalEn: "Tune warm directional daylight & clean courtyard shadows.",
        goalAr: "وازن ضوء الشمس الدافئ والظلال الناعمة داخل الساحات.",
        deliverableEn: "ArchViz Render",
        deliverableAr: "لقطة معمارية",
        estMinutes: 3,
      },
      {
        id: "ea-4",
        studio: "video_turnaround",
        titleEn: "Client Flythrough Video",
        titleAr: "فيديو جولة للعميل",
        goalEn: "Export smooth architectural camera orbit for presentation.",
        goalAr: "صدّر جولة كاميرا انسيابية للعرض.",
        deliverableEn: "Flythrough MP4",
        deliverableAr: "فيديو عرض",
        estMinutes: 2,
      },
    ],
  },
  {
    id: "mcp-concept-to-playable",
    nameEn: "AI Agent Concept-to-Playable",
    nameAr: "من الفكرة الذكية إلى لعبة كاملة",
    category: "games_worlds",
    summaryEn:
      "Brainstorm scene & world specs with Agent MCP, build the city & hero asset, turn them into a playable game, and broadcast the showcase.",
    summaryAr:
      "ولّد خطة العالم عبر وكيل MCP الذكي، ابنِ المدينة والشخصية، حوّلها إلى لعبة قابلة للعب، واعرضها في بث حي.",
    outputEn: "End-to-End Concept to Game",
    outputAr: "مشروع متكامل من الفكرة للعبة",
    accent: "from-yellow-500/30 via-emerald-500/20 to-fuchsia-500/30",
    stages: [
      {
        id: "mc-1",
        studio: "agent_mcp",
        titleEn: "Prompt Plan via MCP",
        titleAr: "تخطيط المشروع عبر MCP",
        goalEn: "Ask the Agent MCP panel to generate creative direction & asset specs.",
        goalAr: "اطلب من الوكيل الذكي صياغة خطة المشهد ومواصفات الأصول.",
        deliverableEn: "Narrative Plan",
        deliverableAr: "خطة المشهد",
        estMinutes: 2,
      },
      {
        id: "mc-2",
        studio: "procedural_city",
        titleEn: "Generate World Arena",
        titleAr: "بناء ساحة المدينة",
        goalEn: "Spin up the matching urban arena seed & export JSON blueprint.",
        goalAr: "ولّد خريطة المدينة المطابقة وصدّر ملف JSON.",
        deliverableEn: "Arena Layout",
        deliverableAr: "تخطيط الساحة",
        estMinutes: 3,
      },
      {
        id: "mc-3",
        studio: "subdiv_studio",
        titleEn: "Hero Model Polish",
        titleAr: "تجهيز الشخصية البطلة",
        goalEn: "Fine-tune smooth character topology & creases.",
        goalAr: "حسّن انسيابية الشخصية وثنيات التفاصيل.",
        deliverableEn: "Hero OBJ",
        deliverableAr: "مجسم البطل",
        estMinutes: 3,
      },
      {
        id: "mc-4",
        studio: "party_games",
        titleEn: "Build Playable Game",
        titleAr: "صناعة اللعبة القابلة للعب",
        goalEn: "Wire up challenges and export standalone Web/Desktop packages.",
        goalAr: "أضف التحديات وصدّر حزم الويب وسطح المكتب.",
        deliverableEn: "Playable Build",
        deliverableAr: "نسخة قابلة للعب",
        estMinutes: 4,
      },
      {
        id: "mc-5",
        studio: "canvas_graph",
        titleEn: "Master Review Graph",
        titleAr: "مراجعة اللوحة الرئيسية",
        goalEn: "Review all captured outputs side by side on the master node graph.",
        goalAr: "راجع جميع المخرجات المتصلة معاً في اللوحة الرئيسية.",
        deliverableEn: "Final Showcase",
        deliverableAr: "العرض النهائي",
        estMinutes: 2,
      },
    ],
  },
];

/** Compiles a PipelineFlowDef into connected CanvasNodes and GraphEdges placed neatly on the graph. */
export function deployPipelineToGraph(
  flow: PipelineFlowDef,
  existingCount: number,
  isAr: boolean
): { nodes: CanvasNode[]; edges: GraphEdge[] } {
  const stamp = Date.now();
  const baseX = 72 + ((existingCount * 36) % 140);
  const baseY = 96 + ((existingCount * 44) % 180);
  const colStep = 310;
  const rowWave = [0, 56, 0, 56, 0];

  const nodes: CanvasNode[] = flow.stages.map((st, idx) => {
    const meta = STUDIO_META[st.studio];
    return {
      id: `pipe-${flow.id}-${idx}-${stamp}`,
      type: meta.nodeType,
      title: `${idx + 1}. ${st.titleEn}`,
      titleAr: `${idx + 1}. ${st.titleAr}`,
      x: baseX + idx * colStep,
      y: baseY + rowWave[idx % rowWave.length],
      prompt: `${isAr ? st.goalAr : st.goalEn} [${isAr ? "المخرج" : "Output"}: ${isAr ? st.deliverableAr : st.deliverableEn}]`,
      notes: [],
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  });

  const edges: GraphEdge[] = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const st = flow.stages[i];
    edges.push({
      id: `edge-pipe-${flow.id}-${i}-${stamp}`,
      from: nodes[i].id,
      to: nodes[i + 1].id,
      label: isAr ? st.deliverableAr : st.deliverableEn,
    });
  }

  return { nodes, edges };
}
