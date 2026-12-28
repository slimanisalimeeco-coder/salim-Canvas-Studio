//! UE 5.8 Mesh Terrain & Mesh Partition plugin implementation in Rust.
//! Replaces 2.5D heightfield landscapes with true volumetric 3D signed-distance
//! triangle meshes supporting caves, tunnels, overhangs, arches, and floating islands.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum TerrainBasePreset {
    CaveMonolith,
    FloatingIsland,
    CanyonArch,
    CliffOverhang,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum BooleanOp {
    Union,
    Subtract,
    Intersect,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ModifierKind {
    Noise {
        amplitude: f32,
        frequency: f32,
        octaves: u8,
    },
    BooleanSphere {
        op: BooleanOp,
        center: [f32; 3],
        radius: f32,
        smoothness: f32,
    },
    BooleanTunnel {
        op: BooleanOp,
        start: [f32; 3],
        end: [f32; 3],
        radius: f32,
    },
    SplineCarve {
        depth: f32,
        width: f32,
        curvature: f32,
    },
    SculptBrush {
        op: BooleanOp,
        center: [f32; 3],
        radius: f32,
        strength: f32,
    },
    Remesh {
        target_resolution: u32,
    },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TerrainModifier {
    pub id: String,
    pub label: String,
    pub enabled: bool,
    pub kind: ModifierKind,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WeightChannel {
    pub name: String,
    pub color_hex: String,
    pub roughness: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MeshPartitionDefinition {
    pub name: String,
    pub base_preset: TerrainBasePreset,
    pub base_resolution: u32,
    pub section_grid: u32,
    pub compiled: bool,
    pub channels: Vec<WeightChannel>,
}

impl Default for MeshPartitionDefinition {
    fn default() -> Self {
        Self {
            name: "MPD_UE58_Volumetric".into(),
            base_preset: TerrainBasePreset::CaveMonolith,
            base_resolution: 26,
            section_grid: 2,
            compiled: false,
            channels: vec![
                WeightChannel {
                    name: "Grass".into(),
                    color_hex: "#3f7d58".into(),
                    roughness: 0.86,
                },
                WeightChannel {
                    name: "Rock".into(),
                    color_hex: "#64748b".into(),
                    roughness: 0.78,
                },
                WeightChannel {
                    name: "Sand".into(),
                    color_hex: "#c2a878".into(),
                    roughness: 0.90,
                },
                WeightChannel {
                    name: "MossOverhang".into(),
                    color_hex: "#2dd4bf".into(),
                    roughness: 0.74,
                },
            ],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CompiledSection {
    pub index_x: u32,
    pub index_z: u32,
    pub min_bounds: [f32; 3],
    pub max_bounds: [f32; 3],
    pub estimated_tris: u32,
    pub is_compiled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MeshTerrainStack {
    pub mpd: MeshPartitionDefinition,
    pub modifiers: Vec<TerrainModifier>,
}

impl MeshTerrainStack {
    pub fn default_cave_monolith() -> Self {
        Self {
            mpd: MeshPartitionDefinition::default(),
            modifiers: vec![
                TerrainModifier {
                    id: "mod-noise-1".into(),
                    label: "Mountain Crag Noise".into(),
                    enabled: true,
                    kind: ModifierKind::Noise {
                        amplitude: 0.36,
                        frequency: 0.92,
                        octaves: 3,
                    },
                },
                TerrainModifier {
                    id: "mod-tunnel-1".into(),
                    label: "Cave Tunnel Boolean".into(),
                    enabled: true,
                    kind: ModifierKind::BooleanTunnel {
                        op: BooleanOp::Subtract,
                        start: [-2.8, 0.75, 0.0],
                        end: [2.8, 0.65, 0.0],
                        radius: 0.95,
                    },
                },
                TerrainModifier {
                    id: "mod-spline-1".into(),
                    label: "Valley Spline Carve".into(),
                    enabled: true,
                    kind: ModifierKind::SplineCarve {
                        depth: 0.45,
                        width: 0.9,
                        curvature: 0.65,
                    },
                },
            ],
        }
    }

    pub fn effective_resolution(&self) -> u32 {
        let mut res = self.mpd.base_resolution;
        for m in &self.modifiers {
            if !m.enabled {
                continue;
            }
            if let ModifierKind::Remesh { target_resolution } = m.kind {
                res = target_resolution.clamp(14, 42);
            }
        }
        res
    }

    pub fn evaluate_sdf(&self, p: [f32; 3]) -> f32 {
        let mut d = base_preset_sdf(self.mpd.base_preset, p);
        for m in &self.modifiers {
            if !m.enabled {
                continue;
            }
            match &m.kind {
                ModifierKind::Noise {
                    amplitude,
                    frequency,
                    octaves,
                } => {
                    let n = pseudo_fbm(p[0] * frequency, p[1] * frequency, p[2] * frequency, *octaves);
                    d += n * amplitude;
                }
                ModifierKind::BooleanSphere {
                    op,
                    center,
                    radius,
                    smoothness,
                } => {
                    let dx = p[0] - center[0];
                    let dy = p[1] - center[1];
                    let dz = p[2] - center[2];
                    let s = (dx * dx + dy * dy + dz * dz).sqrt() - radius;
                    d = apply_bool(*op, d, s, *smoothness);
                }
                ModifierKind::BooleanTunnel {
                    op,
                    start,
                    end,
                    radius,
                } => {
                    let s = capsule_sdf(p, *start, *end, *radius);
                    d = apply_bool(*op, d, s, 0.22);
                }
                ModifierKind::SplineCarve {
                    depth,
                    width,
                    curvature,
                } => {
                    let spine_z = (p[0] * 0.75).sin() * curvature * 1.4;
                    let dist = (p[2] - spine_z).abs();
                    if dist < *width {
                        let falloff = 1.0 - dist / width;
                        d += falloff * depth * (1.0 - (p[1] * 0.2).clamp(-1.0, 1.0));
                    }
                }
                ModifierKind::SculptBrush {
                    op,
                    center,
                    radius,
                    strength,
                } => {
                    let dx = p[0] - center[0];
                    let dy = p[1] - center[1];
                    let dz = p[2] - center[2];
                    let s = (dx * dx + dy * dy + dz * dz).sqrt() - radius * strength.clamp(0.4, 1.8);
                    d = apply_bool(*op, d, s, 0.25);
                }
                ModifierKind::Remesh { .. } => {}
            }
        }
        d
    }

    pub fn sdf_gradient(&self, p: [f32; 3]) -> [f32; 3] {
        let e = 0.04;
        let gx = self.evaluate_sdf([p[0] + e, p[1], p[2]]) - self.evaluate_sdf([p[0] - e, p[1], p[2]]);
        let gy = self.evaluate_sdf([p[0], p[1] + e, p[2]]) - self.evaluate_sdf([p[0], p[1] - e, p[2]]);
        let gz = self.evaluate_sdf([p[0], p[1], p[2] + e]) - self.evaluate_sdf([p[0], p[1], p[2] - e]);
        let len = (gx * gx + gy * gy + gz * gz).sqrt().max(1e-5);
        [gx / len, gy / len, gz / len]
    }

    /// Computes normalized triplanar material weights: [Grass, Rock, Sand, MossOverhang].
    pub fn sample_triplanar_weights(&self, p: [f32; 3]) -> [f32; 4] {
        let n = self.sdf_gradient(p);
        let grass = ((n[1] - 0.35) * 2.2).clamp(0.0, 1.0);
        let overhang = ((-n[1] - 0.15) * 2.0).clamp(0.0, 1.0);
        let sand = ((0.55 - p[1]) * 1.1).clamp(0.0, 1.0) * (1.0 - overhang);
        let rock = (1.0 - grass * 0.85 - overhang * 0.7 - sand * 0.6).clamp(0.05, 1.0);
        let sum = (grass + rock + sand + overhang).max(1e-5);
        [grass / sum, rock / sum, sand / sum, overhang / sum]
    }

    pub fn build_sections(&self) -> Vec<CompiledSection> {
        let grid = self.mpd.section_grid.clamp(1, 4);
        let half = 3.2_f32;
        let step = (half * 2.0) / grid as f32;
        let res = self.effective_resolution();
        let est_per_section = ((res * res * 4) / (grid * grid)).max(120);
        let mut out = Vec::with_capacity((grid * grid) as usize);
        for iz in 0..grid {
            for ix in 0..grid {
                let min_x = -half + ix as f32 * step;
                let min_z = -half + iz as f32 * step;
                out.push(CompiledSection {
                    index_x: ix,
                    index_z: iz,
                    min_bounds: [min_x, -0.4, min_z],
                    max_bounds: [min_x + step, 2.8, min_z + step],
                    estimated_tris: est_per_section,
                    is_compiled: self.mpd.compiled,
                });
            }
        }
        out
    }

    pub fn move_modifier(&mut self, index: usize, delta: isize) {
        let target = index as isize + delta;
        if index < self.modifiers.len() && target >= 0 && (target as usize) < self.modifiers.len() {
            self.modifiers.swap(index, target as usize);
        }
    }

    pub fn toggle_modifier(&mut self, id: &str) {
        if let Some(m) = self.modifiers.iter_mut().find(|m| m.id == id) {
            m.enabled = !m.enabled;
        }
    }
}

fn base_preset_sdf(preset: TerrainBasePreset, p: [f32; 3]) -> f32 {
    match preset {
        TerrainBasePreset::CaveMonolith => {
            let rx = p[0].abs() - 2.35;
            let ry = (p[1] - 1.15).abs() - 1.35;
            let rz = p[2].abs() - 1.9;
            let ox = rx.max(0.0);
            let oy = ry.max(0.0);
            let oz = rz.max(0.0);
            (ox * ox + oy * oy + oz * oz).sqrt() + rx.max(ry.max(rz)).min(0.0) - 0.35
        }
        TerrainBasePreset::FloatingIsland => {
            let horiz = (p[0] * p[0] + p[2] * p[2]).sqrt();
            let top = p[1] - 1.65;
            let cone = horiz - ((p[1] + 0.5) * 0.92).max(0.0);
            top.max(cone)
        }
        TerrainBasePreset::CanyonArch => {
            let dx = p[0] / 2.6;
            let dy = (p[1] - 1.0) / 1.45;
            let dz = p[2] / 1.4;
            let body = (dx * dx + dy * dy + dz * dz).sqrt() - 1.0;
            let cut = ((p[1] - 0.4).powi(2) + (p[0] * 0.9).powi(2)).sqrt() - 0.95;
            body.max(-cut)
        }
        TerrainBasePreset::CliffOverhang => {
            let wall = p[2] - (-0.8 + (p[1] - 0.6).max(0.0) * 0.95);
            let floor = p[1] - 0.35;
            let cap = p[1] - 2.35;
            let side = p[0].abs() - 2.4;
            let back = -p[2] - 2.2;
            smin(wall.max(cap), floor, 0.25).max(side).max(back)
        }
    }
}

fn capsule_sdf(p: [f32; 3], a: [f32; 3], b: [f32; 3], r: f32) -> f32 {
    let pax = p[0] - a[0];
    let pay = p[1] - a[1];
    let paz = p[2] - a[2];
    let bax = b[0] - a[0];
    let bay = b[1] - a[1];
    let baz = b[2] - a[2];
    let h = ((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz).max(1e-5))
        .clamp(0.0, 1.0);
    let dx = pax - bax * h;
    let dy = pay - bay * h;
    let dz = paz - baz * h;
    (dx * dx + dy * dy + dz * dz).sqrt() - r
}

fn smin(a: f32, b: f32, k: f32) -> f32 {
    let h = (0.5 + 0.5 * (b - a) / k.max(0.01)).clamp(0.0, 1.0);
    b * (1.0 - h) + a * h - k * h * (1.0 - h)
}

fn apply_bool(op: BooleanOp, a: f32, b: f32, k: f32) -> f32 {
    match op {
        BooleanOp::Union => smin(a, b, k),
        BooleanOp::Subtract => (-smin(-a, b, k)).max(a),
        BooleanOp::Intersect => -smin(-a, -b, k),
    }
}

fn pseudo_fbm(x: f32, y: f32, z: f32, octaves: u8) -> f32 {
    let mut amp = 0.5_f32;
    let mut freq = 1.0_f32;
    let mut sum = 0.0_f32;
    for _ in 0..octaves.clamp(1, 5) {
        let wave = (x * freq).sin() * (y * freq * 1.13).cos() * (z * freq * 0.91).sin()
            + 0.45 * (x * freq * 0.7 + z * freq * 1.2).cos();
        sum += wave * amp;
        freq *= 2.02;
        amp *= 0.5;
    }
    sum
}
