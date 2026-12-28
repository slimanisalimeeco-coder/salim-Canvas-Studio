import {
  MEGA_GRAPHIC_ITEMS,
  type GraphicLibraryItem,
  type GraphicOverlayFrame,
  type GraphicResolvedImage,
  type SceneGraphicOverlay,
} from "./megaGraphicLibrary";
import {
  UNIVERSAL_ICON_ATLAS,
  type IconPresentationStyle,
  type UniversalIconItem,
} from "./universalIconAtlas";

export interface SceneIconOverlay {
  id: string;
  iconId: string;
  label: string;
  x: number; // 0..1
  y: number; // 0..1
  scale: number; // 0.5..1.6
  styleMode: IconPresentationStyle;
  showLabel: boolean;
}

export interface AutoMatchSceneInput {
  id: string;
  headline: string;
  narration: string;
  dialogue?: string;
}

export interface AutoMediaResult {
  photoOverlays: Record<string, SceneGraphicOverlay[]>;
  iconOverlays: Record<string, SceneIconOverlay[]>;
  usedAi?: boolean;
}

interface SmartMatchApiItem {
  sceneId: string;
  photo: GraphicResolvedImage | null;
  labelAr?: string;
  labelEn?: string;
  iconKeywords?: string[];
  showPhoto?: boolean;
  preferredTitle?: string;
}

const STOP_WORDS = new Set([
  // Arabic grammar & narration filler
  "في", "من", "على", "الي", "عن", "مع", "هذا", "هذه", "ذلك", "تلك", "التي", "الذي", "الذين",
  "ما", "ماذا", "كيف", "لماذا", "اين", "متي", "هل", "ان", "كان", "كانت", "يكون", "بين", "حول",
  "كل", "بعض", "بعد", "قبل", "خلال", "عند", "او", "ثم", "لكن", "حتي", "اذا", "اكثر", "اقل",
  "قد", "لقد", "تم", "يتم", "وهو", "وهي", "كما", "انه", "انها", "بسبب", "لذلك", "منها", "منه",
  "قصة", "مشهد", "تقرير", "خاص", "نشرة", "مقال", "وثائقي", "جديد", "جديدة", "بداية", "نهاية",
  "الخلاصة", "المقدمة", "خلاصة", "مقدمة", "اخبار", "عاجل", "اول", "اولي", "العالم", "عالم",
  "اليوم", "الان", "هناك", "حيث", "غير", "فقط", "ايضا", "جدا", "بشكل", "دائما", "احيانا",
  "حقيقة", "حقايق", "حقائق", "مذهل", "مذهلة", "صادم", "صادمة", "مفاجئ", "مفاجئة", "غريب",
  "غريبة", "اغرب", "اخطر", "اكبر", "اصغر", "اقوي", "اقوى", "اهم", "اشهر", "افضل", "اسوا",
  "سر", "اسرار", "رحلة", "تطور", "تطورات", "مستقبل", "اكتشاف", "اكتشافات", "ظاهرة", "ظواهر",
  "معلومة", "معلومات", "تجربة", "دراسة", "ابحاث", "بحث", "امر", "شيء", "اشياء", "طريقة", "طرق",
  "سبب", "اسباب", "نتيجة", "نتائج", "تاثير", "فائدة", "فوائد", "خطر", "اخطار", "مخاطر", "تحذير",
  "الاخير", "اخير", "راح", "تصدق", "تعرف", "تخيل", "شاهد", "اكتشف", "تعلم", "كيف", "لماذا",
  "دولة", "دول", "عربية", "عربي", "عام", "سنة", "سنوات", "قرن", "مليون", "مليار", "دقيقة",
  "ثانية", "ساعة", "نقطة", "مرحلة", "مراحل", "فصل", "جزء", "خطوة", "خطوات", "سؤال", "جواب",
  "قوة", "سرعة", "كبير", "كبيرة", "صغير", "صغيرة", "طويل", "طويلة", "سريع", "سريعة", "مهم",
  "مهمة", "حياة", "تاريخ", "زمن", "وقت", "مكان", "ناس", "اشخاص", "شخص", "رجل", "امراة",
  "فكرة", "افكار", "موضوع", "حديث", "كلام", "خبر", "تفاصيل", "مثال", "امثلة", "دور", "نوع",
  "انواع", "شكل", "اشكال", "حال", "حالة", "نظام", "عمل", "يعمل", "تعمل", "يمكن", "تستطيع",
  "يستطيع", "يقول", "تقول", "يؤدي", "تؤدي", "يساعد", "تساعد", "يجعل", "تجعل", "تبدو", "يبدو",
  "واحد", "واحدة", "اثنين", "ثلاثة", "اربع", "خمس", "الجميع", "الكل", "نحن", "انت", "انتم",
  "هم", "هنا", "معا", "ضد", "نحو", "دون", "بدون", "فوق", "تحت", "داخل", "خارج", "منذ", "عبر",
  // English grammar & narration filler
  "the", "and", "for", "with", "that", "this", "from", "into", "about", "what", "when", "where",
  "why", "how", "are", "was", "were", "will", "have", "has", "had", "been", "being", "their",
  "they", "them", "there", "here", "more", "most", "some", "many", "such", "than", "then", "also",
  "story", "scene", "report", "news", "new", "first", "final", "summary", "video", "part", "intro",
  "truth", "secret", "secrets", "shocking", "amazing", "incredible", "fact", "facts", "journey",
  "future", "history", "world", "today", "never", "ever", "just", "very", "like", "make", "makes",
  "most", "best", "worst", "biggest", "deadliest", "dangerous", "important", "reason", "effect",
  "impact", "discovery", "science", "study", "life", "time", "people", "person", "thing", "things",
  "way", "ways", "part", "step", "question", "answer", "know", "believe", "last", "one", "two",
]);

