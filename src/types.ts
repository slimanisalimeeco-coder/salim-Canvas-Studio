export type Language = "ar" | "en";

export type WorkspaceTab = "studio" | "viewport" | "assets" | "rust";

export type NodeType =
  | "viewport_capture"
  | "prompt_concept"
  | "image_generator"
  | "generation_output"
  | "mesh_pipeline"
  | "character_sheet"
  | "video_generator"
  | "audio_sfx"
  | "gaussian_splat";

export type CharacterSheetLayout =
  | "front_back"
  | "turnaround_4view"
  | "expression_head";

export type CharacterSheetBackdrop =
  | "neutral_gray"
  | "light_paper"
  | "dark_slate";

export type VideoMotionPreset =
  | "turntable_360"
  | "idle_head_turn"
  | "expression_reel"
  | "action_stance"
  | "cinematic_dolly"
  | "start_to_end_morph";

export type VideoModelId =
  | "veo-3-canvas"
  | "seedance-1.5"
  | "luma-ray-2"
  | "kling-2.1";

export type VideoAspectRatio = "16:9" | "9:16" | "1:1" | "4:3";

export type VideoCameraMotion =
  | "orbit"
  | "dolly_in"
  | "pan_sweep"
  | "static"
  | "turntable";

export interface CharacterSheetViewSlot {
  label: string;
  angleDeg: number;
  expression: string;
  poseNote: string;
}

export interface CharacterSheetSpec {
  layout: CharacterSheetLayout;
  backdrop: CharacterSheetBackdrop;
  characterName: string;
  identityAnchors: {
    silhouette: string;
    wardrobe: string;
    palette: string[];
    proportions: string;
    consistencyNotes: string;
  };
  views: CharacterSheetViewSlot[];
}

export interface VideoKeyframeSpec {
  t: number;
  angleDeg: number;
  expression: string;
  cameraNote: string;
  actionNote: string;
  cameraZoom?: number;
  frameBlend?: number;
  lightingTint?: string;
}

export interface NarrativeBeat {
  beatTitle: string;
  startSec: number;
  endSec: number;
  visualPrompt: string;
  cameraDirection: string;
  audioCue: string;
}

export interface VideoSequenceSpec {
  motionPreset: VideoMotionPreset;
  durationSec: number;
  fps: number;
  model?: VideoModelId;
  aspectRatio?: VideoAspectRatio;
  cameraMotion?: VideoCameraMotion;
  startFrameNodeId?: string;
  endFrameNodeId?: string;
  startFrameTitle?: string;
  endFrameTitle?: string;
  enableAudioCue?: boolean;
  audioCueNote?: string;
  narrativeSummary?: string;
  narrativeBeats?: NarrativeBeat[];
  anchorSheetTitle?: string;
  keyframes: VideoKeyframeSpec[];
}

export type AspectRatioOption = "1:1" | "3:2" | "4:3" | "16:9";
export type ResolutionOption = "1K" | "2K" | "4K";

export interface GenerationSettings {
  aspectRatio: AspectRatioOption;
  resolution: ResolutionOption;
  batchCount: number;
  seed: string;
  enhancePrompt: boolean;
  systemInstruction: string;
  model: string;
}

export interface VideoGenerationSettings {
  model: VideoModelId;
  aspectRatio: VideoAspectRatio;
  durationSec: number;
  fps: number;
  cameraMotion: VideoCameraMotion;
  motionPreset: VideoMotionPreset;
  startFrameNodeId: string;
  endFrameNodeId: string;
  enableAudioCue: boolean;
}

export type MeshShape =
  | "obelisk"
  | "arch"
  | "crystalline_cluster"
  | "torus_relic"
  | "modular_tower"
  | "multipart_model";

export type PoseMode = "original" | "a_pose" | "t_pose" | "multi_angle";

export interface MeshPart {
  name: string;
  materialId: string;
  primitive: "box" | "cylinder" | "cone" | "sphere" | "torus" | "octahedron";
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  roughness: number;
  metalness: number;
}

