import { CanvasNode, GaussianSplatSpec, GraphEdge, MeshSpec, ProjectAsset, WorkspaceTemplateId } from "../types";
import { INITIAL_ASSETS, INITIAL_EDGES, INITIAL_NODES } from "./initialWorkspace";

export interface WorkspaceTemplateDefinition {
  id: WorkspaceTemplateId;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  category: string;
  nodes: CanvasNode[];
  edges: GraphEdge[];
  assets: ProjectAsset[];
  activeMeshes: MeshSpec[];
  activeSplats: GaussianSplatSpec[];
}

export const WORKSPACE_TEMPLATES: WorkspaceTemplateDefinition[] = [
  {
    id: "atrium_default",
    titleEn: "UE 5.9 Atrium Concept & Mesh Lab",
    titleAr: "قالب البهو المعماري ومختبر المجسمات",
    summaryEn: "Pre-configured architectural atrium blockout, camera-locked concepts, and low-poly mesh extraction.",
    summaryAr: "مشروع بهو معماري جاهز مع قفل الكاميرا وتفريع المفاهيم واستخراج المجسمات ثلاثية الأبعاد.",
    category: "Core Canvas",
    nodes: INITIAL_NODES,
    edges: INITIAL_EDGES,
    assets: INITIAL_ASSETS,
    activeMeshes: INITIAL_NODES[1]?.meshSpec ? [INITIAL_NODES[1].meshSpec] : [],
    activeSplats: [],
  },
  {
    id: "splat_stage",
    titleEn: "Gaussian Splat (.PLY) Stage",
    titleAr: "منصة السحب النقطية Gaussian Splat",
    summaryEn: "Point-cloud radiometric stage with Invert UE Tone Curve, Point Scale controls, and splat asset injection.",
    summaryAr: "مشهد سحب نقطية (PLY) مع التحكم بحجم النقاط وعكس منحنى الإضاءة وإنتاج سحب نقطية جديدة.",
    category: "3D Splats",
    nodes: [
      {
        id: "node-tpl-splat-1",
        type: "gaussian_splat",
        title: "GS_AtriumLightShafts (.PLY)",
        titleAr: "سحابة البهو المضيء (.PLY)",
        x: 64,
        y: 120,
        prompt: "Volumetric stone sanctuary point cloud with golden light shafts and cool basalt ambient scatter",
        model: "Unreal Canvas · Splat Stage",
        splatSpec: INITIAL_ASSETS[3].splatSpec,
        notes: [],
        createdAt: "10:15",
      },
      {
        id: "node-tpl-splat-cap",
        type: "viewport_capture",
        title: "Splat Camera Reference",
        titleAr: "لقطة مرجعية للسحابة النقطية",
        x: 410,
        y: 120,
        imageUrl: "/src/assets/images/canvas_atrium_capture_1798031699270.jpg",
        preserveCamera: true,
        cameraSnapshot: {
          position: [5.8, 3.6, 7.4],
          target: [0, 1.2, 0],
          fovDeg: 45,
          azimuthDeg: 38,
          elevationDeg: 22,
          lightingPreset: "obsidian",
        },
        notes: [],
        createdAt: "10:16",
      },
    ],
    edges: [
      {
        id: "edge-tpl-splat-1",
        from: "node-tpl-splat-1",
        to: "node-tpl-splat-cap",
        label: "Splat Viewport",
      },
    ],
    assets: INITIAL_ASSETS,
    activeMeshes: [],
    activeSplats: INITIAL_ASSETS[3].splatSpec ? [INITIAL_ASSETS[3].splatSpec] : [],
  },
  {
    id: "audio_foley",
    titleEn: "Audio, Video & Foley Soundstage",
    titleAr: "استوديو الصوتيات والمؤثرات والفيديو",
    summaryEn: "Multi-modal soundwave synthesis + cinematic camera motion pairing with Web Audio & .WAV export.",
    summaryAr: "مشروع متكامل لتوليد المؤثرات الصوتية والأصوات المحيطية وتصدير WAV مع الفيديو.",
    category: "Audio + Video",
    nodes: [
      INITIAL_NODES[0],
      {
        id: "node-tpl-audio-1",
        type: "audio_sfx",
        title: "SW_AtriumResonance_Ambience",
        titleAr: "صوت صدى البهو المعماري",
        x: 410,
        y: 150,
        prompt: "Deep cavern resonance with subtle metallic wind chime harmonics and stone reverb",
        model: "WebAudio Synth Engine",
        audioSpec: {
          title: "SW_AtriumResonance_Ambience",
          category: "ambient",
          durationSec: 5,
          bpm: 84,
          baseFreqHz: 110,
          modulationHz: 0.45,
          waveform: "sine",
          noiseMix: 0.22,
          reverbDecay: 0.65,
          cueDescription: "Atmospheric cathedral stone resonance with warm brass shimmer",
          layers: [
            { name: "Sub Drone", freqHz: 65, gain: 0.45, wave: "sine", envelope: "pad" },
            { name: "Bronze Harmonic", freqHz: 196, gain: 0.28, wave: "triangle", envelope: "sweep" },
            { name: "Air Shimmer", freqHz: 440, gain: 0.14, wave: "sine", envelope: "pulse" },
          ],
        },
        notes: [],
        createdAt: "10:20",
      },
    ],
    edges: [
      {
        id: "edge-tpl-audio-1",
        from: INITIAL_NODES[0].id,
        to: "node-tpl-audio-1",
        label: "Audio Cue",
      },
    ],
    assets: INITIAL_ASSETS,
    activeMeshes: INITIAL_NODES[1]?.meshSpec ? [INITIAL_NODES[1].meshSpec] : [],
    activeSplats: [],
  },
  {
    id: "empty_blockout",
    titleEn: "Clean Empty Level Blockout",
    titleAr: "مستوى فارغ نظيف للبدء من الصفر",
    summaryEn: "Minimal canvas with a single viewport capture anchor ready for scratch prompting and MCP commands.",
    summaryAr: "مساحة عمل فارغة تبدأ بعقدة التقاط واحدة للبدء السريع عبر الأوامر أو الوكيل.",
    category: "Starter",
    nodes: [
      {
        ...INITIAL_NODES[0],
        id: "node-empty-root",
        title: "Blank Scene Viewport",
        titleAr: "لقطة المشهد الابتدائي",
        x: 96,
        y: 160,
        notes: [],
      },
    ],
    edges: [],
    assets: INITIAL_ASSETS,
    activeMeshes: [
      {
        name: "SM_BlockoutCube",
        shape: "obelisk",
        primaryColor: "#334155",
        accentColor: "#94a3b8",
        roughness: 0.5,
        metalness: 0.2,
        scale: 0.9,
        triangleBudget: 1200,
      },
    ],
    activeSplats: [],
  },
];
