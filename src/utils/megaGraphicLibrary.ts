export type GraphicCategoryId =
  | "science_tools"
  | "science_concepts"
  | "scientists"
  | "celebrities"
  | "politicians"
  | "athletes"
  | "singers"
  | "artists_painters"
  | "animals"
  | "cars"
  | "vegetables"
  | "fruits"
  | "sports_tools"
  | "art_tools"
  | "electronics";

export interface GraphicCategoryDef {
  id: GraphicCategoryId;
  labelAr: string;
  labelEn: string;
  accent: string;
  emoji: string;
  featured?: boolean;
}

export interface GraphicLibraryItem {
  id: string;
  category: GraphicCategoryId;
  labelAr: string;
  labelEn: string;
  wikiTitle: string;
  wikiLang?: "en" | "ar";
  emoji: string;
  accent: string;
  tagAr?: string;
  tagEn?: string;
}

export interface GraphicResolvedImage {
  title: string;
  description: string;
  imageUrl: string;
  proxyUrl: string;
  width: number;
  height: number;
  sourceUrl: string;
}

export type GraphicOverlayFrame = "clean" | "card" | "circle" | "polaroid" | "sticker";

export interface SceneGraphicOverlay {
  id: string;
  title: string;
  imageUrl: string;
  proxyUrl: string;
  category: string;
  x: number; // 0..1
  y: number; // 0..1
  scale: number; // 0.3..1.4
  rotation: number; // degrees
  opacity: number; // 0.2..1
  frame: GraphicOverlayFrame;
  showLabel: boolean;
}

export const GRAPHIC_CATEGORIES: GraphicCategoryDef[] = [
  {
    id: "science_tools",
    labelAr: "أدوات ومعدات علمية",
    labelEn: "Scientific Tools",
    accent: "#22d3ee",
    emoji: "🔬",
    featured: true,
  },
  {
    id: "science_concepts",
    labelAr: "علوم وفلك وفيزياء وأحياء",
    labelEn: "Science & Concepts",
    accent: "#38bdf8",
    emoji: "🧬",
    featured: true,
  },
  {
    id: "scientists",
    labelAr: "علماء ومخترعون",
    labelEn: "Scientists",
    accent: "#60a5fa",
    emoji: "🧑‍🔬",
    featured: true,
  },
  {
    id: "electronics",
    labelAr: "أجهزة وأدوات إلكترونية",
    labelEn: "Electronics",
    accent: "#818cf8",
    emoji: "💻",
  },
  {
    id: "politicians",
    labelAr: "سياسيون وقادة",
    labelEn: "Politicians",
    accent: "#f59e0b",
    emoji: "🏛️",
  },
  {
    id: "celebrities",
    labelAr: "مشاهير وشخصيات",
    labelEn: "Celebrities",
    accent: "#f472b6",
    emoji: "⭐",
  },
  {
    id: "athletes",
    labelAr: "رياضيون وأساطير",
    labelEn: "Athletes",
    accent: "#34d399",
    emoji: "🏆",
  },
  {
    id: "singers",
    labelAr: "مغنون وموسيقيون",
    labelEn: "Singers & Musicians",
    accent: "#c084fc",
    emoji: "🎤",
  },
  {
    id: "artists_painters",
    labelAr: "فنانون ورسامون",
    labelEn: "Artists & Painters",
    accent: "#fb7185",
    emoji: "🎨",
  },
  {
    id: "animals",
    labelAr: "حيوانات وطيور وبحريات",
    labelEn: "Animals",
    accent: "#a3e635",
    emoji: "🦁",
  },
  {
    id: "cars",
    labelAr: "سيارات ومركبات",
    labelEn: "Cars & Vehicles",
    accent: "#fb923c",
    emoji: "🏎️",
  },
  {
    id: "sports_tools",
    labelAr: "أدوات رياضية",
    labelEn: "Sports Equipment",
    accent: "#2dd4bf",
    emoji: "⚽",
  },
  {
    id: "art_tools",
    labelAr: "أدوات فنية وموسيقية",
    labelEn: "Art & Music Tools",
    accent: "#e879f9",
    emoji: "🖌️",
  },
  {
    id: "vegetables",
    labelAr: "خضروات",
    labelEn: "Vegetables",
    accent: "#4ade80",
    emoji: "🥦",
  },
  {
    id: "fruits",
    labelAr: "فواكه",
    labelEn: "Fruits",
    accent: "#facc15",
    emoji: "🍓",
  },
];

type RawTuple = [string, string, string, string, ("en" | "ar")?, string?];