export interface MeshSpec {
  name: string;
  shape: MeshShape;
  primaryColor: string;
  accentColor: string;
  roughness: number;
  metalness: number;
  scale: number;
  triangleBudget: number;
  poseMode?: PoseMode;
  parts?: MeshPart[];
}

export interface CameraSnapshot {
  position: [number, number, number];
  target: [number, number, number];
  fovDeg: number;
  azimuthDeg: number;
  elevationDeg: number;
  lightingPreset: "atrium" | "obsidian" | "hangar";
}

export interface ReviewNote {
  id: string;
  author: string;
  isAgent: boolean;
  body: string;
  resolved: boolean;
  timestamp: string;
}

export interface AnnotationBox {
  id: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  instruction: string;
}

export interface AudioLayerSpec {
  name: string;
  freqHz: number;
  gain: number;
  wave: "sine" | "triangle" | "sawtooth" | "square";
  envelope: "pad" | "pulse" | "sweep";
}

export interface AudioSynthSpec {
  title: string;
  category: "ambient" | "foley" | "sfx_impact" | "ui_chime" | "synth_drone";
  durationSec: number;
  bpm: number;
  baseFreqHz: number;
  modulationHz: number;
  waveform: "sine" | "triangle" | "sawtooth" | "square";
  noiseMix: number;
  reverbDecay: number;
  cueDescription: string;
  layers: AudioLayerSpec[];
}

export interface GaussianSplatCluster {
  center: [number, number, number];
  spread: [number, number, number];
  count: number;
  color: string;
  accentColor: string;
}

export interface GaussianSplatSpec {
  name: string;
  pointCount: number;
  pointScale: number;
  toneCurveInvert: boolean;
  boundingRadius: number;
  clusters: GaussianSplatCluster[];
}

export type WorkspaceTemplateId =
  | "atrium_default"
  | "splat_stage"
  | "audio_foley"
  | "empty_blockout";

export interface CanvasNode {
  id: string;
  type: NodeType;
  title: string;
  titleAr: string;
  x: number;
  y: number;
  prompt?: string;
  model?: string;
  seed?: number;
  aspectRatio?: AspectRatioOption;
  resolution?: ResolutionOption;
  preserveCamera?: boolean;
  imageUrl?: string;
  isolatedImageUrl?: string;
  svgArtwork?: string;
  poseMode?: PoseMode;
  cameraSnapshot?: CameraSnapshot;
  generationSettings?: GenerationSettings;
  pipelineParams?: {
    maskThreshold: number;
    maskFeather?: number;
    targetTris: number;
    removeBackground: boolean;
    poseMode?: PoseMode;
    roughness: number;
    metalness: number;
  };
  renderPasses?: {
    beautyUrl: string;
    depthUrl: string;
    edgeUrl: string;
  };
  annotationBoxes?: AnnotationBox[];
  restyleSpec?: {
    stylePreset: string;
    structureWeight: number;
    lightingMatchNotes: string;
    placedElements: string[];
  };
  meshSpec?: MeshSpec;
  audioSpec?: AudioSynthSpec;
  splatSpec?: GaussianSplatSpec;
  characterSheet?: CharacterSheetSpec;
  videoSequence?: VideoSequenceSpec;
  locked?: boolean;
  collapsed?: boolean;
  notes: ReviewNote[];
  createdAt: string;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  label: string;
}

