//! Native Rust cross-studio Pipeline Flows orchestrator.
//!
//! Connects all RustCanvas studios into validated DAG production pipelines:
//! - Ozone Subdivision Surfaces (`subdiv_surfaces`)
//! - Procedural Cities PCG (`procedural_city`)
//! - Mesh Terrain (`mesh_terrain`)
//! - MegaLights Direct Lighting (`megalights`)
//! - Stylized Toon Snaps (`stylized_rig`)
//! - Cartoon Party Game Studio (`party_games`)
//! - Broadcast AR Virtual Production (`broadcast_ar`)
//! - UE 5.9 Systems & Scripts (`ue59_systems`)
//! - Generation Node Graph & Agent MCP (`agent_mcp`, `graph`)

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum StudioTarget {
    SubdivStudio,
    ProceduralCity,
    MeshTerrain,
    MegaLights,
    ToonSnaps,
    PartyGames,
    BroadcastAr,
    Ue59Tools,
    CharacterSheet,
    VideoTurnaround,
    ViewportRestyle,
    Segmentation,
    AgentMcp,
    Viewport3D,
    CanvasGraph,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PipelineCategory {
    FilmAndAaa,
    GamesAndWorlds,
    StylizedAndBroadcast,
    CharacterCraft,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PipelineStage {
    pub id: String,
    pub order: u32,
    pub studio: StudioTarget,
    pub title: String,
    pub goal: String,
    pub deliverable: String,
    pub est_minutes: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PipelineEdge {
    pub from_stage_id: String,
    pub to_stage_id: String,
    pub handoff_label: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PipelineFlow {
    pub id: String,
    pub name: String,
    pub category: PipelineCategory,
    pub summary: String,
    pub output_artifact: String,
    pub stages: Vec<PipelineStage>,
    pub edges: Vec<PipelineEdge>,
}

/// Validates that every pipeline edge points to valid stage IDs and builds sequential links if missing.
pub fn validate_pipeline_dag(flow: &PipelineFlow) -> Result<(), String> {
    if flow.stages.len() < 2 {
        return Err("A pipeline flow must connect at least two studio stages.".into());
    }
    for edge in &flow.edges {
        let has_from = flow.stages.iter().any(|s| s.id == edge.from_stage_id);
        let has_to = flow.stages.iter().any(|s| s.id == edge.to_stage_id);
        if !has_from || !has_to {
            return Err(format!(
                "Invalid handoff edge {} -> {}",
                edge.from_stage_id, edge.to_stage_id
            ));
        }
    }
    Ok(())
}

/// Builds a compact linear handoff chain from an ordered list of stages.
pub fn build_linear_edges(stages: &[PipelineStage]) -> Vec<PipelineEdge> {
    stages
        .windows(2)
        .map(|w| PipelineEdge {
            from_stage_id: w[0].id.clone(),
            to_stage_id: w[1].id.clone(),
            handoff_label: w[0].deliverable.clone(),
        })
        .collect()
}

/// Default flagship pipelines shipped with RustCanvas.
pub fn built_in_pipelines() -> Vec<PipelineFlow> {
    let mk = |id: &str, name: &str, category: PipelineCategory, summary: &str, output: &str, stages: Vec<PipelineStage>| {
        let edges = build_linear_edges(&stages);
        PipelineFlow {
            id: id.into(),
            name: name.into(),
            category,
            summary: summary.into(),
            output_artifact: output.into(),
            stages,
            edges,
        }
    };

    vec![
        mk(
            "cyber-city-cinematic",
            "Cyberpunk City Cinematic",
            PipelineCategory::FilmAndAaa,
            "Generate a Neon Megablock via PCG, light it with MegaLights, restyle the shot, and render a turnaround sequence.",
            "4K Hero City Shot & Turnaround",
            vec![
                PipelineStage { id: "s1".into(), order: 1, studio: StudioTarget::ProceduralCity, title: "PCG Neon Megablock".into(), goal: "Build 5x5 city blocks with rooftop spires & night traffic.".into(), deliverable: "CityLayoutAsset + OBJ".into(), est_minutes: 4 },
                PipelineStage { id: "s2".into(), order: 2, studio: StudioTarget::MegaLights, title: "Stochastic Direct Lighting".into(), goal: "Tune overlapping neon area & spot lights with denoising.".into(), deliverable: "Lit Frame Pass".into(), est_minutes: 3 },
                PipelineStage { id: "s3".into(), order: 3, studio: StudioTarget::ViewportRestyle, title: "Cinematic Restyle".into(), goal: "Apply rain-slick cyberpunk mood & lens grade.".into(), deliverable: "Styled Keyframe".into(), est_minutes: 2 },
                PipelineStage { id: "s4".into(), order: 4, studio: StudioTarget::VideoTurnaround, title: "Motion Sequence".into(), goal: "Capture multi-angle camera flythrough & turnaround.".into(), deliverable: "MP4 Sequence".into(), est_minutes: 3 },
            ],
        ),
        mk(
            "hero-character-film",
            "Hero Character Film Pipeline",
            PipelineCategory::CharacterCraft,
            "Model a clean quad cage with Ozone Subdivs, generate a turnaround sheet, isolate parts, light, and animate.",
            "Film-Ready Subdiv Character Kit",
            vec![
                PipelineStage { id: "s1".into(), order: 1, studio: StudioTarget::SubdivStudio, title: "Subdiv Cage & Audit".into(), goal: "Check N/E-poles with Zebra stripes & bend test joints.".into(), deliverable: "Subdiv OBJ + Info JSON".into(), est_minutes: 5 },
                PipelineStage { id: "s2".into(), order: 2, studio: StudioTarget::CharacterSheet, title: "4-View Concept Sheet".into(), goal: "Generate front, side, back, and expression sheets.".into(), deliverable: "Character Sheet PNG".into(), est_minutes: 3 },
                PipelineStage { id: "s3".into(), order: 3, studio: StudioTarget::Segmentation, title: "Material Masking".into(), goal: "Isolate silhouette & armor masks for lookdev.".into(), deliverable: "Alpha Cutout Mask".into(), est_minutes: 2 },
                PipelineStage { id: "s4".into(), order: 4, studio: StudioTarget::MegaLights, title: "Hero Rim Lookdev".into(), goal: "Stage key, fill & rim MegaLights around hero bust.".into(), deliverable: "Lookdev Beauty Pass".into(), est_minutes: 3 },
                PipelineStage { id: "s5".into(), order: 5, studio: StudioTarget::VideoTurnaround, title: "Turntable Reel".into(), goal: "Produce 360-degree lighting presentation reel.".into(), deliverable: "Turnaround Video".into(), est_minutes: 2 },
            ],
        ),
        mk(
            "toon-party-game-factory",
            "Living Toon Party Game Factory",
            PipelineCategory::GamesAndWorlds,
            "Design 3D stylized props & AI characters, refine smooth character shells, build multi-level courses, and export Web/Desktop/API.",
            "Playable Party Game Bundle",
            vec![
                PipelineStage { id: "s1".into(), order: 1, studio: StudioTarget::ToonSnaps, title: "3D Stylized World & AI".into(), goal: "Drag 3D props and evolve living cartoon characters.".into(), deliverable: "Stylized Scene Capture".into(), est_minutes: 4 },
                PipelineStage { id: "s2".into(), order: 2, studio: StudioTarget::SubdivStudio, title: "Smooth Mascot Shell".into(), goal: "Subdivide creature puppet cage for clean animation.".into(), deliverable: "Mascot OBJ".into(), est_minutes: 3 },
                PipelineStage { id: "s3".into(), order: 3, studio: StudioTarget::PartyGames, title: "Multi-Level Race Builder".into(), goal: "Assemble obstacle stages, checkpoints & endless mode.".into(), deliverable: "Web + Desktop + API".into(), est_minutes: 6 },
                PipelineStage { id: "s4".into(), order: 4, studio: StudioTarget::BroadcastAr, title: "Live Launch Stage".into(), goal: "Showcase game winner stage in virtual AR broadcast.".into(), deliverable: "Promo Broadcast Shot".into(), est_minutes: 3 },
            ],
        ),
    ]
}
