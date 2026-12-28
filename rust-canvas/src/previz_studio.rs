//! Native Rust 3D Previz & Graybox Director module implementing the
//! "The Easiest Way to Make 3D Previz for AI Movies (Without Opening Blender)" workflow.
//!
//! Covers:
//! 1. Color-coded graybox actors (with orientation visors) & simplified set props
//! 2. Director camera choreography presets (orbit, dolly, crane, tracking, drone dive, OTS)
//! 3. Multi-pass render hints (Color-Coded Graybox, Clay, Depth Pass, Semantic ID Mask)
//! 4. Shot timing, lens focal length, aspect matte & AI video motion prompt generation.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PrevizObjectKind {
    Actor,
    Wall,
    Pillar,
    Table,
    Archway,
    Vehicle,
    Tree,
    Stairs,
    Platform,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum CameraMovePreset {
    Orbit360,
    DollyPushIn,
    CraneReveal,
    TrackingFollow,
    AerialDive,
    OverTheShoulder,
    WhipPan,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PrevizPassMode {
    ColorCodedGraybox,
    NeutralClay,
    DepthPass,
    SemanticIdMask,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum AspectMatte {
    Widescreen16x9,
    Anamorphic239,
    Vertical9x16,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PrevizEntity {
    pub id: String,
    pub label: String,
    pub kind: PrevizObjectKind,
    pub color_hex: String,
    pub start_pos: [f32; 3],
    pub end_pos: [f32; 3],
    pub rotation_deg: f32,
    pub scale: [f32; 3],
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CameraKeyframe {
    pub time_sec: f32,
    pub position: [f32; 3],
    pub target: [f32; 3],
    pub focal_mm: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PrevizShotSpec {
    pub shot_name: String,
    pub duration_sec: f32,
    pub fps: u32,
    pub focal_mm: f32,
    pub aspect: AspectMatte,
    pub pass_mode: PrevizPassMode,
    pub camera_move: CameraMovePreset,
    pub entities: Vec<PrevizEntity>,
    pub keyframes: Vec<CameraKeyframe>,
}

/// Converts standard 35mm full-frame focal length (mm) into vertical FOV degrees.
pub fn focal_mm_to_fov_deg(focal_mm: f32) -> f32 {
    let clamped = focal_mm.max(12.0).min(150.0);
    let sensor_h = 24.0_f32; // full-frame 36x24mm
    (2.0 * (sensor_h / (2.0 * clamped)).atan()).to_degrees()
}

/// Smooth ease-in-out curve for cinematic camera velocity matching professional rigs.
pub fn ease_in_out_cubic(t: f32) -> f32 {
    let x = t.clamp(0.0, 1.0);
    if x < 0.5 {
        4.0 * x * x * x
    } else {
        1.0 - ((-2.0 * x + 2.0).powi(3)) * 0.5
    }
}

/// Evaluates camera position & look-at target at normalized shot time `t` in `[0, 1]`.
pub fn evaluate_camera_move(
    preset: CameraMovePreset,
    t_raw: f32,
    subject_pos: [f32; 3],
) -> ([f32; 3], [f32; 3]) {
    let t = ease_in_out_cubic(t_raw);
    let sx = subject_pos[0];
    let sy = subject_pos[1];
    let sz = subject_pos[2];

    match preset {
        CameraMovePreset::Orbit360 => {
            let ang = t * std::f32::consts::TAU;
            ([sx + ang.sin() * 11.5, sy + 4.0, sz + ang.cos() * 11.5], [sx, sy + 1.3, sz])
        }
        CameraMovePreset::DollyPushIn => {
            let z = 14.0 - t * 8.5;
            ([sx + 1.2 * (1.0 - t), sy + 2.3 - t * 0.6, sz + z], [sx, sy + 1.4, sz])
        }
        CameraMovePreset::CraneReveal => {
            let y = 1.4 + t * 9.5;
            let z = 7.5 + t * 7.0;
            ([sx + 2.0 * t, y, sz + z], [sx, sy + 1.2 + t * 0.8, sz])
        }
        CameraMovePreset::TrackingFollow => {
            ([sx - 4.8, sy + 2.6, sz + 7.2], [sx, sy + 1.3, sz])
        }
        CameraMovePreset::AerialDive => {
            let y = 15.0 - t * 12.2;
            let z = 16.0 - t * 10.5;
            ([sx + (1.0 - t) * 4.5, y, sz + z], [sx, sy + 1.3, sz])
        }
        CameraMovePreset::OverTheShoulder => {
            ([sx - 1.4 + t * 0.6, sy + 2.0, sz + 3.8 - t * 0.8], [sx + 1.8, sy + 1.5, sz - 4.0])
        }
        CameraMovePreset::WhipPan => {
            let x = -11.0 + t * 22.0;
            ([x * 0.55, sy + 2.5, sz + 9.2], [x * 0.35, sy + 1.4, sz - 2.0])
        }
    }
}

/// Generates a structured prompt describing the shot, lens, camera move, and semantic actor colors
/// for direct use inside AI video models (Seedance, Kling, Veo, Sora).
pub fn build_ai_video_prompt(shot: &PrevizShotSpec) -> String {
    let move_desc = match shot.camera_move {
        CameraMovePreset::Orbit360 => "smooth 360-degree orbital tracking shot",
        CameraMovePreset::DollyPushIn => "cinematic slow dolly push-in",
        CameraMovePreset::CraneReveal => "dramatic low-to-high crane reveal shot",
        CameraMovePreset::TrackingFollow => "dynamic side-tracking follow shot",
        CameraMovePreset::AerialDive => "high-altitude aerial drone dive into close framing",
        CameraMovePreset::OverTheShoulder => "grounded over-the-shoulder dialogue framing",
        CameraMovePreset::WhipPan => "energetic lateral whip-pan motion shot",
    };

    let legend: Vec<String> = shot
        .entities
        .iter()
        .filter(|e| e.kind == PrevizObjectKind::Actor)
        .map(|e| format!("{} ({})", e.label, e.color_hex))
        .collect();

    format!(
        "Follow the exact 3D graybox previz camera choreography and timing ({:.1}s, {:.0}mm lens, {}): {}. Preserve blocking and orientation for actors: {}. Replace simple colored block geometry with photorealistic cinematic characters, volumetric lighting, and cohesive environment textures.",
        shot.duration_sec,
        shot.focal_mm,
        format!("{:?}", shot.aspect),
        move_desc,
        if legend.is_empty() { "scene hero".to_string() } else { legend.join(", ") }
    )
}
