use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tokio::runtime::Runtime;
use tokio::sync::mpsc;
use uuid::Uuid;

use crate::graph::{GraphNode, NodeKind, ReviewNote};
use crate::providers::ProviderRouter;
use crate::viewport3d::CameraContext;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum McpToolCall {
    InspectViewport { fov_deg: f32 },
    PinViewportPasses { has_depth: bool, has_edge: bool },
    RestyleWithAnnotations { style_preset: String, box_count: usize },
    BranchGeneration { parent_id: Uuid, prompt: String },
    PlanVideoNarrative { prompt: String, duration_sec: f32 },
    GenerateVideoSequence { start_frame: Option<Uuid>, end_frame: Option<Uuid>, duration_sec: f32 },
    GenerateAudioCue { prompt: String, duration_sec: f32 },
    SpawnGaussianSplat { asset_name: String, point_count: u32 },
    SwitchTemplate { template_id: String },
    InjectMesh { asset_id: Uuid },
    PinReviewNote { node_id: Uuid, comment: String },
}

pub enum AgentEvent {
    NodeGenerated { parent_id: Uuid, node: GraphNode },
    McpToolExecuted { call: McpToolCall, summary: String },
    ReviewNotePinned { node_id: Uuid, note: ReviewNote },
    Error(String),
}

pub struct AgentMcpClient {
    runtime: Arc<Runtime>,
    tx: mpsc::UnboundedSender<AgentEvent>,
    logs: Vec<String>,
}

impl AgentMcpClient {
    pub fn new(runtime: Arc<Runtime>, tx: mpsc::UnboundedSender<AgentEvent>) -> Self {
        Self {
            runtime,
            tx,
            logs: vec!["MCP Bridge Ready — Connected to 3D Viewport & Generation Graph".into()],
        }
    }

    pub fn push_assistant_log(&mut self, msg: String) {
        self.logs.push(msg);
    }

    pub fn dispatch_prompt(
        &mut self,
        prompt: String,
        camera: CameraContext,
        selected_node: Option<Uuid>,
        router: &ProviderRouter,
    ) {
        let tx = self.tx.clone();
        let endpoint = router.active_endpoint();
        self.logs.push(format!("User: {prompt}"));

        self.runtime.spawn(async move {
            let parent = selected_node.unwrap_or_else(Uuid::new_v4);
            let node = GraphNode {
                id: Uuid::new_v4(),
                title: format!("Agent Branch: {}", prompt.chars().take(24).collect::<String>()),
                position: [0.0, 0.0],
                kind: NodeKind::PromptNode {
                    prompt: prompt.clone(),
                    preserve_camera: true,
                    style_weight: 0.85,
                },
                notes: Vec::new(),
                created_at: chrono::Utc::now(),
            };

            let _ = tx.send(AgentEvent::NodeGenerated {
                parent_id: parent,
                node,
            });
            let _ = tx.send(AgentEvent::McpToolExecuted {
                call: McpToolCall::InspectViewport { fov_deg: camera.fov_deg },
                summary: format!("Executed via {endpoint} preserving camera FOV {:.0}°", camera.fov_deg),
            });
        });
    }

    pub fn render_ui(
        &mut self,
        ui: &mut egui::Ui,
        prompt_input: &mut String,
        camera: &CameraContext,
        selected_node: Option<Uuid>,
        router: &ProviderRouter,
    ) {
        ui.heading("Assistant & MCP");
        ui.separator();

        egui::ScrollArea::vertical().max_height(360.0).show(ui, |ui| {
            for entry in &self.logs {
                ui.label(entry);
                ui.add_space(4.0);
            }
        });

        ui.separator();
        ui.text_edit_multiline(prompt_input);
        if ui.button("Run Agent Action").clicked() && !prompt_input.trim().is_empty() {
            let prompt = std::mem::take(prompt_input);
            self.dispatch_prompt(prompt, camera.clone(), selected_node, router);
        }
    }
}
