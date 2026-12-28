//! Hybrid 2D-in-3D stylized rendering, Control Rig material curves, and
//! photo-adventure scrapbook module inspired by Bluey's Happy Snaps (Gameloft Brisbane).

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum ToonPalettePreset {
    SunnyBrisbane,
    BackyardPastel,
    GoldenHour,
    InkSketch,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum CharacterPosePreset {
    Idle,
    HappyWave,
    PhotoPose,
    Jump,
}

/// Constant screen-space thickness inverse-hull outline shader parameters.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OutlineShaderParams {
    pub enabled: bool,
    pub pixel_thickness: f32,
    pub ink_color_hex: String,
    pub cel_bands: u8,
    pub sdf_softness: f32,
}

impl Default for OutlineShaderParams {
    fn default() -> Self {
        Self {
            enabled: true,
            pixel_thickness: 2.8,
            ink_color_hex: "#27233a".into(),
            cel_bands: 3,
            sdf_softness: 0.08,
        }
    }
}

impl OutlineShaderParams {
    /// Computes world-space vertex extrusion required to preserve constant
    /// screen-space ink thickness regardless of camera distance.
    pub fn compute_world_extrusion(&self, distance_m: f32, fov_deg: f32, viewport_h_px: f32) -> f32 {
        if !self.enabled {
            return 0.0;
        }
        let half_fov_rad = (fov_deg.clamp(15.0, 120.0) * 0.5).to_radians();
        let world_height_at_dist = 2.0 * distance_m.max(0.1) * half_fov_rad.tan();
        let units_per_px = world_height_at_dist / viewport_h_px.max(1.0);
        (self.pixel_thickness.clamp(0.5, 8.0) * units_per_px).clamp(0.005, 0.25)
    }
}

/// Control Rig parameters that drive material/shader curves directly for WYSIWYG Sequencer preview.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ControlRigMaterialCurves {
    pub pose: CharacterPosePreset,
    pub blink: f32,
    pub smile: f32,
    pub blush: f32,
    pub ear_tilt_deg: f32,
    pub squash_stretch: f32,
    pub arm_wave: f32,
    pub billboard_face_cam: bool,
}

