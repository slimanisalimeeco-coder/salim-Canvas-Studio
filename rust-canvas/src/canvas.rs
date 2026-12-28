use egui::{Color32, Pos2, Rect, Sense, Stroke, Vec2};
use uuid::Uuid;

use crate::graph::{GenerationGraph, GraphNode, NodeKind};

#[derive(Clone, Debug)]
pub struct ComparePair {
    pub left_id: Uuid,
    pub right_id: Uuid,
    pub split_ratio: f32,
}

pub struct CanvasWorkspace {
    pub pan: Vec2,
    pub zoom: f32,
    selected_id: Option<Uuid>,
    secondary_id: Option<Uuid>,
    grid_snap: f32,
}

impl CanvasWorkspace {
    pub fn from_graph(_graph: &GenerationGraph) -> Self {
        Self {
            pan: Vec2::new(120.0, 90.0),
            zoom: 1.0,
            selected_id: None,
            secondary_id: None,
            grid_snap: 16.0,
        }
    }

    pub fn select_node(&mut self, id: Option<Uuid>) {
        if self.selected_id != id {
            self.secondary_id = self.selected_id;
            self.selected_id = id;
        }
    }

    pub fn selected_node(&self) -> Option<Uuid> {
        self.selected_id
    }

    pub fn selected_compare_pair(&self, graph: &GenerationGraph) -> Option<ComparePair> {
        let a = self.selected_id?;
        let b = self.secondary_id.or_else(|| {
            graph
                .nodes
                .keys()
                .copied()
                .find(|k| *k != a)
        })?;
        Some(ComparePair {
            left_id: a,
            right_id: b,
            split_ratio: 0.5,
        })
    }

    pub fn sync_layout(&mut self, _graph: &GenerationGraph) {}

    pub fn import_image_node(
        &mut self,
        graph: &mut GenerationGraph,
        title: String,
        source_url_or_path: String,
        world_pos: [f32; 2],
    ) -> Uuid {
        let node = GraphNode {
            id: Uuid::new_v4(),
            title,
            position: world_pos,
            kind: NodeKind::GenerationOutput {
                model: "external-import".into(),
                seed: 0,
                image_path: source_url_or_path,
            },
            notes: Vec::new(),
            created_at: chrono::Utc::now(),
        };
        let id = graph.insert_root(node);
        self.select_node(Some(id));
        id
    }

    pub fn export_node_png(&self, graph: &GenerationGraph, id: Uuid, out_path: &std::path::Path) -> std::io::Result<()> {
        if let Some(node) = graph.nodes.get(&id) {
            if let NodeKind::ViewportCapture { png_bytes, .. } = &node.kind {
                if !png_bytes.is_empty() {
                    std::fs::write(out_path, png_bytes)?;
                }
            }
        }
        Ok(())
    }

    pub fn delete_selected_node(&mut self, graph: &mut GenerationGraph) -> bool {
        if let Some(id) = self.selected_id.take() {
            return graph.remove_node(id);
        }
        false
    }

    pub fn connect_nodes(&self, graph: &mut GenerationGraph, from: Uuid, to: Uuid, label: &str) {
        graph.connect(from, to, label);
    }

    fn world_to_screen(&self, rect: Rect, pos: [f32; 2]) -> Pos2 {
        rect.min + self.pan + Vec2::new(pos[0], pos[1]) * self.zoom
    }

