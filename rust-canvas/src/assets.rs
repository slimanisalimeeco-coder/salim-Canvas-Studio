use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum AssetKind {
    StaticMesh,
    MaterialInstance,
    Texture2D,
    GaussianSplat,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub enum PoseMode {
    Original,
    APose,
    TPose,
    MultiAngleTurnaround,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct MeshPart {
    pub name: String,
    pub material_id: String,
    pub position: [f32; 3],
    pub scale: [f32; 3],
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct StaticMeshAsset {
    pub id: Uuid,
    pub name: String,
    pub kind: AssetKind,
    pub triangle_count: u32,
    pub background_cleaned: bool,
    pub pose_mode: PoseMode,
    pub parts: Vec<MeshPart>,
    pub roughness: f32,
    pub metalness: f32,
}

impl StaticMeshAsset {
    pub fn export_wavefront_obj(&self) -> String {
        let mut out = format!("# RustCanvas Export: {}\n# Tris Budget: {}\n", self.name, self.triangle_count);
        let mut v_offset = 1usize;
        for part in &self.parts {
            out.push_str(&format!("o {}\nusemtl {}\n", part.name, part.material_id));
            let [px, py, pz] = part.position;
            let [sx, sy, sz] = part.scale;
            let hx = sx * 0.5;
            let hy = sy * 0.5;
            let hz = sz * 0.5;
            let verts = [
                [px - hx, py - hy, pz + hz],
                [px + hx, py - hy, pz + hz],
                [px + hx, py + hy, pz + hz],
                [px - hx, py + hy, pz + hz],
                [px - hx, py - hy, pz - hz],
                [px + hx, py - hy, pz - hz],
                [px + hx, py + hy, pz - hz],
                [px - hx, py + hy, pz - hz],
            ];
            for v in verts {
                out.push_str(&format!("v {:.4} {:.4} {:.4}\n", v[0], v[1], v[2]));
            }
            let faces = [
                [0, 1, 2], [0, 2, 3], [1, 5, 6], [1, 6, 2],
                [5, 4, 7], [5, 7, 6], [4, 0, 3], [4, 3, 7],
                [3, 2, 6], [3, 6, 7], [4, 5, 1], [4, 1, 0],
            ];
            for f in faces {
                out.push_str(&format!("f {} {} {}\n", v_offset + f[0], v_offset + f[1], v_offset + f[2]));
            }
            v_offset += 8;
        }
        out
    }
}

pub struct AssetLibrary {
    pub items: Vec<StaticMeshAsset>,
}

impl AssetLibrary {
    pub fn default_library() -> Self {
        Self {
            items: vec![
                StaticMeshAsset {
                    id: Uuid::new_v4(),
                    name: "SM_ObsidianMonolith_LOD0".into(),
                    kind: AssetKind::StaticMesh,
                    triangle_count: 4_200,
                    background_cleaned: true,
                    pose_mode: PoseMode::Original,
                    parts: vec![MeshPart {
                        name: "MonolithCore".into(),
                        material_id: "MI_Obsidian".into(),
                        position: [0.0, 1.5, 0.0],
                        scale: [1.2, 3.0, 1.2],
                    }],
                    roughness: 0.28,
                    metalness: 0.78,
                },
                StaticMeshAsset {
                    id: Uuid::new_v4(),
                    name: "MI_VolcanicBasalt_Gold".into(),
                    kind: AssetKind::MaterialInstance,
                    triangle_count: 1_280,
                    background_cleaned: true,
                    pose_mode: PoseMode::Original,
                    parts: Vec::new(),
                    roughness: 0.42,
                    metalness: 0.35,
                },
                StaticMeshAsset {
                    id: Uuid::new_v4(),
                    name: "GS_AtriumLightShafts".into(),
                    kind: AssetKind::GaussianSplat,
                    triangle_count: 18_400,
                    background_cleaned: true,
                    pose_mode: PoseMode::MultiAngleTurnaround,
                    parts: Vec::new(),
                    roughness: 0.15,
                    metalness: 0.0,
                },
            ],
        }
    }

    pub fn find_mesh(&self, id: Uuid) -> Option<&StaticMeshAsset> {
        self.items.iter().find(|item| item.id == id)
    }

    pub fn render_ui(&mut self, ui: &mut egui::Ui) -> Option<Uuid> {
        ui.heading("Project Assets");
        ui.separator();
        let mut clicked = None;
        for item in &self.items {
            ui.group(|ui| {
                ui.label(&item.name);
                ui.label(format!("{} tris · Cleaned: {}", item.triangle_count, item.background_cleaned));
                if ui.button("Inject into 3D Scene").clicked() {
                    clicked = Some(item.id);
                }
            });
        }
        clicked
    }
}
