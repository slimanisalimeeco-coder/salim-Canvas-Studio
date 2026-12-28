// Accurate Geographic Geometry, Telemetry Data & 9-Scene Film Script
// for "GIS MAP – GEO-INTELLIGENCE FOR ALGERIA (AI + GIS + QUANTITATIVE FORECASTING)"

export interface GeoPoint {
  lon: number;
  lat: number;
}

export interface AlgeriaNodeCity {
  id: string;
  nameEn: string;
  nameAr: string;
  lon: number;
  lat: number;
  elev: number;
  role: string;
  cluster: "north" | "plateau" | "sahara" | "energy";
  gdpGrowth2030: number;
  riskScore: number; // 0..1
  populationM: number;
}

export interface AiAgentSpec {
  id: string;
  index: number;
  code: string;
  nameEn: string;
  nameAr: string;
  domainEn: string;
  domainAr: string;
  color: string;
  confidence: number;
  equation: string;
  findingEn: string;
}

export interface SectorSpec {
  id: "real_estate" | "agriculture" | "water" | "retail" | "industry";
  nameEn: string;
  nameAr: string;
  kpiLabelEn: string;
  kpiValue2030: string;
  growthDelta: string;
  color: string;
  focusNodes: string[];
  summaryEn: string;
}

export interface FilmSceneDef {
  index: number;
  id: string;
  startSec: number;
  endSec: number;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  narrationEn: string;
  narrationAr: string;
  narrationFr: string;
  camPitch: number; // radians tilt
  camYaw: number;   // radians rotation
  camZoom: number;
  camPanX: number;
  camPanY: number;
  extrusion: number;
}

// Accurate outline of Algeria [lon, lat] ordered clockwise starting at NW coast (Marsa Ben M'Hidi)
export const ALGERIA_BORDER_POLY: GeoPoint[] = [
  { lon: -2.21, lat: 35.09 }, // NW Coast border (Marsa Ben M'Hidi)
  { lon: -1.45, lat: 35.29 }, // Beni Saf
  { lon: -0.63, lat: 35.71 }, // Oran
  { lon: 0.08, lat: 35.93 },  // Mostaganem
  { lon: 1.32, lat: 36.51 },  // Tenes
  { lon: 2.19, lat: 36.61 },  // Tipaza
  { lon: 3.06, lat: 36.77 },  // Algiers
  { lon: 4.12, lat: 36.91 },  // Dellys
  { lon: 5.06, lat: 36.75 },  // Bejaia
  { lon: 5.76, lat: 36.82 },  // Jijel
  { lon: 6.90, lat: 36.88 },  // Skikda
  { lon: 7.76, lat: 36.92 },  // Annaba
  { lon: 8.64, lat: 36.94 },  // El Kala / Tunisia NW border
  { lon: 8.38, lat: 36.42 },  // Souk Ahras east
  { lon: 8.43, lat: 35.42 },  // Tebessa east
  { lon: 8.15, lat: 34.48 },  // Nefta / Chott Melrhir east
  { lon: 8.68, lat: 33.42 },  // El Oued east
  { lon: 9.05, lat: 32.10 },  // Bordj El Khadra approach
  { lon: 9.52, lat: 30.25 },  // Ghadames triple point
  { lon: 9.95, lat: 28.45 },  // Libya west border
  { lon: 10.38, lat: 26.75 }, // Illizi / Tarat
  { lon: 11.45, lat: 25.05 }, // Djanet east
  { lon: 11.98, lat: 23.52 }, // Salvador Pass triple point (Algeria-Libya-Niger)
  { lon: 10.42, lat: 22.85 },
  { lon: 8.65, lat: 21.82 },
  { lon: 6.92, lat: 20.65 },
  { lon: 5.82, lat: 19.45 },  // In Guezzam east
  { lon: 4.24, lat: 19.14 },  // In Guezzam / Algeria-Niger-Mali border
  { lon: 3.12, lat: 19.48 },  // Tin Zaouaten
  { lon: 1.92, lat: 20.08 },  // Bordj Badji Mokhtar south
  { lon: 0.45, lat: 21.22 },
  { lon: -1.65, lat: 22.78 },
  { lon: -3.95, lat: 24.48 },
  { lon: -4.83, lat: 25.00 }, // Mauritania triple point
  { lon: -6.72, lat: 26.15 },
  { lon: -8.67, lat: 27.28 }, // Tindouf SW corner
  { lon: -8.67, lat: 27.67 },
  { lon: -8.12, lat: 28.65 },
  { lon: -6.45, lat: 29.55 },
  { lon: -4.55, lat: 29.95 },
  { lon: -3.68, lat: 30.85 },
  { lon: -2.85, lat: 31.65 }, // Bechar west
  { lon: -1.92, lat: 32.15 }, // Figuig / Beni Ounif
  { lon: -1.65, lat: 33.42 }, // Mecheria / Ain Sefra west
  { lon: -1.78, lat: 34.35 },
  { lon: -2.21, lat: 35.09 }, // Close NW corner
];

