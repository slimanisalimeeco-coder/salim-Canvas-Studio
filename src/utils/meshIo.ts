import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshSpec } from "../types";

const POLYGROUP_PALETTE = [
  "#f59e0b",
  "#38bdf8",
  "#10b981",
  "#ec4899",
  "#a78bfa",
  "#fb7185",
];

function colorForMaterialId(matId: string, index: number): string {
  let hash = 0;
  for (let i = 0; i < matId.length; i++) {
    hash = (hash * 31 + matId.charCodeAt(i)) | 0;
  }
  return POLYGROUP_PALETTE[Math.abs(hash + index) % POLYGROUP_PALETTE.length];
}

function createGeometryForPrimitive(
  primitive: "box" | "cylinder" | "cone" | "sphere" | "torus" | "octahedron",
  detailMultiplier: number
): THREE.BufferGeometry {
  const seg = Math.max(6, Math.round(16 * detailMultiplier));
  switch (primitive) {
    case "box":
      return new THREE.BoxGeometry(1, 1, 1);
    case "cylinder":
      return new THREE.CylinderGeometry(0.5, 0.5, 1, seg);
    case "cone":
      return new THREE.ConeGeometry(0.5, 1, seg);
    case "sphere":
      return new THREE.SphereGeometry(0.5, seg, Math.max(6, Math.round(seg * 0.75)));
    case "torus":
      return new THREE.TorusGeometry(0.45, 0.14, Math.max(6, Math.round(seg * 0.6)), seg);
    case "octahedron":
      return new THREE.OctahedronGeometry(0.55, detailMultiplier > 0.75 ? 1 : 0);
  }
}

export function buildThreeMeshGroup(
  spec: MeshSpec,
  options: { wireframe: boolean; polygroupMode: boolean; lodScale?: number }
): { group: THREE.Group; triangleCount: number; materialIds: string[] } {
  const group = new THREE.Group();
  group.name = spec.name || "StaticMesh";
  const detail = Math.min(1.5, Math.max(0.35, options.lodScale ?? 1));
  const matIdSet = new Set<string>();

  if (spec.parts && spec.parts.length > 0) {
    spec.parts.forEach((part, idx) => {
      matIdSet.add(part.materialId);
      const geo = createGeometryForPrimitive(part.primitive, detail);
      const matColor = options.polygroupMode
        ? colorForMaterialId(part.materialId, idx)
        : part.color || spec.primaryColor || "#334155";

      const mat = new THREE.MeshStandardMaterial({
        name: part.materialId,
        color: new THREE.Color(matColor),
        roughness: options.polygroupMode ? 0.55 : Math.min(1, Math.max(0.05, part.roughness)),
        metalness: options.polygroupMode ? 0.15 : Math.min(1, Math.max(0, part.metalness)),
        wireframe: options.wireframe,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = part.name || `Part_${idx}`;
      mesh.position.set(
        part.position?.[0] ?? 0,
        part.position?.[1] ?? 1,
        part.position?.[2] ?? 0
      );
      mesh.rotation.set(
        part.rotation?.[0] ?? 0,
        part.rotation?.[1] ?? 0,
        part.rotation?.[2] ?? 0
      );
      mesh.scale.set(
        Math.max(0.08, part.scale?.[0] ?? 1),
        Math.max(0.08, part.scale?.[1] ?? 1),
        Math.max(0.08, part.scale?.[2] ?? 1)
      );
      group.add(mesh);
    });
  } else {
    const primaryMat = new THREE.MeshStandardMaterial({
      name: "MI_Primary",
      color: new THREE.Color(options.polygroupMode ? "#38bdf8" : spec.primaryColor || "#334155"),
      roughness: options.polygroupMode ? 0.5 : Math.min(1, Math.max(0.05, spec.roughness)),
      metalness: options.polygroupMode ? 0.1 : Math.min(1, Math.max(0, spec.metalness)),
      wireframe: options.wireframe,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      name: "MI_Accent",
      color: new THREE.Color(options.polygroupMode ? "#f59e0b" : spec.accentColor || "#f59e0b"),
      roughness: 0.25,
      metalness: 0.8,
      emissive: options.polygroupMode
        ? new THREE.Color("#000000")
        : new THREE.Color(spec.accentColor || "#f59e0b"),
      emissiveIntensity: 0.16,
      wireframe: options.wireframe,
    });
    matIdSet.add("MI_Primary");
    matIdSet.add("MI_Accent");

    const seg = Math.max(6, Math.round(20 * detail));

    if (spec.shape === "obelisk") {
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 2.1), primaryMat);
      pedestal.name = "Pedestal";
      pedestal.position.y = 0.175;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 2.8, 4), primaryMat);
      shaft.name = "ObeliskShaft";
      shaft.position.y = 1.75;
      shaft.rotation.y = Math.PI / 4;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.75, 4), accentMat);
      tip.name = "ApexCrystal";
      tip.position.y = 3.52;
      tip.rotation.y = Math.PI / 4;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, seg), accentMat);
      ring.name = "HaloRing";
      ring.position.y = 1.85;
      ring.rotation.x = Math.PI / 2;
      group.add(pedestal, shaft, tip, ring);
    } else if (spec.shape === "arch") {
      const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.6, 0.75), primaryMat);
      leftPillar.name = "LeftPillar";
      leftPillar.position.set(-1.1, 1.3, 0);
      const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.6, 0.75), primaryMat);
      rightPillar.name = "RightPillar";
      rightPillar.position.set(1.1, 1.3, 0);
      const archCurve = new THREE.Mesh(
        new THREE.TorusGeometry(1.1, 0.32, 10, seg, Math.PI),
        primaryMat
      );
      archCurve.name = "ArchVault";
      archCurve.position.set(0, 2.6, 0);
      const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), accentMat);
      keystone.name = "Keystone";
      keystone.position.set(0, 3.7, 0);
      group.add(leftPillar, rightPillar, archCurve, keystone);
    } else if (spec.shape === "crystalline_cluster") {
      const offsets: [number, number, number, number, number][] = [
        [0, 1.45, 0, 0.55, 2.9],
        [-0.7, 0.95, 0.4, 0.38, 1.9],
        [0.65, 1.05, -0.35, 0.42, 2.1],
        [0.2, 0.75, 0.65, 0.32, 1.5],
      ];
      offsets.forEach(([x, y, z, r, h], idx) => {
        const crystal = new THREE.Mesh(
          new THREE.ConeGeometry(r, h, 6),
          idx === 0 ? accentMat : primaryMat
        );
        crystal.name = `CrystalShard_${idx}`;
        crystal.position.set(x, y, z);
        crystal.rotation.set((idx - 1) * 0.14, idx * 0.6, (idx - 1.5) * 0.18);
        group.add(crystal);
      });
    } else if (spec.shape === "torus_relic") {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 0.3, seg), primaryMat);
      base.name = "RelicBase";
      base.position.y = 0.15;
      const outer = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.82, 0.22, Math.max(24, Math.round(64 * detail)), 12),
        primaryMat
      );
      outer.name = "TorusKnotShell";
      outer.position.y = 1.65;
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), accentMat);
      core.name = "RelicCore";
      core.position.y = 1.65;
      group.add(base, outer, core);
    } else {
      for (let i = 0; i < 4; i++) {
        const w = 1.8 - i * 0.28;
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(w, 0.75, w),
          i % 2 === 0 ? primaryMat : accentMat
        );
        block.name = `TowerSegment_${i}`;
        block.position.y = 0.38 + i * 0.78;
        block.rotation.y = i * 0.22;
        group.add(block);
      }
    }
  }

  const s = Math.min(1.6, Math.max(0.5, spec.scale || 1));
  group.scale.setScalar(s);

  let triangleCount = 0;
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const geo = obj.geometry;
      if (geo.index) {
        triangleCount += geo.index.count / 3;
      } else if (geo.attributes.position) {
        triangleCount += geo.attributes.position.count / 3;
      }
    }
  });

  return {
    group,
    triangleCount: Math.round(triangleCount),
    materialIds: Array.from(matIdSet),
  };
}

