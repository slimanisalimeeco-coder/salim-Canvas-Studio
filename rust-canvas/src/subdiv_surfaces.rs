use std::collections::HashMap;
use serde::{Deserialize, Serialize};

/// Canonical undirected edge key so (a, b) and (b, a) map to the same entry.
#[inline]
pub fn edge_key(a: u32, b: u32) -> (u32, u32) {
    if a < b { (a, b) } else { (b, a) }
}

/// UV boundary interpolation mode matching DCC & Ozone Subdivs workflows.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum UvBoundaryMode {
    /// Smooth interior and soft corner rounding (Maya Smooth Mesh default).
    MayaSmooth,
    /// Keep UV seams strictly linear along outer boundaries.
    LinearBoundaries,
    /// Pin sharp corners while smoothing edges.
    SharpCorners,
    /// Disable UV subdivision smoothing completely (flat linear).
    PinAll,
}

/// Real-time Catmull-Clark control cage mesh with face-varying UVs and edge creases.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubdivMesh {
    pub name: String,
    pub vertices: Vec<[f32; 3]>,
    pub uvs: Vec<[f32; 2]>,
    /// Strictly quad-preferred polygon faces (3, 4, or N-gon indices).
    pub faces: Vec<Vec<u32>>,
    /// Sharp / semi-sharp crease weights keyed by canonical (min, max) edge.
    pub creases: HashMap<(u32, u32), f32>,
}

/// Pre-calculated asset summary mirroring the Ozone Subdiv Info Asset workflow.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubdivInfoAsset {
    pub asset_name: String,
    pub max_level: u8,
    pub active_level: u8,
    pub uv_mode: UvBoundaryMode,
    pub adaptive_tessellation: bool,
    pub cage_vertex_count: usize,
    pub cage_face_count: usize,
    pub level_stats: Vec<SubdivLevelStat>,
    pub topology_audit: TopologyAudit,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SubdivLevelStat {
    pub level: u8,
    pub vertices: usize,
    pub faces: usize,
    pub triangles: usize,
}

/// Character modeling topology inspection report (poles, valence, quad ratio).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TopologyAudit {
    pub quad_count: usize,
    pub tri_count: usize,
    pub ngon_count: usize,
    /// 3-edge vertices (N-poles): useful for corners & brow terminations.
    pub n_poles_3: usize,
    /// Regular 4-edge vertices (ideal for Catmull-Clark smoothing & deformation).
    pub regular_4: usize,
    /// 5-edge vertices (E-poles): needed to redirect edge flow around eyes/joints.
    pub e_poles_5: usize,
    /// High-valence vertices (6+ edges): flag for potential GPU shading pinching.
    pub high_valence_6plus: usize,
    pub gpu_readiness_score: u8,
}

/// Real-time articulation puppet cage bend descriptor (muscle-fiber perpendicular flex).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArticulationBendParams {
    pub angle_deg: f32,
    pub pivot_y: f32,
    pub falloff: f32,
    pub preserve_volume: bool,
}

impl SubdivMesh {
    /// Audits control cage topology for N-poles, E-poles, N-gons, and GPU readiness.
    pub fn audit_topology(&self) -> TopologyAudit {
        let mut quad_count = 0;
        let mut tri_count = 0;
        let mut ngon_count = 0;
        let mut edge_set = std::collections::HashSet::<(u32, u32)>::new();

        for f in &self.faces {
            match f.len() {
                4 => quad_count += 1,
                3 => tri_count += 1,
                _ => ngon_count += 1,
            }
            for i in 0..f.len() {
                let a = f[i];
                let b = f[(i + 1) % f.len()];
                edge_set.insert(edge_key(a, b));
            }
        }

        let mut valence = vec![0usize; self.vertices.len()];
        for &(a, b) in &edge_set {
            if let Some(v) = valence.get_mut(a as usize) { *v += 1; }
            if let Some(v) = valence.get_mut(b as usize) { *v += 1; }
        }

        let mut n_poles_3 = 0;
        let mut regular_4 = 0;
        let mut e_poles_5 = 0;
        let mut high_valence_6plus = 0;
        for &val in &valence {
            match val {
                0..=2 => {}
                3 => n_poles_3 += 1,
                4 => regular_4 += 1,
                5 => e_poles_5 += 1,
                _ => high_valence_6plus += 1,
            }
        }

        let total_f = self.faces.len().max(1) as f32;
        let quad_ratio = quad_count as f32 / total_f;
        let penalty = (ngon_count * 12 + high_valence_6plus * 8 + tri_count * 3) as f32;
        let score = (quad_ratio * 100.0 - penalty).clamp(0.0, 100.0).round() as u8;

        TopologyAudit {
            quad_count,
            tri_count,
            ngon_count,
            n_poles_3,
            regular_4,
            e_poles_5,
            high_valence_6plus,
            gpu_readiness_score: score,
        }
    }