export interface ProjectAsset {
  id: string;
  name: string;
  kind: "StaticMesh" | "MaterialInstance" | "GaussianSplat" | "Texture2D" | "SoundWave";
  triangleCount: number;
  resolution: string;
  backgroundCleaned: boolean;
  previewImage?: string;
  meshSpec: MeshSpec;
  splatSpec?: GaussianSplatSpec;
  audioSpec?: AudioSynthSpec;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mcpToolsUsed?: string[];
  proposedNode?: {
    nodeTitle: string;
    refinedPrompt: string;
    reviewNote: string;
    suggestedAction: string;
    meshSpec: MeshSpec;
  };
  proposedVideo?: {
    sequenceTitle: string;
    videoPrompt: string;
    narrativeSummary: string;
    model: VideoModelId;
    aspectRatio: VideoAspectRatio;
    cameraMotion: VideoCameraMotion;
    motionPreset: VideoMotionPreset;
    durationSec: number;
    fps: number;
    enableAudioCue: boolean;
    audioCueNote: string;
    beats: NarrativeBeat[];
    keyframes: VideoKeyframeSpec[];
  };
  applied?: boolean;
  videoApplied?: boolean;
  usedModel?: string;
  switchedFromModel?: string;
  timestamp: string;
}

export interface ModelFailoverMeta {
  requestedModel: string;
  usedModel: string;
  switchedFrom?: string;
  attempts?: Array<{ model: string; error: string }>;
}

export interface RustFileItem {
  path: string;
  name: string;
  language: "rust" | "toml";
  lines: number;
  content: string;
}

export interface AIModelOption {
  id: string;
  provider: "gemini" | "nvidia" | "groq" | "openrouter" | "mistral";
  label: string;
  family:
    | "Gemini"
    | "DeepSeek"
    | "Qwen"
    | "Nemotron"
    | "Kimi"
    | "MiniMax"
    | "GLM"
    | "Gemma"
    | "Llama"
    | "Mistral";
}

export const DEFAULT_AI_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";

export const AI_MODEL_CATALOG: AIModelOption[] = [
  {
    id: "nvidia/nemotron-3.5-super-vl-120b-a12b",
    provider: "nvidia",
    label: "NVIDIA Free · Nemotron 3.5 Super VL 120B (Recommended + Vision)",
    family: "Nemotron",
  },
  {
    id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
    provider: "nvidia",
    label: "NVIDIA Free · Nemotron 3 Nano Omni 30B (Fast Verified)",
    family: "Nemotron",
  },
  {
    id: "nvidia/nemotron-3.5-lightning-30b-a3b",
    provider: "nvidia",
    label: "NVIDIA Free · Nemotron 3.5 Lightning 30B (Fast Verified)",
    family: "Nemotron",
  },
  {
    id: "groq/llama-3.3-70b-versatile",
    provider: "groq",
    label: "Groq Free · Llama 3.3 70B Versatile (GROQ_API_KEY)",
    family: "Llama",
  },
  {
    id: "groq/llama-3.1-8b-instant",
    provider: "groq",
    label: "Groq Free · Llama 3.1 8B Instant (GROQ_API_KEY)",
    family: "Llama",
  },
  {
    id: "openrouter/meta-llama/llama-3.3-70b-instruct:free",
    provider: "openrouter",
    label: "OpenRouter Free · Llama 3.3 70B (OPENROUTER_API_KEY)",
    family: "Llama",
  },
  {
    id: "openrouter/qwen/qwen3-30b-a3b:free",
    provider: "openrouter",
    label: "OpenRouter Free · Qwen 3 30B (OPENROUTER_API_KEY)",
    family: "Qwen",
  },
  {
    id: "openrouter/google/gemma-3-27b-it:free",
    provider: "openrouter",
    label: "OpenRouter Free · Gemma 3 27B (OPENROUTER_API_KEY)",
    family: "Gemma",
  },
  {
    id: "mistral/mistral-small-latest",
    provider: "mistral",
    label: "Mistral Free · Mistral Small Latest (MISTRAL_API_KEY)",
    family: "Mistral",
  },
  {
    id: "moonshotai/kimi-k3.1-pro",
    provider: "nvidia",
    label: "NVIDIA NIM · Kimi K3.1 Pro",
    family: "Kimi",
  },
  {
    id: "qwen/qwen4-35b-a3b",
    provider: "nvidia",
    label: "NVIDIA NIM · Qwen 4 35B A3B",
    family: "Qwen",
  },
  {
    id: "minimaxai/minimax-m3.1-flash",
    provider: "nvidia",
    label: "NVIDIA NIM · MiniMax M3.1 Flash",
    family: "MiniMax",
  },
  {
    id: "z-ai/glm-5.3-flash",
    provider: "nvidia",
    label: "NVIDIA NIM · GLM 5.3 Flash",
    family: "GLM",
  },
  {
    id: "gemini-helium",
    provider: "gemini",
    label: "Google Gemini Helium (Requires Billed Key)",
    family: "Gemini",
  },
];

