import * as THREE from "three";
import type { AtmosphereKind, SceneSetting, StoryPropKind } from "./stickmanArt";
import type {
  PixarCustom3DObject,
  PixarCustom3DPart,
  PixarEnvironmentDesign,
  PixarEnvironmentLandmark,
  PixarLightingMood,
  PixarWorldProp,
} from "./pixar3DTypes";
import { PIXAR_MOOD_CONFIGS } from "./pixar3DTypes";

function makeCheckerOrWoodTexture(kind: "wood" | "cobble" | "sand" | "grid"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  if (kind === "wood") {
    ctx.fillStyle = "#8c5633";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? "#7a492a" : "#99603a";
      ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = "rgba(35,18,8,0.35)";
      ctx.fillRect(0, y + 30, 256, 2);
    }
  } else if (kind === "cobble") {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const off = (y / 32) % 2 === 0 ? 0 : 16;
      for (let x = -16; x < 256; x += 32) {
        ctx.fillStyle = (x + y) % 64 === 0 ? "#7c8ea3" : "#6c7f94";
        ctx.beginPath();
        ctx.roundRect(x + off + 2, y + 2, 28, 28, 6);
        ctx.fill();
      }
    }
  } else if (kind === "sand") {
    ctx.fillStyle = "#d9a05b";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "rgba(255,235,195,0.22)";
    for (let y = 0; y < 256; y += 16) {
      ctx.beginPath();
      ctx.ellipse(128, y, 128, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(56,189,248,0.25)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSkyDome(topHex: string, bottomHex: string): THREE.Mesh {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.58, bottomHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(54, 24, 16);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false });
  return new THREE.Mesh(geo, mat);
}

function addPropContactShadow(g: THREE.Group, radius = 0.45) {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 18),
    new THREE.MeshBasicMaterial({
      color: 0x050814,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  g.add(shadow);
}

function buildCelestialAndClouds(design: PixarEnvironmentDesign | undefined, setting: SceneSetting): THREE.Group {
  const g = new THREE.Group();
  if (setting === "home_inside" || setting === "classroom" || setting === "lab" || setting === "stage") {
    return g;
  }

  const celestial = design?.celestialBody ?? (setting === "space" ? "dual_moons" : "sun");
  const accentHex = design?.accentGlowHex || "#fde047";

  if (celestial === "sun") {
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 22, 18),
      new THREE.MeshBasicMaterial({ color: 0xfff7cc })
    );
    sunDisc.position.set(-7.5, 9.2, -26);
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(3.3, 28),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(accentHex),
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    halo.position.copy(sunDisc.position);
    halo.position.z += 0.2;
    g.add(sunDisc, halo);
  } else if (celestial === "moon" || celestial === "dual_moons") {
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 22, 18),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    moon.position.set(6.5, 8.8, -26);
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 24),
      new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    glow.position.copy(moon.position);
    glow.position.z += 0.2;
    g.add(moon, glow);

    if (celestial === "dual_moons") {
      const m2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 18, 14),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(accentHex) })
      );
      m2.position.set(3.2, 10.6, -28);
      g.add(m2);
    }
  } else if (celestial === "aurora") {
    const arcMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentHex),
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (let i = 0; i < 2; i++) {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(12 + i * 3, 0.55, 8, 36, Math.PI * 0.72), arcMat);
      arc.position.set(-2 + i * 4, 6.2 + i * 1.4, -22);
      arc.rotation.z = 0.22 + i * 0.14;
      g.add(arc);
    }
  }

  // Stylized Fluffy Volumetric Pixar Cloud Clusters
  const density = design?.cloudDensity ?? 0.65;
  const cloudCount = setting === "space" ? 0 : Math.round(density * 6);
  if (cloudCount > 0) {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.9,
    });
    for (let i = 0; i < cloudCount; i++) {
      const cGrp = new THREE.Group();
      const px = -14 + i * 5.6 + (i % 2) * 1.2;
      const py = 5.6 + (i % 3) * 1.15;
      const pz = -14 - (i % 3) * 3.5;
      const puffs: Array<[number, number, number, number]> = [
        [0, 0, 0, 0.9],
        [-0.75, -0.15, 0.1, 0.65],
        [0.78, -0.12, -0.08, 0.68],
        [0.15, 0.35, 0.05, 0.58],
      ];
      for (const [bx, by, bz, r] of puffs) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
        puff.position.set(bx, by, bz);
        puff.scale.set(1.25, 0.78, 0.9);
        cGrp.add(puff);
      }
      cGrp.position.set(px, py, pz);
      cGrp.userData.cloudDrift = true;
      cGrp.userData.baseX = px;
      g.add(cGrp);
    }
  }

  return g;
}

