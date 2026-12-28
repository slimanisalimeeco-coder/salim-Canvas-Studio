// Complete Locked Character Profiles, 10-15 Scene Production Specs (12 Fields Each),
// Audio Cue Sheets, Editing Guide & Production Bible Exporter

export type CartoonCameraMove =
  | "zoom_in"
  | "zoom_out"
  | "pan_left"
  | "pan_right"
  | "dolly_push"
  | "tracking_follow"
  | "crane_up";

export type CartoonTransitionType =
  | "iris_wipe"
  | "parallax_slide"
  | "flash_dissolve"
  | "cloud_wipe"
  | "crossfade";

export type CartoonEnvTheme =
  | "observatory_hill"
  | "clockwork_workshop"
  | "whispering_woods"
  | "crystal_bridge"
  | "storm_valley"
  | "sky_lighthouse"
  | "starlight_core"
  | "town_plaza";

export type CharacterAction =
  | "idle"
  | "walk"
  | "run"
  | "gesture"
  | "excited"
  | "point"
  | "kneel"
  | "celebrate";

export type CharacterExpression =
  | "curious"
  | "happy"
  | "surprised"
  | "worried"
  | "determined"
  | "laughing"
  | "inspired";

export type BgmMood =
  | "playful_wonder"
  | "curious_mystery"
  | "adventurous_stride"
  | "tense_storm"
  | "heartfelt_warmth"
  | "triumphant_finale";

export type SfxKey =
  | "wind_chime"
  | "clock_tick"
  | "spark_pop"
  | "whoosh"
  | "thunder_rumble"
  | "footsteps"
  | "success_chime"
  | "bird_chirp";

export interface CartoonCharacterSpec {
  id: string;
  name: string;
  role: string;
  age: string;
  personality: string;
  facialFeatures: string;
  bodyProportions: string;
  clothingDetails: string;
  accessories: string;
  voiceCharacteristics: string;
  voiceId: string;
  pitchHz: number;
  speakingRate: number; // e.g. 1.0 = normal
  expressionsNotes: string;
  bodyLanguageNotes: string;
  kind: "human" | "companion_bot";
  // Locked Visual Identity Rig Palette (never changes across scenes!)
  rig: {
    heightScale: number;
    skinTone: string;
    hairColor: string;
    hairStyle: "messy_curl" | "braided_bun" | "bob_cut" | "bot_shell";
    eyeColor: string;
    primaryColor: string; // hoodie / vest / shell
    secondaryColor: string; // undershirt / trim
    pantsColor: string;
    shoeColor: string;
    accentColor: string; // goggles / glasses / glowing core
    hasGoggles?: boolean;
    hasGlasses?: boolean;
    hasBackpack?: boolean;
    hasScarf?: boolean;
  };
}

export interface CartoonDialogueLine {
  id: string;
  speakerId: string; // character id or "narrator"
  speakerName: string;
  text: string;
  emotion: string;
  speakingSpeed: string;
  startFrac: number; // 0..1 within scene
  endFrac: number;
}

export interface CartoonCharacterBlocking {
  characterId: string;
  startX: number; // normalized stage -0.1..1.1
  startY: number; // normalized ground line ~0.72..0.82
  endX: number;
  endY: number;
  scale: number;
  facing: "left" | "right";
  action: CharacterAction;
  expression: CharacterExpression;
}

export interface CartoonSceneProduction {
  id: string;
  sceneNumber: number;
  title: string;
  durationSec: number;
  envTheme: CartoonEnvTheme;
  visualDescription: string;
  blocking: CartoonCharacterBlocking[];
  blockingSummary: string;
  cameraMove: CartoonCameraMove;
  cameraDescription: string;
  facialExpressionsSummary: string;
  dialogueLines: CartoonDialogueLine[];
  bgmMood: BgmMood;
  bgmDescription: string;
  sfxCues: Array<{ timeOffsetSec: number; key: SfxKey; label: string }>;
  sfxDescription: string;
  transitionToNext: CartoonTransitionType;
  transitionDescription: string;
  aiImagePrompt: string;
  aiVideoPrompt: string;
}

export interface CartoonStoryProject {
  id: string;
  title: string;
  logline: string;
  targetAudience: string;
  visualStyleGuide: string;
  lightingAndColorNotes: string;
  editingNotes: string;
  characters: CartoonCharacterSpec[];
  scenes: CartoonSceneProduction[];
}

// ═══════════════════════════════════════════════════════════════════════════
// LOCKED CHARACTER CAST (Exact consistency maintained across all 12 scenes)
// ═══════════════════════════════════════════════════════════════════════════