function normalizeText(raw: string): string {
  return raw
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function tokenize(raw: string): string[] {
  const norm = normalizeText(raw);
  const out: string[] = [];
  for (const w of norm.split(" ")) {
    if (w.length < 3) continue;
    const stripped = w.startsWith("ال") && w.length >= 5 ? w.slice(2) : w;
    if (STOP_WORDS.has(w) || STOP_WORDS.has(stripped)) continue;
    out.push(stripped);
    if (stripped !== w && stripped.length >= 3) out.push(w);
  }
  return Array.from(new Set(out));
}

function containsWholePhrase(haystack: string, phrase: string): boolean {
  if (!haystack || !phrase || phrase.length < 3) return false;
  const padded = ` ${haystack} `;
  return padded.includes(` ${phrase} `) || padded.includes(` ال${phrase} `);
}

// Precompute normalized search strings once
const indexedGraphics = MEGA_GRAPHIC_ITEMS.map((item) => {
  const normAr = normalizeText(item.labelAr);
  const normEn = normalizeText(item.labelEn);
  const normWiki = normalizeText(item.wikiTitle);
  const normTag = normalizeText(item.tagAr || "");
  return {
    item,
    normAr,
    normEn,
    normWiki,
    normTag,
    exactTokens: new Set([
      ...tokenize(item.labelAr),
      ...tokenize(item.labelEn),
      ...tokenize(item.wikiTitle),
    ]),
  };
});

const indexedIcons = UNIVERSAL_ICON_ATLAS.map((item) => {
  const normAr = normalizeText(item.ar);
  const normEn = normalizeText(item.en);
  const normTags = normalizeText(item.tags);
  return {
    item,
    normAr,
    normEn,
    normTags,
    exactTokens: new Set([
      ...tokenize(item.ar),
      ...tokenize(item.en),
      ...tokenize(item.tags),
    ]),
  };
});

export function matchBestGraphicItems(
  headline: string,
  narration: string,
  usedIds: Set<string>,
  maxResults = 1,
  topic = ""
): GraphicLibraryItem[] {
  const hNorm = normalizeText(headline);
  const bNorm = normalizeText(narration);
  const tNorm = normalizeText(topic);
  const hToks = tokenize(headline);
  const bToks = tokenize(narration);
  const tToks = tokenize(topic);

  const scored: Array<{ item: GraphicLibraryItem; score: number }> = [];
  for (const entry of indexedGraphics) {
    let score = 0;

    // Strong whole-phrase matches
    if (containsWholePhrase(hNorm, entry.normAr)) score += 48;
    else if (containsWholePhrase(bNorm, entry.normAr)) score += 34;
    if (containsWholePhrase(tNorm, entry.normAr)) score += 18;

    if (containsWholePhrase(hNorm, entry.normEn)) score += 48;
    else if (containsWholePhrase(bNorm, entry.normEn)) score += 34;
    if (containsWholePhrase(tNorm, entry.normEn)) score += 18;

    // Strict token overlap (no loose substring matches that cause false hits)
    for (const tok of hToks) {
      if (entry.exactTokens.has(tok)) score += 16;
    }
    for (const tok of bToks) {
      if (entry.exactTokens.has(tok)) score += 9;
    }
    for (const tok of tToks) {
      if (entry.exactTokens.has(tok)) score += 7;
    }

    // Require genuine relevance (either phrase match or at least 1 strong headline/narration token)
    const hasSceneHit =
      containsWholePhrase(hNorm, entry.normAr) ||
      containsWholePhrase(bNorm, entry.normAr) ||
      containsWholePhrase(hNorm, entry.normEn) ||
      containsWholePhrase(bNorm, entry.normEn) ||
      hToks.some((t) => entry.exactTokens.has(t)) ||
      bToks.some((t) => entry.exactTokens.has(t));

    if (!hasSceneHit) continue;
    if (usedIds.has(entry.item.id)) score -= 24;

    if (score >= 12) {
      scored.push({ item: entry.item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((s) => s.item);
}

export function matchBestIconItems(
  headline: string,
  narration: string,
  usedIds: Set<string>,
  maxResults = 1,
  extraKeywords: string[] = [],
  topic = ""
): UniversalIconItem[] {
  const kwJoined = extraKeywords.join(" ");
  const kwNorm = normalizeText(kwJoined);
  const hNorm = normalizeText(headline);
  const bNorm = normalizeText(narration);
  const tNorm = normalizeText(topic);

  const kwToks = tokenize(kwJoined);
  const hToks = tokenize(headline);
  const bToks = tokenize(narration);
  const tToks = tokenize(topic);

  const scored: Array<{ item: UniversalIconItem; score: number }> = [];
  for (const entry of indexedIcons) {
    let score = 0;

    // LLM-suggested concrete icon keywords get highest precision weight
    if (kwNorm) {
      if (containsWholePhrase(kwNorm, entry.normEn)) score += 46;
      if (containsWholePhrase(kwNorm, entry.normAr)) score += 46;
      for (const tok of kwToks) {
        if (entry.exactTokens.has(tok)) score += 22;
      }
    }

    if (containsWholePhrase(hNorm, entry.normAr)) score += 40;
    else if (containsWholePhrase(bNorm, entry.normAr)) score += 26;
    if (containsWholePhrase(hNorm, entry.normEn)) score += 40;
    else if (containsWholePhrase(bNorm, entry.normEn)) score += 26;

    for (const tok of hToks) {
      if (entry.exactTokens.has(tok)) score += 14;
    }
    for (const tok of bToks) {
      if (entry.exactTokens.has(tok)) score += 8;
    }
    for (const tok of tToks) {
      if (entry.exactTokens.has(tok)) score += 6;
    }

    if (score > 0 && usedIds.has(entry.item.id)) {
      score -= 18;
    }
    // High bar: never attach an unrelated icon!
    if (score >= 12) {
      scored.push({ item: entry.item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((s) => s.item);
}

/**
 * Automatically populates topic-matched real photos (AI visual research + Wikipedia verification
 * + Mega Graphic Library fallback) AND genuinely relevant vector icons from Universal Icon Atlas.
 * Never attaches random unrelated icons or off-topic images.
 */
export async function autoPopulateSceneMedia(
  scenes: AutoMatchSceneInput[],
  opts: {
    lang: "ar" | "en";
    isRtl?: boolean;
    topic?: string;
    sourceSummary?: string;
    includePhotos?: boolean;
    includeIcons?: boolean;
    frame?: GraphicOverlayFrame;
    iconStyle?: IconPresentationStyle;
    onProgress?: (msg: string) => void;
  }
): Promise<AutoMediaResult> {
  const isAr = opts.lang === "ar";
  const isRtl = opts.isRtl ?? isAr;
  const topic = String(opts.topic || "").trim();
  const sourceSummary = String(opts.sourceSummary || "").trim();
  const includePhotos = opts.includePhotos ?? true;
  const includeIcons = opts.includeIcons ?? true;
  const frame: GraphicOverlayFrame = opts.frame ?? "card";
  const iconStyle: IconPresentationStyle = opts.iconStyle ?? "glass_carbon";

  const photoOverlays: Record<string, SceneGraphicOverlay[]> = {};
  const iconOverlays: Record<string, SceneIconOverlay[]> = {};
  const usedImageUrls = new Set<string>();
  const usedGraphicIds = new Set<string>();
  const usedIconIds = new Set<string>();

  // ─── Tier 1: AI Topic-Aware Visual Research (exact Wikipedia photos + icon keywords) ───
  const smartBySceneId = new Map<string, SmartMatchApiItem>();
  let usedAi = false;
  if (scenes.length > 0 && (includePhotos || includeIcons)) {
    opts.onProgress?.(
      isAr
        ? "جارٍ تحليل الموضوع واختيار صور مطابقة لكل مشهد..."
        : "Analyzing topic to match relevant photos for each scene..."
    );
    try {
      const resp = await fetch("/api/graphics/smart-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          sourceSummary,
          lang: opts.lang,
          scenes: scenes.map((s) => ({
            id: s.id,
            headline: s.headline,
            narration: s.narration,
          })),
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { usedAi?: boolean; matches?: SmartMatchApiItem[] };
        usedAi = Boolean(data.usedAi);
        for (const m of data.matches || []) {
          if (m.sceneId) smartBySceneId.set(m.sceneId, m);
        }
      }
    } catch {
      // Gracefully fall back to curated topic-aware matcher below
    }
  }

  // Apply Tier 1 resolved photos (deduplicated) & collect scenes still needing a photo
  const scenesNeedingCuratedPhoto: AutoMatchSceneInput[] = [];
  for (const sc of scenes) {
    const smart = smartBySceneId.get(sc.id);
    if (includePhotos) {
      if (smart?.photo && smart.photo.imageUrl && !usedImageUrls.has(smart.photo.imageUrl)) {
        usedImageUrls.add(smart.photo.imageUrl);
        const rawTitle = isAr
          ? smart.labelAr || smart.preferredTitle || smart.photo.title
          : smart.labelEn || smart.preferredTitle || smart.photo.title;
        photoOverlays[sc.id] = [
          {
            id: `gfx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: rawTitle.slice(0, 38),
            imageUrl: smart.photo.imageUrl,
            proxyUrl: smart.photo.proxyUrl,
            category: "topic_matched",
            x: isRtl ? 0.19 : 0.81,
            y: 0.34,
            scale: 0.72,
            rotation: 0,
            opacity: 1,
            frame,
            showLabel: true,
          },
        ];
      } else if (smart?.showPhoto !== false) {
        scenesNeedingCuratedPhoto.push(sc);
      }
    }

    if (includeIcons) {
      const iconKeywords = smart?.iconKeywords || [];
      const iHits = matchBestIconItems(
        sc.headline,
        sc.narration,
        usedIconIds,
        1,
        iconKeywords,
        topic
      );
      if (iHits[0]) {
        usedIconIds.add(iHits[0].id);
        iconOverlays[sc.id] = [
          {
            id: `ico_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            iconId: iHits[0].id,
            label: isAr ? iHits[0].ar : iHits[0].en,
            x: isRtl ? 0.14 : 0.86,
            y: 0.68,
            scale: 0.92,
            styleMode: iconStyle,
            showLabel: true,
          },
        ];
      }
    }
  }

  // ─── Tier 2: Strict Curated Library fallback for scenes without an AI photo ───
  if (includePhotos && scenesNeedingCuratedPhoto.length > 0) {
    const chosenGraphicsByScene = new Map<string, GraphicLibraryItem>();
    const scenesNeedingTopicSearch: AutoMatchSceneInput[] = [];

    for (const sc of scenesNeedingCuratedPhoto) {
      const smartKws = (smartBySceneId.get(sc.id)?.iconKeywords || []).join(" ");
      const gHits = matchBestGraphicItems(
        `${sc.headline} ${smartKws}`,
        sc.narration,
        usedGraphicIds,
        1,
        topic
      );
      if (gHits[0]) {
        chosenGraphicsByScene.set(sc.id, gHits[0]);
        usedGraphicIds.add(gHits[0].id);
      } else {
        scenesNeedingTopicSearch.push(sc);
      }
    }

    if (chosenGraphicsByScene.size > 0) {
      opts.onProgress?.(
        isAr ? "جارٍ جلب صور المكتبة المطابقة للموضوع..." : "Fetching matched library photos..."
      );
      const byLang = new Map<string, GraphicLibraryItem[]>();
      for (const item of chosenGraphicsByScene.values()) {
        const l = item.wikiLang || "en";
        const arr = byLang.get(l) || [];
        arr.push(item);
        byLang.set(l, arr);
      }

      const resolvedByKey = new Map<string, GraphicResolvedImage>();
      for (const [wikiLang, list] of byLang.entries()) {
        try {
          const titles = list.map((x) => x.wikiTitle).join("|");
          const resp = await fetch(
            `/api/graphics/batch?lang=${encodeURIComponent(wikiLang)}&titles=${encodeURIComponent(titles)}`
          );
          if (!resp.ok) continue;
          const data = (await resp.json()) as { map?: Record<string, GraphicResolvedImage> };
          for (const [k, v] of Object.entries(data.map || {})) {
            resolvedByKey.set(`${wikiLang}:${k}`, v);
          }
        } catch {
          // ignore batch error gently
        }
      }

      for (const sc of scenesNeedingCuratedPhoto) {
        const g = chosenGraphicsByScene.get(sc.id);
        if (!g) continue;
        const img = resolvedByKey.get(`${g.wikiLang || "en"}:${g.wikiTitle}`);
        if (!img || usedImageUrls.has(img.imageUrl)) {
          scenesNeedingTopicSearch.push(sc);
          continue;
        }
        usedImageUrls.add(img.imageUrl);
        photoOverlays[sc.id] = [
          {
            id: `gfx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: (isAr ? g.labelAr : g.labelEn).slice(0, 38),
            imageUrl: img.imageUrl,
            proxyUrl: img.proxyUrl,
            category: g.category,
            x: isRtl ? 0.19 : 0.81,
            y: 0.34,
            scale: 0.72,
            rotation: 0,
            opacity: 1,
            frame,
            showLabel: true,
          },
        ];
      }
    }

    // ─── Tier 3: Topic-anchored Wikipedia search pool (NEVER random narration words) ───
    if (scenesNeedingTopicSearch.length > 0 && topic.length >= 3) {
      try {
        const hasArTopic = /[\u0600-\u06FF]/.test(topic);
        const cleanTopicQuery = tokenize(topic).slice(0, 4).join(" ") || topic.slice(0, 48);
        if (cleanTopicQuery.length >= 3) {
          const resp = await fetch(
            `/api/graphics/search?lang=${hasArTopic ? "ar" : "en"}&limit=14&q=${encodeURIComponent(
              cleanTopicQuery
            )}`
          );
          if (resp.ok) {
            const data = (await resp.json()) as { items?: GraphicResolvedImage[] };
            const pool = (data.items || []).filter((it) => !usedImageUrls.has(it.imageUrl));
            let poolIdx = 0;
            for (const sc of scenesNeedingTopicSearch) {
              if (poolIdx >= pool.length) break;
              const fresh = pool[poolIdx++];
              usedImageUrls.add(fresh.imageUrl);
              photoOverlays[sc.id] = [
                {
                  id: `gfx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  title: fresh.title.slice(0, 38),
                  imageUrl: fresh.imageUrl,
                  proxyUrl: fresh.proxyUrl,
                  category: "topic_search",
                  x: isRtl ? 0.19 : 0.81,
                  y: 0.34,
                  scale: 0.72,
                  rotation: 0,
                  opacity: 1,
                  frame,
                  showLabel: true,
                },
              ];
            }
          }
        }
      } catch {
        // ignore search error gently
      }
    }
  }

  return { photoOverlays, iconOverlays, usedAi };
}