function buildSculptedHillsAndFoliage(
  design: PixarEnvironmentDesign | undefined,
  setting: SceneSetting
): THREE.Group {
  const g = new THREE.Group();
  if (setting === "home_inside" || setting === "classroom" || setting === "lab" || setting === "stage") {
    return g;
  }

  const hillHex = design?.hillColorHex || (setting === "desert" ? "#d99b52" : setting === "space" ? "#312e81" : "#3f6212");
  const hillMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hillHex),
    roughness: 0.86,
    metalness: 0.02,
  });

  // Natural gentle rolling hills perimeter along back horizon (never boxed walls)
  const hillSpecs: Array<[number, number, number, number]> = [
    [-12, -13, 6.2, 3.2],
    [-4.5, -15, 7.8, 3.8],
    [4.8, -14.5, 7.4, 3.5],
    [13, -12.5, 6.0, 2.9],
  ];
  for (const [hx, hz, rx, ry] of hillSpecs) {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), hillMat);
    mound.scale.set(rx, ry, rx * 0.72);
    mound.position.set(hx, -ry * 0.35, hz);
    mound.receiveShadow = true;
    g.add(mound);
  }

  // Optional Shimmering Pond / Stream
  if (design?.waterFeature === "pond" || design?.waterFeature === "stream" || setting === "ocean") {
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.86,
    });
    const isStream = design?.waterFeature === "stream";
    const water = new THREE.Mesh(
      isStream ? new THREE.PlaneGeometry(18, 2.2) : new THREE.CircleGeometry(2.65, 28),
      waterMat
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(isStream ? 0 : -2.6, 0.018, isStream ? -2.35 : -2.2);
    water.receiveShadow = true;
    g.add(water);
  }

  // Instanced Flowers & Decorative Pebbles for Lush Pixar Ground Detail
  const lushness = design?.lushness ?? "rich";
  if (lushness !== "clean" && setting !== "space") {
    const petalColor = new THREE.Color(design?.flowerTintHex || "#f472b6");
    const count = lushness === "fantastical" ? 44 : 26;
    const flowerGeo = new THREE.OctahedronGeometry(0.11, 0);
    const flowerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      emissive: lushness === "fantastical" ? petalColor : new THREE.Color(0x000000),
      emissiveIntensity: lushness === "fantastical" ? 0.35 : 0,
    });
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, count);
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const ang = (i * 2.39996) % (Math.PI * 2);
      const dist = 2.4 + ((i * 0.47) % 6.2);
      const fx = Math.cos(ang) * dist * 1.35;
      const fz = -Math.abs(Math.sin(ang) * dist) - 0.6;
      const sc = 0.8 + ((i * 19) % 10) * 0.04;
      dummy.position.set(fx, 0.09, fz);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.set(sc, sc * 1.2, sc);
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);

      tmpColor.copy(petalColor).offsetHSL(((i % 5) - 2) * 0.04, 0, ((i % 3) - 1) * 0.06);
      flowers.setColorAt(i, tmpColor);
    }
    flowers.instanceMatrix.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    flowers.computeBoundingSphere();
    g.add(flowers);

    // Instanced Smooth River Stones
    const stoneCount = 24;
    const stoneGeo = new THREE.DodecahedronGeometry(0.14, 1);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });
    const stones = new THREE.InstancedMesh(stoneGeo, stoneMat, stoneCount);
    for (let i = 0; i < stoneCount; i++) {
      const sx = -5.5 + ((i * 1.73) % 11);
      const sz = -1.8 - ((i * 0.91) % 4.5);
      const sc = 0.7 + ((i * 11) % 7) * 0.1;
      dummy.position.set(sx, 0.05, sz);
      dummy.rotation.set(i * 0.3, i * 0.8, 0);
      dummy.scale.set(sc * 1.3, sc * 0.65, sc);
      dummy.updateMatrix();
      stones.setMatrixAt(i, dummy.matrix);
    }
    stones.instanceMatrix.needsUpdate = true;
    stones.computeBoundingSphere();
    g.add(stones);
  }

  return g;
}

function buildFluffyTree(scale = 1, tint = 0x22c55e): THREE.Group {
  const g = new THREE.Group();
  addPropContactShadow(g, 0.68);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.85 });
  const leafMat = new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.65,
    sheen: 0.7,
    sheenColor: new THREE.Color("#bbf7d0"),
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.3, 12), trunkMat);
  trunk.position.y = 0.65;
  trunk.castShadow = true;
  g.add(trunk);

  const blobs: Array<[number, number, number, number]> = [
    [0, 1.65, 0, 0.78],
    [-0.48, 1.4, 0.18, 0.56],
    [0.48, 1.44, -0.15, 0.54],
    [0.05, 2.08, 0.12, 0.52],
  ];
  for (const [x, y, z, r] of blobs) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), leafMat);
    crown.position.set(x, y, z);
    crown.castShadow = true;
    crown.receiveShadow = true;
    g.add(crown);
  }
  g.scale.setScalar(scale);
  g.userData.sway = true;
  return g;
}

function buildPalmTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  addPropContactShadow(g, 0.55);
  g.userData.sway = true;
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16 - i * 0.014, 0.19 - i * 0.014, 0.48, 10),
      trunkMat
    );
    seg.position.set(Math.sin(i * 0.2) * 0.18, 0.24 + i * 0.44, 0);
    seg.rotation.z = -0.08 * i * 0.3;
    seg.castShadow = true;
    g.add(seg);
  }
  const frondMat = new THREE.MeshPhysicalMaterial({
    color: 0x16a34a,
    roughness: 0.55,
    sheen: 0.6,
  });
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.35, 8), frondMat);
    frond.position.set(0.18 + Math.cos(angle) * 0.52, 2.7, Math.sin(angle) * 0.52);
    frond.rotation.z = -Math.PI / 2.6;
    frond.rotation.y = -angle;
    frond.castShadow = true;
    g.add(frond);
  }
  g.scale.setScalar(scale);
  return g;
}