export const CLOCKWORK_CAST: CartoonCharacterSpec[] = [
  {
    id: "leo",
    name: "Leo",
    role: "Protagonist · Young Tinkerer",
    age: "11 years old",
    personality: "Enthusiastic, fearless, impulsive inventor who trusts intuition and always carries pocket gears.",
    facialFeatures: "Warm round face, expressive arched eyebrows, large hazel-amber eyes, light nose freckles, wide grin.",
    bodyProportions: "3.5-head stylized 2D/3D cartoon proportions, agile medium build, slightly oversized sneakers.",
    clothingDetails: "Teal zip hoodie (#0EA5E9) over cream graphic tee (#FEF3C7), rolled navy cargo pants (#1E293B), coral-orange sneakers (#F97316).",
    accessories: "Brass-rimmed aviator goggles resting on forehead (#F59E0B), small leather satchel strap.",
    voiceCharacteristics: "Bright, energetic pre-teen boy voice; lively upward inflections and fast bursts when excited.",
    voiceId: "en-US-AndrewMultilingualNeural",
    pitchHz: 18,
    speakingRate: 1.06,
    expressionsNotes: "Wide eyes during discoveries, clenched determined brow in storms, radiant grin on breakthroughs.",
    bodyLanguageNotes: "Animated hand-pointing, bouncy idle stance, leans forward when running or explaining gadgets.",
    kind: "human",
    rig: {
      heightScale: 1.0,
      skinTone: "#F5C9A6",
      hairColor: "#5C3317",
      hairStyle: "messy_curl",
      eyeColor: "#B45309",
      primaryColor: "#0EA5E9",
      secondaryColor: "#FEF3C7",
      pantsColor: "#1E293B",
      shoeColor: "#F97316",
      accentColor: "#F59E0B",
      hasGoggles: true,
      hasBackpack: true,
    },
  },
  {
    id: "maya",
    name: "Maya",
    role: "Co-Lead · Sky Cartographer",
    age: "11 years old",
    personality: "Observant, witty, analytical strategist who checks star charts before leaping—yet fiercely loyal.",
    facialFeatures: "Oval warm-olive face, neat dark braided bun hair, bright emerald-teal eyes behind round glasses, expressive smirk.",
    bodyProportions: "3.6-head stylized proportions, poised upright posture, expressive wrists and hands.",
    clothingDetails: "Marigold utility vest (#F59E0B) over crisp white long-sleeve shirt (#F8FAFC), indigo pleated shorts/skirt-pants (#312E81), mint boots (#10B981).",
    accessories: "Round tortoiseshell glasses (#92400E), crimson bandana scarf (#EF4444), brass compass pendant.",
    voiceCharacteristics: "Crisp, clear, articulate girl voice; dry comic timing mixed with warm encouragement.",
    voiceId: "en-US-AvaMultilingualNeural",
    pitchHz: 12,
    speakingRate: 1.0,
    expressionsNotes: "One raised eyebrow of skepticism, squinting thoughtfully at maps, beaming proudly when plans succeed.",
    bodyLanguageNotes: "Holds wrist compass at chest height, crosses arms during debates, graceful sweeping hand gestures.",
    kind: "human",
    rig: {
      heightScale: 0.98,
      skinTone: "#E4AF88",
      hairColor: "#1E1B4B",
      hairStyle: "braided_bun",
      eyeColor: "#0F766E",
      primaryColor: "#F59E0B",
      secondaryColor: "#F8FAFC",
      pantsColor: "#312E81",
      shoeColor: "#10B981",
      accentColor: "#EF4444",
      hasGlasses: true,
      hasScarf: true,
    },
  },
  {
    id: "pip",
    name: "Pip",
    role: "Comic Companion · Clockwork Owl-Bot",
    age: "Timeless Automaton",
    personality: "Cheerful, dramatic little wind-up flying companion whose tail key spins faster whenever danger is near.",
    facialFeatures: "Round porcelain-teal spherical body, giant glowing golden visor eyes that shift shape with emotion, tiny brass beak.",
    bodyProportions: "Compact 1.2-head mascot orb (0.55x human height), articulated brass wings and winding tail-key.",
    clothingDetails: "Brushed seafoam-cyan enamel shell (#14B8A6) with warm ivory chest dial (#FFFBEB) and copper rivets (#D97706).",
    accessories: "Spinning gold wind-up key on back (#FBBF24) and miniature radar antenna.",
    voiceCharacteristics: "Playful high-pitched whimsical mascot voice with curious melodic chirps.",
    voiceId: "en-US-BrianMultilingualNeural",
    pitchHz: 42,
    speakingRate: 1.12,
    expressionsNotes: "Heart-shaped or crescent eyes when thrilled, dizzy spirals when startled, bright spotlight beam when guiding.",
    bodyLanguageNotes: "Figure-eight hovering, tucking wings in wind gusts, frantic spinning when excited.",
    kind: "companion_bot",
    rig: {
      heightScale: 0.56,
      skinTone: "#14B8A6",
      hairColor: "#FBBF24",
      hairStyle: "bot_shell",
      eyeColor: "#FDE047",
      primaryColor: "#14B8A6",
      secondaryColor: "#FFFBEB",
      pantsColor: "#0F766E",
      shoeColor: "#D97706",
      accentColor: "#FBBF24",
    },
  },
];

// Helper string appended to every AI image prompt so character appearance stays 100% locked
const LOCKED_CAST_STYLE_TOKEN =
  "Stylized 2D/3D cinematic cartoon film look (Pixar-meets-handcrafted-cel shading), warm rim lighting, crisp character consistency: Leo (11yo boy, messy brown hair, brass goggles on forehead, teal hoodie, navy pants, orange sneakers), Maya (11yo girl, dark braided bun, round glasses, marigold vest over white shirt, red scarf, indigo pants), Pip (floating round seafoam-teal clockwork owl-bot with glowing gold eyes and brass wind-up key).";

// ═══════════════════════════════════════════════════════════════════════════
// FLAGSHIP STORY: "LEO, MAYA & PIP: THE CLOCKWORK CLOUD" (12 SCENES · 84s)
// ═══════════════════════════════════════════════════════════════════════════

