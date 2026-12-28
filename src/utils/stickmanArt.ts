export type SceneSetting =
  | "none"
  | "home_inside"
  | "home_outside"
  | "mosque"
  | "church"
  | "temple"
  | "village"
  | "city"
  | "forest"
  | "desert"
  | "ocean"
  | "space"
  | "lab"
  | "classroom"
  | "mountain"
  | "stage";

export type OutfitStyle = "none" | "gulf" | "european" | "chinese" | "african";

export type AtmosphereKind =
  | "none"
  | "rain"
  | "snow"
  | "fireflies"
  | "dust"
  | "sparks"
  | "stars"
  | "confetti";

export type StoryPropKind =
  | "solar_lamp"
  | "lightbulb"
  | "sun_panel"
  | "battery"
  | "robot"
  | "rocket"
  | "planet"
  | "laptop"
  | "server"
  | "book"
  | "chart"
  | "gear"
  | "trophy"
  | "treasure"
  | "house"
  | "mosque_bld"
  | "church_bld"
  | "temple_bld"
  | "tree"
  | "palm"
  | "cactus"
  | "car"
  | "sports_car"
  | "suv"
  | "bus"
  | "train"
  | "airplane"
  | "bicycle"
  | "truck"
  | "boat"
  | "sword"
  | "shield"
  | "heart"
  | "idea_spark"
  | "hourglass"
  | "key"
  | "campfire"
  | "flag";

export interface StoryPropItem {
  id: string;
  kind: StoryPropKind;
  x: number; // normalized [0.05..0.95]
  y: number; // normalized [0.15..0.92]
  scale: number; // [0.45..1.8]
}

export const OUTFIT_STYLES: Array<{ id: OutfitStyle; ar: string; en: string }> = [
  { id: "none", ar: "كلاسيكي (ستيك مان)", en: "Classic Stickman" },
  { id: "gulf", ar: "خليجي (ثوب وشماغ)", en: "Gulf (Thobe & Shemagh)" },
  { id: "european", ar: "أوروبي (بدلة ومعطف)", en: "European (Suit & Coat)" },
  { id: "chinese", ar: "صيني تقليدي (هانفو)", en: "Chinese (Hanfu / Tang)" },
  { id: "african", ar: "أفريقي مزخرف (داشيكي)", en: "African (Dashiki & Kente)" },
];

export const SCENE_SETTINGS: Array<{ id: SceneSetting; ar: string; en: string }> = [
  { id: "none", ar: "بدون بيئة (سادة)", en: "Plain Backdrop" },
  { id: "home_inside", ar: "داخل البيت (غرفة معيشة)", en: "Inside Home (Living Room)" },
  { id: "home_outside", ar: "خارج البيت (واجهة وحديقة)", en: "Outside Home (Yard)" },
  { id: "mosque", ar: "مسجد وقباب ومآذن", en: "Mosque Courtyard" },
  { id: "church", ar: "كنيسة وبرج جرس", en: "Church & Bell Tower" },
  { id: "temple", ar: "معبد تقليدي", en: "Traditional Temple" },
  { id: "village", ar: "قرية ومنازل", en: "Village & Homes" },
  { id: "city", ar: "مدينة وناطحات سحاب", en: "City Skyline" },
  { id: "forest", ar: "غابة وأشجار", en: "Enchanted Forest" },
  { id: "desert", ar: "صحراء وكثبان", en: "Golden Desert" },
  { id: "mountain", ar: "جبال وقمم", en: "Mountain Peaks" },
  { id: "ocean", ar: "بحر وشاطئ", en: "Ocean & Waves" },
  { id: "space", ar: "فضاء ونجوم", en: "Outer Space" },
  { id: "lab", ar: "مختبر وتقنية", en: "Tech Lab" },
  { id: "classroom", ar: "صف دراسي ومكتب", en: "Classroom" },
  { id: "stage", ar: "مسرح وإضاءة عرض", en: "Spotlight Stage" },
];

export const ATMOSPHERE_OPTIONS: Array<{ id: AtmosphereKind; ar: string; en: string }> = [
  { id: "none", ar: "بدون طقس/جو", en: "Clear" },
  { id: "fireflies", ar: "أضواء يراع سحرية", en: "Fireflies" },
  { id: "sparks", ar: "شرارات طاقة متوهجة", en: "Energy Sparks" },
  { id: "dust", ar: "ذرات ضوء ناعمة", en: "Light Dust" },
  { id: "rain", ar: "مطر سينمائي", en: "Cinema Rain" },
  { id: "snow", ar: "ثلوج متساقطة", en: "Soft Snow" },
  { id: "stars", ar: "نجوم متلألئة", en: "Twinkling Stars" },
  { id: "confetti", ar: "قصاصات احتفال", en: "Confetti" },
];

export const PROP_CATALOG: Array<{ id: StoryPropKind; ar: string; en: string; emoji: string }> = [
  { id: "car", ar: "سيارة سيدان", en: "Sedan Car", emoji: "🚗" },
  { id: "sports_car", ar: "سيارة رياضية", en: "Sports Car", emoji: "🏎️" },
  { id: "suv", ar: "سيارة عائلية SUV", en: "Family SUV", emoji: "🚙" },
  { id: "bus", ar: "حافلة مدينة", en: "City Bus", emoji: "🚌" },
  { id: "train", ar: "قطار سريع", en: "Express Train", emoji: "🚆" },
  { id: "airplane", ar: "طائرة", en: "Airplane", emoji: "✈️" },
  { id: "bicycle", ar: "دراجة هوائية", en: "Bicycle", emoji: "🚲" },
  { id: "truck", ar: "شاحنة نقل", en: "Delivery Truck", emoji: "🚚" },
  { id: "boat", ar: "قارب شراعي", en: "Sailboat", emoji: "⛵" },
  { id: "mosque_bld", ar: "مبنى مسجد", en: "Mosque Building", emoji: "🕌" },
  { id: "church_bld", ar: "مبنى كنيسة", en: "Church Building", emoji: "⛪" },
  { id: "temple_bld", ar: "مبنى معبد", en: "Temple Pagoda", emoji: "⛩️" },
  { id: "house", ar: "منزل صغير", en: "House", emoji: "🏠" },
  { id: "solar_lamp", ar: "مصباح شمسي", en: "Solar Lamp", emoji: "🏮" },
  { id: "lightbulb", ar: "فكرة / مصباح", en: "Lightbulb", emoji: "💡" },
  { id: "sun_panel", ar: "لوح طاقة شمسية", en: "Solar Panel", emoji: "🔆" },
  { id: "battery", ar: "بطارية طاقة", en: "Battery", emoji: "🔋" },
  { id: "robot", ar: "روبوت ذكي", en: "Robot", emoji: "🤖" },
  { id: "rocket", ar: "صاروخ فضاء", en: "Rocket", emoji: "🚀" },
  { id: "planet", ar: "كوكب بحلقات", en: "Planet", emoji: "🪐" },
  { id: "laptop", ar: "حاسوب محمول", en: "Laptop", emoji: "💻" },
  { id: "server", ar: "خادم بيانات", en: "Server", emoji: "🗄️" },
  { id: "book", ar: "كتاب مفتوح", en: "Book", emoji: "📖" },
  { id: "chart", ar: "مخطط نمو", en: "Growth Chart", emoji: "📈" },
  { id: "gear", ar: "ترس ميكانيكي", en: "Gear", emoji: "⚙️" },
  { id: "trophy", ar: "كأس الفوز", en: "Trophy", emoji: "🏆" },
  { id: "treasure", ar: "صندوق كنز", en: "Treasure", emoji: "🧰" },
  { id: "tree", ar: "شجرة", en: "Tree", emoji: "🌳" },
  { id: "palm", ar: "نخلة", en: "Palm", emoji: "🌴" },
  { id: "cactus", ar: "صبار", en: "Cactus", emoji: "🌵" },
  { id: "sword", ar: "سيف متوهج", en: "Sword", emoji: "⚔️" },
  { id: "shield", ar: "درع حماية", en: "Shield", emoji: "🛡️" },
  { id: "heart", ar: "قلب", en: "Heart", emoji: "❤️" },
  { id: "idea_spark", ar: "شرارة إلهام", en: "Idea Spark", emoji: "✨" },
  { id: "hourglass", ar: "ساعة رملية", en: "Hourglass", emoji: "⏳" },
  { id: "key", ar: "مفتاح", en: "Key", emoji: "🔑" },
  { id: "campfire", ar: "نار مخيم", en: "Campfire", emoji: "🔥" },
  { id: "flag", ar: "راية النجاح", en: "Flag", emoji: "🚩" },
];

