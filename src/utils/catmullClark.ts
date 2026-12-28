export type UvBoundaryMode =
  | "maya_smooth"
  | "linear_boundaries"
  | "sharp_corners"
  | "pin_all";

export type SubdivPresetId =
  | "character_head"
  | "arm_joint"
  | "creased_armor"
  | "creature_puppet";

export interface QuadSubdivMesh {
  name: string;
  vertices: [number, number, number][];
  uvs: [number, number][];
  faces: number[][];
  /** Canonical undirected edge keys `"min:max"` -> crease sharpness (0..3+) */
  creases: Record<string, number>;
}

export interface TopologyAuditReport {
  quadCount: number;
  triCount: number;
  ngonCount: number;
  nPoles3: number;
  regular4: number;
  ePoles5: number;
  highValence6Plus: number;
  polePositions: Array<{ index: number; valence: number; pos: [number, number, number] }>;
  gpuReadinessScore: number;
}

export interface SubdivLevelStat {
  level: number;
  vertices: number;
  faces: number;
  triangles: number;
}

export interface SubdivInfoAsset {
  assetName: string;
  maxLevel: number;
  activeLevel: number;
  uvMode: UvBoundaryMode;
  adaptiveTessellation: boolean;
  cageVertexCount: number;
  cageFaceCount: number;
  levelStats: SubdivLevelStat[];
  topologyAudit: TopologyAuditReport;
}

export function edgeKey(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

/** Builds a clean cylindrical quad grid with optional caps & muscle loops. */
function makeQuadTubePreset(
  name: string,
  rings: number,
  segs: number,
  profileFn: (t: number, ang: number) => [number, number, number],
  capTop: boolean,
  capBottom: boolean,
  creaseRingIndices: number[] = []
): QuadSubdivMesh {
  const vertices: [number, number, number][] = [];
  const uvs: [number, number][] = [];
  const faces: number[][] = [];
  const creases: Record<string, number> = {};

  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    for (let s = 0; s < segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      vertices.push(profileFn(t, ang));
      uvs.push([s / segs, t]);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const sNext = (s + 1) % segs;
      const a = r * segs + s;
      const b = r * segs + sNext;
      const c = (r + 1) * segs + sNext;
      const d = (r + 1) * segs + s;
      faces.push([a, b, c, d]);
    }
  }

  for (const cr of creaseRingIndices) {
    if (cr >= 0 && cr <= rings) {
      for (let s = 0; s < segs; s++) {
        const sNext = (s + 1) % segs;
        creases[edgeKey(cr * segs + s, cr * segs + sNext)] = 2.0;
      }
    }
  }

  if (capBottom && segs === 8) {
    // All-quad cap using two bridge quads across bottom ring (creates 4 clean N-poles!)
    faces.push([0, 3, 2, 1]);
    faces.push([0, 7, 6, 5]);
    faces.push([0, 5, 4, 3]);
  }
  if (capTop && segs === 8) {
    const off = rings * segs;
    faces.push([off + 0, off + 1, off + 2, off + 3]);
    faces.push([off + 0, off + 3, off + 4, off + 5]);
    faces.push([off + 0, off + 5, off + 6, off + 7]);
  }

  return { name, vertices, uvs, faces, creases };
}