function buildHeroStoryLandmark(kind: PixarEnvironmentLandmark): THREE.Group | null {
  if (!kind || kind === "auto") return null;
  const g = new THREE.Group();

  if (kind === "fountain") {
    const marbleMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.35, clearcoat: 0.4 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.38, 24), marbleMat);
    basin.position.set(2.9, 0.19, -3.3);
    basin.receiveShadow = true;
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.32, 24), waterMat);
    pool.position.set(2.9, 0.23, -3.3);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.25, 16), marbleMat);
    pillar.position.set(2.9, 0.72, -3.3);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.25, 0.22, 18), marbleMat);
    dish.position.set(2.9, 1.32, -3.3);
    const spout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 12), waterMat);
    spout.position.set(2.9, 1.72, -3.3);
    g.add(basin, pool, pillar, dish, spout);
    return g;
  }

  if (kind === "crystal_arch") {
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.6,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.22, 8, 24, Math.PI), crystalMat);
    arch.position.set(0, 0.6, -3.8);
    arch.castShadow = true;
    for (const s of [-1, 1] as const) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.6, 6), crystalMat);
      shard.position.set(s * 1.9, 0.8, -3.8);
      g.add(shard);
    }
    g.add(arch);
    return g;
  }

  if (kind === "waterfall") {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.3,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.2, 3.4, 10), rockMat);
    cliff.position.set(-3.4, 1.7, -4.6);
    const fall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 0.22), waterMat);
    fall.position.set(-3.1, 1.6, -3.3);
    const splashPool = new THREE.Mesh(new THREE.CircleGeometry(1.4, 20), waterMat);
    splashPool.rotation.x = -Math.PI / 2;
    splashPool.position.set(-3.1, 0.03, -2.9);
    g.add(cliff, fall, splashPool);
    return g;
  }

  if (kind === "market_bazaar") {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });
    const clothColors = [0xe11d48, 0xf59e0b, 0x0284c7];
    for (let i = 0; i < 2; i++) {
      const sx = -2.8 + i * 5.6;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 0.9), woodMat);
      counter.position.set(sx, 0.42, -3.5);
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.35, 0.72, 4),
        new THREE.MeshPhysicalMaterial({ color: clothColors[i], roughness: 0.6, sheen: 0.75 })
      );
      canopy.rotation.y = Math.PI / 4;
      canopy.position.set(sx, 2.15, -3.5);
      for (const px of [-0.75, 0.75]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 8), woodMat);
        post.position.set(sx + px, 0.92, -3.15);
        g.add(post);
      }
      g.add(counter, canopy);
    }
    return g;
  }

  if (kind === "observatory") {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
    const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 });
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 2.2, 20), stoneMat);
    tower.position.set(2.8, 1.1, -4.2);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, metalness: 0.35, roughness: 0.3, clearcoat: 0.7 })
    );
    dome.position.set(2.8, 2.15, -4.2);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.4, 14), brassMat);
    scope.rotation.z = -0.6;
    scope.position.set(2.2, 2.75, -3.6);
    g.add(tower, dome, scope);
    return g;
  }

  if (kind === "bridge") {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.32, 8, 20, Math.PI), stoneMat);
    arch.position.set(0, 0.05, -2.5);
    arch.scale.set(1.25, 0.65, 2.2);
    g.add(arch);
    return g;
  }

  if (kind === "lighthouse") {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55 - i * 0.06, 0.64 - i * 0.06, 0.85, 16),
        i % 2 === 0 ? whiteMat : redMat
      );
      seg.position.set(3.1, 0.42 + i * 0.85, -4.1);
      g.add(seg);
    }
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.45, 14),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.5 })
    );
    beacon.position.set(3.1, 3.6, -4.1);
    g.add(beacon);
    return g;
  }

  // "garden_gazebo"
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
  const roofMat = new THREE.MeshPhysicalMaterial({ color: 0x059669, roughness: 0.5, sheen: 0.6 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.24, 16), ivoryMat);
  base.position.set(-2.9, 0.12, -3.5);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.9, 10), ivoryMat);
    col.position.set(-2.9 + Math.cos(a) * 1.15, 1.1, -3.5 + Math.sin(a) * 1.15);
    g.add(col);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.68, 0.95, 8), roofMat);
  roof.position.set(-2.9, 2.5, -3.5);
  g.add(base, roof);
  return g;
}

function buildPixarVehicle(kind: StoryPropKind, colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.2,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.05,
    clearcoat: 1.0,
    metalness: 0.1,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.5,
  });

  if (kind === "airplane") {
    const fuse = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.7, 10, 18), bodyMat);
    fuse.rotation.z = Math.PI / 2;
    fuse.position.y = 0.75;
    fuse.castShadow = true;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 2.3), bodyMat);
    wing.position.set(0.05, 0.72, 0);
    wing.castShadow = true;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.07), glowMat);
    tail.position.set(-0.92, 1.06, 0);
    g.add(fuse, wing, tail);
    return g;
  }

  if (kind === "boat") {
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.35, 2.1, 14), bodyMat);
    hull.rotation.z = Math.PI / 2;
    hull.scale.set(0.6, 1, 0.9);
    hull.position.y = 0.32;
    hull.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.65), glassMat);
    cabin.position.set(-0.15, 0.68, 0);
    g.add(hull, cabin);
    return g;
  }

  if (kind === "rocket") {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 1.5, 12, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, clearcoat: 1.0, roughness: 0.15 })
    );
    body.position.y = 1.35;
    body.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.75, 20), bodyMat);
    nose.position.y = 2.45;
    const win = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16), glowMat);
    win.rotation.x = Math.PI / 2;
    win.position.set(0, 1.6, 0.42);
    g.add(body, nose, win);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.45), bodyMat);
      fin.position.set(Math.cos(a) * 0.48, 0.55, Math.sin(a) * 0.48);
      fin.rotation.y = -a;
      g.add(fin);
    }
    return g;
  }

  if (kind === "bicycle") {
    for (const wx of [-0.52, 0.52]) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(wx, 0.34, 0);
      wheelPivot.userData.wheel = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 10, 22), tireMat);
      wheelPivot.add(rim);
      g.add(wheelPivot);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), bodyMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.56, 0);
    const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), rimMat);
    seatPost.position.set(-0.22, 0.62, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.14), tireMat);
    seat.position.set(-0.22, 0.88, 0);
    const handleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 8), rimMat);
    handleStem.position.set(0.4, 0.66, 0);
    g.add(bar, seatPost, seat, handleStem);
    g.userData.vehicle = true;
    return g;
  }

  const isBus = kind === "bus" || kind === "train";
  const isSuv = kind === "suv" || kind === "truck";
  const len = isBus ? 2.6 : 1.95;
  const h = isBus ? 0.95 : isSuv ? 0.65 : 0.48;

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(len, h, 1.08), bodyMat);
  chassis.position.y = 0.28 + h / 2;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  if (!isBus) {
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(len * 0.58, isSuv ? 0.48 : 0.42, 0.92),
      glassMat
    );
    cabin.position.set(-0.08, 0.28 + h + 0.18, 0);
    cabin.castShadow = true;
    g.add(cabin);
  } else {
    const winRow = new THREE.Mesh(new THREE.BoxGeometry(len * 0.85, 0.34, 1.11), glassMat);
    winRow.position.set(0, 0.28 + h * 0.62, 0);
    g.add(winRow);
  }

  for (const z of [-0.34, 0.34]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), glowMat);
    hl.position.set(len / 2, 0.42, z);
    g.add(hl);
  }

  const wheelXs = isBus ? [-0.85, 0.85] : [-0.6, 0.6];
  for (const wx of wheelXs) {
    for (const wz of [-0.55, 0.55]) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(wx, 0.24, wz);
      wheelPivot.userData.wheel = true;
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 18), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.17, 14), rimMat);
      rim.rotation.x = Math.PI / 2;
      wheelPivot.add(tire, rim);
      g.add(wheelPivot);
    }
  }
  g.userData.vehicle = true;
  return g;
}