// Topographic ridge / structural contours for 3D terrain elevation
export const ALGERIA_TERRAIN_RINGS: Array<{
  name: string;
  elev: number;
  points: GeoPoint[];
}> = [
  {
    name: "Tell Atlas Belt",
    elev: 0.42,
    points: [
      { lon: -1.3, lat: 35.0 },
      { lon: 0.5, lat: 35.6 },
      { lon: 2.8, lat: 36.4 },
      { lon: 5.2, lat: 36.3 },
      { lon: 7.4, lat: 36.5 },
      { lon: 7.6, lat: 35.9 },
      { lon: 4.9, lat: 35.7 },
      { lon: 1.8, lat: 35.4 },
      { lon: -0.9, lat: 34.8 },
    ],
  },
  {
    name: "High Plateaus & Saharan Atlas",
    elev: 0.28,
    points: [
      { lon: -1.2, lat: 34.1 },
      { lon: 2.1, lat: 34.9 },
      { lon: 6.2, lat: 35.2 },
      { lon: 6.5, lat: 34.4 },
      { lon: 2.6, lat: 33.9 },
      { lon: -0.5, lat: 32.8 },
    ],
  },
  {
    name: "Hoggar & Tassili Massif",
    elev: 0.55,
    points: [
      { lon: 4.2, lat: 24.4 },
      { lon: 6.6, lat: 25.1 },
      { lon: 9.4, lat: 25.8 },
      { lon: 10.2, lat: 24.3 },
      { lon: 7.8, lat: 22.7 },
      { lon: 4.8, lat: 22.3 },
    ],
  },
];