/** Builds a clean quad box-based character/armor cage with strategic creases & E/N poles. */
function makeSubdivBoxCage(
  name: string,
  sx: number,
  sy: number,
  sz: number,
  sculptFn: (x: number, y: number, z: number) => [number, number, number],
  creaseEdgesPredicate?: (a: [number, number, number], b: [number, number, number]) => number
): QuadSubdivMesh {
  const vertices: [number, number, number][] = [];
  const uvs: [number, number][] = [];
  const faces: number[][] = [];
  const creases: Record<string, number> = {};

  // 2x2x2 segmented quad cube -> pure quad topology with 8 N-poles (valence 3) at corners!
  const grid = 2;
  const vertMap = new Map<string, number>();

  const getOrAdd = (ix: number, iy: number, iz: number) => {
    const key = `${ix},${iy},${iz}`;
    if (vertMap.has(key)) return vertMap.get(key)!;
    const nx = (ix / grid) * 2 - 1;
    const ny = (iy / grid) * 2 - 1;
    const nz = (iz / grid) * 2 - 1;
    const pos = sculptFn(nx * sx, ny * sy, nz * sz);
    const id = vertices.length;
    vertices.push(pos);
    uvs.push([0.5 + Math.atan2(nx, nz) / (Math.PI * 2), 0.5 + ny * 0.45]);
    vertMap.set(key, id);
    return id;
  };

  // +Z and -Z faces
  for (let u = 0; u < grid; u++) {
    for (let v = 0; v < grid; v++) {
      faces.push([getOrAdd(u, v, grid), getOrAdd(u + 1, v, grid), getOrAdd(u + 1, v + 1, grid), getOrAdd(u, v + 1, grid)]);
      faces.push([getOrAdd(u + 1, v, 0), getOrAdd(u, v, 0), getOrAdd(u, v + 1, 0), getOrAdd(u + 1, v + 1, 0)]);
    }
  }
  // +X and -X faces
  for (let u = 0; u < grid; u++) {
    for (let v = 0; v < grid; v++) {
      faces.push([getOrAdd(grid, v, u + 1), getOrAdd(grid, v, u), getOrAdd(grid, v + 1, u), getOrAdd(grid, v + 1, u + 1)]);
      faces.push([getOrAdd(0, v, u), getOrAdd(0, v, u + 1), getOrAdd(0, v + 1, u + 1), getOrAdd(0, v + 1, u)]);
    }
  }
  // +Y and -Y faces
  for (let u = 0; u < grid; u++) {
    for (let v = 0; v < grid; v++) {
      faces.push([getOrAdd(u, grid, v + 1), getOrAdd(u + 1, grid, v + 1), getOrAdd(u + 1, grid, v), getOrAdd(u, grid, v)]);
      faces.push([getOrAdd(u, 0, v), getOrAdd(u + 1, 0, v), getOrAdd(u + 1, 0, v + 1), getOrAdd(u, 0, v + 1)]);
    }
  }

  if (creaseEdgesPredicate) {
    for (const f of faces) {
      for (let i = 0; i < f.length; i++) {
        const a = f[i];
        const b = f[(i + 1) % f.length];
        const w = creaseEdgesPredicate(vertices[a], vertices[b]);
        if (w > 0) creases[edgeKey(a, b)] = w;
      }
    }
  }

  return { name, vertices, uvs, faces, creases };
}

