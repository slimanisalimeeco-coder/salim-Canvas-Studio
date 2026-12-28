import type { OpusIconKind } from "./opusExplainerIcons";
import type { OpusStoryObject } from "./opusExplainerTypes";

export type OpusLibraryCategoryId =
  | "vegetables"
  | "fruits"
  | "foods"
  | "human_body"
  | "professions_tools"
  | "places_realestate"
  | "vehicles"
  | "flags_capitals";

export interface OpusLibraryItem {
  id: string;
  category: OpusLibraryCategoryId;
  ar: string;
  en: string;
  subtitleAr?: string;
  subtitleEn?: string;
  icon: OpusIconKind;
  flagCode?: string;
  colorHex: string;
  accentHex?: string;
  keywords: string[];
}

export interface OpusLibraryCategoryMeta {
  id: OpusLibraryCategoryId;
  ar: string;
  en: string;
  badgeColor: string;
}

export const OPUS_LIBRARY_CATEGORIES: OpusLibraryCategoryMeta[] = [
  { id: "flags_capitals", ar: "الأعلام الوطنية والعواصم", en: "Flags & Capitals", badgeColor: "#2B5B84" },
  { id: "vegetables", ar: "مكتبة الخضروات", en: "Vegetables", badgeColor: "#3A7D5B" },
  { id: "fruits", ar: "مكتبة الفواكه", en: "Fruits", badgeColor: "#D97757" },
  { id: "foods", ar: "المأكولات والمشروبات", en: "Foods & Drinks", badgeColor: "#C58B2A" },
  { id: "human_body", ar: "جسم الإنسان والأعضاء", en: "Human Body & Anatomy", badgeColor: "#C94A4A" },
  { id: "professions_tools", ar: "الحرف والمهن والأدوات", en: "Professions, Crafts & Tools", badgeColor: "#5C6BC0" },
  { id: "places_realestate", ar: "الأماكن والعقارات والمباني", en: "Places & Real Estate", badgeColor: "#2F6F5E" },
  { id: "vehicles", ar: "السيارات ووسائل النقل", en: "Cars & Vehicles", badgeColor: "#3F51B5" },
];

