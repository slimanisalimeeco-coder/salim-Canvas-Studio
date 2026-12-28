use chrono::{DateTime, Utc};
use glam::Vec3;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use uuid::Uuid;

use crate::assets::AssetLibrary;
use crate::graph::GenerationGraph;

// ---------------------------------------------------------------------------
// 1. Dynamic Wind & Foliage Impulse Physics (UE 5.9 Feature Highlights)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WindImpulse {
    pub origin: Vec3,
    pub strength: f32,
    pub radius: f32,
    pub age_sec: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DynamicWindField {
    pub enabled: bool,
    pub direction_deg: f32,
    pub gust_strength: f32,
    pub drag: f32,
    pub time_sec: f32,
    pub impulses: Vec<WindImpulse>,
}

impl Default for DynamicWindField {
    fn default() -> Self {
        Self {
            enabled: true,
            direction_deg: 35.0,
            gust_strength: 0.65,
            drag: 0.25,
            time_sec: 0.0,
            impulses: Vec::new(),
        }
    }
}

impl DynamicWindField {
    pub fn trigger_blast(&mut self, origin: Vec3, strength: f32, radius: f32) {
        self.impulses.push(WindImpulse {
            origin,
            strength,
            radius,
            age_sec: 0.0,
        });
    }

    pub fn step(&mut self, dt: f32) {
        self.time_sec += dt;
        for imp in &mut self.impulses {
            imp.age_sec += dt;
        }
        self.impulses.retain(|imp| imp.age_sec < 2.2);
    }

    pub fn sample_bend(&self, world_pos: Vec3) -> Vec3 {
        if !self.enabled {
            return Vec3::ZERO;
        }
        let rad = self.direction_deg.to_radians();
        let dir = Vec3::new(rad.sin(), 0.0, rad.cos());
        let wave = (self.time_sec * 1.9 + world_pos.x * 0.45 + world_pos.z * 0.35).sin();
        let gust = (self.gust_strength * (0.55 + 0.45 * wave)) * (1.0 - self.drag * 0.35);
        let mut force = dir * gust;

        for imp in &self.impulses {
            let delta = world_pos - imp.origin;
            let dist = delta.length().max(0.05);
            let wave_front = imp.age_sec * 6.5;
            let falloff = (-(dist - wave_front).abs() * 0.9).exp()
                * (1.0 - imp.age_sec / 2.2).max(0.0);
            if dist < imp.radius {
                force += (delta / dist) * (imp.strength * falloff);
            }
        }
        force
    }
}