export const CLOCKWORK_CLOUD_STORY: CartoonStoryProject = {
  id: "story_clockwork_cloud",
  title: "Leo, Maya & Pip: The Clockwork Cloud",
  logline:
    "When the golden sky-compass powering Sunnyvale's Weather Lighthouse falls from orbit, inventive Leo, sharp-eyed Maya, and Pip the clockwork owl-bot race across Whispering Woods and a gathering storm to restore balance before dusk.",
  targetAudience: "Families, Kids (7–14), Educational YouTube Animation Viewers",
  visualStyleGuide:
    "Modern theatrical 2D/3D hybrid cel animation with painterly parallax skies, volumetric sunrays, soft depth-of-field foreground blur, expressive squash-and-stretch character motion, and warm twilight vs cool storm color scripts.",
  lightingAndColorNotes:
    "Act I uses crisp morning sky blues and golden amber highlights; Act II shifts toward deep emerald forest shadows and dramatic storm purples/cyans; Act III erupts into radiant sunset gold and beacon turquoise.",
  editingNotes:
    "Cut on action mid-gesture; maintain 24/60fps fluid character secondary motion (scarf, goggles, Pip's spinning key). Mix dialogue at -3dB peaking above music bed (-16dB ducked during lines) with crisp Foley hits on footsteps, gears, and weather gusts.",
  characters: CLOCKWORK_CAST,
  scenes: [
    {
      id: "sc_01",
      sceneNumber: 1,
      title: "Morning Over Windmill Hill",
      durationSec: 7,
      envTheme: "observatory_hill",
      visualDescription:
        "Golden sunrise washes over Windmill Hill overlooking Sunnyvale. Gently turning wooden windmills cast long warm shadows across wildflowers while Pip loops joyfully in figure-eights above Leo and Maya.",
      blocking: [
        { characterId: "leo", startX: 0.24, startY: 0.77, endX: 0.34, endY: 0.77, scale: 1.0, facing: "right", action: "walk", expression: "happy" },
        { characterId: "maya", startX: 0.50, startY: 0.78, endX: 0.54, endY: 0.78, scale: 1.0, facing: "left", action: "idle", expression: "curious" },
        { characterId: "pip", startX: 0.42, startY: 0.48, endX: 0.46, endY: 0.44, scale: 0.95, facing: "right", action: "excited", expression: "happy" },
      ],
      blockingSummary: "Leo strolls uphill from left toward Maya holding her map; Pip hovers mid-air between them.",
      cameraMove: "crane_up",
      cameraDescription: "Sweeping crane reveal rising smoothly from wildflowers to frame the sunlit ridge and characters.",
      facialExpressionsSummary: "Leo beams cheerfully; Maya gazes intently at her brass compass; Pip's gold visor eyes sparkle.",
      dialogueLines: [
        {
          id: "d1_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "Morning, Maya! Perfect wind today for testing my turbo-kite!",
          emotion: "Cheerful & energetic",
          speakingSpeed: "1.06x lively",
          startFrac: 0.14,
          endFrac: 0.58,
        },
        {
          id: "d1_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Wait a second... why is the town weather vane spinning backwards?",
          emotion: "Curious & alert",
          speakingSpeed: "1.0x crisp",
          startFrac: 0.60,
          endFrac: 0.96,
        },
      ],
      bgmMood: "playful_wonder",
      bgmDescription: "Warm acoustic pluck + light flute melody evoking crisp sunlit morning adventure.",
      sfxCues: [
        { timeOffsetSec: 0.5, key: "bird_chirp", label: "Morning songbirds & gentle breeze" },
        { timeOffsetSec: 3.8, key: "clock_tick", label: "Pip's wind-up key clicking faster" },
      ],
      sfxDescription: "Soft hillside breeze, distant windmill creak, melodic Pip wing flutter.",
      transitionToNext: "parallax_slide",
      transitionDescription: "Smooth lateral parallax slide tracking the sky beam down toward the town plaza.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 1: Sunlit hilltop meadow with spinning rustic windmills, wildflowers swaying in morning breeze, deep valley town below, vibrant cinematic sky.`,
      aiVideoPrompt: "Smooth crane-up camera reveal over grassy hill, Leo walking joyfully right, Maya checking compass, Pip hovering in gentle figure-8, windmills turning smoothly.",
    },
    {
      id: "sc_02",
      sceneNumber: 2,
      title: "The Beacon Shuts Down",
      durationSec: 7,
      envTheme: "town_plaza",
      visualDescription:
        "High above Sunnyvale Plaza, the towering turquoise Weather Lighthouse flickers violently. A golden glowing Clockwork Cloud core breaks loose in a shower of harmless sparks, plunging across the valley sky toward Whispering Woods.",
      blocking: [
        { characterId: "leo", startX: 0.30, startY: 0.78, endX: 0.33, endY: 0.78, scale: 1.0, facing: "right", action: "point", expression: "surprised" },
        { characterId: "maya", startX: 0.55, startY: 0.78, endX: 0.52, endY: 0.78, scale: 1.0, facing: "right", action: "gesture", expression: "worried" },
        { characterId: "pip", startX: 0.43, startY: 0.46, endX: 0.48, endY: 0.42, scale: 0.95, facing: "right", action: "excited", expression: "surprised" },
      ],
      blockingSummary: "All three freeze in center-left plaza foreground pointing skyward as the golden core arcs away.",
      cameraMove: "zoom_out",
      cameraDescription: "Dynamic zoom-out capturing both characters' reactions and the huge Weather Lighthouse tower.",
      facialExpressionsSummary: "Eyes wide in shock; Pip's visor switches to blinking exclamation spirals.",
      dialogueLines: [
        {
          id: "d2_1",
          speakerId: "pip",
          speakerName: "Pip",
          text: "Alert! The Clockwork Cloud core just popped right out of the sky tower!",
          emotion: "Dramatic surprise",
          speakingSpeed: "1.12x quick",
          startFrac: 0.12,
          endFrac: 0.55,
        },
        {
          id: "d2_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Without that prism, the whole valley's storm shields drop by sunset!",
          emotion: "Urgent concern",
          speakingSpeed: "1.02x firm",
          startFrac: 0.58,
          endFrac: 0.96,
        },
      ],
      bgmMood: "curious_mystery",
      bgmDescription: "Pizzicato strings and marimba tension pulse signaling the inciting incident.",
      sfxCues: [
        { timeOffsetSec: 1.0, key: "spark_pop", label: "Beacon power-down chime & golden sparks" },
        { timeOffsetSec: 3.4, key: "whoosh", label: "Comet-like golden core streaking overhead" },
      ],
      sfxDescription: "Resonant bell hum powering down, crackling electric pops, crisp skyward swoosh.",
      transitionToNext: "flash_dissolve",
      transitionDescription: "Warm golden spark flash dissolving smoothly into Leo's cluttered workshop.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 2: Colorful cartoon cobblestone town plaza, tall futuristic-rustic Weather Lighthouse tower emitting golden sparks in sky, overcast cyan clouds gathering, characters pointing upward.`,
      aiVideoPrompt: "Dynamic camera zoom-out showing characters pointing at lighthouse sparking overhead, golden orb arcing across clouds toward distant forest.",
    },
    {
      id: "sc_03",
      sceneNumber: 3,
      title: "Leo's Gadget Workshop",
      durationSec: 7,
      envTheme: "clockwork_workshop",
      visualDescription:
        "Inside Leo's cozy brass-and-wood workshop, rotating wall gears tick while blueprint holograms glow on the workbench. Leo snaps his goggles down and unveils a folding wind-tracker device; Maya unrolls her star-map beside it.",
      blocking: [
        { characterId: "leo", startX: 0.36, startY: 0.77, endX: 0.39, endY: 0.77, scale: 1.05, facing: "right", action: "gesture", expression: "determined" },
        { characterId: "maya", startX: 0.64, startY: 0.77, endX: 0.60, endY: 0.77, scale: 1.05, facing: "left", action: "gesture", expression: "inspired" },
        { characterId: "pip", startX: 0.50, startY: 0.45, endX: 0.50, endY: 0.48, scale: 1.0, facing: "left", action: "idle", expression: "curious" },
      ],
      blockingSummary: "Leo and Maya face across the glowing workbench; Pip hovers directly over the center blueprint.",
      cameraMove: "dolly_push",
      cameraDescription: "Steady dolly push-in toward the workbench blueprint as gears turn softly behind them.",
      facialExpressionsSummary: "Leo grins confidently with brows locked; Maya smiles thoughtfully as clues align.",
      dialogueLines: [
        {
          id: "d3_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "Good thing I upgraded my Wind-Finder! Let's pack spare springs and go!",
          emotion: "Determined & upbeat",
          speakingSpeed: "1.06x eager",
          startFrac: 0.12,
          endFrac: 0.56,
        },
        {
          id: "d3_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Smart! My map shows it landed past the Whispering Woods canyon.",
          emotion: "Focused confidence",
          speakingSpeed: "1.0x steady",
          startFrac: 0.58,
          endFrac: 0.96,
        },
      ],
      bgmMood: "adventurous_stride",
      bgmDescription: "Upbeat rhythmic percussion & warm brass motif building heroic momentum.",
      sfxCues: [
        { timeOffsetSec: 0.4, key: "clock_tick", label: "Workshop brass clockwork gears turning" },
        { timeOffsetSec: 4.5, key: "wind_chime", label: "Map compass holographic lock tone" },
      ],
      sfxDescription: "Gentle interlocking clock gears, paper map unrolling crisp sound, soft electronic lock chime.",
      transitionToNext: "iris_wipe",
      transitionDescription: "Playful classic cartoon iris wipe closing on Pip and opening onto the woods trail.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 3: Warm cozy inventor workshop filled with glowing cyan blueprints, spinning brass wall gears, hanging lanterns, Leo and Maya leaning over table with Pip hovering.`,
      aiVideoPrompt: "Smooth dolly push-in toward glowing workbench, Leo gesturing excitedly while Pip spins mid-air projecting light beam onto Maya's folded map.",
    },
    {
      id: "sc_04",
      sceneNumber: 4,
      title: "Into Whispering Woods",
      durationSec: 7,
      envTheme: "whispering_woods",
      visualDescription:
        "Sunbeams slice diagonally through towering emerald canopy trees. Glowing turquoise pollen drifts through the depth-of-field foreground as Leo jogs energetically ahead while Maya tracks magnetic ripples on her compass.",
      blocking: [
        { characterId: "leo", startX: 0.16, startY: 0.78, endX: 0.56, endY: 0.78, scale: 1.0, facing: "right", action: "walk", expression: "happy" },
        { characterId: "maya", startX: 0.06, startY: 0.79, endX: 0.40, endY: 0.79, scale: 1.0, facing: "right", action: "walk", expression: "curious" },
        { characterId: "pip", startX: 0.28, startY: 0.48, endX: 0.66, endY: 0.45, scale: 0.95, facing: "right", action: "excited", expression: "curious" },
      ],
      blockingSummary: "Side-scrolling expedition stride left-to-right across mossy woodland trail.",
      cameraMove: "tracking_follow",
      cameraDescription: "Smooth lateral tracking shot moving synchronously alongside the trio through parallax trees.",
      facialExpressionsSummary: "Leo looks around eagerly; Maya keeps steady concentration; Pip scans tree branches.",
      dialogueLines: [
        {
          id: "d4_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "Whoa—even the fireflies here are humming like tiny wind turbines!",
          emotion: "Amazed & playful",
          speakingSpeed: "1.04x upbeat",
          startFrac: 0.10,
          endFrac: 0.52,
        },
        {
          id: "d4_2",
          speakerId: "pip",
          speakerName: "Pip",
          text: "My tail key detects strong golden resonance straight ahead!",
          emotion: "Excited guide",
          speakingSpeed: "1.10x chirpy",
          startFrac: 0.55,
          endFrac: 0.95,
        },
      ],
      bgmMood: "adventurous_stride",
      bgmDescription: "Bouncy woodwind and acoustic bass expedition groove.",
      sfxCues: [
        { timeOffsetSec: 0.6, key: "footsteps", label: "Soft mossy trail footsteps" },
        { timeOffsetSec: 4.0, key: "wind_chime", label: "Magical glowing forest shimmer" },
      ],
      sfxDescription: "Crunchy leaf footsteps, enchanted woodland rustle, Pip radar pings.",
      transitionToNext: "parallax_slide",
      transitionDescription: "Foreground tree silhouette wipes horizontally across frame into the bridge clearing.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 4: Enchanted emerald forest trail with volumetric diagonal sunrays, floating cyan pollen motes, oversized mossy roots, characters walking briskly along path.`,
      aiVideoPrompt: "Smooth horizontal tracking shot following characters walking through layered parallax forest, natural arm/leg walk cycles, glowing particles drifting.",
    },
    {
      id: "sc_05",
      sceneNumber: 5,
      title: "The Broken Crystal Bridge",
      durationSec: 7,
      envTheme: "crystal_bridge",
      visualDescription:
        "A glowing cyan mist canyon splits the path—the ancient crystal suspension bridge has two snapped anchor cables swaying gently over deep cobalt clouds below.",
      blocking: [
        { characterId: "leo", startX: 0.30, startY: 0.77, endX: 0.34, endY: 0.77, scale: 1.0, facing: "right", action: "point", expression: "worried" },
        { characterId: "maya", startX: 0.20, startY: 0.78, endX: 0.23, endY: 0.78, scale: 1.0, facing: "right", action: "idle", expression: "determined" },
        { characterId: "pip", startX: 0.58, startY: 0.45, endX: 0.68, endY: 0.47, scale: 0.95, facing: "left", action: "excited", expression: "surprised" },
      ],
      blockingSummary: "Leo and Maya halt near canyon rim on left while Pip hovers out over the broken span surveying.",
      cameraMove: "pan_right",
      cameraDescription: "Cinematic slow pan right revealing the chasm depth and glowing opposite cliff.",
      facialExpressionsSummary: "Leo frowns scratching his head; Maya narrows eyes measuring the gap.",
      dialogueLines: [
        {
          id: "d5_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "Uh oh... the bridge looks like it had a rough argument with gravity.",
          emotion: "Comic wryness",
          speakingSpeed: "1.0x wry",
          startFrac: 0.12,
          endFrac: 0.54,
        },
        {
          id: "d5_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Don't panic! Look at that counterweight pulley—we can rebalance it!",
          emotion: "Clever resolve",
          speakingSpeed: "1.04x crisp",
          startFrac: 0.58,
          endFrac: 0.96,
        },
      ],
      bgmMood: "curious_mystery",
      bgmDescription: "Cello pizzicato tension shifting to hopeful bright harmonic chimes.",
      sfxCues: [
        { timeOffsetSec: 0.8, key: "whoosh", label: "Deep canyon updraft wind" },
        { timeOffsetSec: 4.5, key: "wind_chime", label: "Crystal bridge chime resonance" },
      ],
      sfxDescription: "Hollow canyon breeze, faint crystalline ringing from swinging bridge stones.",
      transitionToNext: "crossfade",
      transitionDescription: "Soft crossfade into closer action as the argument heats up.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 5: Dramatic misty canyon with broken glowing crystal suspension bridge swaying over deep cobalt gorge, Leo and Maya at ledge, Pip flying ahead.`,
      aiVideoPrompt: "Smooth pan right across canyon chasm, bridge cables swaying gently, Pip hovering over mist, characters gesturing toward opposite pulley.",
    },
    {
      id: "sc_06",
      sceneNumber: 6,
      title: "Conflict at the Gorge",
      durationSec: 7,
      envTheme: "crystal_bridge",
      visualDescription:
        "Storm clouds begin rolling purple-blue across the distant ridge. Leo wants to launch across immediately with his grapple spring, while Maya insists on anchoring the pulley first—sparks of disagreement fly as thunder rumbles softly.",
      blocking: [
        { characterId: "leo", startX: 0.34, startY: 0.77, endX: 0.38, endY: 0.77, scale: 1.06, facing: "right", action: "gesture", expression: "determined" },
        { characterId: "maya", startX: 0.64, startY: 0.77, endX: 0.59, endY: 0.77, scale: 1.06, facing: "left", action: "gesture", expression: "worried" },
        { characterId: "pip", startX: 0.49, startY: 0.45, endX: 0.49, endY: 0.52, scale: 0.95, facing: "left", action: "idle", expression: "worried" },
      ],
      blockingSummary: "Two-shot face-off: Leo left leaning in, Maya right standing firm, Pip nervously bouncing between.",
      cameraMove: "zoom_in",
      cameraDescription: "Tight expressive medium zoom-in emphasizing facial acting and hand gestures.",
      facialExpressionsSummary: "Passionate brows from both friends; Pip looks back and forth like a tennis match.",
      dialogueLines: [
        {
          id: "d6_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "We're losing daylight, Maya! My spring launcher can clear that gap!",
          emotion: "Impatient frustration",
          speakingSpeed: "1.10x urgent",
          startFrac: 0.10,
          endFrac: 0.50,
        },
        {
          id: "d6_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Speed without precision snaps the line, Leo! Think with me!",
          emotion: "Firm & caring",
          speakingSpeed: "1.02x sharp",
          startFrac: 0.53,
          endFrac: 0.95,
        },
      ],
      bgmMood: "tense_storm",
      bgmDescription: "Low moody strings and rhythmic pulse underscore friendship friction and gathering storm.",
      sfxCues: [
        { timeOffsetSec: 2.0, key: "thunder_rumble", label: "Distant rolling storm thunder" },
        { timeOffsetSec: 5.2, key: "clock_tick", label: "Pip nervously squeaking & ticking" },
      ],
      sfxDescription: "Rising gusty winds, low distant thunderclap, Pip's worried metallic whirr.",
      transitionToNext: "cloud_wipe",
      transitionDescription: "Swirling turquoise storm cloud sweeps smoothly left-to-right.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 6: Medium close-up dramatic two-shot on misty cliff edge, gathering twilight storm clouds, Leo arguing earnestly with Maya while Pip hovers nervously in middle.`,
      aiVideoPrompt: "Subtle dramatic zoom-in on expressive faces, animated hand gestures, billowing scarf and hoodie trim in wind, blinking eyes and accurate mouth shapes.",
    },
    {
      id: "sc_07",
      sceneNumber: 7,
      title: "Teamwork Beats the Gap",
      durationSec: 7,
      envTheme: "crystal_bridge",
      visualDescription:
        "Pip snaps his wings outward, beaming a blueprint scan showing how Leo's spring power + Maya's pulley angle lock together! They grin, high-five, and launch a glowing golden cable that pulls the crystal bridge upright.",
      blocking: [
        { characterId: "leo", startX: 0.36, startY: 0.77, endX: 0.52, endY: 0.77, scale: 1.0, facing: "right", action: "celebrate", expression: "inspired" },
        { characterId: "maya", startX: 0.58, startY: 0.77, endX: 0.66, endY: 0.77, scale: 1.0, facing: "left", action: "gesture", expression: "laughing" },
        { characterId: "pip", startX: 0.48, startY: 0.44, endX: 0.58, endY: 0.38, scale: 1.0, facing: "right", action: "excited", expression: "happy" },
      ],
      blockingSummary: "Trio unites center stage; Leo fires tether while Maya locks wheel; bridge glows cyan.",
      cameraMove: "dolly_push",
      cameraDescription: "Dynamic forward dolly push capturing the reconciliation and bridge re-illumination.",
      facialExpressionsSummary: "Warm apologetic grins turn into triumphant laughter; Pip forms bright heart eyes.",
      dialogueLines: [
        {
          id: "d7_1",
          speakerId: "pip",
          speakerName: "Pip",
          text: "Wait! Spring force plus pulley angle equals—bridge repaired!",
          emotion: "Epiphany excitement",
          speakingSpeed: "1.10x upbeat",
          startFrac: 0.10,
          endFrac: 0.52,
        },
        {
          id: "d7_2",
          speakerId: "leo",
          speakerName: "Leo",
          text: "You're right, Maya. Your brain plus my gadgets—unstoppable!",
          emotion: "Warm camaraderie",
          speakingSpeed: "1.02x joyful",
          startFrac: 0.55,
          endFrac: 0.95,
        },
      ],
      bgmMood: "heartfelt_warmth",
      bgmDescription: "Lifting warm marimba, strings, and cheerful bell chord crescendo.",
      sfxCues: [
        { timeOffsetSec: 1.8, key: "spark_pop", label: "Spring grapple zip & lock click" },
        { timeOffsetSec: 4.4, key: "success_chime", label: "Crystal bridge re-energizing chord" },
      ],
      sfxDescription: "Crisp mechanical latch, rising crystalline harmonic swell as bridge lights up.",
      transitionToNext: "parallax_slide",
      transitionDescription: "Energetic whip-pan slide forward as the heroes sprint across.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 7: Crystal suspension bridge glowing brightly in turquoise light across gorge, Leo and Maya smiling together pulling golden tether wheel, Pip beaming heart-shaped eyes.`,
      aiVideoPrompt: "Smooth dolly push-in as golden anchor snaps tight, bridge lights ripple upward in bright cyan, characters laughing and high-fiving.",
    },
    {
      id: "sc_08",
      sceneNumber: 8,
      title: "Storm Valley Dash",
      durationSec: 7,
      envTheme: "storm_valley",
      visualDescription:
        "Racing through swirling dusk winds and diagonal rain streaks in Storm Valley, the trio sprints uphill toward the distant ridge while golden sparks pulse inside a rocky hollow—the lost Clockwork Core!",
      blocking: [
        { characterId: "leo", startX: 0.14, startY: 0.78, endX: 0.68, endY: 0.78, scale: 1.0, facing: "right", action: "run", expression: "determined" },
        { characterId: "maya", startX: 0.04, startY: 0.79, endX: 0.56, endY: 0.79, scale: 1.0, facing: "right", action: "run", expression: "determined" },
        { characterId: "pip", startX: 0.24, startY: 0.52, endX: 0.78, endY: 0.46, scale: 0.95, facing: "right", action: "excited", expression: "determined" },
      ],
      blockingSummary: "Full sprint run cycle across slate-blue valley floor fighting horizontal storm gusts.",
      cameraMove: "tracking_follow",
      cameraDescription: "Fast kinetic tracking shot staying tight beside the running characters with motion streaks.",
      facialExpressionsSummary: "Squinting against rain, determined jaws, Pip shielding eyes with a wing.",
      dialogueLines: [
        {
          id: "d8_1",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Hold onto your goggles! Two hundred meters to the core!",
          emotion: "Breathless intensity",
          speakingSpeed: "1.12x fast",
          startFrac: 0.12,
          endFrac: 0.54,
        },
        {
          id: "d8_2",
          speakerId: "leo",
          speakerName: "Leo",
          text: "There it is! Glowing beneath the basalt arch—keep moving!",
          emotion: "Fierce excitement",
          speakingSpeed: "1.10x driven",
          startFrac: 0.56,
          endFrac: 0.95,
        },
      ],
      bgmMood: "tense_storm",
      bgmDescription: "Driving cinematic percussion, urgent ostinato strings, heroic horns underneath.",
      sfxCues: [
        { timeOffsetSec: 0.4, key: "thunder_rumble", label: "Deep storm thunder & rain roar" },
        { timeOffsetSec: 3.2, key: "whoosh", label: "Fierce wind gust rush" },
      ],
      sfxDescription: "Rapid rhythmic running footsteps, howling mountain wind, resonant thunder roll.",
      transitionToNext: "flash_dissolve",
      transitionDescription: "Dramatic lightning-white flash transition into the glowing core cavern.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 8: Dramatic stormy twilight valley with diagonal rain, swirling cyan wind currents, distant glowing golden orb inside rocky arch, Leo and Maya sprinting forward.`,
      aiVideoPrompt: "Fast tracking camera panning alongside sprinting characters in full run cycle, blowing rain particles, fluttering scarf, dramatic storm lighting.",
    },
    {
      id: "sc_09",
      sceneNumber: 9,
      title: "Recovering the Clockwork Core",
      durationSec: 7,
      envTheme: "starlight_core",
      visualDescription:
        "Inside a sheltered basalt hollow, the golden Clockwork Core hovers gently like a miniature clockwork sun, casting warm amber reflections across Leo, Maya, and Pip's awestruck faces.",
      blocking: [
        { characterId: "leo", startX: 0.34, startY: 0.77, endX: 0.38, endY: 0.77, scale: 1.05, facing: "right", action: "kneel", expression: "inspired" },
        { characterId: "maya", startX: 0.64, startY: 0.77, endX: 0.60, endY: 0.77, scale: 1.05, facing: "left", action: "gesture", expression: "happy" },
        { characterId: "pip", startX: 0.49, startY: 0.46, endX: 0.49, endY: 0.42, scale: 1.0, facing: "left", action: "excited", expression: "inspired" },
      ],
      blockingSummary: "Leo kneels carefully reaching hands toward floating golden prism; Maya & Pip flank warmly.",
      cameraMove: "zoom_in",
      cameraDescription: "Intimate slow push-in toward the radiant golden sphere between their faces.",
      facialExpressionsSummary: "Soft awe, gentle smiles lit warmly from below by golden orb glow.",
      dialogueLines: [
        {
          id: "d9_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "Whoa... it's warm like captured sunlight. Not a single gear scratched!",
          emotion: "Gentle wonder",
          speakingSpeed: "0.96x soft",
          startFrac: 0.12,
          endFrac: 0.54,
        },
        {
          id: "d9_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Now let's get it back to the Weather Lighthouse before sundown!",
          emotion: "Hopeful resolve",
          speakingSpeed: "1.02x bright",
          startFrac: 0.57,
          endFrac: 0.96,
        },
      ],
      bgmMood: "heartfelt_warmth",
      bgmDescription: "Ethereal celesta and warm solo violin floating over hushed choir pad.",
      sfxCues: [
        { timeOffsetSec: 0.8, key: "wind_chime", label: "Harmonic humming of the golden core" },
        { timeOffsetSec: 4.6, key: "spark_pop", label: "Soft magnetic snap into Leo's satchel" },
      ],
      sfxDescription: "Musical golden crystal hum, gentle sheltering cave echo.",
      transitionToNext: "iris_wipe",
      transitionDescription: "Golden iris wipe expanding outward to reveal the Weather Lighthouse spire.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 9: Sheltered dark blue basalt cavern lit brilliantly by a floating ornate golden clockwork sun-prism, characters kneeling in warm amber glow of wonder.`,
      aiVideoPrompt: "Slow intimate zoom-in on characters gently cradling glowing golden sphere, floating dust motes rising, subtle happy blinking and breathing.",
    },
    {
      id: "sc_10",
      sceneNumber: 10,
      title: "Climbing the Sky Lighthouse",
      durationSec: 7,
      envTheme: "sky_lighthouse",
      visualDescription:
        "High on the open spiral observation deck of the Weather Lighthouse against dramatic swirling storm clouds, Leo locks the golden Clockwork Core into the central socket while Maya aligns the solar vanes.",
      blocking: [
        { characterId: "leo", startX: 0.44, startY: 0.76, endX: 0.49, endY: 0.76, scale: 1.0, facing: "right", action: "point", expression: "determined" },
        { characterId: "maya", startX: 0.68, startY: 0.77, endX: 0.62, endY: 0.77, scale: 1.0, facing: "left", action: "gesture", expression: "determined" },
        { characterId: "pip", startX: 0.34, startY: 0.45, endX: 0.42, endY: 0.40, scale: 0.95, facing: "right", action: "excited", expression: "determined" },
      ],
      blockingSummary: "Leo reaches toward central pedestal; Maya steadies the brass lever; Pip spirals upward.",
      cameraMove: "crane_up",
      cameraDescription: "Dramatic upward crane tilt magnifying the heroic height and spinning turbine crown.",
      facialExpressionsSummary: "Gritted determination turning to triumphant gasp as lock engages.",
      dialogueLines: [
        {
          id: "d10_1",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Vanes aligned to true north! Drop the core on three, Leo!",
          emotion: "Climactic focus",
          speakingSpeed: "1.08x crisp",
          startFrac: 0.10,
          endFrac: 0.50,
        },
        {
          id: "d10_2",
          speakerId: "leo",
          speakerName: "Leo",
          text: "One... two... LOCKED IN! Come on, wake up!",
          emotion: "Triumphant effort",
          speakingSpeed: "1.10x intense",
          startFrac: 0.54,
          endFrac: 0.95,
        },
      ],
      bgmMood: "tense_storm",
      bgmDescription: "Ascending orchestral brass swell building to peak musical climax.",
      sfxCues: [
        { timeOffsetSec: 3.0, key: "clock_tick", label: "Massive brass lock tumblers snapping" },
        { timeOffsetSec: 5.2, key: "spark_pop", label: "Beacon ignition surge" },
      ],
      sfxDescription: "High-altitude wind howl, heavy metallic lever clank, rising turbine charge hum.",
      transitionToNext: "flash_dissolve",
      transitionDescription: "Dazzling turquoise-and-gold beacon burst dissolving into clear sunset skies.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 10: High observation deck atop giant futuristic brass-and-glass Weather Lighthouse above dramatic clouds, Leo inserting radiant golden orb into pedestal while Maya pulls lever.`,
      aiVideoPrompt: "Dramatic crane-up camera looking past Leo and Maya as golden core locks in and lighthouse ring bursts into dazzling turquoise illumination.",
    },
    {
      id: "sc_11",
      sceneNumber: 11,
      title: "Clearing the Skies",
      durationSec: 7,
      envTheme: "sky_lighthouse",
      visualDescription:
        "A colossal beam of serene cyan and sunset gold radiates from the Weather Lighthouse across all of Sunnyvale! Dark storm clouds part cleanly into rosy golden cumulus while windmills spin in smooth harmony.",
      blocking: [
        { characterId: "leo", startX: 0.36, startY: 0.77, endX: 0.38, endY: 0.77, scale: 1.0, facing: "right", action: "celebrate", expression: "laughing" },
        { characterId: "maya", startX: 0.60, startY: 0.77, endX: 0.58, endY: 0.77, scale: 1.0, facing: "left", action: "celebrate", expression: "happy" },
        { characterId: "pip", startX: 0.48, startY: 0.42, endX: 0.48, endY: 0.35, scale: 1.0, facing: "right", action: "celebrate", expression: "laughing" },
      ],
      blockingSummary: "All three cheer with raised arms bathed in sunset gold on the lighthouse terrace.",
      cameraMove: "zoom_out",
      cameraDescription: "Majestic slow pullback revealing the glowing rainbow-cyan weather dome shielding the town.",
      facialExpressionsSummary: "Pure radiant joy, closed happy eyes, Pip spinning celebration loops overhead.",
      dialogueLines: [
        {
          id: "d11_1",
          speakerId: "pip",
          speakerName: "Pip",
          text: "Yippee! Atmospheric balance restored—one hundred percent!",
          emotion: "Ecstatic celebration",
          speakingSpeed: "1.14x bubbly",
          startFrac: 0.12,
          endFrac: 0.52,
        },
        {
          id: "d11_2",
          speakerId: "maya",
          speakerName: "Maya",
          text: "Look at those sunset colors—even your turbo-kite would approve!",
          emotion: "Warm humor",
          speakingSpeed: "1.0x playful",
          startFrac: 0.55,
          endFrac: 0.96,
        },
      ],
      bgmMood: "triumphant_finale",
      bgmDescription: "Soaring joyful orchestral finale theme in major key.",
      sfxCues: [
        { timeOffsetSec: 0.6, key: "success_chime", label: "Radiant harmonic skywave chime" },
        { timeOffsetSec: 4.0, key: "bird_chirp", label: "Evening birds returning across calm sky" },
      ],
      sfxDescription: "Warm shimmering harmonic sweep, cheering crowd far below in town plaza.",
      transitionToNext: "crossfade",
      transitionDescription: "Gentle golden sunset crossfade back onto Windmill Hill.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 11: Radiant sunset skyline above Weather Lighthouse, colossal luminous cyan-and-gold beacon beam parting storm clouds into warm pink-gold sky, heroes cheering together.`,
      aiVideoPrompt: "Majestic slow zoom-out from heroes celebrating as turquoise light wave clears storm clouds over town valley at sunset.",
    },
    {
      id: "sc_12",
      sceneNumber: 12,
      title: "Stars Over Sunnyvale",
      durationSec: 7,
      envTheme: "observatory_hill",
      visualDescription:
        "Back atop peaceful Windmill Hill beneath a starry twilight indigo sky, Leo, Maya, and Pip watch the glowing Weather Lighthouse beam turn calmly in the valley below, smiling together toward tomorrow's discoveries.",
      blocking: [
        { characterId: "leo", startX: 0.36, startY: 0.77, endX: 0.36, endY: 0.77, scale: 1.0, facing: "right", action: "idle", expression: "inspired" },
        { characterId: "maya", startX: 0.56, startY: 0.78, endX: 0.56, endY: 0.78, scale: 1.0, facing: "left", action: "idle", expression: "happy" },
        { characterId: "pip", startX: 0.46, startY: 0.48, endX: 0.46, endY: 0.46, scale: 0.95, facing: "right", action: "idle", expression: "happy" },
      ],
      blockingSummary: "Calm tableau silhouette and warm rim-lit faces looking out over Sunnyvale under stars.",
      cameraMove: "pan_left",
      cameraDescription: "Gentle poetic pan settling into wide starry sky space for end title card.",
      facialExpressionsSummary: "Serene grateful smiles, gentle eye blinks, Pip glowing softly like a lantern.",
      dialogueLines: [
        {
          id: "d12_1",
          speakerId: "leo",
          speakerName: "Leo",
          text: "Curiosity gets us moving—but teamwork is what lights the whole sky.",
          emotion: "Heartfelt & reflective",
          speakingSpeed: "0.95x warm",
          startFrac: 0.14,
          endFrac: 0.62,
        },
        {
          id: "d12_2",
          speakerId: "pip",
          speakerName: "Pip",
          text: "Until the next mystery—keep looking up!",
          emotion: "Gentle sign-off",
          speakingSpeed: "1.0x sweet",
          startFrac: 0.66,
          endFrac: 0.96,
        },
      ],
      bgmMood: "heartfelt_warmth",
      bgmDescription: "Gentle music-box piano & warm strings resolving into peaceful final chord.",
      sfxCues: [
        { timeOffsetSec: 1.0, key: "wind_chime", label: "Soft starry twilight shimmer" },
      ],
      sfxDescription: "Soft evening crickets, gentle hillside wind, delicate chime fade-out.",
      transitionToNext: "iris_wipe",
      transitionDescription: "Classic storybook iris fade-to-stars end card.",
      aiImagePrompt: `${LOCKED_CAST_STYLE_TOKEN} Scene 12: Starry twilight hilltop overlooking illuminated Sunnyvale valley and glowing lighthouse beacon in distance, Leo, Maya, and Pip smiling serenely together.`,
      aiVideoPrompt: "Gentle poetic pan settling upward toward twinkling starry night sky as Leo, Maya, and Pip smile peacefully, soft breathing and blinking.",
    },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// COMPLETE PRODUCTION BIBLE MARKDOWN EXPORTER (Sections A through H)
// ═══════════════════════════════════════════════════════════════════════════

export function buildProductionBibleMarkdown(story: CartoonStoryProject): string {
  const totalDur = story.scenes.reduce((acc, s) => acc + s.durationSec, 0);
  const lines: string[] = [];

  lines.push(`# ${story.title} — Complete Animated Cartoon Production Bible`);
  lines.push(`**Logline:** ${story.logline}`);
  lines.push(`**Target Audience:** ${story.targetAudience}`);
  lines.push(`**Total Runtime:** ${totalDur}s (${story.scenes.length} Scenes)`);
  lines.push("");

  lines.push(`## A. Visual Animation & Direction Style`);
  lines.push(`- **Style:** ${story.visualStyleGuide}`);
  lines.push(`- **Lighting & Color Script:** ${story.lightingAndColorNotes}`);
  lines.push("");

  lines.push(`## B. Locked Character Design Sheets (100% Consistency Spec)`);
  story.characters.forEach((c) => {
    lines.push(`### ${c.name} — ${c.role} (${c.age})`);
    lines.push(`- **Personality:** ${c.personality}`);
    lines.push(`- **Facial Features:** ${c.facialFeatures}`);
    lines.push(`- **Body Proportions:** ${c.bodyProportions}`);
    lines.push(`- **Clothing & Colors:** ${c.clothingDetails}`);
    lines.push(`- **Accessories:** ${c.accessories}`);
    lines.push(`- **Voice Profile:** ${c.voiceCharacteristics} (Voice ID: \`${c.voiceId}\`, Rate: \`${c.speakingRate}x\`, Pitch: \`+${c.pitchHz}Hz\`)`);
    lines.push(`- **Expressions & Body Language:** ${c.expressionsNotes} | ${c.bodyLanguageNotes}`);
    lines.push("");
  });

  lines.push(`## C, D, E, F, G. Scene-by-Scene Storyboard, Prompts & Audio Cue Sheet`);
  story.scenes.forEach((sc) => {
    lines.push(`### Scene ${sc.sceneNumber}: ${sc.title} (${sc.durationSec}s)`);
    lines.push(`1. **Visual Description:** ${sc.visualDescription}`);
    lines.push(`2. **Character Positions & Actions:** ${sc.blockingSummary}`);
    lines.push(`3. **Camera Movement (\`${sc.cameraMove}\`):** ${sc.cameraDescription}`);
    lines.push(`4. **Facial Expressions:** ${sc.facialExpressionsSummary}`);
    lines.push(`5. **Dialogue & Voice-Over:**`);
    sc.dialogueLines.forEach((d) => {
      lines.push(`   - **${d.speakerName}** *(${d.emotion}, ${d.speakingSpeed})*: "${d.text}"`);
    });
    lines.push(`6. **Background Music (\`${sc.bgmMood}\`):** ${sc.bgmDescription}`);
    lines.push(`7. **Sound Effects:** ${sc.sfxDescription}`);
    lines.push(`8. **Transition (\`${sc.transitionToNext}\`):** ${sc.transitionDescription}`);
    lines.push(`9. **AI Image Generation Prompt:** \`${sc.aiImagePrompt}\``);
    lines.push(`10. **AI Video Animation Prompt:** \`${sc.aiVideoPrompt}\``);
    lines.push("");
  });

  lines.push(`## H. Editing & Post-Production Workflow`);
  lines.push(story.editingNotes);
  lines.push(`- Export Pipeline: 1920x1080 60fps Canvas Render -> WebM Capture -> FFmpeg H.264 YUV420p MP4 (+faststart, 192k AAC).`);

  return lines.join("\n");
}