export const OPUS_DOMAIN_LIBRARY_ITEMS: OpusLibraryItem[] = [
  // ================= VEGETABLES (18) =================
  { id: "veg-tomato", category: "vegetables", ar: "طماطم", en: "Tomato", icon: "leaf", colorHex: "#DC2626", accentHex: "#16A34A", keywords: ["طماطم", "بندورة", "tomato"] },
  { id: "veg-carrot", category: "vegetables", ar: "جزر", en: "Carrot", icon: "wheat", colorHex: "#EA580C", accentHex: "#15803D", keywords: ["جزر", "carrot"] },
  { id: "veg-potato", category: "vegetables", ar: "بطاطس", en: "Potato", icon: "wheat", colorHex: "#B45309", accentHex: "#FDE68A", keywords: ["بطاطس", "بطاطا", "potato"] },
  { id: "veg-cucumber", category: "vegetables", ar: "خيار", en: "Cucumber", icon: "leaf", colorHex: "#15803D", accentHex: "#86EFAC", keywords: ["خيار", "cucumber"] },
  { id: "veg-onion", category: "vegetables", ar: "بصل", en: "Onion", icon: "leaf", colorHex: "#9333EA", accentHex: "#F3E8FF", keywords: ["بصل", "onion"] },
  { id: "veg-pepper", category: "vegetables", ar: "فلفل حلو", en: "Bell Pepper", icon: "leaf", colorHex: "#EAB308", accentHex: "#15803D", keywords: ["فلفل", "bell pepper", "pepper"] },
  { id: "veg-eggplant", category: "vegetables", ar: "باذنجان", en: "Eggplant", icon: "leaf", colorHex: "#581C87", accentHex: "#166534", keywords: ["باذنجان", "eggplant"] },
  { id: "veg-broccoli", category: "vegetables", ar: "بروكلي", en: "Broccoli", icon: "leaf", colorHex: "#166534", accentHex: "#4ADE80", keywords: ["بروكلي", "broccoli"] },
  { id: "veg-corn", category: "vegetables", ar: "ذرة", en: "Sweet Corn", icon: "wheat", colorHex: "#FACC15", accentHex: "#16A34A", keywords: ["ذرة", "corn"] },
  { id: "veg-olive", category: "vegetables", ar: "زيتون", en: "Olive", icon: "leaf", colorHex: "#4D7C0F", accentHex: "#84CC16", keywords: ["زيتون", "olive"] },
  { id: "veg-garlic", category: "vegetables", ar: "ثوم", en: "Garlic", icon: "leaf", colorHex: "#E5E7EB", accentHex: "#9CA3AF", keywords: ["ثوم", "garlic"] },
  { id: "veg-spinach", category: "vegetables", ar: "سبانخ", en: "Spinach", icon: "leaf", colorHex: "#166534", accentHex: "#22C55E", keywords: ["سبانخ", "spinach"] },
  { id: "veg-zucchini", category: "vegetables", ar: "كوسة", en: "Zucchini", icon: "leaf", colorHex: "#15803D", accentHex: "#BEF264", keywords: ["كوسة", "zucchini"] },
  { id: "veg-lettuce", category: "vegetables", ar: "خس", en: "Lettuce", icon: "leaf", colorHex: "#22C55E", accentHex: "#BBF7D0", keywords: ["خس", "lettuce"] },
  { id: "veg-pumpkin", category: "vegetables", ar: "قرع / يقطين", en: "Pumpkin", icon: "wheat", colorHex: "#EA580C", accentHex: "#15803D", keywords: ["قرع", "يقطين", "pumpkin"] },
  { id: "veg-peas", category: "vegetables", ar: "بازلاء", en: "Green Peas", icon: "leaf", colorHex: "#16A34A", accentHex: "#86EFAC", keywords: ["بازلاء", "جلبانة", "peas"] },
  { id: "veg-radish", category: "vegetables", ar: "فجل", en: "Radish", icon: "leaf", colorHex: "#E11D48", accentHex: "#22C55E", keywords: ["فجل", "radish"] },
  { id: "veg-cabbage", category: "vegetables", ar: "ملفوف / كرنب", en: "Cabbage", icon: "leaf", colorHex: "#16A34A", accentHex: "#DCFCE7", keywords: ["ملفوف", "كرنب", "cabbage"] },

  // ================= FRUITS (18) =================
  { id: "fruit-apple", category: "fruits", ar: "تفاح", en: "Apple", icon: "apple_fruit", colorHex: "#DC2626", accentHex: "#16A34A", keywords: ["تفاح", "تفاحة", "apple"] },
  { id: "fruit-banana", category: "fruits", ar: "موز", en: "Banana", icon: "leaf", colorHex: "#FACC15", accentHex: "#854D0E", keywords: ["موز", "banana"] },
  { id: "fruit-orange", category: "fruits", ar: "برتقال", en: "Orange", icon: "sun_energy", colorHex: "#F97316", accentHex: "#15803D", keywords: ["برتقال", "orange"] },
  { id: "fruit-grapes", category: "fruits", ar: "عنب", en: "Grapes", icon: "leaf", colorHex: "#7C3AED", accentHex: "#16A34A", keywords: ["عنب", "grapes"] },
  { id: "fruit-strawberry", category: "fruits", ar: "فراولة", en: "Strawberry", icon: "apple_fruit", colorHex: "#E11D48", accentHex: "#16A34A", keywords: ["فراولة", "strawberry"] },
  { id: "fruit-watermelon", category: "fruits", ar: "بطيخ", en: "Watermelon", icon: "apple_fruit", colorHex: "#EF4444", accentHex: "#15803D", keywords: ["بطيخ", "حبحب", "watermelon"] },
  { id: "fruit-lemon", category: "fruits", ar: "ليمون", en: "Lemon", icon: "sun_energy", colorHex: "#FDE047", accentHex: "#16A34A", keywords: ["ليمون", "lemon"] },
  { id: "fruit-dates", category: "fruits", ar: "تمر", en: "Dates", icon: "leaf", colorHex: "#78350F", accentHex: "#D97706", keywords: ["تمر", "بلح", "نخيل", "dates"] },
  { id: "fruit-pomegranate", category: "fruits", ar: "رمان", en: "Pomegranate", icon: "apple_fruit", colorHex: "#BE123C", accentHex: "#F43F5E", keywords: ["رمان", "pomegranate"] },
  { id: "fruit-mango", category: "fruits", ar: "مانجو", en: "Mango", icon: "apple_fruit", colorHex: "#F59E0B", accentHex: "#DC2626", keywords: ["مانجو", "mango"] },
  { id: "fruit-pineapple", category: "fruits", ar: "أناناس", en: "Pineapple", icon: "leaf", colorHex: "#EAB308", accentHex: "#15803D", keywords: ["أناناس", "pineapple"] },
  { id: "fruit-pear", category: "fruits", ar: "كمثرى / إجاص", en: "Pear", icon: "apple_fruit", colorHex: "#84CC16", accentHex: "#65A30D", keywords: ["كمثرى", "إجاص", "pear"] },
  { id: "fruit-peach", category: "fruits", ar: "خوخ / دراق", en: "Peach", icon: "apple_fruit", colorHex: "#FB7185", accentHex: "#F59E0B", keywords: ["خوخ", "دراق", "peach"] },
  { id: "fruit-cherry", category: "fruits", ar: "كرز", en: "Cherry", icon: "apple_fruit", colorHex: "#B91C1C", accentHex: "#16A34A", keywords: ["كرز", "cherry"] },
  { id: "fruit-fig", category: "fruits", ar: "تين", en: "Fig", icon: "apple_fruit", colorHex: "#6D28D9", accentHex: "#E11D48", keywords: ["تين", "fig"] },
  { id: "fruit-kiwi", category: "fruits", ar: "كيوي", en: "Kiwi", icon: "apple_fruit", colorHex: "#65A30D", accentHex: "#78350F", keywords: ["كيوي", "kiwi"] },
  { id: "fruit-avocado", category: "fruits", ar: "أفوكادو", en: "Avocado", icon: "apple_fruit", colorHex: "#166534", accentHex: "#854D0E", keywords: ["أفوكادو", "avocado"] },
  { id: "fruit-coconut", category: "fruits", ar: "جوز الهند", en: "Coconut", icon: "apple_fruit", colorHex: "#78350F", accentHex: "#F9FAFB", keywords: ["جوز الهند", "coconut"] },

  // ================= FOODS & DRINKS (18) =================
  { id: "food-bread", category: "foods", ar: "خبز", en: "Artisan Bread", icon: "utensils", colorHex: "#D97706", accentHex: "#FDE68A", keywords: ["خبز", "عيش", "bread"] },
  { id: "food-coffee", category: "foods", ar: "قهوة عربية / مختصة", en: "Coffee Cup", icon: "utensils", colorHex: "#78350F", accentHex: "#D97757", keywords: ["قهوة", "القهوة", "coffee"] },
  { id: "food-milk", category: "foods", ar: "حليب", en: "Fresh Milk", icon: "droplet", colorHex: "#2563EB", accentHex: "#F8FAFC", keywords: ["حليب", "لبن", "milk"] },
  { id: "food-honey", category: "foods", ar: "عسل نحل", en: "Pure Honey", icon: "droplet", colorHex: "#D97706", accentHex: "#FBBF24", keywords: ["عسل", "honey"] },
  { id: "food-fish", category: "foods", ar: "سمك", en: "Fresh Fish", icon: "utensils", colorHex: "#0284C7", accentHex: "#BAE6FD", keywords: ["سمك", "أسماك", "fish"] },
  { id: "food-meat", category: "foods", ar: "لحم مشوي", en: "Steak & Meat", icon: "utensils", colorHex: "#991B1B", accentHex: "#FCA5A5", keywords: ["لحم", "لحوم", "meat", "steak"] },
  { id: "food-cheese", category: "foods", ar: "جبن", en: "Cheese", icon: "utensils", colorHex: "#F59E0B", accentHex: "#FEF08A", keywords: ["جبن", "جبنة", "cheese"] },
  { id: "food-rice", category: "foods", ar: "أرز", en: "Rice Bowl", icon: "utensils", colorHex: "#64748B", accentHex: "#F1F5F9", keywords: ["أرز", "رز", "rice"] },
  { id: "food-soup", category: "foods", ar: "حساء ساخن", en: "Hot Soup", icon: "utensils", colorHex: "#EA580C", accentHex: "#FDBA74", keywords: ["حساء", "شوربة", "soup"] },
  { id: "food-egg", category: "foods", ar: "بيض", en: "Eggs", icon: "utensils", colorHex: "#D97706", accentHex: "#FEF9C3", keywords: ["بيض", "بيضة", "egg"] },
  { id: "food-tea", category: "foods", ar: "شاي بالنعناع", en: "Mint Tea", icon: "utensils", colorHex: "#B45309", accentHex: "#22C55E", keywords: ["شاي", "أتاي", "tea"] },
  { id: "food-olive-oil", category: "foods", ar: "زيت زيتون", en: "Olive Oil", icon: "droplet", colorHex: "#65A30D", accentHex: "#FEF08A", keywords: ["زيت زيتون", "زيت", "olive oil"] },
  { id: "food-cake", category: "foods", ar: "كعك وحلويات", en: "Cake & Pastry", icon: "utensils", colorHex: "#DB2777", accentHex: "#FDE68A", keywords: ["كعك", "كيك", "حلوى", "cake"] },
  { id: "food-pizza", category: "foods", ar: "بيتزا", en: "Pizza Slice", icon: "utensils", colorHex: "#DC2626", accentHex: "#FACC15", keywords: ["بيتزا", "pizza"] },
  { id: "food-pasta", category: "foods", ar: "معكرونة", en: "Pasta", icon: "utensils", colorHex: "#EAB308", accentHex: "#DC2626", keywords: ["معكرونة", "مكرونة", "pasta"] },
  { id: "food-juice", category: "foods", ar: "عصير طبيعي", en: "Fresh Juice", icon: "droplet", colorHex: "#EA580C", accentHex: "#FDE047", keywords: ["عصير", "juice"] },
  { id: "food-water", category: "foods", ar: "ماء نقي", en: "Pure Water", icon: "droplet", colorHex: "#0EA5E9", accentHex: "#BAE6FD", keywords: ["ماء", "مياه", "water"] },
  { id: "food-nuts", category: "foods", ar: "مكسرات", en: "Mixed Nuts", icon: "wheat", colorHex: "#92400E", accentHex: "#FDE68A", keywords: ["مكسرات", "لوز", "nuts"] },

  // ================= HUMAN BODY & ANATOMY (16) =================
  { id: "body-heart", category: "human_body", ar: "القلب والأوعية", en: "Human Heart", icon: "heart_pulse", colorHex: "#DC2626", accentHex: "#FCA5A5", keywords: ["قلب", "شريان", "نبض", "heart", "cardiac"] },
  { id: "body-brain", category: "human_body", ar: "الدماغ والأعصاب", en: "Human Brain", icon: "brain", colorHex: "#DB2777", accentHex: "#FBCFE8", keywords: ["دماغ", "مخ", "أعصاب", "brain"] },
  { id: "body-lungs", category: "human_body", ar: "الرئتان والتنفس", en: "Lungs & Respiratory", icon: "heart_pulse", colorHex: "#E11D48", accentHex: "#FDA4AF", keywords: ["رئة", "رئتان", "تنفس", "lungs"] },
  { id: "body-eye", category: "human_body", ar: "العين والإبصار", en: "Human Eye", icon: "search", colorHex: "#2563EB", accentHex: "#93C5FD", keywords: ["عين", "بصر", "شبكية", "eye", "vision"] },
  { id: "body-dna", category: "human_body", ar: "الحمض النووي DNA", en: "DNA & Genetics", icon: "dna", colorHex: "#4F46E5", accentHex: "#D97757", keywords: ["حمض نووي", "جينات", "dna", "gene"] },
  { id: "body-stomach", category: "human_body", ar: "المعدة والجهاز الهضمي", en: "Stomach & Digestion", icon: "heart_pulse", colorHex: "#EA580C", accentHex: "#FED7AA", keywords: ["معدة", "هضم", "stomach"] },
  { id: "body-skeleton", category: "human_body", ar: "الهيكل العظمي", en: "Bone & Skeleton", icon: "users", colorHex: "#475569", accentHex: "#E2E8F0", keywords: ["عظم", "عظام", "هيكل عظمي", "bone", "skeleton"] },
  { id: "body-cell", category: "human_body", ar: "الخلية الحية", en: "Biological Cell", icon: "microscope", colorHex: "#0D9488", accentHex: "#99F6E4", keywords: ["خلية", "خلايا", "cell"] },
  { id: "body-ear", category: "human_body", ar: "الأذن والسمع", en: "Ear & Hearing", icon: "microphone", colorHex: "#D97757", accentHex: "#FDE68A", keywords: ["أذن", "سمع", "ear"] },
  { id: "body-hand", category: "human_body", ar: "اليد والحركة", en: "Human Hand", icon: "users", colorHex: "#B45309", accentHex: "#FDE68A", keywords: ["يد", "أصابع", "hand"] },
  { id: "body-spine", category: "human_body", ar: "العمود الفقري", en: "Spinal Column", icon: "layers", colorHex: "#475569", accentHex: "#94A3B8", keywords: ["عمود فقري", "فقرات", "spine"] },
  { id: "body-liver", category: "human_body", ar: "الكبد", en: "Liver", icon: "heart_pulse", colorHex: "#9F1239", accentHex: "#FDA4AF", keywords: ["كبد", "liver"] },
  { id: "body-kidney", category: "human_body", ar: "الكليتان", en: "Kidneys", icon: "heart_pulse", colorHex: "#B91C1C", accentHex: "#FCA5A5", keywords: ["كلية", "كليتان", "kidney"] },
  { id: "body-blood", category: "human_body", ar: "خلايا الدم", en: "Blood Cells", icon: "droplet", colorHex: "#DC2626", accentHex: "#EF4444", keywords: ["دم", "كريات", "blood"] },
  { id: "body-muscle", category: "human_body", ar: "العضلات", en: "Muscular System", icon: "bolt", colorHex: "#BE123C", accentHex: "#FDA4AF", keywords: ["عضلة", "عضلات", "muscle"] },
  { id: "body-neuron", category: "human_body", ar: "الخلية العصبية", en: "Neuron", icon: "network_nodes", colorHex: "#2563EB", accentHex: "#D97757", keywords: ["عصبون", "خلية عصبية", "neuron"] },

  // ================= PROFESSIONS, CRAFTS & TOOLS (20) =================
  { id: "prof-doctor", category: "professions_tools", ar: "طبيب وسماعة طبية", en: "Doctor & Stethoscope", icon: "stethoscope", colorHex: "#0284C7", keywords: ["طبيب", "دكتور", "سماعة", "doctor"] },
  { id: "prof-scientist", category: "professions_tools", ar: "عالم ومجهر", en: "Scientist & Microscope", icon: "microscope", colorHex: "#4F46E5", keywords: ["عالم", "مجهر", "مختبر", "scientist", "microscope"] },
  { id: "prof-engineer", category: "professions_tools", ar: "مهندس ومفتاح ربط", en: "Engineer & Wrench", icon: "wrench", colorHex: "#EA580C", keywords: ["مهندس", "مفتاح ربط", "صيانة", "engineer", "wrench"] },
  { id: "prof-carpenter", category: "professions_tools", ar: "نجار ومطرقة", en: "Carpenter & Hammer", icon: "hammer", colorHex: "#92400E", keywords: ["نجار", "مطرقة", "خشب", "carpenter", "hammer"] },
  { id: "prof-developer", category: "professions_tools", ar: "مبرمج وحاسوب", en: "Software Engineer", icon: "code_brackets", colorHex: "#2563EB", keywords: ["مبرمج", "مطور", "كود", "developer", "programmer"] },
  { id: "prof-teacher", category: "professions_tools", ar: "معلم وأكاديمي", en: "Teacher & Professor", icon: "graduation_cap", colorHex: "#7C3AED", keywords: ["معلم", "أستاذ", "مدرس", "teacher", "professor"] },
  { id: "prof-chef", category: "professions_tools", ar: "طاهٍ ومطبخ", en: "Chef & Kitchen", icon: "utensils", colorHex: "#D97757", keywords: ["طاه", "شيف", "طباخ", "chef"] },
  { id: "prof-farmer", category: "professions_tools", ar: "مزارع وفلاح", en: "Farmer & Harvest", icon: "wheat", colorHex: "#15803D", keywords: ["مزارع", "فلاح", "زراعة", "farmer"] },
  { id: "prof-artist", category: "professions_tools", ar: "رسام وفنان تشكيلي", en: "Painter & Artist", icon: "palette", colorHex: "#DB2777", keywords: ["رسام", "فنان", "لوحة", "artist", "painter"] },
  { id: "prof-photographer", category: "professions_tools", ar: "مصور وكاميرا", en: "Photographer", icon: "camera", colorHex: "#334155", keywords: ["مصور", "كاميرا", "photographer"] },
  { id: "prof-lawyer", category: "professions_tools", ar: "محامٍ وقاضٍ", en: "Lawyer & Judge", icon: "gavel", colorHex: "#1E293B", keywords: ["محامي", "قاضي", "عدالة", "lawyer", "judge"] },
  { id: "prof-architect", category: "professions_tools", ar: "مهندس معماري", en: "Architect", icon: "compass", colorHex: "#0F766E", keywords: ["معماري", "هندسة معمارية", "architect"] },
  { id: "prof-pilot", category: "professions_tools", ar: "طيار مدني", en: "Pilot", icon: "plane", colorHex: "#1D4ED8", keywords: ["طيار", "pilot"] },
  { id: "prof-journalist", category: "professions_tools", ar: "صحفي وإعلامي", en: "Journalist", icon: "microphone", colorHex: "#B91C1C", keywords: ["صحفي", "إعلامي", "مذيع", "journalist"] },
  { id: "prof-chemist", category: "professions_tools", ar: "كيميائي ودورق", en: "Chemist & Flask", icon: "flask", colorHex: "#0D9488", keywords: ["كيميائي", "دورق", "chemist"] },
  { id: "prof-astronomer", category: "professions_tools", ar: "فلكي وتلسكوب", en: "Astronomer", icon: "rocket", colorHex: "#4338CA", keywords: ["فلكي", "تلسكوب", "مرصد", "astronomer"] },
  { id: "tool-screwdriver", category: "professions_tools", ar: "مفك ومعدات ورشة", en: "Screwdriver & Kit", icon: "wrench", colorHex: "#64748B", keywords: ["مفك", "أدوات", "عدة", "screwdriver", "tools"] },
  { id: "tool-compass", category: "professions_tools", ar: "فرجار هندسي", en: "Drafting Compass", icon: "compass", colorHex: "#2B5B84", keywords: ["فرجار", "مسطرة", "drafting"] },
  { id: "tool-gear", category: "professions_tools", ar: "ترس ميكانيكي", en: "Mechanical Gear", icon: "factory", colorHex: "#475569", keywords: ["ترس", "ميكانيك", "آلة", "gear", "machine"] },
  { id: "tool-paintbrush", category: "professions_tools", ar: "فرشاة رسم", en: "Paintbrush", icon: "palette", colorHex: "#D97757", keywords: ["فرشاة", "رسم", "brush"] },

  // ================= PLACES & REAL ESTATE (16) =================
  { id: "place-house", category: "places_realestate", ar: "منزل عائلي", en: "Family Home", icon: "home_building", colorHex: "#D97757", keywords: ["منزل", "بيت", "سكن", "house", "home"] },
  { id: "place-villa", category: "places_realestate", ar: "فيلا فاخرة وعقار", en: "Luxury Villa", icon: "home_building", colorHex: "#2F6F5E", keywords: ["فيلا", "عقار", "عقارات", "villa", "real estate"] },
  { id: "place-skyscraper", category: "places_realestate", ar: "ناطحة سحاب وبرج", en: "Skyscraper Tower", icon: "city_skyline", colorHex: "#2B5B84", keywords: ["ناطحة سحاب", "برج", "عمارة", "skyscraper", "tower"] },
  { id: "place-apartment", category: "places_realestate", ar: "مجمع شقق سكنية", en: "Residential Complex", icon: "city_skyline", colorHex: "#6366F1", keywords: ["شقة", "شقق", "عمارات", "apartment"] },
  { id: "place-mosque", category: "places_realestate", ar: "مسجد وقبة", en: "Mosque Dome", icon: "home_building", colorHex: "#15803D", keywords: ["مسجد", "جامع", "مئذنة", "mosque"] },
  { id: "place-school", category: "places_realestate", ar: "مدرسة", en: "School Building", icon: "graduation_cap", colorHex: "#D97706", keywords: ["مدرسة", "فصل", "school"] },
  { id: "place-university", category: "places_realestate", ar: "حرم جامعي", en: "University Campus", icon: "bank", colorHex: "#1D4ED8", keywords: ["جامعة", "كلية", "university", "campus"] },
  { id: "place-hospital", category: "places_realestate", ar: "مستشفى حديث", en: "Modern Hospital", icon: "heart_pulse", colorHex: "#DC2626", keywords: ["مستشفى", "عيادة", "hospital"] },
  { id: "place-factory", category: "places_realestate", ar: "منشأة صناعية", en: "Industrial Plant", icon: "factory", colorHex: "#475569", keywords: ["مصنع", "منطقة صناعية", "factory"] },
  { id: "place-castle", category: "places_realestate", ar: "قلعة تاريخية", en: "Historic Fortress", icon: "home_building", colorHex: "#92400E", keywords: ["قلعة", "حصن", "قصر", "castle", "fortress"] },
  { id: "place-library", category: "places_realestate", ar: "مكتبة عامة", en: "Public Library", icon: "book", colorHex: "#7C3AED", keywords: ["مكتبة", "library"] },
  { id: "place-museum", category: "places_realestate", ar: "متحف", en: "Museum", icon: "bank", colorHex: "#B45309", keywords: ["متحف", "آثار", "museum"] },
  { id: "place-mountain", category: "places_realestate", ar: "جبال ومرتفعات", en: "Mountains", icon: "mountain", colorHex: "#475569", keywords: ["جبل", "جبال", "mountain"] },
  { id: "place-sea", category: "places_realestate", ar: "بحر وشاطئ", en: "Ocean & Coast", icon: "droplet", colorHex: "#0284C7", keywords: ["بحر", "محيط", "شاطئ", "sea", "ocean", "beach"] },
  { id: "place-desert", category: "places_realestate", ar: "صحراء وكثبان", en: "Desert Dunes", icon: "sun_energy", colorHex: "#D97706", keywords: ["صحراء", "رمال", "كثبان", "desert"] },
  { id: "place-forest", category: "places_realestate", ar: "غابة وحديقة", en: "Forest & Park", icon: "leaf", colorHex: "#15803D", keywords: ["غابة", "حديقة", "أشجار", "forest", "park"] },

  // ================= CARS & VEHICLES (14) =================
  { id: "veh-car", category: "vehicles", ar: "سيارة سيدان", en: "Sedan Car", icon: "car_sedan", colorHex: "#2563EB", accentHex: "#1E293B", keywords: ["سيارة", "سيارات", "سيدان", "car", "sedan"] },
  { id: "veh-sportscar", category: "vehicles", ar: "سيارة رياضية سريعة", en: "Sports Car", icon: "car_sedan", colorHex: "#DC2626", accentHex: "#FACC15", keywords: ["سيارة رياضية", "سباق", "sports car", "racing"] },
  { id: "veh-ev", category: "vehicles", ar: "سيارة كهربائية", en: "Electric Vehicle (EV)", icon: "bolt", colorHex: "#10B981", accentHex: "#065F46", keywords: ["سيارة كهربائية", "شحن كهربائي", "electric car", "ev"] },
  { id: "veh-suv", category: "vehicles", ar: "سيارة دفع رباعي", en: "SUV 4x4", icon: "car_sedan", colorHex: "#475569", accentHex: "#D97757", keywords: ["دفع رباعي", "suv", "جيب"] },
  { id: "veh-truck", category: "vehicles", ar: "شاحنة نقل وبضائع", en: "Cargo Truck", icon: "car_sedan", colorHex: "#EA580C", accentHex: "#334155", keywords: ["شاحنة", "لوجستيات", "truck", "cargo"] },
  { id: "veh-bus", category: "vehicles", ar: "حافلة ركاب", en: "City Bus", icon: "car_sedan", colorHex: "#D97706", accentHex: "#1E293B", keywords: ["حافلة", "باص", "bus"] },
  { id: "veh-train", category: "vehicles", ar: "قطار فائق السرعة", en: "High-Speed Train", icon: "train", colorHex: "#1D4ED8", accentHex: "#93C5FD", keywords: ["قطار", "مترو", "سكة", "train"] },
  { id: "veh-plane", category: "vehicles", ar: "طائرة ركاب", en: "Airliner Plane", icon: "plane", colorHex: "#0284C7", accentHex: "#E0F2FE", keywords: ["طائرة", "طيران", "مطار", "plane", "aircraft"] },
  { id: "veh-ship", category: "vehicles", ar: "سفينة وناقلة بحرية", en: "Ocean Ship", icon: "ship", colorHex: "#0369A1", accentHex: "#D97757", keywords: ["سفينة", "قارب", "باخرة", "ship", "boat"] },
  { id: "veh-rocket", category: "vehicles", ar: "مركبة فضاء وصاروخ", en: "Space Rocket", icon: "rocket", colorHex: "#D97757", accentHex: "#1E293B", keywords: ["صاروخ", "مركبة فضائية", "spacecraft", "rocket"] },
  { id: "veh-bicycle", category: "vehicles", ar: "دراجة هوائية", en: "Bicycle", icon: "car_sedan", colorHex: "#16A34A", accentHex: "#14532D", keywords: ["دراجة", "بسكليت", "bicycle", "bike"] },
  { id: "veh-motorcycle", category: "vehicles", ar: "دراجة نارية", en: "Motorcycle", icon: "bolt", colorHex: "#991B1B", accentHex: "#334155", keywords: ["دراجة نارية", "موتور", "motorcycle"] },
  { id: "veh-helicopter", category: "vehicles", ar: "طائرة مروحية", en: "Helicopter", icon: "plane", colorHex: "#0F766E", accentHex: "#CBD5E1", keywords: ["مروحية", "هليكوبتر", "helicopter"] },
  { id: "veh-submarine", category: "vehicles", ar: "غواصة أعماق", en: "Submarine", icon: "ship", colorHex: "#EAB308", accentHex: "#1E293B", keywords: ["غواصة", "submarine"] },

  // ================= NATIONAL FLAGS & CAPITALS (34) =================
  { id: "flag-sa", category: "flags_capitals", flagCode: "SA", ar: "السعودية", en: "Saudi Arabia", subtitleAr: "العاصمة: الرياض", subtitleEn: "Capital: Riyadh", icon: "flag_banner", colorHex: "#006C35", keywords: ["السعودية", "المملكة العربية السعودية", "الرياض", "saudi", "riyadh"] },
  { id: "flag-eg", category: "flags_capitals", flagCode: "EG", ar: "مصر", en: "Egypt", subtitleAr: "العاصمة: القاهرة", subtitleEn: "Capital: Cairo", icon: "flag_banner", colorHex: "#CE1126", keywords: ["مصر", "القاهرة", "egypt", "cairo"] },
  { id: "flag-ae", category: "flags_capitals", flagCode: "AE", ar: "الإمارات", en: "United Arab Emirates", subtitleAr: "العاصمة: أبو ظبي", subtitleEn: "Capital: Abu Dhabi", icon: "flag_banner", colorHex: "#00732F", keywords: ["الإمارات", "أبو ظبي", "دبي", "uae", "abu dhabi", "dubai"] },
  { id: "flag-ma", category: "flags_capitals", flagCode: "MA", ar: "المغرب", en: "Morocco", subtitleAr: "العاصمة: الرباط", subtitleEn: "Capital: Rabat", icon: "flag_banner", colorHex: "#C1272D", keywords: ["المغرب", "الرباط", "الدار البيضاء", "morocco", "rabat"] },
  { id: "flag-dz", category: "flags_capitals", flagCode: "DZ", ar: "الجزائر", en: "Algeria", subtitleAr: "العاصمة: الجزائر", subtitleEn: "Capital: Algiers", icon: "flag_banner", colorHex: "#006233", keywords: ["الجزائر", "algeria", "algiers"] },
  { id: "flag-tn", category: "flags_capitals", flagCode: "TN", ar: "تونس", en: "Tunisia", subtitleAr: "العاصمة: تونس", subtitleEn: "Capital: Tunis", icon: "flag_banner", colorHex: "#E70013", keywords: ["تونس", "tunisia", "tunis"] },
  { id: "flag-qa", category: "flags_capitals", flagCode: "QA", ar: "قطر", en: "Qatar", subtitleAr: "العاصمة: الدوحة", subtitleEn: "Capital: Doha", icon: "flag_banner", colorHex: "#8D1B3D", keywords: ["قطر", "الدوحة", "qatar", "doha"] },
  { id: "flag-kw", category: "flags_capitals", flagCode: "KW", ar: "الكويت", en: "Kuwait", subtitleAr: "العاصمة: الكويت", subtitleEn: "Capital: Kuwait City", icon: "flag_banner", colorHex: "#007A3D", keywords: ["الكويت", "kuwait"] },
  { id: "flag-jo", category: "flags_capitals", flagCode: "JO", ar: "الأردن", en: "Jordan", subtitleAr: "العاصمة: عمّان", subtitleEn: "Capital: Amman", icon: "flag_banner", colorHex: "#007A3D", keywords: ["الأردن", "عمان", "jordan", "amman"] },
  { id: "flag-lb", category: "flags_capitals", flagCode: "LB", ar: "لبنان", en: "Lebanon", subtitleAr: "العاصمة: بيروت", subtitleEn: "Capital: Beirut", icon: "flag_banner", colorHex: "#ED1C24", keywords: ["لبنان", "بيروت", "lebanon", "beirut"] },
  { id: "flag-ps", category: "flags_capitals", flagCode: "PS", ar: "فلسطين", en: "Palestine", subtitleAr: "العاصمة: القدس", subtitleEn: "Capital: Jerusalem", icon: "flag_banner", colorHex: "#009736", keywords: ["فلسطين", "القدس", "palestine", "jerusalem"] },
  { id: "flag-iq", category: "flags_capitals", flagCode: "IQ", ar: "العراق", en: "Iraq", subtitleAr: "العاصمة: بغداد", subtitleEn: "Capital: Baghdad", icon: "flag_banner", colorHex: "#CE1126", keywords: ["العراق", "بغداد", "iraq", "baghdad"] },
  { id: "flag-sy", category: "flags_capitals", flagCode: "SY", ar: "سوريا", en: "Syria", subtitleAr: "العاصمة: دمشق", subtitleEn: "Capital: Damascus", icon: "flag_banner", colorHex: "#007A3D", keywords: ["سوريا", "دمشق", "syria", "damascus"] },
  { id: "flag-om", category: "flags_capitals", flagCode: "OM", ar: "عُمان", en: "Oman", subtitleAr: "العاصمة: مسقط", subtitleEn: "Capital: Muscat", icon: "flag_banner", colorHex: "#DB161B", keywords: ["عمان", "عُمان", "مسقط", "oman", "muscat"] },
  { id: "flag-bh", category: "flags_capitals", flagCode: "BH", ar: "البحرين", en: "Bahrain", subtitleAr: "العاصمة: المنامة", subtitleEn: "Capital: Manama", icon: "flag_banner", colorHex: "#CE1126", keywords: ["البحرين", "المنامة", "bahrain", "manama"] },
  { id: "flag-sd", category: "flags_capitals", flagCode: "SD", ar: "السودان", en: "Sudan", subtitleAr: "العاصمة: الخرطوم", subtitleEn: "Capital: Khartoum", icon: "flag_banner", colorHex: "#007229", keywords: ["السودان", "الخرطوم", "sudan", "khartoum"] },
  { id: "flag-ye", category: "flags_capitals", flagCode: "YE", ar: "اليمن", en: "Yemen", subtitleAr: "العاصمة: صنعاء", subtitleEn: "Capital: Sana'a", icon: "flag_banner", colorHex: "#CE1126", keywords: ["اليمن", "صنعاء", "yemen", "sanaa"] },
  { id: "flag-ly", category: "flags_capitals", flagCode: "LY", ar: "ليبيا", en: "Libya", subtitleAr: "العاصمة: طرابلس", subtitleEn: "Capital: Tripoli", icon: "flag_banner", colorHex: "#239E46", keywords: ["ليبيا", "طرابلس", "libya", "tripoli"] },
  { id: "flag-us", category: "flags_capitals", flagCode: "US", ar: "الولايات المتحدة", en: "United States", subtitleAr: "العاصمة: واشنطن", subtitleEn: "Capital: Washington D.C.", icon: "flag_banner", colorHex: "#3C3B6E", keywords: ["أمريكا", "الولايات المتحدة", "واشنطن", "usa", "america", "washington"] },
  { id: "flag-gb", category: "flags_capitals", flagCode: "GB", ar: "بريطانيا", en: "United Kingdom", subtitleAr: "العاصمة: لندن", subtitleEn: "Capital: London", icon: "flag_banner", colorHex: "#012169", keywords: ["بريطانيا", "إنجلترا", "لندن", "uk", "britain", "london"] },
  { id: "flag-fr", category: "flags_capitals", flagCode: "FR", ar: "فرنسا", en: "France", subtitleAr: "العاصمة: باريس", subtitleEn: "Capital: Paris", icon: "flag_banner", colorHex: "#0055A4", keywords: ["فرنسا", "باريس", "france", "paris"] },
  { id: "flag-de", category: "flags_capitals", flagCode: "DE", ar: "ألمانيا", en: "Germany", subtitleAr: "العاصمة: برلين", subtitleEn: "Capital: Berlin", icon: "flag_banner", colorHex: "#DD0000", keywords: ["ألمانيا", "برلين", "germany", "berlin"] },
  { id: "flag-it", category: "flags_capitals", flagCode: "IT", ar: "إيطاليا", en: "Italy", subtitleAr: "العاصمة: روما", subtitleEn: "Capital: Rome", icon: "flag_banner", colorHex: "#009246", keywords: ["إيطاليا", "روما", "italy", "rome"] },
  { id: "flag-es", category: "flags_capitals", flagCode: "ES", ar: "إسبانيا", en: "Spain", subtitleAr: "العاصمة: مدريد", subtitleEn: "Capital: Madrid", icon: "flag_banner", colorHex: "#AA151B", keywords: ["إسبانيا", "مدريد", "spain", "madrid"] },
  { id: "flag-jp", category: "flags_capitals", flagCode: "JP", ar: "اليابان", en: "Japan", subtitleAr: "العاصمة: طوكيو", subtitleEn: "Capital: Tokyo", icon: "flag_banner", colorHex: "#BC002D", keywords: ["اليابان", "طوكيو", "japan", "tokyo"] },
  { id: "flag-cn", category: "flags_capitals", flagCode: "CN", ar: "الصين", en: "China", subtitleAr: "العاصمة: بكين", subtitleEn: "Capital: Beijing", icon: "flag_banner", colorHex: "#DE2910", keywords: ["الصين", "بكين", "china", "beijing"] },
  { id: "flag-tr", category: "flags_capitals", flagCode: "TR", ar: "تركيا", en: "Turkey", subtitleAr: "العاصمة: أنقرة", subtitleEn: "Capital: Ankara", icon: "flag_banner", colorHex: "#E30A17", keywords: ["تركيا", "أنقرة", "إسطنبول", "turkey", "ankara"] },
  { id: "flag-kr", category: "flags_capitals", flagCode: "KR", ar: "كوريا الجنوبية", en: "South Korea", subtitleAr: "العاصمة: سيول", subtitleEn: "Capital: Seoul", icon: "flag_banner", colorHex: "#0047A0", keywords: ["كوريا", "سيول", "korea", "seoul"] },
  { id: "flag-in", category: "flags_capitals", flagCode: "IN", ar: "الهند", en: "India", subtitleAr: "العاصمة: نيودلهي", subtitleEn: "Capital: New Delhi", icon: "flag_banner", colorHex: "#FF9933", keywords: ["الهند", "نيودلهي", "india", "delhi"] },
  { id: "flag-br", category: "flags_capitals", flagCode: "BR", ar: "البرازيل", en: "Brazil", subtitleAr: "العاصمة: برازيليا", subtitleEn: "Capital: Brasília", icon: "flag_banner", colorHex: "#009C3B", keywords: ["البرازيل", "برازيليا", "brazil", "brasilia"] },
  { id: "flag-ca", category: "flags_capitals", flagCode: "CA", ar: "كندا", en: "Canada", subtitleAr: "العاصمة: أوتاوا", subtitleEn: "Capital: Ottawa", icon: "flag_banner", colorHex: "#FF0000", keywords: ["كندا", "أوتاوا", "canada", "ottawa"] },
  { id: "flag-ru", category: "flags_capitals", flagCode: "RU", ar: "روسيا", en: "Russia", subtitleAr: "العاصمة: موسكو", subtitleEn: "Capital: Moscow", icon: "flag_banner", colorHex: "#0039A6", keywords: ["روسيا", "موسكو", "russia", "moscow"] },
  { id: "flag-ch", category: "flags_capitals", flagCode: "CH", ar: "سويسرا", en: "Switzerland", subtitleAr: "العاصمة: برن", subtitleEn: "Capital: Bern", icon: "flag_banner", colorHex: "#D52B1E", keywords: ["سويسرا", "برن", "switzerland", "bern"] },
  { id: "flag-au", category: "flags_capitals", flagCode: "AU", ar: "أستراليا", en: "Australia", subtitleAr: "العاصمة: كانبرا", subtitleEn: "Capital: Canberra", icon: "flag_banner", colorHex: "#00008B", keywords: ["أستراليا", "كانبرا", "australia", "canberra"] },
];