    pub fn render_ui(
        &mut self,
        ui: &mut egui::Ui,
        graph: &mut GenerationGraph,
        compare: &mut Option<ComparePair>,
    ) {
        let (rect, response) = ui.allocate_exact_size(ui.available_size(), Sense::click_and_drag());
        let painter = ui.painter_at(rect);

        painter.rect_filled(rect, 0.0, Color32::from_rgb(13, 17, 23));

        // Pan canvas via middle-drag or background drag
        if response.dragged_by(egui::PointerButton::Middle) || response.dragged_by(egui::PointerButton::Primary) {
            self.pan += response.drag_delta();
        }

        // Scroll zoom anchored to pointer
        let scroll = ui.input(|i| i.smooth_scroll_delta.y);
        if scroll.abs() > 0.1 && rect.contains(ui.input(|i| i.pointer.hover_pos().unwrap_or_default())) {
            let factor = (1.0 + scroll * 0.0015).clamp(0.8, 1.25);
            self.zoom = (self.zoom * factor).clamp(0.35, 2.5);
        }

        // Draw cubic Bezier edges for Generation Graph lineage
        for edge in &graph.edges {
            if let (Some(from), Some(to)) = (graph.nodes.get(&edge.from), graph.nodes.get(&edge.to)) {
                let p0 = self.world_to_screen(rect, [from.position[0] + 280.0, from.position[1] + 90.0]);
                let p3 = self.world_to_screen(rect, [to.position[0], to.position[1] + 90.0]);
                let dx = ((p3.x - p0.x).abs() * 0.5).max(60.0);
                let bezier = egui::epaint::CubicBezierShape::from_points_stroke(
                    [p0, Pos2::new(p0.x + dx, p0.y), Pos2::new(p3.x - dx, p3.y), p3],
                    false,
                    Color32::TRANSPARENT,
                    Stroke::new(2.0 * self.zoom, Color32::from_rgb(245, 158, 11)),
                );
                painter.add(bezier);
            }
        }

        // Render graph nodes
        let node_ids: Vec<Uuid> = graph.nodes.keys().copied().collect();
        for id in node_ids {
            if let Some(node) = graph.nodes.get_mut(&id) {
                let pos = self.world_to_screen(rect, node.position);
                let size = Vec2::new(280.0, 180.0) * self.zoom;
                let node_rect = Rect::from_min_size(pos, size);

                let is_selected = self.selected_id == Some(id);
                let border_color = if is_selected {
                    Color32::from_rgb(245, 158, 11)
                } else {
                    Color32::from_rgb(45, 55, 72)
                };

                painter.rect_filled(node_rect, 8.0 * self.zoom, Color32::from_rgb(22, 27, 34));
                painter.rect_stroke(node_rect, 8.0 * self.zoom, Stroke::new(1.5, border_color));

                let node_resp = ui.interact(node_rect, egui::Id::new(id), Sense::click_and_drag());
                if node_resp.clicked() {
                    self.select_node(Some(id));
                }
                if node_resp.dragged() {
                    let delta = node_resp.drag_delta() / self.zoom;
                    node.position[0] = ((node.position[0] + delta.x) / self.grid_snap).round() * self.grid_snap;
                    node.position[1] = ((node.position[1] + delta.y) / self.grid_snap).round() * self.grid_snap;
                }

                Self::draw_node_summary(&painter, node_rect, node, self.zoom);
            }
        }

        // Optional A/B split-slider comparison overlay
        if let Some(pair) = compare {
            egui::Window::new("Side-by-Side Comparison")
                .collapsible(false)
                .show(ui.ctx(), |ui| {
                    ui.add(egui::Slider::new(&mut pair.split_ratio, 0.05..=0.95).text("Split"));
                    ui.label(format!("Comparing {} vs {}", pair.left_id, pair.right_id));
                });
        }
    }

    fn draw_node_summary(painter: &egui::Painter, rect: Rect, node: &GraphNode, zoom: f32) {
        let kind_label = match &node.kind {
            NodeKind::ViewportCapture { .. } => "Viewport Capture",
            NodeKind::PromptNode { .. } => "Prompt & Concept",
            NodeKind::ImageGenerator { settings, .. } => {
                painter.text(
                    rect.min + Vec2::new(12.0, 44.0) * zoom,
                    egui::Align2::LEFT_TOP,
                    format!("Batch x{} · {:?}", settings.batch_count, settings.aspect_ratio),
                    egui::FontId::monospace(11.0 * zoom),
                    Color32::from_rgb(148, 163, 184),
                );
                "Image Generator"
            }
            NodeKind::GenerationOutput { model, .. } => model.as_str(),
            NodeKind::MeshPipeline { target_tris, .. } => {
                painter.text(
                    rect.min + Vec2::new(12.0, 44.0) * zoom,
                    egui::Align2::LEFT_TOP,
                    format!("Target Budget: {target_tris} tris"),
                    egui::FontId::monospace(11.0 * zoom),
                    Color32::from_rgb(148, 163, 184),
                );
                "Mesh Pipeline"
            }
            NodeKind::CharacterSheet { character_name, anchored_angles_deg, .. } => {
                painter.text(
                    rect.min + Vec2::new(12.0, 44.0) * zoom,
                    egui::Align2::LEFT_TOP,
                    format!("{character_name} · {} views", anchored_angles_deg.len()),
                    egui::FontId::monospace(11.0 * zoom),
                    Color32::from_rgb(148, 163, 184),
                );
                "Character Sheet"
            }
            NodeKind::VideoSequence { provider, duration_sec, fps, .. } => {
                painter.text(
                    rect.min + Vec2::new(12.0, 44.0) * zoom,
                    egui::Align2::LEFT_TOP,
                    format!("{provider:?} · {duration_sec:.0}s @ {fps}fps"),
                    egui::FontId::monospace(11.0 * zoom),
                    Color32::from_rgb(148, 163, 184),
                );
                "Video Sequence"
            }
            NodeKind::ViewportRestyle { style_preset, annotations, .. } => {
                painter.text(
                    rect.min + Vec2::new(12.0, 44.0) * zoom,
                    egui::Align2::LEFT_TOP,
                    format!("{style_preset} · {} boxes", annotations.len()),
                    egui::FontId::monospace(11.0 * zoom),
                    Color32::from_rgb(148, 163, 184),
                );
                "Viewport Restyle"
            }
        };

        painter.text(
            rect.min + Vec2::new(12.0, 12.0) * zoom,
            egui::Align2::LEFT_TOP,
            &node.title,
            egui::FontId::proportional(13.5 * zoom),
            Color32::from_rgb(241, 245, 249),
        );
        painter.text(
            rect.min + Vec2::new(12.0, 30.0) * zoom,
            egui::Align2::LEFT_TOP,
            kind_label,
            egui::FontId::monospace(10.5 * zoom),
            Color32::from_rgb(245, 158, 11),
        );
    }
}