export const ALGERIA_CITIES: AlgeriaNodeCity[] = [
  { id: "algiers", nameEn: "Algiers", nameAr: "الجزائر العاصمة", lon: 3.05, lat: 36.75, elev: 0.24, role: "National Command · Services · Finance", cluster: "north", gdpGrowth2030: 5.8, riskScore: 0.28, populationM: 4.4 },
  { id: "oran", nameEn: "Oran", nameAr: "وهران", lon: -0.63, lat: 35.70, elev: 0.22, role: "Maritime Hub · Petrochemicals · Auto", cluster: "north", gdpGrowth2030: 6.2, riskScore: 0.24, populationM: 2.1 },
  { id: "constantine", nameEn: "Constantine", nameAr: "قسنطينة", lon: 6.61, lat: 36.36, elev: 0.34, role: "Eastern Industrial & Pharma Corridor", cluster: "north", gdpGrowth2030: 5.3, riskScore: 0.31, populationM: 1.4 },
  { id: "annaba", nameEn: "Annaba", nameAr: "عنابة", lon: 7.76, lat: 36.90, elev: 0.20, role: "Steel Metallurgy · Port Logistics", cluster: "north", gdpGrowth2030: 4.9, riskScore: 0.34, populationM: 0.9 },
  { id: "setif", nameEn: "Sétif", nameAr: "سطيف", lon: 5.41, lat: 36.19, elev: 0.38, role: "High Plateaus Agro-Industrial Axis", cluster: "plateau", gdpGrowth2030: 5.6, riskScore: 0.29, populationM: 1.8 },
  { id: "djelfa", nameEn: "Djelfa", nameAr: "الجلفة", lon: 3.25, lat: 34.67, elev: 0.35, role: "Steppe Grazing · Green Dam Corridor", cluster: "plateau", gdpGrowth2030: 4.4, riskScore: 0.56, populationM: 1.6 },
  { id: "biskra", nameEn: "Biskra", nameAr: "بسكرة", lon: 5.73, lat: 34.85, elev: 0.16, role: "Oasis Intensive Horticulture Gateway", cluster: "sahara", gdpGrowth2030: 6.7, riskScore: 0.44, populationM: 1.0 },
  { id: "ouargla", nameEn: "Ouargla / Hassi Messaoud", nameAr: "ورقلة · حاسي مسعود", lon: 5.33, lat: 31.95, elev: 0.14, role: "Energy Complex · Solar-Hydrogen Grid", cluster: "energy", gdpGrowth2030: 6.4, riskScore: 0.35, populationM: 0.9 },
  { id: "ghardaia", nameEn: "Ghardaïa", nameAr: "غرداية", lon: 3.67, lat: 32.49, elev: 0.20, role: "Water Retention · Solar Innovation", cluster: "sahara", gdpGrowth2030: 5.1, riskScore: 0.42, populationM: 0.5 },
  { id: "bechar", nameEn: "Béchar", nameAr: "بشار", lon: -2.21, lat: 31.61, elev: 0.28, role: "Western Mining Rail Terminus", cluster: "plateau", gdpGrowth2030: 6.9, riskScore: 0.41, populationM: 0.4 },
  { id: "adrar", nameEn: "Adrar", nameAr: "أدرار", lon: -0.29, lat: 27.87, elev: 0.18, role: "Albian Aquifer Agri · Desert Solar", cluster: "sahara", gdpGrowth2030: 7.4, riskScore: 0.49, populationM: 0.5 },
  { id: "tindouf", nameEn: "Tindouf", nameAr: "تندوف", lon: -8.14, lat: 27.67, elev: 0.24, role: "Gara Djebilet Strategic Iron Reserve", cluster: "energy", gdpGrowth2030: 8.1, riskScore: 0.39, populationM: 0.2 },
  { id: "tamanrasset", nameEn: "Tamanrasset", nameAr: "تمنراست", lon: 5.52, lat: 22.78, elev: 0.52, role: "Trans-Saharan Trade & Hoggar Node", cluster: "sahara", gdpGrowth2030: 6.1, riskScore: 0.47, populationM: 0.3 },
  { id: "djanet", nameEn: "Djanet · Illizi", nameAr: "جانت · إليزي", lon: 9.48, lat: 24.55, elev: 0.46, role: "Tassili Biosphere · Frontier Telemetry", cluster: "sahara", gdpGrowth2030: 4.8, riskScore: 0.38, populationM: 0.15 },
];

