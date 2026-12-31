import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  LayoutGrid,
  Bot,
  Box,
  Building2,
  Clapperboard,
  Cpu,
  Download,
  Film,
  FolderKanban,
  Gamepad2,
  GitBranch,
  Globe2,
  HelpCircle,
  Hexagon,
  ImagePlus,
  Languages,
  Layers,
  Mountain,
  Newspaper,
  Paintbrush,
  PersonStanding,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Tv,
  UserSquare2,
  Wand2,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import {
  AI_MODEL_CATALOG,
  AIModelOption,
  AgentMessage,
  AnnotationBox,
  CameraSnapshot,
  CanvasNode,
  CharacterSheetSpec,
  DEFAULT_AI_MODEL,
  GaussianSplatSpec,
  GenerationSettings,
  GraphEdge,
  Language,
  LoreCommit,
  MeshSpec,
  MeshTerrainSpec,
  ModelFailoverMeta,
  NodeType,
  PoseMode,
  ProjectAsset,
  VideoGenerationSettings,
  VideoSequenceSpec,
  ViewportExternalCommand,
  WorkspaceTab,
  mergeModelsCatalog,
} from "./types";
import {
  INITIAL_ASSETS,
  INITIAL_EDGES,
  INITIAL_NODES,
} from "./data/initialWorkspace";
import { WorkspaceTemplateDefinition } from "./data/templates";
import {
  TurnaroundViewCapture,
  Viewport3D,
  ViewportPassesCapture,
} from "./components/Viewport3D";
import { GenerationCanvas, getSafeNodeImageSrc } from "./components/GenerationCanvas";
import { NodeInspector } from "./components/NodeInspector";
import { AgentMcpPanel, PinnedPassesContext } from "./components/AgentMcpPanel";
import { AssetBrowser } from "./components/AssetBrowser";
import { ComparisonModal } from "./components/ComparisonModal";
import { RustCodeExplorer } from "./components/RustCodeExplorer";
import { ImportImageModal } from "./components/ImportImageModal";
import { SegmentationStudioModal } from "./components/SegmentationStudioModal";
import { CharacterSheetModal } from "./components/CharacterSheetModal";
import {
  VideoSequenceResult,
  VideoTurnaroundModal,
} from "./components/VideoTurnaroundModal";
import {
  RestyleViewportResult,
  ViewportRestyleModal,
} from "./components/ViewportRestyleModal";
import { TemplateModal } from "./components/TemplateModal";
import {
  ScriptExecutionResult,
  UE59ToolsModal,
  parseNaniteModeArg,
} from "./components/UE59ToolsModal";
import { MeshTerrainModal } from "./components/MeshTerrainModal";
import { BroadcastArModal } from "./components/BroadcastArModal";
import { StylizedSnapStudioModal } from "./components/StylizedSnapStudioModal";
import { MegaLightsModal } from "./components/MegaLightsModal";
import { CartoonGameStudioModal } from "./components/CartoonGameStudioModal";
import { SubdivStudioModal } from "./components/SubdivStudioModal";
import { ProceduralCityModal } from "./components/ProceduralCityModal";
import { PrevizStudioModal } from "./components/PrevizStudioModal";
import { StickmanMotionModal } from "./components/StickmanMotionModal";
import { JournalistStudio2Modal } from "./components/JournalistStudio2Modal";
import type { StylizedStudioStyle } from "./utils/stickmanEngine";
import { PixarStudioModal } from "./components/PixarStudioModal";
import { OpusExplainerModal } from "./components/OpusExplainerModal";
import { FacelessStylesStudioModal } from "./components/FacelessStylesStudioModal";
import { ComicStudioModal } from "./components/ComicStudioModal";
import { MotionCollageStudioModal } from "./components/MotionCollageStudioModal";
import { AlgeriaGeoFilmModal } from "./components/AlgeriaGeoFilmModal";
import { CartoonStoryStudioModal } from "./components/CartoonStoryStudioModal";
import { StoryMotionPlatformModal } from "./components/StoryMotionPlatformModal";
import { DoorlessExplainerStudioModal } from "./components/DoorlessExplainerStudioModal";
import { SaqlStudioModal } from "./components/SaqlStudioModal";
import { UniversalIconLibraryModal } from "./components/UniversalIconLibraryModal";
import { MegaGraphicLibraryModal } from "./components/MegaGraphicLibraryModal";
import { HelpCenterModal } from "./components/HelpCenterModal";
import { HelpStudioTarget } from "./data/helpDocs";
import {
  PipelineFlowsModal,
  PipelineProgressMap,
} from "./components/PipelineFlowsModal";
import {
  PipelineFlowDef,
  PipelineStageDef,
  deployPipelineToGraph,
} from "./data/pipelineFlows";
import { NarrativePlanResult } from "./components/CanvasPromptBar";
import { playAudioSynth, stopAudioSynth } from "./utils/audioSynth";
import {
  exportImageAsset,
  exportJsonBundle,
  readFileAsDataUrl,
} from "./utils/imageIo";

const STORAGE_KEY = "rustcanvas_workspace_v1";
const LORE_STORAGE_KEY = "rustcanvas_lore_vc_v1";
const PIPELINES_CUSTOM_KEY = "rustcanvas_custom_pipelines_v1";
const PIPELINES_PROGRESS_KEY = "rustcanvas_pipeline_progress_v1";