export function mergeModelsCatalog(liveIds?: string[]): AIModelOption[] {
  if (!liveIds || liveIds.length === 0) return AI_MODEL_CATALOG;
  const known = new Set(AI_MODEL_CATALOG.map((m) => m.id));
  const dead = new Set([
    "nvidia/nemotron-3-ultra-550b-a55b",
    "nvidia/cosmos-reason2-8b",
    "google/gemma-3-12b-it",
    "google/gemma-3-4b-it",
  ]);
  const extras: AIModelOption[] = liveIds
    .filter((id) => !known.has(id) && !dead.has(id))
    .slice(0, 16)
    .map((id) => {
      const family: AIModelOption["family"] = id.startsWith("qwen/")
        ? "Qwen"
        : id.startsWith("moonshotai/")
        ? "Kimi"
        : id.startsWith("minimaxai/")
        ? "MiniMax"
        : id.startsWith("z-ai/")
        ? "GLM"
        : id.startsWith("google/")
        ? "Gemma"
        : id.startsWith("nvidia/")
        ? "Nemotron"
        : "DeepSeek";
      return {
        id,
        provider: "nvidia",
        label: `NVIDIA NIM · ${id}`,
        family,
      };
    });

  const primary = AI_MODEL_CATALOG.filter((m) => m.provider !== "gemini");
  const geminiBase = AI_MODEL_CATALOG.filter((m) => m.provider === "gemini");
  return [...primary, ...extras, ...geminiBase];
}

export type NaniteCullMode = "simple" | "complex";

export interface DynamicWindSettings {
  enabled: boolean;
  directionDeg: number;
  strength: number;
  drag: number;
}

export interface LoreDiffSummary {
  addedNodes: number;
  removedNodes: number;
  edgeDelta: number;
}

export interface LoreCommit {
  id: string;
  branch: string;
  message: string;
  timestamp: string;
  nodes: CanvasNode[];
  edges: GraphEdge[];
  assets: ProjectAsset[];
}

export type ViewportExternalCommand = {
  id: number;
  type: "wind_blast" | "set_wind" | "set_nanite" | "toggle_lumen" | "toggle_megalights";
  payload?: Record<string, unknown>;
};

export type TerrainBasePreset =
  | "cave_monolith"
  | "floating_island"
  | "canyon_arch"
  | "cliff_overhang";

export type TerrainBooleanOp = "union" | "subtract" | "intersect";

export type TerrainModifierKind =
  | "noise"
  | "boolean_sphere"
  | "boolean_tunnel"
  | "spline_carve"
  | "sculpt_brush"
  | "remesh";

export interface TerrainModifier {
  id: string;
  label: string;
  enabled: boolean;
  kind: TerrainModifierKind;
  op?: TerrainBooleanOp;
  amplitude?: number;
  frequency?: number;
  octaves?: number;
  center?: [number, number, number];
  end?: [number, number, number];
  radius?: number;
  smoothness?: number;
  depth?: number;
  width?: number;
  curvature?: number;
  strength?: number;
  targetResolution?: number;
}

export interface TerrainWeightChannel {
  id: "grass" | "rock" | "sand" | "overhang";
  name: string;
  color: string;
  roughness: number;
}

export interface MeshPartitionDefinition {
  name: string;
  basePreset: TerrainBasePreset;
  baseResolution: number;
  sectionGrid: number;
  compiled: boolean;
  channels: TerrainWeightChannel[];
}

export interface MeshTerrainSpec {
  id: string;
  name: string;
  mpd: MeshPartitionDefinition;
  modifiers: TerrainModifier[];
}

