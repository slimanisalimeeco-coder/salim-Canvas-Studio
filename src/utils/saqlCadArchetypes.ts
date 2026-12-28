// Museum-grade C++17 Parametric CAD Archetypes for Saql Studio
// Each archetype produces a real multi-part triangle mesh and 12 lossless 2x supersampled
// Blender Principled BSDF studio PNG renders directly via saql/build/saql_synth (ZERO image generators).

export interface BlenderMaterialPreset {
  id: string;
  matType: number; // 0..5 matching ai_synth.cpp & WebGL2 Principled BSDF shader
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  swatchHex: string;
}

export const SAQL_BLENDER_MATERIAL_PRESETS: BlenderMaterialPreset[] = [
  {
    id: "brushed_metal",
    matType: 0,
    nameAr: "تيتانيوم مصقول",
    nameEn: "Brushed Titanium",
    descAr: "انعكاس متباين الخواص + تخريش دقيق + لُقيمة غيلوشيه",
    descEn: "Anisotropic GGX brushed highlights & machined lathe micro-grooves",
    metalness: 0.88,
    roughness: 0.21,
    clearcoat: 0.28,
    swatchHex: "#9DA5B4",
  },
  {
    id: "pastry_glaze",
    matType: 1,
    nameAr: "قشرة ذهبية وطلاء لامع",
    nameEn: "Golden Glaze SSS",
    descAr: "نسيج خلوي دافئ تحت السطح + صوص Clearcoat 1.0",
    descEn: "Maillard cellular crust, warm SSS & Clearcoat 1.0 wet syrup",
    metalness: 0.04,
    roughness: 0.34,
    clearcoat: 1.0,
    swatchHex: "#D98A36",
  },
  {
    id: "knit_carbon",
    matType: 2,
    nameAr: "كربون 2×2 ونسيج محبوك",
    nameEn: "Carbon Twill & Knit",
    descAr: "ألياف كربون مائلة مزدوجة + نسيج مهوّى + نعل Voronoi",
    descEn: "2x2 diagonal carbon weave, engineered rib knit & foam cells",
    metalness: 0.22,
    roughness: 0.44,
    clearcoat: 0.72,
    swatchHex: "#2B3240",
  },
  {
    id: "anodized_velvet",
    matType: 3,
    nameAr: "مؤكسد ومخمل ناعم",
    nameEn: "Anodized & Velvet",
    descAr: "رقائق ألومنيوم مؤكسدة + جلد مخملي ناعم Sheen",
    descEn: "Bead-blasted anodized aluminum flakes & plush Velvet Sheen",
    metalness: 0.64,
    roughness: 0.24,
    clearcoat: 0.45,
    swatchHex: "#8F7CE0",
  },
  {
    id: "frosted_glass",
    matType: 4,
    nameAr: "زجاج مثلّج ومكثف",
    nameEn: "Frosted Glass BSDF",
    descAr: "انكسار IOR 1.52 + قطرات تكثف + عمق عصير لوني",
    descEn: "Glass BSDF IOR 1.52, chilled condensation beads & liquid depth",
    metalness: 0.14,
    roughness: 0.16,
    clearcoat: 1.0,
    swatchHex: "#F08C75",
  },
  {
    id: "ceramic_stoneware",
    matType: 5,
    nameAr: "خزف فرني مُزجّج",
    nameEn: "Kiln Stoneware",
    descAr: "خزف عجلة الفخار + بقع معدنية + طلاء زجاجي دافئ",
    descEn: "Wheel-turned stoneware grooves, mineral speckles & kiln glaze",
    metalness: 0.08,
    roughness: 0.30,
    clearcoat: 0.90,
    swatchHex: "#DDD2BF",
  },
];

export interface CadArchetype {
  id: string;
  matType: number;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  priceUsd: number;
  summaryAr: string;
  summaryEn: string;
  emissiveStrength: number;
  primitives: Array<Record<string, unknown>>;
  finishes: Array<{
    id: string;
    nameAr: string;
    nameEn: string;
    bodyColor: [number, number, number];
    accentColor: [number, number, number];
    detailColor: [number, number, number];
    metalness: number;
    roughness: number;
    bgTop: [number, number, number];
    bgBottom: [number, number, number];
    swatchHex: string;
  }>;
}