interface GraphSnapshot {
  nodes: CanvasNode[];
  edges: GraphEdge[];
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function App() {
  const [lang, setLang] = useState<Language>("en");
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("studio");

  const [nodes, setNodes] = useState<CanvasNode[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.nodes) && parsed.nodes.length > 0) return parsed.nodes;
      }
    } catch {
      // ignore invalid storage
    }
    return INITIAL_NODES;
  });

  const [edges, setEdges] = useState<GraphEdge[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.edges)) return parsed.edges;
      }
    } catch {
      // ignore invalid storage
    }
    return INITIAL_EDGES;
  });

  const [historyPast, setHistoryPast] = useState<GraphSnapshot[]>([]);
  const [historyFuture, setHistoryFuture] = useState<GraphSnapshot[]>([]);

  const [assets, setAssets] = useState<ProjectAsset[]>(INITIAL_ASSETS);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>(
    INITIAL_NODES[1] ? [INITIAL_NODES[1].id] : []
  );
  const [activeMeshes, setActiveMeshes] = useState<MeshSpec[]>([
    INITIAL_NODES[1].meshSpec!,
  ]);
  const [activeSplats, setActiveSplats] = useState<GaussianSplatSpec[]>([]);
  const [activeTerrains, setActiveTerrains] = useState<MeshTerrainSpec[]>([]);

  const [showAssets, setShowAssets] = useState(true);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showUe59Modal, setShowUe59Modal] = useState(false);
  const [showMeshTerrainModal, setShowMeshTerrainModal] = useState(false);
  const [showBroadcastArModal, setShowBroadcastArModal] = useState(false);
  const [showStylizedSnapModal, setShowStylizedSnapModal] = useState(false);
  const [showMegaLightsModal, setShowMegaLightsModal] = useState(false);
  const [showPartyGamesModal, setShowPartyGamesModal] = useState(false);
  const [showSubdivModal, setShowSubdivModal] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [showPrevizModal, setShowPrevizModal] = useState(false);
  const [showStickmanModal, setShowStickmanModal] = useState(false);
  const [stickmanInitialStyle, setStickmanInitialStyle] = useState<StylizedStudioStyle>("stickman");
  const [stickmanInitialMode, setStickmanInitialMode] = useState<
    "single" | "story" | "pixar" | "journalist"
  >("single");
  const [stickmanOpenPicker, setStickmanOpenPicker] = useState(false);
  const [showJournalist2Modal, setShowJournalist2Modal] = useState(false);
  const [showPixarModal, setShowPixarModal] = useState(false);
  const [showOpusExplainerModal, setShowOpusExplainerModal] = useState(false);
  const [showFacelessStylesModal, setShowFacelessStylesModal] = useState(false);
  const [showComicStudioModal, setShowComicStudioModal] = useState(false);
  const [showMotionCollageModal, setShowMotionCollageModal] = useState(false);
  const [showAlgeriaGeoFilmModal, setShowAlgeriaGeoFilmModal] = useState(false);
  const [showCartoonStoryModal, setShowCartoonStoryModal] = useState(false);
  const [showStoryMotionModal, setShowStoryMotionModal] = useState(true);
  const [showDoorlessExplainerModal, setShowDoorlessExplainerModal] = useState(false);
  const [showSaqlModal, setShowSaqlModal] = useState(false);
  const [showMegaGraphicsModal, setShowMegaGraphicsModal] = useState(false);
  const [showIconAtlasModal, setShowIconAtlasModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showPipelinesModal, setShowPipelinesModal] = useState(false);
  const [activePipelineId, setActivePipelineId] = useState<string | null>(null);
  const [customPipelines, setCustomPipelines] = useState<PipelineFlowDef[]>(() => {
    try {
      const saved = localStorage.getItem(PIPELINES_CUSTOM_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });
  const [pipelineProgress, setPipelineProgress] = useState<PipelineProgressMap>(() => {
    try {
      const saved = localStorage.getItem(PIPELINES_PROGRESS_KEY);
      if (saved) return JSON.parse(saved) ?? {};
    } catch {
      // ignore invalid storage
    }
    return {};
  });
  const [viewportCommand, setViewportCommand] = useState<ViewportExternalCommand | null>(null);
  const [loreBranch, setLoreBranch] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LORE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.branch === "string" && parsed.branch) return parsed.branch;
      }
    } catch {
      // ignore invalid storage
    }
    return "main";
  });
  const [loreBranches, setLoreBranches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LORE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.branches) && parsed.branches.length > 0) return parsed.branches;
      }
    } catch {
      // ignore invalid storage
    }
    return ["main"];
  });
  const [loreCommits, setLoreCommits] = useState<LoreCommit[]>(() => {
    try {
      const saved = localStorage.getItem(LORE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.commits)) return parsed.commits;
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });
  const [playingAudioNodeId, setPlayingAudioNodeId] = useState<string | null>(null);
  const [rightPanelMode, setRightPanelMode] = useState<"agent" | "inspector">("agent");
  const [providerEndpoint, setProviderEndpoint] = useState(DEFAULT_AI_MODEL);
  const [autoSwitchModel, setAutoSwitchModel] = useState(true);
  const [modelsCatalog, setModelsCatalog] = useState<AIModelOption[]>(AI_MODEL_CATALOG);
  const [lastSwitchNotice, setLastSwitchNotice] = useState<ModelFailoverMeta | null>(null);
  const [nvidiaConfigured, setNvidiaConfigured] = useState(true);
  const [compareIds, setCompareIds] = useState<{ left: string; right: string } | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [segmentingNodeId, setSegmentingNodeId] = useState<string | null>(null);
  const [characterSheetModal, setCharacterSheetModal] = useState<{
    open: boolean;
    nodeId: string | null;
  }>({ open: false, nodeId: null });
  const [videoModal, setVideoModal] = useState<{
    open: boolean;
    nodeId: string | null;
  }>({ open: false, nodeId: null });
  const [restyleModal, setRestyleModal] = useState<{
    open: boolean;
    nodeId: string | null;
  }>({ open: false, nodeId: null });
  const [pinnedPasses, setPinnedPasses] = useState<PinnedPassesContext | null>(null);

  const [isGeneratingNode, setIsGeneratingNode] = useState(false);
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [isPlanningNarrative, setIsPlanningNarrative] = useState(false);
  const [runningGeneratorNodeId, setRunningGeneratorNodeId] = useState<string | null>(null);
  const [reconstructingNodeId, setReconstructingNodeId] = useState<string | null>(null);
  const [toolbarSettings, setToolbarSettings] = useState<GenerationSettings>({
    aspectRatio: "16:9",
    resolution: "2K",
    batchCount: 2,
    seed: "",
    enhancePrompt: true,
    systemInstruction: "Preserve scene composition and atmospheric lighting.",
    model: DEFAULT_AI_MODEL,
  });
  const [videoSettings, setVideoSettings] = useState<VideoGenerationSettings>({
    model: "veo-3-canvas",
    aspectRatio: "16:9",
    durationSec: 6,
    fps: 24,
    cameraMotion: "dolly_in",
    motionPreset: "cinematic_dolly",
    startFrameNodeId: "",
    endFrameNodeId: "",
    enableAudioCue: true,
  });
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      text: "Welcome to RustCanvas Studio. Powered by NVIDIA NIM (DeepSeek / Qwen / Nemotron) with automatic model failover enabled. Capture a frame, import reference images, or generate 3D meshes and video turnarounds.",
      mcpToolsUsed: ["InspectViewport", "SyncGenerationGraph", "NvidiaNimAutoSwitch"],
      usedModel: DEFAULT_AI_MODEL,
      timestamp: "10:10",
    },
  ]);

  const viewportCaptureRef = useRef<(() => { dataUrl: string; camera: CameraSnapshot } | null) | null>(
    null
  );
  const latestCameraRef = useRef<CameraSnapshot>({
    position: [5.8, 3.6, 7.4],
    target: [0, 1.2, 0],
    fovDeg: 45,
    azimuthDeg: 38,
    elevationDeg: 22,
    lightingPreset: "atrium",
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    fetch("/api/providers/models")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const nvidiaReady = Boolean(data.nvidiaConfigured);
        if (typeof data.nvidiaConfigured === "boolean") {
          setNvidiaConfigured(data.nvidiaConfigured);
        }
        const merged =
          Array.isArray(data.liveNvidiaModels) && data.liveNvidiaModels.length > 0
            ? mergeModelsCatalog(data.liveNvidiaModels)
            : AI_MODEL_CATALOG;
        setModelsCatalog(merged);
        if (typeof data.defaultModel === "string" && data.defaultModel) {
          setProviderEndpoint((cur) => {
            const curOption = merged.find((m) => m.id === cur);
            if (!curOption || (curOption.provider === "nvidia" && !nvidiaReady)) {
              setToolbarSettings((prev) => ({ ...prev, model: data.defaultModel }));
              return data.defaultModel;
            }
            return cur;
          });
        }
      })
      .catch(() => undefined);
  }, []);

  const handleChangeProviderEndpoint = (nextEndpoint: string) => {
    setProviderEndpoint(nextEndpoint);
    if (modelsCatalog.some((m) => m.id === nextEndpoint)) {
      setToolbarSettings((prev) => ({ ...prev, model: nextEndpoint }));
    }
  };

  const handleModelMeta = useCallback((meta?: ModelFailoverMeta) => {
    if (meta?.switchedFrom && meta.usedModel) {
      setLastSwitchNotice(meta);
      setProviderEndpoint(meta.usedModel);
      setToolbarSettings((prev) => ({ ...prev, model: meta.usedModel }));
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges }));
    } catch {
      // ignore storage quota errors
    }
  }, [nodes, edges]);

  useEffect(() => {
    try {
      localStorage.setItem(
        LORE_STORAGE_KEY,
        JSON.stringify({ branch: loreBranch, branches: loreBranches, commits: loreCommits })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [loreBranch, loreBranches, loreCommits]);

  const commitGraphChange = useCallback(
    (nextNodes: CanvasNode[], nextEdges: GraphEdge[]) => {
      setHistoryPast((past) => [...past.slice(-29), { nodes, edges }]);
      setHistoryFuture([]);
      setNodes(nextNodes);
      setEdges(nextEdges);
    },
    [nodes, edges]
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const prev = past[past.length - 1];
      setHistoryFuture((future) => [{ nodes, edges }, ...future.slice(0, 29)]);
      setNodes(prev.nodes);
      setEdges(prev.edges);
      return past.slice(0, -1);
    });
  }, [nodes, edges]);

  const handleRedo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((past) => [...past.slice(-29), { nodes, edges }]);
      setNodes(next.nodes);
      setEdges(next.edges);
      return future.slice(1);
    });
  }, [nodes, edges]);

  const primarySelectedId = selectedNodeIds[0] ?? null;
  const selectedNode = nodes.find((n) => n.id === primarySelectedId) ?? null;

  const handleCaptureViewport = (dataUrl?: string, camera?: CameraSnapshot) => {
    const captured = dataUrl && camera ? { dataUrl, camera } : viewportCaptureRef.current?.();
    if (!captured) return;

    const id = `node-cap-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title: `Viewport Capture (${captured.camera.azimuthDeg}°)`,
      titleAr: `لقطة منظور (${captured.camera.azimuthDeg}°)`,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: captured.dataUrl,
      preserveCamera: true,
      cameraSnapshot: captured.camera,
      notes: [],
      createdAt: nowTime(),
    };

    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureArFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    label: string
  ) => {
    const id = `node-ar-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title: label,
      titleAr: `لقطة بث AR (${camera.azimuthDeg}°)`,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
    setShowBroadcastArModal(false);
  };

  const handleSendStylizedSnap = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-snap-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureMegaLightsFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-ml-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCapturePartyGameFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-party-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCapturePrevizFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-previz-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureStickmanFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-stickman-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCapturePixarFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-pixar-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureOpusExplainerFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-opus-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureSubdivFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-subdiv-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureCityFrame = (
    dataUrl: string,
    camera: CameraSnapshot,
    title: string
  ) => {
    const id = `node-city-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title,
      titleAr: title,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      imageUrl: dataUrl,
      preserveCamera: true,
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleTogglePipelineStageDone = (flowId: string, stageId: string) => {
    setPipelineProgress((prev) => {
      const current = new Set(prev[flowId] ?? []);
      if (current.has(stageId)) current.delete(stageId);
      else current.add(stageId);
      const next = { ...prev, [flowId]: Array.from(current) };
      try {
        localStorage.setItem(PIPELINES_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleResetPipelineProgress = (flowId: string) => {
    setPipelineProgress((prev) => {
      const next = { ...prev, [flowId]: [] };
      try {
        localStorage.setItem(PIPELINES_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleSaveCustomPipeline = (flow: PipelineFlowDef) => {
    setCustomPipelines((prev) => {
      const next = [flow, ...prev];
      try {
        localStorage.setItem(PIPELINES_CUSTOM_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleDeleteCustomPipeline = (flowId: string) => {
    setCustomPipelines((prev) => {
      const next = prev.filter((f) => f.id !== flowId);
      try {
        localStorage.setItem(PIPELINES_CUSTOM_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  const handleLaunchPipelineStudio = (flowId: string, stage: PipelineStageDef) => {
    setActivePipelineId(flowId);
    setShowPipelinesModal(false);
    const targetNodeId = selectedNodeIds[0] ?? nodes[0]?.id ?? null;

    switch (stage.studio) {
      case "subdiv_studio":
        setShowSubdivModal(true);
        break;
      case "procedural_city":
        setShowCityModal(true);
        break;
      case "mesh_terrain":
        setShowMeshTerrainModal(true);
        break;
      case "megalights":
        setShowMegaLightsModal(true);
        break;
      case "toon_snaps":
        setShowStylizedSnapModal(true);
        break;
      case "party_games":
        setShowPartyGamesModal(true);
        break;
      case "broadcast_ar":
        setShowBroadcastArModal(true);
        break;
      case "ue59_tools":
        setShowUe59Modal(true);
        break;
      case "character_sheet":
        setCharacterSheetModal({ open: true, nodeId: targetNodeId });
        break;
      case "video_turnaround":
        setVideoModal({ open: true, nodeId: targetNodeId });
        break;
      case "viewport_restyle":
        setRestyleModal({ open: true, nodeId: targetNodeId });
        break;
      case "segmentation":
        if (targetNodeId) setSegmentingNodeId(targetNodeId);
        else setActiveTab("studio");
        break;
      case "agent_mcp":
        setActiveTab("studio");
        setRightPanelMode("agent");
        break;
      case "viewport3d":
        setActiveTab("viewport");
        break;
      case "canvas_graph":
        setActiveTab("studio");
        setRightPanelMode("inspector");
        break;
    }
  };

  const handleOpenStudioFromHelp = (target: HelpStudioTarget) => {
    switch (target) {
      case "canvas":
        setActiveTab("studio");
        break;
      case "viewport":
        setActiveTab("viewport");
        break;
      case "subdiv":
        setShowSubdivModal(true);
        break;
      case "city":
        setShowCityModal(true);
        break;
      case "previz":
        setShowPrevizModal(true);
        break;
      case "megalights":
        setShowMegaLightsModal(true);
        break;
      case "toon_snaps":
        setShowStylizedSnapModal(true);
        break;
      case "party_games":
        setShowPartyGamesModal(true);
        break;
      case "broadcast_ar":
        setShowBroadcastArModal(true);
        break;
      case "pipelines":
        setShowPipelinesModal(true);
        break;
    }
  };

  const handleDeployPipelineToCanvas = (flow: PipelineFlowDef) => {
    const deployed = deployPipelineToGraph(flow, nodes.length, lang === "ar");
    commitGraphChange([...nodes, ...deployed.nodes], [...edges, ...deployed.edges]);
    if (deployed.nodes[0]) {
      setSelectedNodeIds([deployed.nodes[0].id]);
    }
    setActivePipelineId(flow.id);
    setActiveTab("studio");
    setRightPanelMode("inspector");
    setShowPipelinesModal(false);
  };

  const handleCaptureTurnaround = (
    compositeDataUrl: string,
    views: TurnaroundViewCapture[],
    camera: CameraSnapshot
  ) => {
    const id = `node-turn-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title: `4-View Turnaround (${views.map((v) => `${v.angleDeg}°`).join("/")})`,
      titleAr: `لقطة دوران رباعية (${views.map((v) => `${v.angleDeg}°`).join("/")})`,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      prompt: "4-angle Movie Render Queue turnaround capture (Front 0°, 3/4 45°, Side 90°, Back 180°).",
      imageUrl: compositeDataUrl,
      preserveCamera: true,
      poseMode: "multi_angle",
      cameraSnapshot: camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleSaveSheetNode = (
    result: {
      characterName: string;
      sheetTitle: string;
      technicalNotes: string;
      svgArtwork: string;
      characterSheet: CharacterSheetSpec;
    },
    promptText: string,
    sourceNodeIds: string[]
  ): CanvasNode => {
    const anchor = nodes.find((n) => sourceNodeIds.includes(n.id)) ?? selectedNode;
    const id = `node-sheet-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "character_sheet",
      title: result.sheetTitle || `${result.characterName} Sheet`,
      titleAr: result.sheetTitle || `ورقة ${result.characterName}`,
      x: (anchor?.x ?? 100) + 352,
      y: (anchor?.y ?? 100) + 32,
      prompt: promptText,
      preserveCamera: true,
      poseMode: "multi_angle",
      svgArtwork: result.svgArtwork,
      characterSheet: result.characterSheet,
      notes: result.technicalNotes
        ? [
            {
              id: `note-sheet-${Date.now()}`,
              author: "Character Sheet Director",
              isAgent: true,
              body: result.technicalNotes,
              resolved: false,
              timestamp: nowTime(),
            },
          ]
        : [],
      createdAt: nowTime(),
    };
    const nextEdges: GraphEdge[] = [
      ...edges,
      ...sourceNodeIds.map((fromId, idx) => ({
        id: `edge-sheet-${Date.now()}-${idx}`,
        from: fromId,
        to: id,
        label: "Turnaround Ref",
      })),
    ];
    commitGraphChange([...nodes, newNode], nextEdges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
    return newNode;
  };

  const handleSaveVideoNode = (
    result: VideoSequenceResult,
    spec: VideoSequenceSpec,
    previewPosterUrl: string | undefined,
    sourceNodeIds: string[]
  ) => {
    const uniqueSources = Array.from(new Set(sourceNodeIds.filter(Boolean)));
    const anchor =
      nodes.find((n) => uniqueSources.includes(n.id)) ?? selectedNode;
    const id = `node-vid-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "video_generator",
      title: result.sequenceTitle || "Unreal Canvas Video",
      titleAr: result.sequenceTitle || "تسلسل فيديو Unreal Canvas",
      x: (anchor?.x ?? 100) + 352,
      y: (anchor?.y ?? 100) + 32,
      prompt: result.videoPrompt,
      imageUrl: previewPosterUrl,
      videoSequence: spec,
      notes: result.technicalNotes
        ? [
            {
              id: `note-vid-${Date.now()}`,
              author: "Video Director",
              isAgent: true,
              body: result.technicalNotes,
              resolved: false,
              timestamp: nowTime(),
            },
          ]
        : [],
      createdAt: nowTime(),
    };
    const nextEdges: GraphEdge[] = [
      ...edges,
      ...uniqueSources.map((fromId, idx) => ({
        id: `edge-vid-${Date.now()}-${idx}`,
        from: fromId,
        to: id,
        label:
          idx === 0
            ? `Start · ${spec.durationSec}s`
            : `End Frame · ${spec.durationSec}s`,
      })),
    ];
    commitGraphChange([...nodes, newNode], nextEdges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleCaptureMultiPass = (passes: ViewportPassesCapture) => {
    const id = `node-passes-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "viewport_capture",
      title: `Viewport Passes (Az ${passes.camera.azimuthDeg}°)`,
      titleAr: `طبقات منظور (Az ${passes.camera.azimuthDeg}°)`,
      x: 64 + ((nodes.length * 48) % 240),
      y: 80 + ((nodes.length * 32) % 240),
      prompt: "Multi-pass Viewport Capture: Beauty + SceneDepth + Edge Contour.",
      imageUrl: passes.beautyUrl,
      renderPasses: {
        beautyUrl: passes.beautyUrl,
        depthUrl: passes.depthUrl,
        edgeUrl: passes.edgeUrl,
      },
      preserveCamera: true,
      cameraSnapshot: passes.camera,
      notes: [],
      createdAt: nowTime(),
    };
    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRestyleModal({ open: true, nodeId: id });
  };

  const handleSaveRestyleNode = (
    result: RestyleViewportResult,
    sourceNodeId: string,
    stylePreset: string,
    structureWeight: number,
    annotationBoxes: AnnotationBox[]
  ) => {
    const anchor = nodes.find((n) => n.id === sourceNodeId) ?? selectedNode;
    const id = `node-restyle-${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type: "generation_output",
      title: result.restyledTitle || "Restyled Viewport",
      titleAr: result.restyledTitle || "منظور مُعاد تصميمه",
      x: (anchor?.x ?? 100) + 352,
      y: (anchor?.y ?? 100) + 24,
      prompt: result.refinedPrompt,
      model: `Restyle · ${stylePreset}`,
      preserveCamera: true,
      svgArtwork: result.svgArtwork,
      meshSpec: result.meshSpec,
      annotationBoxes,
      restyleSpec: {
        stylePreset,
        structureWeight,
        lightingMatchNotes: result.lightingMatchNotes,
        placedElements: result.placedElements,
      },
      notes: result.lightingMatchNotes
        ? [
            {
              id: `note-restyle-${Date.now()}`,
              author: "Restyle Director",
              isAgent: true,
              body: result.lightingMatchNotes,
              resolved: false,
              timestamp: nowTime(),
            },
          ]
        : [],
      createdAt: nowTime(),
    };
    const nextEdge: GraphEdge = {
      id: `edge-restyle-${Date.now()}`,
      from: sourceNodeId,
      to: id,
      label: `Depth/Edge ${Math.round(structureWeight * 100)}%`,
    };
    commitGraphChange([...nodes, newNode], [...edges, nextEdge]);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handlePinPassesToAgent = (
    sourceNode: CanvasNode,
    stylePrompt: string,
    annotationBoxes: AnnotationBox[]
  ) => {
    const beauty = getSafeNodeImageSrc(sourceNode) ?? undefined;
    setPinnedPasses({
      nodeTitle: lang === "ar" ? sourceNode.titleAr : sourceNode.title,
      beautyUrl: beauty,
      depthUrl: sourceNode.renderPasses?.depthUrl,
      edgeUrl: sourceNode.renderPasses?.edgeUrl,
      annotationBoxes,
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-pin-${Date.now()}`,
        role: "assistant",
        text:
          lang === "ar"
            ? `تم تثبيت طبقات المنظور (${sourceNode.titleAr}) وعدد ${annotationBoxes.length} مربعات تعديل في محادثة الوكيل. اكتب توجيهاتك أو نفذ إعادة التصميم مباشرة.`
            : `Pinned ${sourceNode.title} (Beauty / Depth / Edge passes + ${annotationBoxes.length} annotation boxes) to MCP Agent context. Target style: "${stylePrompt.slice(0, 90)}..."`,
        mcpToolsUsed: ["PinViewportPasses", "BindAnnotationBoxes"],
        timestamp: nowTime(),
      },
    ]);
    setRightPanelMode("agent");
  };

  const handlePlanVideoNarrative = async (
    rawPrompt: string,
    vSettings: VideoGenerationSettings
  ): Promise<NarrativePlanResult | null> => {
    setIsPlanningNarrative(true);
    setAgentError(null);
    try {
      const startNode =
        nodes.find((n) => n.id === vSettings.startFrameNodeId) ?? selectedNode ?? null;
      const endNode = nodes.find((n) => n.id === vSettings.endFrameNodeId) ?? null;
      const refs = [
        startNode ? await resolveImageAsDataUrl(getSafeNodeImageSrc(startNode)) : null,
        endNode ? await resolveImageAsDataUrl(getSafeNodeImageSrc(endNode)) : null,
      ].filter((u): u is string => Boolean(u));

      const resp = await fetch("/api/agent/plan-video-narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: rawPrompt,
          model: providerEndpoint,
          autoSwitch: autoSwitchModel,
          durationSec: vSettings.durationSec,
          cameraMotion: vSettings.cameraMotion,
          startFrameTitle: startNode?.title ?? "",
          endFrameTitle: endNode?.title ?? "",
          enableAudioCue: vSettings.enableAudioCue,
          referenceImages: refs,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Narrative planning failed");
      handleModelMeta(data._modelMeta);
      return data as NarrativePlanResult;
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Narrative planning failed");
      return null;
    } finally {
      setIsPlanningNarrative(false);
    }
  };

  const handleToolbarGenerateVideo = async (
    prompt: string,
    vSettings: VideoGenerationSettings,
    plan?: NarrativePlanResult | null
  ) => {
    setIsGeneratingBatch(true);
    setAgentError(null);
    try {
      const startNode =
        nodes.find((n) => n.id === vSettings.startFrameNodeId) ??
        selectedNode ??
        nodes.find((n) => Boolean(getSafeNodeImageSrc(n))) ??
        null;
      const endNode = nodes.find((n) => n.id === vSettings.endFrameNodeId) ?? null;

      const refs = [
        startNode ? await resolveImageAsDataUrl(getSafeNodeImageSrc(startNode)) : null,
        endNode ? await resolveImageAsDataUrl(getSafeNodeImageSrc(endNode)) : null,
      ].filter((u): u is string => Boolean(u));

      const resp = await fetch("/api/agent/generate-video-sequence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          aiModel: providerEndpoint,
          autoSwitch: autoSwitchModel,
          motionPreset: endNode ? "start_to_end_morph" : vSettings.motionPreset,
          model: vSettings.model,
          aspectRatio: vSettings.aspectRatio,
          cameraMotion: vSettings.cameraMotion,
          durationSec: vSettings.durationSec,
          fps: vSettings.fps,
          startFrameTitle: startNode?.title ?? "",
          endFrameTitle: endNode?.title ?? "",
          enableAudioCue: vSettings.enableAudioCue,
          characterSheet: startNode?.characterSheet ?? null,
          referenceImages: refs,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Video generation failed");
      handleModelMeta(data._modelMeta);

      const posterUrl = startNode ? getSafeNodeImageSrc(startNode) ?? undefined : undefined;
      const sourceIds = [startNode?.id, endNode?.id].filter((id): id is string =>
        Boolean(id)
      );

      handleSaveVideoNode(
        data as VideoSequenceResult,
        {
          motionPreset: endNode ? "start_to_end_morph" : vSettings.motionPreset,
          durationSec: vSettings.durationSec,
          fps: vSettings.fps,
          model: vSettings.model,
          aspectRatio: vSettings.aspectRatio,
          cameraMotion: vSettings.cameraMotion,
          startFrameNodeId: startNode?.id,
          endFrameNodeId: endNode?.id,
          startFrameTitle: startNode?.title,
          endFrameTitle: endNode?.title,
          enableAudioCue: vSettings.enableAudioCue,
          audioCueNote: data.audioCueNote ?? plan?.audioCueNote,
          narrativeSummary: data.narrativeSummary ?? plan?.narrativeSummary,
          narrativeBeats: data.beats ?? plan?.beats ?? [],
          anchorSheetTitle: startNode?.title,
          keyframes: data.keyframes ?? [],
        },
        posterUrl,
        sourceIds
      );
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Video generation failed");
      setRightPanelMode("agent");
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleImportImages = (
    items: Array<{ title: string; imageUrl: string; sourceLabel: string }>,
    dropPos?: { x: number; y: number }
  ) => {
    const createdNodes: CanvasNode[] = items.map((item, idx) => ({
      id: `node-img-${Date.now()}-${idx}`,
      type: "prompt_concept",
      title: item.title,
      titleAr: item.title,
      x: (dropPos?.x ?? 128) + idx * 32,
      y: (dropPos?.y ?? 112) + idx * 32,
      prompt: item.sourceLabel,
      imageUrl: item.imageUrl,
      preserveCamera: false,
      notes: [],
      createdAt: nowTime(),
    }));

    const createdAssets: ProjectAsset[] = items.map((item, idx) => ({
      id: `asset-img-${Date.now()}-${idx}`,
      name: `T_${item.title.replace(/[^a-zA-Z0-9]+/g, "_")}`,
      kind: "Texture2D",
      triangleCount: 0,
      resolution: "Imported",
      backgroundCleaned: false,
      previewImage: item.imageUrl,
      meshSpec: {
        name: `SM_${item.title.replace(/[^a-zA-Z0-9]+/g, "_")}`,
        shape: "obelisk",
        primaryColor: "#334155",
        accentColor: "#f59e0b",
        roughness: 0.4,
        metalness: 0.45,
        scale: 1,
        triangleBudget: 2400,
      },
    }));

    commitGraphChange([...nodes, ...createdNodes], edges);
    setAssets((prev) => [...createdAssets, ...prev]);
    if (createdNodes[0]) {
      setSelectedNodeIds([createdNodes[0].id]);
      setRightPanelMode("inspector");
    }
  };

  const handleDropImageFiles = async (
    files: FileList,
    worldPos: { x: number; y: number }
  ) => {
    const imported: Array<{ title: string; imageUrl: string; sourceLabel: string }> = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const dataUrl = await readFileAsDataUrl(file);
      imported.push({
        title: file.name.replace(/\.[^.]+$/, ""),
        imageUrl: dataUrl,
        sourceLabel: `Dropped · ${file.type.replace("image/", "").toUpperCase()}`,
      });
    }
    if (imported.length > 0) {
      handleImportImages(imported, worldPos);
    }
  };

  const handleImportProjectJson = (jsonText: string) => {
    const parsed = JSON.parse(jsonText);
    const nextNodes = Array.isArray(parsed.nodes) ? parsed.nodes : nodes;
    const nextEdges = Array.isArray(parsed.edges) ? parsed.edges : edges;
    commitGraphChange(nextNodes, nextEdges);
    if (Array.isArray(parsed.assets)) setAssets(parsed.assets);
    if (nextNodes[0]?.id) setSelectedNodeIds([nextNodes[0].id]);
  };

  const handleExportCurrentOrBundle = () => {
    const imgSrc = selectedNode ? getSafeNodeImageSrc(selectedNode) : null;
    if (imgSrc && selectedNode) {
      exportImageAsset(imgSrc, selectedNode.title, "png");
    } else {
      exportJsonBundle({ nodes, edges, assets }, `rustcanvas_workspace_${Date.now()}.json`);
    }
  };

  const handleSaveNodeToAssets = (node: CanvasNode) => {
    const imgSrc = getSafeNodeImageSrc(node);
    const asset: ProjectAsset = {
      id: `asset-saved-${Date.now()}`,
      name: `T_${node.title.replace(/[^a-zA-Z0-9]+/g, "_")}`,
      kind: node.meshSpec ? "StaticMesh" : "Texture2D",
      triangleCount: node.meshSpec?.triangleBudget ?? 0,
      resolution: "Canvas Export",
      backgroundCleaned: Boolean(node.pipelineParams?.removeBackground),
      previewImage: imgSrc ?? undefined,
      meshSpec: node.meshSpec ?? {
        name: `SM_${node.title.replace(/[^a-zA-Z0-9]+/g, "_")}`,
        shape: "obelisk",
        primaryColor: "#334155",
        accentColor: "#f59e0b",
        roughness: 0.4,
        metalness: 0.5,
        scale: 1,
        triangleBudget: 3200,
      },
    };
    setAssets((prev) => [asset, ...prev]);
  };

  const handleMoveNodes = (
    updates: Array<{ id: string; x: number; y: number }>,
    commitHistory = false
  ) => {
    const map = new Map(updates.map((u) => [u.id, u]));
    const nextNodes = nodes.map((n) => {
      const u = map.get(n.id);
      return u ? { ...n, x: u.x, y: u.y } : n;
    });
    if (commitHistory) {
      commitGraphChange(nextNodes, edges);
    } else {
      setNodes(nextNodes);
    }
  };

  const handleDeleteNodes = (ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    const nextNodes = nodes.filter((n) => !idSet.has(n.id));
    const nextEdges = edges.filter((e) => !idSet.has(e.from) && !idSet.has(e.to));
    commitGraphChange(nextNodes, nextEdges);
    setSelectedNodeIds((prev) => prev.filter((id) => !idSet.has(id)));
  };

  const handleDuplicateNodes = (ids: string[]) => {
    const targets = nodes.filter((n) => ids.includes(n.id));
    if (targets.length === 0) return;

    const clones: CanvasNode[] = targets.map((n, idx) => ({
      ...n,
      id: `node-copy-${Date.now()}-${idx}`,
      title: `${n.title} (Copy)`,
      titleAr: `${n.titleAr} (نسخة)`,
      x: n.x + 48,
      y: n.y + 48,
      locked: false,
      notes: n.notes.map((note, nIdx) => ({ ...note, id: `note-copy-${Date.now()}-${nIdx}` })),
      createdAt: nowTime(),
    }));

    commitGraphChange([...nodes, ...clones], edges);
    setSelectedNodeIds(clones.map((c) => c.id));
  };

  const handleToggleLockNodes = (ids: string[]) => {
    const idSet = new Set(ids);
    const anyUnlocked = nodes.some((n) => idSet.has(n.id) && !n.locked);
    const nextNodes = nodes.map((n) =>
      idSet.has(n.id) ? { ...n, locked: anyUnlocked } : n
    );
    commitGraphChange(nextNodes, edges);
  };

  const handleToggleCollapseNode = (id: string) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, collapsed: !n.collapsed } : n))
    );
  };

  const handleConnectNodes = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    if (edges.some((e) => e.from === fromId && e.to === toId)) return;
    const newEdge: GraphEdge = {
      id: `edge-${Date.now()}`,
      from: fromId,
      to: toId,
      label: "Link",
    };
    commitGraphChange(nodes, [...edges, newEdge]);
  };

  const handleDeleteEdge = (edgeId: string) => {
    const nextEdges = edges.filter((e) => e.id !== edgeId);
    commitGraphChange(nodes, nextEdges);
  };

  const handleCreateNode = (type: NodeType, worldPos?: { x: number; y: number }) => {
    const id = `node-${Date.now()}`;
    const pos = worldPos ?? {
      x: 160 + ((nodes.length * 40) % 240),
      y: 120 + ((nodes.length * 40) % 220),
    };

    const newNode: CanvasNode = {
      id,
      type,
      title:
        type === "mesh_pipeline"
          ? "3D Mesh Pipeline"
          : type === "image_generator"
          ? "Image Generator Node"
          : type === "prompt_concept"
          ? "Prompt Concept"
          : "Generation Output",
      titleAr:
        type === "mesh_pipeline"
          ? "عقدة استخراج مجسم 3D"
          : type === "image_generator"
          ? "عقدة توليد الصور العقدية"
          : type === "prompt_concept"
          ? "عقدة أمر ومفهوم"
          : "عقدة مخرج توليدي",
      x: pos.x,
      y: pos.y,
      prompt: "",
      preserveCamera: true,
      generationSettings:
        type === "image_generator"
          ? { ...toolbarSettings }
          : undefined,
      pipelineParams:
        type === "mesh_pipeline"
          ? {
              maskThreshold: 0.65,
              targetTris: 4200,
              removeBackground: true,
              roughness: 0.35,
              metalness: 0.65,
            }
          : undefined,
      meshSpec:
        type === "mesh_pipeline"
          ? {
              name: `SM_Custom_${nodes.length + 1}`,
              shape: "obelisk",
              primaryColor: "#334155",
              accentColor: "#f59e0b",
              roughness: 0.35,
              metalness: 0.65,
              scale: 1,
              triangleBudget: 4200,
            }
          : undefined,
      notes: [],
      createdAt: nowTime(),
    };

    commitGraphChange([...nodes, newNode], edges);
    setSelectedNodeIds([id]);
    setRightPanelMode("inspector");
  };

  const handleAutoLayout = () => {
    const depthMap = new Map<string, number>();
    nodes.forEach((n) => depthMap.set(n.id, 0));

    for (let pass = 0; pass < nodes.length; pass++) {
      edges.forEach((e) => {
        const fromD = depthMap.get(e.from) ?? 0;
        const toD = depthMap.get(e.to) ?? 0;
        if (toD <= fromD) {
          depthMap.set(e.to, fromD + 1);
        }
      });
    }

    const columns = new Map<number, CanvasNode[]>();
    nodes.forEach((n) => {
      const col = depthMap.get(n.id) ?? 0;
      const list = columns.get(col) ?? [];
      list.push(n);
      columns.set(col, list);
    });

    const positioned = new Map<string, { x: number; y: number }>();
    columns.forEach((colNodes, col) => {
      colNodes.forEach((n, rowIdx) => {
        positioned.set(n.id, {
          x: 48 + col * 352,
          y: 64 + rowIdx * 320,
        });
      });
    });

    const nextNodes = nodes.map((n) => {
      if (n.locked) return n;
      const pos = positioned.get(n.id);
      return pos ? { ...n, x: pos.x, y: pos.y } : n;
    });
    commitGraphChange(nextNodes, edges);
  };

  const handleAlignNodes = (axis: "x" | "y") => {
    if (selectedNodeIds.length < 2) return;
    const targets = nodes.filter((n) => selectedNodeIds.includes(n.id) && !n.locked);
    if (targets.length < 2) return;

    const avg =
      axis === "x"
        ? Math.round(targets.reduce((sum, n) => sum + n.x, 0) / targets.length / 16) * 16
        : Math.round(targets.reduce((sum, n) => sum + n.y, 0) / targets.length / 16) * 16;

    const nextNodes = nodes.map((n) => {
      if (!selectedNodeIds.includes(n.id) || n.locked) return n;
      return axis === "x" ? { ...n, x: avg } : { ...n, y: avg };
    });
    commitGraphChange(nextNodes, edges);
  };

  const handleUpdateNodeMeta = (
    nodeId: string,
    patch: Partial<
      Pick<CanvasNode, "title" | "titleAr" | "prompt" | "preserveCamera" | "generationSettings">
    >
  ) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, ...patch } : n))
    );
  };

  const handleEnhancePrompt = async (rawPrompt: string): Promise<string | null> => {
    setIsEnhancingPrompt(true);
    setAgentError(null);
    try {
      const resp = await fetch("/api/agent/enhance-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: rawPrompt,
          model: toolbarSettings.model,
          autoSwitch: autoSwitchModel,
          systemInstruction: toolbarSettings.systemInstruction,
          referenceSummary: selectedNode?.title ?? "",
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Prompt enhancement failed");
      handleModelMeta(data._modelMeta);
      return data.enhancedPrompt ?? rawPrompt;
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Prompt enhancement failed");
      return null;
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const runBatchGeneration = async (opts: {
    prompt: string;
    settings: GenerationSettings;
    anchorNodeIds: string[];
    baseX: number;
    baseY: number;
    referenceImages: string[];
  }) => {
    const resp = await fetch("/api/agent/generate-images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: opts.prompt,
        model: opts.settings.model,
        autoSwitch: autoSwitchModel,
        aspectRatio: opts.settings.aspectRatio,
        resolution: opts.settings.resolution,
        batchCount: opts.settings.batchCount,
        seed: opts.settings.seed,
        enhancePrompt: opts.settings.enhancePrompt,
        systemInstruction: opts.settings.systemInstruction,
        referenceImages: opts.referenceImages,
        lang,
      }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Batch image generation failed");
    handleModelMeta(data._modelMeta);
    const activeUsedModel = data._modelMeta?.usedModel ?? opts.settings.model;

    const items = Array.isArray(data.items) ? data.items : [];
    const createdNodes: CanvasNode[] = items.map(
      (
        item: {
          title: string;
          seed: number;
          technicalSummary: string;
          svgArtwork: string;
          meshSpec: MeshSpec;
        },
        idx: number
      ) => ({
        id: `node-batch-${Date.now()}-${idx}`,
        type: "generation_output",
        title: item.title || `Generated Variation ${idx + 1}`,
        titleAr: item.title || `مخرج توليدي ${idx + 1}`,
        x: opts.baseX,
        y: opts.baseY + idx * 320,
        prompt: data.enhancedPrompt || opts.prompt,
        model: `${activeUsedModel} · ${opts.settings.resolution}`,
        seed: item.seed,
        aspectRatio: opts.settings.aspectRatio,
        resolution: opts.settings.resolution,
        preserveCamera: true,
        svgArtwork: item.svgArtwork,
        meshSpec: item.meshSpec,
        notes: item.technicalSummary
          ? [
              {
                id: `note-batch-${Date.now()}-${idx}`,
                author: "Image Generator",
                isAgent: true,
                body: item.technicalSummary,
                resolved: false,
                timestamp: nowTime(),
              },
            ]
          : [],
        createdAt: nowTime(),
      })
    );

    const newEdges: GraphEdge[] = [];
    opts.anchorNodeIds.forEach((fromId) => {
      createdNodes.forEach((target, idx) => {
        newEdges.push({
          id: `edge-batch-${Date.now()}-${fromId}-${idx}`,
          from: fromId,
          to: target.id,
          label: `${opts.settings.aspectRatio} · ${opts.settings.resolution}`,
        });
      });
    });

    commitGraphChange([...nodes, ...createdNodes], [...edges, ...newEdges]);
    if (createdNodes.length > 0) {
      setSelectedNodeIds(createdNodes.map((n) => n.id));
    }
  };

  const handleToolbarGenerate = async (prompt: string, useSelectedReference: boolean) => {
    setIsGeneratingBatch(true);
    setAgentError(null);
    try {
      const refNodes = useSelectedReference
        ? nodes.filter(
            (n) => selectedNodeIds.includes(n.id) && (n.imageUrl || n.svgArtwork)
          )
        : [];
      const referenceImages = refNodes
        .map((n) => n.imageUrl)
        .filter((u): u is string => Boolean(u && u.startsWith("data:image/")));

      const anchor = refNodes[0] ?? selectedNode;
      await runBatchGeneration({
        prompt,
        settings: toolbarSettings,
        anchorNodeIds: refNodes.map((n) => n.id),
        baseX: anchor ? anchor.x + 352 : 128,
        baseY: anchor ? anchor.y : 128,
        referenceImages,
      });
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Image generation failed");
      setRightPanelMode("agent");
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleRunGeneratorNode = async (nodeId: string) => {
    const genNode = nodes.find((n) => n.id === nodeId);
    if (!genNode) return;
    setRunningGeneratorNodeId(nodeId);
    setAgentError(null);
    try {
      const upstreamIds = edges.filter((e) => e.to === nodeId).map((e) => e.from);
      const upstreamNodes = nodes.filter((n) => upstreamIds.includes(n.id));
      const combinedPrompts = [
        ...upstreamNodes.map((n) => n.prompt).filter(Boolean),
        genNode.prompt,
      ]
        .filter(Boolean)
        .join(". ");

      const referenceImages = upstreamNodes
        .map((n) => n.imageUrl)
        .filter((u): u is string => Boolean(u && u.startsWith("data:image/")));

      await runBatchGeneration({
        prompt: combinedPrompts || genNode.title,
        settings: genNode.generationSettings ?? toolbarSettings,
        anchorNodeIds: [genNode.id],
        baseX: genNode.x + 352,
        baseY: genNode.y - 64,
        referenceImages,
      });
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Generator node failed");
      setRightPanelMode("agent");
    } finally {
      setRunningGeneratorNodeId(null);
    }
  };

  const handleInjectMesh = (spec: MeshSpec) => {
    setActiveMeshes((prev) => {
      const filtered = prev.filter((m) => m.name !== spec.name);
      return [...filtered.slice(-2), spec];
    });
  };

  const handleInjectSplat = (spec: GaussianSplatSpec) => {
    setActiveSplats((prev) => {
      const filtered = prev.filter((s) => s.name !== spec.name);
      return [...filtered.slice(-1), spec];
    });
  };

  const handleInjectTerrain = (spec: MeshTerrainSpec, _tris: number) => {
    setActiveTerrains([spec]);
    setActiveMeshes([]);
    setActiveTab("viewport");
  };

  const handleSaveTerrainAsset = (spec: MeshTerrainSpec, tris: number) => {
    const asset: ProjectAsset = {
      id: `asset-terrain-${Date.now()}`,
      name: spec.name,
      kind: "StaticMesh",
      triangleCount: tris,
      resolution: `${spec.mpd.baseResolution}³ · ${spec.mpd.sectionGrid}x${spec.mpd.sectionGrid} sections`,
      backgroundCleaned: true,
      meshSpec: {
        name: spec.name,
        shape: "arch",
        primaryColor: spec.mpd.channels.find((c) => c.id === "rock")?.color ?? "#64748b",
        accentColor: spec.mpd.channels.find((c) => c.id === "overhang")?.color ?? "#2dd4bf",
        roughness: 0.82,
        metalness: 0.08,
        scale: 1,
        triangleBudget: tris,
      },
    };
    setAssets((prev) => [asset, ...prev]);
  };

  const handleTogglePlayAudio = (node: CanvasNode) => {
    if (!node.audioSpec) return;
    if (playingAudioNodeId === node.id) {
      stopAudioSynth();
      setPlayingAudioNodeId(null);
      return;
    }
    setPlayingAudioNodeId(node.id);
    playAudioSynth(node.audioSpec, () => {
      setPlayingAudioNodeId((cur) => (cur === node.id ? null : cur));
    });
  };

  const handlePlayAudioAsset = (asset: ProjectAsset) => {
    if (!asset.audioSpec) return;
    if (playingAudioNodeId === asset.id) {
      stopAudioSynth();
      setPlayingAudioNodeId(null);
      return;
    }
    setPlayingAudioNodeId(asset.id);
    playAudioSynth(asset.audioSpec, () => {
      setPlayingAudioNodeId((cur) => (cur === asset.id ? null : cur));
    });
  };

  const handleToolbarGenerateAudio = async (
    prompt: string,
    category: string,
    durationSec: number
  ) => {
    setIsGeneratingBatch(true);
    setAgentError(null);
    try {
      const resp = await fetch("/api/agent/generate-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          model: providerEndpoint,
          autoSwitch: autoSwitchModel,
          category,
          durationSec,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Audio generation failed");
      handleModelMeta(data._modelMeta);
      const usedAudioModel = data._modelMeta?.usedModel ?? providerEndpoint;

      const audioSpec = data.audioSpec;
      const anchor = selectedNode ?? nodes[0];
      const id = `node-audio-${Date.now()}`;
      const newNode: CanvasNode = {
        id,
        type: "audio_sfx",
        title: audioSpec.title || "SoundWave Cue",
        titleAr: audioSpec.title || "مؤثر صوتي",
        x: (anchor?.x ?? 100) + 352,
        y: (anchor?.y ?? 100) + 32,
        prompt: audioSpec.cueDescription || prompt,
        model: `WebAudio · ${usedAudioModel}`,
        svgArtwork: data.svgArtwork,
        audioSpec,
        notes: [],
        createdAt: nowTime(),
      };
      const nextEdges = anchor
        ? [
            ...edges,
            {
              id: `edge-audio-${Date.now()}`,
              from: anchor.id,
              to: id,
              label: `SoundWave · ${audioSpec.durationSec}s`,
            },
          ]
        : edges;
      commitGraphChange([...nodes, newNode], nextEdges);
      setAssets((prev) => [
        {
          id: `asset-audio-${Date.now()}`,
          name: audioSpec.title || `SW_Cue_${prev.length + 1}`,
          kind: "SoundWave",
          triangleCount: 0,
          resolution: `${audioSpec.durationSec}s WAV`,
          backgroundCleaned: true,
          audioSpec,
          meshSpec: {
            name: "SM_AudioSpeakerProxy",
            shape: "torus_relic",
            primaryColor: "#334155",
            accentColor: "#f59e0b",
            roughness: 0.35,
            metalness: 0.7,
            scale: 0.8,
            triangleBudget: 1200,
          },
        },
        ...prev,
      ]);
      setSelectedNodeIds([id]);
      setRightPanelMode("inspector");
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Audio generation failed");
      setRightPanelMode("agent");
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleToolbarGenerateSplat = async (
    prompt: string,
    pointBudget: number,
    pointScale: number
  ) => {
    setIsGeneratingBatch(true);
    setAgentError(null);
    try {
      const refUrl = selectedNode ? await resolveImageAsDataUrl(getSafeNodeImageSrc(selectedNode)) : null;
      const resp = await fetch("/api/agent/generate-splat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          model: providerEndpoint,
          autoSwitch: autoSwitchModel,
          pointBudget,
          pointScale,
          referenceImages: refUrl ? [refUrl] : [],
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Gaussian Splat generation failed");
      handleModelMeta(data._modelMeta);
      const usedSplatModel = data._modelMeta?.usedModel ?? providerEndpoint;

      const splatSpec: GaussianSplatSpec = data.splatSpec;
      const anchor = selectedNode ?? nodes[0];
      const id = `node-splat-${Date.now()}`;
      const newNode: CanvasNode = {
        id,
        type: "gaussian_splat",
        title: splatSpec.name || "GS_PointCloud",
        titleAr: splatSpec.name || "سحابة نقطية 3D",
        x: (anchor?.x ?? 100) + 352,
        y: (anchor?.y ?? 100) + 32,
        prompt,
        model: `Gaussian Splat · ${usedSplatModel}`,
        svgArtwork: data.svgArtwork,
        splatSpec,
        notes: data.technicalNotes
          ? [
              {
                id: `note-splat-${Date.now()}`,
                author: "Splat Generator",
                isAgent: true,
                body: data.technicalNotes,
                resolved: false,
                timestamp: nowTime(),
              },
            ]
          : [],
        createdAt: nowTime(),
      };
      const nextEdges = anchor
        ? [
            ...edges,
            {
              id: `edge-splat-${Date.now()}`,
              from: anchor.id,
              to: id,
              label: `${splatSpec.pointCount.toLocaleString()} pts`,
            },
          ]
        : edges;
      commitGraphChange([...nodes, newNode], nextEdges);
      setAssets((prev) => [
        {
          id: `asset-splat-${Date.now()}`,
          name: splatSpec.name,
          kind: "GaussianSplat",
          triangleCount: splatSpec.pointCount,
          resolution: ".PLY Cloud",
          backgroundCleaned: true,
          splatSpec,
          meshSpec: {
            name: `SM_${splatSpec.name}`,
            shape: "crystalline_cluster",
            primaryColor: "#1e293b",
            accentColor: "#38bdf8",
            roughness: 0.35,
            metalness: 0.25,
            scale: 1,
            triangleBudget: splatSpec.pointCount,
          },
        },
        ...prev,
      ]);
      handleInjectSplat(splatSpec);
      setSelectedNodeIds([id]);
      setRightPanelMode("inspector");
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Gaussian Splat generation failed");
      setRightPanelMode("agent");
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleApplyTemplate = (tpl: WorkspaceTemplateDefinition) => {
    stopAudioSynth();
    setPlayingAudioNodeId(null);
    commitGraphChange(tpl.nodes, tpl.edges);
    setAssets(tpl.assets);
    setActiveMeshes(tpl.activeMeshes);
    setActiveSplats(tpl.activeSplats);
    setSelectedNodeIds(tpl.nodes[0] ? [tpl.nodes[0].id] : []);
  };

  const handleExecuteMcpTool = async (toolName: string) => {
    let context: Record<string, unknown> = {};
    if (toolName === "get_viewport_camera") {
      context = {
        camera: latestCameraRef.current,
        activeMeshes: activeMeshes.map((m) => m.name),
        activeSplats: activeSplats.map((s) => s.name),
      };
    } else if (toolName === "capture_render_passes") {
      const cap = viewportCaptureRef.current?.();
      if (cap) handleCaptureViewport(cap.dataUrl, cap.camera);
      context = { captured: Boolean(cap), camera: cap?.camera ?? latestCameraRef.current };
    } else if (toolName === "list_project_assets") {
      context = {
        count: assets.length,
        assets: assets.map((a) => ({ name: a.name, kind: a.kind, trisOrPts: a.triangleCount })),
      };
    } else if (toolName === "spawn_static_mesh") {
      const mesh = assets.find((a) => a.kind === "StaticMesh")?.meshSpec ?? INITIAL_NODES[1].meshSpec!;
      handleInjectMesh(mesh);
      context = { spawnedMesh: mesh.name, triangleBudget: mesh.triangleBudget };
    } else if (toolName === "spawn_gaussian_splat") {
      const splatAsset = assets.find((a) => a.kind === "GaussianSplat" && a.splatSpec);
      if (splatAsset?.splatSpec) handleInjectSplat(splatAsset.splatSpec);
      context = { spawnedSplat: splatAsset?.name ?? "GS_AtriumLightShafts" };
    } else if (toolName === "generate_audio_cue") {
      await handleToolbarGenerateAudio(
        "Cinematic stone sanctuary ambient hum with harmonic bronze resonance",
        "ambient",
        4
      );
      context = { status: "generated SoundWave node on canvas" };
    }

    const resp = await fetch("/api/mcp/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolName, context }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "MCP tool failed");
    return data;
  };

  const resolveImageAsDataUrl = async (src?: string | null): Promise<string | null> => {
    if (!src) return null;
    if (src.startsWith("data:image/")) return src;
    try {
      const resp = await fetch(src);
      if (!resp.ok) return null;
      const blob = await resp.blob();
      if (!blob.type.startsWith("image/")) return null;
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to encode image"));
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const handleReconstruct3D = async (
    targetNodeId: string,
    overrideImageUrl?: string,
    overrideThreshold?: number,
    overridePoseMode?: PoseMode
  ) => {
    const targetNode = nodes.find((n) => n.id === targetNodeId);
    if (!targetNode) return;

    setReconstructingNodeId(targetNodeId);
    setAgentError(null);
    try {
      const upstreamIds = edges.filter((e) => e.to === targetNodeId).map((e) => e.from);
      const upstreamNodes = nodes.filter((n) => upstreamIds.includes(n.id));
      const candidateSrcs = Array.from(
        new Set(
          [
            overrideImageUrl,
            targetNode.isolatedImageUrl,
            targetNode.imageUrl,
            ...upstreamNodes.map((n) => n.isolatedImageUrl || n.imageUrl),
          ].filter((s): s is string => Boolean(s))
        )
      ).slice(0, 4);

      const resolvedRefs = (
        await Promise.all(candidateSrcs.map((s) => resolveImageAsDataUrl(s)))
      ).filter((u): u is string => Boolean(u));

      const poseMode: PoseMode =
        overridePoseMode ??
        targetNode.pipelineParams?.poseMode ??
        targetNode.poseMode ??
        (resolvedRefs.length > 1 ? "multi_angle" : "original");
      const targetTris = targetNode.pipelineParams?.targetTris ?? 4200;
      const maskThreshold = overrideThreshold ?? targetNode.pipelineParams?.maskThreshold ?? 0.62;
      const removeBackground = targetNode.pipelineParams?.removeBackground ?? true;

      const combinedPrompt = [
        targetNode.prompt,
        ...upstreamNodes.map((n) => n.prompt).filter(Boolean),
        targetNode.title,
      ]
        .filter(Boolean)
        .join(". ");

      const resp = await fetch("/api/agent/reconstruct-3d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: combinedPrompt || "Modular architectural sculpture",
          model: providerEndpoint,
          autoSwitch: autoSwitchModel,
          poseMode,
          targetTris,
          maskThreshold,
          removeBackground,
          referenceImages: resolvedRefs,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "3D reconstruction failed");
      handleModelMeta(data._modelMeta);

      const meshSpec: MeshSpec = data.meshSpec;
      const previewImg = overrideImageUrl || getSafeNodeImageSrc(targetNode) || undefined;

      if (targetNode.type === "mesh_pipeline") {
        const updatedNodes = nodes.map((n) =>
          n.id === targetNode.id
            ? {
                ...n,
                isolatedImageUrl: overrideImageUrl ?? n.isolatedImageUrl,
                poseMode,
                pipelineParams: {
                  maskThreshold,
                  targetTris: meshSpec.triangleBudget,
                  removeBackground,
                  poseMode,
                  roughness: meshSpec.roughness,
                  metalness: meshSpec.metalness,
                },
                meshSpec,
                notes: data.technicalNotes
                  ? [
                      ...n.notes,
                      {
                        id: `note-3d-${Date.now()}`,
                        author: "3D Reconstructor",
                        isAgent: true,
                        body: data.technicalNotes,
                        resolved: false,
                        timestamp: nowTime(),
                      },
                    ]
                  : n.notes,
              }
            : n
        );
        commitGraphChange(updatedNodes, edges);
        setSelectedNodeIds([targetNode.id]);
      } else {
        const meshNodeId = `node-3d-${Date.now()}`;
        const newMeshNode: CanvasNode = {
          id: meshNodeId,
          type: "mesh_pipeline",
          title: data.assetName || `3D · ${targetNode.title}`,
          titleAr: data.assetName || `مجسم · ${targetNode.titleAr}`,
          x: targetNode.x + 352,
          y: targetNode.y + 16,
          prompt: targetNode.prompt || targetNode.title,
          imageUrl: previewImg,
          isolatedImageUrl: overrideImageUrl ?? targetNode.isolatedImageUrl,
          poseMode,
          preserveCamera: true,
          pipelineParams: {
            maskThreshold,
            targetTris: meshSpec.triangleBudget,
            removeBackground,
            poseMode,
            roughness: meshSpec.roughness,
            metalness: meshSpec.metalness,
          },
          meshSpec,
          notes: data.technicalNotes
            ? [
                {
                  id: `note-3d-${Date.now()}`,
                  author: "3D Reconstructor",
                  isAgent: true,
                  body: data.technicalNotes,
                  resolved: false,
                  timestamp: nowTime(),
                },
              ]
            : [],
          createdAt: nowTime(),
        };
        const nextEdge: GraphEdge = {
          id: `edge-3d-${Date.now()}`,
          from: targetNode.id,
          to: meshNodeId,
          label: `${poseMode.replace("_", "-")} · 3D`,
        };
        commitGraphChange([...nodes, newMeshNode], [...edges, nextEdge]);
        setSelectedNodeIds([meshNodeId]);
      }

      setAssets((prev) => [
        {
          id: `asset-3d-${Date.now()}`,
          name: meshSpec.name,
          kind: "StaticMesh",
          triangleCount: meshSpec.triangleBudget,
          resolution: "MultiPart 3D",
          backgroundCleaned: true,
          previewImage: previewImg,
          meshSpec,
        },
        ...prev,
      ]);

      handleInjectMesh(meshSpec);
      setRightPanelMode("inspector");
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "3D reconstruction failed");
      setRightPanelMode("agent");
    } finally {
      setReconstructingNodeId(null);
    }
  };

  const handleApplyIsolation = (
    nodeId: string,
    isolatedDataUrl: string,
    threshold: number,
    poseMode: PoseMode,
    trigger3D: boolean
  ) => {
    const nextNodes = nodes.map((n) =>
      n.id === nodeId
        ? {
            ...n,
            isolatedImageUrl: isolatedDataUrl,
            poseMode,
            pipelineParams: n.pipelineParams
              ? {
                  ...n.pipelineParams,
                  maskThreshold: threshold,
                  removeBackground: true,
                  poseMode,
                }
              : undefined,
          }
        : n
    );
    commitGraphChange(nextNodes, edges);
    if (trigger3D) {
      handleReconstruct3D(nodeId, isolatedDataUrl, threshold, poseMode);
    }
  };

  const handleUpdatePipelineParams = (
    nodeId: string,
    patch: NonNullable<CanvasNode["pipelineParams"]>
  ) => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== nodeId) return n;
        const updatedMesh: MeshSpec | undefined = n.meshSpec
          ? {
              ...n.meshSpec,
              roughness: patch.roughness,
              metalness: patch.metalness,
              triangleBudget: patch.targetTris,
              poseMode: patch.poseMode ?? n.meshSpec.poseMode,
            }
          : undefined;
        return {
          ...n,
          poseMode: patch.poseMode ?? n.poseMode,
          pipelineParams: patch,
          meshSpec: updatedMesh,
        };
      })
    );
  };

  const handleAddNote = (nodeId: string, body: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              notes: [
                ...n.notes,
                {
                  id: `note-${Date.now()}`,
                  author: lang === "ar" ? "فنان المشهد" : "Scene Artist",
                  isAgent: false,
                  body,
                  resolved: false,
                  timestamp: nowTime(),
                },
              ],
            }
          : n
      )
    );
  };

  const handleToggleResolveNote = (nodeId: string, noteId: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              notes: n.notes.map((note) =>
                note.id === noteId ? { ...note, resolved: !note.resolved } : note
              ),
            }
          : n
      )
    );
  };

  const handleGenerateBranch = async (
    parentId: string,
    promptText: string,
    preserveCamera: boolean
  ) => {
    const parent = nodes.find((n) => n.id === parentId);
    if (!parent) return;

    setIsGeneratingNode(true);
    try {
      const resp = await fetch("/api/agent/generate-node", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          model: providerEndpoint,
          autoSwitch: autoSwitchModel,
          parentTitle: parent.title,
          preserveCamera,
          cameraContext: latestCameraRef.current,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Generation failed");
      handleModelMeta(data._modelMeta);
      const usedBranchModel = data._modelMeta?.usedModel ?? providerEndpoint;

      const newId = `node-gen-${Date.now()}`;
      const newNode: CanvasNode = {
        id: newId,
        type: "generation_output",
        title: data.title || "Generated Branch",
        titleAr: data.title || "فرع توليدي جديد",
        x: parent.x + 352,
        y: parent.y + 32,
        prompt: data.refinedPrompt || promptText,
        model: `${usedBranchModel} · Graph Branch`,
        seed: data.seed ?? Math.floor(Math.random() * 90000) + 10000,
        preserveCamera,
        svgArtwork: data.svgArtwork,
        meshSpec: data.meshSpec,
        notes: data.technicalSummary
          ? [
              {
                id: `note-gen-${Date.now()}`,
                author: "MCP Technical Artist",
                isAgent: true,
                body: data.technicalSummary,
                resolved: false,
                timestamp: nowTime(),
              },
            ]
          : [],
        createdAt: nowTime(),
      };

      const nextEdge: GraphEdge = {
        id: `edge-${Date.now()}`,
        from: parentId,
        to: newId,
        label: preserveCamera ? "Camera Lock" : "Branch",
      };
      commitGraphChange([...nodes, newNode], [...edges, nextEdge]);
      setSelectedNodeIds([newId]);
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Failed to branch node");
      setRightPanelMode("agent");
    } finally {
      setIsGeneratingNode(false);
    }
  };

  const handleSendAgentPrompt = async (prompt: string, attachViewport: boolean) => {
    setAgentError(null);
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: prompt,
      timestamp: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setAgentLoading(true);

    try {
      const captured = attachViewport ? viewportCaptureRef.current?.() : null;
      const pinnedRefs = [
        pinnedPasses?.depthUrl,
        pinnedPasses?.edgeUrl,
        selectedNode ? getSafeNodeImageSrc(selectedNode) : null,
      ].filter(
        (u): u is string =>
          Boolean(u && u.startsWith("data:image/") && !u.startsWith("data:image/svg+xml"))
      );

      const resp = await fetch("/api/agent/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: pinnedPasses?.annotationBoxes?.length
            ? `${prompt}\nPinned annotation boxes: ${JSON.stringify(pinnedPasses.annotationBoxes)}`
            : prompt,
          model: providerEndpoint,
          autoSwitch: autoSwitchModel,
          cameraContext: captured?.camera ?? latestCameraRef.current,
          selectedNode: selectedNode
            ? {
                id: selectedNode.id,
                title: selectedNode.title,
                type: selectedNode.type,
                prompt: selectedNode.prompt,
              }
            : null,
          viewportImage: captured?.dataUrl ?? null,
          referenceImages: pinnedRefs,
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Agent request failed");
      handleModelMeta(data._modelMeta);

      const assistantMsg: AgentMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        mcpToolsUsed: data.mcpToolsUsed ?? ["InspectViewport", "SynthesizeNode"],
        proposedNode: {
          nodeTitle: data.nodeTitle,
          refinedPrompt: data.refinedPrompt,
          reviewNote: data.reviewNote,
          suggestedAction: data.suggestedAction,
          meshSpec: data.meshSpec,
        },
        proposedVideo: data.proposedVideo ?? undefined,
        applied: false,
        videoApplied: false,
        usedModel: data._modelMeta?.usedModel ?? providerEndpoint,
        switchedFromModel: data._modelMeta?.switchedFrom,
        timestamp: nowTime(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : "Agent request failed");
    } finally {
      setAgentLoading(false);
    }
  };

  const handleApplyVideoProposal = (
    msgId: string,
    proposal: NonNullable<AgentMessage["proposedVideo"]>
  ) => {
    const anchor = selectedNode ?? nodes.find((n) => Boolean(getSafeNodeImageSrc(n))) ?? nodes[0];
    const posterUrl = anchor ? getSafeNodeImageSrc(anchor) ?? undefined : undefined;
    handleSaveVideoNode(
      {
        sequenceTitle: proposal.sequenceTitle,
        videoPrompt: proposal.videoPrompt,
        narrativeSummary: proposal.narrativeSummary,
        audioCueNote: proposal.audioCueNote,
        technicalNotes: `${proposal.model} · ${proposal.aspectRatio} · MCP Agent`,
        beats: proposal.beats,
        keyframes: proposal.keyframes,
      },
      {
        motionPreset: proposal.motionPreset,
        durationSec: proposal.durationSec,
        fps: proposal.fps,
        model: proposal.model,
        aspectRatio: proposal.aspectRatio,
        cameraMotion: proposal.cameraMotion,
        startFrameNodeId: anchor?.id,
        startFrameTitle: anchor?.title,
        enableAudioCue: proposal.enableAudioCue,
        audioCueNote: proposal.audioCueNote,
        narrativeSummary: proposal.narrativeSummary,
        narrativeBeats: proposal.beats,
        keyframes: proposal.keyframes,
      },
      posterUrl,
      anchor ? [anchor.id] : []
    );
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, videoApplied: true } : m))
    );
  };

  const handleApplyAgentProposal = (
    msgId: string,
    proposal: NonNullable<AgentMessage["proposedNode"]>
  ) => {
    const anchor = selectedNode ?? nodes[0];
    const newId = `node-mcp-${Date.now()}`;
    const newNode: CanvasNode = {
      id: newId,
      type: "mesh_pipeline",
      title: proposal.nodeTitle,
      titleAr: proposal.nodeTitle,
      x: (anchor?.x ?? 100) + 352,
      y: (anchor?.y ?? 100) + 80,
      prompt: proposal.refinedPrompt,
      model: `MCP Agent · ${providerEndpoint}`,
      preserveCamera: true,
      pipelineParams: {
        maskThreshold: 0.65,
        targetTris: proposal.meshSpec.triangleBudget,
        removeBackground: true,
        roughness: proposal.meshSpec.roughness,
        metalness: proposal.meshSpec.metalness,
      },
      meshSpec: proposal.meshSpec,
      notes: [
        {
          id: `note-mcp-${Date.now()}`,
          author: "RustCanvas MCP",
          isAgent: true,
          body: proposal.reviewNote,
          resolved: false,
          timestamp: nowTime(),
        },
      ],
      createdAt: nowTime(),
    };

    const nextEdges = anchor
      ? [
          ...edges,
          {
            id: `edge-mcp-${Date.now()}`,
            from: anchor.id,
            to: newId,
            label: "MCP Action",
          },
        ]
      : edges;
    commitGraphChange([...nodes, newNode], nextEdges);

    setAssets((prev) => [
      {
        id: `asset-mcp-${Date.now()}`,
        name: proposal.meshSpec.name,
        kind: "StaticMesh",
        triangleCount: proposal.meshSpec.triangleBudget,
        resolution: "2048x2048",
        backgroundCleaned: true,
        meshSpec: proposal.meshSpec,
      },
      ...prev,
    ]);
    handleInjectMesh(proposal.meshSpec);
    setSelectedNodeIds([newId]);
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, applied: true } : m))
    );
  };

  const handleOpenCompare = (targetId?: string) => {
    const visual = nodes.filter((n) => n.imageUrl || n.svgArtwork);
    const left = targetId || visual[0]?.id || nodes[0]?.id;
    if (!left) return;
    const right =
      visual.find((n) => n.id !== left)?.id || visual[0]?.id || left;
    setCompareIds({ left, right });
  };

  const handleCommitLore = (message: string) => {
    const newCommit: LoreCommit = {
      id: `lore-${Date.now()}`,
      branch: loreBranch,
      message,
      timestamp: nowTime(),
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
      assets: JSON.parse(JSON.stringify(assets)),
    };
    setLoreCommits((prev) => [...prev.slice(-39), newCommit]);
  };

  const handleCreateLoreBranch = (name: string) => {
    if (!loreBranches.includes(name)) {
      setLoreBranches((prev) => [...prev, name]);
    }
    setLoreBranch(name);
  };

  const handleCheckoutLoreCommit = (commitId: string) => {
    const target = loreCommits.find((c) => c.id === commitId);
    if (!target) return;
    commitGraphChange(
      JSON.parse(JSON.stringify(target.nodes)),
      JSON.parse(JSON.stringify(target.edges))
    );
    setAssets(JSON.parse(JSON.stringify(target.assets)));
    if (target.nodes[0]?.id) {
      setSelectedNodeIds([target.nodes[0].id]);
    }
  };

  const handleDeleteLoreCommit = (commitId: string) => {
    setLoreCommits((prev) => prev.filter((c) => c.id !== commitId));
  };

  const dispatchViewportCommand = (
    type: ViewportExternalCommand["type"],
    payload?: Record<string, unknown>
  ) => {
    setViewportCommand({ id: Date.now() + Math.random(), type, payload });
  };

  const handleRunScriptCommand = (line: string): ScriptExecutionResult => {
    const trimmed = line.trim();
    const lower = trimmed.toLowerCase();

    if (lower.startsWith("viewport.wind_blast")) {
      dispatchViewportCommand("wind_blast");
      return { ok: true, summary: "Triggered Dynamic Wind blast shockwave" };
    }
    if (lower.startsWith("viewport.set_wind")) {
      const enabledMatch = lower.match(/enabled\s*=\s*(true|false)/);
      const strengthMatch = lower.match(/strength\s*=\s*([0-9.]+)/);
      const dirMatch = lower.match(/direction\s*=\s*(-?[0-9.]+)/);
      const dragMatch = lower.match(/drag\s*=\s*([0-9.]+)/);
      const payload: Record<string, unknown> = {};
      if (enabledMatch) payload.enabled = enabledMatch[1] === "true";
      if (strengthMatch) payload.strength = Number(strengthMatch[1]);
      if (dirMatch) payload.direction = Number(dirMatch[1]);
      if (dragMatch) payload.drag = Number(dragMatch[1]);
      dispatchViewportCommand("set_wind", payload);
      return { ok: true, summary: `Updated wind (${JSON.stringify(payload)})` };
    }
    if (lower.startsWith("nanite.set_mode")) {
      const mode = parseNaniteModeArg(lower);
      dispatchViewportCommand("set_nanite", { mode });
      return { ok: true, summary: `Nanite culling set to ${mode}` };
    }
    if (lower.startsWith("lumen.world_cache")) {
      const enabled = lower.includes("false") ? false : true;
      dispatchViewportCommand("toggle_lumen", { enabled });
      return { ok: true, summary: `Lumen World Cache -> ${enabled ? "ON" : "OFF"}` };
    }
    if (lower.startsWith("megalights.set")) {
      const enabled = lower.includes("false") ? false : true;
      dispatchViewportCommand("toggle_megalights", { enabled });
      return { ok: true, summary: `MegaLights -> ${enabled ? "ON" : "OFF"}` };
    }
    if (lower.startsWith("canvas.auto_layout")) {
      handleAutoLayout();
      return { ok: true, summary: `Auto-arranged ${nodes.length} canvas nodes` };
    }
    if (lower.startsWith("lore.commit")) {
      const msgMatch = trimmed.match(/["']([^"']+)["']/);
      const msg = msgMatch ? msgMatch[1] : `Script snapshot (${nowTime()})`;
      handleCommitLore(msg);
      return { ok: true, summary: `Lore commit saved on '${loreBranch}': ${msg}` };
    }
    if (lower.startsWith("mcp.exec")) {
      const toolMatch = trimmed.match(/\(([^)]+)\)/);
      const toolName = toolMatch ? toolMatch[1].replace(/['"]/g, "").trim() : "InspectViewport";
      handleExecuteMcpTool(toolName);
      return { ok: true, summary: `Executed MCP tool: ${toolName}` };
    }
    return {
      ok: false,
      summary: `Unknown command '${trimmed}'. Use viewport.*, nanite.*, lumen.*, megalights.*, canvas.*, lore.*, or mcp.*`,
    };
  };

  const handleResetWorkspace = () => {
    stopAudioSynth();
    setPlayingAudioNodeId(null);
    localStorage.removeItem(STORAGE_KEY);
    setHistoryPast([]);
    setHistoryFuture([]);
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setAssets(INITIAL_ASSETS);
    setSelectedNodeIds(INITIAL_NODES[1] ? [INITIAL_NODES[1].id] : []);
    setActiveMeshes([INITIAL_NODES[1].meshSpec!]);
    setActiveSplats([]);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="flex items-center justify-between gap-8 px-6 py-3 border-b border-slate-800/90 bg-[#0F131C] shrink-0">
        {/* Zone 1: Brand Logo & Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab("studio");
          }}
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 font-display group"
        >
          <img
            src="/logo.svg"
            alt="RustCanvas Studio logo"
            className="w-7 h-7 rounded-lg shrink-0 shadow-sm ring-1 ring-white/10 group-hover:ring-amber-400/50 transition-all"
          />
          <span>
            RustCanvas <span className="text-amber-400 font-semibold">Studio</span>
          </span>
        </a>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
          {[
            { id: "studio" as const, ar: "مساحة العمل", en: "Workspace" },
            { id: "viewport" as const, ar: "المنظور الثلاثي", en: "3D Viewport" },
            { id: "assets" as const, ar: "مكتبة الأصول", en: "Asset Library" },
            { id: "rust" as const, ar: "تطبيق Rust", en: "Rust Crate" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? "border-amber-500 text-slate-100"
                  : "border-transparent hover:text-slate-200"
              }`}
            >
              {lang === "ar" ? item.ar : item.en}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleCaptureViewport()}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            {lang === "ar" ? "التقاط المنظور" : "Capture Viewport"}
          </button>
        </div>
      </header>

      {/* Secondary Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 border-b border-slate-800/80 bg-[#0D111A] shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setShowTemplatesModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-200 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "القوالب" : "Templates"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUe59Modal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-cyan-500/35 text-cyan-200 hover:border-cyan-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
            <span>{lang === "ar" ? "Lore و UE 5.9" : "Lore & UE 5.9"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMeshTerrainModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-emerald-500/35 text-emerald-200 hover:border-emerald-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Mountain className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === "ar" ? "تضاريس الشبكة" : "Mesh Terrain"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBroadcastArModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-rose-500/35 text-rose-200 hover:border-rose-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Radio className="w-3.5 h-3.5 text-rose-400" />
            <span>{lang === "ar" ? "بث AR" : "Broadcast AR"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStylizedSnapModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-sky-500/35 text-sky-200 hover:border-sky-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>{lang === "ar" ? "كرتون 2D/3D" : "Toon Snaps"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMegaLightsModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-amber-500/35 text-amber-200 hover:border-amber-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "إضاءة MegaLights" : "MegaLights"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPartyGamesModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-fuchsia-500/35 text-fuchsia-200 hover:border-fuchsia-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Gamepad2 className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>{lang === "ar" ? "ألعاب كرتون" : "Party Games"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSubdivModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-cyan-500/35 text-cyan-200 hover:border-cyan-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Hexagon className="w-3.5 h-3.5 text-cyan-400" />
            <span>{lang === "ar" ? "أسطح التقسيم" : "Subdiv Studio"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCityModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-emerald-500/35 text-emerald-200 hover:border-emerald-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Building2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === "ar" ? "مدن إجرائية" : "PCG Cities"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrevizModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-orange-500/35 text-orange-200 hover:border-orange-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Clapperboard className="w-3.5 h-3.5 text-orange-400" />
            <span>{lang === "ar" ? "معاينة 3D" : "3D Previz"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStickmanInitialStyle("stickman");
              setStickmanInitialMode("single");
              setStickmanOpenPicker(false);
              setShowStickmanModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-lime-500/35 text-lime-200 hover:border-lime-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <PersonStanding className="w-3.5 h-3.5 text-lime-400" />
            <span>{lang === "ar" ? "ستيك مان" : "Stickman"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStickmanInitialStyle("pixar_2d");
              setStickmanInitialMode("single");
              setStickmanOpenPicker(false);
              setShowStickmanModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-orange-400/45 text-orange-200 hover:border-orange-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Paintbrush className="w-3.5 h-3.5 text-orange-400" />
            <span>{lang === "ar" ? "بيكسار 2D" : "Pixar 2D"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStickmanInitialStyle("ghibli");
              setStickmanInitialMode("single");
              setStickmanOpenPicker(false);
              setShowStickmanModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-emerald-400/45 text-emerald-200 hover:border-emerald-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Mountain className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === "ar" ? "جيبلي" : "Ghibli"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStickmanInitialStyle("lego");
              setStickmanInitialMode("single");
              setStickmanOpenPicker(false);
              setShowStickmanModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-yellow-400/50 text-yellow-200 hover:border-yellow-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Hexagon className="w-3.5 h-3.5 text-yellow-400" />
            <span>{lang === "ar" ? "ليغو" : "LEGO"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStickmanInitialMode("journalist");
              setStickmanOpenPicker(false);
              setShowStickmanModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-red-500/20 to-amber-500/15 border border-red-400/55 text-red-100 hover:border-red-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-medium"
          >
            <Newspaper className="w-3.5 h-3.5 text-red-400" />
            <span>{lang === "ar" ? "استوديو الصحفي" : "Journalist"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowJournalist2Modal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-rose-600/25 via-red-500/20 to-cyan-500/20 border border-rose-400/65 text-rose-100 hover:border-rose-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Tv className="w-3.5 h-3.5 text-rose-400" />
            <span>{lang === "ar" ? "استوديو الصحفي 2" : "Journalist 2"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStickmanInitialMode("single");
              setStickmanOpenPicker(true);
              setShowStickmanModal(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-cyan-400/50 text-cyan-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{lang === "ar" ? "كل الستايلات (32)" : "32 Styles"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPixarModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-400/50 text-amber-100 hover:border-amber-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-medium"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === "ar" ? "Three.js / بيكسار 3D" : "Three.js / Pixar 3D"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOpusExplainerModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-[#D97757]/20 border border-[#D97757]/60 text-[#F7CDBF] hover:border-[#D97757] hover:text-white transition-colors whitespace-nowrap shrink-0 font-medium"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#D97757]" />
            <span>{lang === "ar" ? "شرح كلود أوبوس" : "Opus Explainers"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFacelessStylesModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-amber-500/20 border border-amber-400/60 text-amber-100 hover:border-amber-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Clapperboard className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === "ar" ? "استوديو 5 ستايلات" : "5 Video Styles"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComicStudioModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-rose-600/25 via-amber-500/20 to-sky-500/25 border border-rose-400/65 text-rose-100 hover:border-amber-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === "ar" ? "استوديو القصص المصورة" : "Comic Studio"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStoryMotionModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-indigo-600/35 via-sky-500/25 to-cyan-500/35 border border-cyan-400/80 text-cyan-100 hover:border-cyan-200 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            <span>{lang === "ar" ? "استوديو AI Motion Collage" : "AI Motion Collage"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDoorlessExplainerModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-teal-600/35 via-emerald-500/25 to-cyan-500/30 border border-emerald-400/80 text-emerald-100 hover:border-emerald-200 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Film className="w-3.5 h-3.5 text-emerald-300" />
            <span>{lang === "ar" ? "استوديو Explainer (133)" : "Explainer Studio (133)"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSaqlModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-amber-600/35 via-yellow-500/25 to-stone-700/40 border border-amber-400/85 text-amber-100 hover:border-amber-200 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Box className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === "ar" ? "استوديو صَقْل (C++)" : "Saql C++ Studio"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCartoonStoryModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-sky-500/25 border border-amber-400/75 text-amber-100 hover:border-amber-200 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Clapperboard className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === "ar" ? "استوديو قصص الكرتون" : "Cartoon Story Creator"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAlgeriaGeoFilmModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-cyan-500/25 via-blue-600/20 to-amber-500/20 border border-cyan-400/70 text-cyan-100 hover:border-cyan-200 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Globe2 className="w-3.5 h-3.5 text-cyan-300" />
            <span>{lang === "ar" ? "فيلم الجزائر GIS MAP" : "GIS MAP Algeria Film"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMotionCollageModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-amber-500/25 via-yellow-500/20 to-rose-500/20 border border-amber-400/70 text-amber-100 hover:border-amber-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <Scissors className="w-3.5 h-3.5 text-amber-300" />
            <span>{lang === "ar" ? "ستوديو الموشن كولاج" : "Motion Collage"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowIconAtlasModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-emerald-500/20 via-sky-500/20 to-indigo-500/25 border border-emerald-400/60 text-emerald-100 hover:border-sky-300 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-emerald-300" />
            <span>{lang === "ar" ? "مكتبة الأيقونات (310+)" : "Icon Atlas (310+)"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMegaGraphicsModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-gradient-to-r from-cyan-500/25 via-blue-500/20 to-purple-500/25 border border-cyan-400/65 text-cyan-100 hover:border-cyan-200 hover:text-white transition-colors whitespace-nowrap shrink-0 font-semibold"
          >
            <ImagePlus className="w-3.5 h-3.5 text-cyan-300" />
            <span>{lang === "ar" ? "مكتبة الجرافيك والعلوم (398+)" : "Science & Graphics (398+)"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPipelinesModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-amber-500/15 border border-amber-400/50 text-amber-200 hover:bg-amber-500/25 hover:text-white transition-colors whitespace-nowrap shrink-0 font-medium"
          >
            <Workflow className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "مسارات العمل" : "Pipelines"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-sky-500/15 border border-sky-400/50 text-sky-200 hover:bg-sky-500/25 hover:text-white transition-colors whitespace-nowrap shrink-0 font-medium"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
            <span>{lang === "ar" ? "مساعدة وتدريب" : "Help"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAssets((s) => !s)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              showAssets
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "الأصول" : "Assets"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "استيراد" : "Import"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCurrentOrBundle}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {selectedNode && getSafeNodeImageSrc(selectedNode)
                ? lang === "ar"
                  ? "تصدير الصورة"
                  : "Export Image"
                : lang === "ar"
                ? "تصدير JSON"
                : "Export Bundle"}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportJsonBundle({ nodes, edges, assets }, `rustcanvas_project_${Date.now()}.json`)
            }
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "تصدير المشروع" : "Export JSON"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenCompare()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "مقارنة A/B" : "Compare A/B"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setCharacterSheetModal({ open: true, nodeId: primarySelectedId })
            }
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <UserSquare2 className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "ورقة شخصية" : "Character Sheet"}</span>
          </button>

          <button
            type="button"
            onClick={() => setVideoModal({ open: true, nodeId: primarySelectedId })}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Film className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === "ar" ? "استوديو الفيديو" : "Video Studio"}</span>
          </button>

          <button
            type="button"
            onClick={() => setRestyleModal({ open: true, nodeId: primarySelectedId })}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-emerald-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Paintbrush className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === "ar" ? "إعادة تصميم المنظور" : "Restyle Scene"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const anchor = selectedNode ?? nodes[0];
              if (anchor) {
                handleGenerateBranch(
                  anchor.id,
                  lang === "ar"
                    ? "تنويع إضاءة معماري جديد مع مواد معدنية مصقولة"
                    : "Architectural lighting variation with brushed bronze accents",
                  true
                );
              }
            }}
            disabled={isGeneratingNode || nodes.length === 0}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:border-amber-500/60 hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {isGeneratingNode
                ? lang === "ar"
                  ? "جارٍ التفريع..."
                  : "Branching..."
                : lang === "ar"
                ? "تفريع سريع"
                : "Quick Branch"}
            </span>
          </button>

          {/* Mobile view switch */}
          <div className="flex md:hidden items-center gap-1 p-0.5 bg-slate-900 rounded-md">
            {(["studio", "viewport", "assets", "rust"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className={`px-2 py-1 text-[11px] rounded ${
                  activeTab === t ? "bg-slate-800 text-white" : "text-slate-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {/* Global Model Selector + Auto-Switch Toggle */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900 border border-slate-800">
              <Cpu className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                value={providerEndpoint}
                onChange={(e) => handleChangeProviderEndpoint(e.target.value)}
                title={
                  lang === "ar"
                    ? "اختيار النموذج الافتراضي للتطبيق بالكامل"
                    : "Select active AI model for the entire app"
                }
                className="bg-transparent text-[11px] font-mono text-slate-200 focus:outline-none max-w-[180px]"
              >
                <optgroup label="NVIDIA NIM (DeepSeek · Qwen · Nemotron)">
                  {modelsCatalog
                    .filter((m) => m.provider === "nvidia")
                    .map((m) => (
                      <option key={m.id} value={m.id} className="bg-slate-900">
                        {m.label}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Google Gemini (Optional)">
                  {modelsCatalog
                    .filter((m) => m.provider === "gemini")
                    .map((m) => (
                      <option key={m.id} value={m.id} className="bg-slate-900">
                        {m.label}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setAutoSwitchModel((v) => !v)}
              title={
                lang === "ar"
                  ? "سويتش تلقائي للنموذج التالي عند عدم العمل أو خطأ 403/429"
                  : "Automatically switch to working NVIDIA NIM model on failure"
              }
              className={`flex items-center gap-1 px-2 py-1.5 text-[11px] rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                autoSwitchModel
                  ? "bg-cyan-500/15 border-cyan-500/45 text-cyan-200"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              <span>{lang === "ar" ? "سويتش تلقائي" : "Auto-Switch"}</span>
            </button>
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-md border border-slate-800">
            <button
              type="button"
              onClick={() => setRightPanelMode("agent")}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                rightPanelMode === "agent"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === "ar" ? "الوكيل MCP" : "MCP Agent"}</span>
            </button>
            <button
              type="button"
              onClick={() => setRightPanelMode("inspector")}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap ${
                rightPanelMode === "inspector"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "الخصائص" : "Inspector"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "EN" : "AR"}</span>
          </button>

          <button
            type="button"
            onClick={handleResetWorkspace}
            title={lang === "ar" ? "استعادة المشروع الافتراضي" : "Reset Demo Workspace"}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Failover Switch Notification */}
      {lastSwitchNotice?.switchedFrom && (
        <div className="flex items-center justify-between gap-3 px-4 py-1.5 bg-cyan-950/60 border-b border-cyan-500/30 text-[11px] text-cyan-200 shrink-0">
          <div className="flex items-center gap-2 min-w-0 truncate font-mono">
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">
              {lang === "ar"
                ? `تم السويتش التلقائي من ${lastSwitchNotice.switchedFrom} إلى ${lastSwitchNotice.usedModel}`
                : `Auto-switched model from ${lastSwitchNotice.switchedFrom} to ${lastSwitchNotice.usedModel}`}
              {lastSwitchNotice.attempts?.length
                ? ` (${lastSwitchNotice.attempts[0]?.error?.slice(0, 72) ?? ""})`
                : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLastSwitchNotice(null)}
            className="text-slate-400 hover:text-white shrink-0"
            aria-label="Dismiss failover notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 p-3 flex gap-3 overflow-hidden">
        {activeTab === "rust" ? (
          <div className="w-full h-full">
            <RustCodeExplorer lang={lang} />
          </div>
        ) : activeTab === "assets" ? (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 h-full border border-slate-800 rounded-lg overflow-hidden">
              <AssetBrowser
                lang={lang}
                assets={assets}
                onInjectMesh={handleInjectMesh}
                onInjectSplat={handleInjectSplat}
                onPlayAudio={handlePlayAudioAsset}
                onOpenImport={() => setShowImportModal(true)}
                onToggleClean={(id) =>
                  setAssets((prev) =>
                    prev.map((a) =>
                      a.id === id ? { ...a, backgroundCleaned: !a.backgroundCleaned } : a
                    )
                  )
                }
              />
            </div>
            <div className="lg:col-span-7 h-full">
              <Viewport3D
                lang={lang}
                activeMeshes={activeMeshes}
                activeSplats={activeSplats}
                activeTerrains={activeTerrains}
                onCaptureFrame={handleCaptureViewport}
                onCaptureTurnaround={handleCaptureTurnaround}
                onCaptureMultiPass={handleCaptureMultiPass}
                onCameraChange={(cam) => {
                  latestCameraRef.current = cam;
                }}
                viewportRefHandle={viewportCaptureRef}
                externalCommand={viewportCommand}
              />
            </div>
          </div>
        ) : activeTab === "viewport" ? (
          <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-8 h-full">
              <Viewport3D
                lang={lang}
                activeMeshes={activeMeshes}
                activeSplats={activeSplats}
                activeTerrains={activeTerrains}
                onCaptureFrame={handleCaptureViewport}
                onCaptureTurnaround={handleCaptureTurnaround}
                onCaptureMultiPass={handleCaptureMultiPass}
                onCameraChange={(cam) => {
                  latestCameraRef.current = cam;
                }}
                viewportRefHandle={viewportCaptureRef}
                externalCommand={viewportCommand}
              />
            </div>
            <div className="lg:col-span-4 h-full border border-slate-800 rounded-lg overflow-hidden">
              <AgentMcpPanel
                lang={lang}
                messages={messages}
                loading={agentLoading}
                error={agentError}
                providerEndpoint={providerEndpoint}
                modelsCatalog={modelsCatalog}
                autoSwitch={autoSwitchModel}
                onToggleAutoSwitch={setAutoSwitchModel}
                nvidiaConfigured={nvidiaConfigured}
                pinnedPasses={pinnedPasses}
                onClearPinnedPasses={() => setPinnedPasses(null)}
                onChangeProviderEndpoint={handleChangeProviderEndpoint}
                onSendPrompt={handleSendAgentPrompt}
                onApplyProposal={handleApplyAgentProposal}
                onApplyVideoProposal={handleApplyVideoProposal}
                onGenerateImagesFromAgent={(prompt) => handleToolbarGenerate(prompt, true)}
                onInjectMesh={handleInjectMesh}
                onExecuteMcpTool={handleExecuteMcpTool}
              />
            </div>
          </div>
        ) : (
          <>
            {showAssets && (
              <aside className="hidden xl:flex w-64 shrink-0 border border-slate-800/90 rounded-lg overflow-hidden flex-col">
                <AssetBrowser
                  lang={lang}
                  assets={assets}
                  onInjectMesh={handleInjectMesh}
                  onInjectSplat={handleInjectSplat}
                  onPlayAudio={handlePlayAudioAsset}
                  onOpenImport={() => setShowImportModal(true)}
                  onToggleClean={(id) =>
                    setAssets((prev) =>
                      prev.map((a) =>
                        a.id === id
                          ? { ...a, backgroundCleaned: !a.backgroundCleaned }
                          : a
                      )
                    )
                  }
                />
              </aside>
            )}

            {/* Central Infinite Generation Graph Canvas */}
            <section className="flex-1 min-w-0 h-full flex flex-col">
              <GenerationCanvas
                lang={lang}
                nodes={nodes}
                edges={edges}
                selectedNodeIds={selectedNodeIds}
                canUndo={historyPast.length > 0}
                canRedo={historyFuture.length > 0}
                toolbarSettings={toolbarSettings}
                videoSettings={videoSettings}
                modelsCatalog={modelsCatalog}
                autoSwitch={autoSwitchModel}
                onToggleAutoSwitch={setAutoSwitchModel}
                isGeneratingBatch={isGeneratingBatch}
                isEnhancingPrompt={isEnhancingPrompt}
                isPlanningNarrative={isPlanningNarrative}
                runningGeneratorNodeId={runningGeneratorNodeId}
                reconstructingNodeId={reconstructingNodeId}
                playingAudioNodeId={playingAudioNodeId}
                onChangeToolbarSettings={setToolbarSettings}
                onChangeVideoSettings={setVideoSettings}
                onEnhancePrompt={handleEnhancePrompt}
                onPlanVideoNarrative={handlePlanVideoNarrative}
                onToolbarGenerate={handleToolbarGenerate}
                onToolbarGenerateVideo={handleToolbarGenerateVideo}
                onToolbarGenerateAudio={handleToolbarGenerateAudio}
                onToolbarGenerateSplat={handleToolbarGenerateSplat}
                onRunGeneratorNode={handleRunGeneratorNode}
                onOpenSegmentModal={(id) => setSegmentingNodeId(id)}
                onReconstruct3D={(id) => handleReconstruct3D(id)}
                onOpenCharacterSheet={(id) =>
                  setCharacterSheetModal({ open: true, nodeId: id ?? primarySelectedId })
                }
                onOpenVideoStudio={(id) =>
                  setVideoModal({ open: true, nodeId: id ?? primarySelectedId })
                }
                onOpenRestyleModal={(id) =>
                  setRestyleModal({ open: true, nodeId: id ?? primarySelectedId })
                }
                onSelectNodes={(ids) => {
                  setSelectedNodeIds(ids);
                  if (ids.length === 1) {
                    setRightPanelMode("inspector");
                  }
                }}
                onMoveNodes={handleMoveNodes}
                onDeleteNodes={handleDeleteNodes}
                onDuplicateNodes={handleDuplicateNodes}
                onToggleLockNodes={handleToggleLockNodes}
                onToggleCollapseNode={handleToggleCollapseNode}
                onConnectNodes={handleConnectNodes}
                onDeleteEdge={handleDeleteEdge}
                onCreateNode={handleCreateNode}
                onAutoLayout={handleAutoLayout}
                onAlignNodes={handleAlignNodes}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onInjectMesh={handleInjectMesh}
                onInjectSplat={handleInjectSplat}
                onTogglePlayAudio={handleTogglePlayAudio}
                onBranchNode={(parentId) => {
                  setSelectedNodeIds([parentId]);
                  setRightPanelMode("inspector");
                }}
                onOpenCompare={(nodeId) => handleOpenCompare(nodeId)}
                onOpenImportModal={() => setShowImportModal(true)}
                onDropImageFiles={handleDropImageFiles}
              />
            </section>

            {/* Right Dock: Live 3D Viewport + Agent/Inspector */}
            <aside className="w-[360px] lg:w-[410px] shrink-0 hidden lg:flex flex-col gap-3 h-full min-h-0">
              <div className="h-[44%] min-h-[240px]">
                <Viewport3D
                  lang={lang}
                  activeMeshes={activeMeshes}
                  activeSplats={activeSplats}
                  activeTerrains={activeTerrains}
                  onCaptureFrame={handleCaptureViewport}
                  onCaptureTurnaround={handleCaptureTurnaround}
                  onCaptureMultiPass={handleCaptureMultiPass}
                  onCameraChange={(cam) => {
                    latestCameraRef.current = cam;
                  }}
                  viewportRefHandle={viewportCaptureRef}
                  externalCommand={viewportCommand}
                />
              </div>

              <div className="flex-1 min-h-0 border border-slate-800/90 rounded-lg overflow-hidden bg-[#10141E] overflow-y-auto">
                {rightPanelMode === "agent" ? (
                  <AgentMcpPanel
                    lang={lang}
                    messages={messages}
                    loading={agentLoading}
                    error={agentError}
                    providerEndpoint={providerEndpoint}
                    modelsCatalog={modelsCatalog}
                    autoSwitch={autoSwitchModel}
                    onToggleAutoSwitch={setAutoSwitchModel}
                    nvidiaConfigured={nvidiaConfigured}
                    pinnedPasses={pinnedPasses}
                    onClearPinnedPasses={() => setPinnedPasses(null)}
                    onChangeProviderEndpoint={handleChangeProviderEndpoint}
                    onSendPrompt={handleSendAgentPrompt}
                    onApplyProposal={handleApplyAgentProposal}
                    onApplyVideoProposal={handleApplyVideoProposal}
                    onGenerateImagesFromAgent={(prompt) => handleToolbarGenerate(prompt, true)}
                    onInjectMesh={handleInjectMesh}
                    onExecuteMcpTool={handleExecuteMcpTool}
                  />
                ) : (
                  <NodeInspector
                    lang={lang}
                    node={selectedNode}
                    allNodes={nodes}
                    edges={edges}
                    modelsCatalog={modelsCatalog}
                    isGenerating={isGeneratingNode}
                    isEnhancingPrompt={isEnhancingPrompt}
                    runningGeneratorNodeId={runningGeneratorNodeId}
                    reconstructingNodeId={reconstructingNodeId}
                    onUpdateNodeMeta={handleUpdateNodeMeta}
                    onUpdateParams={handleUpdatePipelineParams}
                    onEnhancePrompt={handleEnhancePrompt}
                    onRunGeneratorNode={handleRunGeneratorNode}
                    onOpenSegmentModal={(id) => setSegmentingNodeId(id)}
                    onReconstruct3D={(id) => handleReconstruct3D(id)}
                    onOpenCharacterSheet={(id) =>
                      setCharacterSheetModal({ open: true, nodeId: id ?? primarySelectedId })
                    }
                    onOpenVideoStudio={(id) =>
                      setVideoModal({ open: true, nodeId: id ?? primarySelectedId })
                    }
                    onOpenRestyleModal={(id) =>
                      setRestyleModal({ open: true, nodeId: id ?? primarySelectedId })
                    }
                    onDeleteNode={(id) => handleDeleteNodes([id])}
                    onDuplicateNode={(id) => handleDuplicateNodes([id])}
                    onToggleLock={(id) => handleToggleLockNodes([id])}
                    onDeleteEdge={handleDeleteEdge}
                    onAddNote={handleAddNote}
                    onToggleResolveNote={handleToggleResolveNote}
                    onInjectMesh={handleInjectMesh}
                    onInjectSplat={handleInjectSplat}
                    playingAudioNodeId={playingAudioNodeId}
                    onTogglePlayAudio={handleTogglePlayAudio}
                    onGenerateBranch={handleGenerateBranch}
                    onSaveNodeToAssets={handleSaveNodeToAssets}
                  />
                )}
              </div>
            </aside>
          </>
        )}
      </main>

      {/* Side-by-Side Comparison Modal */}
      {compareIds && (
        <ComparisonModal
          lang={lang}
          nodes={nodes}
          initialLeftId={compareIds.left}
          initialRightId={compareIds.right}
          onClose={() => setCompareIds(null)}
        />
      )}

      {/* Multi-Source Image & Project Import Modal */}
      {showImportModal && (
        <ImportImageModal
          lang={lang}
          onClose={() => setShowImportModal(false)}
          onImportImages={(items) => handleImportImages(items)}
          onImportProjectJson={handleImportProjectJson}
        />
      )}

      {/* Segmentation & 3D Prep Modal */}
      {(() => {
        const segNode = segmentingNodeId
          ? nodes.find((n) => n.id === segmentingNodeId) ?? null
          : null;
        const segSrc = segNode ? segNode.imageUrl || getSafeNodeImageSrc(segNode) : null;
        if (!segNode || !segSrc) return null;
        return (
          <SegmentationStudioModal
            lang={lang}
            sourceTitle={lang === "ar" ? segNode.titleAr : segNode.title}
            imageSrc={segSrc}
            initialThreshold={segNode.pipelineParams?.maskThreshold ?? 0.62}
            initialPoseMode={segNode.pipelineParams?.poseMode ?? segNode.poseMode ?? "original"}
            onClose={() => setSegmentingNodeId(null)}
            onApplyIsolation={(isolatedDataUrl, threshold, poseMode, trigger3D) =>
              handleApplyIsolation(segNode.id, isolatedDataUrl, threshold, poseMode, trigger3D)
            }
          />
        );
      })()}

      {/* Character Sheet & Turnaround Studio */}
      {characterSheetModal.open && (
        <CharacterSheetModal
          lang={lang}
          nodes={nodes}
          initialNodeId={characterSheetModal.nodeId}
          activeModel={providerEndpoint}
          autoSwitch={autoSwitchModel}
          modelsCatalog={modelsCatalog}
          onModelSwitched={handleModelMeta}
          onClose={() => setCharacterSheetModal({ open: false, nodeId: null })}
          onSaveSheetNode={handleSaveSheetNode}
          onLaunchVideoTest={(sheetNode) =>
            setVideoModal({ open: true, nodeId: sheetNode.id })
          }
        />
      )}

      {/* Unreal Canvas Video Studio */}
      {videoModal.open && (
        <VideoTurnaroundModal
          lang={lang}
          nodes={nodes}
          initialNodeId={videoModal.nodeId}
          activeModel={providerEndpoint}
          autoSwitch={autoSwitchModel}
          modelsCatalog={modelsCatalog}
          onModelSwitched={handleModelMeta}
          onClose={() => setVideoModal({ open: false, nodeId: null })}
          onSaveVideoNode={handleSaveVideoNode}
        />
      )}

      {/* Viewport Restyling & Region Annotation Studio */}
      {restyleModal.open && (
        <ViewportRestyleModal
          lang={lang}
          nodes={nodes}
          initialNodeId={restyleModal.nodeId}
          activeModel={providerEndpoint}
          autoSwitch={autoSwitchModel}
          modelsCatalog={modelsCatalog}
          onModelSwitched={handleModelMeta}
          onClose={() => setRestyleModal({ open: false, nodeId: null })}
          onSaveRestyleNode={handleSaveRestyleNode}
          onPinPassesToAgent={handlePinPassesToAgent}
        />
      )}

      {/* Unreal Canvas Project Templates Modal */}
      {showTemplatesModal && (
        <TemplateModal
          lang={lang}
          onClose={() => setShowTemplatesModal(false)}
          onApplyTemplate={handleApplyTemplate}
        />
      )}

      {/* UE 5.9 Suite: Lore VC, WebGPU Packager & Automation Script Console */}
      {showUe59Modal && (
        <UE59ToolsModal
          lang={lang}
          nodes={nodes}
          edges={edges}
          assets={assets}
          activeMeshes={activeMeshes}
          loreBranch={loreBranch}
          loreBranches={loreBranches}
          loreCommits={loreCommits}
          onClose={() => setShowUe59Modal(false)}
          onSelectBranch={setLoreBranch}
          onCreateBranch={handleCreateLoreBranch}
          onCommitLore={handleCommitLore}
          onCheckoutCommit={handleCheckoutLoreCommit}
          onDeleteCommit={handleDeleteLoreCommit}
          onRunScriptCommand={handleRunScriptCommand}
        />
      )}

      {/* UE 5.8 Volumetric Mesh Terrain Studio */}
      {showMeshTerrainModal && (
        <MeshTerrainModal
          lang={lang}
          initialSpec={activeTerrains[0] ?? null}
          onClose={() => setShowMeshTerrainModal(false)}
          onInjectTerrain={handleInjectTerrain}
          onSaveTerrainAsset={handleSaveTerrainAsset}
        />
      )}

      {/* Broadcast AR & Spidercam LiveLink FreeD Studio */}
      {showBroadcastArModal && (
        <BroadcastArModal
          lang={lang}
          onClose={() => setShowBroadcastArModal(false)}
          onCaptureFrame={handleCaptureArFrame}
        />
      )}

      {/* Stylized 2D/3D Toon Shader, Control Rig & Photo Scrapbook Studio */}
      {showStylizedSnapModal && (
        <StylizedSnapStudioModal
          lang={lang}
          onClose={() => setShowStylizedSnapModal(false)}
          onSendSnapToCanvas={handleSendStylizedSnap}
        />
      )}

      {/* UE 5.8 MegaLights Single-Pass Stochastic Direct Lighting Studio */}
      {showMegaLightsModal && (
        <MegaLightsModal
          lang={lang}
          onClose={() => setShowMegaLightsModal(false)}
          onCaptureFrame={handleCaptureMegaLightsFrame}
        />
      )}

      {/* 4-in-1 Cartoon Party Game Maker (Fall Guys / Smash Karts / Among Us / Super Animal Royale) */}
      {showPartyGamesModal && (
        <CartoonGameStudioModal
          lang={lang}
          onClose={() => setShowPartyGamesModal(false)}
          onCaptureFrame={handleCapturePartyGameFrame}
        />
      )}

      {/* Ozone Subdivision Surfaces Character Modeling Studio */}
      {showSubdivModal && (
        <SubdivStudioModal
          lang={lang}
          onClose={() => setShowSubdivModal(false)}
          onCaptureFrame={handleCaptureSubdivFrame}
        />
      )}

      {/* Procedural Cities Studio (Geometry Scripting & PCG) */}
      {showCityModal && (
        <ProceduralCityModal
          lang={lang}
          onClose={() => setShowCityModal(false)}
          onCaptureFrame={handleCaptureCityFrame}
        />
      )}

      {/* No-Blender 3D Previz Studio for AI Movies */}
      {showPrevizModal && (
        <PrevizStudioModal
          lang={lang}
          onClose={() => setShowPrevizModal(false)}
          onCaptureFrame={handleCapturePrevizFrame}
        />
      )}

      {/* Stickman, Pixar 2D, Ghibli & LEGO Video Studio (shared full feature set) */}
      {showStickmanModal && (
        <StickmanMotionModal
          key={`${stickmanInitialStyle}-${stickmanInitialMode}-${stickmanOpenPicker ? "pick" : "std"}`}
          lang={lang}
          initialRenderStyle={stickmanInitialStyle}
          initialStudioMode={stickmanInitialMode}
          initialOpenStylePicker={stickmanOpenPicker}
          onClose={() => {
            setShowStickmanModal(false);
            setStickmanOpenPicker(false);
            setStickmanInitialMode("single");
          }}
          onCaptureFrame={handleCaptureStickmanFrame}
          onOpenPixarStudio={() => {
            setShowStickmanModal(false);
            setShowPixarModal(true);
          }}
        />
      )}

      {/* Standalone Flagship Journalist Studio 2 (full Video Studio + Multi-Cam Broadcast Desk) */}
      {showJournalist2Modal && (
        <JournalistStudio2Modal
          lang={lang}
          onClose={() => setShowJournalist2Modal(false)}
          onCaptureFrame={handleCaptureStickmanFrame}
        />
      )}

      {/* Standalone Real Pixar 3D Animation Studio */}
      {showPixarModal && (
        <PixarStudioModal
          lang={lang}
          onClose={() => setShowPixarModal(false)}
          onCaptureFrame={handleCapturePixarFrame}
        />
      )}

      {/* Claude Opus Style Editorial Explainer Video Studio */}
      {showOpusExplainerModal && (
        <OpusExplainerModal
          lang={lang}
          onClose={() => setShowOpusExplainerModal(false)}
          onCaptureFrame={handleCaptureOpusExplainerFrame}
        />
      )}

      {/* Standalone 5 YouTube Video Styles Studio (Motion Collage, Doodle, Motion Comics, Kinetic, Roblox 3D) */}
      {showFacelessStylesModal && (
        <FacelessStylesStudioModal
          lang={lang}
          onClose={() => setShowFacelessStylesModal(false)}
          onCaptureFrame={handleCaptureStickmanFrame}
        />
      )}

      {/* Standalone Comic Book & Manga / Marvel / DC / Nickelodeon / CN Video Studio */}
      {showComicStudioModal && (
        <ComicStudioModal
          lang={lang}
          onClose={() => setShowComicStudioModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* AI MOTION COLLAGE – SMART CARTOON STORY STUDIO */}
      {showStoryMotionModal && (
        <StoryMotionPlatformModal
          lang={lang}
          onClose={() => setShowStoryMotionModal(false)}
          onSaveFrameToCanvas={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* Explainer Video Studio (133 deterministic styles from doorlessai/explainer-video) */}
      {showDoorlessExplainerModal && (
        <DoorlessExplainerStudioModal
          lang={lang}
          onClose={() => setShowDoorlessExplainerModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* Saql (صَقْل) Native C++17 + WebGL 2 Studio (0 image generators) */}
      {showSaqlModal && (
        <SaqlStudioModal
          lang={lang}
          onClose={() => setShowSaqlModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* Professional Cartoon Motion Graphics Story Creator (10-15 Scenes + Production Bible + MP4) */}
      {showCartoonStoryModal && (
        <CartoonStoryStudioModal
          lang={lang}
          onClose={() => setShowCartoonStoryModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* GIS MAP – Geo-Intelligence for Algeria (9-Act Cinematic Film & MP4 Export) */}
      {showAlgeriaGeoFilmModal && (
        <AlgeriaGeoFilmModal
          lang={lang}
          onClose={() => setShowAlgeriaGeoFilmModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* Standalone Pro Motion Collage Editorial & Documentary Video Studio */}
      {showMotionCollageModal && (
        <MotionCollageStudioModal
          lang={lang}
          onClose={() => setShowMotionCollageModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {showMegaGraphicsModal && (
        <MegaGraphicLibraryModal
          lang={lang}
          onClose={() => setShowMegaGraphicsModal(false)}
        />
      )}

      {/* Universal Vector Icon Atlas (Companies, Software, Intl Orgs, Charts, AI, Nano, Physics, Medicine, Cities, Continents, Animals, Humans) */}
      {showIconAtlasModal && (
        <UniversalIconLibraryModal
          lang={lang}
          onClose={() => setShowIconAtlasModal(false)}
          onCaptureFrame={(dataUrl, title) =>
            handleCaptureStickmanFrame(
              dataUrl,
              {
                position: [0, 0, 8],
                target: [0, 0, 0],
                fovDeg: 45,
                azimuthDeg: 0,
                elevationDeg: 0,
                lightingPreset: "atrium",
              },
              title
            )
          }
        />
      )}

      {/* Cross-Studio Pipeline Flows Hub */}
      {showPipelinesModal && (
        <PipelineFlowsModal
          lang={lang}
          customFlows={customPipelines}
          progress={pipelineProgress}
          activeFlowId={activePipelineId}
          onClose={() => setShowPipelinesModal(false)}
          onSelectActiveFlow={(flowId) => setActivePipelineId(flowId)}
          onToggleStageDone={handleTogglePipelineStageDone}
          onResetFlowProgress={handleResetPipelineProgress}
          onLaunchStudio={handleLaunchPipelineStudio}
          onDeployToCanvas={handleDeployPipelineToCanvas}
          onSaveCustomFlow={handleSaveCustomPipeline}
          onDeleteCustomFlow={handleDeleteCustomPipeline}
        />
      )}

      {/* Illustrated Beginner Help Center & Interactive Training Simulator */}
      {showHelpModal && (
        <HelpCenterModal
          lang={lang}
          onClose={() => setShowHelpModal(false)}
          onOpenStudio={handleOpenStudioFromHelp}
        />
      )}

      {/* Subtle Brand Attribution Footer */}
      <footer className="h-7 shrink-0 px-5 border-t border-slate-800/80 bg-[#0B0E14] flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="" className="w-3.5 h-3.5 rounded-[3px] opacity-85" />
          <span className="font-medium text-slate-400">RustCanvas Studio</span>
          <span className="hidden sm:inline text-slate-600">·</span>
          <span className="hidden sm:inline">Saql C++17 Atelier</span>
        </div>
        <div className="font-mono tracking-wide text-slate-400">
          developed by <span className="text-amber-400/90 font-semibold">slimani salim</span>
        </div>
      </footer>
    </div>
  );
}
