use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use uuid::Uuid;

use crate::assets::PoseMode;
use crate::viewport3d::CameraContext;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ReviewNote {
    pub id: Uuid,
    pub author: String,
    pub is_agent: bool,
    pub body: String,
    pub resolved: bool,
    pub timestamp: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum AspectRatio {
    Square1x1,
    Landscape3x2,
    Classic4x3,
    Wide16x9,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum ResolutionTier {
    Res1K,
    Res2K,
    Res4K,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GenerationSettings {
    pub aspect_ratio: AspectRatio,
    pub resolution: ResolutionTier,
    pub batch_count: u8,
    pub seed: Option<u64>,
    pub enhance_prompt: bool,
    pub system_instruction: String,
    pub model: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum SheetLayout {
    FrontBack,
    Turnaround4View,
    ExpressionHead,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum VideoMotionPreset {
    Turntable360,
    IdleHeadTurn,
    ExpressionReel,
    ActionStance,
    CinematicDolly,
    StartToEndMorph,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum VideoModelProvider {
    Veo3Canvas,
    Seedance15,
    LumaRay2,
    Kling21,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum VideoAspectRatio {
    Landscape16x9,
    Portrait9x16,
    Square1x1,
    Classic4x3,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum VideoCameraMotion {
    Orbit,
    DollyIn,
    PanSweep,
    Static,
    Turntable,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct StartEndFrames {
    pub start_frame_node: Option<Uuid>,
    pub end_frame_node: Option<Uuid>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NarrativeBeat {
    pub beat_title: String,
    pub start_sec: f32,
    pub end_sec: f32,
    pub visual_prompt: String,
    pub camera_direction: String,
    pub audio_cue: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AnnotationBox {
    pub id: String,
    pub x_pct: f32,
    pub y_pct: f32,
    pub w_pct: f32,
    pub h_pct: f32,
    pub instruction: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum NodeKind {
    ViewportCapture {
        camera: CameraContext,
        png_bytes: Vec<u8>,
    },
    PromptNode {
        prompt: String,
        preserve_camera: bool,
        style_weight: f32,
    },
    ImageGenerator {
        settings: GenerationSettings,
        inline_prompt: String,
    },
    GenerationOutput {
        model: String,
        seed: u64,
        image_path: String,
    },
    MeshPipeline {
        mask_threshold: f32,
        target_tris: u32,
        remove_background: bool,
        pose_mode: PoseMode,
        roughness: f32,
        metalness: f32,
    },
    CharacterSheet {
        character_name: String,
        layout: SheetLayout,
        palette: Vec<String>,
        anchored_angles_deg: Vec<u16>,
    },
    VideoSequence {
        provider: VideoModelProvider,
        aspect_ratio: VideoAspectRatio,
        camera_motion: VideoCameraMotion,
        motion_preset: VideoMotionPreset,
        duration_sec: f32,
        fps: u8,
        frames: StartEndFrames,
        enable_audio_cue: bool,
        narrative_beats: Vec<NarrativeBeat>,
        video_prompt: String,
    },
    ViewportRestyle {
        style_preset: String,
        structure_weight: f32,
        has_depth_pass: bool,
        has_edge_pass: bool,
        annotations: Vec<AnnotationBox>,
    },
    AudioSfx {
        category: String,
        duration_sec: f32,
        base_freq_hz: f32,
        noise_mix: f32,
        cue_description: String,
    },
    GaussianSplat {
        point_count: u32,
        point_scale: f32,
        invert_tone_curve: bool,
    },
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GraphNode {
    pub id: Uuid,
    pub title: String,
    pub position: [f32; 2],
    pub kind: NodeKind,
    pub notes: Vec<ReviewNote>,
    pub created_at: DateTime<Utc>,
}

impl GraphNode {
    pub fn new_viewport_capture(title: &str, camera: CameraContext, png_bytes: Vec<u8>) -> Self {
        Self {
            id: Uuid::new_v4(),
            title: title.to_string(),
            position: [80.0, 120.0],
            kind: NodeKind::ViewportCapture { camera, png_bytes },
            notes: Vec::new(),
            created_at: Utc::now(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GraphEdge {
    pub from: Uuid,
    pub to: Uuid,
    pub label: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GenerationGraph {
    pub nodes: HashMap<Uuid, GraphNode>,
    pub edges: Vec<GraphEdge>,
}

impl GenerationGraph {
    pub fn with_default_scene() -> Self {
        let mut graph = Self {
            nodes: HashMap::new(),
            edges: Vec::new(),
        };

        let capture = GraphNode {
            id: Uuid::new_v4(),
            title: "Atrium Viewport 01".into(),
            position: [40.0, 140.0],
            kind: NodeKind::ViewportCapture {
                camera: CameraContext::default(),
                png_bytes: Vec::new(),
            },
            notes: Vec::new(),
            created_at: Utc::now(),
        };
        let capture_id = capture.id;
        graph.nodes.insert(capture_id, capture);

        let concept_a = GraphNode {
            id: Uuid::new_v4(),
            title: "Obsidian Monolith Study".into(),
            position: [390.0, 60.0],
            kind: NodeKind::GenerationOutput {
                model: "deepseek-ai/deepseek-v4.1-flash".into(),
                seed: 42081,
                image_path: "monolith_concept_a.jpg".into(),
            },
            notes: Vec::new(),
            created_at: Utc::now(),
        };
        let a_id = graph.insert_child(capture_id, concept_a);

        let mesh_node = GraphNode {
            id: Uuid::new_v4(),
            title: "Low-Poly Mesh Extractor".into(),
            position: [740.0, 60.0],
            kind: NodeKind::MeshPipeline {
                mask_threshold: 0.62,
                target_tris: 4200,
                remove_background: true,
                pose_mode: PoseMode::Original,
                roughness: 0.34,
                metalness: 0.72,
            },
            notes: Vec::new(),
            created_at: Utc::now(),
        };
        graph.insert_child(a_id, mesh_node);

        graph
    }

    pub fn insert_root(&mut self, node: GraphNode) -> Uuid {
        let id = node.id;
        self.nodes.insert(id, node);
        id
    }

    pub fn insert_child(&mut self, parent_id: Uuid, mut node: GraphNode) -> Uuid {
        if let Some(parent) = self.nodes.get(&parent_id) {
            node.position = [parent.position[0] + 340.0, parent.position[1]];
        }
        let id = node.id;
        self.nodes.insert(id, node);
        self.edges.push(GraphEdge {
            from: parent_id,
            to: id,
            label: "derive".into(),
        });
        id
    }

    pub fn remove_node(&mut self, id: Uuid) -> bool {
        let removed = self.nodes.remove(&id).is_some();
        if removed {
            self.edges.retain(|e| e.from != id && e.to != id);
        }
        removed
    }

    pub fn connect(&mut self, from: Uuid, to: Uuid, label: &str) {
        if from == to {
            return;
        }
        if !self.edges.iter().any(|e| e.from == from && e.to == to) {
            self.edges.push(GraphEdge {
                from,
                to,
                label: label.to_string(),
            });
        }
    }

    pub fn disconnect(&mut self, from: Uuid, to: Uuid) {
        self.edges.retain(|e| !(e.from == from && e.to == to));
    }
}