export function buildSubdivPreset(id: SubdivPresetId): QuadSubdivMesh {
  if (id === "character_head") {
    // Stylized quad character bust with sculpted brow ridge, jaw & neck taper
    return makeQuadTubePreset(
      "CharacterBust_Cage",
      6,
      8,
      (t, ang) => {
        const cx = Math.cos(ang);
        const cz = Math.sin(ang);
        // Sculpt profile: narrow neck -> wide jaw -> cheek -> brow -> crown
        let rx = 0.65;
        let rz = 0.62;
        if (t < 0.25) {
          rx = 0.56;
          rz = 0.54;
        } else if (t < 0.5) {
          rx = 0.96;
          rz = 1.04;
        } else if (t < 0.78) {
          rx = 1.08;
          rz = 1.18;
        } else {
          rx = 0.85 * (1 - (t - 0.78) * 1.45);
          rz = 0.88 * (1 - (t - 0.78) * 1.45);
        }
        // Subtle front nose/brow push on +Z side
        const frontBoost = cz > 0.45 && t > 0.35 && t < 0.72 ? 0.32 : 0;
        const browRidge = cz > 0.35 && Math.abs(t - 0.67) < 0.12 ? 0.18 : 0;
        const eyeIndent = cz > 0.5 && Math.abs(cx) > 0.25 && Math.abs(t - 0.5) < 0.1 ? -0.18 : 0;
        return [
          cx * rx,
          (t - 0.45) * 3.1,
          cz * rz + frontBoost + browRidge + eyeIndent,
        ];
      },
      true,
      true,
      [2, 4]
    );
  }

  if (id === "arm_joint") {
    // Articulated arm limb with dense quad rings at the elbow joint (perpendicular to muscle fiber)
    return makeQuadTubePreset(
      "MuscleJoint_Limb",
      8,
      8,
      (t, ang) => {
        const cx = Math.cos(ang);
        const cz = Math.sin(ang);
        const bicep = Math.exp(-Math.pow((t - 0.28) / 0.18, 2)) * 0.26;
        const forearm = Math.exp(-Math.pow((t - 0.72) / 0.18, 2)) * 0.18;
        const elbowPinch = Math.exp(-Math.pow((t - 0.5) / 0.1, 2)) * -0.08;
        const r = 0.62 + bicep + forearm + elbowPinch;
        return [cx * r, (t - 0.5) * 3.8, cz * (r * 0.92)];
      },
      true,
      true,
      [0, 8]
    );
  }

  if (id === "creased_armor") {
    // Hard-surface shoulder pauldron / stylized helmet crest using semi-sharp creases
    return makeSubdivBoxCage(
      "CreasedArmor_Pauldron",
      1.35,
      1.05,
      1.25,
      (x, y, z) => {
        const arch = 1 - Math.abs(x) * 0.18;
        const crest = Math.abs(x) < 0.1 && y > 0.4 ? 0.55 : 0;
        const flare = y < -0.5 ? 1.18 : 1.0;
        return [x * flare, y * arch + crest, z * (y > 0.3 ? 0.85 : 1.05)];
      },
      (a, b) => {
        // Sharp top crest & bottom rim trim creases
        if (Math.abs(a[1] - b[1]) < 0.05 && (a[1] > 0.7 || a[1] < -0.7)) return 2.5;
        if (Math.abs(a[0]) < 0.15 && Math.abs(b[0]) < 0.15 && a[1] > 0.2 && b[1] > 0.2) return 2.5;
        return 0;
      }
    );
  }

  // creature_puppet: Down-res Creature Shop puppet torso cage with belly volume & shoulder pads
  return makeQuadTubePreset(
    "CreaturePuppet_Torso",
    6,
    8,
    (t, ang) => {
      const cx = Math.cos(ang);
      const cz = Math.sin(ang);
      const belly = Math.sin(t * Math.PI) * 0.58;
      const shoulderWide = t > 0.6 && t < 0.9 ? 0.38 : 0;
      const rx = 0.72 + belly * 0.9 + shoulderWide;
      const rz = 0.66 + belly * 1.15;
      const chestPush = cz > 0.4 && t > 0.35 && t < 0.8 ? 0.26 : 0;
      return [cx * rx, (t - 0.5) * 3.2, cz * rz + chestPush];
    },
    true,
    true,
    [1, 5]
  );
}

/** Deforms the low-poly control cage BEFORE subdivision (demonstrating clean articulation flow). */
export function deformCageBend(
  cage: QuadSubdivMesh,
  angleDeg: number,
  preserveVolume = true
): QuadSubdivMesh {
  if (Math.abs(angleDeg) < 0.01) return cage;
  const rad = (angleDeg * Math.PI) / 180;
  const falloff = 1.6;
  const vertices: [number, number, number][] = cage.vertices.map(([x, y, z]) => {
    const t = Math.max(0, Math.min(1, (y + falloff) / (2 * falloff)));
    const a = rad * t * t;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const ny = y * ca - z * sa;
    const nz = y * sa + z * ca;
    const squash = preserveVolume ? 1 + t * (1 - t) * Math.abs(rad) * 0.22 : 1;
    return [x * squash, ny, nz];
  });
  return { ...cage, vertices };
}

