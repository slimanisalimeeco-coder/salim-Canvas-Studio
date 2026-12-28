//! Native Rust Stickman & Motion Graphics Studio module.
//!
//! Covers:
//! 1. Articulated stickman skeleton rig (head, torso, elbows, wrists, knees, ankles)
//! 2. Procedural animation action solvers (idle, walk, run, jump, wave, kick, hero landing, dance)
//! 3. Kinetic motion graphics layers (titles, lower-thirds, speed lines, shockwaves, chroma green screen)
//! 4. Shot aspect ratio, camera move specs & deterministic JSON project serialization.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum StickmanAction {
    Idle,
    Walk,
    Run,
    Jump,
    Wave,
    Kick,
    HeroLanding,
    Dance,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum HeadStyle {
    Classic,
    HeroVisor,
    NinjaBand,
    Cap,
    Crown,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum TitleAnimation {
    SlideUp,
    PopBounce,
    Typewriter,
    NeonGlitch,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum BackgroundTheme {
    DarkNeon,
    Whiteboard,
    Chalkboard,
    Sunset,
    CyberGrid,
    GreenScreen,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StickmanActorSpec {
    pub id: String,
    pub name: String,
    pub color: String,
    pub stroke_width: f32,
    pub scale: f32,
    pub start_x: f32,
    pub end_x: f32,
    pub base_y: f32,
    pub facing_right: bool,
    pub action: StickmanAction,
    pub head_style: HeadStyle,
    pub glow: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MotionTextSpec {
    pub enabled: bool,
    pub headline: String,
    pub subtitle: String,
    pub accent_color: String,
    pub animation: TitleAnimation,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StickmanSceneSpec {
    pub title: String,
    pub duration_sec: f32,
    pub fps: u32,
    pub aspect: String,
    pub background: BackgroundTheme,
    pub speed_lines: bool,
    pub shockwave_fx: bool,
    pub slash_arc_fx: bool,
    pub particles_fx: bool,
    pub onion_skin: bool,
    pub motion_text: MotionTextSpec,
    pub actors: Vec<StickmanActorSpec>,
}

/// Evaluates horizontal position and bounce height of an actor at normalized shot time `t` in `[0, 1]`.
pub fn sample_actor_root(actor: &StickmanActorSpec, t: f32, duration_sec: f32) -> (f32, f32) {
    let clamped = t.clamp(0.0, 1.0);
    let x = actor.start_x + (actor.end_x - actor.start_x) * clamped;
    let phase = clamped * duration_sec * std::f32::consts::TAU;
    let bounce = match actor.action {
        StickmanAction::Jump => (clamped * std::f32::consts::PI).sin().max(0.0) * 110.0,
        StickmanAction::Run => (phase * 2.2).sin().abs() * 20.0,
        StickmanAction::Walk => (phase * 1.2).sin().abs() * 8.0,
        StickmanAction::Dance => (phase * 1.8).sin().abs() * 14.0,
        _ => 0.0,
    };
    (x, actor.base_y - bounce)
}
