import imgWorkspace from "../assets/images/help_workspace_overview_1798105467043.jpg";
import imgSubdiv from "../assets/images/help_subdiv_topology_1798105468475.jpg";
import imgCity from "../assets/images/help_pcg_city_1798105468658.jpg";
import imgPreviz from "../assets/images/help_previz_camera_1798105468358.jpg";
import imgMegaLights from "../assets/images/help_megalights_lighting_1798105481792.jpg";
import imgPartyGames from "../assets/images/help_party_games_1798105481766.jpg";

export type HelpStudioTarget =
  | "canvas"
  | "viewport"
  | "subdiv"
  | "city"
  | "previz"
  | "megalights"
  | "toon_snaps"
  | "party_games"
  | "broadcast_ar"
  | "pipelines";

export interface IllustratedChapter {
  id: string;
  image: string;
  badgeEn: string;
  badgeAr: string;
  titleEn: string;
  titleAr: string;
  analogyEn: string;
  analogyAr: string;
  whatItDoesEn: string;
  whatItDoesAr: string;
  stepsEn: string[];
  stepsAr: string[];
  tipEn: string;
  tipAr: string;
  studioTarget: HelpStudioTarget;
  buttonEn: string;
  buttonAr: string;
}

export interface GlossaryEntry {
  term: string;
  simpleEn: string;
  simpleAr: string;
  exampleEn: string;
  exampleAr: string;
}

export interface WorkedExample {
  id: string;
  difficulty: "beginner" | "intermediate" | "pro";
  image: string;
  titleEn: string;
  titleAr: string;
  timeEn: string;
  timeAr: string;
  resultEn: string;
  resultAr: string;
  stepsEn: string[];
  stepsAr: string[];
  launchTarget: HelpStudioTarget;
}

export interface SimStepOption {
  id: string;
  labelEn: string;
  labelAr: string;
  correct: boolean;
  feedbackEn: string;
  feedbackAr: string;
}

export interface TrainingSimMission {
  id: string;
  image: string;
  titleEn: string;
  titleAr: string;
  goalEn: string;
  goalAr: string;
  rewardEn: string;
  rewardAr: string;
  studioTarget: HelpStudioTarget;
  steps: Array<{
    id: string;
    promptEn: string;
    promptAr: string;
    hintEn: string;
    hintAr: string;
    options: SimStepOption[];
  }>;
}