function downloadTextOrBlob(content: string | Blob, filename: string, mime: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportMeshAsObj(spec: MeshSpec, lodScale = 1) {
  const { group } = buildThreeMeshGroup(spec, {
    wireframe: false,
    polygroupMode: false,
    lodScale,
  });
  group.updateMatrixWorld(true);

  const lines: string[] = [
    `# RustCanvas Studio Wavefront OBJ Export`,
    `# Asset: ${spec.name}`,
  ];
  let vertexOffset = 1;
  const v = new THREE.Vector3();

  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const geo = obj.geometry;
    const pos = geo.attributes.position;
    if (!pos) return;

    const matName =
      !Array.isArray(obj.material) && obj.material.name
        ? obj.material.name
        : "MI_Default";
    lines.push(`o ${obj.name || "MeshPart"}`);
    lines.push(`usemtl ${matName}`);

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      lines.push(`v ${v.x.toFixed(5)} ${v.y.toFixed(5)} ${v.z.toFixed(5)}`);
    }

    if (geo.index) {
      const idx = geo.index;
      for (let i = 0; i < idx.count; i += 3) {
        const a = vertexOffset + idx.getX(i);
        const b = vertexOffset + idx.getX(i + 1);
        const c = vertexOffset + idx.getX(i + 2);
        lines.push(`f ${a} ${b} ${c}`);
      }
    } else {
      for (let i = 0; i < pos.count; i += 3) {
        const a = vertexOffset + i;
        const b = vertexOffset + i + 1;
        const c = vertexOffset + i + 2;
        lines.push(`f ${a} ${b} ${c}`);
      }
    }
    vertexOffset += pos.count;
  });

  const safeName = (spec.name || "StaticMesh").replace(/[^a-zA-Z0-9_-]+/g, "_");
  downloadTextOrBlob(lines.join("\n"), `${safeName}.obj`, "text/plain;charset=utf-8");
}

export function exportMeshAsGltf(spec: MeshSpec, lodScale = 1) {
  const { group } = buildThreeMeshGroup(spec, {
    wireframe: false,
    polygroupMode: false,
    lodScale,
  });
  const exporter = new GLTFExporter();
  const safeName = (spec.name || "StaticMesh").replace(/[^a-zA-Z0-9_-]+/g, "_");

  exporter.parse(
    group,
    (result) => {
      const json = JSON.stringify(result, null, 2);
      downloadTextOrBlob(json, `${safeName}.gltf`, "model/gltf+json");
    },
    () => {
      // Fallback to OBJ if GLTF serialization fails
      exportMeshAsObj(spec, lodScale);
    },
    { binary: false }
  );
}