/** Audits quad ratio, N-poles (3), regular (4), E-poles (5), and 6+ high-valence vertices. */
export function auditCageTopology(mesh: QuadSubdivMesh): TopologyAuditReport {
  let quadCount = 0;
  let triCount = 0;
  let ngonCount = 0;
  const edgeSet = new Set<string>();

  for (const f of mesh.faces) {
    if (f.length === 4) quadCount++;
    else if (f.length === 3) triCount++;
    else ngonCount++;
    for (let i = 0; i < f.length; i++) {
      edgeSet.add(edgeKey(f[i], f[(i + 1) % f.length]));
    }
  }

  const valence = new Array(mesh.vertices.length).fill(0);
  edgeSet.forEach((ek) => {
    const [aStr, bStr] = ek.split(":");
    valence[Number(aStr)] += 1;
    valence[Number(bStr)] += 1;
  });

  let nPoles3 = 0;
  let regular4 = 0;
  let ePoles5 = 0;
  let highValence6Plus = 0;
  const polePositions: TopologyAuditReport["polePositions"] = [];

  valence.forEach((val, idx) => {
    if (val === 3) {
      nPoles3++;
      polePositions.push({ index: idx, valence: 3, pos: mesh.vertices[idx] });
    } else if (val === 4) {
      regular4++;
    } else if (val === 5) {
      ePoles5++;
      polePositions.push({ index: idx, valence: 5, pos: mesh.vertices[idx] });
    } else if (val >= 6) {
      highValence6Plus++;
      polePositions.push({ index: idx, valence: val, pos: mesh.vertices[idx] });
    }
  });

  const totalF = Math.max(1, mesh.faces.length);
  const quadRatio = quadCount / totalF;
  const score = Math.round(
    Math.max(0, Math.min(100, quadRatio * 100 - ngonCount * 12 - highValence6Plus * 8 - triCount * 3))
  );

  return {
    quadCount,
    triCount,
    ngonCount,
    nPoles3,
    regular4,
    ePoles5,
    highValence6Plus,
    polePositions,
    gpuReadinessScore: score,
  };
}