interface ArtPalette {
  isLight: boolean;
  isChalk: boolean;
  far: string;
  mid: string;
  near: string;
  line: string;
  windowLit: string;
  accent: string;
  foliage: string;
  water: string;
}

function getArtPalette(background: string, accentColor: string): ArtPalette {
  const accent = accentColor || "#22d3ee";
  if (background === "whiteboard") {
    return {
      isLight: true,
      isChalk: false,
      far: "rgba(148, 163, 184, 0.22)",
      mid: "rgba(51, 65, 85, 0.14)",
      near: "rgba(15, 23, 42, 0.20)",
      line: "#334155",
      windowLit: accent,
      accent,
      foliage: "#16a34a",
      water: "#0284c7",
    };
  }
  if (background === "storybook_sky") {
    return {
      isLight: true,
      isChalk: false,
      far: "rgba(34, 197, 94, 0.36)",
      mid: "rgba(22, 163, 74, 0.55)",
      near: "rgba(21, 128, 61, 0.72)",
      line: "#0f172a",
      windowLit: "#fef08a",
      accent,
      foliage: "#16a34a",
      water: "#0284c7",
    };
  }
  if (background === "chalkboard") {
    return {
      isLight: false,
      isChalk: true,
      far: "rgba(248, 250, 252, 0.08)",
      mid: "rgba(248, 250, 252, 0.14)",
      near: "rgba(248, 250, 252, 0.20)",
      line: "rgba(248, 250, 252, 0.72)",
      windowLit: "#fde047",
      accent,
      foliage: "rgba(110, 231, 183, 0.55)",
      water: "rgba(103, 232, 249, 0.45)",
    };
  }
  if (background === "sunset") {
    return {
      isLight: false,
      isChalk: false,
      far: "rgba(49, 46, 129, 0.52)",
      mid: "rgba(30, 27, 75, 0.70)",
      near: "rgba(15, 23, 42, 0.85)",
      line: "rgba(254, 240, 138, 0.55)",
      windowLit: "#fde047",
      accent,
      foliage: "#1e1b4b",
      water: "rgba(249, 115, 22, 0.45)",
    };
  }
  if (background === "cyber_grid") {
    return {
      isLight: false,
      isChalk: false,
      far: "rgba(46, 16, 101, 0.55)",
      mid: "rgba(23, 14, 58, 0.78)",
      near: "rgba(11, 8, 32, 0.90)",
      line: "rgba(34, 211, 238, 0.45)",
      windowLit: "#e879f9",
      accent,
      foliage: "#0e7490",
      water: "rgba(34, 211, 238, 0.35)",
    };
  }
  return {
    // dark_neon & fallback
    isLight: false,
    isChalk: false,
    far: "rgba(30, 41, 59, 0.58)",
    mid: "rgba(15, 23, 42, 0.76)",
    near: "rgba(8, 12, 21, 0.88)",
    line: "rgba(148, 163, 184, 0.36)",
    windowLit: accent,
    accent,
    foliage: "#0f766e",
    water: "rgba(14, 165, 233, 0.4)",
  };
}

/**
 * Background volumetric rays and soft bokeh orbs drawn behind scenery & characters.
 */
