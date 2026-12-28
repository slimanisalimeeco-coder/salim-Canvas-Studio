//! UE 5.8 MegaLights stochastic direct lighting solver in Rust.
//! Models importance sampling, energy-based light culling, attenuation budgeting,
//! Light Complexity diagnostics, shadow method selection, and light channels.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum MegaLightsShadowMethod {
    RayTracing,
    VirtualShadowMaps,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum MegaLightsViewMode {
    Lit,
    LightComplexity,
    SampleVisualization,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum LocalLightKind {
    Point,
    Spot,
    RectArea,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MegaLightInstance {
    pub id: String,
    pub label: String,
    pub kind: LocalLightKind,
    pub position: [f32; 3],
    pub color_hex: String,
    pub intensity: f32,
    pub attenuation_radius: f32,
    pub allow_megalights: bool,
    pub light_channel: u8,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MegaLightsConfig {
    pub allowed: bool,
    pub shadow_method: MegaLightsShadowMethod,
    pub view_mode: MegaLightsViewMode,
    pub downsample_half_res: bool,
    pub samples_per_pixel: u8,
    pub culling_threshold: f32,
    pub denoiser_enabled: bool,
    pub exclude_directional_sun: bool,
}

impl Default for MegaLightsConfig {
    fn default() -> Self {
        Self {
            allowed: true,
            shadow_method: MegaLightsShadowMethod::RayTracing,
            view_mode: MegaLightsViewMode::Lit,
            downsample_half_res: true,
            samples_per_pixel: 4,
            culling_threshold: 0.08,
            denoiser_enabled: true,
            exclude_directional_sun: true,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MegaLightsMetrics {
    pub total_lights: usize,
    pub active_megalights: usize,
    pub culled_lights: usize,
    pub avg_overlap: f32,
    pub estimated_gpu_ms: f32,
    pub deferred_baseline_ms: f32,
}

pub struct MegaLightsSolver;

impl MegaLightsSolver {
    /// Counts how many local lights overlap a 3D world-space sample point.
    pub fn evaluate_point_complexity(lights: &[MegaLightInstance], point: [f32; 3]) -> usize {
        lights
            .iter()
            .filter(|l| {
                if !l.allow_megalights {
                    return false;
                }
                let dx = point[0] - l.position[0];
                let dy = point[1] - l.position[1];
                let dz = point[2] - l.position[2];
                let dist_sq = dx * dx + dy * dy + dz * dz;
                dist_sq <= l.attenuation_radius * l.attenuation_radius
            })
            .count()
    }

    /// Computes energy-based importance weights and culls weak contributions below threshold.
    pub fn importance_cull(
        lights: &[MegaLightInstance],
        point: [f32; 3],
        cfg: &MegaLightsConfig,
    ) -> (Vec<(String, f32)>, usize) {
        let mut kept = Vec::new();
        let mut culled = 0usize;

        for l in lights {
            if !l.allow_megalights {
                culled += 1;
                continue;
            }
            let dx = point[0] - l.position[0];
            let dy = point[1] - l.position[1];
            let dz = point[2] - l.position[2];
            let dist_sq = (dx * dx + dy * dy + dz * dz).max(0.25);
            if dist_sq > l.attenuation_radius * l.attenuation_radius {
                culled += 1;
                continue;
            }
            let falloff = 1.0 - (dist_sq.sqrt() / l.attenuation_radius.max(0.1));
            let weight = (l.intensity * falloff * falloff) / dist_sq;
            if weight < cfg.culling_threshold {
                culled += 1;
            } else {
                kept.push((l.id.clone(), weight));
            }
        }

        kept.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));
        kept.truncate(cfg.samples_per_pixel.max(1) as usize);
        (kept, culled)
    }

    /// Estimates single-pass stochastic MegaLights frame cost vs. traditional deferred lighting.
    pub fn estimate_metrics(lights: &[MegaLightInstance], cfg: &MegaLightsConfig) -> MegaLightsMetrics {
        let total = lights.len();
        let active = lights.iter().filter(|l| l.allow_megalights).count();
        let (_, culled) = Self::importance_cull(lights, [0.0, 1.0, 0.0], cfg);
        let sample_factor = cfg.samples_per_pixel as f32 / 4.0;
        let res_scale = if cfg.downsample_half_res { 0.42 } else { 1.0 };
        let shadow_mult = match cfg.shadow_method {
            MegaLightsShadowMethod::RayTracing => 1.0,
            MegaLightsShadowMethod::VirtualShadowMaps => 1.32,
        };
        let denoise_ms = if cfg.denoiser_enabled { 0.55 } else { 0.0 };

        let mega_ms = if cfg.allowed {
            (0.95 + sample_factor * 1.15 * res_scale + (active as f32 * 0.008)) * shadow_mult + denoise_ms
        } else {
            0.8 + active as f32 * 0.085
        };
        let deferred_ms = 0.8 + active as f32 * 0.085;

        MegaLightsMetrics {
            total_lights: total,
            active_megalights: active,
            culled_lights: culled,
            avg_overlap: (active as f32 * 0.34).min(32.0),
            estimated_gpu_ms: (mega_ms * 100.0).round() / 100.0,
            deferred_baseline_ms: (deferred_ms * 100.0).round() / 100.0,
        }
    }
}