export type BroadcastCompositeMode = "composite" | "fill_key" | "holdout";
export type SpidercamFlightPreset = "manual" | "orbit" | "flyover" | "dolly";
export type PerformerCue = "levitate" | "awaken" | "drop_pulse" | "wings_spread";
export type StageThemePreset = "aeden_crimson" | "cyber_cyan" | "golden_horizon" | "obsidian_mono";

export interface FreeDCameraState {
  cameraId: number;
  panDeg: number;
  tiltDeg: number;
  rollDeg: number;
  posX: number;
  posY: number;
  posZ: number;
  zoomRaw: number;
  focusRaw: number;
}

export type ToonPalettePreset =
  | "sunny_brisbane"
  | "backyard_pastel"
  | "golden_hour"
  | "ink_sketch";

export type CharacterPosePreset = "idle" | "happy_wave" | "photo_pose" | "jump";

export interface ScrapbookSnapItem {
  id: string;
  dataUrl: string;
  caption: string;
  sticker: string;
  palette: ToonPalettePreset;
  fovDeg: number;
  createdAt: string;
}

export type ToonPropShape =
  | "sphere"
  | "box"
  | "octahedron"
  | "torus"
  | "cone"
  | "cylinder";

export interface ToonPropItem {
  id: string;
  label: string;
  shape: ToonPropShape;
  color: string;
  scale: number;
  position: [number, number, number];
  bouncy: boolean;
  collectible: boolean;
  interactions: number;
}

export type ToonCharacterGoal =
  | "auto"
  | "seek_ball"
  | "collect_gems"
  | "greet_friend"
  | "inspect_prop"
  | "rest_tree"
  | "climb_terrace"
  | "climb_summit"
  | "play_deck";

export interface ToonAgentState {
  id: string;
  name: string;
  coat: string;
  accent: string;
  roleGoal: ToonCharacterGoal;
  activeGoal: ToonCharacterGoal;
  mood: number;
  energy: number;
  score: number;
  level: number;
  xp: number;
  xpToNext: number;
  evolutionTitle: string;
  questLabel: string;
  questProgress: number;
  questTarget: number;
  lastAction: string;
}

export type MegaLightsShadowMethod = "ray_tracing" | "vsm";
export type MegaLightsViewMode = "lit" | "complexity" | "samples";
export type MegaLightsScenePreset = "warehouse" | "automotive" | "gallery";
export type LocalLightKind = "point" | "spot" | "rect";

export interface MegaLightItem {
  id: string;
  label: string;
  kind: LocalLightKind;
  position: [number, number, number];
  color: string;
  intensity: number;
  attenuationRadius: number;
  allowMegaLights: boolean;
  lightChannel: 0 | 1 | 2;
}

export type PartyGameGenre =
  | "fall_obstacle"
  | "kart_arena"
  | "social_deduction"
  | "animal_royale";

export type PartyThemePreset =
  | "sunny_toybox"
  | "neon_arcade"
  | "space_pastel"
  | "forest_meadow";

export interface PartyActorHud {
  id: string;
  name: string;
  color: string;
  hp: number;
  shield: number;
  score: number;
  alive: boolean;
  isPlayer: boolean;
  isImposter: boolean;
  hasWeapon: boolean;
  room?: string;
  progressPct?: number;
  stage?: number;
  rank?: number;
}

export type RaceStageTemplate =
  | "bumper_meadow"
  | "sweeper_gauntlet"
  | "hammer_bridge"
  | "falling_tiles"
  | "chaos_mix"
  | "crown_summit";

export interface RaceStageConfig {
  id: string;
  name: string;
  nameAr: string;
  template: RaceStageTemplate;
  color: string;
  length: number;
  width: number;
  elevationStep: number;
  speedMultiplier: number;
  hasFallTiles: boolean;
  sweepers: number;
  hammers: number;
  sliders: number;
  bumpers: number;
  boosts: number;
}

export type PartyExportTarget = "web" | "desktop" | "api";