/** One exact Catmull-Clark subdivision pass with semi-sharp creases & UV smoothing. */
export function catmullClarkPass(
  mesh: QuadSubdivMesh,
  uvMode: UvBoundaryMode,
  globalCreaseScale: number
): QuadSubdivMesh {
  const nV = mesh.vertices.length;
  const nF = mesh.faces.length;

  // 1. Face points
  const facePts: [number, number, number][] = new Array(nF);
  const faceUvs: [number, number][] = new Array(nF);
  for (let fi = 0; fi < nF; fi++) {
    const f = mesh.faces[fi];
    let x = 0, y = 0, z = 0, u = 0, v = 0;
    for (const vi of f) {
      const p = mesh.vertices[vi];
      x += p[0]; y += p[1]; z += p[2];
      const uv = mesh.uvs[vi] ?? [0, 0];
      u += uv[0]; v += uv[1];
    }
    const inv = 1 / Math.max(1, f.length);
    facePts[fi] = [x * inv, y * inv, z * inv];
    faceUvs[fi] = [u * inv, v * inv];
  }

  // 2. Edge adjacency
  const edgeFaces = new Map<string, number[]>();
  const edgeVerts = new Map<string, [number, number]>();
  for (let fi = 0; fi < nF; fi++) {
    const f = mesh.faces[fi];
    for (let i = 0; i < f.length; i++) {
      const a = f[i];
      const b = f[(i + 1) % f.length];
      const ek = edgeKey(a, b);
      if (!edgeFaces.has(ek)) {
        edgeFaces.set(ek, []);
        edgeVerts.set(ek, a < b ? [a, b] : [b, a]);
      }
      edgeFaces.get(ek)!.push(fi);
    }
  }

  const newVertices: [number, number, number][] = new Array(nV);
  const newUvs: [number, number][] = new Array(nV);

  const faceOffset = nV;
  for (let fi = 0; fi < nF; fi++) {
    newVertices.push(facePts[fi]);
    newUvs.push(faceUvs[fi]);
  }

  // 3. Edge points with crease sharpness interpolation
  const edgePtIdx = new Map<string, number>();
  const newCreases: Record<string, number> = {};

  edgeFaces.forEach((adj, ek) => {
    const [vaIdx, vbIdx] = edgeVerts.get(ek)!;
    const va = mesh.vertices[vaIdx];
    const vb = mesh.vertices[vbIdx];
    const mid: [number, number, number] = [
      (va[0] + vb[0]) * 0.5,
      (va[1] + vb[1]) * 0.5,
      (va[2] + vb[2]) * 0.5,
    ];
    const rawCrease = (mesh.creases[ek] ?? 0) * globalCreaseScale;
    let ep: [number, number, number];
    if (adj.length < 2 || rawCrease >= 1.0) {
      ep = mid;
    } else {
      let fx = 0, fy = 0, fz = 0;
      for (const fi of adj) {
        fx += facePts[fi][0]; fy += facePts[fi][1]; fz += facePts[fi][2];
      }
      const smooth: [number, number, number] = [
        (va[0] + vb[0] + fx) * 0.25,
        (va[1] + vb[1] + fy) * 0.25,
        (va[2] + vb[2] + fz) * 0.25,
      ];
      if (rawCrease > 0) {
        ep = [
          smooth[0] + (mid[0] - smooth[0]) * rawCrease,
          smooth[1] + (mid[1] - smooth[1]) * rawCrease,
          smooth[2] + (mid[2] - smooth[2]) * rawCrease,
        ];
      } else {
        ep = smooth;
      }
    }

    const ua = mesh.uvs[vaIdx] ?? [0, 0];
    const ub = mesh.uvs[vbIdx] ?? [0, 0];
    let uvEp: [number, number] = [(ua[0] + ub[0]) * 0.5, (ua[1] + ub[1]) * 0.5];
    if (uvMode !== "pin_all" && adj.length >= 2) {
      let ux = 0, uy = 0;
      for (const fi of adj) {
        ux += faceUvs[fi][0]; uy += faceUvs[fi][1];
      }
      const smoothUv: [number, number] = [
        (ua[0] + ub[0] + ux) * 0.25,
        (ua[1] + ub[1] + uy) * 0.25,
      ];
      uvEp =
        uvMode === "maya_smooth"
          ? smoothUv
          : [(smoothUv[0] + uvEp[0]) * 0.5, (smoothUv[1] + uvEp[1]) * 0.5];
    }

    const idx = newVertices.length;
    newVertices.push(ep);
    newUvs.push(uvEp);
    edgePtIdx.set(ek, idx);

    const nextC = Math.max(0, rawCrease - 1.0);
    if (nextC > 0 && globalCreaseScale > 0) {
      // Store unscaled weight so next pass applies consistently
      const stored = Math.max(0, (mesh.creases[ek] ?? 0) - 1.0);
      if (stored > 0) {
        newCreases[edgeKey(vaIdx, idx)] = stored;
        newCreases[edgeKey(vbIdx, idx)] = stored;
      }
    }
  });

  // 4. Updated vertex points
  const vertFaces: number[][] = Array.from({ length: nV }, () => []);
  const vertEdges: string[][] = Array.from({ length: nV }, () => []);
  mesh.faces.forEach((f, fi) => {
    for (const vi of f) vertFaces[vi].push(fi);
  });
  edgeFaces.forEach((_adj, ek) => {
    const [a, b] = edgeVerts.get(ek)!;
    vertEdges[a].push(ek);
    vertEdges[b].push(ek);
  });

  for (let vi = 0; vi < nV; vi++) {
    const p = mesh.vertices[vi];
    const adjE = vertEdges[vi];
    const adjF = vertFaces[vi];
    const n = adjE.length;

    const sharpE = adjE.filter((ek) => {
      const adj = edgeFaces.get(ek)!;
      const cw = (mesh.creases[ek] ?? 0) * globalCreaseScale;
      return adj.length < 2 || cw > 0.05;
    });

    if (sharpE.length >= 3 || n === 0 || adjF.length === 0) {
      newVertices[vi] = [...p];
    } else if (sharpE.length === 2) {
      const other = (ek: string) => {
        const [a, b] = edgeVerts.get(ek)!;
        return a === vi ? b : a;
      };
      const p0 = mesh.vertices[other(sharpE[0])];
      const p1 = mesh.vertices[other(sharpE[1])];
      newVertices[vi] = [
        (p[0] * 6 + p0[0] + p1[0]) * 0.125,
        (p[1] * 6 + p0[1] + p1[1]) * 0.125,
        (p[2] * 6 + p0[2] + p1[2]) * 0.125,
      ];
    } else {
      let fx = 0, fy = 0, fz = 0;
      for (const fi of adjF) {
        fx += facePts[fi][0]; fy += facePts[fi][1]; fz += facePts[fi][2];
      }
      const invF = 1 / adjF.length;
      fx *= invF; fy *= invF; fz *= invF;

      let rx = 0, ry = 0, rz = 0;
      for (const ek of adjE) {
        const [a, b] = edgeVerts.get(ek)!;
        rx += (mesh.vertices[a][0] + mesh.vertices[b][0]) * 0.5;
        ry += (mesh.vertices[a][1] + mesh.vertices[b][1]) * 0.5;
        rz += (mesh.vertices[a][2] + mesh.vertices[b][2]) * 0.5;
      }
      const invE = 1 / n;
      rx *= invE; ry *= invE; rz *= invE;

      newVertices[vi] = [
        (fx + 2 * rx + (n - 3) * p[0]) * invE,
        (fy + 2 * ry + (n - 3) * p[1]) * invE,
        (fz + 2 * rz + (n - 3) * p[2]) * invE,
      ];
    }

    // Smooth UV vertex slightly in Maya Smooth mode
    if (uvMode === "maya_smooth" && adjF.length > 0 && sharpE.length === 0) {
      const uv0 = mesh.uvs[vi] ?? [0, 0];
      let ux = 0, uy = 0;
      for (const fi of adjF) {
        ux += faceUvs[fi][0]; uy += faceUvs[fi][1];
      }
      const invF = 1 / adjF.length;
      newUvs[vi] = [
        uv0[0] * 0.7 + ux * invF * 0.3,
        uv0[1] * 0.7 + uy * invF * 0.3,
      ];
    } else {
      newUvs[vi] = [...(mesh.uvs[vi] ?? [0, 0])];
    }
  }

  // 5. Build subdivided quad faces
  const newFaces: number[][] = [];
  for (let fi = 0; fi < nF; fi++) {
    const f = mesh.faces[fi];
    const fIdx = faceOffset + fi;
    const len = f.length;
    for (let i = 0; i < len; i++) {
      const vCurr = f[i];
      const vNext = f[(i + 1) % len];
      const vPrev = f[(i + len - 1) % len];
      const eNext = edgePtIdx.get(edgeKey(vCurr, vNext))!;
      const ePrev = edgePtIdx.get(edgeKey(vPrev, vCurr))!;
      newFaces.push([vCurr, eNext, fIdx, ePrev]);
    }
  }

  return {
    name: mesh.name,
    vertices: newVertices,
    uvs: newUvs,
    faces: newFaces,
    creases: newCreases,
  };
}