function buildLandmarkArchitecture(setting: SceneSetting): THREE.Group {
  const g = new THREE.Group();

  if (setting === "home_inside") {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 0.25), wallMat);
    backWall.position.set(0, 2.6, -3.4);
    backWall.receiveShadow = true;
    g.add(backWall);

    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.4, 0.04, 32),
      new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.85, sheen: 0.85 })
    );
    rug.position.set(0, 0.02, -0.3);
    rug.receiveShadow = true;
    g.add(rug);

    const sofaMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      roughness: 0.75,
      sheen: 0.9,
      sheenColor: new THREE.Color("#99f6e4"),
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.15), sofaMat);
    base.position.set(-0.3, 0.38, -2.2);
    base.castShadow = true;
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.35), sofaMat);
    backRest.position.set(-0.3, 0.85, -2.6);
    backRest.castShadow = true;
    g.add(base, backRest);

    for (const s of [-1, 1] as const) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 1.15), sofaMat);
      arm.position.set(-0.3 + s * 1.55, 0.56, -2.2);
      arm.castShadow = true;
      g.add(arm);
    }

    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.14, 1.7, 12),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.5, roughness: 0.35 })
    );
    stand.position.set(2.3, 0.85, -2.3);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.45, 0.48, 20),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.95,
      })
    );
    shade.position.set(2.3, 1.75, -2.3);
    const lampLight = new THREE.PointLight(0xffb703, 5.5, 9, 1.6);
    lampLight.position.set(2.3, 1.6, -2.1);
    g.add(stand, shade, lampLight);

    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.7, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 })
    );
    winFrame.position.set(-2.9, 2.2, -3.26);
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.62, 1.42),
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
      })
    );
    glass.position.set(-2.9, 2.2, -3.15);
    g.add(winFrame, glass);
    return g;
  }

  if (setting === "mosque") {
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.7,
    });
    const tealMat = new THREE.MeshPhysicalMaterial({ color: 0x0d9488, roughness: 0.35, clearcoat: 0.5 });

    const hall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.1, 2.4), ivoryMat);
    hall.position.set(0, 1.05, -4.4);
    hall.castShadow = true;
    hall.receiveShadow = true;

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      goldMat
    );
    dome.position.set(0, 2.05, -4.4);
    dome.castShadow = true;

    const finial = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 18, Math.PI * 1.45), goldMat);
    finial.position.set(0, 3.45, -4.4);
    finial.rotation.z = 0.7;

    const minaret = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 4.4, 16), ivoryMat);
    minaret.position.set(-3.1, 2.2, -4.5);
    minaret.castShadow = true;
    const minCap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.8, 16), tealMat);
    minCap.position.set(-3.1, 4.8, -4.5);

    const door = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.6, 8, 14), tealMat);
    door.position.set(0, 0.75, -3.18);

    g.add(hall, dome, finial, minaret, minCap, door);
    const palm = buildPalmTree(1.05);
    palm.position.set(3.4, 0, -3.5);
    g.add(palm);
    return g;
  }

  if (setting === "church") {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const nave = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.6), stoneMat);
    nave.position.set(0, 1.1, -4.4);
    nave.castShadow = true;

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.45, 4), slateMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 2.9, -4.4);
    roof.castShadow = true;

    const steeple = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.8, 0.95), stoneMat);
    steeple.position.set(2.2, 1.9, -4.4);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 4), slateMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(2.2, 4.5, -4.4);

    const roseWin = new THREE.Mesh(
      new THREE.CircleGeometry(0.48, 20),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xfb7185, emissiveIntensity: 0.9 })
    );
    roseWin.position.set(0, 1.65, -3.08);
    g.add(nave, roof, steeple, spire, roseWin);
    return g;
  }

  if (setting === "temple") {
    const redMat = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.4, clearcoat: 0.4 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25 });

    for (let tier = 0; tier < 3; tier++) {
      const w = 3.4 - tier * 0.75;
      const y = 0.8 + tier * 1.15;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.0, w * 0.72), redMat);
      body.position.set(0, y, -4.5);
      body.castShadow = true;
      const eave = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, 0.55, 4), roofMat);
      eave.rotation.y = Math.PI / 4;
      eave.position.set(0, y + 0.72, -4.5);
      eave.castShadow = true;
      g.add(body, eave);
    }
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.8, 12), goldMat);
    finial.position.set(0, 4.15, -4.5);
    g.add(finial);
    return g;
  }

  if (setting === "home_outside" || setting === "village") {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
    const house = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 2.4), wallMat);
    house.position.set(0, 1.0, -4.3);
    house.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.5, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 2.75, -4.3);
    roof.castShadow = true;
    const winGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.9 })
    );
    winGlow.position.set(-0.75, 1.15, -3.08);
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.15, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 })
    );
    door.position.set(0.55, 0.58, -3.08);
    g.add(house, roof, winGlow, door);

    const t1 = buildFluffyTree(1.0, 0x22c55e);
    t1.position.set(-3.2, 0, -3.4);
    const t2 = buildFluffyTree(0.85, 0x16a34a);
    t2.position.set(3.2, 0, -3.6);
    g.add(t1, t2);
    return g;
  }

  if (setting === "city") {
    const colors = [0x1e3a5f, 0x334155, 0x0f766e, 0x4338ca, 0x1e293b];
    const windowGlows = [0x38bdf8, 0xfef08a, 0x67e8f9, 0xfbbf24, 0x93c5fd];
    for (let i = 0; i < 5; i++) {
      const h = 2.8 + ((i * 1.45) % 2.8);
      const bx = -3.8 + i * 1.9;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, h, 1.45),
        new THREE.MeshPhysicalMaterial({ color: colors[i], roughness: 0.42, clearcoat: 0.3 })
      );
      b.position.set(bx, h / 2, -4.6);
      b.castShadow = true;
      g.add(b);

      const winMat = new THREE.MeshStandardMaterial({
        color: windowGlows[i],
        emissive: windowGlows[i],
        emissiveIntensity: 0.85,
      });
      const rows = Math.max(2, Math.floor(h / 0.72));
      for (let r = 0; r < rows; r++) {
        for (const colOff of [-0.34, 0.34]) {
          const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.28), winMat);
          pane.position.set(bx + colOff, 0.65 + r * 0.62, -3.86);
          g.add(pane);
        }
      }
    }
    return g;
  }

  if (setting === "stage") {
    // Sleek Broadcast Studio & Theater Stage Backdrop
    const riser = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.1, 0.22, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.22,
        metalness: 0.45,
        clearcoat: 0.85,
      })
    );
    riser.position.set(0, 0.11, -0.35);
    riser.receiveShadow = true;
    g.add(riser);

    const riserTrim = new THREE.Mesh(
      new THREE.TorusGeometry(3.82, 0.045, 10, 48),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.15,
      })
    );
    riserTrim.rotation.x = Math.PI / 2;
    riserTrim.position.set(0, 0.22, -0.35);
    g.add(riserTrim);

    // Sweeping Curved LED Studio Wall
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 6.2, 4.2, 32, 1, true, Math.PI * 0.76, Math.PI * 0.48),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b1630,
        roughness: 0.3,
        metalness: 0.25,
        side: THREE.DoubleSide,
      })
    );
    wall.position.set(0, 2.1, 0.6);
    g.add(wall);

    // Holographic Broadcast Globe Emblem Behind Anchor
    const holoMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), holoMat);
    globe.position.set(0, 2.25, -4.5);
    globe.userData.customSpinSpeed = 0.25;
    g.add(globe);

    const globeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.035, 10, 36),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.95,
      })
    );
    globeRing.position.set(0, 2.25, -4.5);
    globeRing.rotation.x = 0.45;
    globeRing.userData.customSpinSpeed = -0.35;
    g.add(globeRing);

    // Twin Illuminated Vertical Studio Pillars + Top Truss
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.0,
    });
    for (const sx of [-4.2, -2.5, 2.5, 4.2]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.1, 0.14), pillarMat);
      strip.position.set(sx, 2.05, -4.7);
      g.add(strip);
    }

    const truss = new THREE.Mesh(
      new THREE.TorusGeometry(4.6, 0.08, 10, 36, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.28 })
    );
    truss.position.set(0, 2.8, -3.2);
    g.add(truss);

    const stageSpot = new THREE.PointLight(0x38bdf8, 4.5, 11, 1.5);
    stageSpot.position.set(0, 3.6, -1.6);
    g.add(stageSpot);
    return g;
  }

  if (setting === "lab") {
    const wallMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.35, clearcoat: 0.4 });
    const consoleWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.8, 0.25), wallMat);
    consoleWall.position.set(0, 1.9, -4.4);
    g.add(consoleWall);

    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.85,
    });
    const screen = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 0.08), screenMat);
    screen.position.set(0, 2.25, -4.22);
    g.add(screen);

    for (const [bx, tint] of [
      [-2.8, 0x22d3ee],
      [2.8, 0xa855f7],
    ] as const) {
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.52, 0.9, 16),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
      );
      ped.position.set(bx, 0.45, -3.1);
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.95, 16),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.42,
          clearcoat: 1,
          roughness: 0.08,
        })
      );
      glass.position.set(bx, 1.38, -3.1);
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 1),
        new THREE.MeshStandardMaterial({ color: tint, emissive: tint, emissiveIntensity: 1.2 })
      );
      core.position.set(bx, 1.38, -3.1);
      core.userData.customSpinSpeed = 0.8;
      g.add(ped, glass, core);
    }
    return g;
  }

  if (setting === "classroom") {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 4.4, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 })
    );
    wall.position.set(0, 2.2, -4.2);
    g.add(wall);

    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.0, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 })
    );
    boardFrame.position.set(0, 2.25, -4.04);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(4.05, 1.72),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.82 })
    );
    board.position.set(0, 2.25, -3.96);
    g.add(boardFrame, board);

    // Tall Mahogany Bookshelf
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.5, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 })
    );
    shelf.position.set(-3.3, 1.25, -3.85);
    shelf.castShadow = true;
    g.add(shelf);
    const bookColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981];
    for (let r = 0; r < 3; r++) {
      for (let b = 0; b < 4; b++) {
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.36, 0.28),
          new THREE.MeshStandardMaterial({ color: bookColors[(r + b) % bookColors.length] })
        );
        bk.position.set(-3.68 + b * 0.25, 0.65 + r * 0.65, -3.72);
        g.add(bk);
      }
    }
    return g;
  }

  if (setting === "ocean") {
    // Tropical Lagoon Reef & Pier
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const coralColors = [0xfb7185, 0xf59e0b, 0x22d3ee, 0xc084fc];
    for (let i = 0; i < 4; i++) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7 + (i % 2) * 0.35, 0), rockMat);
      rock.scale.set(1.3, 0.65, 1.1);
      rock.position.set(-3.5 + i * 2.3, 0.2, -4.4 - (i % 2) * 0.6);
      g.add(rock);

      const coral = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.72, 9),
        new THREE.MeshPhysicalMaterial({
          color: coralColors[i],
          emissive: coralColors[i],
          emissiveIntensity: 0.25,
          clearcoat: 0.4,
        })
      );
      coral.position.set(-3.2 + i * 2.2, 0.62, -4.1);
      g.add(coral);
    }

    // Wooden Driftwood Pier
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.8), woodMat);
    deck.position.set(0, 0.24, -1.5);
    deck.receiveShadow = true;
    g.add(deck);
    return g;
  }

  if (setting === "forest") {
    const spots: Array<[number, number, number, number]> = [
      [-3.8, -3.2, 1.25, 0x16a34a],
      [-1.9, -4.4, 1.4, 0x22c55e],
      [1.7, -4.2, 1.3, 0x15803d],
      [3.7, -3.1, 1.15, 0x22c55e],
    ];
    for (const [x, z, sc, tint] of spots) {
      const t = buildFluffyTree(sc, tint);
      t.position.set(x, 0, z);
      g.add(t);
    }
    return g;
  }

  if (setting === "desert") {
    const duneMat = new THREE.MeshStandardMaterial({ color: 0xe9b468, roughness: 0.85 });
    const dune = new THREE.Mesh(new THREE.SphereGeometry(4.5, 22, 14), duneMat);
    dune.scale.set(2.2, 0.45, 1.0);
    dune.position.set(-2.5, -0.8, -5.5);
    const dune2 = dune.clone();
    dune2.position.set(3.2, -0.9, -5.8);
    const palm = buildPalmTree(1.1);
    palm.position.set(3.3, 0, -3.2);
    g.add(dune, dune2, palm);
    return g;
  }

  if (setting === "space") {
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 28, 22),
      new THREE.MeshPhysicalMaterial({ color: 0x6366f1, roughness: 0.45, clearcoat: 0.3 })
    );
    planet.position.set(2.8, 3.3, -7.2);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.14, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 })
    );
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.y = 0.3;
    ring.position.copy(planet.position);
    g.add(planet, ring);
    return g;
  }

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
  for (let i = -1; i <= 1; i++) {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.2 + Math.abs(i) * 0.5, 8), hillMat);
    peak.position.set(i * 3.2, 1.4, -6.2);
    g.add(peak);
  }
  return g;
}

