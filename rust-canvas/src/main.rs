mod agent_mcp;
mod assets;
mod broadcast_ar;
mod canvas;
mod graph;
mod megalights;
mod mesh_terrain;
mod party_games;
mod pipeline_flows;
mod previz_studio;
mod procedural_city;
mod providers;
mod stickman_studio;
mod stylized_rig;
mod subdiv_surfaces;
mod ue59_systems;
mod viewport3d;

use std::sync::Arc;
use tokio::runtime::Runtime;
use tokio::sync::mpsc;

use agent_mcp::{AgentEvent, AgentMcpClient, McpToolCall};
use assets::AssetLibrary;
use canvas::{CanvasWorkspace, ComparePair};
use graph::{GenerationGraph, NodeKind};
use providers::{ProviderConfig, ProviderRouter};
use viewport3d::Viewport3D;

pub struct RustCanvasApp {
    runtime: Arc<Runtime>,
    canvas: CanvasWorkspace,
    graph: GenerationGraph,
    viewport: Viewport3D,
    assets: AssetLibrary,
    providers: ProviderRouter,
    agent: AgentMcpClient,
    agent_rx: mpsc::UnboundedReceiver<AgentEvent>,
    prompt_input: String,
    active_compare: Option<ComparePair>,
    show_asset_drawer: bool,
    show_agent_panel: bool,
}

impl RustCanvasApp {
    pub fn new(cc: &eframe::CreationContext<'_>) -> Self {
        let runtime = Arc::new(Runtime::new().expect("tokio runtime"));
        let (tx, rx) = mpsc::unbounded_channel();

        let mut graph = GenerationGraph::with_default_scene();
        let canvas = CanvasWorkspace::from_graph(&graph);
        let viewport = Viewport3D::new(cc.wgpu_render_state.as_ref());
        let assets = AssetLibrary::default_library();
        let providers = ProviderRouter::new(ProviderConfig::default());
        let agent = AgentMcpClient::new(runtime.clone(), tx);

        // Seed an initial review note on the primary monolith variation
        if let Some(node) = graph.nodes.values_mut().find(|n| matches!(n.kind, NodeKind::GenerationOutput { .. })) {
            node.notes.push(graph::ReviewNote {
                id: uuid::Uuid::new_v4(),
                author: "Lead Environment Artist".into(),
                is_agent: false,
                body: "Camera angle locked at 35mm. Keep rim light alignment when branching Moss Overgrowth.".into(),
                resolved: false,
                timestamp: chrono::Utc::now(),
            });
        }

        Self {
            runtime,
            canvas,
            graph,
            viewport,
            assets,
            providers,
            agent,
            agent_rx: rx,
            prompt_input: String::new(),
            active_compare: None,
            show_asset_drawer: true,
            show_agent_panel: true,
        }
    }

    fn poll_agent_events(&mut self) {
        while let Ok(ev) = self.agent_rx.try_recv() {
            match ev {
                AgentEvent::NodeGenerated { parent_id, node } => {
                    let id = self.graph.insert_child(parent_id, node);
                    self.canvas.sync_layout(&self.graph);
                    self.canvas.select_node(Some(id));
                }
                AgentEvent::McpToolExecuted { call, summary } => {
                    if let McpToolCall::InjectMesh { asset_id } = call {
                        if let Some(mesh) = self.assets.find_mesh(asset_id) {
                            self.viewport.inject_mesh(mesh.clone());
                        }
                    }
                    self.agent.push_assistant_log(summary);
                }
                AgentEvent::ReviewNotePinned { node_id, note } => {
                    if let Some(n) = self.graph.nodes.get_mut(&node_id) {
                        n.notes.push(note);
                    }
                }
                AgentEvent::Error(err) => {
                    self.agent.push_assistant_log(format!("Provider error: {err}"));
                }
            }
        }
    }

    fn capture_viewport_to_canvas(&mut self) {
        let capture = self.viewport.capture_context_frame();
        let node = graph::GraphNode::new_viewport_capture(
            "Viewport Capture",
            capture.camera_snapshot,
            capture.png_bytes,
        );
        let id = self.graph.insert_root(node);
        self.canvas.sync_layout(&self.graph);
        self.canvas.select_node(Some(id));
    }
}

impl eframe::App for RustCanvasApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        self.poll_agent_events();

        egui::TopBottomPanel::top("toolbar").show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.heading("RustCanvas Studio");
                ui.separator();
                if ui.button("Capture 3D Viewport").clicked() {
                    self.capture_viewport_to_canvas();
                }
                if ui.button("Compare Selected (A/B)").clicked() {
                    self.active_compare = self.canvas.selected_compare_pair(&self.graph);
                }
                ui.toggle_value(&mut self.show_asset_drawer, "Asset Browser");
                ui.toggle_value(&mut self.show_agent_panel, "Agent & MCP");
            });
        });

        if self.show_asset_drawer {
            egui::SidePanel::left("asset_browser")
                .default_width(260.0)
                .show(ctx, |ui| {
                    if let Some(mesh_id) = self.assets.render_ui(ui) {
                        if let Some(mesh) = self.assets.find_mesh(mesh_id) {
                            self.viewport.inject_mesh(mesh.clone());
                        }
                    }
                });
        }

        if self.show_agent_panel {
            egui::SidePanel::right("agent_mcp_panel")
                .default_width(320.0)
                .show(ctx, |ui| {
                    self.agent.render_ui(
                        ui,
                        &mut self.prompt_input,
                        &self.viewport.camera_context(),
                        self.canvas.selected_node(),
                        &self.providers,
                    );
                });
        }

        egui::SidePanel::right("viewport_3d_panel")
            .default_width(420.0)
            .show(ctx, |ui| {
                self.viewport.render_ui(ui);
            });

        egui::CentralPanel::default().show(ctx, |ui| {
            self.canvas.render_ui(ui, &mut self.graph, &mut self.active_compare);
        });
    }
}

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        renderer: eframe::Renderer::Wgpu,
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([1440.0, 900.0])
            .with_title("RustCanvas Studio — Native Rust + wgpu"),
        ..Default::default()
    };

    eframe::run_native(
        "RustCanvas Studio",
        options,
        Box::new(|cc| Ok(Box::new(RustCanvasApp::new(cc)))),
    )
}
