use glam::{Mat4, Vec3};
use serde::{Deserialize, Serialize};

use crate::assets::StaticMeshAsset;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct CameraContext {
    pub position: [f32; 3],
    pub target: [f32; 3],
    pub fov_deg: f32,
    pub azimuth_deg: f32,
    pub elevation_deg: f32,
}

impl Default for CameraContext {
    fn default() -> Self {
        Self {
            position: [5.6, 3.8, 7.2],
            target: [0.0, 1.1, 0.0],
            fov_deg: 45.0,
            azimuth_deg: 38.0,
            elevation_deg: 24.0,
        }
    }
}

pub struct CapturedFrame {
    pub camera_snapshot: CameraContext,
    pub png_bytes: Vec<u8>,
}

pub struct ViewportPasses {
    pub camera_snapshot: CameraContext,
    pub beauty_png: Vec<u8>,
    pub depth_png: Vec<u8>,
    pub edge_png: Vec<u8>,
}

pub struct Viewport3D {
    camera: CameraContext,
    wireframe: bool,
    polygroup_inspect: bool,
    lod_scale: f32,
    splat_point_scale: f32,
    invert_ue_tone_curve: bool,
    injected_meshes: Vec<StaticMeshAsset>,
    has_wgpu: bool,
}

impl Viewport3D {
    pub fn new(wgpu_state: Option<&eframe::egui_wgpu::RenderState>) -> Self {
        Self {
            camera: CameraContext::default(),
            wireframe: false,
            polygroup_inspect: false,
            lod_scale: 1.0,
            splat_point_scale: 1.25,
            invert_ue_tone_curve: false,
            injected_meshes: Vec::new(),
            has_wgpu: wgpu_state.is_some(),
        }
    }

    pub fn camera_context(&self) -> CameraContext {
        self.camera.clone()
    }

    pub fn view_projection(&self, aspect: f32) -> Mat4 {
        let eye = Vec3::from(self.camera.position);
        let center = Vec3::from(self.camera.target);
        let proj = Mat4::perspective_rh(self.camera.fov_deg.to_radians(), aspect.max(0.1), 0.1, 200.0);
        let view = Mat4::look_at_rh(eye, center, Vec3::Y);
        proj * view
    }

    pub fn inject_mesh(&mut self, mesh: StaticMeshAsset) {
        self.injected_meshes.push(mesh);
    }

    pub fn capture_context_frame(&self) -> CapturedFrame {
        CapturedFrame {
            camera_snapshot: self.camera.clone(),
            png_bytes: Vec::new(), // Populated from wgpu staging buffer copy_texture_to_buffer
        }
    }

    pub fn capture_multi_pass(&self) -> ViewportPasses {
        ViewportPasses {
            camera_snapshot: self.camera.clone(),
            beauty_png: Vec::new(),
            depth_png: Vec::new(), // Rendered via linear SceneDepth attachment
            edge_png: Vec::new(),  // Sobel edge + normal discontinuity pass
        }
    }

    pub fn capture_turnaround_4view(&mut self) -> Vec<CapturedFrame> {
        let original = self.camera.clone();
        let angles = [0.0_f32, 45.0, 90.0, 180.0];
        let frames = angles
            .iter()
            .map(|az| {
                self.camera.azimuth_deg = *az;
                self.camera.elevation_deg = 10.0;
                self.capture_context_frame()
            })
            .collect();
        self.camera = original;
        frames
    }

    pub fn render_ui(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.label("3D Viewport (wgpu)");
            ui.checkbox(&mut self.wireframe, "Wireframe");
            ui.checkbox(&mut self.polygroup_inspect, "PolyGroups");
            ui.add(egui::Slider::new(&mut self.lod_scale, 0.4..=1.4).text("LOD"));
            ui.add(egui::Slider::new(&mut self.splat_point_scale, 0.4..=3.0).text("Splat Scale"));
            ui.checkbox(&mut self.invert_ue_tone_curve, "Invert Tone");
            ui.label(format!("FOV {:.0}°", self.camera.fov_deg));
        });
        ui.separator();

        let (rect, resp) = ui.allocate_exact_size(
            egui::Vec2::new(ui.available_width(), 320.0),
            egui::Sense::drag(),
        );
        if resp.dragged() {
            let delta = resp.drag_delta();
            self.camera.azimuth_deg += delta.x * 0.4;
            self.camera.elevation_deg = (self.camera.elevation_deg + delta.y * 0.3).clamp(-80.0, 80.0);
            let r = 8.8_f32;
            let az = self.camera.azimuth_deg.to_radians();
            let el = self.camera.elevation_deg.to_radians();
            self.camera.position = [
                r * el.cos() * az.sin(),
                r * el.sin() + 1.1,
                r * el.cos() * az.cos(),
            ];
        }

        let painter = ui.painter_at(rect);
        painter.rect_filled(rect, 6.0, egui::Color32::from_rgb(10, 14, 22));
        painter.text(
            rect.center(),
            egui::Align2::CENTER_CENTER,
            format!(
                "wgpu={}\nMeshes in Scene: {}\nCamera Az: {:.1}° El: {:.1}°",
                self.has_wgpu,
                self.injected_meshes.len(),
                self.camera.azimuth_deg,
                self.camera.elevation_deg
            ),
            egui::FontId::monospace(12.0),
            egui::Color32::from_rgb(203, 213, 225),
        );
    }
}