    /// Deforms the low-poly control cage BEFORE subdivision (Creature Shop puppet style).
    pub fn apply_joint_bend(&self, params: ArticulationBendParams) -> Self {
        let mut out = self.clone();
        let rad = params.angle_deg.to_radians();
        if rad.abs() < 1e-4 {
            return out;
        }
        for v in &mut out.vertices {
            let h = v[1] - params.pivot_y;
            let t = ((h + params.falloff) / (2.0 * params.falloff)).clamp(0.0, 1.0);
            let bend_ang = rad * t * t;
            let cos_a = bend_ang.cos();
            let sin_a = bend_ang.sin();
            let y_rel = v[1] - params.pivot_y;
            let z_rel = v[2];
            v[1] = params.pivot_y + y_rel * cos_a - z_rel * sin_a;
            v[2] = y_rel * sin_a + z_rel * cos_a;
            if params.preserve_volume {
                let squash = 1.0 + (t * (1.0 - t)) * rad.abs() * 0.16;
                v[0] *= squash;
            }
        }
        out
    }
}

#[inline]
fn add3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
fn scale3(a: [f32; 3], s: f32) -> [f32; 3] {
    [a[0] * s, a[1] * s, a[2] * s]
}

/// Performs one true Catmull-Clark subdivision pass with semi-sharp edge crease support.
pub fn catmull_clark_step(mesh: &SubdivMesh, uv_mode: UvBoundaryMode) -> SubdivMesh {
    let n_v = mesh.vertices.len();
    let n_f = mesh.faces.len();

    // 1. Face points (centroid of each face)
    let mut face_pts = Vec::with_capacity(n_f);
    let mut face_uvs = Vec::with_capacity(n_f);
    for f in &mesh.faces {
        let mut p = [0.0f32; 3];
        let mut uv = [0.0f32; 2];
        for &vi in f {
            p = add3(p, mesh.vertices[vi as usize]);
            let uvi = mesh.uvs.get(vi as usize).copied().unwrap_or([0.0, 0.0]);
            uv[0] += uvi[0];
            uv[1] += uvi[1];
        }
        let inv = 1.0 / f.len().max(1) as f32;
        face_pts.push(scale3(p, inv));
        face_uvs.push([uv[0] * inv, uv[1] * inv]);
    }

    // 2. Build edge adjacency map: edge -> adjacent face indices
    let mut edge_faces: HashMap<(u32, u32), Vec<usize>> = HashMap::new();
    for (fi, f) in mesh.faces.iter().enumerate() {
        for i in 0..f.len() {
            let ek = edge_key(f[i], f[(i + 1) % f.len()]);
            edge_faces.entry(ek).or_default().push(fi);
        }
    }

    let mut new_vertices = Vec::with_capacity(n_v + n_f + edge_faces.len());
    let mut new_uvs = Vec::with_capacity(n_v + n_f + edge_faces.len());
    new_vertices.resize(n_v, [0.0; 3]);
    new_uvs.resize(n_v, [0.0; 2]);

    let face_offset = n_v as u32;
    for i in 0..n_f {
        new_vertices.push(face_pts[i]);
        new_uvs.push(face_uvs[i]);
    }

    // 3. Edge points with sharp & semi-sharp crease interpolation
    let mut edge_pt_index: HashMap<(u32, u32), u32> = HashMap::new();
    let mut new_creases: HashMap<(u32, u32), f32> = HashMap::new();

    for (&ek, adj) in &edge_faces {
        let va = mesh.vertices[ek.0 as usize];
        let vb = mesh.vertices[ek.1 as usize];
        let mid = scale3(add3(va, vb), 0.5);
        let crease = mesh.creases.get(&ek).copied().unwrap_or(0.0);

        let ep = if adj.len() < 2 || crease >= 1.0 {
            mid
        } else {
            let mut fsum = [0.0f32; 3];
            for &fi in adj {
                fsum = add3(fsum, face_pts[fi]);
            }
            let smooth = scale3(add3(add3(va, vb), fsum), 0.25);
            if crease > 0.0 {
                // Semi-sharp crease blend
                [
                    smooth[0] + (mid[0] - smooth[0]) * crease,
                    smooth[1] + (mid[1] - smooth[1]) * crease,
                    smooth[2] + (mid[2] - smooth[2]) * crease,
                ]
            } else {
                smooth
            }
        };

        let uva = mesh.uvs.get(ek.0 as usize).copied().unwrap_or([0.0, 0.0]);
        let uvb = mesh.uvs.get(ek.1 as usize).copied().unwrap_or([0.0, 0.0]);
        let uv_mid = [(uva[0] + uvb[0]) * 0.5, (uva[1] + uvb[1]) * 0.5];
        let uv_ep = if uv_mode == UvBoundaryMode::PinAll || adj.len() < 2 {
            uv_mid
        } else {
            let mut uf = [0.0f32; 2];
            for &fi in adj {
                uf[0] += face_uvs[fi][0];
                uf[1] += face_uvs[fi][1];
            }
            [(uva[0] + uvb[0] + uf[0]) * 0.25, (uva[1] + uvb[1] + uf[1]) * 0.25]
        };

        let idx = new_vertices.len() as u32;
        new_vertices.push(ep);
        new_uvs.push(uv_ep);
        edge_pt_index.insert(ek, idx);

        // Decrement semi-sharp crease weight across subdivision levels (OpenSubdiv rule)
        let next_crease = (crease - 1.0).max(0.0);
        if next_crease > 0.0 {
            new_creases.insert(edge_key(ek.0, idx), next_crease);
            new_creases.insert(edge_key(ek.1, idx), next_crease);
        }
    }

    // 4. Vertex point smoothing (F + 2R + (n - 3)P) / n
    let mut vert_faces: Vec<Vec<usize>> = vec![Vec::new(); n_v];
    for (fi, f) in mesh.faces.iter().enumerate() {
        for &vi in f {
            vert_faces[vi as usize].push(fi);
        }
    }
    let mut vert_edges: Vec<Vec<(u32, u32)>> = vec![Vec::new(); n_v];
    for &ek in edge_faces.keys() {
        vert_edges[ek.0 as usize].push(ek);
        vert_edges[ek.1 as usize].push(ek);
    }

    for vi in 0..n_v {
        let p = mesh.vertices[vi];
        let adj_e = &vert_edges[vi];
        let adj_f = &vert_faces[vi];
        let n = adj_e.len();

        let sharp_edges: Vec<(u32, u32)> = adj_e
            .iter()
            .copied()
            .filter(|ek| {
                edge_faces.get(ek).map(|a| a.len() < 2).unwrap_or(false)
                    || mesh.creases.get(ek).copied().unwrap_or(0.0) > 0.0
            })
            .collect();

        if sharp_edges.len() >= 3 || n == 0 || adj_f.is_empty() {
            new_vertices[vi] = p;
        } else if sharp_edges.len() == 2 {
            // Crease rule: (6P + E0 + E1) / 8
            let other = |ek: (u32, u32)| if ek.0 as usize == vi { ek.1 } else { ek.0 };
            let p0 = mesh.vertices[other(sharp_edges[0]) as usize];
            let p1 = mesh.vertices[other(sharp_edges[1]) as usize];
            new_vertices[vi] = scale3(add3(scale3(p, 6.0), add3(p0, p1)), 0.125);
        } else {
            let mut f_avg = [0.0f32; 3];
            for &fi in adj_f {
                f_avg = add3(f_avg, face_pts[fi]);
            }
            f_avg = scale3(f_avg, 1.0 / adj_f.len() as f32);

            let mut r_avg = [0.0f32; 3];
            for &ek in adj_e {
                let mid = scale3(add3(mesh.vertices[ek.0 as usize], mesh.vertices[ek.1 as usize]), 0.5);
                r_avg = add3(r_avg, mid);
            }
            r_avg = scale3(r_avg, 1.0 / n as f32);

            let nf = n as f32;
            new_vertices[vi] = scale3(add3(add3(f_avg, scale3(r_avg, 2.0)), scale3(p, nf - 3.0)), 1.0 / nf);
        }

        // Preserve UV pinning when requested
        new_uvs[vi] = mesh.uvs.get(vi).copied().unwrap_or([0.0, 0.0]);
    }

    // 5. Split every N-gon into N clean quads
    let mut new_faces = Vec::with_capacity(n_f * 4);
    for (fi, f) in mesh.faces.iter().enumerate() {
        let f_idx = face_offset + fi as u32;
        let len = f.len();
        for i in 0..len {
            let v_curr = f[i];
            let v_next = f[(i + 1) % len];
            let v_prev = f[(i + len - 1) % len];
            let e_next = edge_pt_index[&edge_key(v_curr, v_next)];
            let e_prev = edge_pt_index[&edge_key(v_prev, v_curr)];
            new_faces.push(vec![v_curr, e_next, f_idx, e_prev]);
        }
    }

    SubdivMesh {
        name: mesh.name.clone(),
        vertices: new_vertices,
        uvs: new_uvs,
        faces: new_faces,
        creases: new_creases,
    }
}