export const SEVEN_AI_AGENTS: AiAgentSpec[] = [
  {
    id: "macro",
    index: 1,
    code: "AG-01",
    nameEn: "Macro-Economic Agent",
    nameAr: "وكيل الاقتصاد الكلي",
    domainEn: "GDP · Non-Hydrocarbon Export · Inflation",
    domainAr: "الناتج المحلي والصادرات",
    color: "#00E5FF",
    confidence: 0.94,
    equation: "ΔGDP_t = 0.62·Inv_t + 0.38·NonOil_t",
    findingEn: "+5.9% Projected Non-Oil Expansion",
  },
  {
    id: "hydro",
    index: 2,
    code: "AG-02",
    nameEn: "Hydro-Climate Agent",
    nameAr: "وكيل المياه والمناخ",
    domainEn: "Dam Reserves · Desalination · Aquifers",
    domainAr: "السدود وتحلية المياه",
    color: "#38BDF8",
    confidence: 0.91,
    equation: "W_res = S_dam + D_desal - ET_loss",
    findingEn: "1.4B m³/yr Desalination Buffer",
  },
  {
    id: "agro",
    index: 3,
    code: "AG-03",
    nameEn: "Agro-Satellite Agent",
    nameAr: "وكيل الزراعة والأقمار",
    domainEn: "Sentinel-2 NDVI · Cereal Yield · Pivot",
    domainAr: "الغلال والمحاصيل الصحراوية",
    color: "#34D399",
    confidence: 0.89,
    equation: "Yield = f(NDVI_peak, Rain_mm, Soil_pH)",
    findingEn: "+41% Saharan Wheat Potential",
  },
  {
    id: "urban",
    index: 4,
    code: "AG-04",
    nameEn: "Urban & Housing Agent",
    nameAr: "وكيل العمران والسكن",
    domainEn: "Urban Sprawl · AADL Demand · Transit",
    domainAr: "التوسع العمراني والطلب السكني",
    color: "#F5C451",
    confidence: 0.93,
    equation: "H_dem(w) = ρ_pop · ΔMob + Land_idx",
    findingEn: "1.2M Smart Units Demand Mapped",
  },
  {
    id: "spatial",
    index: 5,
    code: "AG-05",
    nameEn: "Spatial Equity Agent",
    nameAr: "وكيل التوازن الإقليمي",
    domainEn: "Moran's I · Gini Spatial Gap · Wilayas",
    domainAr: "الفوارق الجهوية والمؤشرات",
    color: "#60A5FA",
    confidence: 0.90,
    equation: "I = (N/W) · Σ w_ij(x_i-x̄)(x_j-x̄)/Σ(x_i-x̄)²",
    findingEn: "High Plateaus Convergence Zone",
  },
  {
    id: "logistics",
    index: 6,
    code: "AG-06",
    nameEn: "Logistics & Trade Agent",
    nameAr: "وكيل اللوجستيك والتجارة",
    domainEn: "Rail Corridors · Ports · Trans-Sahara",
    domainAr: "الموانئ والسكك الحديدية",
    color: "#A78BFA",
    confidence: 0.88,
    equation: "Flow_ij = (M_i · M_j) / d_ij^1.45",
    findingEn: "950km Tindouf-Béchar Rail Impact",
  },
  {
    id: "risk",
    index: 7,
    code: "AG-07",
    nameEn: "Strategic Risk Agent",
    nameAr: "وكيل المخاطر الاستراتيجية",
    domainEn: "Monte Carlo Drought · Price Shock",
    domainAr: "محاكاة المخاطر والصدمات",
    color: "#FB7185",
    confidence: 0.92,
    equation: "VaR_95 = inf { l ∈ ℝ : P(L > l) ≤ 0.05 }",
    findingEn: "Stress Resilience Verified to 2030",
  },
];

export const STRATEGIC_SECTORS: SectorSpec[] = [
  {
    id: "real_estate",
    nameEn: "Real Estate & Housing",
    nameAr: "العقار والسكن",
    kpiLabelEn: "Smart Housing Demand Index",
    kpiValue2030: "1.35M Units",
    growthDelta: "+28.4%",
    color: "#F5C451",
    focusNodes: ["algiers", "oran", "constantine", "setif"],
    summaryEn: "Urban parcel suitability & predictive AADL corridor mapping across 58 wilayas.",
  },
  {
    id: "agriculture",
    nameEn: "Agriculture & Food Security",
    nameAr: "الزراعة والأمن الغذائي",
    kpiLabelEn: "Arable & Pivot Output",
    kpiValue2030: "8.4M Tons",
    growthDelta: "+41.2%",
    color: "#34D399",
    focusNodes: ["setif", "biskra", "adrar", "djelfa"],
    summaryEn: "Sentinel-2 NDVI crop health telemetry guiding High Plateaus & Saharan pivots.",
  },
  {
    id: "water",
    nameEn: "Water Resources & Hydro",
    nameAr: "الموارد المائية",
    kpiLabelEn: "Desalination + Aquifer Balance",
    kpiValue2030: "3.7B m³/yr",
    growthDelta: "+34.0%",
    color: "#00E5FF",
    focusNodes: ["algiers", "oran", "annaba", "ghardaia", "adrar"],
    summaryEn: "Integrated coastal desalination capacity fused with Albian groundwater stress models.",
  },
  {
    id: "retail",
    nameEn: "Retail & Commercial Trade",
    nameAr: "التجارة والتوزيع",
    kpiLabelEn: "Logistics Market Velocity",
    kpiValue2030: "$84B Volume",
    growthDelta: "+31.8%",
    color: "#60A5FA",
    focusNodes: ["algiers", "oran", "biskra", "tamanrasset"],
    summaryEn: "Site-selection gravity modeling & Trans-Saharan cross-border distribution hubs.",
  },
  {
    id: "industry",
    nameEn: "Strategic Industry & Mining",
    nameAr: "الصناعة والتعدين",
    kpiLabelEn: "Industrial Corridor Output",
    kpiValue2030: "+19.6% GDP",
    growthDelta: "+52.0%",
    color: "#FB923C",
    focusNodes: ["annaba", "oran", "bechar", "tindouf", "ouargla"],
    summaryEn: "Gara Djebilet iron ore rail integration, green hydrogen, & coastal metallurgy clusters.",
  },
];