function buildGenericPropMesh(prop: PixarWorldProp): THREE.Group {
  const k = prop.kind;
  if (
    k === "car" ||
    k === "sports_car" ||
    k === "suv" ||
    k === "bus" ||
    k === "train" ||
    k === "airplane" ||
    k === "boat" ||
    k === "rocket" ||
    k === "bicycle" ||
    k === "truck"
  ) {
    const colorMap: Record<string, number> = {
      car: 0xef4444,
      sports_car: 0xf59e0b,
      suv: 0x0284c7,
      bus: 0xfacc15,
      train: 0x10b981,
      airplane: 0xf8fafc,
      boat: 0x38bdf8,
      rocket: 0xe11d48,
      bicycle: 0x10b981,
      truck: 0x6366f1,
    };
    const m = buildPixarVehicle(k, colorMap[k] ?? 0x38bdf8);
    m.scale.setScalar(prop.scale);
    if (prop.rotationY) m.rotation.y = prop.rotationY;
    return m;
  }
  if (k === "palm") return buildPalmTree(prop.scale);
  if (k === "tree") return buildFluffyTree(prop.scale, 0x22c55e);

  const g = new THREE.Group();
  addPropContactShadow(g, 0.36);

  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2, clearcoat: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.32 });

  if (k === "trophy") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.2, 16), darkMetal);
    base.position.y = 0.1;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.24, 12), goldMat);
    stem.position.y = 0.32;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.42, 16), goldMat);
    cup.position.y = 0.62;
    for (const s of [-1, 1] as const) {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14), goldMat);
      handle.position.set(s * 0.24, 0.62, 0);
      g.add(handle);
    }
    g.add(base, stem, cup);
  } else if (k === "treasure") {
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.52), woodMat);
    chest.position.y = 0.22;
    chest.castShadow = true;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.76, 12, 1, false, 0, Math.PI), woodMat);
    lid.rotation.z = Math.PI / 2;
    lid.position.set(0, 0.44, -0.05);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.79, 0.08, 0.54), goldMat);
    band.position.y = 0.42;
    const lock = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), goldMat);
    lock.position.set(0, 0.38, 0.28);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x06b6d4, emissiveIntensity: 0.7, clearcoat: 1 })
    );
    gem.position.set(0, 0.56, 0.08);
    g.add(chest, lid, band, lock, gem);
  } else if (k === "hourglass") {
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.07, 16), woodMat);
    capBot.position.y = 0.035;
    const capTop = capBot.clone();
    capTop.position.y = 0.86;
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.45,
      roughness: 0.08,
      clearcoat: 1,
    });
    const bulbBot = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 14), glassMat);
    bulbBot.position.y = 0.26;
    const bulbTop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 14), glassMat);
    bulbTop.rotation.x = Math.PI;
    bulbTop.position.y = 0.65;
    const sand = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 12), goldMat);
    sand.position.y = 0.18;
    for (const a of [0, Math.PI * 0.66, Math.PI * 1.33]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8), goldMat);
      rod.position.set(Math.cos(a) * 0.2, 0.45, Math.sin(a) * 0.2);
      g.add(rod);
    }
    g.add(capBot, capTop, bulbBot, bulbTop, sand);
  } else if (k === "solar_lamp" || k === "lightbulb") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.18, 12), darkMetal);
    base.position.y = 0.09;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.05, 10), darkMetal);
    post.position.y = 0.65;
    const glow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 1),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.4 })
    );
    glow.position.y = 1.28;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.16, 12), goldMat);
    cap.position.y = 1.5;
    const pt = new THREE.PointLight(0xfbbf24, 3.2, 5.5);
    pt.position.y = 1.3;
    g.add(base, post, glow, cap, pt);
  } else if (k === "book") {
    const b1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.11, 0.72),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.45, clearcoat: 0.3 })
    );
    b1.position.y = 0.055;
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.66), new THREE.MeshStandardMaterial({ color: 0xfefce8 }));
    pages.position.set(0.02, 0.06, 0);
    const b2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.09, 0.62),
      new THREE.MeshPhysicalMaterial({ color: 0xe11d48, roughness: 0.45, clearcoat: 0.3 })
    );
    b2.position.set(0, 0.155, 0);
    b2.rotation.y = 0.25;
    g.add(b1, pages, b2);
  } else if (k === "campfire") {
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.75, 10), woodMat);
      log.rotation.z = Math.PI / 2.2;
      log.rotation.y = (i * Math.PI) / 4;
      log.position.y = 0.08;
      g.add(log);
    }
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.6, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf59e0b, emissiveIntensity: 1.5 })
    );
    flame.position.y = 0.36;
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.36, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.8 })
    );
    innerFlame.position.y = 0.28;
    const light = new THREE.PointLight(0xff8c00, 3.5, 6);
    light.position.y = 0.5;
    g.add(flame, innerFlame, light);
  } else if (k === "planet") {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.16, 14), darkMetal);
    ped.position.y = 0.08;
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0x6366f1, roughness: 0.35, clearcoat: 0.6 })
    );
    sphere.position.y = 0.68;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.045, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 })
    );
    ring.position.y = 0.68;
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.y = 0.35;
    g.add(ped, sphere, ring);
  } else if (k === "sword" || k === "shield") {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 12), darkMetal);
    plinth.position.y = 0.11;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.04), new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 }));
    blade.position.y = 0.72;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.09), goldMat);
    guard.position.y = 0.36;
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 0.08, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, metalness: 0.4, roughness: 0.3, clearcoat: 0.7 })
    );
    shield.rotation.x = Math.PI / 2;
    shield.position.set(0.16, 0.48, 0.12);
    g.add(plinth, blade, guard, ...(k === "shield" ? [shield] : []));
  } else if (k === "house" || k === "mosque_bld" || k === "church_bld" || k === "temple_bld") {
    const mini = buildLandmarkArchitecture(
      k === "mosque_bld" ? "mosque" : k === "church_bld" ? "church" : k === "temple_bld" ? "temple" : "home_outside"
    );
    mini.scale.setScalar(0.35 * prop.scale);
    mini.position.z = 1.4;
    return mini;
  } else if (k === "cactus") {
    const cacMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
    const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.85, 8, 12), cacMat);
    stem.position.y = 0.55;
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.38, 8, 10), cacMat);
    armL.position.set(-0.22, 0.65, 0);
    armL.rotation.z = 0.45;
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 8, 10), cacMat);
    armR.position.set(0.22, 0.52, 0);
    armR.rotation.z = -0.45;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
    bloom.position.set(0, 1.12, 0);
    g.add(stem, armL, armR, bloom);
  } else if (k === "gear" || k === "battery" || k === "sun_panel" || k === "laptop" || k === "server" || k === "chart") {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.36), darkMetal);
    pod.position.y = 0.32;
    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.34, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0ea5e9, emissiveIntensity: 0.9 })
    );
    glow.position.set(0, 0.36, 0.19);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), goldMat);
    bar1.position.set(-0.16, 0.68, 0);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.12), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.5 }));
    bar2.position.set(0.02, 0.76, 0);
    const bar3 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.6 }));
    bar3.position.set(0.2, 0.83, 0);
    g.add(pod, glow, bar1, bar2, bar3);
  } else if (k === "key") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), goldMat);
    ring.position.y = 0.78;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.58, 10), goldMat);
    shaft.position.y = 0.36;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.05), goldMat);
    tooth.position.set(0.08, 0.18, 0);
    g.add(ring, shaft, tooth);
  } else if (k === "flag") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 12), darkMetal);
    base.position.y = 0.07;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 10), goldMat);
    pole.position.y = 0.78;
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.34, 0.04),
      new THREE.MeshPhysicalMaterial({ color: 0xe11d48, roughness: 0.55, sheen: 0.8 })
    );
    cloth.position.set(0.32, 1.28, 0);
    g.add(base, pole, cloth);
  } else {
    // Glowing multifaceted crystal emblem for "heart" | "idea_spark" | "robot" fallback
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.18, 14), darkMetal);
    stand.position.y = 0.09;
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshPhysicalMaterial({
        color: k === "heart" ? 0xfb7185 : 0xfbbf24,
        emissive: k === "heart" ? 0xe11d48 : 0xf59e0b,
        emissiveIntensity: 0.75,
        clearcoat: 1.0,
        roughness: 0.12,
      })
    );
    crystal.position.y = 0.54;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.025, 8, 22),
      goldMat
    );
    halo.rotation.x = Math.PI / 2.4;
    halo.position.y = 0.54;
    g.add(stand, crystal, halo);
  }

  g.scale.setScalar(prop.scale);
  if (prop.rotationY) g.rotation.y = prop.rotationY;
  return g;
}