export const HELP_CHAPTERS: IllustratedChapter[] = [
  {
    id: "workspace",
    image: imgWorkspace,
    badgeEn: "START HERE",
    badgeAr: "ابدأ من هنا",
    titleEn: "1. The Node Canvas & 3D Workspace",
    titleAr: "1. اللوحة الرئيسية ونظام العُقد (Nodes)",
    analogyEn: "Think of the Canvas like a cooking recipe board: each card is one step, and the lines connecting them pass your finished image or 3D model to the next step.",
    analogyAr: "تخيّل اللوحة الرئيسية مثل وصفة طعام مصوّرة: كل بطاقة (عقدة) تمثل خطوة واحدة، والأسهم بينها تنقل الصورة أو المجسم من خطوة إلى الخطوة التالية.",
    whatItDoesEn: "Lets you organize ideas, captured 3D views, AI variations, videos, and pipeline stages side by side without ever losing previous versions.",
    whatItDoesAr: "تسمح لك بتنظيم أفكارك ولقطاتك ثلاثية الأبعاد ونتائج التوليد والفيديو في مكان واحد واضح، دون أن تضيع نسخك السابقة.",
    stepsEn: [
      "Look at the top bar — every colorful button opens a specialized mini-studio (3D Previz, PCG Cities, Subdiv, Party Games, Pipelines).",
      "Click any card (Node) on the Canvas to inspect or edit it on the right panel.",
      "Drag a line from one card's circle to another to connect your creative workflow.",
      "Press Capture inside any 3D studio to automatically send a photo of your scene straight onto the Canvas.",
    ],
    stepsAr: [
      "انظر إلى الشريط العلوي — كل زر يفتح استوديو متخصصاً (معاينة 3D، مدن إجرائية، أسطح التقسيم، ألعاب كرتون، مسارات العمل).",
      "اضغط على أي بطاقة (عقدة) داخل اللوحة لعرض تفاصيلها وتعديلها من اللوحة الجانبية.",
      "اسحب خطاً بين البطاقات لربط مراحل عملك معاً في تسلسل واضح.",
      "استخدم زر «التقاط للمشهد» داخل أي استوديو لإرسال صورتك مباشرة إلى اللوحة الرئيسية.",
    ],
    tipEn: "Never worry about breaking anything! Every studio has preset buttons and a Reset View button.",
    tipAr: "لا تخف من تجربة الأزرار! كل استوديو يحتوي على قوالب جاهزة وزر لإعادة الكاميرا والبدء من جديد بسهولة.",
    studioTarget: "canvas",
    buttonEn: "Go to Canvas",
    buttonAr: "افتح اللوحة الرئيسية",
  },
  {
    id: "previz",
    image: imgPreviz,
    badgeEn: "AI FILMMAKING",
    badgeAr: "صناعة أفلام AI",
    titleEn: "2. 3D Previz Without Blender",
    titleAr: "2. المعاينة السينمائية 3D (بدون Blender)",
    analogyEn: "Imagine moving colored plastic toys and a toy camera around a table before filming a real movie — so the camera angle is 100% planned!",
    analogyAr: "تخيّل أنك تحرّك دمى ملوّنة وكاميرا صغيرة فوق طاولة قبل تصوير فيلم حقيقي — لتخطط زاوية التصوير وحركة الكاميرا بدقة 100%!",
    whatItDoesEn: "Lets beginners build camera orbits, chases, and drone dives in seconds, then export a WebM video or Depth map to guide AI video tools cleanly.",
    whatItDoesAr: "يتيح للمبتدئين تصميم حركات الكاميرا والمطاردات وهبوط الدرون خلال ثوانٍ، ثم تسجيل فيديو WebM أو خريطة عمق لتوجيه نماذج الفيديو بالذكاء الاصطناعي.",
    stepsEn: [
      "Open '3D Previz' from the top bar and pick a ready scene script like 'Alleyway Chase'.",
      "Choose a camera move (Orbit 360°, Crane Reveal, Hero Push-In) and lens (24mm wide or 50mm portrait).",
      "Click 'Through Lens' to see the exact movie frame, then press 'Record WebM' to save the animation.",
      "Copy the auto-generated AI Video Prompt and paste it alongside your video into Seedance, Kling, or Veo.",
    ],
    stepsAr: [
      "افتح «معاينة 3D» من الشريط العلوي واختر مشهداً جاهزاً مثل «مطاردة في زقاق».",
      "اختر حركة الكاميرا (دوران 360°، رافعة كاشفة، دفع سينمائي) والعدسة المناسبة (24mm واسعة أو 50mm قريبة).",
      "اضغط «من عدسة الكاميرا» لمشاهدة الإطار السينمائي ثم «تسجيل WebM» لحفظ الحركة كفيديو.",
      "انسخ موجه فيديو AI الجاهز واستخدمه مع الفيديو داخل أي أداة توليد فيديو.",
    ],
    tipEn: "Use 'Color Graybox' so AI immediately knows which colored actor is facing which direction.",
    tipAr: "استخدم وضع Graybox الملون حتى يفهم الذكاء الاصطناعي اتجاه كل شخصية وحركتها بوضوح.",
    studioTarget: "previz",
    buttonEn: "Open 3D Previz",
    buttonAr: "جرّب معاينة 3D",
  },
  {
    id: "pcg_city",
    image: imgCity,
    badgeEn: "WORLD BUILDING",
    badgeAr: "بناء العوالم",
    titleEn: "3. Procedural Cities (PCG)",
    titleAr: "3. المدن الإجرائية التلقائية (PCG)",
    analogyEn: "Instead of building 100 houses brick by brick, you give the computer smart rules ('wide streets, tall towers downtown, parks on corners') and it builds the entire city in one click.",
    analogyAr: "بدلاً من بناء 100 مبنى حجراً بحجر، تعطي البرنامج قواعد ذكية (شوارع عريضة، أبراج عالية بالوسط، حدائق وساحات) فيبني لك المدينة كاملة بنقرة واحدة!",
    whatItDoesEn: "Generates roads, sidewalks, zoned lots, multi-tier buildings with lit windows, rooftop props, trees, streetlights, and moving cars automatically.",
    whatItDoesAr: "يولّد الشوارع والأرصفة وتقسيم الأراضي والمباني متعددة الطوابق مع النوافذ المضيئة والأشجار وأعمدة الإنارة وحركة المرور تلقائياً.",
    stepsEn: [
      "Open 'PCG Cities' and pick a style: Downtown High-Rise, European Mid-Rise, Waterfront, or Neon Megablock.",
      "Hit 'Random Seed' to generate a completely brand-new city layout instantly.",
      "Switch Time of Day to Sunset or Night to watch glowing windows and streetlights turn on.",
      "Click 'District Zones' to inspect color-coded building types, or export OBJ/JSON for other 3D apps.",
    ],
    stepsAr: [
      "افتح «مدن إجرائية» واختر النمط: وسط المدينة، أحياء أوروبية، واجهة بحرية، أو مدينة نيون.",
      "اضغط «توليد عشوائي» لإنشاء تصميم مدينة جديد تماماً خلال لحظة.",
      "بدّل وقت اليوم إلى «غروب» أو «ليل» لتشاهد النوافذ وأعمدة الإنارة تضيء تلقائياً.",
      "جرّب وضع «مناطق القطع» لرؤية تصنيف المباني بالألوان، أو صدّر المدينة بصيغة OBJ أو JSON.",
    ],
    tipEn: "Keep 'Plaza Ratio' around 15–25% so your city has breathable parks and open sightlines.",
    tipAr: "اجعل نسبة الساحات بين 15% و25% لتبدو المدينة واقعية ومريحة للعين.",
    studioTarget: "city",
    buttonEn: "Open PCG Cities",
    buttonAr: "جرّب المدن الإجرائية",
  },
  {
    id: "subdiv",
    image: imgSubdiv,
    badgeEn: "3D MODELING",
    badgeAr: "النمذجة ثلاثية الأبعاد",
    titleEn: "4. Smooth Subdivision Surfaces",
    titleAr: "4. أسطح التقسيم الفرعي الناعمة (Subdiv)",
    analogyEn: "Like smoothing rough clay into a polished Pixar character! You keep a simple box-like 'cage' easy to bend, and the computer rounds it automatically.",
    analogyAr: "مثل تنعيم قطعة صلصال خشنة لتصبح شخصية كرتونية أو سينمائية فائقة النعومة! تعدّل قفصاً بسيطاً، والبرنامج ينعّمه تلقائياً.",
    whatItDoesEn: "Turns low-poly quad cages into smooth film-quality surfaces while auditing topology poles (N-poles, E-poles) and testing joint bends.",
    whatItDoesAr: "يحوّل الشبكات الرباعية البسيطة إلى أسطح ناعمة بجودة الأفلام مع فحص نقاط الالتقاء (الأقطاب) واختبار انحناء المفاصل.",
    stepsEn: [
      "Open 'Subdiv Studio' and choose a preset (Character Bust, Muscle Arm Joint, Creased Armor, Creature Puppet).",
      "Drag the Subdiv Level buttons from L0 (rough block) to L2 or L3 (ultra-smooth).",
      "Move the 'Puppet / Joint Bend' slider to see how smooth joints bend without collapsing.",
      "Switch to 'Zebra Stripes' shading — clean smooth stripes mean great 3D quality!",
    ],
    stepsAr: [
      "افتح «أسطح التقسيم» واختر قالباً جاهزاً (تمثال رأس، مفصل ذراع، درع كتف، دمية كائن).",
      "اضغط على مستويات التقسيم من L0 (خشن) إلى L2 أو L3 (ناعم جداً).",
      "حرّك شريط «انحناء المفصل» لترى كيف ينثني المجسم بنعومة مع الحفاظ على حجمه.",
      "جرّب وضع «انعكاس حمار وحشي» — الخطوط المتناسقة تعني جودة هندسية ممتازة!",
    ],
    tipEn: "Avoid red 6+ valence dots near elbows or shoulders; cyan (3) and amber (5) dots are normal when placed carefully.",
    tipAr: "حاول تجنب النقاط الحمراء (6+ حواف) عند مناطق الانحناء؛ النقاط السماوية والعنبرية طبيعية تماماً عند وضعها بمكان صحيح.",
    studioTarget: "subdiv",
    buttonEn: "Open Subdiv Studio",
    buttonAr: "جرّب أسطح التقسيم",
  },
  {
    id: "megalights",
    image: imgMegaLights,
    badgeEn: "LIGHTING",
    badgeAr: "الإضاءة السينمائية",
    titleEn: "5. MegaLights Direct Lighting",
    titleAr: "5. إضاءة MegaLights السينمائية",
    analogyEn: "Lighting is like painting with flashlights: a warm light from the front makes objects inviting, and a cool blue rim light from behind separates them from the dark.",
    analogyAr: "الإضاءة مثل الرسم بالمصابيح: ضوء دافئ من الأمام يبرز الملامح، وضوء أزرق بارد من الخلف يفصل الشخصية عن الخلفية ويمنحها عمقاً سينمائياً.",
    whatItDoesEn: "Simulates dozens of overlapping spot, point, and neon area lights smoothly in one pass with diagnostic heatmaps.",
    whatItDoesAr: "يحاكي عشرات الأضواء المتداخلة (الكشافات وشرائط النيون) بسلاسة مع خريطة حرارية لمتابعة أداء الإضاءة.",
    stepsEn: [
      "Open 'MegaLights' from the top bar and pick an indoor or architectural lighting setup.",
      "Toggle individual lights or adjust colors (warm amber key + cool cyan rim is a classic movie combo).",
      "Turn on the Complexity Heatmap view to check where too many lights overlap.",
      "Capture your lit frame directly onto the Canvas to combine with Restyle or Video.",
    ],
    stepsAr: [
      "افتح «إضاءة MegaLights» من الشريط العلوي واختر مشهداً معمارياً جاهزاً.",
      "تحكم في الأضواء وألوانها (ضوء دافئ أساسي + ضوء أزرق خلفي هو سر المظهر السينمائي).",
      "فعّل خريطة التعقيد الحرارية لمعرفة أماكن تداخل الأضواء بكثرة.",
      "التقط النتيجة وأرسلها إلى اللوحة الرئيسية لإضافتها في مسار عملك.",
    ],
    tipEn: "Less is more! Two contrasting lights (warm vs cool) beat ten flat white lights every time.",
    tipAr: "القاعدة الذهبية: ضوءان متباينان (دافئ مقابل بارد) أجمل بكثير من عشرة أضواء بيضاء عادية!",
    studioTarget: "megalights",
    buttonEn: "Open MegaLights",
    buttonAr: "جرّب MegaLights",
  },
  {
    id: "games",
    image: imgPartyGames,
    badgeEn: "CARTOON GAMES",
    badgeAr: "الألعاب الكرتونية",
    titleEn: "6. Party Games & Toon Snaps",
    titleAr: "6. ألعاب الكرتون وعالم Toon Snaps",
    analogyEn: "Think of it like building your own digital playground with LEGO blocks, bouncy hammers, and cheerful AI characters — then sending a playable link to friends!",
    analogyAr: "تخيّل أنك تبني ملعبك الرقمي الخاص من المكعبات والمنصات والمطارق المتحركة وشخصيات كرتونية ذكية — ثم تصدّر اللعبة جاهزة للعب فوراً!",
    whatItDoesEn: "Lets you play and customize 4 cartoon party games (including endless obstacle races), add custom challenge levels, and export Web HTML5, Desktop, or API bundles.",
    whatItDoesAr: "يتيح لك اللعب والتعديل على 4 ألعاب كرتون جماعية (مع سباق عقبات لانهائي)، وإضافة مراحل تحديات مخصصة، وتصدير اللعبة للويب وسطح المكتب والـ API.",
    stepsEn: [
      "Open 'Party Games' from the top bar and pick Bean Dash (obstacle race) or any of the 4 game modes.",
      "Use the Level Builder to add, duplicate, or customize stages (hammers, moving walls, falling tiles, speed).",
      "Click Play to test your course right inside the browser.",
      "Open Export Center to download a standalone Web (.html) game or Desktop (.zip) bundle.",
    ],
    stepsAr: [
      "افتح «ألعاب كرتون» من الشريط العلوي واختر لعبة سباق العقبات Bean Dash أو أي نمط آخر.",
      "استخدم محرر المستويات لإضافة مراحل مخصصة وتغيير العقبات والسرعة والبلاط المتساقط.",
      "اضغط تشغيل لاختبار لعبتك مباشرة داخل المتصفح.",
      "افتح مركز التصدير لتحميل لعبة ويب مستقلة (HTML) أو حزمة سطح مكتب (ZIP).",
    ],
    tipEn: "Pair 'Toon Snaps' first to brainstorm colorful characters and props before building your game stages.",
    tipAr: "ابدأ بـ «كرتون 2D/3D» لابتكار شخصيات ومجسمات ملونة قبل بناء مراحل لعبتك.",
    studioTarget: "party_games",
    buttonEn: "Open Party Games",
    buttonAr: "افتح ألعاب الكرتون",
  },
];