// 98-second coherent 9-Act Motion Graphics Film Timeline
export const FILM_TOTAL_DURATION_SEC = 98;

export const FILM_SCENES: FilmSceneDef[] = [
  {
    index: 0,
    id: "s1_transformation",
    startSec: 0,
    endSec: 11,
    titleEn: "Scene 01 · The Digital Transformation of Algeria",
    titleAr: "المشهد 01 · التحول الرقمي للجزائر",
    subtitleEn: "GIS MAP – GEO-INTELLIGENCE FOR ALGERIA",
    subtitleAr: "خريطة الذكاء الجغرافي الاستراتيجي للجزائر",
    narrationEn:
      "Across two point three eight million square kilometers, a new layer of digital intelligence awakens. Introducing GIS Map: Algeria's national AI and geospatial forecasting architecture.",
    narrationAr:
      "على امتداد مليونين وثلاثمائة وثمانين ألف كيلومتر مربع، تنبض طبقة جديدة من الذكاء الرقمي. منصة جي آي إس ماب للذكاء الجغرافي والتنبؤ الكمي في الجزائر.",
    narrationFr:
      "Sur deux millions trois cent quatre-vingts mille kilomètres carrés, une nouvelle intelligence territoriale s'éveille en Algérie.",
    camPitch: 0.72,
    camYaw: -0.22,
    camZoom: 1.0,
    camPanX: 0,
    camPanY: 0.04,
    extrusion: 1.0,
  },
  {
    index: 1,
    id: "s2_data_network",
    startSec: 11,
    endSec: 21,
    titleEn: "Scene 02 · The National Data Network",
    titleAr: "المشهد 02 · شبكة البيانات الوطنية الموحدة",
    subtitleEn: "Multi-Source Fusion · Satellite · Economic · Statistical · Environmental",
    subtitleAr: "دمج صور الأقمار الصناعية والبيانات الاقتصادية والإحصائية والبيئية",
    narrationEn:
      "Orbital multispectral satellites, macroeconomic ledgers, hydrological sensors, and census boundaries converge in real time into one sovereign spatial engine.",
    narrationAr:
      "تتدفق صور الأقمار الصناعية والمؤشرات الاقتصادية والبيئية والإحصاءات الجغرافية لحظياً نحو منصة وطنية موحدة للتحليل.",
    narrationFr:
      "Les satellites multi-spectraux, les indicateurs macroéconomiques et les capteurs environnementaux convergent en temps réel.",
    camPitch: 0.62,
    camYaw: 0.14,
    camZoom: 0.96,
    camPanX: 0,
    camPanY: 0.02,
    extrusion: 0.85,
  },
  {
    index: 2,
    id: "s3_ai_agents",
    startSec: 21,
    endSec: 32,
    titleEn: "Scene 03 · Seven Specialized AI Agents",
    titleAr: "المشهد 03 · سبعة وكلاء ذكاء اصطناعي متخصصون",
    subtitleEn: "Autonomous Domain Reasoning Across Economy, Climate, Urban & Risk",
    subtitleAr: "شبكة عصبية موزعة تغطي الاقتصاد والمناخ والزراعة والعمران والمخاطر",
    narrationEn:
      "Seven specialized AI agents interrogate the terrain simultaneously—evaluating macroeconomics, climate hydrology, satellite crops, housing demand, regional equity, logistics, and systemic risk.",
    narrationAr:
      "سبعة وكلاء ذكاء اصطناعي يعملون بتناغم عبر واجهات هولوغرافية، يقرؤون نبض الاقتصاد والمياه والزراعة والعمران والمخاطر.",
    narrationFr:
      "Sept agents d'intelligence artificielle spécialisés analysent simultanément l'économie, le climat, l'agriculture et les risques.",
    camPitch: 0.54,
    camYaw: 0.34,
    camZoom: 0.90,
    camPanX: 0,
    camPanY: 0.03,
    extrusion: 0.95,
  },
  {
    index: 3,
    id: "s4_quantitative",
    startSec: 32,
    endSec: 43,
    titleEn: "Scene 04 · Quantitative Forecasting Engine",
    titleAr: "المشهد 04 · محرك التنبؤ الكمي والنمذجة",
    subtitleEn: "OLS Regression · ARIMA(p,d,q) · Gradient ML · 10,000-Run Monte Carlo",
    subtitleAr: "معادلات الانحدار · نماذج ARIMA · التعلم الآلي · محاكاة مونت كارلو",
    narrationEn:
      "Every map signal is anchored in rigorous mathematics: spatial regression, seasonal ARIMA time-series, machine learning ensembles, and ten thousand Monte Carlo futures up to 2030.",
    narrationAr:
      "كل مؤشر يستند إلى الرياضيات الدقيقة: نماذج الانحدار، سلاسل أريما الزمنية، التعلم الآلي، وعشرة آلاف محاكاة مونت كارلو حتى عام 2030.",
    narrationFr:
      "Chaque prévision s'appuie sur la régression spatiale, les séries ARIMA, le machine learning et dix mille simulations Monte Carlo.",
    camPitch: 0.68,
    camYaw: -0.28,
    camZoom: 0.88,
    camPanX: -0.22,
    camPanY: 0.02,
    extrusion: 0.78,
  },
  {
    index: 4,
    id: "s5_gis_spatial",
    startSec: 43,
    endSec: 54,
    titleEn: "Scene 05 · GIS Spatial Intelligence",
    titleAr: "المشهد 05 · الذكاء المكاني والخرائط التفاعلية",
    subtitleEn: "Moran's I Spatial Clusters · Growth Hotspots · Risk & Disparity Zones",
    subtitleAr: "العناقيد المكانية · البؤر الساخنة · الفوارق الجهوية ومناطق المخاطر",
    narrationEn:
      "Spatial clustering illuminates territorial dynamics—pinpointing high-growth corridors along the Mediterranean coast, emerging High Plateaus hubs, and climate-sensitive risk zones in the South.",
    narrationAr:
      "تكشف الخرائط المكانية العناقيد التنموية، والبؤر الحضرية الصاعدة، والفوارق الجهوية، ومناطق المخاطر بدقة جغرافية عالية.",
    narrationFr:
      "L'analyse spatiale révèle les grappes territoriales, les pôles de croissance et les zones de vulnérabilité climatique.",
    camPitch: 0.34,
    camYaw: 0.05,
    camZoom: 1.18,
    camPanX: 0,
    camPanY: -0.04,
    extrusion: 1.15,
  },
  {
    index: 5,
    id: "s6_ai_council",
    startSec: 54,
    endSec: 64,
    titleEn: "Scene 06 · The AI Council Consensus",
    titleAr: "المشهد 06 · مجلس الذكاء الاصطناعي والقرار الموحد",
    subtitleEn: "Multi-Agent Evidence Arbitration · Conflict Resolution · Optimal Policy",
    subtitleAr: "مقارنة الأدلة · حل التعارض التحليلي · صياغة القرار الاستراتيجي الموحد",
    narrationEn:
      "Inside the AI Council, the seven agents cross-examine conflicting hypotheses—balancing agricultural expansion against aquifer sustainability to synthesize a unified national recommendation.",
    narrationAr:
      "داخل مجلس الذكاء الاصطناعي، يتناظر الوكلاء السبعة، يقارنون الأدلة، ويحسمون التعارضات للوصول إلى قرار استراتيجي موحد.",
    narrationFr:
      "Au sein du Conseil d'IA, les sept agents arbitrent les divergences analytiques pour converger vers une décision optimale.",
    camPitch: 0.58,
    camYaw: -0.10,
    camZoom: 0.94,
    camPanX: 0,
    camPanY: 0.04,
    extrusion: 0.92,
  },
  {
    index: 6,
    id: "s7_sectors",
    startSec: 64,
    endSec: 78,
    titleEn: "Scene 07 · Strategic Sector Applications",
    titleAr: "المشهد 07 · التطبيقات القطاعية الاستراتيجية",
    subtitleEn: "Real Estate · Agriculture · Water Resources · Retail Trade · Industry",
    subtitleAr: "العقار والسكن · الزراعة · المياه · التجارة والتوزيع · الصناعة والتعدين",
    narrationEn:
      "From precision housing allocation and Saharan wheat irrigation to coastal desalination, Trans-Saharan retail corridors, and industrial mining hubs—intelligence becomes national execution.",
    narrationAr:
      "في خمسة قطاعات حيوية: السكن والعقار، الزراعة، الموارد المائية، التجارة، والصناعة، تتحول النماذج التنبؤية إلى مشاريع واقعية.",
    narrationFr:
      "Immobilier, agriculture, ressources en eau, commerce et industrie : cinq secteurs stratégiques pilotés par la géo-intelligence.",
    camPitch: 0.48,
    camYaw: 0.18,
    camZoom: 1.05,
    camPanX: 0.10,
    camPanY: 0.0,
    extrusion: 1.0,
  },
  {
    index: 7,
    id: "s8_algeria_2030",
    startSec: 78,
    endSec: 89,
    titleEn: "Scene 08 · Horizon Algeria 2030",
    titleAr: "المشهد 08 · رؤية الجزائر 2030",
    subtitleEn: "Predictive Indicators · Multi-Scenario Pathways · Sovereign Growth Corridors",
    subtitleAr: "مؤشرات استشرافية · محاكاة السيناريوهات · مسارات التنمية الاستراتيجية",
    narrationEn:
      "Projecting forward to 2030: interconnected solar grids, resilient water networks, and balanced territorial corridors transform long-term policy into measurable prosperity.",
    narrationAr:
      "نحو أفق الجزائر 2030: ممرات تنموية مضيئة، محاكاة متعددة السيناريوهات، ومؤشرات مستقبلية ترسم ملامح الازدهار المستدام.",
    narrationFr:
      "À l'horizon Algérie 2030, des corridors stratégiques connectés transforment la prévision quantitative en prospérité durable.",
    camPitch: 0.64,
    camYaw: -0.04,
    camZoom: 1.06,
    camPanX: 0,
    camPanY: 0.02,
    extrusion: 1.25,
  },
  {
    index: 8,
    id: "s9_final_vision",
    startSec: 89,
    endSec: 98,
    titleEn: "Scene 09 · Strategic Vision",
    titleAr: "المشهد 09 · الرؤية النهائية",
    subtitleEn: "GIS MAP – GEO-INTELLIGENCE FOR ALGERIA",
    subtitleAr: "من البيانات الجغرافية إلى الذكاء الاستراتيجي",
    narrationEn:
      "From geographic data to strategic intelligence. From analysis to forecasting. From forecasting to better decisions.",
    narrationAr:
      "من البيانات الجغرافية إلى الذكاء الاستراتيجي. من التحليل إلى التنبؤ. ومن التنبؤ إلى قرارات أفضل.",
    narrationFr:
      "Des données géographiques à l'intelligence stratégique. De l'analyse à la prévision. De la prévision aux meilleures décisions.",
    camPitch: 0.78,
    camYaw: 0.0,
    camZoom: 0.92,
    camPanX: 0,
    camPanY: 0.06,
    extrusion: 0.9,
  },
];