function buildPartGeometry(shape: PixarCustom3DPart["shape"]): THREE.BufferGeometry {
  switch (shape) {
    case "box":
      return new THREE.BoxGeometry(1, 1, 1);
    case "cylinder":
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
    case "cone":
      return new THREE.ConeGeometry(0.5, 1, 18);
    case "torus":
      return new THREE.TorusGeometry(0.5, 0.16, 12, 24);
    case "octahedron":
      return new THREE.OctahedronGeometry(0.5, 0);
    case "capsule":
      return new THREE.CapsuleGeometry(0.35, 0.5, 8, 14);
    case "dodecahedron":
      return new THREE.DodecahedronGeometry(0.5, 0);
    case "ring":
      return new THREE.TorusGeometry(0.5, 0.08, 12, 28);
    case "sphere":
    default:
      return new THREE.SphereGeometry(0.5, 20, 16);
  }
}

function buildCustomBlueprintObject(bp: PixarCustom3DObject): THREE.Group {
  const g = new THREE.Group();
  addPropContactShadow(g, 0.42);
  const parts = Array.isArray(bp.parts) ? bp.parts.slice(0, 12) : [];

  for (const part of parts) {
    const geo = buildPartGeometry(part.shape);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(part.color || "#fbbf24"),
      roughness: Math.max(0.15, Math.min(0.95, part.roughness ?? 0.35)),
      metalness: Math.max(0, Math.min(0.95, part.metalness ?? 0.2)),
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      ...(part.emissive
        ? {
            emissive: new THREE.Color(part.emissive),
            emissiveIntensity: Math.max(0, Math.min(2, part.emissiveIntensity ?? 0.65)),
          }
        : {}),
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      part.pos?.[0] ?? 0,
      Math.max(0.05, part.pos?.[1] ?? 0.35),
      part.pos?.[2] ?? 0
    );
    if (part.rot) {
      mesh.rotation.set(part.rot[0] ?? 0, part.rot[1] ?? 0, part.rot[2] ?? 0);
    }
    mesh.scale.set(
      Math.max(0.05, Math.min(3.5, part.scale?.[0] ?? 0.5)),
      Math.max(0.05, Math.min(3.5, part.scale?.[1] ?? 0.5)),
      Math.max(0.05, Math.min(3.5, part.scale?.[2] ?? 0.5))
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }

  g.position.set(bp.x ?? 0, bp.y ?? 0, bp.z ?? -1.5);
  g.scale.setScalar(Math.max(0.4, Math.min(2.2, bp.scale ?? 1)));
  if (bp.rotationY) g.rotation.y = bp.rotationY;

  if (bp.floatBob) {
    g.userData.customFloat = true;
    g.userData.baseY = g.position.y;
  }
  if (bp.spinSpeed && Math.abs(bp.spinSpeed) > 0.001) {
    g.userData.customSpinSpeed = bp.spinSpeed;
  }
  return g;
}

