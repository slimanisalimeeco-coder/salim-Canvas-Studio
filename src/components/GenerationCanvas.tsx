import { useEffect, useRef, useState } from "react";
import {
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  Box,
  BoxSelect,
  Camera,
  ChevronDown,
  ChevronUp,
  CopyPlus,
  Download,
  Film,
  GitBranch,
  Grid,
  Hand,
  ImagePlus,
  LayoutGrid,
  Lock,
  Magnet,
  Maximize2,
  MessageSquare,
  Orbit,
  Paintbrush,
  Play,
  Plus,
  Redo2,
  Scissors,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Undo2,
  Unlock,
  UserSquare2,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  AIModelOption,
  CanvasNode,
  GaussianSplatSpec,
  GenerationSettings,
  GraphEdge,
  Language,
  MeshSpec,
  NodeType,
  VideoGenerationSettings,
} from "../types";
import { exportAudioSpecAsWav } from "../utils/audioSynth";
import { exportImageAsset } from "../utils/imageIo";
import { exportGaussianSplatAsPly } from "../utils/splatIo";
import { CanvasPromptBar, NarrativePlanResult } from "./CanvasPromptBar";

interface GenerationCanvasProps {
  lang: Language;
  nodes: CanvasNode[];
  edges: GraphEdge[];
  selectedNodeIds: string[];
  canUndo: boolean;
  canRedo: boolean;
  toolbarSettings: GenerationSettings;
  videoSettings: VideoGenerationSettings;
  modelsCatalog?: AIModelOption[];
  autoSwitch?: boolean;
  onToggleAutoSwitch?: (next: boolean) => void;
  isGeneratingBatch: boolean;
  isEnhancingPrompt: boolean;
  isPlanningNarrative: boolean;
  runningGeneratorNodeId: string | null;
  reconstructingNodeId: string | null;
  playingAudioNodeId: string | null;
  onChangeToolbarSettings: (next: GenerationSettings) => void;
  onChangeVideoSettings: (next: VideoGenerationSettings) => void;
  onEnhancePrompt: (rawPrompt: string) => Promise<string | null>;
  onPlanVideoNarrative: (
    rawPrompt: string,
    videoSettings: VideoGenerationSettings
  ) => Promise<NarrativePlanResult | null>;
  onToolbarGenerate: (prompt: string, useSelectedReference: boolean) => void;
  onToolbarGenerateVideo: (
    prompt: string,
    videoSettings: VideoGenerationSettings,
    plan?: NarrativePlanResult | null
  ) => void;
  onToolbarGenerateAudio: (prompt: string, category: string, durationSec: number) => void;
  onToolbarGenerateSplat: (prompt: string, pointBudget: number, pointScale: number) => void;
  onRunGeneratorNode: (nodeId: string) => void;
  onOpenSegmentModal: (nodeId: string) => void;
  onReconstruct3D: (nodeId: string) => void;
  onOpenCharacterSheet: (nodeId?: string) => void;
  onOpenVideoStudio: (nodeId?: string) => void;
  onOpenRestyleModal: (nodeId?: string) => void;
  onSelectNodes: (ids: string[]) => void;
  onMoveNodes: (updates: Array<{ id: string; x: number; y: number }>, commitHistory?: boolean) => void;
  onDeleteNodes: (ids: string[]) => void;
  onDuplicateNodes: (ids: string[]) => void;
  onToggleLockNodes: (ids: string[]) => void;
  onToggleCollapseNode: (id: string) => void;
  onConnectNodes: (fromId: string, toId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onCreateNode: (type: NodeType, worldPos?: { x: number; y: number }) => void;
  onAutoLayout: () => void;
  onAlignNodes: (axis: "x" | "y") => void;
  onUndo: () => void;
  onRedo: () => void;
  onInjectMesh: (spec: MeshSpec) => void;
  onInjectSplat: (spec: GaussianSplatSpec) => void;
  onTogglePlayAudio: (node: CanvasNode) => void;
  onBranchNode: (parentId: string) => void;
  onOpenCompare: (nodeId: string) => void;
  onOpenImportModal: () => void;
  onDropImageFiles: (files: FileList, worldPos: { x: number; y: number }) => void;
}

export function getSafeNodeImageSrc(node: CanvasNode): string | null {
  if (node.isolatedImageUrl) return node.isolatedImageUrl;
  if (node.imageUrl) return node.imageUrl;
  if (node.svgArtwork) {
    const safe = node.svgArtwork.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
    return `data:image/svg+xml;utf8,${encodeURIComponent(safe)}`;
  }
  return null;
}

const NODE_WIDTH = 280;
const NODE_HEADER_OFFSET = 88;
const SNAP_SIZE = 16;

export function GenerationCanvas({
  lang,
  nodes,
  edges,
  selectedNodeIds,
  canUndo,
  canRedo,
  toolbarSettings,
  videoSettings,
  modelsCatalog,
  autoSwitch,
  onToggleAutoSwitch,
  isGeneratingBatch,
  isEnhancingPrompt,
  isPlanningNarrative,
  runningGeneratorNodeId,
  reconstructingNodeId,
  playingAudioNodeId,
  onChangeToolbarSettings,
  onChangeVideoSettings,
  onEnhancePrompt,
  onPlanVideoNarrative,
  onToolbarGenerate,
  onToolbarGenerateVideo,
  onToolbarGenerateAudio,
  onToolbarGenerateSplat,
  onRunGeneratorNode,
  onOpenSegmentModal,
  onReconstruct3D,
  onOpenCharacterSheet,
  onOpenVideoStudio,
  onOpenRestyleModal,
  onSelectNodes,
  onMoveNodes,
  onDeleteNodes,
  onDuplicateNodes,
  onToggleLockNodes,
  onToggleCollapseNode,
  onConnectNodes,
  onDeleteEdge,
  onCreateNode,
  onAutoLayout,
  onAlignNodes,
  onUndo,
  onRedo,
  onInjectMesh,
  onInjectSplat,
  onTogglePlayAudio,
  onBranchNode,
  onOpenCompare,
  onOpenImportModal,
  onDropImageFiles,
}: GenerationCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pan, setPan] = useState({ x: 40, y: 36 });
  const [zoom, setZoom] = useState(0.92);
  const [toolMode, setToolMode] = useState<"pan" | "select">("pan");
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [spacePressed, setSpacePressed] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);

  const [connectingFromId, setConnectingFromId] = useState<string | null>(null);
  const [wireCursor, setWireCursor] = useState<{ x: number; y: number } | null>(null);
  const [selectionBox, setSelectionBox] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const [contextMenu, setContextMenu] = useState<{
    screenX: number;
    screenY: number;
    worldX: number;
    worldY: number;
    nodeId?: string;
  } | null>(null);

  const transformRef = useRef({ pan, zoom });
  transformRef.current = { pan, zoom };

  const dragStateRef = useRef<
    | { mode: "pan"; startX: number; startY: number; origPanX: number; origPanY: number }
    | {
        mode: "nodes";
        startX: number;
        startY: number;
        moved: boolean;
        initialPositions: Array<{ id: string; x: number; y: number }>;
      }
    | { mode: "marquee"; startClientX: number; startClientY: number }
    | { mode: "connect"; fromId: string }
    | null
  >(null);

  // Direct pointer-anchored mouse-wheel zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;

      const { pan: curPan, zoom: curZoom } = transformRef.current;
      const zoomFactor = e.deltaY < 0 ? 1.09 : 0.91;
      const nextZoom = Math.min(2.4, Math.max(0.25, Number((curZoom * zoomFactor).toFixed(3))));
      if (nextZoom === curZoom) return;

      const worldX = (pointerX - curPan.x) / curZoom;
      const worldY = (pointerY - curPan.y) / curZoom;

      setZoom(nextZoom);
      setPan({
        x: pointerX - worldX * nextZoom,
        y: pointerY - worldY * nextZoom,
      });
    };

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleNativeWheel);
    };
  }, []);

  // Keyboard shortcuts when canvas or body is focused (Delete, Ctrl+Z/Y, Ctrl+D, Ctrl+A, Space, Esc)
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !isTypingTarget(e.target)) {
        setSpacePressed(true);
      }
      if (isTypingTarget(e.target)) return;

      if ((e.key === "Delete" || e.key === "Backspace")) {
        if (selectedEdgeId) {
          e.preventDefault();
          onDeleteEdge(selectedEdgeId);
          setSelectedEdgeId(null);
        } else if (selectedNodeIds.length > 0) {
          e.preventDefault();
          onDeleteNodes(selectedNodeIds);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        onRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        if (selectedNodeIds.length > 0) {
          e.preventDefault();
          onDuplicateNodes(selectedNodeIds);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
        e.preventDefault();
        onSelectNodes(nodes.map((n) => n.id));
      } else if (e.key === "Escape") {
        setConnectingFromId(null);
        setWireCursor(null);
        setContextMenu(null);
        setSelectedEdgeId(null);
        onSelectNodes([]);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpacePressed(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    nodes,
    selectedNodeIds,
    selectedEdgeId,
    onDeleteNodes,
    onDeleteEdge,
    onDuplicateNodes,
    onSelectNodes,
    onUndo,
    onRedo,
  ]);

  const toWorld = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
    };
  };

  const zoomStep = (direction: 1 | -1) => {
    const el = containerRef.current;
    const { pan: curPan, zoom: curZoom } = transformRef.current;
    const nextZoom = Math.min(
      2.4,
      Math.max(0.25, Number((curZoom + direction * 0.14).toFixed(2)))
    );
    if (!el) {
      setZoom(nextZoom);
      return;
    }
    const cx = el.clientWidth / 2;
    const cy = el.clientHeight / 2;
    const worldX = (cx - curPan.x) / curZoom;
    const worldY = (cy - curPan.y) / curZoom;
    setZoom(nextZoom);
    setPan({ x: cx - worldX * nextZoom, y: cy - worldY * nextZoom });
  };

  const fitAllNodes = () => {
    const el = containerRef.current;
    if (!el || nodes.length === 0) {
      setPan({ x: 40, y: 36 });
      setZoom(0.92);
      return;
    }
    const minX = Math.min(...nodes.map((n) => n.x));
    const minY = Math.min(...nodes.map((n) => n.y));
    const maxX = Math.max(...nodes.map((n) => n.x + NODE_WIDTH));
    const maxY = Math.max(...nodes.map((n) => n.y + (n.collapsed ? 72 : 280)));

    const boundsW = Math.max(300, maxX - minX);
    const boundsH = Math.max(200, maxY - minY);
    const pad = 80;
    const scaleX = (el.clientWidth - pad * 2) / boundsW;
    const scaleY = (el.clientHeight - pad * 2) / boundsH;
    const nextZoom = Math.min(1.2, Math.max(0.32, Number(Math.min(scaleX, scaleY).toFixed(2))));

    const centerX = minX + boundsW / 2;
    const centerY = minY + boundsH / 2;
    setZoom(nextZoom);
    setPan({
      x: el.clientWidth / 2 - centerX * nextZoom,
      y: el.clientHeight / 2 - centerY * nextZoom,
    });
  };

  const handleBackgroundPointerDown = (e: React.PointerEvent) => {
    setContextMenu(null);
    setShowAddMenu(false);

    if (e.target !== e.currentTarget) return;

    setSelectedEdgeId(null);
    if (connectingFromId) {
      setConnectingFromId(null);
      setWireCursor(null);
      return;
    }

    const useMarquee =
      !spacePressed && e.button === 0 && (toolMode === "select" || e.shiftKey);

    if (useMarquee) {
      const world = toWorld(e.clientX, e.clientY);
      setSelectionBox({ x1: world.x, y1: world.y, x2: world.x, y2: world.y });
      dragStateRef.current = {
        mode: "marquee",
        startClientX: e.clientX,
        startClientY: e.clientY,
      };
    } else {
      if (!e.shiftKey && e.button === 0) {
        onSelectNodes([]);
      }
      dragStateRef.current = {
        mode: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      };
    }

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: CanvasNode) => {
    e.stopPropagation();
    setContextMenu(null);
    setShowAddMenu(false);
    setSelectedEdgeId(null);

    if (e.button === 1 || spacePressed) {
      dragStateRef.current = {
        mode: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      };
      return;
    }

    if (connectingFromId && connectingFromId !== node.id) {
      onConnectNodes(connectingFromId, node.id);
      setConnectingFromId(null);
      setWireCursor(null);
      return;
    }

    let nextSelection = selectedNodeIds;
    if (e.shiftKey) {
      nextSelection = selectedNodeIds.includes(node.id)
        ? selectedNodeIds.filter((id) => id !== node.id)
        : [...selectedNodeIds, node.id];
      onSelectNodes(nextSelection);
    } else if (!selectedNodeIds.includes(node.id)) {
      nextSelection = [node.id];
      onSelectNodes(nextSelection);
    }

    if (e.button !== 0 || node.locked) return;

    const movableNodes = nodes.filter(
      (n) => nextSelection.includes(n.id) && !n.locked
    );
    dragStateRef.current = {
      mode: "nodes",
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      initialPositions: movableNodes.map((n) => ({ id: n.id, x: n.x, y: n.y })),
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (connectingFromId) {
      setWireCursor(toWorld(e.clientX, e.clientY));
    }

    const drag = dragStateRef.current;
    if (!drag) return;

    if (drag.mode === "pan") {
      setPan({
        x: drag.origPanX + (e.clientX - drag.startX),
        y: drag.origPanY + (e.clientY - drag.startY),
      });
    } else if (drag.mode === "nodes") {
      const dx = (e.clientX - drag.startX) / zoom;
      const dy = (e.clientY - drag.startY) / zoom;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        drag.moved = true;
      }
      const updates = drag.initialPositions.map((p) => {
        const rawX = p.x + dx;
        const rawY = p.y + dy;
        return {
          id: p.id,
          x: snapToGrid ? Math.round(rawX / SNAP_SIZE) * SNAP_SIZE : Math.round(rawX),
          y: snapToGrid ? Math.round(rawY / SNAP_SIZE) * SNAP_SIZE : Math.round(rawY),
        };
      });
      onMoveNodes(updates, false);
    } else if (drag.mode === "marquee") {
      const startW = toWorld(drag.startClientX, drag.startClientY);
      const curW = toWorld(e.clientX, e.clientY);
      setSelectionBox({ x1: startW.x, y1: startW.y, x2: curW.x, y2: curW.y });
    }
  };

  const handlePointerUp = () => {
    const drag = dragStateRef.current;
    if (drag?.mode === "nodes" && drag.moved) {
      onMoveNodes(
        drag.initialPositions.map((p) => {
          const cur = nodes.find((n) => n.id === p.id);
          return { id: p.id, x: cur?.x ?? p.x, y: cur?.y ?? p.y };
        }),
        true
      );
    } else if (drag?.mode === "marquee" && selectionBox) {
      const minX = Math.min(selectionBox.x1, selectionBox.x2);
      const maxX = Math.max(selectionBox.x1, selectionBox.x2);
      const minY = Math.min(selectionBox.y1, selectionBox.y2);
      const maxY = Math.max(selectionBox.y1, selectionBox.y2);

      const hits = nodes
        .filter((n) => {
          const nw = NODE_WIDTH;
          const nh = n.collapsed ? 72 : 240;
          return n.x < maxX && n.x + nw > minX && n.y < maxY && n.y + nh > minY;
        })
        .map((n) => n.id);
      onSelectNodes(hits);
      setSelectionBox(null);
    }

    dragStateRef.current = null;
  };

  const handleContextMenu = (e: React.MouseEvent, nodeId?: string) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    const world = toWorld(e.clientX, e.clientY);
    if (nodeId && !selectedNodeIds.includes(nodeId)) {
      onSelectNodes([nodeId]);
    }
    setContextMenu({
      screenX: rect ? e.clientX - rect.left : e.clientX,
      screenY: rect ? e.clientY - rect.top : e.clientY,
      worldX: Math.round(world.x / SNAP_SIZE) * SNAP_SIZE,
      worldY: Math.round(world.y / SNAP_SIZE) * SNAP_SIZE,
      nodeId,
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (e.dataTransfer.types.includes("Files")) {
      e.preventDefault();
      setIsDragOver(true);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;

    const world = toWorld(e.clientX, e.clientY);
    onDropImageFiles(e.dataTransfer.files, {
      x: Math.round(world.x / SNAP_SIZE) * SNAP_SIZE,
      y: Math.round(world.y / SNAP_SIZE) * SNAP_SIZE,
    });
  };

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const primarySelected = nodes.find((n) => n.id === selectedNodeIds[0]) ?? null;

  return (
    <div className="relative flex-1 h-full bg-[#0B0E14] border border-slate-800/90 rounded-lg overflow-hidden select-none">
      {/* Top-Left Full Workspace Controls Bar */}
      <div
        dir="ltr"
        className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1 px-2 py-1.5 rounded-lg bg-[#111622]/95 backdrop-blur-sm border border-slate-800 shadow-lg"
      >
        {/* Pan vs Box-Select */}
        <button
          type="button"
          onClick={() => setToolMode("pan")}
          title={lang === "ar" ? "أداة التحريك واليد" : "Pan & Move Tool"}
          className={`p-1.5 rounded transition-colors ${
            toolMode === "pan"
              ? "bg-amber-500 text-slate-950"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Hand className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setToolMode("select")}
          title={lang === "ar" ? "تحديد متعدد بالمربع (Box Select)" : "Box Multi-Select (or Shift+Drag)"}
          className={`p-1.5 rounded transition-colors ${
            toolMode === "select"
              ? "bg-amber-500 text-slate-950"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <BoxSelect className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-slate-800 mx-0.5" />

        {/* Undo / Redo */}
        <button
          type="button"
          disabled={!canUndo}
          onClick={onUndo}
          title="Undo (Ctrl+Z)"
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800 disabled:opacity-35 transition-colors"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={!canRedo}
          onClick={onRedo}
          title="Redo (Ctrl+Y)"
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800 disabled:opacity-35 transition-colors"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-slate-800 mx-0.5" />

        {/* Zoom Controls */}
        <button
          type="button"
          onClick={() => zoomStep(1)}
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <span className="text-[11px] font-mono tabular-nums text-slate-300 min-w-[40px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomStep(-1)}
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={fitAllNodes}
          className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800 transition-colors"
          title={lang === "ar" ? "احتواء كل العقد" : "Fit All Nodes"}
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-slate-800 mx-0.5" />

        {/* Grid, Snap, Auto-Layout */}
        <button
          type="button"
          onClick={() => setSnapToGrid((s) => !s)}
          title={lang === "ar" ? "الالتقاط للشبكة" : "Toggle Snap to Grid"}
          className={`p-1.5 rounded transition-colors ${
            snapToGrid ? "text-amber-400 bg-amber-500/10" : "text-slate-400 hover:text-white"
          }`}
        >
          <Magnet className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setShowGrid((g) => !g)}
          title={lang === "ar" ? "إظهار/إخفاء الشبكة" : "Toggle Grid"}
          className={`p-1.5 rounded transition-colors ${
            showGrid ? "text-slate-200 bg-slate-800" : "text-slate-500 hover:text-white"
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onAutoLayout}
          title={lang === "ar" ? "ترتيب العقد تلقائياً" : "Auto-Layout Graph"}
          className="p-1.5 text-slate-300 hover:text-amber-300 rounded hover:bg-slate-800 transition-colors"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-slate-800 mx-0.5" />

        {/* Create Node Dropdown + Import Image */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAddMenu((m) => !m)}
            className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === "ar" ? "عقدة جديدة" : "Add Node"}</span>
          </button>

          {showAddMenu && (
            <div className="absolute top-full left-0 mt-1.5 w-48 rounded-lg bg-[#151B28] border border-slate-700 shadow-xl py-1 z-40">
              <button
                type="button"
                onClick={() => {
                  onCreateNode("prompt_concept");
                  setShowAddMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
              >
                {lang === "ar" ? "عقدة أمر/مفهوم جديدة" : "New Prompt Node"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCreateNode("image_generator");
                  setShowAddMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-amber-300 hover:bg-slate-800"
              >
                {lang === "ar" ? "عقدة توليد الصور (Graph)" : "New Image Generator Node"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCreateNode("mesh_pipeline");
                  setShowAddMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
              >
                {lang === "ar" ? "عقدة استخراج مجسم 3D" : "New 3D Mesh Pipeline"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onCreateNode("generation_output");
                  setShowAddMenu(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
              >
                {lang === "ar" ? "عقدة مخرج فارغة" : "New Output Node"}
              </button>
              <div className="my-1 border-t border-slate-800" />
              <button
                type="button"
                onClick={() => {
                  setShowAddMenu(false);
                  onOpenCharacterSheet(selectedNodeIds[0]);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-amber-300 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <UserSquare2 className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? "ورقة تصميم شخصية..." : "Character Sheet Studio..."}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddMenu(false);
                  onOpenVideoStudio(selectedNodeIds[0]);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-amber-300 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <Film className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? "استوديو الفيديو..." : "Video Generator Studio..."}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddMenu(false);
                  onOpenRestyleModal(selectedNodeIds[0]);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-emerald-300 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <Paintbrush className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? "إعادة تصميم المنظور ومربعات التعديل..." : "Viewport Restyle Studio..."}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddMenu(false);
                  onOpenImportModal();
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? "استيراد صورة..." : "Import Image..."}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top-Right Status & Bulk Selection Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        {selectedNodeIds.length > 0 && (
          <div
            dir="ltr"
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#151B28]/95 border border-amber-500/40 shadow-lg"
          >
            <span className="text-[11px] font-mono tabular-nums text-amber-300 px-1.5">
              {selectedNodeIds.length} selected
            </span>
            {selectedNodeIds.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onAlignNodes("x")}
                  title="Align Horizontally"
                  className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-800"
                >
                  <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onAlignNodes("y")}
                  title="Align Vertically"
                  className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-800"
                >
                  <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onDuplicateNodes(selectedNodeIds)}
              title="Duplicate Selected (Ctrl+D)"
              className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-800"
            >
              <CopyPlus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleLockNodes(selectedNodeIds)}
              title="Lock / Unlock Position"
              className="p-1 text-slate-300 hover:text-white rounded hover:bg-slate-800"
            >
              {primarySelected?.locked ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onDeleteNodes(selectedNodeIds)}
              title="Delete Selected (Del)"
              className="p-1 text-red-400 hover:text-red-300 rounded hover:bg-red-950/60"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="px-3 py-1.5 rounded-lg bg-[#111622]/90 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
          <span className="font-mono tabular-nums text-slate-200">{nodes.length}</span>
          <span>{lang === "ar" ? "عقد" : "nodes"}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-200">{edges.length}</span>
          <span>{lang === "ar" ? "روابط" : "links"}</span>
        </div>
      </div>

      {/* Bottom Connecting Prompt Hint */}
      {connectingFromId && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold shadow-lg">
          <span>
            {lang === "ar"
              ? "اضغط على منفذ الإدخال (أو أي عقدة) لإكمال الربط — Esc للإلغاء"
              : "Click a target node input port to connect — Press Esc to cancel"}
          </span>
          <button
            type="button"
            onClick={() => {
              setConnectingFromId(null);
              setWireCursor(null);
            }}
            className="p-0.5 rounded hover:bg-black/15"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Infinite Workspace Surface */}
      <div
        ref={containerRef}
        dir="ltr"
        className={`w-full h-full relative overflow-hidden ${
          showGrid ? "canvas-grid-bg" : ""
        } ${
          toolMode === "select" && !spacePressed
            ? "cursor-crosshair"
            : "cursor-grab active:cursor-grabbing"
        } ${isDragOver ? "ring-2 ring-inset ring-amber-500/70" : ""}`}
        onPointerDown={handleBackgroundPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onContextMenu={(e) => handleContextMenu(e)}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        {isDragOver && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs pointer-events-none">
            <div className="px-5 py-3 rounded-lg border border-amber-500 bg-[#131823] text-sm font-medium text-amber-300">
              {lang === "ar"
                ? "أفلت الصور هنا لإضافتها كعقد على اللوحة"
                : "Drop images here to add them to the canvas"}
            </div>
          </div>
        )}

        <div
          className="absolute top-0 left-0 origin-top-left pointer-events-none"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        >
          {/* SVG Cubic Bezier Graph Edges */}
          <svg
            width={3000}
            height={2000}
            className="absolute top-0 left-0 overflow-visible pointer-events-none"
          >
            {edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;

              const x1 = from.x + NODE_WIDTH;
              const y1 = from.y + (from.collapsed ? 36 : NODE_HEADER_OFFSET);
              const x2 = to.x;
              const y2 = to.y + (to.collapsed ? 36 : NODE_HEADER_OFFSET);
              const dx = Math.max(64, Math.abs(x2 - x1) * 0.45);
              const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
              const isHighlighted =
                selectedEdgeId === edge.id ||
                selectedNodeIds.includes(edge.from) ||
                selectedNodeIds.includes(edge.to);

              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;

              return (
                <g key={edge.id} className="pointer-events-auto">
                  {/* Invisible wider hit area for clicking edge */}
                  <path
                    d={d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={14}
                    className="cursor-pointer"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelectedEdgeId((cur) => (cur === edge.id ? null : edge.id));
                    }}
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={
                      selectedEdgeId === edge.id
                        ? "#ef4444"
                        : isHighlighted
                        ? "#f59e0b"
                        : "#334155"
                    }
                    strokeWidth={isHighlighted ? 2.4 : 1.75}
                    className="pointer-events-none"
                  />
                  <circle
                    cx={x2}
                    cy={y2}
                    r={4}
                    fill={selectedEdgeId === edge.id ? "#ef4444" : isHighlighted ? "#f59e0b" : "#475569"}
                  />

                  {selectedEdgeId === edge.id && (
                    <g
                      className="cursor-pointer"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onDeleteEdge(edge.id);
                        setSelectedEdgeId(null);
                      }}
                    >
                      <circle cx={midX} cy={midY} r={11} fill="#ef4444" />
                      <path
                        d={`M ${midX - 4} ${midY - 4} L ${midX + 4} ${midY + 4} M ${midX + 4} ${midY - 4} L ${midX - 4} ${midY + 4}`}
                        stroke="#ffffff"
                        strokeWidth={1.8}
                      />
                    </g>
                  )}
                </g>
              );
            })}

            {/* Live Draft Connection Wire */}
            {connectingFromId && wireCursor && nodeMap.get(connectingFromId) && (
              <path
                d={(() => {
                  const from = nodeMap.get(connectingFromId)!;
                  const x1 = from.x + NODE_WIDTH;
                  const y1 = from.y + (from.collapsed ? 36 : NODE_HEADER_OFFSET);
                  const x2 = wireCursor.x;
                  const y2 = wireCursor.y;
                  const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
                  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
                })()}
                fill="none"
                stroke="#f59e0b"
                strokeDasharray="6 4"
                strokeWidth={2}
              />
            )}
          </svg>

          {/* Marquee Selection Box */}
          {selectionBox && (
            <div
              className="absolute border border-amber-400 bg-amber-500/10 pointer-events-none"
              style={{
                left: Math.min(selectionBox.x1, selectionBox.x2),
                top: Math.min(selectionBox.y1, selectionBox.y2),
                width: Math.abs(selectionBox.x2 - selectionBox.x1),
                height: Math.abs(selectionBox.y2 - selectionBox.y1),
              }}
            />
          )}

          {/* Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedNodeIds.includes(node.id);
            const imgSrc = getSafeNodeImageSrc(node);
            const openNotesCount = node.notes.filter((n) => !n.resolved).length;

            const typeLabel =
              node.type === "viewport_capture"
                ? lang === "ar"
                  ? "لقطة منظور"
                  : "Viewport Capture"
                : node.type === "mesh_pipeline"
                ? lang === "ar"
                  ? "معالجة مجسم 3D"
                  : "Mesh Pipeline"
                : node.type === "image_generator"
                ? lang === "ar"
                  ? "مولد الصور العقدي"
                  : "Image Generator"
                : node.type === "character_sheet"
                ? lang === "ar"
                  ? "ورقة شخصية"
                  : "Character Sheet"
                : node.type === "video_generator"
                ? lang === "ar"
                  ? "تسلسل فيديو"
                  : "Video Sequence"
                : node.type === "audio_sfx"
                ? lang === "ar"
                  ? "صوت ومؤثرات (SoundWave)"
                  : "Audio / SoundWave"
                : node.type === "gaussian_splat"
                ? lang === "ar"
                  ? "سحابة نقطية (.PLY)"
                  : "Gaussian Splat (.PLY)"
                : node.type === "prompt_concept"
                ? lang === "ar"
                  ? "عقدة مرجع / أمر"
                  : "Concept / Reference"
                : lang === "ar"
                ? "مخرج توليدي"
                : "Generation Output";

            const incomingRefsCount = edges.filter((e) => e.to === node.id).length;

            return (
              <div
                key={node.id}
                dir={lang === "ar" ? "rtl" : "ltr"}
                onPointerDown={(e) => handleNodePointerDown(e, node)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onContextMenu={(e) => handleContextMenu(e, node.id)}
                style={{
                  width: `${NODE_WIDTH}px`,
                  transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                }}
                className={`group pointer-events-auto absolute top-0 left-0 rounded-lg bg-[#131823] border transition-colors ${
                  isSelected
                    ? "border-amber-500 shadow-lg shadow-amber-500/15 z-10"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Input Connection Port (Left) */}
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (connectingFromId && connectingFromId !== node.id) {
                      onConnectNodes(connectingFromId, node.id);
                      setConnectingFromId(null);
                      setWireCursor(null);
                    }
                  }}
                  title={lang === "ar" ? "منفذ إدخال" : "Input Port"}
                  style={{ top: node.collapsed ? 30 : NODE_HEADER_OFFSET - 6 }}
                  className={`absolute -left-2.5 w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                    connectingFromId && connectingFromId !== node.id
                      ? "bg-amber-400 border-slate-950 scale-125"
                      : "bg-[#131823] border-slate-600 hover:border-amber-400"
                  }`}
                />

                {/* Output Connection Port (Right) */}
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setConnectingFromId(node.id);
                    setWireCursor({
                      x: node.x + NODE_WIDTH,
                      y: node.y + (node.collapsed ? 36 : NODE_HEADER_OFFSET),
                    });
                  }}
                  title={lang === "ar" ? "اسحب أو اضغط للربط بعقدة أخرى" : "Click to link to another node"}
                  style={{ top: node.collapsed ? 30 : NODE_HEADER_OFFSET - 6 }}
                  className={`absolute -right-2.5 w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                    connectingFromId === node.id
                      ? "bg-amber-500 border-white scale-125"
                      : "bg-[#131823] border-slate-600 hover:border-amber-400"
                  }`}
                />

                {/* Node Header */}
                <div className="px-3.5 pt-2.5 pb-2 border-b border-slate-800/80">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 mb-1">
                    <span className="flex items-center gap-1.5 truncate">
                      {node.type === "viewport_capture" ? (
                        <Camera className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : node.type === "mesh_pipeline" ? (
                        <Sliders className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : node.type === "image_generator" ? (
                        <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : node.type === "character_sheet" ? (
                        <UserSquare2 className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : node.type === "video_generator" ? (
                        <Film className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : node.type === "audio_sfx" ? (
                        <Volume2 className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : node.type === "gaussian_splat" ? (
                        <Orbit className="w-3 h-3 text-cyan-400 shrink-0" />
                      ) : node.type === "prompt_concept" ? (
                        <ImagePlus className="w-3 h-3 text-amber-400 shrink-0" />
                      ) : (
                        <GitBranch className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                      <span className="truncate">{typeLabel}</span>
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLockNodes([node.id]);
                        }}
                        title={node.locked ? "Unlock" : "Lock"}
                        className={`p-0.5 rounded hover:bg-slate-800 ${
                          node.locked ? "text-amber-400" : "text-slate-500 opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        {node.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCollapseNode(node.id);
                        }}
                        title={node.collapsed ? "Expand" : "Collapse"}
                        className="p-0.5 rounded text-slate-500 hover:text-slate-200 hover:bg-slate-800 opacity-0 group-hover:opacity-100"
                      >
                        {node.collapsed ? (
                          <ChevronDown className="w-3 h-3" />
                        ) : (
                          <ChevronUp className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteNodes([node.id]);
                        }}
                        title={lang === "ar" ? "حذف العقدة" : "Delete Node"}
                        className="p-0.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/60 transition-colors"
                        aria-label="Delete node"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-100 truncate">
                    {lang === "ar" ? node.titleAr : node.title}
                  </h3>
                </div>

                {!node.collapsed && (
                  <>
                    {/* Visual Preview */}
                    {imgSrc && (
                      <div
                        className="relative h-36 bg-slate-950 overflow-hidden"
                        style={
                          node.isolatedImageUrl
                            ? {
                                backgroundImage:
                                  "linear-gradient(45deg, #161b26 25%, transparent 25%), linear-gradient(-45deg, #161b26 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #161b26 75%), linear-gradient(-45deg, transparent 75%, #161b26 75%)",
                                backgroundSize: "16px 16px",
                                backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                              }
                            : undefined
                        }
                      >
                        <img
                          src={imgSrc}
                          alt={node.title}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className={`w-full h-full ${
                            node.isolatedImageUrl ? "object-contain p-1" : "object-cover"
                          }`}
                        />
                      </div>
                    )}

                    {/* Metadata & Actions */}
                    <div className="px-3.5 py-2.5 space-y-2">
                      {node.pipelineParams && (
                        <div className="text-[11px] font-mono tabular-nums text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span>{node.pipelineParams.targetTris.toLocaleString()} tris</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {node.pipelineParams.poseMode
                              ? node.pipelineParams.poseMode.replace("_", "-")
                              : "original"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{incomingRefsCount} refs</span>
                        </div>
                      )}

                      {node.cameraSnapshot && (
                        <div className="text-[11px] font-mono tabular-nums text-slate-400">
                          FOV {node.cameraSnapshot.fovDeg}° · Az {node.cameraSnapshot.azimuthDeg}°
                        </div>
                      )}

                      {node.generationSettings && (
                        <div className="text-[11px] font-mono tabular-nums text-slate-400 flex items-center gap-2">
                          <span>{node.generationSettings.aspectRatio}</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.generationSettings.resolution}</span>
                          <span aria-hidden="true">·</span>
                          <span>x{node.generationSettings.batchCount}</span>
                          <span aria-hidden="true">·</span>
                          <span>{incomingRefsCount} in</span>
                        </div>
                      )}

                      {node.aspectRatio && node.type === "generation_output" && (
                        <div className="text-[11px] font-mono tabular-nums text-slate-400 flex items-center gap-2">
                          <span>{node.aspectRatio}</span>
                          {node.resolution && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{node.resolution}</span>
                            </>
                          )}
                          {node.seed && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>#{node.seed}</span>
                            </>
                          )}
                        </div>
                      )}

                      {node.characterSheet && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-mono tabular-nums text-slate-400 flex items-center gap-1.5">
                            <span>{node.characterSheet.layout.replace("_", " ")}</span>
                            <span aria-hidden="true">·</span>
                            <span>{node.characterSheet.views.length} views</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {node.characterSheet.identityAnchors.palette.slice(0, 5).map((hex, i) => (
                              <span
                                key={`${hex}-${i}`}
                                className="w-3 h-3 rounded-xs border border-white/15 inline-block"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {node.videoSequence && (
                        <div className="text-[11px] font-mono tabular-nums text-slate-400 flex flex-wrap items-center gap-1.5">
                          <span>{node.videoSequence.model ?? "veo-3"}</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.videoSequence.aspectRatio ?? "16:9"}</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.videoSequence.durationSec}s</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.videoSequence.fps} fps</span>
                        </div>
                      )}

                      {node.renderPasses && (
                        <div className="text-[10px] font-mono text-emerald-300/90">
                          Passes: Beauty · Depth · Edge
                        </div>
                      )}

                      {node.audioSpec && (
                        <div className="text-[11px] font-mono tabular-nums text-amber-300/90 flex flex-wrap items-center gap-1.5">
                          <span>{node.audioSpec.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.audioSpec.durationSec}s</span>
                          <span aria-hidden="true">·</span>
                          <span>{Math.round(node.audioSpec.baseFreqHz)} Hz</span>
                        </div>
                      )}

                      {node.splatSpec && (
                        <div className="text-[11px] font-mono tabular-nums text-cyan-300/90 flex flex-wrap items-center gap-1.5">
                          <span>{node.splatSpec.pointCount.toLocaleString()} pts</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.splatSpec.pointScale.toFixed(1)}x scale</span>
                          <span aria-hidden="true">·</span>
                          <span>{node.splatSpec.clusters.length} clusters</span>
                        </div>
                      )}

                      {node.prompt && (
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                          {node.prompt}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70">
                        <div className="flex items-center gap-1.5">
                          {node.type === "image_generator" ? (
                            <button
                              type="button"
                              disabled={runningGeneratorNodeId === node.id}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onRunGeneratorNode(node.id);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                            >
                              <Play className="w-3 h-3" />
                              <span>
                                {runningGeneratorNodeId === node.id
                                  ? lang === "ar"
                                    ? "جارٍ التوليد..."
                                    : "Running..."
                                  : lang === "ar"
                                  ? "تشغيل المولد"
                                  : "Run Generator"}
                              </span>
                            </button>
                          ) : node.type === "mesh_pipeline" ? (
                            <button
                              type="button"
                              disabled={reconstructingNodeId === node.id}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onReconstruct3D(node.id);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                            >
                              <Box className="w-3 h-3" />
                              <span>
                                {reconstructingNodeId === node.id
                                  ? lang === "ar"
                                    ? "جارٍ البناء..."
                                    : "Building 3D..."
                                  : lang === "ar"
                                  ? "بناء مجسم 3D"
                                  : "Reconstruct 3D"}
                              </span>
                            </button>
                          ) : node.type === "character_sheet" ? (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenVideoStudio(node.id);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                            >
                              <Film className="w-3 h-3" />
                              <span>{lang === "ar" ? "فيديو دوران" : "Test Video"}</span>
                            </button>
                          ) : node.type === "video_generator" ? (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenVideoStudio(node.id);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                            >
                              <Play className="w-3 h-3" />
                              <span>{lang === "ar" ? "مشغل الفيديو" : "Play Reel"}</span>
                            </button>
                          ) : node.type === "audio_sfx" && node.audioSpec ? (
                            <>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onTogglePlayAudio(node);
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                              >
                                {playingAudioNodeId === node.id ? (
                                  <Square className="w-3 h-3" />
                                ) : (
                                  <Play className="w-3 h-3" />
                                )}
                                <span>
                                  {playingAudioNodeId === node.id
                                    ? lang === "ar"
                                      ? "إيقاف"
                                      : "Stop"
                                    : lang === "ar"
                                    ? "تشغيل"
                                    : "Play WAV"}
                                </span>
                              </button>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  exportAudioSpecAsWav(node.audioSpec!);
                                }}
                                className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500 transition-colors whitespace-nowrap"
                              >
                                <Download className="w-3 h-3 text-amber-400" />
                                <span>.WAV</span>
                              </button>
                            </>
                          ) : node.type === "gaussian_splat" && node.splatSpec ? (
                            <>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onInjectSplat(node.splatSpec!);
                                }}
                                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-colors whitespace-nowrap"
                              >
                                <Orbit className="w-3 h-3" />
                                <span>{lang === "ar" ? "عرض Splat 3D" : "Spawn Splat"}</span>
                              </button>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  exportGaussianSplatAsPly(node.splatSpec!);
                                }}
                                className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded bg-slate-900 border border-slate-700 text-cyan-200 hover:border-cyan-400 transition-colors whitespace-nowrap"
                              >
                                <Download className="w-3 h-3 text-cyan-400" />
                                <span>.PLY</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onBranchNode(node.id);
                              }}
                              className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-500/60 transition-colors whitespace-nowrap"
                            >
                              <Plus className="w-3 h-3" />
                              <span>{lang === "ar" ? "تفريع" : "Branch"}</span>
                            </button>
                          )}

                          {node.meshSpec && (
                            <button
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onInjectMesh(node.meshSpec!);
                              }}
                              className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                            >
                              <Box className="w-3 h-3" />
                              <span>{lang === "ar" ? "إدراج 3D" : "To 3D"}</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          {imgSrc && (
                            <>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenRestyleModal(node.id);
                                }}
                                title={lang === "ar" ? "إعادة تصميم المنظور" : "Restyle & Annotate"}
                                className="hover:text-emerald-300 transition-colors"
                                aria-label="Restyle viewport"
                              >
                                <Paintbrush className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenSegmentModal(node.id);
                                }}
                                title={lang === "ar" ? "عزل الخلفية وتجهيز 3D" : "Segment & 3D Prep"}
                                className="hover:text-amber-300 transition-colors"
                                aria-label="Segment background"
                              >
                                <Scissors className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  exportImageAsset(imgSrc, node.title, "png");
                                }}
                                title={lang === "ar" ? "تصدير PNG" : "Export PNG"}
                                className="hover:text-amber-300 transition-colors"
                                aria-label="Export PNG"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenCompare(node.id);
                                }}
                                className="hover:text-amber-300 transition-colors"
                              >
                                {lang === "ar" ? "مقارنة" : "Diff"}
                              </button>
                            </>
                          )}
                          {openNotesCount > 0 && (
                            <span className="flex items-center gap-1 font-mono tabular-nums text-amber-400">
                              <MessageSquare className="w-3 h-3" />
                              {openNotesCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Right-Click Context Menu */}
        {contextMenu && (
          <div
            style={{ left: contextMenu.screenX, top: contextMenu.screenY }}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute z-40 w-52 rounded-lg bg-[#151B28] border border-slate-700 shadow-2xl py-1 text-xs"
          >
            {contextMenu.nodeId ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onBranchNode(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "تفريع عقدة تابعة" : "Branch Child Node"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenSegmentModal(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-amber-300 hover:bg-slate-800"
                >
                  {lang === "ar" ? "عزل الخلفية وتجهيز 3D..." : "Segment & 3D Prep..."}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReconstruct3D(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-amber-300 hover:bg-slate-800"
                >
                  {lang === "ar" ? "استخراج مجسم 3D الآن" : "Reconstruct 3D Mesh"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenCharacterSheet(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "إنشاء ورقة شخصية..." : "Create Character Sheet..."}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenVideoStudio(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "توليد فيديو / دوران..." : "Video Generator Studio..."}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenRestyleModal(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-emerald-300 hover:bg-slate-800"
                >
                  {lang === "ar" ? "إعادة تصميم المنظور والمربعات..." : "Restyle & Annotate Scene..."}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConnectingFromId(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "ربط بعقدة أخرى..." : "Connect Output To..."}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDuplicateNodes([contextMenu.nodeId!]);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "تكرار العقدة" : "Duplicate Node"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleLockNodes([contextMenu.nodeId!]);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "قفل / فك قفل الموضع" : "Toggle Lock Position"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleCollapseNode(contextMenu.nodeId!);
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "طي / توسيع العقدة" : "Toggle Collapse"}
                </button>
                <div className="my-1 border-t border-slate-800" />
                <button
                  type="button"
                  onClick={() => {
                    onDeleteNodes(
                      selectedNodeIds.includes(contextMenu.nodeId!)
                        ? selectedNodeIds
                        : [contextMenu.nodeId!]
                    );
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-red-400 hover:bg-red-950/60"
                >
                  {lang === "ar" ? "حذف العقدة" : "Delete Node"}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onCreateNode("prompt_concept", {
                      x: contextMenu.worldX,
                      y: contextMenu.worldY,
                    });
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "إضافة عقدة أمر هنا" : "Add Prompt Node Here"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCreateNode("image_generator", {
                      x: contextMenu.worldX,
                      y: contextMenu.worldY,
                    });
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-amber-300 hover:bg-slate-800"
                >
                  {lang === "ar" ? "إضافة عقدة توليد صور هنا" : "Add Image Generator Node"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCreateNode("mesh_pipeline", {
                      x: contextMenu.worldX,
                      y: contextMenu.worldY,
                    });
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "إضافة عقدة مجسم هنا" : "Add Mesh Pipeline Here"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenImportModal();
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-amber-300 hover:bg-slate-800"
                >
                  {lang === "ar" ? "استيراد صورة..." : "Import Image..."}
                </button>
                <div className="my-1 border-t border-slate-800" />
                <button
                  type="button"
                  onClick={() => {
                    fitAllNodes();
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "احتواء جميع العقد" : "Fit All Nodes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAutoLayout();
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "ترتيب تلقائي" : "Auto-Layout Graph"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectNodes(nodes.map((n) => n.id));
                    setContextMenu(null);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  {lang === "ar" ? "تحديد الكل (Ctrl+A)" : "Select All Nodes"}
                </button>
              </>
            )}
          </div>
        )}

        {/* Bottom Floating Prompt Toolbar (Image + Video + Audio + Splat Modes) */}
        <CanvasPromptBar
          lang={lang}
          nodes={nodes}
          settings={toolbarSettings}
          videoSettings={videoSettings}
          modelsCatalog={modelsCatalog}
          autoSwitch={autoSwitch}
          onToggleAutoSwitch={onToggleAutoSwitch}
          selectedReferenceCount={
            nodes.filter(
              (n) => selectedNodeIds.includes(n.id) && (n.imageUrl || n.svgArtwork)
            ).length
          }
          isGenerating={isGeneratingBatch}
          isEnhancing={isEnhancingPrompt}
          isPlanningNarrative={isPlanningNarrative}
          onChangeSettings={onChangeToolbarSettings}
          onChangeVideoSettings={onChangeVideoSettings}
          onEnhancePrompt={onEnhancePrompt}
          onPlanVideoNarrative={onPlanVideoNarrative}
          onGenerate={onToolbarGenerate}
          onGenerateVideo={onToolbarGenerateVideo}
          onGenerateAudio={onToolbarGenerateAudio}
          onGenerateSplat={onToolbarGenerateSplat}
        />
      </div>
    </div>
  );
}