export const OPUS_LIBRARY_ITEM_BY_ID = new Map<string, OpusLibraryItem>(
  OPUS_DOMAIN_LIBRARY_ITEMS.map((item) => [item.id, item])
);

export interface QuickFamousFigure {
  id: string;
  nameAr: string;
  nameEn: string;
  fieldAr: string;
  fieldEn: string;
  era: "ancient" | "modern";
  wikiThumb?: string;
}

export const QUICK_FAMOUS_FIGURES: QuickFamousFigure[] = [
  { id: "ppl-avicenna", nameAr: "ابن سينا", nameEn: "Avicenna", fieldAr: "الطب والفلسفة", fieldEn: "Medicine & Philosophy", era: "ancient", wikiThumb: "https://commons.wikimedia.org/wiki/Special:FilePath/Avicenna_Bust,_left_profile_(cropped).jpg?width=300" },
  { id: "ppl-al-khwarizmi", nameAr: "الخوارزمي", nameEn: "Al-Khwarizmi", fieldAr: "الرياضيات والخوارزميات", fieldEn: "Mathematics & Algebra", era: "ancient", wikiThumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/Madrid_-_Ciudad_Universitaria%2C_Monumento_a_Muhammad_al-Juarismi_%28cropped%29.jpg/330px-Madrid_-_Ciudad_Universitaria%2C_Monumento_a_Muhammad_al-Juarismi_%28cropped%29.jpg" },
  { id: "ppl-ibn-al-haytham", nameAr: "ابن الهيثم", nameEn: "Ibn al-Haytham", fieldAr: "البصريات والفيزياء", fieldEn: "Optics & Physics", era: "ancient", wikiThumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Ibn_al-Haytham_crop.jpg/330px-Ibn_al-Haytham_crop.jpg" },
  { id: "ppl-ibn-khaldun", nameAr: "ابن خلدون", nameEn: "Ibn Khaldun", fieldAr: "علم الاجتماع والتاريخ", fieldEn: "Sociology & History", era: "ancient" },
  { id: "ppl-averroes", nameAr: "ابن رشد", nameEn: "Averroes", fieldAr: "الفلسفة والطب", fieldEn: "Philosophy & Medicine", era: "ancient" },
  { id: "ppl-al-biruni", nameAr: "البيروني", nameEn: "Al-Biruni", fieldAr: "الفلك والرياضيات", fieldEn: "Astronomy & Math", era: "ancient" },
  { id: "ppl-al-jazari", nameAr: "الجزري", nameEn: "Al-Jazari", fieldAr: "الهندسة والروبوتات", fieldEn: "Mechanical Engineering", era: "ancient" },
  { id: "ppl-jabir-ibn-hayyan", nameAr: "جابر بن حيان", nameEn: "Jabir ibn Hayyan", fieldAr: "الكيمياء", fieldEn: "Chemistry", era: "ancient" },
  { id: "ppl-aristotle", nameAr: "أرسطو", nameEn: "Aristotle", fieldAr: "الفلسفة والمنطق", fieldEn: "Philosophy", era: "ancient" },
  { id: "ppl-archimedes", nameAr: "أرخميدس", nameEn: "Archimedes", fieldAr: "الرياضيات والهندسة", fieldEn: "Mathematics", era: "ancient" },
  { id: "ppl-isaac-newton", nameAr: "إسحاق نيوتن", nameEn: "Isaac Newton", fieldAr: "الفيزياء والجاذبية", fieldEn: "Physics", era: "ancient" },
  { id: "ppl-galileo-galilei", nameAr: "غاليليو غاليلي", nameEn: "Galileo Galilei", fieldAr: "الفلك والفيزياء", fieldEn: "Astronomy", era: "ancient" },
  { id: "ppl-leonardo-da-vinci", nameAr: "ليوناردو دا فينشي", nameEn: "Leonardo da Vinci", fieldAr: "الفن والهندسة", fieldEn: "Art & Engineering", era: "ancient" },
  { id: "ppl-albert-einstein", nameAr: "ألبرت أينشتاين", nameEn: "Albert Einstein", fieldAr: "الفيزياء النسبية", fieldEn: "Theoretical Physics", era: "modern", wikiThumb: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Albert_Einstein_Head_cleaned.jpg/330px-Albert_Einstein_Head_cleaned.jpg" },
  { id: "ppl-marie-curie", nameAr: "ماري كوري", nameEn: "Marie Curie", fieldAr: "الفيزياء والكيمياء", fieldEn: "Physics & Chemistry", era: "modern" },
  { id: "ppl-nikola-tesla", nameAr: "نيكولا تسلا", nameEn: "Nikola Tesla", fieldAr: "الهندسة الكهربائية", fieldEn: "Electrical Engineering", era: "modern" },
  { id: "ppl-alan-turing", nameAr: "آلان تورينغ", nameEn: "Alan Turing", fieldAr: "الحوسبة والذكاء الاصطناعي", fieldEn: "Computer Science", era: "modern" },
  { id: "ppl-ahmed-zewail", nameAr: "أحمد زويل", nameEn: "Ahmed Zewail", fieldAr: "الكيمياء الفيمتوية", fieldEn: "Femtochemistry", era: "modern" },
  { id: "ppl-magdi-yacoub", nameAr: "مجدي يعقوب", nameEn: "Magdi Yacoub", fieldAr: "جراحة القلب", fieldEn: "Cardiac Surgery", era: "modern" },
  { id: "ppl-stephen-hawking", nameAr: "ستيفن هوكينغ", nameEn: "Stephen Hawking", fieldAr: "الفيزياء الكونية", fieldEn: "Cosmology", era: "modern" },
  { id: "ppl-steve-jobs", nameAr: "ستيف جوبز", nameEn: "Steve Jobs", fieldAr: "التكنولوجيا والابتكار", fieldEn: "Technology", era: "modern" },
  { id: "ppl-elon-musk", nameAr: "إيلون ماسك", nameEn: "Elon Musk", fieldAr: "الفضاء والابتكار", fieldEn: "Aerospace & EVs", era: "modern" },
  { id: "ppl-lionel-messi", nameAr: "ليونيل ميسي", nameEn: "Lionel Messi", fieldAr: "كرة القدم", fieldEn: "Football", era: "modern" },
  { id: "ppl-mohamed-salah", nameAr: "محمد صلاح", nameEn: "Mohamed Salah", fieldAr: "كرة القدم", fieldEn: "Football", era: "modern" },
  { id: "ppl-zaha-hadid", nameAr: "زها حديد", nameEn: "Zaha Hadid", fieldAr: "العمارة والتصميم", fieldEn: "Architecture", era: "modern" },
  { id: "ppl-naguib-mahfouz", nameAr: "نجيب محفوظ", nameEn: "Naguib Mahfouz", fieldAr: "الأدب والرواية", fieldEn: "Literature", era: "modern" },
];

function matchKeywordBoundaryClient(haystack: string, kw: string): number {
  const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|[\\s،,.;:!?()\\[\\]"'«»\\-/])(?:ال|و|ب|ف|ك)?${escaped}(?:$|\\s|[،,.;:!?()\\[\\]"'«»\\-/])`, "i");
  const m = re.exec(haystack);
  return m ? m.index : -1;
}

export function detectDomainItemsAndPeople(
  text: string,
  isAr = true,
  maxItems = 4
): OpusStoryObject[] {
  const lower = text.toLowerCase();
  const out: OpusStoryObject[] = [];
  const seen = new Set<string>();

  // 1. Check quick historical/modern figures
  for (const f of QUICK_FAMOUS_FIGURES) {
    if (lower.includes(f.nameAr.toLowerCase()) || lower.includes(f.nameEn.toLowerCase())) {
      if (seen.has(f.id)) continue;
      seen.add(f.id);
      out.push({
        id: f.id,
        label: isAr ? f.nameAr : f.nameEn,
        subtitle: isAr ? f.fieldAr : f.fieldEn,
        icon: "users",
        role: out.length === 0 ? "focal" : "supporting",
        appearAtNorm: Number(Math.min(0.75, 0.08 + out.length * 0.2).toFixed(2)),
        visualKind: "person",
        libraryCategory: "people",
        itemId: f.id,
        portraitUrl: f.wikiThumb
          ? `/api/opus/media-proxy?url=${encodeURIComponent(f.wikiThumb)}`
          : undefined,
      });
      if (out.length >= maxItems) return out;
    }
  }

  // 2. Check domain libraries (Flags, Fruits, Vegetables, Foods, Organs, Vehicles, Real Estate, Tools)
  const hits: Array<{ item: OpusLibraryItem; pos: number }> = [];
  for (const item of OPUS_DOMAIN_LIBRARY_ITEMS) {
    let best = 999999;
    for (const kw of item.keywords) {
      const idx = matchKeywordBoundaryClient(lower, kw);
      if (idx !== -1 && idx < best) best = idx;
    }
    if (best < 999999) hits.push({ item, pos: best });
  }
  hits.sort((a, b) => a.pos - b.pos);

  for (const h of hits) {
    if (seen.has(h.item.id)) continue;
    seen.add(h.item.id);
    out.push({
      id: `dom-${h.item.id}`,
      label: isAr
        ? h.item.flagCode
          ? `${h.item.ar} (${(h.item.subtitleAr || "").replace("العاصمة: ", "")})`
          : h.item.ar
        : h.item.flagCode
        ? `${h.item.en} (${(h.item.subtitleEn || "").replace("Capital: ", "")})`
        : h.item.en,
      subtitle: isAr ? h.item.subtitleAr : h.item.subtitleEn,
      icon: h.item.icon,
      role: out.length === 0 ? "focal" : out.length === 1 ? "supporting" : "accent",
      appearAtNorm: Number(Math.min(0.78, 0.1 + out.length * 0.2).toFixed(2)),
      visualKind: h.item.flagCode ? "flag" : "domain_item",
      libraryCategory: h.item.category,
      itemId: h.item.id,
      flagCode: h.item.flagCode,
    });
    if (out.length >= maxItems) break;
  }

  return out;
}