export function buildPixarWorldEnvironment(opts: {
  setting: SceneSetting;
  mood: PixarLightingMood;
  atmosphere: AtmosphereKind;
  props: PixarWorldProp[];
  environmentDesign?: PixarEnvironmentDesign;
  customObjects?: PixarCustom3DObject[];
  maxAnisotropy?: number;
}): {
  worldGroup: THREE.Group;
  particles: THREE.Points | null;
  disposeTextures: THREE.Texture[];
} {
  const worldGroup = new THREE.Group();
  const disposeTextures: THREE.Texture[] = [];
  const moodCfg = PIXAR_MOOD_CONFIGS.find((m) => m.id === opts.mood) ?? PIXAR_MOOD_CONFIGS[0];
  const design = opts.environmentDesign;

  // Sky Dome tailored to story mood or AI EnvironmentDesign
  const sky = buildSkyDome(
    design?.skyTopHex || moodCfg.skyTop,
    design?.skyHorizonHex || moodCfg.skyBottom
  );
  if ((sky.material as THREE.MeshBasicMaterial).map) {
    disposeTextures.push((sky.material as THREE.MeshBasicMaterial).map!);
  }
  worldGroup.add(sky);

  // Celestial Bodies & Volumetric Drifting Clouds
  worldGroup.add(buildCelestialAndClouds(design, opts.setting));

  // Ground Plane with Setting-matched procedural surface texture
  const texKind =
    opts.setting === "home_inside"
      ? "wood"
      : opts.setting === "desert"
      ? "sand"
      : opts.setting === "space" || opts.setting === "lab"
      ? "grid"
      : "cobble";
  const groundTex = makeCheckerOrWoodTexture(texKind);
  groundTex.anisotropy = Math.min(8, Math.max(1, opts.maxAnisotropy ?? 4));
  disposeTextures.push(groundTex);

  const defaultGroundTint =
    opts.setting === "forest" || opts.setting === "village" || opts.setting === "home_outside"
      ? 0x4d7c4f
      : opts.setting === "ocean"
      ? 0x0284c7
      : 0xffffff;
  const groundColor = design?.groundHex ? new THREE.Color(design.groundHex) : new THREE.Color(defaultGroundTint);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(38, 48),
    new THREE.MeshStandardMaterial({
      map: texKind === "cobble" && (design?.groundHex || defaultGroundTint !== 0xffffff) ? undefined : groundTex,
      color: groundColor,
      roughness: 0.78,
      metalness: 0.04,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  worldGroup.add(ground);

  // Hills, Water Ponds/Streams, Instanced Flowers & River Stones
  worldGroup.add(buildSculptedHillsAndFoliage(design, opts.setting));

  // Volumetric Pixar Lighting Rig
  const hemi = new THREE.HemisphereLight(moodCfg.hemiSkyHex, moodCfg.hemiGroundHex, 1.08);
  worldGroup.add(hemi);

  const keyLight = new THREE.DirectionalLight(moodCfg.keyHex, moodCfg.keyIntensity);
  keyLight.position.set(5.5, 8.5, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.camera.left = -7;
  keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.0005;
  worldGroup.add(keyLight);

  const rimLight = new THREE.DirectionalLight(moodCfg.rimHex, moodCfg.rimIntensity);
  rimLight.position.set(-5.0, 4.5, -5.5);
  worldGroup.add(rimLight);

  // Setting Architecture + Optional Story Hero Landmark
  worldGroup.add(buildLandmarkArchitecture(opts.setting));
  const landmark = design?.heroLandmark ? buildHeroStoryLandmark(design.heroLandmark) : null;
  if (landmark) {
    worldGroup.add(landmark);
  }

  // Standard 3D Scene Props
  for (const prop of opts.props) {
    const pMesh = buildGenericPropMesh(prop);
    pMesh.position.set(prop.x, 0, prop.z);
    worldGroup.add(pMesh);
  }

  // Smart Story-Generated Procedural Custom 3D Objects
  if (opts.customObjects && opts.customObjects.length > 0) {
    for (const bp of opts.customObjects) {
      worldGroup.add(buildCustomBlueprintObject(bp));
    }
  }

  // Atmospheric Particles (Fireflies / Snow / Stars / Confetti / Dust)
  let particles: THREE.Points | null = null;
  if (opts.atmosphere !== "none") {
    const count = 110;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 1] = 0.35 + Math.random() * 5.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pColor =
      opts.atmosphere === "fireflies" || opts.atmosphere === "sparks"
        ? 0xfef08a
        : opts.atmosphere === "confetti"
        ? 0xf472b6
        : opts.atmosphere === "stars"
        ? 0x7dd3fc
        : 0xffffff;
    const pMat = new THREE.PointsMaterial({
      color: pColor,
      size: opts.atmosphere === "stars" ? 0.13 : 0.095,
      transparent: true,
      opacity: 0.88,
    });
    particles = new THREE.Points(pGeo, pMat);
    worldGroup.add(particles);
  }

  return { worldGroup, particles, disposeTextures };
}