export const BEGINNER_GLOSSARY: GlossaryEntry[] = [
  {
    term: "Node (عقدة)",
    simpleEn: "A single step card on your workspace board (like a photo, a prompt, or a 3D capture).",
    simpleAr: "بطاقة تمثل خطوة واحدة في اللوحة الرئيسية (مثل صورة أو فكرة أو لقطة ثلاثية الأبعاد).",
    exampleEn: "Capture Node → AI Restyle Node → Video Node.",
    exampleAr: "عقدة التقاط ← عقدة إعادة تصميم ← عقدة فيديو.",
  },
  {
    term: "Quad (وجه رباعي)",
    simpleEn: "A flat 4-sided square patch on a 3D model. Artists love quads because they bend cleanly.",
    simpleAr: "مربع صغير مكوّن من 4 أضلاع يشكل سطح المجسم ثلاثي الأبعاد؛ يفضله المحترفون لأنه ينثني بسلاسة.",
    exampleEn: "Used in Pixar/Unreal character faces and joints.",
    exampleAr: "يستخدم في وجوه ومفاصل الشخصيات السينمائية.",
  },
  {
    term: "Subdivision (التقسيم الفرعي)",
    simpleEn: "Automatically splitting each big square into 4 smaller smoother squares so blocky models turn silky smooth.",
    simpleAr: "عملية تلقائية تقسّم كل مربع كبير إلى 4 مربعات أصغر وأنعم، فيتحول المجسم الخشن إلى شكل ناعم.",
    exampleEn: "Level 0 = blocky cage, Level 3 = film-smooth surface.",
    exampleAr: "المستوى 0 = قفص خشن، المستوى 3 = سطح ناعم كالأفلام.",
  },
  {
    term: "Pole (قطب)",
    simpleEn: "A corner point where 3, 5, or more edges meet instead of the usual 4.",
    simpleAr: "نقطة التقاء في الشبكة تجتمع عندها 3 أو 5 أو أكثر من الخطوط بدلاً من 4 خطوط معتادة.",
    exampleEn: "Cyan (3) and Amber (5) poles help redirect curved loops.",
    exampleAr: "الأقطاب السماوية والعنبرية تساعد في توجيه انحناءات الوجه والجسم.",
  },
  {
    term: "Crease (ثنية حادة)",
    simpleEn: "Tells the smoothing engine to keep one specific edge sharp (like armor trim or a sword blade).",
    simpleAr: "إعداد يخبر البرنامج بإبقاء حافة محددة حادة حتى بعد تنعيم بقية المجسم (مثل حافة درع أو سيف).",
    exampleEn: "Try Crease Scale 2.0 on the Armor Crest preset.",
    exampleAr: "جرّب قيمة 2.0 على قالب درع الكتف.",
  },
  {
    term: "MatCap / Zebra (فحص الانعكاس)",
    simpleEn: "Special black-and-white striped lighting used to spot tiny bumps or pinches on a 3D surface.",
    simpleAr: "إضاءة مخططة بالأبيض والأسود تُستخدم لاكتشاف أي تعرجات أو أخطاء خفية في نعومة السطح.",
    exampleEn: "Smooth curving lines = clean model!",
    exampleAr: "خطوط منحنية نظيفة = مجسم ممتاز!",
  },
  {
    term: "PCG (التوليد الإجرائي)",
    simpleEn: "Procedural Content Generation: letting smart rules build whole cities, trees, and roads automatically.",
    simpleAr: "بناء عوالم كاملة (مدن، شوارع، أشجار، مبانٍ) تلقائياً باستخدام قواعد ذكية بدلاً من الرسم اليدوي.",
    exampleEn: "Click 'Random Seed' in PCG Cities for a new city in 1 second.",
    exampleAr: "اضغط «توليد عشوائي» في مدن إجرائية لبناء مدينة جديدة في ثانية!",
  },
  {
    term: "Seed (البذرة العشوائية)",
    simpleEn: "A lucky number that controls a random layout. Same number = exact same city every single time!",
    simpleAr: "رقم سري يتحكم في النتيجة العشوائية؛ نفس الرقم يعطيك نفس المدينة بالضبط في كل مرة!",
    exampleEn: "Seed #202604 always regenerates your favorite layout.",
    exampleAr: "البذرة #202604 تعيد لك تصميمك المفضل دائماً.",
  },
  {
    term: "3D Previz (المعاينة المسبقة)",
    simpleEn: "A fast rough 3D movie rehearsal using colored mannequins to test camera moves cheaply.",
    simpleAr: "بروفة سريعة للمشهد السينمائي باستخدام مجسمات ملونة بسيطة لضبط حركة الكاميرا قبل إنتاج الفيديو النهائي.",
    exampleEn: "Saves lots of time and AI video generation credits.",
    exampleAr: "يوفر الكثير من الوقت وتجارب التوليد العشوائية.",
  },
  {
    term: "Depth Pass (خريطة العمق)",
    simpleEn: "A black-and-white map where close objects are bright and far objects are dark.",
    simpleAr: "صورة أبيض وأسود تكون فيها الأشياء القريبة مضيئة والبعيدة مظلمة ليفهم الحاسوب بُعد كل عنصر.",
    exampleEn: "Select 'Depth Pass' inside 3D Previz.",
    exampleAr: "اختر «خريطة العمق» داخل استوديو معاينة 3D.",
  },
  {
    term: "Focal Length (العدسة mm)",
    simpleEn: "Controls zoom feel: 18–24mm looks huge and epic; 50–85mm feels close and cinematic.",
    simpleAr: "يحدد اتساع العدسة: 18–24mm تُظهر المشهد واسعاً وملحمياً، و50–85mm تعطي تركيزاً سينمائياً قريباً.",
    exampleEn: "24mm for Drone Dives, 50mm for Café Dialogues.",
    exampleAr: "24mm للقطات الدرون، و50mm لمشاهد الحوار.",
  },
  {
    term: "Pipeline Flow (مسار العمل)",
    simpleEn: "A step-by-step recipe connecting several studios together to create one big finished project.",
    simpleAr: "سلسلة خطوات جاهزة تربط عدة استوديوهات معاً لإخراج مشروع ضخم ومتكامل بسهولة.",
    exampleEn: "PCG City → MegaLights → Previz → Video Reel.",
    exampleAr: "مدينة إجرائية ← MegaLights ← معاينة 3D ← فيديو.",
  },
];