export const SAQL_CAD_ARCHETYPES: CadArchetype[] = [
  {
    id: "camera_pro",
    matType: 0,
    nameAr: "كاميرا رينج فايندر M9",
    nameEn: "Rangefinder Camera M9",
    categoryAr: "بصريات وكاميرات",
    categoryEn: "Optics & Cameras",
    priceUsd: 2450,
    summaryAr: "هيكل أوبسيديان مشطوف مع لوحة علوية من النحاس المصقول وعدسة سافير متعددة الطبقات.",
    summaryEn: "Chamfered obsidian chassis, machined brass top plate, and coated sapphire optical glass.",
    emissiveStrength: 0.55,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.42, 0], rot: [0, 0, 0], half: [0.68, 0.40, 0.24], bevel: 0.08 },
      { type: "BOX", part: 1, pos: [0, 0.80, 0], rot: [0, 0, 0], half: [0.64, 0.07, 0.22] },
      { type: "CYL", part: 1, pos: [0, 0.40, 0.24], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.24], r0: 0.29, r1: 0.26, segs: 44 },
      { type: "TORUS", part: 1, pos: [0, 0.40, 0.45], rot: [90, 0, 0], majorR: 0.255, minorR: 0.026, arcDeg: 360, majorSegs: 44, minorSegs: 14 },
      { type: "SPHERE", part: 2, pos: [0, 0.40, 0.47], rot: [0, 0, 0], radii: [0.22, 0.22, 0.055], stacks: 18, slices: 32 },
      { type: "CYL", part: 1, pos: [-0.42, 0.87, 0.02], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.09, 0], r0: 0.11, r1: 0.105, segs: 28 },
      { type: "CYL", part: 1, pos: [0.36, 0.87, 0.02], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.05, 0], r0: 0.08, r1: 0.075, segs: 28 },
      { type: "CYL", part: 3, pos: [0.36, 0.92, 0.02], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.02, 0], r0: 0.04, r1: 0.04, segs: 20 },
      { type: "BBOX", part: 1, pos: [0, 0.92, 0], rot: [0, 0, 0], half: [0.26, 0.10, 0.20], bevel: 0.04 },
      { type: "BBOX", part: 2, pos: [-0.36, 0.68, 0.24], rot: [0, 0, 0], half: [0.10, 0.06, 0.02], bevel: 0.015 },
    ],
    finishes: [
      { id: "obsidian_brass", nameAr: "أوبسيديان ونحاس", nameEn: "Obsidian Brass", bodyColor: [0.09, 0.10, 0.12], accentColor: [0.86, 0.66, 0.28], detailColor: [0.16, 0.28, 0.48], metalness: 0.68, roughness: 0.23, bgTop: [0.12, 0.13, 0.17], bgBottom: [0.02, 0.022, 0.03], swatchHex: "#171A1F" },
      { id: "silver_titanium", nameAr: "تيتانيوم فضي", nameEn: "Silver Titanium", bodyColor: [0.18, 0.19, 0.22], accentColor: [0.82, 0.84, 0.87], detailColor: [0.14, 0.24, 0.40], metalness: 0.78, roughness: 0.21, bgTop: [0.11, 0.13, 0.17], bgBottom: [0.02, 0.025, 0.035], swatchHex: "#D1D6DE" },
      { id: "emerald_gold", nameAr: "زمرد وذهب", nameEn: "Emerald Gold", bodyColor: [0.07, 0.24, 0.19], accentColor: [0.88, 0.72, 0.34], detailColor: [0.18, 0.32, 0.44], metalness: 0.54, roughness: 0.25, bgTop: [0.06, 0.14, 0.12], bgBottom: [0.015, 0.03, 0.026], swatchHex: "#123D30" },
    ],
  },
  {
    id: "espresso_grinder",
    matType: 0,
    nameAr: "مطحنة إسبريسو معمارية",
    nameEn: "Monolith Espresso Grinder",
    categoryAr: "القهوة المختصة",
    categoryEn: "Specialty Coffee",
    priceUsd: 680,
    summaryAr: "مطحنة مخروطية دقيقة بقاعدة ثقيلة وقمع ألومنيوم مؤكسد وكوب جمع مغناطيسي.",
    summaryEn: "Stepped burr grinder featuring an anodized hopper tower, dosing collar, and brass crank.",
    emissiveStrength: 0.35,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.08, 0], rot: [0, 0, 0], half: [0.56, 0.08, 0.68], bevel: 0.05 },
      { type: "LATHE", part: 0, pos: [0, 0.16, -0.18], rot: [0, 0, 0], segs: 44, profile: [[0.34, 0], [0.32, 0.25], [0.28, 0.72], [0.30, 0.85], [0.26, 0.90]] },
      { type: "LATHE", part: 1, pos: [0, 1.06, -0.18], rot: [0, 0, 0], segs: 44, profile: [[0.24, 0], [0.42, 0.38], [0.44, 0.46], [0.41, 0.48]] },
      { type: "CYL", part: 2, pos: [0, 1.50, -0.18], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.06, 0], r0: 0.40, r1: 0.38, segs: 40 },
      { type: "SPHERE", part: 1, pos: [0, 1.60, -0.18], rot: [0, 0, 0], radii: [0.09, 0.07, 0.09], stacks: 16, slices: 28 },
      { type: "CYL", part: 1, pos: [0, 0.78, 0.08], rot: [16, 0, 0], p0: [0, 0, 0], p1: [0, -0.22, 0.22], r0: 0.09, r1: 0.07, segs: 28 },
      { type: "LATHE", part: 1, pos: [0, 0.16, 0.34], rot: [0, 0, 0], segs: 40, profile: [[0.20, 0], [0.22, 0.06], [0.24, 0.34], [0.25, 0.38], [0.21, 0.38]] },
      { type: "CYL", part: 1, pos: [0.32, 0.78, -0.18], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0.16, 0, 0], r0: 0.04, r1: 0.04, segs: 20 },
      { type: "SPHERE", part: 2, pos: [0.50, 0.78, -0.18], rot: [0, 0, 0], radii: [0.07, 0.07, 0.07], stacks: 14, slices: 24 },
    ],
    finishes: [
      { id: "matte_obsidian", nameAr: "أسود مطفي ونحاس", nameEn: "Matte Obsidian", bodyColor: [0.09, 0.095, 0.11], accentColor: [0.85, 0.65, 0.28], detailColor: [0.52, 0.34, 0.20], metalness: 0.62, roughness: 0.28, bgTop: [0.12, 0.12, 0.15], bgBottom: [0.02, 0.02, 0.028], swatchHex: "#17181C" },
      { id: "warm_linen", nameAr: "كتان دافئ وبرونز", nameEn: "Warm Linen", bodyColor: [0.86, 0.81, 0.74], accentColor: [0.68, 0.46, 0.26], detailColor: [0.34, 0.24, 0.16], metalness: 0.25, roughness: 0.34, bgTop: [0.17, 0.14, 0.12], bgBottom: [0.035, 0.028, 0.024], swatchHex: "#DBCFBD" },
      { id: "cobalt_steel", nameAr: "فولاذ أزرق", nameEn: "Cobalt Steel", bodyColor: [0.12, 0.20, 0.34], accentColor: [0.82, 0.84, 0.88], detailColor: [0.22, 0.26, 0.32], metalness: 0.78, roughness: 0.22, bgTop: [0.08, 0.13, 0.20], bgBottom: [0.015, 0.025, 0.04], swatchHex: "#1F3357" },
    ],
  },
  {
    id: "ceramic_vase",
    matType: 5,
    nameAr: "مزهرية أمفورا خزفية",
    nameEn: "Sculpted Amphora Vase",
    categoryAr: "ديكور المنزل",
    categoryEn: "Home Objects",
    priceUsd: 240,
    summaryAr: "إناء خزفي مخروط بتناظر ناعم مع مقبضين مقوسين وطوق عنق مذهّب.",
    summaryEn: "Wheel-turned silhouette with twin arched handles and a burnished brass neck collar.",
    emissiveStrength: 0.2,
    primitives: [
      { type: "LATHE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], segs: 52, profile: [[0.24, 0], [0.28, 0.06], [0.46, 0.36], [0.54, 0.68], [0.48, 0.96], [0.24, 1.24], [0.22, 1.46], [0.28, 1.56], [0.21, 1.56]] },
      { type: "TORUS", part: 1, pos: [0, 1.40, 0], rot: [0, 0, 0], majorR: 0.23, minorR: 0.028, arcDeg: 360, majorSegs: 44, minorSegs: 14 },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.048, r1: 0.042, segs: 28, rings: 14, points: [[0.23, 1.32, 0], [0.58, 1.26, 0], [0.68, 0.98, 0], [0.48, 0.78, 0]] },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 180, 0], r0: 0.048, r1: 0.042, segs: 28, rings: 14, points: [[0.23, 1.32, 0], [0.58, 1.26, 0], [0.68, 0.98, 0], [0.48, 0.78, 0]] },
      { type: "CYL", part: 1, pos: [0, -0.04, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.06, 0], r0: 0.32, r1: 0.28, segs: 44 },
    ],
    finishes: [
      { id: "ivory_clay", nameAr: "طين عاجي وذهب", nameEn: "Ivory Clay", bodyColor: [0.87, 0.82, 0.74], accentColor: [0.85, 0.66, 0.30], detailColor: [0.76, 0.70, 0.62], metalness: 0.08, roughness: 0.42, bgTop: [0.16, 0.14, 0.12], bgBottom: [0.035, 0.03, 0.024], swatchHex: "#DED1BD" },
      { id: "terracotta_bronze", nameAr: "تيراكوتا وبرونز", nameEn: "Terracotta", bodyColor: [0.66, 0.32, 0.22], accentColor: [0.78, 0.56, 0.32], detailColor: [0.48, 0.22, 0.14], metalness: 0.06, roughness: 0.46, bgTop: [0.16, 0.11, 0.09], bgBottom: [0.035, 0.022, 0.018], swatchHex: "#A85238" },
      { id: "obsidian_glaze", nameAr: "خزف سبجي", nameEn: "Obsidian Glaze", bodyColor: [0.08, 0.09, 0.11], accentColor: [0.88, 0.70, 0.32], detailColor: [0.16, 0.18, 0.22], metalness: 0.25, roughness: 0.18, bgTop: [0.10, 0.11, 0.15], bgBottom: [0.02, 0.022, 0.03], swatchHex: "#14171C" },
    ],
  },
  {
    id: "studio_headphones",
    matType: 3,
    nameAr: "سماعات استوديو H4",
    nameEn: "Studio Headphones H4",
    categoryAr: "صوتيات فاخرة",
    categoryEn: "Precision Audio",
    priceUsd: 540,
    summaryAr: "قوس رأس منحنٍ بسلاسة مع وسائد هوائية دائرية وأغطية ألومنيوم مؤكسد بحلقات نحاسية.",
    summaryEn: "Sculpted Catmull-Rom headband with plush acoustic ear cushions and brass driver rings.",
    emissiveStrength: 0.25,
    primitives: [
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.068, r1: 0.068, segs: 38, rings: 16, points: [[-0.55, 0.74, 0], [-0.49, 1.18, 0], [0, 1.38, 0], [0.49, 1.18, 0], [0.55, 0.74, 0]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.024, r1: 0.020, segs: 28, rings: 12, points: [[-0.54, 0.76, 0], [-0.57, 0.56, 0.04], [-0.53, 0.36, 0.02]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.024, r1: 0.020, segs: 28, rings: 12, points: [[0.54, 0.76, 0], [0.57, 0.56, 0.04], [0.53, 0.36, 0.02]] },
      { type: "SPHERE", part: 0, pos: [-0.46, 0.35, 0.02], rot: [0, 12, -10], radii: [0.115, 0.29, 0.235], stacks: 22, slices: 36 },
      { type: "SPHERE", part: 0, pos: [0.46, 0.35, 0.02], rot: [0, -12, 10], radii: [0.115, 0.29, 0.235], stacks: 22, slices: 36 },
      { type: "TORUS", part: 2, pos: [-0.35, 0.34, 0.03], rot: [12, 0, 80], majorR: 0.215, minorR: 0.072, arcDeg: 360, majorSegs: 42, minorSegs: 16 },
      { type: "TORUS", part: 2, pos: [0.35, 0.34, 0.03], rot: [12, 0, -80], majorR: 0.215, minorR: 0.072, arcDeg: 360, majorSegs: 42, minorSegs: 16 },
      { type: "CYL", part: 2, pos: [-0.37, 0.34, 0.03], rot: [0, 12, -10], p0: [-0.02, 0, 0], p1: [0.02, 0, 0], r0: 0.165, r1: 0.165, segs: 32 },
      { type: "CYL", part: 2, pos: [0.37, 0.34, 0.03], rot: [0, -12, 10], p0: [-0.02, 0, 0], p1: [0.02, 0, 0], r0: 0.165, r1: 0.165, segs: 32 },
      { type: "TORUS", part: 1, pos: [-0.555, 0.36, 0.015], rot: [12, 0, 80], majorR: 0.185, minorR: 0.018, arcDeg: 360, majorSegs: 38, minorSegs: 12 },
      { type: "TORUS", part: 1, pos: [0.555, 0.36, 0.015], rot: [12, 0, -80], majorR: 0.185, minorR: 0.018, arcDeg: 360, majorSegs: 38, minorSegs: 12 },
    ],
    finishes: [
      { id: "graphite_gold", nameAr: "غرافيت وذهب", nameEn: "Graphite Gold", bodyColor: [0.12, 0.13, 0.16], accentColor: [0.86, 0.66, 0.30], detailColor: [0.22, 0.22, 0.24], metalness: 0.72, roughness: 0.26, bgTop: [0.11, 0.13, 0.17], bgBottom: [0.02, 0.024, 0.035], swatchHex: "#1F2129" },
      { id: "sand_aluminum", nameAr: "رملي وألومنيوم", nameEn: "Sand Aluminum", bodyColor: [0.78, 0.73, 0.66], accentColor: [0.78, 0.80, 0.84], detailColor: [0.46, 0.40, 0.35], metalness: 0.65, roughness: 0.24, bgTop: [0.15, 0.14, 0.13], bgBottom: [0.03, 0.028, 0.024], swatchHex: "#C7BAA8" },
      { id: "forest_copper", nameAr: "أخضر غابات ونحاس", nameEn: "Forest Copper", bodyColor: [0.07, 0.22, 0.18], accentColor: [0.78, 0.50, 0.30], detailColor: [0.14, 0.20, 0.17], metalness: 0.58, roughness: 0.26, bgTop: [0.06, 0.13, 0.11], bgBottom: [0.015, 0.028, 0.024], swatchHex: "#12382E" },
    ],
  },
  {
    id: "candle_atelier",
    matType: 5,
    nameAr: "شمعة عطرية بغطاء نحاسي",
    nameEn: "Atelier Scented Candle",
    categoryAr: "عطور منزلية",
    categoryEn: "Home Fragrance",
    priceUsd: 110,
    summaryAr: "إناء ثقيل مصقول بقلب شمعي دافئ ولهب متوهج مع غطاء نحاسي صلب مرتكز بجانبه.",
    summaryEn: "Heavy turned vessel holding warm luminous wax with a solid machined brass resting lid.",
    emissiveStrength: 1.45,
    primitives: [
      { type: "LATHE", part: 0, pos: [-0.22, 0, 0], rot: [0, 0, 0], segs: 48, profile: [[0.40, 0], [0.44, 0.08], [0.46, 0.62], [0.45, 0.72], [0.39, 0.72], [0.39, 0.60]] },
      { type: "TORUS", part: 1, pos: [-0.22, 0.72, 0], rot: [0, 0, 0], majorR: 0.425, minorR: 0.028, arcDeg: 360, majorSegs: 44, minorSegs: 14 },
      { type: "CYL", part: 2, pos: [-0.22, 0.56, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.07, 0], r0: 0.39, r1: 0.39, segs: 36 },
      { type: "CYL", part: 0, pos: [-0.22, 0.63, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.08, 0], r0: 0.015, r1: 0.012, segs: 12 },
      { type: "SPHERE", part: 3, pos: [-0.22, 0.78, 0], rot: [0, 0, 0], radii: [0.052, 0.11, 0.052], stacks: 14, slices: 22 },
      { type: "CYL", part: 1, pos: [0.46, 0.24, -0.06], rot: [0, 0, 62], p0: [0, -0.04, 0], p1: [0, 0.04, 0], r0: 0.42, r1: 0.42, segs: 44 },
    ],
    finishes: [
      { id: "amber_noir", nameAr: "عنبر داكن", nameEn: "Amber Noir", bodyColor: [0.08, 0.09, 0.11], accentColor: [0.88, 0.68, 0.30], detailColor: [0.98, 0.74, 0.32], metalness: 0.38, roughness: 0.22, bgTop: [0.14, 0.11, 0.08], bgBottom: [0.025, 0.02, 0.015], swatchHex: "#14171C" },
      { id: "alabaster_gold", nameAr: "ألاباستر وذهب", nameEn: "Alabaster Gold", bodyColor: [0.88, 0.84, 0.78], accentColor: [0.86, 0.68, 0.34], detailColor: [0.98, 0.80, 0.42], metalness: 0.10, roughness: 0.34, bgTop: [0.16, 0.14, 0.11], bgBottom: [0.035, 0.028, 0.022], swatchHex: "#E0D6C7" },
      { id: "cedar_emerald", nameAr: "أرز وزمرّد", nameEn: "Cedar Emerald", bodyColor: [0.06, 0.26, 0.20], accentColor: [0.85, 0.65, 0.30], detailColor: [0.96, 0.72, 0.34], metalness: 0.32, roughness: 0.20, bgTop: [0.06, 0.14, 0.11], bgBottom: [0.015, 0.028, 0.022], swatchHex: "#0F4233" },
    ],
  },
  {
    id: "slate_phone",
    matType: 0,
    nameAr: "هاتف تيتانيوم برو",
    nameEn: "Titanium Monolith Phone",
    categoryAr: "إلكترونيات ذكية",
    categoryEn: "Smart Hardware",
    priceUsd: 1190,
    summaryAr: "هيكل تيتانيوم فائق النحافة مع جزيرة كاميرا ثلاثية العدسات بزجاج سافير وحواف مشطوفة.",
    summaryEn: "Ultra-thin beveled titanium slab featuring a triple sapphire camera array and flush display.",
    emissiveStrength: 0.35,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.755, 0], rot: [0, 0, 0], half: [0.36, 0.755, 0.041], bevel: 0.032 },
      { type: "BBOX", part: 1, pos: [0, 0.755, -0.043], rot: [0, 0, 0], half: [0.342, 0.735, 0.010], bevel: 0.025 },
      { type: "BBOX", part: 1, pos: [-0.14, 1.24, 0.048], rot: [0, 0, 0], half: [0.155, 0.165, 0.020], bevel: 0.032 },
      { type: "CYL", part: 2, pos: [-0.21, 1.32, 0.062], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.026], r0: 0.062, r1: 0.060, segs: 28 },
      { type: "CYL", part: 2, pos: [-0.21, 1.16, 0.062], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.026], r0: 0.062, r1: 0.060, segs: 28 },
      { type: "CYL", part: 2, pos: [-0.07, 1.24, 0.062], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0, 0.026], r0: 0.062, r1: 0.060, segs: 28 },
      { type: "SPHERE", part: 3, pos: [-0.07, 1.35, 0.072], rot: [0, 0, 0], radii: [0.024, 0.024, 0.010], stacks: 12, slices: 20 },
      { type: "CYL", part: 1, pos: [0.365, 0.98, 0], rot: [0, 0, 0], p0: [0, -0.09, 0], p1: [0, 0.09, 0], r0: 0.013, r1: 0.013, segs: 12 },
    ],
    finishes: [
      { id: "desert_titanium", nameAr: "تيتانيوم صحراوي", nameEn: "Desert Titanium", bodyColor: [0.72, 0.62, 0.50], accentColor: [0.88, 0.72, 0.44], detailColor: [0.14, 0.22, 0.36], metalness: 0.85, roughness: 0.20, bgTop: [0.15, 0.13, 0.12], bgBottom: [0.03, 0.025, 0.022], swatchHex: "#B89E80" },
      { id: "black_titanium", nameAr: "تيتانيوم أسود", nameEn: "Black Titanium", bodyColor: [0.09, 0.095, 0.11], accentColor: [0.32, 0.34, 0.38], detailColor: [0.12, 0.20, 0.36], metalness: 0.88, roughness: 0.22, bgTop: [0.11, 0.12, 0.16], bgBottom: [0.02, 0.022, 0.03], swatchHex: "#17181C" },
      { id: "arctic_silver", nameAr: "فضي جليدي", nameEn: "Arctic Silver", bodyColor: [0.82, 0.85, 0.89], accentColor: [0.64, 0.70, 0.78], detailColor: [0.16, 0.26, 0.44], metalness: 0.90, roughness: 0.18, bgTop: [0.10, 0.14, 0.20], bgBottom: [0.02, 0.03, 0.045], swatchHex: "#D1D9E3" },
    ],
  },
  {
    id: "runner_shoe",
    matType: 2,
    nameAr: "حذاء وَثْب الكربوني",
    nameEn: "Wathb Carbon Runner",
    categoryAr: "أحذية رياضية",
    categoryEn: "Athletic Footwear",
    priceUsd: 210,
    summaryAr: "نعل كربوني متعدد الطبقات مع وسادة إسفنجية ثنائية الكثافة وجزء علوي مسامي قابل للتفكيك.",
    summaryEn: "Layered carbon-plate runner featuring dual-density cushion midsole and breathable contoured upper.",
    emissiveStrength: 0.28,
    primitives: [
      { type: "SHOE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0] },
    ],
    finishes: [
      { id: "ember_crimson", nameAr: "لهب جريء", nameEn: "Ember Crimson", bodyColor: [0.92, 0.30, 0.12], accentColor: [0.10, 0.10, 0.12], detailColor: [0.94, 0.90, 0.84], metalness: 0.22, roughness: 0.32, bgTop: [0.28, 0.09, 0.05], bgBottom: [0.08, 0.02, 0.01], swatchHex: "#EB4D1F" },
      { id: "carbon_cobalt", nameAr: "كربون وكوبالت", nameEn: "Carbon Cobalt", bodyColor: [0.12, 0.13, 0.16], accentColor: [0.18, 0.44, 0.88], detailColor: [0.92, 0.93, 0.96], metalness: 0.42, roughness: 0.28, bgTop: [0.10, 0.12, 0.18], bgBottom: [0.02, 0.025, 0.05], swatchHex: "#1F2129" },
      { id: "chalk_obsidian", nameAr: "طباشيري وأسود", nameEn: "Chalk Obsidian", bodyColor: [0.89, 0.87, 0.83], accentColor: [0.92, 0.32, 0.14], detailColor: [0.12, 0.12, 0.14], metalness: 0.16, roughness: 0.36, bgTop: [0.18, 0.15, 0.13], bgBottom: [0.04, 0.03, 0.025], swatchHex: "#E3DED4" },
    ],
  },
  {
    id: "earbuds_case",
    matType: 3,
    nameAr: "سماعات موج ون اللاسلكية",
    nameEn: "Mawj One Wireless Earbuds",
    categoryAr: "صوتيات لاسلكية",
    categoryEn: "Wireless Audio",
    priceUsd: 165,
    summaryAr: "علبة شحن مصقولة بغطاء مفصلي وسماعتين بتصميم أرغونومي مع تحكم صوتي دقيق.",
    summaryEn: "Sculpted pebble charging dock with twin ergonomic wireless stems and acoustic ear tips.",
    emissiveStrength: 0.35,
    primitives: [
      { type: "BBOX", part: 0, pos: [0, 0.24, 0], rot: [0, 0, 0], half: [0.48, 0.23, 0.28], bevel: 0.15 },
      { type: "BBOX", part: 1, pos: [0, 0.45, 0], rot: [0, 0, 0], half: [0.39, 0.035, 0.19], bevel: 0.035 },
      { type: "BBOX", part: 0, pos: [0, 0.67, -0.25], rot: [-64, 0, 0], half: [0.46, 0.20, 0.11], bevel: 0.11 },
      { type: "BOX", part: 3, pos: [0, 0.25, 0.275], rot: [0, 0, 0], half: [0.055, 0.012, 0.012] },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.028, r1: 0.042, segs: 24, rings: 12, points: [[-0.20, 0.42, 0.06], [-0.25, 0.56, 0.10], [-0.29, 0.72, 0.14]] },
      { type: "SPHERE", part: 0, pos: [-0.26, 0.76, 0.14], rot: [16, 18, 28], radii: [0.115, 0.125, 0.105], stacks: 18, slices: 28 },
      { type: "SPHERE", part: 2, pos: [-0.15, 0.75, 0.18], rot: [0, -25, 18], radii: [0.068, 0.056, 0.062], stacks: 14, slices: 22 },
      { type: "TORUS", part: 1, pos: [-0.33, 0.77, 0.13], rot: [12, 72, 0], majorR: 0.052, minorR: 0.014, arcDeg: 360, majorSegs: 24, minorSegs: 10 },
      { type: "TUBE", part: 0, pos: [0, 0, 0], rot: [0, 0, 0], r0: 0.028, r1: 0.042, segs: 24, rings: 12, points: [[0.20, 0.42, 0.06], [0.25, 0.56, 0.10], [0.29, 0.72, 0.14]] },
      { type: "SPHERE", part: 0, pos: [0.26, 0.76, 0.14], rot: [16, -18, -28], radii: [0.115, 0.125, 0.105], stacks: 18, slices: 28 },
      { type: "SPHERE", part: 2, pos: [0.15, 0.75, 0.18], rot: [0, 25, -18], radii: [0.068, 0.056, 0.062], stacks: 14, slices: 22 },
      { type: "TORUS", part: 1, pos: [0.33, 0.77, 0.13], rot: [12, -72, 0], majorR: 0.052, minorR: 0.014, arcDeg: 360, majorSegs: 24, minorSegs: 10 },
    ],
    finishes: [
      { id: "lavender_lilac", nameAr: "لافندر ناعم", nameEn: "Studio Lavender", bodyColor: [0.64, 0.56, 0.88], accentColor: [0.22, 0.17, 0.40], detailColor: [0.86, 0.83, 0.96], metalness: 0.62, roughness: 0.24, bgTop: [0.18, 0.15, 0.28], bgBottom: [0.05, 0.04, 0.10], swatchHex: "#A38FE0" },
      { id: "pearl_ivory", nameAr: "لؤلؤي أبيض", nameEn: "Pearl Chalk", bodyColor: [0.88, 0.87, 0.91], accentColor: [0.34, 0.28, 0.56], detailColor: [0.18, 0.16, 0.24], metalness: 0.48, roughness: 0.26, bgTop: [0.18, 0.17, 0.22], bgBottom: [0.05, 0.045, 0.08], swatchHex: "#E0DEE8" },
      { id: "midnight_plum", nameAr: "ليلكي داكن", nameEn: "Midnight Plum", bodyColor: [0.14, 0.11, 0.24], accentColor: [0.76, 0.68, 0.95], detailColor: [0.38, 0.32, 0.62], metalness: 0.72, roughness: 0.22, bgTop: [0.11, 0.09, 0.19], bgBottom: [0.02, 0.015, 0.05], swatchHex: "#241C3D" },
    ],
  },
  {
    id: "artisan_truffle",
    matType: 1,
    nameAr: "لُقيمة محشوة فاخرة",
    nameEn: "Artisan Filled Luqayma",
    categoryAr: "حلويات مختصة",
    categoryEn: "Artisanal Pastry",
    priceUsd: 16,
    summaryAr: "لقيمة ذهبية مقرمشة بقلب كريمة غنية وخطوط صوص لامعة تنكشف عند النقر للتفكيك.",
    summaryEn: "Crisp golden pastry shell filled with velvety cream core and ribbons of berry or pistachio glaze.",
    emissiveStrength: 0.25,
    primitives: [
      { type: "SPHERE", part: 0, pos: [0, 0.50, 0], rot: [0, 0, 0], radii: [0.56, 0.50, 0.56], stacks: 24, slices: 40 },
      { type: "SPHERE", part: 2, pos: [0, 0.50, 0], rot: [0, 0, 0], radii: [0.38, 0.34, 0.38], stacks: 18, slices: 28 },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 12, 0], r0: 0.020, r1: 0.016, segs: 32, rings: 12, points: [[-0.43, 0.755, 0.14], [-0.36, 0.845, 0.12], [-0.20, 0.960, 0.07], [0.0, 1.005, 0.0], [0.20, 0.960, -0.07], [0.36, 0.845, -0.12], [0.43, 0.755, -0.14]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 12, 0], r0: 0.019, r1: 0.015, segs: 32, rings: 12, points: [[-0.31, 0.755, -0.32], [-0.25, 0.852, -0.26], [-0.12, 0.960, -0.13], [0.08, 0.986, 0.06], [0.25, 0.922, 0.18], [0.38, 0.755, 0.30]] },
      { type: "TUBE", part: 1, pos: [0, 0, 0], rot: [0, 12, 0], r0: 0.019, r1: 0.015, segs: 30, rings: 12, points: [[-0.26, 0.750, 0.35], [-0.18, 0.865, 0.28], [-0.06, 0.955, 0.18], [0.10, 0.978, 0.04], [0.23, 0.920, -0.16], [0.33, 0.750, -0.34]] },
      { type: "SPHERE", part: 3, pos: [-0.26, 0.86, 0.28], rot: [20, 15, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [0.24, 0.88, 0.24], rot: [-15, 25, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [0.02, 0.76, 0.49], rot: [30, 0, 10], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [-0.36, 0.74, -0.26], rot: [12, 40, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [0.38, 0.76, 0.14], rot: [-20, 10, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
      { type: "SPHERE", part: 3, pos: [-0.14, 0.88, -0.32], rot: [15, -30, 0], radii: [0.032, 0.018, 0.020], stacks: 10, slices: 14 },
    ],
    finishes: [
      { id: "strawberry_rose", nameAr: "فراولة وردية", nameEn: "Strawberry Rose", bodyColor: [0.84, 0.46, 0.22], accentColor: [0.92, 0.24, 0.48], detailColor: [0.96, 0.88, 0.78], metalness: 0.08, roughness: 0.36, bgTop: [0.28, 0.14, 0.20], bgBottom: [0.10, 0.04, 0.07], swatchHex: "#F46A92" },
      { id: "pistachio_lime", nameAr: "فستق أخضر", nameEn: "Pistachio Lime", bodyColor: [0.82, 0.48, 0.22], accentColor: [0.52, 0.76, 0.22], detailColor: [0.94, 0.92, 0.82], metalness: 0.08, roughness: 0.34, bgTop: [0.18, 0.25, 0.10], bgBottom: [0.06, 0.10, 0.03], swatchHex: "#95C93D" },
      { id: "lavender_berry", nameAr: "توت لافندر", nameEn: "Lavender Berry", bodyColor: [0.76, 0.44, 0.26], accentColor: [0.48, 0.38, 0.78], detailColor: [0.92, 0.88, 0.96], metalness: 0.10, roughness: 0.34, bgTop: [0.18, 0.15, 0.28], bgBottom: [0.06, 0.04, 0.12], swatchHex: "#7E6BC4" },
    ],
  },
  {
    id: "glass_bottle",
    matType: 4,
    nameAr: "عبوة رَجَّة المثلجة",
    nameEn: "Rajja Two-Tone Bottle",
    categoryAr: "مشروبات طبيعية",
    categoryEn: "Craft Beverages",
    priceUsd: 22,
    summaryAr: "قارورة زجاجية منحوتة بطبقتي عصير طبيعي وغطاء معدني مصقول.",
    summaryEn: "Sculpted two-tone craft juice carafe with anodized screw collar and embossed seal.",
    emissiveStrength: 0.28,
    primitives: [
      { type: "LATHE", part: 1, pos: [0, 0, 0], rot: [0, 0, 0], segs: 56, profile: [[0.29, 0], [0.34, 0.025], [0.362, 0.07], [0.365, 0.54], [0.352, 0.545]] },
      { type: "LATHE", part: 0, pos: [0, 0.54, 0], rot: [0, 0, 0], segs: 56, profile: [[0.355, 0], [0.365, 0.02], [0.364, 0.40], [0.348, 0.52], [0.305, 0.62], [0.235, 0.71], [0.172, 0.79], [0.154, 0.87], [0.154, 0.94], [0.168, 0.96]] },
      { type: "CYL", part: 1, pos: [0, 1.46, 0], rot: [0, 0, 0], p0: [0, 0, 0], p1: [0, 0.17, 0], r0: 0.184, r1: 0.178, segs: 40 },
      { type: "TORUS", part: 2, pos: [0, 1.44, 0], rot: [0, 0, 0], majorR: 0.175, minorR: 0.019, arcDeg: 360, majorSegs: 36, minorSegs: 12 },
      { type: "BBOX", part: 3, pos: [0, 0.63, 0.358], rot: [0, 0, 0], half: [0.140, 0.210, 0.009], bevel: 0.008 },
    ],
    finishes: [
      { id: "peach_berry", nameAr: "خوخ وتوت", nameEn: "Peach & Berry", bodyColor: [0.94, 0.62, 0.50], accentColor: [0.46, 0.08, 0.22], detailColor: [0.95, 0.84, 0.72], metalness: 0.18, roughness: 0.20, bgTop: [0.28, 0.14, 0.12], bgBottom: [0.10, 0.03, 0.04], swatchHex: "#F07B67" },
      { id: "mango_mint", nameAr: "مانجو ونعناع", nameEn: "Mango Mint", bodyColor: [0.96, 0.74, 0.26], accentColor: [0.12, 0.44, 0.28], detailColor: [0.98, 0.90, 0.70], metalness: 0.15, roughness: 0.22, bgTop: [0.26, 0.19, 0.06], bgBottom: [0.08, 0.05, 0.02], swatchHex: "#F5BD42" },
      { id: "hibiscus_noir", nameAr: "كركديه وليمون", nameEn: "Hibiscus Noir", bodyColor: [0.68, 0.10, 0.24], accentColor: [0.16, 0.08, 0.12], detailColor: [0.94, 0.82, 0.84], metalness: 0.22, roughness: 0.20, bgTop: [0.22, 0.06, 0.10], bgBottom: [0.07, 0.015, 0.03], swatchHex: "#AD1A3D" },
    ],
  },
];