export function evaluateSubdivLevels(
  baseCage: QuadSubdivMesh,
  level: number,
  uvMode: UvBoundaryMode,
  creaseScale: number
): { mesh: QuadSubdivMesh; info: SubdivInfoAsset } {
  const clamped = Math.max(0, Math.min(3, Math.round(level)));
  let cur = baseCage;
  const stats: SubdivLevelStat[] = [
    {
      level: 0,
      vertices: cur.vertices.length,
      faces: cur.faces.length,
      triangles: cur.faces.reduce((acc, f) => acc + Math.max(1, f.length - 2), 0),
    },
  ];
  for (let lv = 1; lv <= clamped; lv++) {
    cur = catmullClarkPass(cur, uvMode, creaseScale);
    stats.push({
      level: lv,
      vertices: cur.vertices.length,
      faces: cur.faces.length,
      triangles: cur.faces.reduce((acc, f) => acc + Math.max(1, f.length - 2), 0),
    });
  }

  const info: SubdivInfoAsset = {
    assetName: `SD_${baseCage.name}`,
    maxLevel: clamped,
    activeLevel: clamped,
    uvMode,
    adaptiveTessellation: true,
    cageVertexCount: baseCage.vertices.length,
    cageFaceCount: baseCage.faces.length,
    levelStats: stats,
    topologyAudit: auditCageTopology(baseCage),
  };
  return { mesh: cur, info };
}

export function exportSubdivMeshObj(mesh: QuadSubdivMesh): string {
  const lines: string[] = [`# Exported from RustCanvas Ozone Subdiv Studio — ${mesh.name}`];
  for (const [x, y, z] of mesh.vertices) {
    lines.push(`v ${x.toFixed(5)} ${y.toFixed(5)} ${z.toFixed(5)}`);
  }
  for (const [u, v] of mesh.uvs) {
    lines.push(`vt ${u.toFixed(5)} ${v.toFixed(5)}`);
  }
  for (const f of mesh.faces) {
    lines.push(`f ${f.map((idx) => `${idx + 1}/${idx + 1}`).join(" ")}`);
  }
  return lines.join("\n");
}