export const WORKED_EXAMPLES: WorkedExample[] = [
  {
    id: "ex-first-movie",
    difficulty: "beginner",
    image: imgPreviz,
    titleEn: "Your First 5-Second Action Movie Shot",
    titleAr: "أول لقطة فيلم أكشن مدتها 5 ثوانٍ",
    timeEn: "3 min",
    timeAr: "3 دقائق",
    resultEn: "Downloadable WebM camera animation + ready AI video prompt",
    resultAr: "فيديو WebM لحركة الكاميرا + موجه AI جاهز للنسخ",
    stepsEn: [
      "Click '3D Previz' in the top bar.",
      "Pick 'Alleyway Chase' from the left list.",
      "Click 'Through Lens' at the top and choose '2.39:1' for cinema black bars.",
      "Press 'Record WebM' to automatically record and download your clip.",
    ],
    stepsAr: [
      "اضغط زر «معاينة 3D» في الشريط العلوي.",
      "اختر مشهد «مطاردة في زقاق» من القائمة اليسرى.",
      "اضغط «من عدسة الكاميرا» واختر نسبة العرض 2.39:1 للشريط السينمائي.",
      "اضغط «تسجيل WebM» ليتم تسجيل وتحميل مقطعك تلقائياً.",
    ],
    launchTarget: "previz",
  },
  {
    id: "ex-neon-city",
    difficulty: "beginner",
    image: imgCity,
    titleEn: "Build a Nighttime Neon City & Export 3D",
    titleAr: "بناء مدينة نيون ليلية وتصديرها 3D",
    timeEn: "2 min",
    timeAr: "دقيقتان",
    resultEn: "Custom 3D city OBJ mesh + glowing night skyline shot",
    resultAr: "مجسم مدينة 3D بصيغة OBJ + لقطة ليلية متوهجة",
    stepsEn: [
      "Open 'PCG Cities' and select 'Neon Megablock'.",
      "Switch Time of Day to 'Night' and turn on 'Animate spline traffic'.",
      "Click 'Random Seed' twice until you love the skyline shape.",
      "Click 'Export City Mesh (.obj)' or 'Capture' to save it to the Canvas.",
    ],
    stepsAr: [
      "افتح «مدن إجرائية» واختر نمط «مدينة نيون مستقبلية».",
      "بدّل وقت اليوم إلى «ليل» وفعّل «حركة المرور على المسارات».",
      "اضغط «توليد عشوائي» مرتين حتى يعجبك توزيع الأبراج.",
      "اضغط «تصدير مجسم المدينة (.OBJ)» أو «التقاط للمشهد» لحفظها في اللوحة.",
    ],
    launchTarget: "city",
  },
  {
    id: "ex-smooth-character",
    difficulty: "intermediate",
    image: imgSubdiv,
    titleEn: "Test a Smooth Character Joint Like a Film Studio",
    titleAr: "اختبار انحناء مفصل شخصية بجودة الأفلام",
    timeEn: "4 min",
    timeAr: "4 دقائق",
    resultEn: "Audited L2 OBJ character limb + Subdiv Info JSON report",
    resultAr: "مجسم مفصل ناعم L2 + تقرير طوبولوجيا JSON",
    stepsEn: [
      "Open 'Subdiv Studio' and select 'Muscle Arm Joint'.",
      "Compare Level L0 (boxy) vs Level L2 (smooth).",
      "Drag 'Puppet / Joint Bend' to +45° and toggle 'Preserve volume on bend'.",
      "Switch to 'Zebra Stripes' to inspect clean highlight flow across the bend.",
    ],
    stepsAr: [
      "افتح «أسطح التقسيم» واختر قالب «مفصل ذراع عضلي».",
      "قارن بين المستوى L0 (خشن) والمستوى L2 (ناعم).",
      "حرّك شريط «انحناء المفصل» إلى 45° وجرّب خيار الحفاظ على الحجم.",
      "انتقل إلى وضع «انعكاس حمار وحشي» للتأكد من نعومة الخطوط على السطح.",
    ],
    launchTarget: "subdiv",
  },
  {
    id: "ex-mini-game",
    difficulty: "intermediate",
    image: imgPartyGames,
    titleEn: "Create & Export Your Own Obstacle Race Game",
    titleAr: "صنع وتصدير لعبة سباق عقبات خاصة بك",
    timeEn: "5 min",
    timeAr: "5 دقائق",
    resultEn: "Playable offline HTML5 game ready to share anywhere",
    resultAr: "لعبة HTML5 كاملة تعمل بدون إنترنت ويمكن مشاركتها",
    stepsEn: [
      "Open 'Party Games' and select the obstacle race mode.",
      "Add 2 custom stages in the Level Builder and toggle falling tiles.",
      "Test your jumps right inside the interactive viewport.",
      "Open Export Center and download the standalone Web HTML file.",
    ],
    stepsAr: [
      "افتح «ألعاب كرتون» واختر نمط سباق العقبات.",
      "أضف مرحلتين جديدتين في محرر المستويات وفعّل البلاط المتساقط.",
      "اختبر القفز والتحديات مباشرة داخل النافذة.",
      "افتح مركز التصدير وحمّل نسخة الويب المستقلة HTML.",
    ],
    launchTarget: "party_games",
  },
];