/// Evaluates Catmull-Clark across `levels` iterations and builds a pre-baked Subdiv Info Asset.
pub fn build_subdiv_info_asset(
    cage: &SubdivMesh,
    levels: u8,
    uv_mode: UvBoundaryMode,
    adaptive_tessellation: bool,
) -> (SubdivMesh, SubdivInfoAsset) {
    let clamped = levels.min(4);
    let mut current = cage.clone();
    let mut stats = vec![SubdivLevelStat {
        level: 0,
        vertices: current.vertices.len(),
        faces: current.faces.len(),
        triangles: current.faces.iter().map(|f| f.len().saturating_sub(2)).sum(),
    }];

    for lv in 1..=clamped {
        current = catmull_clark_step(&current, uv_mode);
        stats.push(SubdivLevelStat {
            level: lv,
            vertices: current.vertices.len(),
            faces: current.faces.len(),
            triangles: current.faces.iter().map(|f| f.len().saturating_sub(2)).sum(),
        });
    }

    let info = SubdivInfoAsset {
        asset_name: format!("SD_{}", cage.name),
        max_level: clamped,
        active_level: clamped,
        uv_mode,
        adaptive_tessellation,
        cage_vertex_count: cage.vertices.len(),
        cage_face_count: cage.faces.len(),
        level_stats: stats,
        topology_audit: cage.audit_topology(),
    };
    (current, info)
}