// ---------------------------------------------------------------------------
// 2. Nanite Culling & Lumen World Cache Profiler
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum NaniteCullMode {
    SimpleInstances,
    ComplexHierarchical,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PerfSnapshot {
    pub fps: f32,
    pub frame_ms: f32,
    pub draw_calls: u32,
    pub total_instances: u32,
    pub culled_instances: u32,
    pub cull_mode: NaniteCullMode,
    pub lumen_world_cache: bool,
    pub megalights_enabled: bool,
}

impl Default for PerfSnapshot {
    fn default() -> Self {
        Self {
            fps: 60.0,
            frame_ms: 16.6,
            draw_calls: 14,
            total_instances: 280,
            culled_instances: 96,
            cull_mode: NaniteCullMode::ComplexHierarchical,
            lumen_world_cache: true,
            megalights_enabled: true,
        }
    }
}

// ---------------------------------------------------------------------------
// 3. Lore Native Version Control (Snapshots, Branches & Diff)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoreCommit {
    pub id: Uuid,
    pub branch: String,
    pub author: String,
    pub message: String,
    pub timestamp: DateTime<Utc>,
    pub node_count: usize,
    pub edge_count: usize,
    pub asset_count: usize,
    pub graph_json: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LoreDiffSummary {
    pub added_nodes: usize,
    pub removed_nodes: usize,
    pub edge_delta: isize,
}

#[derive(Debug, Default, Serialize, Deserialize)]
pub struct LoreVersionControl {
    pub current_branch: String,
    pub branches: Vec<String>,
    pub commits: Vec<LoreCommit>,
    pub head_commit_id: Option<Uuid>,
}

impl LoreVersionControl {
    pub fn init(graph: &GenerationGraph, assets: &AssetLibrary) -> Self {
        let mut vc = Self {
            current_branch: "main".into(),
            branches: vec!["main".into()],
            commits: Vec::new(),
            head_commit_id: None,
        };
        vc.commit("Artist", "Initial Unreal Canvas scene snapshot", graph, assets);
        vc
    }

    pub fn create_branch(&mut self, name: impl Into<String>) {
        let branch = name.into();
        if !self.branches.contains(&branch) {
            self.branches.push(branch.clone());
        }
        self.current_branch = branch;
    }

    pub fn commit(
        &mut self,
        author: impl Into<String>,
        message: impl Into<String>,
        graph: &GenerationGraph,
        assets: &AssetLibrary,
    ) -> Uuid {
        let id = Uuid::new_v4();
        let graph_json = serde_json::to_string(graph).unwrap_or_default();
        self.commits.insert(
            0,
            LoreCommit {
                id,
                branch: self.current_branch.clone(),
                author: author.into(),
                message: message.into(),
                timestamp: Utc::now(),
                node_count: graph.nodes.len(),
                edge_count: graph.edges.len(),
                asset_count: assets.assets.len(),
                graph_json,
            },
        );
        self.head_commit_id = Some(id);
        id
    }

    pub fn diff_against(&self, commit_id: Uuid, current: &GenerationGraph) -> Option<LoreDiffSummary> {
        let target = self.commits.iter().find(|c| c.id == commit_id)?;
        let prev: GenerationGraph = serde_json::from_str(&target.graph_json).ok()?;
        let added = current.nodes.keys().filter(|k| !prev.nodes.contains_key(*k)).count();
        let removed = prev.nodes.keys().filter(|k| !current.nodes.contains_key(*k)).count();
        let edge_delta = current.edges.len() as isize - prev.edges.len() as isize;
        Some(LoreDiffSummary {
            added_nodes: added,
            removed_nodes: removed,
            edge_delta,
        })
    }

    pub fn checkout(&mut self, commit_id: Uuid) -> Option<GenerationGraph> {
        let target = self.commits.iter().find(|c| c.id == commit_id)?;
        let restored: GenerationGraph = serde_json::from_str(&target.graph_json).ok()?;
        self.head_commit_id = Some(commit_id);
        self.current_branch = target.branch.clone();
        Some(restored)
    }
}

// ---------------------------------------------------------------------------
// 4. Web Target Platform Packager (WebAssembly + WebGPU)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WebGpuExportConfig {
    pub app_title: String,
    pub target_triple: String,
    pub renderer_backend: String,
    pub enable_mobile_deferred: bool,
    pub optimize_size: bool,
}

impl Default for WebGpuExportConfig {
    fn default() -> Self {
        Self {
            app_title: "RustCanvas WebGPU Build".into(),
            target_triple: "wasm32-unknown-unknown".into(),
            renderer_backend: "WebGPU (wgpu::Backends::BROWSER_WEBGPU)".into(),
            enable_mobile_deferred: true,
            optimize_size: true,
        }
    }
}

impl WebGpuExportConfig {
    pub fn build_command(&self) -> String {
        let profile = if self.optimize_size { "--release" } else { "" };
        format!(
            "cargo build --target {} {} --features webgpu",
            self.target_triple, profile
        )
    }
}

// ---------------------------------------------------------------------------
// 5. Automation Scripting Registry (Python/UE5.9 Style Editor API)
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScriptActionLog {
    pub command: String,
    pub status: String,
    pub timestamp: DateTime<Utc>,
}

#[derive(Debug, Default)]
pub struct EditorScriptEngine {
    pub bindings: HashMap<String, String>,
    pub history: Vec<ScriptActionLog>,
}

impl EditorScriptEngine {
    pub fn with_ue59_bindings() -> Self {
        let mut bindings = HashMap::new();
        bindings.insert("canvas.auto_layout()".into(), "Arrange Generation Graph columns".into());
        bindings.insert("viewport.wind_blast(strength)".into(), "Trigger Dynamic Wind impulse".into());
        bindings.insert("viewport.set_nanite(mode)".into(), "Toggle simple/complex instance culling".into());
        bindings.insert("lore.commit(message)".into(), "Record versioned scene snapshot".into());
        bindings.insert("mcp.run(tool_name)".into(), "Invoke loopback Unreal MCP tool".into());
        Self {
            bindings,
            history: Vec::new(),
        }
    }

    pub fn record(&mut self, command: impl Into<String>, status: impl Into<String>) {
        self.history.push(ScriptActionLog {
            command: command.into(),
            status: status.into(),
            timestamp: Utc::now(),
        });
    }
}