function buildCategoryItems(
  category: GraphicCategoryId,
  accent: string,
  rows: RawTuple[]
): GraphicLibraryItem[] {
  return rows.map(([labelAr, labelEn, wikiTitle, emoji, wikiLang, tagAr], i) => ({
    id: `${category}_${i}_${labelEn.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
    category,
    labelAr,
    labelEn,
    wikiTitle,
    wikiLang: wikiLang ?? "en",
    emoji,
    accent,
    tagAr,
  }));
}

export const MEGA_GRAPHIC_ITEMS: GraphicLibraryItem[] = [
  // ── 1. SCIENTIFIC TOOLS & LAB EQUIPMENT (56 items — EXTRA DEEP!) ──
  ...buildCategoryItems("science_tools", "#22d3ee", [
    ["مجهر ضوئي", "Optical Microscope", "Optical microscope", "🔬", "en", "مختبر"],
    ["مجهر إلكتروني", "Electron Microscope", "Electron microscope", "🔬", "en", "نانو"],
    ["تلسكوب هابل الفضائي", "Hubble Telescope", "Hubble Space Telescope", "🔭", "en", "فلك"],
    ["تلسكوب جيمس ويب", "James Webb Telescope", "James Webb Space Telescope", "🔭", "en", "فلك"],
    ["دورق إرلنماير", "Erlenmeyer Flask", "Erlenmeyer flask", "⚗️", "en", "كيمياء"],
    ["كأس زجاجي مخبري", "Lab Beaker", "Beaker (laboratory equipment)", "🧪", "en", "كيمياء"],
    ["أنابيب اختبار", "Test Tubes", "Test tube", "🧪", "en", "كيمياء"],
    ["دورق حجمي", "Volumetric Flask", "Volumetric flask", "⚗️", "en", "كيمياء"],
    ["مخبار مدرّج", "Graduated Cylinder", "Graduated cylinder", "🧪", "en", "قياس"],
    ["طبق بتري", "Petri Dish", "Petri dish", "🧫", "en", "أحياء"],
    ["موقد بنسن", "Bunsen Burner", "Bunsen burner", "🔥", "en", "كيمياء"],
    ["ماصة مخبرية", "Pipette", "Pipette", "💧", "en", "مختبر"],
    ["سحاحة معايرة", "Burette", "Burette", "🧪", "en", "كيمياء"],
    ["جهاز طرد مركزي", "Centrifuge", "Laboratory centrifuge", "⚙️", "en", "مختبر"],
    ["ميزان تحليلي", "Analytical Balance", "Analytical balance", "⚖️", "en", "قياس"],
    ["مطياف ضوئي", "Spectrometer", "Optical spectrometer", "🌈", "en", "فيزياء"],
    ["راسم إشارة أوسيلوسكوب", "Oscilloscope", "Oscilloscope", "📈", "en", "فيزياء"],
    ["عداد غايغر", "Geiger Counter", "Geiger counter", "☢️", "en", "نووي"],
    ["مسعر حراري", "Calorimeter", "Calorimeter", "🌡️", "en", "فيزياء"],
    ["بارومتر قياس الضغط", "Barometer", "Barometer", "🧭", "en", "طقس"],
    ["ميزان حرارة", "Thermometer", "Thermometer", "🌡️", "en", "قياس"],
    ["مقياس رطوبة", "Hygrometer", "Hygrometer", "💧", "en", "طقس"],
    ["مقياس سرعة الرياح", "Anemometer", "Anemometer", "💨", "en", "طقس"],
    ["مقياس الزلازل", "Seismometer", "Seismometer", "📉", "en", "جيولوجيا"],
    ["فولتميتر", "Voltmeter", "Voltmeter", "⚡", "en", "كهرباء"],
    ["أميتر", "Ammeter", "Ammeter", "⚡", "en", "كهرباء"],
    ["مقياس متعدد (ملتيميتر)", "Multimeter", "Multimeter", "🧰", "en", "كهرباء"],
    ["محرك مغناطيسي", "Magnetic Stirrer", "Magnetic stirrer", "🧲", "en", "كيمياء"],
    ["خزانة أمان كيميائية", "Fume Hood", "Fume hood", "🏭", "en", "مختبر"],
    ["قمع مخبري", "Lab Funnel", "Funnel", "🔻", "en", "مختبر"],
    ["هاون ومدقة", "Mortar and Pestle", "Mortar and pestle", "🥣", "en", "كيمياء"],
    ["بوتقة صهر", "Crucible", "Crucible", "🔥", "en", "كيمياء"],
    ["جهاز تعقيم أوتوكلاف", "Autoclave", "Autoclave", "♨️", "en", "طب"],
    ["قدمة ذات ورنية", "Vernier Caliper", "Caliper", "📏", "en", "قياس"],
    ["ميكرومتر دقيق", "Micrometer Screw Gauge", "Micrometer (device)", "📐", "en", "قياس"],
    ["شوكة رنانة", "Tuning Fork", "Tuning fork", "🎵", "en", "فيزياء"],
    ["منشور زجاجي", "Optical Prism", "Prism", "🔺", "en", "بصريات"],
    ["عدسة محدبة", "Optical Lens", "Lens", "🔍", "en", "بصريات"],
    ["ليزر علمي", "Laser Beam", "Laser", "✨", "en", "فيزياء"],
    ["قفص فاراداي", "Faraday Cage", "Faraday cage", "⚡", "en", "فيزياء"],
    ["ملف تسلا", "Tesla Coil", "Tesla coil", "⚡", "en", "فيزياء"],
    ["مولد فان دي غراف", "Van de Graaff Generator", "Van de Graaff generator", "⚡", "en", "فيزياء"],
    ["مصادم الهادرونات LHC", "Large Hadron Collider", "Large Hadron Collider", "⚛️", "en", "نووي"],
    ["مفاعل اندماج توكاماك", "Tokamak Fusion Reactor", "Tokamak", "☀️", "en", "طاقة"],
    ["مسرع سيكلوترون", "Cyclotron", "Cyclotron", "⚛️", "en", "نووي"],
    ["جهاز الرنين المغناطيسي MRI", "MRI Scanner", "Magnetic resonance imaging", "🏥", "en", "طب"],
    ["جهاز الأشعة المقطعية CT", "CT Scanner", "CT scan", "🏥", "en", "طب"],
    ["جهاز الموجات فوق الصوتية", "Ultrasound Machine", "Medical ultrasound", "🩺", "en", "طب"],
    ["سماعة طبية", "Stethoscope", "Stethoscope", "🩺", "en", "طب"],
    ["حقنة طبية", "Syringe", "Syringe", "💉", "en", "طب"],
    ["جهاز تخطيط القلب ECG", "Electrocardiogram", "Electrocardiography", "💓", "en", "طب"],
    ["جهاز PCR مخبري", "Thermal Cycler (PCR)", "Thermal cycler", "🧬", "en", "جينات"],
    ["مطياف الكتلة", "Mass Spectrometer", "Mass spectrometry", "📊", "en", "كيمياء"],
    ["جهاز كروماتوغرافيا", "Chromatography", "Gas chromatography", "🧪", "en", "كيمياء"],
    ["مجهر القوة الذرية", "Atomic Force Microscope", "Atomic force microscopy", "🔬", "en", "نانو"],
    ["كاشف الأشعة السينية", "X-ray Machine", "X-ray", "🦴", "en", "طب"],
  ]),

  // ── 2. SCIENCE CONCEPTS: PHYSICS, CHEMISTRY, BIO, SPACE, MATH (44 items) ──
  ...buildCategoryItems("science_concepts", "#38bdf8", [
    ["نموذج الذرة", "Atom", "Atom", "⚛️", "en", "فيزياء"],
    ["الجدول الدوري للعناصر", "Periodic Table", "Periodic table", "📊", "en", "كيمياء"],
    ["الحمض النووي DNA", "DNA Double Helix", "DNA", "🧬", "en", "أحياء"],
    ["الحمض النووي الريبي RNA", "RNA", "RNA", "🧬", "en", "أحياء"],
    ["الخلية الحية", "Cell Biology", "Cell (biology)", "🧫", "en", "أحياء"],
    ["الميتوكوندريا", "Mitochondrion", "Mitochondrion", "⚡", "en", "أحياء"],
    ["الخلية العصبية", "Neuron", "Neuron", "🧠", "en", "أعصاب"],
    ["الفيروس", "Virus", "Virus", "🦠", "en", "أحياء"],
    ["البكتيريا", "Bacteria", "Bacteria", "🦠", "en", "أحياء"],
    ["خلية الدم الحمراء", "Red Blood Cell", "Red blood cell", "🩸", "en", "طب"],
    ["تشريح الدماغ البشري", "Human Brain", "Human brain", "🧠", "en", "طب"],
    ["القلب البشري", "Human Heart", "Heart", "❤️", "en", "طب"],
    ["الهيكل العظمي", "Human Skeleton", "Human skeleton", "🦴", "en", "طب"],
    ["تشريح العين", "Human Eye", "Human eye", "👁️", "en", "طب"],
    ["الكروموسوم", "Chromosome", "Chromosome", "🧬", "en", "جينات"],
    ["تقنية كريسبر CRISPR", "CRISPR", "CRISPR", "✂️", "en", "جينات"],
    ["حلقة البنزين", "Benzene Ring", "Benzene", "⬡", "en", "كيمياء"],
    ["النظام الشمسي", "Solar System", "Solar System", "🪐", "en", "فلك"],
    ["مجرة درب التبانة", "Milky Way", "Milky Way", "🌌", "en", "فلك"],
    ["الثقب الأسود", "Black Hole", "Black hole", "🕳️", "en", "فلك"],
    ["السديم الكوني", "Nebula", "Nebula", "✨", "en", "فلك"],
    ["المستعر الأعظم", "Supernova", "Supernova", "💥", "en", "فلك"],
    ["النجم النيوتروني", "Neutron Star", "Neutron star", "⭐", "en", "فلك"],
    ["المذنب", "Comet", "Comet", "☄️", "en", "فلك"],
    ["الطيف الكهرومغناطيسي", "Electromagnetic Spectrum", "Electromagnetic spectrum", "🌈", "en", "فيزياء"],
    ["تداخل الموجات", "Wave Interference", "Wave interference", "〰️", "en", "فيزياء"],
    ["النسبية والزمكان", "Spacetime", "Spacetime", "🌐", "en", "فيزياء"],
    ["الحاسوب الكمومي", "Quantum Computing", "Quantum computing", "⚛️", "en", "كم"],
    ["الموصل الفائق", "Superconductivity", "Superconductivity", "❄️", "en", "فيزياء"],
    ["مادة الغرافين", "Graphene", "Graphene", "⬡", "en", "نانو"],
    ["أنابيب الكربون النانوية", "Carbon Nanotube", "Carbon nanotube", "🧵", "en", "نانو"],
    ["تكنولوجيا النانو", "Nanotechnology", "Nanotechnology", "🔬", "en", "نانو"],
    ["رقاقة السيليكون", "Semiconductor Wafer", "Wafer (electronics)", "💎", "en", "إلكترونيات"],
    ["البناء الضوئي", "Photosynthesis", "Photosynthesis", "🌿", "en", "نبات"],
    ["الانقسام الخلوي", "Mitosis", "Mitosis", "🔬", "en", "أحياء"],
    ["تكتونية الصفائح", "Plate Tectonics", "Plate tectonics", "🌍", "en", "جيولوجيا"],
    ["دورة المياه", "Water Cycle", "Water cycle", "💧", "en", "بيئة"],
    ["متتالية فيبوناتشي", "Fibonacci Sequence", "Fibonacci sequence", "🐚", "en", "رياضيات"],
    ["النسبة الذهبية", "Golden Ratio", "Golden ratio", "📐", "en", "رياضيات"],
    ["الكسوريات (الفركتال)", "Fractal", "Fractal", "❄️", "en", "رياضيات"],
    ["البطارية الكهربائية", "Electric Battery", "Electric battery", "🔋", "en", "طاقة"],
    ["التوربين الريحي", "Wind Turbine", "Wind turbine", "💨", "en", "طاقة"],
    ["الخلية الشمسية", "Solar Cell", "Solar cell", "☀️", "en", "طاقة"],
    ["محطة الفضاء الدولية", "International Space Station", "International Space Station", "🛰️", "en", "فضاء"],
  ]),

  // ── 3. SCIENTISTS & INVENTORS (34 items — Arab & Global!) ──
  ...buildCategoryItems("scientists", "#60a5fa", [
    ["ألبرت أينشتاين", "Albert Einstein", "Albert Einstein", "🧠"],
    ["إسحاق نيوتن", "Isaac Newton", "Isaac Newton", "🍎"],
    ["ماري كوري", "Marie Curie", "Marie Curie", "☢️"],
    ["نيكولا تسلا", "Nikola Tesla", "Nikola Tesla", "⚡"],
    ["غاليليو غاليلي", "Galileo Galilei", "Galileo Galilei", "🔭"],
    ["تشارلز داروين", "Charles Darwin", "Charles Darwin", "🦎"],
    ["ستيفن هوكينج", "Stephen Hawking", "Stephen Hawking", "🕳️"],
    ["آلان تورينغ", "Alan Turing", "Alan Turing", "💻"],
    ["ابن الهيثم", "Ibn al-Haytham", "Ibn al-Haytham", "👁️"],
    ["الخوارزمي", "Al-Khwarizmi", "Muhammad ibn Musa al-Khwarizmi", "➗"],
    ["ابن سينا", "Ibn Sina (Avicenna)", "Avicenna", "🩺"],
    ["جابر بن حيان", "Jabir ibn Hayyan", "Jabir ibn Hayyan", "⚗️"],
    ["أحمد زويل", "Ahmed Zewail", "Ahmed Zewail", "🏆"],
    ["البيروني", "Al-Biruni", "Al-Biruni", "🌍"],
    ["مريم ميرزاخاني", "Maryam Mirzakhani", "Maryam Mirzakhani", "📐"],
    ["ليوناردو دا فينشي", "Leonardo da Vinci", "Leonardo da Vinci", "🎨"],
    ["توماس إديسون", "Thomas Edison", "Thomas Edison", "💡"],
    ["ألكسندر غراهام بيل", "Alexander Graham Bell", "Alexander Graham Bell", "☎️"],
    ["مايكل فاراداي", "Michael Faraday", "Michael Faraday", "🧲"],
    ["جيمس كليرك ماكسويل", "James Clerk Maxwell", "James Clerk Maxwell", "〰️"],
    ["نيلز بور", "Niels Bohr", "Niels Bohr", "⚛️"],
    ["ريتشارد فاينمان", "Richard Feynman", "Richard Feynman", "📈"],
    ["فيرنر هايزنبرغ", "Werner Heisenberg", "Werner Heisenberg", "⚛️"],
    ["روزاليند فرانكلين", "Rosalind Franklin", "Rosalind Franklin", "🧬"],
    ["آدا لوفليس", "Ada Lovelace", "Ada Lovelace", "💻"],
    ["لويس باستور", "Louis Pasteur", "Louis Pasteur", "🧪"],
    ["غريغور مندل", "Gregor Mendel", "Gregor Mendel", "🌱"],
    ["ديمتري مندليف", "Dmitri Mendeleev", "Dmitri Mendeleev", "📊"],
    ["يوهانس كيبلر", "Johannes Kepler", "Johannes Kepler", "🪐"],
    ["إدوين هابل", "Edwin Hubble", "Edwin Hubble", "🌌"],
    ["كارل ساغان", "Carl Sagan", "Carl Sagan", "✨"],
    ["كاثرين جونسون", "Katherine Johnson", "Katherine Johnson", "🚀"],
    ["ألكسندر فلمنج", "Alexander Fleming", "Alexander Fleming", "💊"],
    ["روبرت أوبنهايمر", "Robert Oppenheimer", "J. Robert Oppenheimer", "⚛️"],
  ]),

  // ── 4. ELECTRONICS & TECH TOOLS (26 items) ──
  ...buildCategoryItems("electronics", "#818cf8", [
    ["المعالج الدقيق CPU", "Microprocessor", "Microprocessor", "💻"],
    ["بطاقة الرسوميات GPU", "Graphics Processing Unit", "Graphics processing unit", "🎮"],
    ["اللوحة الأم", "Motherboard", "Motherboard", "🖥️"],
    ["ذاكرة الوصول العشوائي RAM", "RAM Memory", "Random-access memory", "📟"],
    ["وحدة تخزين SSD", "Solid-State Drive", "Solid-state drive", "💾"],
    ["الدائرة المتكاملة IC", "Integrated Circuit", "Integrated circuit", "🔌"],
    ["المقاومة الكهربائية", "Resistor", "Resistor", "⚡"],
    ["المكثف الكهربائي", "Capacitor", "Capacitor", "🔋"],
    ["الترانزستور", "Transistor", "Transistor", "⚡"],
    ["الصمام الثنائي LED", "LED Diode", "Light-emitting diode", "💡"],
    ["لوحة أردوينو", "Arduino", "Arduino", "🤖"],
    ["راسبيري باي", "Raspberry Pi", "Raspberry Pi", "🍓"],
    ["لوحة الدوائر المطبوعة PCB", "Printed Circuit Board", "Printed circuit board", "🟢"],
    ["كاوية لحام إلكتروني", "Soldering Iron", "Soldering iron", "🔧"],
    ["بطارية ليثيوم أيون", "Lithium-Ion Battery", "Lithium-ion battery", "🔋"],
    ["لوح طاقة شمسية", "Solar Panel", "Solar panel", "☀️"],
    ["هاتف ذكي", "Smartphone", "Smartphone", "📱"],
    ["حاسوب محمول", "Laptop", "Laptop", "💻"],
    ["جهاز لوحي", "Tablet", "Tablet computer", "📲"],
    ["ساعة ذكية", "Smartwatch", "Smartwatch", "⌚"],
    ["نظارة واقع افتراضي VR", "VR Headset", "Virtual reality headset", "🥽"],
    ["طائرة مسيّرة (درون)", "Drone (UAV)", "Unmanned aerial vehicle", "🛸"],
    ["روبوت بشري", "Humanoid Robot", "Humanoid robot", "🤖"],
    ["قمر صناعي", "Satellite", "Satellite", "🛰️"],
    ["هوائي رادار", "Radar", "Radar", "📡"],
    ["ألياف بصرية", "Optical Fiber", "Optical fiber", "💡"],
  ]),

  // ── 5. POLITICIANS & HISTORICAL LEADERS (24 items) ──
  ...buildCategoryItems("politicians", "#f59e0b", [
    ["نيلسون مانديلا", "Nelson Mandela", "Nelson Mandela", "✊"],
    ["المهاتما غاندي", "Mahatma Gandhi", "Mahatma Gandhi", "🕊️"],
    ["أبراهام لينكولن", "Abraham Lincoln", "Abraham Lincoln", "🎩"],
    ["ونستون تشرشل", "Winston Churchill", "Winston Churchill", "🏛️"],
    ["فرانكلين روزفلت", "Franklin D. Roosevelt", "Franklin D. Roosevelt", "🇺🇸"],
    ["جون كينيدي", "John F. Kennedy", "John F. Kennedy", "🏛️"],
    ["باراك أوباما", "Barack Obama", "Barack Obama", "🇺🇸"],
    ["أنغيلا ميركل", "Angela Merkel", "Angela Merkel", "🇩🇪"],
    ["شارل ديغول", "Charles de Gaulle", "Charles de Gaulle", "🇫🇷"],
    ["ميخائيل غورباتشوف", "Mikhail Gorbachev", "Mikhail Gorbachev", "🌍"],
    ["الملكة إليزابيث الثانية", "Queen Elizabeth II", "Elizabeth II", "👑"],
    ["صلاح الدين الأيوبي", "Saladin", "Saladin", "⚔️"],
    ["الملك فيصل", "King Faisal", "Faisal of Saudi Arabia", "👑"],
    ["جمال عبد الناصر", "Gamal Abdel Nasser", "Gamal Abdel Nasser", "🇪🇬"],
    ["الشيخ زايد بن سلطان", "Sheikh Zayed", "Zayed bin Sultan Al Nahyan", "🇦🇪"],
    ["جورج واشنطن", "George Washington", "George Washington", "🇺🇸"],
    ["نابليون بونابرت", "Napoleon Bonaparte", "Napoleon", "⚔️"],
    ["يوليوس قيصر", "Julius Caesar", "Julius Caesar", "🏛️"],
    ["الإسكندر الأكبر", "Alexander the Great", "Alexander the Great", "🛡️"],
    ["كليوباترا", "Cleopatra", "Cleopatra", "👑"],
    ["ماركوس أوريليوس", "Marcus Aurelius", "Marcus Aurelius", "📜"],
    ["توماس جيفرسون", "Thomas Jefferson", "Thomas Jefferson", "📜"],
    ["كوفي أنان", "Kofi Annan", "Kofi Annan", "🇺🇳"],
    ["بان كي مون", "Ban Ki-moon", "Ban Ki-moon", "🇺🇳"],
  ]),

  // ── 6. CELEBRITIES & PUBLIC FIGURES (22 items) ──
  ...buildCategoryItems("celebrities", "#f472b6", [
    ["مورغان فريمان", "Morgan Freeman", "Morgan Freeman", "🎬"],
    ["جاكي شان", "Jackie Chan", "Jackie Chan", "🥋"],
    ["تشارلي شابلن", "Charlie Chaplin", "Charlie Chaplin", "🎩"],
    ["أودري هيبورن", "Audrey Hepburn", "Audrey Hepburn", "✨"],
    ["مارلين مونرو", "Marilyn Monroe", "Marilyn Monroe", "⭐"],
    ["أرنولد شوارزنيغر", "Arnold Schwarzenegger", "Arnold Schwarzenegger", "💪"],
    ["دواين جونسون", "Dwayne Johnson", "Dwayne Johnson", "💪"],
    ["توم كروز", "Tom Cruise", "Tom Cruise", "✈️"],
    ["ليوناردو دي كابريو", "Leonardo DiCaprio", "Leonardo DiCaprio", "🎬"],
    ["روان أتكينسون (مستر بين)", "Rowan Atkinson", "Rowan Atkinson", "😂"],
    ["أوبرا وينفري", "Oprah Winfrey", "Oprah Winfrey", "🎤"],
    ["كيانو ريفز", "Keanu Reeves", "Keanu Reeves", "😎"],
    ["روبرت داوني جونيور", "Robert Downey Jr.", "Robert Downey Jr.", "🦾"],
    ["سكارليت جوهانسون", "Scarlett Johansson", "Scarlett Johansson", "🎬"],
    ["إيما واتسون", "Emma Watson", "Emma Watson", "📚"],
    ["ميريل ستريب", "Meryl Streep", "Meryl Streep", "🏆"],
    ["جوني ديب", "Johnny Depp", "Johnny Depp", "🏴‍☠️"],
    ["براد بيت", "Brad Pitt", "Brad Pitt", "🎬"],
    ["عادل إمام", "Adel Emam", "Adel Emam", "🎭"],
    ["عمر الشريف", "Omar Sharif", "Omar Sharif", "🎬"],
    ["بروس لي", "Bruce Lee", "Bruce Lee", "🥋"],
    ["كلينت إيستوود", "Clint Eastwood", "Clint Eastwood", "🤠"],
  ]),

  // ── 7. ATHLETES & SPORTS LEGENDS (24 items) ──
  ...buildCategoryItems("athletes", "#34d399", [
    ["ليونيل ميسي", "Lionel Messi", "Lionel Messi", "⚽"],
    ["كريستيانو رونالدو", "Cristiano Ronaldo", "Cristiano Ronaldo", "⚽"],
    ["بيليه", "Pelé", "Pelé", "🏆"],
    ["دييغو مارادونا", "Diego Maradona", "Diego Maradona", "⚽"],
    ["زين الدين زيدان", "Zinedine Zidane", "Zinedine Zidane", "⚽"],
    ["محمد صلاح", "Mohamed Salah", "Mohamed Salah", "⚽"],
    ["كيليان مبابي", "Kylian Mbappé", "Kylian Mbappé", "⚽"],
    ["كريم بنزيما", "Karim Benzema", "Karim Benzema", "⚽"],
    ["مايكل جوردان", "Michael Jordan", "Michael Jordan", "🏀"],
    ["ليبرون جيمس", "LeBron James", "LeBron James", "🏀"],
    ["كوبي براينت", "Kobe Bryant", "Kobe Bryant", "🏀"],
    ["محمد علي كلاي", "Muhammad Ali", "Muhammad Ali", "🥊"],
    ["مايك تايسون", "Mike Tyson", "Mike Tyson", "🥊"],
    ["يوسين بولت", "Usain Bolt", "Usain Bolt", "🏃"],
    ["روجر فيدرر", "Roger Federer", "Roger Federer", "🎾"],
    ["رافائيل نادال", "Rafael Nadal", "Rafael Nadal", "🎾"],
    ["نوفاك دجوكوفيتش", "Novak Djokovic", "Novak Djokovic", "🎾"],
    ["سيرينا ويليامز", "Serena Williams", "Serena Williams", "🎾"],
    ["مايكل فيلبس", "Michael Phelps", "Michael Phelps", "🏊"],
    ["تايغر وودز", "Tiger Woods", "Tiger Woods", "⛳"],
    ["لويس هاميلتون", "Lewis Hamilton", "Lewis Hamilton", "🏎️"],
    ["مايكل شوماخر", "Michael Schumacher", "Michael Schumacher", "🏎️"],
    ["حبيب نورماغوميدوف", "Khabib Nurmagomedov", "Khabib Nurmagomedov", "🥋"],
    ["هشام الكروج", "Hicham El Guerrouj", "Hicham El Guerrouj", "🏅"],
  ]),

  // ── 8. SINGERS & MUSICIANS (22 items) ──
  ...buildCategoryItems("singers", "#c084fc", [
    ["أم كلثوم", "Umm Kulthum", "Umm Kulthum", "🎤"],
    ["فيروز", "Fairuz", "Fairuz", "🎶"],
    ["عبد الحليم حافظ", "Abdel Halim Hafez", "Abdel Halim Hafez", "🎤"],
    ["محمد عبد الوهاب", "Mohammed Abdel Wahab", "Mohammed Abdel Wahab", "🎼"],
    ["صباح فخري", "Sabah Fakhri", "Sabah Fakhri", "🎵"],
    ["وردة الجزائرية", "Warda Al-Jazairia", "Warda Al-Jazairia", "🎤"],
    ["عمرو دياب", "Amr Diab", "Amr Diab", "🎧"],
    ["كاظم الساهر", "Kadim Al Sahir", "Kadim Al Sahir", "🎤"],
    ["موزارت", "Wolfgang Amadeus Mozart", "Wolfgang Amadeus Mozart", "🎹"],
    ["بيتهوفن", "Ludwig van Beethoven", "Ludwig van Beethoven", "🎼"],
    ["يوهان باخ", "Johann Sebastian Bach", "Johann Sebastian Bach", "🎻"],
    ["فريدريك شوبان", "Frédéric Chopin", "Frédéric Chopin", "🎹"],
    ["أنطونيو فيفالدي", "Antonio Vivaldi", "Antonio Vivaldi", "🎻"],
    ["مايكل جاكسون", "Michael Jackson", "Michael Jackson", "🕺"],
    ["إلفيس بريسلي", "Elvis Presley", "Elvis Presley", "🎸"],
    ["فريدي ميركوري", "Freddie Mercury", "Freddie Mercury", "👑"],
    ["فرانك سيناترا", "Frank Sinatra", "Frank Sinatra", "🎙️"],
    ["سيلين ديون", "Celine Dion", "Celine Dion", "🎤"],
    ["ويتني هيوستن", "Whitney Houston", "Whitney Houston", "🎤"],
    ["لوتشانو بافاروتي", "Luciano Pavarotti", "Luciano Pavarotti", "🎭"],
    ["بوب مارلي", "Bob Marley", "Bob Marley", "🎸"],
    ["جون لينون", "John Lennon", "John Lennon", "🎸"],
  ]),

  // ── 9. ARTISTS & PAINTERS (20 items) ──
  ...buildCategoryItems("artists_painters", "#fb7185", [
    ["فينسنت فان جوخ", "Vincent van Gogh", "Vincent van Gogh", "🌻"],
    ["بابلو بيكاسو", "Pablo Picasso", "Pablo Picasso", "🎨"],
    ["كلود مونيه", "Claude Monet", "Claude Monet", "🌸"],
    ["مايكل أنجلو", "Michelangelo", "Michelangelo", "🗿"],
    ["رافائيل", "Raphael", "Raphael", "🖼️"],
    ["رامبرانت", "Rembrandt", "Rembrandt", "🖌️"],
    ["سلفادور دالي", "Salvador Dalí", "Salvador Dalí", "🕰️"],
    ["فريدا كاهلو", "Frida Kahlo", "Frida Kahlo", "🌺"],
    ["يوهانس فيرمير", "Johannes Vermeer", "Johannes Vermeer", "💎"],
    ["ساندرو بوتيتشيلي", "Sandro Botticelli", "Sandro Botticelli", "🎨"],
    ["كارافاجيو", "Caravaggio", "Caravaggio", "🕯️"],
    ["إدفارد مونش", "Edvard Munch", "Edvard Munch", "😱"],
    ["فاسيلي كاندينسكي", "Wassily Kandinsky", "Wassily Kandinsky", "🔷"],
    ["هنري ماتيس", "Henri Matisse", "Henri Matisse", "✂️"],
    ["آندي وارهول", "Andy Warhol", "Andy Warhol", "🥫"],
    ["أوغست رودان", "Auguste Rodin", "Auguste Rodin", "🗿"],
    ["غوستاف كليمت", "Gustav Klimt", "Gustav Klimt", "✨"],
    ["جاكسون بولوك", "Jackson Pollock", "Jackson Pollock", "🎨"],
    ["بانكسي", "Banksy", "Banksy", "🧱"],
    ["محمود سعيد", "Mahmoud Said", "Mahmoud Saïd", "🎨"],
  ]),

  // ── 10. ANIMALS (30 items) ──
  ...buildCategoryItems("animals", "#a3e635", [
    ["أسد", "Lion", "Lion", "🦁"],
    ["نمر", "Tiger", "Tiger", "🐯"],
    ["فهد مرقط", "Leopard", "Leopard", "🐆"],
    ["فهد صياد", "Cheetah", "Cheetah", "🐆"],
    ["ذئب", "Wolf", "Wolf", "🐺"],
    ["ثعلب", "Fox", "Red fox", "🦊"],
    ["دب قطبي", "Polar Bear", "Polar bear", "🐻‍❄️"],
    ["باندا عملاقة", "Giant Panda", "Giant panda", "🐼"],
    ["فيل", "Elephant", "African bush elephant", "🐘"],
    ["زرافة", "Giraffe", "Giraffe", "🦒"],
    ["وحيد القرن", "Rhinoceros", "Rhinoceros", "🦏"],
    ["فرس النهر", "Hippopotamus", "Hippopotamus", "🦛"],
    ["حمار وحشي", "Zebra", "Zebra", "🦓"],
    ["كنغر", "Kangaroo", "Kangaroo", "🦘"],
    ["كوالا", "Koala", "Koala", "🐨"],
    ["غوريلا", "Gorilla", "Gorilla", "🦍"],
    ["شمبانزي", "Chimpanzee", "Chimpanzee", "🐒"],
    ["حصان عربي", "Arabian Horse", "Arabian horse", "🐎"],
    ["جمل عربي", "Dromedary Camel", "Dromedary", "🐪"],
    ["غزال", "Gazelle", "Gazelle", "🦌"],
    ["نسر أصلع", "Bald Eagle", "Bald eagle", "🦅"],
    ["صقر", "Peregrine Falcon", "Peregrine falcon", "🦅"],
    ["بومة", "Owl", "Owl", "🦉"],
    ["بطريق", "Emperor Penguin", "Emperor penguin", "🐧"],
    ["فلامنغو", "Flamingo", "Flamingo", "🦩"],
    ["دلفين", "Dolphin", "Bottlenose dolphin", "🐬"],
    ["حوت أزرق", "Blue Whale", "Blue whale", "🐋"],
    ["قرش أبيض", "Great White Shark", "Great white shark", "🦈"],
    ["أخطبوط", "Octopus", "Octopus", "🐙"],
    ["فراشة ملكية", "Monarch Butterfly", "Monarch butterfly", "🦋"],
  ]),

  // ── 11. CARS & VEHICLES (26 items) ──
  ...buildCategoryItems("cars", "#fb923c", [
    ["فيراري", "Ferrari", "Ferrari", "🏎️"],
    ["لامبورغيني أفينتادور", "Lamborghini Aventador", "Lamborghini Aventador", "🏎️"],
    ["بورش 911", "Porsche 911", "Porsche 911", "🚗"],
    ["بوغاتي شيرون", "Bugatti Chiron", "Bugatti Chiron", "🏎️"],
    ["ماكلارين P1", "McLaren P1", "McLaren P1", "🏎️"],
    ["أستون مارتن", "Aston Martin", "Aston Martin", "🚘"],
    ["رولز رويس", "Rolls-Royce", "Rolls-Royce Motor Cars", "🚘"],
    ["بنتلي", "Bentley", "Bentley", "🚘"],
    ["مرسيدس G-Class", "Mercedes G-Class", "Mercedes-Benz G-Class", "🚙"],
    ["بي إم دبليو M3", "BMW M3", "BMW M3", "🚗"],
    ["أودي R8", "Audi R8", "Audi R8", "🏎️"],
    ["تسلا موديل S", "Tesla Model S", "Tesla Model S", "⚡"],
    ["فورد موستانج", "Ford Mustang", "Ford Mustang", "🚗"],
    ["شيفروليه كورفيت", "Chevrolet Corvette", "Chevrolet Corvette", "🏎️"],
    ["نيسان GT-R", "Nissan GT-R", "Nissan GT-R", "🏎️"],
    ["تويوتا لاند كروزر", "Toyota Land Cruiser", "Toyota Land Cruiser", "🚙"],
    ["تويوتا سوبرا", "Toyota Supra", "Toyota Supra", "🏎️"],
    ["جيب رانغلر", "Jeep Wrangler", "Jeep Wrangler", "🚙"],
    ["رينج روفر", "Range Rover", "Range Rover", "🚙"],
    ["كوينيجسيج", "Koenigsegg", "Koenigsegg", "🏎️"],
    ["سيارة فورمولا 1", "Formula One Car", "Formula One car", "🏁"],
    ["حافلة كهربائية", "Electric Bus", "Electric bus", "🚌"],
    ["قطار شينكانسن السريع", "Bullet Train", "Shinkansen", "🚄"],
    ["صاروخ فالكون 9", "SpaceX Falcon 9", "Falcon 9", "🚀"],
    ["طائرة بوينغ 747", "Boeing 747", "Boeing 747", "✈️"],
    ["غواصة", "Submarine", "Submarine", "🚢"],
  ]),

  // ── 12. SPORTS EQUIPMENT (22 items) ──
  ...buildCategoryItems("sports_tools", "#2dd4bf", [
    ["كرة قدم", "Football (Soccer Ball)", "Ball (association football)", "⚽"],
    ["كرة سلة", "Basketball", "Basketball (ball)", "🏀"],
    ["مضرب تنس", "Tennis Racket", "Racket (sports equipment)", "🎾"],
    ["قفازات ملاكمة", "Boxing Gloves", "Boxing glove", "🥊"],
    ["أثقال يد (دمبل)", "Dumbbell", "Dumbbell", "🏋️"],
    ["بار أثقال", "Barbell", "Barbell", "🏋️"],
    ["كيتل بيل", "Kettlebell", "Kettlebell", "🏋️"],
    ["جهاز مشي رياضي", "Treadmill", "Treadmill", "🏃"],
    ["ساعة توقيت", "Stopwatch", "Stopwatch", "⏱️"],
    ["صافرة تحكيم", "Whistle", "Whistle", "📢"],
    ["مضرب تنس الريشة", "Shuttlecock", "Shuttlecock", "🏸"],
    ["مضرب بيسبول", "Baseball Bat", "Baseball bat", "⚾"],
    ["مضرب غولف", "Golf Club", "Golf club", "⛳"],
    ["عصا هوكي", "Ice Hockey Stick", "Ice hockey stick", "🏒"],
    ["مضرب تنس طاولة", "Table Tennis Racket", "Table tennis racket", "🏓"],
    ["نظارات سباحة", "Swim Goggles", "Goggles", "🥽"],
    ["لوح تزلج بحري", "Surfboard", "Surfboard", "🏄"],
    ["لوح تزلج (سكيت)", "Skateboard", "Skateboard", "🛹"],
    ["خوذة دراجات", "Bicycle Helmet", "Bicycle helmet", "🚴"],
    ["قوس رماية", "Archery Bow", "Bow and arrow", "🏹"],
    ["سيف مبارزة", "Fencing Foil", "Foil (fencing)", "🤺"],
    ["حقيبة ملاكمة", "Punching Bag", "Punching bag", "🥊"],
  ]),

  // ── 13. ART & MUSIC TOOLS (22 items) ──
  ...buildCategoryItems("art_tools", "#e879f9", [
    ["فرشاة رسم", "Paintbrush", "Paintbrush", "🖌️"],
    ["لوحة ألوان (باليت)", "Artist Palette", "Palette (painting)", "🎨"],
    ["حامل لوحات", "Easel", "Easel", "🖼️"],
    ["ألوان مائية", "Watercolor Paint", "Watercolor painting", "💧"],
    ["ألوان زيتية", "Oil Paint", "Oil paint", "🎨"],
    ["قلم رصاص وفحم", "Charcoal Pencil", "Charcoal (art)", "✏️"],
    ["أقلام ملونة", "Colored Pencils", "Colored pencil", "🖍️"],
    ["قلم حبر سائل", "Fountain Pen", "Fountain pen", "✒️"],
    ["قلم خط عربي", "Reed Calligraphy Pen", "Qalam", "🖋️"],
    ["عجلة فخار", "Potter's Wheel", "Potter's wheel", "🏺"],
    ["طلاء بخاخ", "Spray Paint", "Spray paint", "🥫"],
    ["كاميرا تصوير", "DSLR Camera", "Digital single-lens reflex camera", "📷"],
    ["كاميرا سينمائية", "Movie Camera", "Movie camera", "🎥"],
    ["غيتار كلاسيكي", "Acoustic Guitar", "Guitar", "🎸"],
    ["بيانو كبير", "Grand Piano", "Piano", "🎹"],
    ["آلة الكمان", "Violin", "Violin", "🎻"],
    ["آلة العود", "Oud", "Oud", "🪕"],
    ["آلة الدرامز", "Drum Kit", "Drum kit", "🥁"],
    ["ساكسفون", "Saxophone", "Saxophone", "🎷"],
    ["ميكروفون استوديو", "Microphone", "Microphone", "🎙️"],
    ["سماعات رأس احترافية", "Studio Headphones", "Headphones", "🎧"],
    ["دفتر رسم اسكتش", "Sketchbook", "Sketchbook", "📓"],
  ]),

  // ── 14. VEGETABLES (22 items) ──
  ...buildCategoryItems("vegetables", "#4ade80", [
    ["طماطم", "Tomato", "Tomato", "🍅"],
    ["جزر", "Carrot", "Carrot", "🥕"],
    ["بروكلي", "Broccoli", "Broccoli", "🥦"],
    ["بطاطا", "Potato", "Potato", "🥔"],
    ["بطاطا حلوة", "Sweet Potato", "Sweet potato", "🍠"],
    ["خيار", "Cucumber", "Cucumber", "🥒"],
    ["فلفل رومي", "Bell Pepper", "Bell pepper", "🫑"],
    ["فلفل حار", "Chili Pepper", "Chili pepper", "🌶️"],
    ["بصل", "Onion", "Onion", "🧅"],
    ["ثوم", "Garlic", "Garlic", "🧄"],
    ["باذنجان", "Eggplant", "Eggplant", "🍆"],
    ["كوسا", "Zucchini", "Zucchini", "🥒"],
    ["قرنبيط", "Cauliflower", "Cauliflower", "🥦"],
    ["ملفوف (كرنب)", "Cabbage", "Cabbage", "🥬"],
    ["سبانخ", "Spinach", "Spinach", "🥬"],
    ["خس", "Lettuce", "Lettuce", "🥬"],
    ["يقطين (قرع)", "Pumpkin", "Pumpkin", "🎃"],
    ["ذرة", "Sweet Corn", "Maize", "🌽"],
    ["بازلاء خضراء", "Pea", "Pea", "🫛"],
    ["شمندر (بنجر)", "Beetroot", "Beetroot", "🟣"],
    ["فجل", "Radish", "Radish", "🔴"],
    ["فطر (مشروم)", "Mushroom", "Agaricus bisporus", "🍄"],
  ]),

  // ── 15. FRUITS (24 items) ──
  ...buildCategoryItems("fruits", "#facc15", [
    ["تفاح", "Apple", "Apple", "🍎"],
    ["موز", "Banana", "Banana", "🍌"],
    ["برتقال", "Orange", "Orange (fruit)", "🍊"],
    ["فراولة", "Strawberry", "Strawberry", "🍓"],
    ["مانجو", "Mango", "Mango", "🥭"],
    ["أناناس", "Pineapple", "Pineapple", "🍍"],
    ["بطيخ", "Watermelon", "Watermelon", "🍉"],
    ["عنب", "Grape", "Grape", "🍇"],
    ["رمان", "Pomegranate", "Pomegranate", "🔴"],
    ["تين", "Fig", "Fig", "🟣"],
    ["تمر", "Date Fruit", "Date palm", "🌴"],
    ["أفوكادو", "Avocado", "Avocado", "🥑"],
    ["ليمون", "Lemon", "Lemon", "🍋"],
    ["كيوي", "Kiwifruit", "Kiwifruit", "🥝"],
    ["خوخ", "Peach", "Peach", "🍑"],
    ["كرز", "Cherry", "Cherry", "🍒"],
    ["توت أزرق", "Blueberry", "Blueberry", "🫐"],
    ["توت أحمر", "Raspberry", "Raspberry", "🍇"],
    ["جوز الهند", "Coconut", "Coconut", "🥥"],
    ["بابايا", "Papaya", "Papaya", "🟠"],
    ["جوافة", "Guava", "Guava", "🟢"],
    ["كمثرى (إجاص)", "Pear", "Pear", "🍐"],
    ["برقوق", "Plum", "Plum", "🟣"],
    ["فاكهة التنين", "Dragon Fruit", "Pitaya", "🐉"],
  ]),
];

export const GRAPHIC_LIBRARY_TOTAL_COUNT = MEGA_GRAPHIC_ITEMS.length;

export function getGraphicItemsByCategory(catId: GraphicCategoryId): GraphicLibraryItem[] {
  return MEGA_GRAPHIC_ITEMS.filter((it) => it.category === catId);
}