export const TRAINING_SIM_MISSIONS: TrainingSimMission[] = [
  {
    id: "sim-previz",
    image: imgPreviz,
    titleEn: "Mission 1: Direct Your First AI Movie Shot",
    titleAr: "المهمة 1: أخرج أول لقطة فيلم بالذكاء الاصطناعي",
    goalEn: "Learn how to lock camera angles before spending AI video credits.",
    goalAr: "تعلّم كيف تضبط زاوية وحركة الكاميرا قبل توليد الفيديو النهائي.",
    rewardEn: "Previz Director Badge",
    rewardAr: "وسام مخرج المعاينة",
    studioTarget: "previz",
    steps: [
      {
        id: "p1",
        promptEn: "You want an AI video model to film a character running down an alley without messing up direction. What should you do FIRST?",
        promptAr: "تريد من الذكاء الاصطناعي توليد فيديو لبطل يركض داخل زقاق دون أن يضيع اتجاه الحركة. ما الخطوة الأولى الأفضل؟",
        hintEn: "Simple color-coded 3D blocks guide AI models much better than pure text.",
        hintAr: "المجسمات الملونة البسيطة توجّه نماذج الفيديو بدقة أعلى بكثير من النص وحده.",
        options: [
          {
            id: "a",
            labelEn: "Keep guessing with longer text prompts",
            labelAr: "الاستمرار في كتابة نصوص طويلة بالتخمين",
            correct: false,
            feedbackEn: "Pure text struggles with exact camera tracks and wastes credits. Try blocking in 3D first!",
            feedbackAr: "النص وحده يصعب عليه ضبط مسار الكاميرا بدقة. الأفضل التخطيط ثلاثي الأبعاد أولاً!",
          },
          {
            id: "b",
            labelEn: "Build a Color-Coded 3D Graybox Previz",
            labelAr: "بناء معاينة Graybox ملونة في استوديو معاينة 3D",
            correct: true,
            feedbackEn: "Spot on! Color-coded mannequins lock framing, timing, and eyelines before video generation.",
            feedbackAr: "أحسنت! الشخصيات الملونة تثبّت التكوين والتوقيت واتجاه النظر قبل توليد الفيديو.",
          },
        ],
      },
      {
        id: "p2",
        promptEn: "You want an epic, huge-feeling chase scene through tall walls. Which lens focal length fits best?",
        promptAr: "تريد مشهداً واسعاً ومليئاً بالإثارة بين الجدران العالية. أي عدسة أنسب؟",
        hintEn: "Lower millimeter numbers mean a wider view!",
        hintAr: "الأرقام الأقل (mm) تعني زاوية رؤية أوسع!",
        options: [
          {
            id: "a",
            labelEn: "24mm Wide Lens",
            labelAr: "عدسة واسعة 24mm",
            correct: true,
            feedbackEn: "Correct! 24mm exaggerates speed and scale, making chases feel cinematic and intense.",
            feedbackAr: "صحيح! عدسة 24mm تُبرز السرعة والضخامة وتجعل المطاردة أكثر حماساً.",
          },
          {
            id: "b",
            labelEn: "85mm Portrait Telephoto",
            labelAr: "عدسة بورتريه ضيقة 85mm",
            correct: false,
            feedbackEn: "85mm zooms in tightly — great for emotional close-ups, not wide alley chases.",
            feedbackAr: "عدسة 85mm قريبة جداً ومناسبة للملامح والحوار، لا للمطاردات الواسعة.",
          },
        ],
      },
      {
        id: "p3",
        promptEn: "Which render pass tells an AI tool exactly which objects are close vs far away?",
        promptAr: "أي طبقة عرض تخبر الذكاء الاصطناعي بدقة ما القريب وما البعيد في المشهد؟",
        hintEn: "It turns distance into bright white (near) and dark black (far).",
        hintAr: "تحوّل المسافة إلى أبيض مضيء (قريب) وأسود داكن (بعيد).",
        options: [
          {
            id: "a",
            labelEn: "Depth Pass",
            labelAr: "خريطة العمق (Depth Pass)",
            correct: true,
            feedbackEn: "Perfect! Depth maps lock 3D perspective cleanly in video-to-video pipelines.",
            feedbackAr: "ممتاز! خريطة العمق تحفظ منظور المسافات بدقة أثناء تحويل الفيديو.",
          },
          {
            id: "b",
            labelEn: "Neutral Clay",
            labelAr: "الطين المحايد",
            correct: false,
            feedbackEn: "Clay shows lighting and shape nicely, while Depth Pass specifically encodes exact distance.",
            feedbackAr: "الطين يظهر الشكل والضوء، أما خريطة العمق فتُشفّر المسافات الحقيقية.",
          },
        ],
      },
    ],
  },
  {
    id: "sim-city",
    image: imgCity,
    titleEn: "Mission 2: Build a Balanced Procedural City",
    titleAr: "المهمة 2: بناء مدينة إجرائية متوازنة",
    goalEn: "Master PCG seeds, zoning, and lighting mood without manual modeling.",
    goalAr: "أتقن استخدام البذرة العشوائية وتقسيم المناطق والإضاءة بدون نمذجة يدوية.",
    rewardEn: "City Architect Badge",
    rewardAr: "وسام مهندس المدن",
    studioTarget: "city",
    steps: [
      {
        id: "c1",
        promptEn: "You found a city layout you LOVE and want to recreate the exact same streets tomorrow. What should you save?",
        promptAr: "أعجبك تصميم مدينة معين وتريد إعادة توليد نفس الشوارع تماماً غداً. ماذا تحفظ؟",
        hintEn: "It's the numeric recipe code shown next to Block & Road Params.",
        hintAr: "إنه الرقم السري الظاهر بجانب إعدادات المربعات والطرق.",
        options: [
          {
            id: "a",
            labelEn: "The Seed Number (e.g. #202604)",
            labelAr: "رقم البذرة العشوائية (Seed)",
            correct: true,
            feedbackEn: "Exactly! A deterministic Seed reproduces the identical blocks, lots, and towers every time.",
            feedbackAr: "بالضبط! نفس رقم البذرة يعيد توليد نفس المباني والشوارع في كل مرة.",
          },
          {
            id: "b",
            labelEn: "Only the Time of Day slider",
            labelAr: "إعداد وقت اليوم فقط",
            correct: false,
            feedbackEn: "Time of Day only changes lighting mood — the Seed controls the actual layout!",
            feedbackAr: "وقت اليوم يغيّر الإضاءة فقط، أما البذرة فهي التي تحفظ التخطيط نفسه!",
          },
        ],
      },
      {
        id: "c2",
        promptEn: "Which view mode helps a tech artist verify how many High-Rise vs Plaza lots were generated?",
        promptAr: "أي وضع عرض يساعدك على معرفة توزيع الأبراج مقابل الساحات والحدائق بالألوان؟",
        hintEn: "Look for the color-coded legend for HighRise, Commercial, Residential, Plaza.",
        hintAr: "يبحث عن الألوان المميزة لكل منطقة سكنية أو تجارية أو ساحة.",
        options: [
          {
            id: "a",
            labelEn: "District Zones View",
            labelAr: "وضع مناطق القطع (District Zones)",
            correct: true,
            feedbackEn: "Correct! District Zones immediately highlights lot usage across every block.",
            feedbackAr: "رائع! وضع مناطق القطع يوضح توزيع كل نوع من المباني والساحات فوراً.",
          },
          {
            id: "b",
            labelEn: "Night Lighting Only",
            labelAr: "وضع الليل فقط",
            correct: false,
            feedbackEn: "Night view looks dramatic, while District Zones reveals the exact lot zoning math.",
            feedbackAr: "وضع الليل يعطي جمالياً، أما مناطق القطع فيكشف التوزيع الهندسي الحقيقي.",
          },
        ],
      },
    ],
  },
  {
    id: "sim-subdiv",
    image: imgSubdiv,
    titleEn: "Mission 3: Character Topology Inspector",
    titleAr: "المهمة 3: فحص جودة مجسم شخصية",
    goalEn: "Understand why quads, smooth levels, and Zebra checks matter.",
    goalAr: "افهم أهمية المضلعات الرباعية والتقسيم الفرعي وفحص الانعكاس المخطط.",
    rewardEn: "Subdiv Artisan Badge",
    rewardAr: "وسام خبير الأسطح الناعمة",
    studioTarget: "subdiv",
    steps: [
      {
        id: "s1",
        promptEn: "To make a character bend naturally at the elbow, WHEN should the bend deformation happen?",
        promptAr: "لكي ينثني مفصل الذراع بشكل طبيعي وناعم، متى يجب تطبيق الانحناء؟",
        hintEn: "Deforming the simple cage first gives silky smooth results!",
        hintAr: "تعديل القفص البسيط أولاً يمنح انسيابية مذهلة!",
        options: [
          {
            id: "a",
            labelEn: "Bend the low-poly control cage BEFORE Catmull-Clark subdivision",
            labelAr: "ثني قفص التحكم البسيط قبل تطبيق التقسيم الناعم",
            correct: true,
            feedbackEn: "Yes! That's the secret used by film studios & Ozone Subdivs for silky-smooth joints.",
            feedbackAr: "ممتاز! هذا هو سر استوديوهات الأفلام للحصول على مفاصل ناعمة تماماً.",
          },
          {
            id: "b",
            labelEn: "Only on triangles after exporting",
            labelAr: "بعد تحويل المجسم إلى مثلثات وتصديره",
            correct: false,
            feedbackEn: "Working on high-res triangles is heavy and prone to pinching.",
            feedbackAr: "العمل على المثلثات الكثيفة ثقيل ويسبب انضغاطاً وتشوهات عند المفصل.",
          },
        ],
      },
      {
        id: "s2",
        promptEn: "Which shading mode instantly reveals tiny bumps or pinching near poles?",
        promptAr: "أي وضع فحص يكشف فوراً أي تعرّج أو انضغاط قرب نقاط التقاء الخطوط؟",
        hintEn: "It wraps crisp black-and-white stripes across the surface.",
        hintAr: "يعرض خطوطاً بيضاء وسوداء حادة على سطح المجسم.",
        options: [
          {
            id: "a",
            labelEn: "Zebra Stripes",
            labelAr: "انعكاس حمار وحشي (Zebra Stripes)",
            correct: true,
            feedbackEn: "Nailed it! Professionals always inspect curved character surfaces with Zebra stripes.",
            feedbackAr: "إجابة موفقة! المحترفون يعتمدون على خطوط Zebra لفحص انسيابية الأسطح.",
          },
          {
            id: "b",
            labelEn: "Solid Flat Gray",
            labelAr: "لون رمادي مسطح بدون تباين",
            correct: false,
            feedbackEn: "Flat shading hides subtle surface ripples that Zebra stripes instantly expose.",
            feedbackAr: "اللون المسطح يخفي التموجات الدقيقة التي تكشفها خطوط Zebra فوراً.",
          },
        ],
      },
    ],
  },
  {
    id: "sim-lighting",
    image: imgMegaLights,
    titleEn: "Mission 4: Cinematic Lighting & Pipeline Thinking",
    titleAr: "المهمة 4: الإضاءة السينمائية وربط مسار العمل",
    goalEn: "Learn classic warm/cool contrast and chaining studios together.",
    goalAr: "تعلّم تباين الألوان الدافئة والباردة وربط استوديوهات التطبيق معاً.",
    rewardEn: "Pipeline Master Badge",
    rewardAr: "وسام محترف مسارات العمل",
    studioTarget: "pipelines",
    steps: [
      {
        id: "l1",
        promptEn: "Which two-light combination separates a hero clearly from a dark background?",
        promptAr: "أي مزيج من ضوءين يفصل البطل بوضوح ويمنحه مظهراً سينمائياً؟",
        hintEn: "Opposite temperatures create instant depth!",
        hintAr: "تباين الحرارة (دافئ ضد بارد) يصنع عمقاً فورياً!",
        options: [
          {
            id: "a",
            labelEn: "Warm Amber Key + Cool Cyan Rim Light",
            labelAr: "ضوء أساسي دافئ + ضوء حواف أزرق بارد",
            correct: true,
            feedbackEn: "Classic Hollywood! Warm/cool contrast gives immediate depth and polish.",
            feedbackAr: "أسلوب هوليوود الكلاسيكي! التباين بين الدافئ والبارد يعطي عمقاً سينمائياً رائعاً.",
          },
          {
            id: "b",
            labelEn: "Five identical flat white lights everywhere",
            labelAr: "خمسة أضواء بيضاء متطابقة في كل مكان",
            correct: false,
            feedbackEn: "Equal flat lighting erases shadows and makes 3D scenes look boring.",
            feedbackAr: "الأضواء البيضاء المتساوية تمحو الظلال وتجعل المشهد مسطحاً بدون روح.",
          },
        ],
      },
      {
        id: "l2",
        promptEn: "Where can you deploy a complete multi-studio workflow as connected nodes in ONE click?",
        promptAr: "من أين يمكنك نشر سلسلة عمل كاملة من عدة استوديوهات كعقد مترابطة بنقرة واحدة؟",
        hintEn: "Look for the amber button in the top bar!",
        hintAr: "ابحث عن الزر العنبر في الشريط العلوي!",
        options: [
          {
            id: "a",
            labelEn: "Pipeline Flows Hub → 'Deploy to Canvas'",
            labelAr: "مركز مسارات العمل ← «نشر المسار في اللوحة»",
            correct: true,
            feedbackEn: "Bravo! Pipeline Flows connects all studios and puts the whole blueprint right on your Canvas.",
            feedbackAr: "رائع جداً! مسارات العمل تربط جميع الأدوات وتضع لك المخطط كاملاً داخل اللوحة.",
          },
          {
            id: "b",
            labelEn: "Manually taking screenshots with your phone",
            labelAr: "تصوير الشاشة يدوياً بالهاتف",
            correct: false,
            feedbackEn: "No need! Pipeline Flows builds real wired nodes automatically in one click.",
            feedbackAr: "لا داعي لذلك! مسارات العمل تنشئ العقد والأسلاك تلقائياً بنقرة واحدة.",
          },
        ],
      },
    ],
  },
];