export function drawArtisticFxBack(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  background: string;
  accentColor: string;
  godRays?: boolean;
  bokeh?: boolean;
}) {
  const { ctx, width, height, tNorm, background, accentColor, godRays, bokeh } = opts;
  if (background === "green_screen") return;

  const isLight = background === "whiteboard" || background === "storybook_sky";

  // Astra 6.3 Atmospheric Horizon Bloom & Volumetric Ambient Lift
  ctx.save();
  const bloomY = height * 0.54;
  const bloom = ctx.createRadialGradient(
    width * (0.48 + Math.sin(tNorm * Math.PI) * 0.06),
    bloomY,
    Math.min(width, height) * 0.04,
    width * 0.5,
    bloomY,
    Math.max(width, height) * 0.72
  );
  if (isLight) {
    bloom.addColorStop(0, "rgba(255, 252, 240, 0.36)");
    bloom.addColorStop(0.5, "rgba(224, 242, 254, 0.14)");
    bloom.addColorStop(1, "rgba(255, 255, 255, 0)");
  } else {
    bloom.addColorStop(0, `${accentColor || "#38bdf8"}28`);
    bloom.addColorStop(0.45, "rgba(56, 189, 248, 0.08)");
    bloom.addColorStop(1, "rgba(2, 6, 23, 0)");
  }
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  if (godRays) {
    ctx.save();
    if (!isLight) ctx.globalCompositeOperation = "screen";
    const rayCount = 6;
    for (let i = 0; i < rayCount; i++) {
      const originX =
        width * (0.08 + i * 0.165) + Math.sin(tNorm * Math.PI * 1.6 + i * 1.1) * 32;
      const spread = width * (0.055 + (i % 3) * 0.025);
      const swayX = 95 + Math.sin(tNorm * Math.PI * 2 + i) * 34;
      const g = ctx.createLinearGradient(originX, -20, originX + swayX, height * 0.92);
      if (isLight) {
        g.addColorStop(0, "rgba(255, 255, 245, 0.38)");
        g.addColorStop(0.55, "rgba(254, 249, 195, 0.14)");
        g.addColorStop(1, "rgba(255, 255, 255, 0)");
      } else {
        g.addColorStop(0, "rgba(254, 240, 138, 0.22)");
        g.addColorStop(0.45, `${accentColor || "#38bdf8"}12`);
        g.addColorStop(1, "rgba(255, 255, 255, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(originX - spread * 0.3, -24);
      ctx.lineTo(originX + spread * 0.38, -24);
      ctx.lineTo(originX + swayX + spread * 1.55, height * 0.96);
      ctx.lineTo(originX + swayX - spread * 0.18, height * 0.96);
      ctx.closePath();
      ctx.fill();
    }
    // Floating luminous dust motes inside volumetric light shafts
    for (let m = 0; m < 18; m++) {
      const mx = (((m * 89) % 100) / 100) * width + Math.sin(tNorm * 3.4 + m * 2.1) * 20;
      const my = (((m * 53) % 78) / 100) * height + Math.cos(tNorm * 2.2 + m * 1.3) * 18;
      const mr = 1.2 + (m % 3) * 0.95;
      const twinkle = 0.28 + 0.55 * Math.abs(Math.sin(tNorm * 5.2 + m));
      ctx.globalAlpha = isLight ? twinkle * 0.45 : twinkle * 0.72;
      ctx.fillStyle = m % 3 === 0 ? accentColor || "#38bdf8" : "#fef9c3";
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (bokeh) {
    ctx.save();
    if (!isLight) ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 18; i++) {
      const bx = (((i * 137) % 100) / 100) * width + Math.sin(tNorm * 2.8 + i * 1.7) * 32;
      const by = (((i * 73) % 70) / 100) * height + Math.cos(tNorm * 2.1 + i) * 16;
      const br = Math.min(width, height) * (0.022 + (i % 5) * 0.015);
      const alphaBase = (i % 3 === 0 ? 0.095 : 0.055) * (0.85 + 0.15 * Math.sin(tNorm * 4 + i));
      const bg = ctx.createRadialGradient(bx, by, br * 0.1, bx, by, br);
      const col = i % 3 === 0 ? accentColor || "#22d3ee" : i % 3 === 1 ? "#fde68a" : "#f472b6";
      bg.addColorStop(0, "rgba(255,255,255,0.03)");
      bg.addColorStop(0.75, col);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = isLight ? alphaBase * 0.75 : alphaBase;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      // Delicate optical rim ring on larger bokeh orbs
      if (i % 4 === 0) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = isLight ? 0.08 : 0.14;
        ctx.beginPath();
        ctx.arc(bx, by, br * 0.88, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

/**
 * Rich, multi-layer parallax environment scenery adapted automatically to the locked video style.
 */
export function drawSceneSetting(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  floorY: number;
  tNorm: number;
  setting: SceneSetting;
  background: string;
  accentColor: string;
}) {
  const { ctx, width, height, floorY, tNorm, setting, background, accentColor } = opts;
  if (setting === "none" || background === "green_screen") return;

  const p = getArtPalette(background, accentColor);
  const drift = (tNorm - 0.5) * width * 0.035;

  ctx.save();

  if (setting === "village") {
    // Distant rolling hills
    ctx.fillStyle = p.far;
    ctx.beginPath();
    ctx.moveTo(-60, floorY + 6);
    for (let x = -60; x <= width + 60; x += 60) {
      ctx.lineTo(x, floorY - 78 - Math.sin((x + drift * 0.4) * 0.008) * 32 - Math.cos(x * 0.017) * 16);
    }
    ctx.lineTo(width + 60, floorY + 6);
    ctx.closePath();
    ctx.fill();

    // Moon or sun orb
    const orbX = width * 0.78 - drift * 0.25;
    const orbY = height * 0.26;
    if (!p.isLight) {
      const og = ctx.createRadialGradient(orbX, orbY, 6, orbX, orbY, 95);
      og.addColorStop(0, "rgba(254, 240, 138, 0.55)");
      og.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath();
      ctx.arc(orbX, orbY, Math.min(width, height) * 0.048, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cozy village cottages silhouette row
    const cottages = [0.1, 0.25, 0.68, 0.84];
    cottages.forEach((rx, idx) => {
      const cx = rx * width - drift * 0.5;
      const hw = width * (0.075 + (idx % 2) * 0.02);
      const hh = height * (0.11 + (idx % 2) * 0.028);
      ctx.fillStyle = p.mid;
      ctx.strokeStyle = p.line;
      ctx.lineWidth = p.isLight || p.isChalk ? 2.2 : 1.2;
      ctx.fillRect(cx - hw * 0.5, floorY - hh, hw, hh);
      ctx.strokeRect(cx - hw * 0.5, floorY - hh, hw, hh);
      // Pitched roof
      ctx.fillStyle = p.near;
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.62, floorY - hh + 2);
      ctx.lineTo(cx, floorY - hh - height * 0.06);
      ctx.lineTo(cx + hw * 0.62, floorY - hh + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Warm glowing cottage window
      ctx.fillStyle = p.windowLit;
      const ws = hw * 0.22;
      ctx.globalAlpha = 0.78 + 0.16 * Math.sin(tNorm * 8 + idx);
      ctx.fillRect(cx - ws * 0.5, floorY - hh * 0.64, ws, ws * 1.1);
      ctx.globalAlpha = 1;
    });
  } else if (setting === "city") {
    // Far skyline
    const farBld = [
      [0.05, 0.28, 0.07],
      [0.14, 0.36, 0.08],
      [0.24, 0.24, 0.07],
      [0.34, 0.42, 0.08],
      [0.45, 0.31, 0.09],
      [0.57, 0.45, 0.08],
      [0.67, 0.29, 0.08],
      [0.77, 0.38, 0.08],
      [0.88, 0.26, 0.09],
    ];
    farBld.forEach(([x, h, w], idx) => {
      const bx = x * width - drift * 0.35;
      const bw = w * width;
      const bh = h * height;
      ctx.fillStyle = p.far;
      ctx.fillRect(bx, floorY - bh, bw, bh);
      // Antenna on tall towers
      if (h > 0.35) {
        ctx.strokeStyle = p.line;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.5, floorY - bh);
        ctx.lineTo(bx + bw * 0.5, floorY - bh - 34);
        ctx.stroke();
        ctx.fillStyle = idx % 2 === 0 ? "#ef4444" : p.accent;
        ctx.beginPath();
        ctx.arc(bx + bw * 0.5, floorY - bh - 36, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle lit window grid
      ctx.fillStyle = p.windowLit;
      const rows = Math.floor(bh / 26);
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 0; c < 3; c++) {
          if ((r * 7 + c * 3 + idx) % 3 === 0) {
            ctx.globalAlpha = p.isLight ? 0.42 : 0.48 + 0.2 * Math.sin(tNorm * 5 + r + idx);
            ctx.fillRect(bx + 10 + c * (bw * 0.28), floorY - bh + r * 22, bw * 0.16, 9);
          }
        }
      }
      ctx.globalAlpha = 1;
    });

    // Near mid-rise blocks
    [0.02, 0.2, 0.72, 0.89].forEach((rx, idx) => {
      const bx = rx * width - drift * 0.65;
      const bw = width * 0.095;
      const bh = height * (0.17 + (idx % 2) * 0.07);
      ctx.fillStyle = p.mid;
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 1.6;
      ctx.fillRect(bx, floorY - bh, bw, bh);
      ctx.strokeRect(bx, floorY - bh, bw, bh);
    });
  } else if (setting === "forest") {
    // Distant forest mist hills
    ctx.fillStyle = p.far;
    ctx.beginPath();
    ctx.moveTo(-40, floorY + 6);
    for (let x = -40; x <= width + 40; x += 50) {
      ctx.lineTo(x, floorY - 95 - Math.sin(x * 0.011 + drift * 0.01) * 28);
    }
    ctx.lineTo(width + 40, floorY + 6);
    ctx.closePath();
    ctx.fill();

    // Tall layered pine & round forest trees
    [0.06, 0.16, 0.28, 0.72, 0.83, 0.93].forEach((rx, idx) => {
      const tx = rx * width - drift * (0.35 + (idx % 2) * 0.25);
      const th = height * (0.24 + (idx % 3) * 0.065);
      // Trunk
      ctx.fillStyle = p.near;
      ctx.fillRect(tx - 8, floorY - th * 0.45, 16, th * 0.45);
      // Layered foliage triangles
      ctx.fillStyle = p.foliage;
      ctx.globalAlpha = p.isLight ? 0.78 : 0.55;
      for (let tier = 0; tier < 3; tier++) {
        const ty = floorY - th * (0.36 + tier * 0.22);
        const tw = (52 - tier * 11) * (Math.min(width, height) / 720);
        ctx.beginPath();
        ctx.moveTo(tx, ty - th * 0.26);
        ctx.lineTo(tx - tw, ty + 18);
        ctx.lineTo(tx + tw, ty + 18);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  } else if (setting === "desert") {
    // Sweeping sand dunes
    ctx.fillStyle = p.far;
    ctx.beginPath();
    ctx.moveTo(-40, floorY + 6);
    ctx.quadraticCurveTo(width * 0.25, floorY - 120, width * 0.55, floorY - 58);
    ctx.quadraticCurveTo(width * 0.8, floorY - 140, width + 40, floorY - 40);
    ctx.lineTo(width + 40, floorY + 6);
    ctx.closePath();
    ctx.fill();

    // Pyramids silhouette in distance
    const pyrX = width * 0.62 - drift * 0.3;
    ctx.fillStyle = p.mid;
    ctx.beginPath();
    ctx.moveTo(pyrX - 110, floorY);
    ctx.lineTo(pyrX, floorY - height * 0.26);
    ctx.lineTo(pyrX + 110, floorY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.near;
    ctx.beginPath();
    ctx.moveTo(pyrX, floorY - height * 0.26);
    ctx.lineTo(pyrX + 110, floorY);
    ctx.lineTo(pyrX + 20, floorY);
    ctx.closePath();
    ctx.fill();
  } else if (setting === "mountain") {
    // Majestic layered mountain peaks
    const drawPeak = (cx: number, peakH: number, halfW: number, fill: string, snow: boolean) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, floorY + 4);
      ctx.lineTo(cx, floorY - peakH);
      ctx.lineTo(cx + halfW, floorY + 4);
      ctx.closePath();
      ctx.fill();
      if (snow) {
        ctx.fillStyle = p.isLight ? "rgba(255,255,255,0.92)" : "rgba(241,245,249,0.5)";
        ctx.beginPath();
        ctx.moveTo(cx, floorY - peakH);
        ctx.lineTo(cx - halfW * 0.28, floorY - peakH * 0.68);
        ctx.lineTo(cx - halfW * 0.08, floorY - peakH * 0.74);
        ctx.lineTo(cx + halfW * 0.1, floorY - peakH * 0.67);
        ctx.lineTo(cx + halfW * 0.28, floorY - peakH * 0.69);
        ctx.closePath();
        ctx.fill();
      }
    };
    drawPeak(width * 0.24 - drift * 0.25, height * 0.44, width * 0.24, p.far, true);
    drawPeak(width * 0.74 - drift * 0.3, height * 0.48, width * 0.26, p.far, true);
    drawPeak(width * 0.5 - drift * 0.5, height * 0.36, width * 0.22, p.mid, true);
  } else if (setting === "ocean") {
    // Animated rolling ocean waves across lower horizon
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = p.water;
      ctx.globalAlpha = 0.28 + layer * 0.16;
      const baseY = floorY - 62 + layer * 24;
      ctx.beginPath();
      ctx.moveTo(-40, height + 20);
      for (let x = -40; x <= width + 40; x += 28) {
        const wy = baseY + Math.sin(x * 0.015 + tNorm * Math.PI * 2 + layer * 1.4) * (10 + layer * 3);
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(width + 40, height + 20);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Far island silhouette
    ctx.fillStyle = p.mid;
    ctx.beginPath();
    ctx.arc(width * 0.72 - drift * 0.25, floorY - 12, width * 0.1, Math.PI, 0);
    ctx.fill();
  } else if (setting === "space") {
    // Giant glowing ringed planet & nebula arc
    const px = width * 0.77 - drift * 0.2;
    const py = height * 0.32;
    const pr = Math.min(width, height) * 0.11;
    const ng = ctx.createRadialGradient(px, py, pr * 0.5, px, py, pr * 2.4);
    ng.addColorStop(0, "rgba(168, 85, 247, 0.32)");
    ng.addColorStop(0.5, "rgba(34, 211, 238, 0.12)");
    ng.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(px, py, pr * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.accent;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.65, pr * 0.32, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (setting === "lab") {
    // Futuristic tech arches, holographic wall panels & blueprint circles
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const lx = width * (0.12 + i * 0.29) - drift * 0.2;
      const ly = height * 0.28;
      const lw = width * 0.18;
      const lh = height * 0.26;
      ctx.fillStyle = p.far;
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeRect(lx, ly, lw, lh);
      // Animated bar telemetry inside wall screens
      ctx.fillStyle = p.accent;
      ctx.globalAlpha = 0.55;
      for (let b = 0; b < 5; b++) {
        const bh = lh * (0.18 + 0.45 * Math.abs(Math.sin(tNorm * 5 + b + i)));
        ctx.fillRect(lx + 14 + b * (lw * 0.17), ly + lh - 16 - bh, lw * 0.11, bh);
      }
      ctx.globalAlpha = 1;
    }
    // Rotating blueprint dial center-back
    const rx = width * 0.5;
    const ry = floorY - height * 0.28;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(tNorm * Math.PI * 2);
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.22;
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(width, height) * 0.19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (setting === "classroom") {
    // Framed board, shelf, and study wall geometry
    const bw = width * 0.58;
    const bh = height * 0.36;
    const bx = (width - bw) * 0.5;
    const by = height * 0.22;
    ctx.fillStyle = p.isLight ? "rgba(226, 232, 240, 0.5)" : "rgba(15, 23, 42, 0.55)";
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 4;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);
    // Decorative faint diagram lines inside board
    ctx.strokeStyle = p.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(bx + 36, by + bh * 0.72);
    ctx.lineTo(bx + bw * 0.35, by + bh * 0.42);
    ctx.lineTo(bx + bw * 0.55, by + bh * 0.58);
    ctx.lineTo(bx + bw - 42, by + bh * 0.26);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (setting === "stage") {
    // Twin sweeping stage spotlights
    [-1, 1].forEach((side) => {
      const sx = width * (0.5 + side * 0.34);
      const targetX = width * 0.5 + Math.sin(tNorm * Math.PI * 2 + side) * width * 0.16;
      const g = ctx.createLinearGradient(sx, 0, targetX, floorY);
      g.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx - 24, 0);
      ctx.lineTo(sx + 24, 0);
      ctx.lineTo(targetX + 140, floorY + 20);
      ctx.lineTo(targetX - 140, floorY + 20);
      ctx.closePath();
      ctx.fill();
    });
    // Floor spotlight oval
    ctx.fillStyle = p.accent;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.ellipse(width * 0.5, floorY + 6, width * 0.3, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (setting === "home_inside") {
    // Cozy Indoor Living Room (wainscoting wall, framed window, bookshelf, sofa, rug & floor lamp)
    ctx.fillStyle = p.isLight ? "rgba(226, 232, 240, 0.55)" : "rgba(15, 23, 42, 0.58)";
    ctx.fillRect(-40, 0, width + 80, floorY);
    // Warm wooden floor strip
    ctx.fillStyle = p.isLight ? "rgba(180, 130, 82, 0.28)" : "rgba(69, 44, 24, 0.45)";
    ctx.fillRect(-40, floorY, width + 80, height - floorY + 20);
    // Baseboard trim
    ctx.fillStyle = p.near;
    ctx.fillRect(-40, floorY - 14, width + 80, 14);
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-40, floorY * 0.62);
    ctx.lineTo(width + 40, floorY * 0.62);
    ctx.stroke();

    // Framed Window overlooking outside sky
    const winW = width * 0.22;
    const winH = height * 0.24;
    const winX = width * 0.5 - winW * 0.5;
    const winY = height * 0.18;
    ctx.fillStyle = p.isLight ? "#bae6fd" : "#1e1b4b";
    ctx.fillRect(winX, winY, winW, winH);
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(winX + winW * 0.76, winY + winH * 0.28, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 4;
    ctx.strokeRect(winX, winY, winW, winH);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(winX + winW * 0.5, winY);
    ctx.lineTo(winX + winW * 0.5, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.5);
    ctx.lineTo(winX + winW, winY + winH * 0.5);
    ctx.stroke();

    // Left Bookshelf & framed portrait
    const shX = width * 0.1;
    const shW = width * 0.14;
    const shH = height * 0.28;
    ctx.fillStyle = p.mid;
    ctx.fillRect(shX, floorY - shH, shW, shH);
    ctx.strokeRect(shX, floorY - shH, shW, shH);
    for (let sRow = 1; sRow <= 3; sRow++) {
      const sy = floorY - shH + (shH / 4) * sRow;
      ctx.beginPath();
      ctx.moveTo(shX, sy);
      ctx.lineTo(shX + shW, sy);
      ctx.stroke();
      for (let bk = 0; bk < 4; bk++) {
        ctx.fillStyle = bk % 2 === 0 ? p.accent : p.windowLit;
        ctx.globalAlpha = 0.65;
        ctx.fillRect(shX + 10 + bk * (shW * 0.21), sy - 20, shW * 0.14, 20);
      }
      ctx.globalAlpha = 1;
    }

    // Center living room sofa & woven rug
    const sofaW = width * 0.28;
    const sofaX = width * 0.5 - sofaW * 0.5;
    ctx.fillStyle = p.mid;
    ctx.fillRect(sofaX, floorY - 56, sofaW, 44);
    ctx.strokeRect(sofaX, floorY - 56, sofaW, 44);
    ctx.fillStyle = p.near;
    ctx.fillRect(sofaX - 10, floorY - 38, 16, 38);
    ctx.fillRect(sofaX + sofaW - 6, floorY - 38, 16, 38);

    // Warm rug on floor
    ctx.fillStyle = p.accent;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.ellipse(width * 0.5, floorY + 18, width * 0.26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Right warm standing lamp
    const lpX = width * 0.85;
    const lg = ctx.createRadialGradient(lpX, floorY - 120, 6, lpX, floorY - 120, 96);
    lg.addColorStop(0, "rgba(254, 240, 138, 0.45)");
    lg.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lpX, floorY - 120, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lpX, floorY);
    ctx.lineTo(lpX, floorY - 110);
    ctx.stroke();
    ctx.fillStyle = p.windowLit;
    ctx.beginPath();
    ctx.moveTo(lpX - 24, floorY - 105);
    ctx.lineTo(lpX + 24, floorY - 105);
    ctx.lineTo(lpX + 14, floorY - 134);
    ctx.lineTo(lpX - 14, floorY - 134);
    ctx.closePath();
    ctx.fill();
  } else if (setting === "home_outside") {
    // Detailed Residential Home Exterior + Front Porch + Yard & Picket Fence
    ctx.fillStyle = p.far;
    ctx.beginPath();
    ctx.moveTo(-40, floorY + 4);
    ctx.quadraticCurveTo(width * 0.28, floorY - 70, width * 0.6, floorY - 40);
    ctx.quadraticCurveTo(width * 0.85, floorY - 82, width + 40, floorY - 30);
    ctx.lineTo(width + 40, floorY + 4);
    ctx.closePath();
    ctx.fill();

    // Yard picket fence
    ctx.strokeStyle = p.line;
    ctx.fillStyle = p.isLight ? "rgba(248,250,252,0.8)" : "rgba(148,163,184,0.3)";
    for (let fx = 0.04; fx <= 0.96; fx += 0.045) {
      if (fx > 0.34 && fx < 0.66) continue;
      const px = fx * width - drift * 0.4;
      ctx.fillRect(px - 5, floorY - 38, 10, 38);
      ctx.strokeRect(px - 5, floorY - 38, 10, 38);
    }

    // Center-back house facade
    const hx = width * 0.5 - drift * 0.45;
    const hw = width * 0.32;
    const hh = height * 0.26;
    ctx.fillStyle = p.mid;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2.4;
    ctx.fillRect(hx - hw * 0.5, floorY - hh, hw, hh);
    ctx.strokeRect(hx - hw * 0.5, floorY - hh, hw, hh);
    // Pitched Roof + Chimney
    ctx.fillStyle = p.near;
    ctx.fillRect(hx + hw * 0.22, floorY - hh - height * 0.12, hw * 0.08, height * 0.09);
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.58, floorY - hh + 2);
    ctx.lineTo(hx, floorY - hh - height * 0.14);
    ctx.lineTo(hx + hw * 0.58, floorY - hh + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Front Door & Warm Windows
    const dw = hw * 0.16;
    const dh = hh * 0.48;
    ctx.fillStyle = p.accent;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(hx - dw * 0.5, floorY - dh, dw, dh);
    ctx.globalAlpha = 1;
    ctx.strokeRect(hx - dw * 0.5, floorY - dh, dw, dh);
    [-0.3, 0.3].forEach((wxOff) => {
      ctx.fillStyle = p.windowLit;
      ctx.fillRect(hx + hw * wxOff - hw * 0.09, floorY - hh * 0.68, hw * 0.18, hh * 0.24);
      ctx.strokeRect(hx + hw * wxOff - hw * 0.09, floorY - hh * 0.68, hw * 0.18, hh * 0.24);
    });
    // Yard trees
    [0.14, 0.86].forEach((rx) => {
      const tx = rx * width - drift * 0.55;
      ctx.fillStyle = p.near;
      ctx.fillRect(tx - 6, floorY - 52, 12, 52);
      ctx.fillStyle = p.foliage;
      ctx.beginPath();
      ctx.arc(tx, floorY - 68, 30, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (setting === "mosque") {
    // Grand Mosque Silhouette: Central Ribbed Dome, Twin Minarets with Crescents & Arched Colonnade
    const mx = width * 0.5 - drift * 0.4;
    const mw = width * 0.46;
    const mh = height * 0.22;
    ctx.fillStyle = p.mid;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2;
    // Main prayer hall wall
    ctx.fillRect(mx - mw * 0.5, floorY - mh, mw, mh);
    ctx.strokeRect(mx - mw * 0.5, floorY - mh, mw, mh);
    // Pointed arches along facade
    ctx.fillStyle = p.windowLit;
    for (let i = -2; i <= 2; i++) {
      const ax = mx + i * (mw * 0.17);
      const aw = mw * 0.09;
      const ah = mh * 0.55;
      ctx.globalAlpha = 0.62 + 0.12 * Math.sin(tNorm * 6 + i);
      ctx.beginPath();
      ctx.moveTo(ax - aw * 0.5, floorY);
      ctx.lineTo(ax - aw * 0.5, floorY - ah * 0.65);
      ctx.quadraticCurveTo(ax, floorY - ah - 12, ax + aw * 0.5, floorY - ah * 0.65);
      ctx.lineTo(ax + aw * 0.5, floorY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Grand central dome + side domes + crescent finial
    const domeR = mw * 0.22;
    ctx.fillStyle = p.near;
    ctx.beginPath();
    ctx.arc(mx, floorY - mh, domeR, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crescent moon spire
    const spireTopY = floorY - mh - domeR - 30;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx, floorY - mh - domeR);
    ctx.lineTo(mx, spireTopY + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, spireTopY, 9, 0.35 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();

    // Twin tall minarets
    [-1, 1].forEach((side) => {
      const minX = mx + side * (mw * 0.54);
      const minH = height * 0.44;
      ctx.fillStyle = p.mid;
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 2;
      ctx.fillRect(minX - 14, floorY - minH, 28, minH);
      ctx.strokeRect(minX - 14, floorY - minH, 28, minH);
      // Balcony
      ctx.fillStyle = p.accent;
      ctx.fillRect(minX - 20, floorY - minH * 0.72, 40, 8);
      // Conical minaret cap + crescent
      ctx.fillStyle = p.near;
      ctx.beginPath();
      ctx.moveTo(minX - 16, floorY - minH);
      ctx.lineTo(minX, floorY - minH - 36);
      ctx.lineTo(minX + 16, floorY - minH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(minX, floorY - minH - 44, 6, 0.35 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    });
  } else if (setting === "church") {
    // Historic Cathedral / Church with Tall Steeple, Rose Window & Bell
    const cx = width * 0.5 - drift * 0.4;
    const cw = width * 0.42;
    const ch = height * 0.24;
    ctx.fillStyle = p.mid;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2;
    ctx.fillRect(cx - cw * 0.5, floorY - ch, cw, ch);
    ctx.strokeRect(cx - cw * 0.5, floorY - ch, cw, ch);
    // Side roofs
    ctx.fillStyle = p.near;
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.54, floorY - ch);
    ctx.lineTo(cx, floorY - ch - height * 0.1);
    ctx.lineTo(cx + cw * 0.54, floorY - ch);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Central Bell Tower & Steeple
    const tw = cw * 0.26;
    const th = height * 0.42;
    ctx.fillStyle = p.mid;
    ctx.fillRect(cx - tw * 0.5, floorY - th, tw, th);
    ctx.strokeRect(cx - tw * 0.5, floorY - th, tw, th);
    ctx.fillStyle = p.near;
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.58, floorY - th);
    ctx.lineTo(cx, floorY - th - height * 0.16);
    ctx.lineTo(cx + tw * 0.58, floorY - th);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Top Emblem Cross
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3.5;
    const crossBase = floorY - th - height * 0.16;
    ctx.beginPath();
    ctx.moveTo(cx, crossBase);
    ctx.lineTo(cx, crossBase - 24);
    ctx.moveTo(cx - 10, crossBase - 16);
    ctx.lineTo(cx + 10, crossBase - 16);
    ctx.stroke();
    // Stained Glass Rose Window & Side Arched Windows
    ctx.fillStyle = p.windowLit;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(cx, floorY - ch * 0.76, tw * 0.28, 0, Math.PI * 2);
    ctx.fill();
    [-0.32, 0.32].forEach((off) => {
      ctx.beginPath();
      ctx.arc(cx + cw * off, floorY - ch * 0.56, cw * 0.055, Math.PI, 0);
      ctx.lineTo(cx + cw * off + cw * 0.055, floorY - ch * 0.2);
      ctx.lineTo(cx + cw * off - cw * 0.055, floorY - ch * 0.2);
      ctx.closePath();
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  } else if (setting === "temple") {
    // Traditional Tiered Pagoda Temple & Ceremonial Gate with Swaying Lanterns
    const tx = width * 0.5 - drift * 0.4;
    const tiers = [
      { w: width * 0.34, y: floorY - height * 0.13, h: height * 0.13 },
      { w: width * 0.25, y: floorY - height * 0.26, h: height * 0.12 },
      { w: width * 0.17, y: floorY - height * 0.38, h: height * 0.11 },
    ];
    tiers.forEach((tr) => {
      ctx.fillStyle = p.mid;
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 2;
      ctx.fillRect(tx - tr.w * 0.36, tr.y, tr.w * 0.72, tr.h);
      ctx.strokeRect(tx - tr.w * 0.36, tr.y, tr.w * 0.72, tr.h);
      // Curved upturned pagoda eaves
      ctx.fillStyle = p.near;
      ctx.beginPath();
      ctx.moveTo(tx - tr.w * 0.58, tr.y - 6);
      ctx.quadraticCurveTo(tx, tr.y + 8, tx + tr.w * 0.58, tr.y - 6);
      ctx.lineTo(tx + tr.w * 0.44, tr.y + 12);
      ctx.lineTo(tx - tr.w * 0.44, tr.y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Finial spire
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tx, floorY - height * 0.38);
    ctx.lineTo(tx, floorY - height * 0.48);
    ctx.stroke();
    // Side swaying red lanterns
    [-1, 1].forEach((side, idx) => {
      const lx = tx + side * width * 0.24 + Math.sin(tNorm * 6 + idx) * 4;
      const ly = floorY - height * 0.16;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(lx - 6, ly - 17, 12, 4);
      ctx.fillRect(lx - 6, ly + 13, 12, 4);
    });
  }

  ctx.restore();
}

/**
 * Animated atmospheric overlays (fireflies, rain, snow, sparks, dust, stars, confetti).
 */
export function drawAtmosphere(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  atmosphere: AtmosphereKind;
  accentColor: string;
}) {
  const { ctx, width, height, tNorm, atmosphere, accentColor } = opts;
  if (atmosphere === "none") return;

  ctx.save();
  if (atmosphere === "rain") {
    ctx.strokeStyle = "rgba(186, 230, 253, 0.42)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 65; i++) {
      const rx = ((i * 53) % width);
      const ry = ((((i * 91) % 100) / 100 + tNorm * 2.4) % 1) * height;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 26);
      ctx.stroke();
    }
  } else if (atmosphere === "snow") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let i = 0; i < 48; i++) {
      const sx = (((i * 67) % 100) / 100) * width + Math.sin(tNorm * 5 + i) * 20;
      const sy = ((((i * 43) % 100) / 100 + tNorm * 0.55) % 1) * height;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (atmosphere === "fireflies") {
    for (let i = 0; i < 24; i++) {
      const fx = (((i * 83) % 100) / 100) * width + Math.sin(tNorm * 4 + i * 1.3) * 28;
      const fy = (((i * 41) % 78) / 100) * height + Math.cos(tNorm * 3.5 + i) * 18;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(tNorm * 9 + i * 2.1));
      ctx.fillStyle = i % 3 === 0 ? accentColor : "#fef08a";
      ctx.globalAlpha = pulse * 0.35;
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (atmosphere === "sparks") {
    for (let i = 0; i < 28; i++) {
      const sx = (((i * 59) % 100) / 100) * width + Math.sin(tNorm * 10 + i) * 16;
      const sy = (1 - (((i * 37) % 100) / 100 + tNorm * 1.2) % 1) * height;
      ctx.fillStyle = i % 2 === 0 ? "#fde047" : accentColor;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (atmosphere === "dust") {
    for (let i = 0; i < 36; i++) {
      const dx = (((i * 71) % 100) / 100) * width + Math.sin(tNorm * 2.5 + i) * 22;
      const dy = (((i * 47) % 100) / 100) * height;
      ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
      ctx.beginPath();
      ctx.arc(dx, dy, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (atmosphere === "stars") {
    for (let i = 0; i < 42; i++) {
      const sx = (((i * 89) % 100) / 100) * width;
      const sy = (((i * 29) % 62) / 100) * height;
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(tNorm * 6.5 + i * 1.9));
      ctx.fillStyle = i % 5 === 0 ? "#fef08a" : "#ffffff";
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (atmosphere === "confetti") {
    const colors = ["#22d3ee", "#f59e0b", "#fb7185", "#a3e635", "#c084fc", "#fde047"];
    for (let i = 0; i < 38; i++) {
      const cx = (((i * 61) % 100) / 100) * width + Math.sin(tNorm * 7 + i) * 26;
      const cy = ((((i * 53) % 100) / 100 + tNorm * 0.9) % 1) * height;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tNorm * 8 + i);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Draws an expressive, subtly animated story prop/object right inside the scene!
 */
export function drawStoryProp(opts: {
  ctx: CanvasRenderingContext2D;
  prop: StoryPropItem;
  width: number;
  height: number;
  tNorm: number;
  accentColor: string;
}) {
  const { ctx, prop, width, height, tNorm, accentColor } = opts;
  const px = prop.x * width;
  const py = prop.y * height;
  const u = (Math.min(width, height) / 680) * prop.scale;
  const bob = Math.sin(tNorm * Math.PI * 2 + px * 0.01) * 5 * u;
  const pulse = 0.85 + 0.15 * Math.sin(tNorm * Math.PI * 4 + py * 0.01);

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(u, u);

  switch (prop.kind) {
    case "solar_lamp": {
      // Glowing halo + pole + lantern cap
      const g = ctx.createRadialGradient(0, -56, 6, 0, -56, 86 * pulse);
      g.addColorStop(0, "rgba(254, 240, 138, 0.78)");
      g.addColorStop(0.5, "rgba(245, 158, 11, 0.25)");
      g.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -56, 86 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.fillRect(-5, -46, 10, 62);
      ctx.fillRect(-18, 12, 36, 8);
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -56, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny mini solar wing
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(-26, -34, 20, 10);
      break;
    }
    case "lightbulb": {
      ctx.translate(0, bob);
      const g = ctx.createRadialGradient(0, -14, 4, 0, -14, 62 * pulse);
      g.addColorStop(0, "rgba(254, 240, 138, 0.85)");
      g.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -14, 62 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -14, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.fillRect(-10, 7, 20, 13);
      break;
    }
    case "sun_panel": {
      ctx.rotate(-0.18);
      ctx.fillStyle = "#334155";
      ctx.fillRect(-5, 0, 10, 34);
      ctx.fillStyle = "#0284c7";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.fillRect(-44, -28, 88, 34);
      ctx.strokeRect(-44, -28, 88, 34);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.7)";
      ctx.lineWidth = 1.6;
      for (let i = -22; i <= 22; i += 22) {
        ctx.beginPath(); ctx.moveTo(i, -28); ctx.lineTo(i, 6); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-44, -11); ctx.lineTo(44, -11); ctx.stroke();
      break;
    }
    case "battery": {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3;
      ctx.fillRect(-24, -40, 48, 62);
      ctx.strokeRect(-24, -40, 48, 62);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(-10, -48, 20, 8);
      const fillH = Math.max(10, 50 * ((Math.sin(tNorm * Math.PI * 2) * 0.35 + 0.65)));
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(-18, 16 - fillH, 36, fillH);
      break;
    }
    case "robot": {
      ctx.translate(0, bob * 0.6);
      ctx.fillStyle = "#94a3b8";
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3;
      // Body
      ctx.fillRect(-24, -20, 48, 42);
      ctx.strokeRect(-24, -20, 48, 42);
      // Head
      ctx.fillRect(-20, -56, 40, 32);
      ctx.strokeRect(-20, -56, 40, 32);
      // Antenna
      ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, -70); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(0, -72, 5, 0, Math.PI * 2); ctx.fill();
      // Glowing eyes
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath(); ctx.arc(-8, -40, 5, 0, Math.PI * 2); ctx.arc(8, -40, 5, 0, Math.PI * 2); ctx.fill();
      // Chest core
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.arc(0, 0, 9 * pulse, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "rocket": {
      ctx.translate(0, bob * 1.4);
      ctx.rotate(-0.35);
      // Exhaust flame
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(-12, 24);
      ctx.lineTo(12, 24);
      ctx.lineTo(0, 56 + 14 * pulse);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(-6, 24);
      ctx.lineTo(6, 24);
      ctx.lineTo(0, 42 + 8 * pulse);
      ctx.closePath();
      ctx.fill();
      // Hull
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.quadraticCurveTo(22, -10, 16, 24);
      ctx.lineTo(-16, 24);
      ctx.quadraticCurveTo(-22, -10, 0, -50);
      ctx.fill();
      ctx.stroke();
      // Nose & fins
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(11, -24); ctx.lineTo(-11, -24); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(-28, 28); ctx.lineTo(-14, 24); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16, 8); ctx.lineTo(28, 28); ctx.lineTo(14, 24); ctx.closePath(); ctx.fill();
      // Porthole
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(0, -4, 8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "planet": {
      ctx.translate(0, bob * 0.7);
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 0, 50, 12, -0.25, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case "laptop": {
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3;
      ctx.fillRect(-34, -36, 68, 42);
      ctx.strokeRect(-34, -36, 68, 42);
      // Glowing screen code lines
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(-26, -28, 28, 4);
      ctx.fillStyle = "#a3e635";
      ctx.fillRect(-26, -20, 42, 4);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(-26, -12, 22, 4);
      // Base
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.moveTo(-42, 12); ctx.lineTo(-34, 6); ctx.lineTo(34, 6); ctx.lineTo(42, 12); ctx.closePath();
      ctx.fill();
      break;
    }
    case "server": {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2.5;
      ctx.fillRect(-24, -52, 48, 70);
      ctx.strokeRect(-24, -52, 48, 70);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-18, -44 + i * 16, 36, 11);
        ctx.fillStyle = (Math.floor(tNorm * 8) + i) % 2 === 0 ? "#4ade80" : accentColor;
        ctx.beginPath(); ctx.arc(12, -38 + i * 16, 3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "book": {
      ctx.translate(0, bob * 0.5);
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(-22, -26, -38, -14); ctx.lineTo(-38, 22); ctx.quadraticCurveTo(-20, 12, 0, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(22, -26, 38, -14); ctx.lineTo(38, 22); ctx.quadraticCurveTo(20, 12, 0, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case "chart": {
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2.5;
      ctx.fillRect(-38, -36, 76, 56);
      ctx.strokeRect(-38, -36, 76, 56);
      const bars = [0.25, 0.45, 0.65, 0.9];
      bars.forEach((b, i) => {
        const bh = 42 * b * Math.min(1, tNorm * 2.2 + 0.2);
        ctx.fillStyle = i === 3 ? "#4ade80" : accentColor;
        ctx.fillRect(-28 + i * 16, 14 - bh, 11, bh);
      });
      break;
    }
    case "gear": {
      ctx.rotate(tNorm * Math.PI * 2);
      ctx.fillStyle = "#94a3b8";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      const teeth = 8;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const ang = (i / (teeth * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? 32 : 23;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "trophy": {
      ctx.translate(0, bob * 0.4);
      const g = ctx.createRadialGradient(0, -18, 4, 0, -18, 56 * pulse);
      g.addColorStop(0, "rgba(250, 204, 21, 0.6)");
      g.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -18, 56 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#a16207";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-24, -38); ctx.lineTo(24, -38); ctx.quadraticCurveTo(22, 0, 0, 4); ctx.quadraticCurveTo(-22, 0, -24, -38); ctx.fill(); ctx.stroke();
      ctx.fillRect(-6, 4, 12, 16);
      ctx.fillRect(-20, 18, 40, 10);
      break;
    }
    case "treasure": {
      ctx.fillStyle = "#92400e";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.fillRect(-30, -14, 60, 34);
      ctx.strokeRect(-30, -14, 60, 34);
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.arc(0, -14, 30, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(-6, -4, 12, 12);
      break;
    }
    case "house": {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.fillRect(-34, -22, 68, 44);
      ctx.strokeRect(-34, -22, 68, 44);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(-42, -20); ctx.lineTo(0, -56); ctx.lineTo(42, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.fillRect(-22, -10, 16, 16);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(6, -6, 18, 28);
      break;
    }
    case "tree": {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-8, -16, 16, 42);
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.arc(0, -34, 28, 0, Math.PI * 2); ctx.arc(-20, -24, 18, 0, Math.PI * 2); ctx.arc(20, -24, 18, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "palm": {
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(10, -14, -4, -46); ctx.stroke();
      ctx.fillStyle = "#16a34a";
      [-2.4, -1.6, -0.7, 0.2, 0.9].forEach((ang) => {
        ctx.save(); ctx.translate(-4, -46); ctx.rotate(ang);
        ctx.beginPath(); ctx.ellipse(20, 0, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      break;
    }
    case "cactus": {
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-18, -8); ctx.lineTo(-18, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(18, -2); ctx.lineTo(18, -18); ctx.stroke();
      break;
    }
    case "mosque_bld": {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.4;
      ctx.fillRect(-38, -22, 76, 44);
      ctx.strokeRect(-38, -22, 76, 44);
      // Central dome
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.arc(0, -22, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Twin minarets
      [-32, 32].forEach((mx) => {
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(mx - 6, -50, 12, 72);
        ctx.strokeRect(mx - 6, -50, 12, 72);
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.moveTo(mx - 8, -50); ctx.lineTo(mx, -64); ctx.lineTo(mx + 8, -50); ctx.closePath(); ctx.fill();
      });
      // Arched doorway
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(0, 6, 10, Math.PI, 0); ctx.lineTo(10, 22); ctx.lineTo(-10, 22); ctx.closePath(); ctx.fill();
      break;
    }
    case "church_bld": {
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.4;
      ctx.fillRect(-34, -22, 68, 44);
      ctx.strokeRect(-34, -22, 68, 44);
      // Steeple tower
      ctx.fillRect(-14, -48, 28, 70);
      ctx.strokeRect(-14, -48, 28, 70);
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.moveTo(-18, -48); ctx.lineTo(0, -76); ctx.lineTo(18, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Cross
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(0, -90); ctx.moveTo(-6, -84); ctx.lineTo(6, -84); ctx.stroke();
      // Stained glass circle
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(0, -28, 7, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "temple_bld": {
      ctx.fillStyle = "#991b1b";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.4;
      // Ceremonial pillars
      ctx.fillRect(-26, -34, 10, 56);
      ctx.fillRect(16, -34, 10, 56);
      // Curved double pagoda beam
      ctx.beginPath();
      ctx.moveTo(-42, -38);
      ctx.quadraticCurveTo(0, -28, 42, -38);
      ctx.lineTo(36, -26);
      ctx.lineTo(-36, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-30, -18, 60, 8);
      break;
    }
    case "car": {
      const wheelRot = tNorm * Math.PI * 10;
      ctx.translate(0, Math.sin(tNorm * 28) * 1.2);
      // Chassis
      ctx.fillStyle = accentColor;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.fillRect(-44, -14, 88, 24);
      ctx.strokeRect(-44, -14, 88, 24);
      ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(-14, -34); ctx.lineTo(18, -34); ctx.lineTo(30, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Windows
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath(); ctx.moveTo(-20, -16); ctx.lineTo(-12, -30); ctx.lineTo(14, -30); ctx.lineTo(22, -16); ctx.closePath(); ctx.fill();
      // Glowing headlight
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(38, -10, 7, 8);
      // Spinning Wheels
      [-24, 24].forEach((wx) => {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(wx, 12, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(wheelRot) * 7, 12 + Math.sin(wheelRot) * 7);
        ctx.lineTo(wx - Math.cos(wheelRot) * 7, 12 - Math.sin(wheelRot) * 7);
        ctx.stroke();
      });
      break;
    }
    case "sports_car": {
      const wheelRot = tNorm * Math.PI * 14;
      ctx.translate(Math.sin(tNorm * Math.PI * 2) * 8, 0);
      // Aerodynamic sleek body + spoiler
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(-48, 8);
      ctx.lineTo(-46, -10);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-6, -30);
      ctx.lineTo(22, -30);
      ctx.lineTo(48, -8);
      ctx.lineTo(50, 8);
      ctx.closePath();
      ctx.fill();
      // Spoiler wing
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-50, -22, 14, 5);
      ctx.fillRect(-42, -18, 4, 8);
      // Tinted cockpit glass
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.moveTo(-16, -14); ctx.lineTo(-4, -27); ctx.lineTo(18, -27); ctx.lineTo(30, -14); ctx.closePath(); ctx.fill();
      // Headlight beam
      ctx.fillStyle = "rgba(254, 240, 138, 0.36)";
      ctx.beginPath(); ctx.moveTo(48, -6); ctx.lineTo(96, -18); ctx.lineTo(96, 12); ctx.closePath(); ctx.fill();
      // Racing wheels
      [-28, 28].forEach((wx) => {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(wx, 11, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(wheelRot) * 7, 11 + Math.sin(wheelRot) * 7);
        ctx.lineTo(wx - Math.cos(wheelRot) * 7, 11 - Math.sin(wheelRot) * 7);
        ctx.stroke();
      });
      break;
    }
    case "suv": {
      ctx.fillStyle = accentColor;
      ctx.fillRect(-44, -34, 84, 42);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-38, -38, 66, 4); // Roof rack
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(-36, -28, 28, 16);
      ctx.fillRect(-2, -28, 32, 16);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(35, -10, 6, 9);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(-26, 12, 13, 0, Math.PI * 2); ctx.arc(26, 12, 13, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "bus": {
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.fillRect(-52, -38, 104, 48);
      ctx.strokeRect(-52, -38, 104, 48);
      ctx.fillStyle = "#bae6fd";
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(-44 + i * 24, -30, 18, 16);
      }
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(46, -6, 6, 9);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(-30, 13, 11, 0, Math.PI * 2); ctx.arc(30, 13, 11, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "train": {
      ctx.translate(Math.sin(tNorm * Math.PI * 2) * 10, 0);
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-54, 10);
      ctx.lineTo(-54, -28);
      ctx.lineTo(30, -28);
      ctx.quadraticCurveTo(56, -24, 58, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.fillRect(-54, -6, 108, 7);
      ctx.fillStyle = "#0284c7";
      for (let i = 0; i < 3; i++) ctx.fillRect(-46 + i * 24, -22, 18, 11);
      ctx.beginPath(); ctx.moveTo(32, -22); ctx.lineTo(48, -10); ctx.lineTo(32, -10); ctx.closePath(); ctx.fill();
      break;
    }
    case "airplane": {
      ctx.translate(Math.sin(tNorm * Math.PI * 2) * 12, bob * 1.3);
      ctx.rotate(-0.12);
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      // Fuselage
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing & Tail
      ctx.fillStyle = accentColor;
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-24, -34); ctx.lineTo(-2, -34); ctx.lineTo(14, -4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-42, -4); ctx.lineTo(-52, -24); ctx.lineTo(-34, -24); ctx.lineTo(-28, -4); ctx.closePath(); ctx.fill();
      // Windows
      ctx.fillStyle = "#0284c7";
      for (let i = -24; i <= 20; i += 11) {
        ctx.beginPath(); ctx.arc(i, -2, 3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "bicycle": {
      const wheelRot = tNorm * Math.PI * 10;
      [-26, 26].forEach((wx) => {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(wx, 10, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wx + Math.cos(wheelRot) * 14, 10 + Math.sin(wheelRot) * 14);
        ctx.lineTo(wx - Math.cos(wheelRot) * 14, 10 - Math.sin(wheelRot) * 14);
        ctx.stroke();
      });
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-26, 10); ctx.lineTo(-4, -14); ctx.lineTo(18, -14); ctx.lineTo(26, 10);
      ctx.moveTo(-4, -14); ctx.lineTo(2, 10); ctx.lineTo(-26, 10);
      ctx.moveTo(18, -14); ctx.lineTo(14, -24); ctx.lineTo(24, -24);
      ctx.stroke();
      break;
    }
    case "truck": {
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.fillRect(-48, -32, 62, 40);
      ctx.strokeRect(-48, -32, 62, 40);
      ctx.fillStyle = accentColor;
      ctx.fillRect(14, -20, 30, 28);
      ctx.strokeRect(14, -20, 30, 28);
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(22, -16, 18, 12);
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(-28, 12, 12, 0, Math.PI * 2); ctx.arc(28, 12, 12, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "boat": {
      ctx.translate(0, bob * 0.8);
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(38, 0); ctx.lineTo(26, 20); ctx.lineTo(-26, 20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(28, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
      break;
    }
    case "sword": {
      ctx.rotate(-0.6);
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(7, 10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(-18, 10, 36, 7);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-4, 17, 8, 18);
      break;
    }
    case "shield": {
      ctx.fillStyle = accentColor;
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34); ctx.lineTo(26, -24); ctx.quadraticCurveTo(24, 16, 0, 34); ctx.quadraticCurveTo(-24, 16, -26, -24); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }
    case "heart": {
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.bezierCurveTo(-34, -8, -28, -34, 0, -14);
      ctx.bezierCurveTo(28, -34, 34, -8, 0, 18);
      ctx.fill();
      break;
    }
    case "idea_spark": {
      ctx.rotate(tNorm * Math.PI * 1.5);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? 30 : 9;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "hourglass": {
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3.5;
      ctx.fillStyle = "rgba(254, 240, 138, 0.72)";
      ctx.beginPath(); ctx.moveTo(-20, -32); ctx.lineTo(20, -32); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, 32); ctx.lineTo(20, 32); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case "key": {
      ctx.rotate(-0.4);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(-18, 0, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(30, 0); ctx.moveTo(16, 0); ctx.lineTo(16, 12); ctx.moveTo(26, 0); ctx.lineTo(26, 9); ctx.stroke();
      break;
    }
    case "campfire": {
      ctx.fillStyle = "#78350f";
      ctx.save(); ctx.rotate(0.28); ctx.fillRect(-26, 12, 52, 9); ctx.restore();
      ctx.save(); ctx.rotate(-0.28); ctx.fillRect(-26, 12, 52, 9); ctx.restore();
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(-18, 14); ctx.quadraticCurveTo(-8, -22 - 10 * pulse, 0, -36 - 10 * pulse); ctx.quadraticCurveTo(14, -18, 18, 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(-9, 14); ctx.quadraticCurveTo(0, -14 * pulse, 9, 14); ctx.closePath(); ctx.fill();
      break;
    }
    case "flag": {
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-14, 28); ctx.lineTo(-14, -44); ctx.stroke();
      const wave = Math.sin(tNorm * 8) * 6;
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(-12, -44);
      ctx.quadraticCurveTo(10, -48 + wave, 34, -36 - wave);
      ctx.lineTo(-12, -16);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

/**
 * Foreground cinematic FX: lens flare, dramatic vignette, and optional 2.39:1 film letterbox bars.
 */
export function drawArtisticFxFront(opts: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tNorm: number;
  accentColor: string;
  lensFlare?: boolean;
  vignette?: boolean;
  cinematicBars?: boolean;
}) {
  const { ctx, width, height, tNorm, accentColor, lensFlare, vignette, cinematicBars } = opts;

  if (lensFlare) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const fx = width * (0.18 + tNorm * 0.62);
    const fy = height * 0.21;
    const g = ctx.createRadialGradient(fx, fy, 4, fx, fy, width * 0.26);
    g.addColorStop(0, "rgba(255, 255, 255, 0.44)");
    g.addColorStop(0.18, "rgba(254, 240, 138, 0.22)");
    g.addColorStop(0.45, `${accentColor || "#38bdf8"}18`);
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, width * 0.26, 0, Math.PI * 2);
    ctx.fill();

    // Anamorphic horizontal light streak with soft tapered fade
    const streak = ctx.createLinearGradient(0, fy, width, fy);
    streak.addColorStop(0, "rgba(0,0,0,0)");
    streak.addColorStop(0.32, `${accentColor || "#38bdf8"}40`);
    streak.addColorStop(0.5, "rgba(255, 255, 255, 0.48)");
    streak.addColorStop(0.68, `${accentColor || "#38bdf8"}40`);
    streak.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = streak;
    ctx.fillRect(0, fy - 2.5, width, 5);

    // Secondary optical lens ghost discs opposite center
    const cx = width * 0.5;
    const cy = height * 0.5;
    [0.42, 0.78, 1.18].forEach((mult, idx) => {
      const gx = cx - (fx - cx) * mult;
      const gy = cy - (fy - cy) * mult;
      const gr = Math.min(width, height) * (0.018 + idx * 0.014);
      ctx.globalAlpha = 0.14 - idx * 0.03;
      ctx.fillStyle = idx === 1 ? "#fde68a" : accentColor || "#38bdf8";
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Subtle Astra 6.3 warm/cool split-tone atmospheric polish
  if (vignette) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    const grade = ctx.createLinearGradient(0, 0, width, height);
    grade.addColorStop(0, "rgba(254, 243, 199, 0.12)");
    grade.addColorStop(0.5, "rgba(128, 128, 128, 0)");
    grade.addColorStop(1, "rgba(30, 58, 138, 0.18)");
    ctx.fillStyle = grade;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    ctx.save();
    const vg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      Math.min(width, height) * 0.34,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.74
    );
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(0.75, "rgba(4, 7, 14, 0.18)");
    vg.addColorStop(1, "rgba(2, 6, 18, 0.62)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (cinematicBars) {
    ctx.save();
    const barH = Math.round(height * 0.068);
    ctx.fillStyle = "#03060c";
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);
    // Razor-thin luminous edge pinstripe on letterbox border
    ctx.fillStyle = `${accentColor || "#38bdf8"}2a`;
    ctx.fillRect(0, barH, width, 1);
    ctx.fillRect(0, height - barH - 1, width, 1);
    ctx.restore();
  }
}