impl Default for ControlRigMaterialCurves {
    fn default() -> Self {
        Self {
            pose: CharacterPosePreset::HappyWave,
            blink: 0.0,
            smile: 0.85,
            blush: 0.35,
            ear_tilt_deg: 8.0,
            squash_stretch: 1.0,
            arm_wave: 0.65,
            billboard_face_cam: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScrapbookSnapRecord {
    pub id: String,
    pub caption: String,
    pub sticker: String,
    pub palette: ToonPalettePreset,
    pub fov_deg: f32,
    pub subject_framed_score: f32,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StylizedSnapSession {
    pub palette: ToonPalettePreset,
    pub outline: OutlineShaderParams,
    pub rig: ControlRigMaterialCurves,
    pub snaps: Vec<ScrapbookSnapRecord>,
}

impl Default for StylizedSnapSession {
    fn default() -> Self {
        Self {
            palette: ToonPalettePreset::SunnyBrisbane,
            outline: OutlineShaderParams::default(),
            rig: ControlRigMaterialCurves::default(),
            snaps: Vec::new(),
        }
    }
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum PropShape {
    Sphere,
    Cube,
    Octahedron,
    Torus,
    Cone,
    Cylinder,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InteractiveProp {
    pub id: String,
    pub label: String,
    pub shape: PropShape,
    pub color_hex: String,
    pub scale: f32,
    pub position: [f32; 3],
    pub velocity: [f32; 3],
    pub collectible: bool,
    pub bouncy: bool,
    pub interactions: u32,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum CharacterGoalKind {
    Auto,
    SeekBall,
    CollectGems,
    GreetFriend,
    InspectProp,
    RestAtTree,
    PlayTag,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AutonomousAgentState {
    pub id: String,
    pub name: String,
    pub coat_hex: String,
    pub accent_hex: String,
    pub role_goal: CharacterGoalKind,
    pub active_goal: CharacterGoalKind,
    pub mood: f32,
    pub energy: f32,
    pub score: u32,
    pub position: [f32; 3],
    pub yaw_rad: f32,
    pub target_prop_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CartoonWorldSim {
    pub agents: Vec<AutonomousAgentState>,
    pub props: Vec<InteractiveProp>,
    pub yard_radius: f32,
}

impl CartoonWorldSim {
    /// Steps autonomous steering, prop kicking/bouncing, gem collecting, and energy recovery.
    pub fn step(&mut self, dt: f32) {
        let clamped_dt = dt.clamp(0.0, 0.05);

        // Move and bounce dynamic props inside yard radius
        for prop in &mut self.props {
            prop.position[0] += prop.velocity[0] * clamped_dt;
            prop.position[2] += prop.velocity[2] * clamped_dt;
            prop.velocity[0] *= 0.94;
            prop.velocity[2] *= 0.94;

            let dist = (prop.position[0] * prop.position[0] + prop.position[2] * prop.position[2]).sqrt();
            if dist > self.yard_radius {
                let nx = prop.position[0] / dist.max(1e-4);
                let nz = prop.position[2] / dist.max(1e-4);
                prop.position[0] = nx * self.yard_radius;
                prop.position[2] = nz * self.yard_radius;
                prop.velocity[0] = -prop.velocity[0] * 0.72;
                prop.velocity[2] = -prop.velocity[2] * 0.72;
            }
        }

        // Evaluate goal-driven steering for each cartoon agent
        let prop_snapshot = self.props.clone();
        for agent in &mut self.agents {
            let desired_goal = match agent.role_goal {
                CharacterGoalKind::Auto => {
                    if agent.energy < 0.22 {
                        CharacterGoalKind::RestAtTree
                    } else if prop_snapshot.iter().any(|p| p.collectible) {
                        CharacterGoalKind::CollectGems
                    } else if prop_snapshot.iter().any(|p| p.bouncy) {
                        CharacterGoalKind::SeekBall
                    } else {
                        CharacterGoalKind::InspectProp
                    }
                }
                explicit => explicit,
            };
            agent.active_goal = desired_goal;

            let target_pos = match desired_goal {
                CharacterGoalKind::RestAtTree => [-2.8_f32, 0.0, -2.0],
                CharacterGoalKind::CollectGems => prop_snapshot
                    .iter()
                    .find(|p| p.collectible)
                    .map(|p| p.position)
                    .unwrap_or([0.0, 0.0, 0.0]),
                CharacterGoalKind::SeekBall => prop_snapshot
                    .iter()
                    .find(|p| p.bouncy)
                    .map(|p| p.position)
                    .unwrap_or([0.0, 0.0, 0.0]),
                _ => prop_snapshot
                    .first()
                    .map(|p| p.position)
                    .unwrap_or([0.0, 0.0, 0.0]),
            };

            let dx = target_pos[0] - agent.position[0];
            let dz = target_pos[2] - agent.position[2];
            let dist = (dx * dx + dz * dz).sqrt();
            if dist > 0.35 {
                let speed = if desired_goal == CharacterGoalKind::RestAtTree { 1.1 } else { 1.9 };
                agent.position[0] += (dx / dist) * speed * clamped_dt;
                agent.position[2] += (dz / dist) * speed * clamped_dt;
                agent.yaw_rad = dx.atan2(dz);
                agent.energy = (agent.energy - 0.02 * clamped_dt).max(0.05);
            } else if desired_goal == CharacterGoalKind::RestAtTree {
                agent.energy = (agent.energy + 0.16 * clamped_dt).min(1.0);
                agent.mood = (agent.mood + 0.08 * clamped_dt).min(1.0);
            } else {
                agent.score += 1;
                agent.mood = (agent.mood + 0.12).min(1.0);
            }
        }
    }
}

