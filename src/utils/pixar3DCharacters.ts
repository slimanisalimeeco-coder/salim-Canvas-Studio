import * as THREE from "three";
import type {
  PixarAction,
  PixarCharacterActor,
  PixarExpression,
} from "./pixar3DTypes";

export interface PixarRigRefs {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  mouthMesh: THREE.Mesh;
  mouthFrown?: THREE.Mesh;
  mouthOpenO?: THREE.Mesh;
  leftBrow?: THREE.Object3D;
  rightBrow?: THREE.Object3D;
  leftTear?: THREE.Mesh;
  rightTear?: THREE.Mesh;
  sweatDrop?: THREE.Mesh;
  foxEarL?: THREE.Object3D;
  foxEarR?: THREE.Object3D;
  robotEyeL?: THREE.Mesh;
  robotEyeR?: THREE.Mesh;
  tailPivot?: THREE.Group;
  capePivot?: THREE.Group;
  leftWingPivot?: THREE.Group;
  rightWingPivot?: THREE.Group;
  baseBodyY: number;
  baseScale: number;
}

function addCharacterContactShadow(root: THREE.Group, radius = 0.48) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x050814,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), mat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);
}

function buildHumanHairStyle(
  headPivot: THREE.Group,
  hairMat: THREE.MeshPhysicalMaterial,
  secondaryClothMat: THREE.MeshPhysicalMaterial,
  style: NonNullable<PixarCharacterActor["hairStyle"]>,
  isElder: boolean
) {
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.376, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  crown.position.set(0, 0.39, -0.025);
  crown.castShadow = true;
  headPivot.add(crown);

  if (style === "long_flowing") {
    const backWaveL = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 8, 14), hairMat);
    backWaveL.position.set(-0.22, 0.14, -0.22);
    backWaveL.rotation.z = 0.14;
    backWaveL.castShadow = true;
    const backWaveR = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 8, 14), hairMat);
    backWaveR.position.set(0.22, 0.14, -0.22);
    backWaveR.rotation.z = -0.14;
    backWaveR.castShadow = true;
    const backCenter = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.45, 8, 14), hairMat);
    backCenter.position.set(0, 0.12, -0.28);
    backCenter.castShadow = true;
    const sideBang = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), hairMat);
    sideBang.position.set(0.12, 0.65, 0.18);
    sideBang.scale.set(1.35, 0.65, 0.9);
    headPivot.add(backWaveL, backWaveR, backCenter, sideBang);
  } else if (style === "curly_crown") {
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.75, 0.04, 0.18],
      [-0.22, 0.68, 0.06, 0.16],
      [0.22, 0.68, 0.06, 0.16],
      [-0.34, 0.5, 0.0, 0.15],
      [0.34, 0.5, 0.0, 0.15],
      [-0.18, 0.58, -0.26, 0.17],
      [0.18, 0.58, -0.26, 0.17],
      [0, 0.66, -0.28, 0.18],
    ];
    for (const [x, y, z, r] of puffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hairMat);
      puff.position.set(x, y, z);
      puff.castShadow = true;
      headPivot.add(puff);
    }
  } else if (style === "classic_bob") {
    for (const s of [-1, 1] as const) {
      const cheekCurtain = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 8, 12), hairMat);
      cheekCurtain.position.set(s * 0.31, 0.28, 0.02);
      cheekCurtain.rotation.z = -s * 0.08;
      cheekCurtain.castShadow = true;
      headPivot.add(cheekCurtain);
    }
    const bangs = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 10, 18, Math.PI), hairMat);
    bangs.position.set(0, 0.56, 0.22);
    bangs.rotation.x = 0.4;
    headPivot.add(bangs);
  } else if (style === "noble_bun") {
    const topBun = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), hairMat);
    topBun.position.set(0, 0.84, -0.1);
    topBun.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 20), secondaryClothMat);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.set(0, 0.74, -0.09);
    headPivot.add(topBun, ribbon);
  } else if (style === "wizard_locks") {
    for (const s of [-1, 1] as const) {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.46, 8, 12), hairMat);
      lock.position.set(s * 0.29, 0.16, -0.14);
      headPivot.add(lock);
    }
  } else {
    // "hero_sweep" & "short_tousled"
    const sweepScale = style === "hero_sweep" ? 1.25 : 0.95;
    const tuftOffsets: Array<[number, number, number, number]> = [
      [0, 0.72, 0.12, 0.15 * sweepScale],
      [-0.14, 0.69, 0.1, 0.13],
      [0.15, 0.68, 0.08, 0.13],
      [-0.24, 0.56, 0.05, 0.12],
      [0.24, 0.56, 0.05, 0.12],
    ];
    for (const [x, y, z, r] of tuftOffsets) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), hairMat);
      tuft.position.set(x, y, z);
      tuft.scale.set(1.15, 0.85, 1.05);
      tuft.castShadow = true;
      headPivot.add(tuft);
    }
  }

  if (isElder) {
    const beard = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.34, 16),
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.6, sheen: 0.6 })
    );
    beard.rotation.x = Math.PI;
    beard.position.set(0, 0.1, 0.2);
    headPivot.add(beard);
  }
}

function attachHumanAccessory(opts: {
  actor: PixarCharacterActor;
  headPivot: THREE.Group;
  bodyPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  secondaryClothMat: THREE.MeshPhysicalMaterial;
}): {
  capePivot?: THREE.Group;
  leftWingPivot?: THREE.Group;
  rightWingPivot?: THREE.Group;
} {
  const acc = opts.actor.accessory ?? "none";
  if (acc === "none") return {};

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 0.7,
  });

  if (acc === "glasses") {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.34,
      roughness: 0.05,
      clearcoat: 1.0,
    });
    for (const s of [-1, 1] as const) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 8, 20), frameMat);
      rim.position.set(s * 0.14, 0.39, 0.39);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.092, 16), lensMat);
      lens.position.set(s * 0.14, 0.39, 0.388);
      opts.headPivot.add(rim, lens);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 8), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.4, 0.39);
    opts.headPivot.add(bridge);
  } else if (acc === "crown") {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.11, 18), goldMat);
    band.position.set(0, 0.76, 0);
    opts.headPivot.add(band);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 8), goldMat);
      tip.position.set(Math.cos(a) * 0.18, 0.86, Math.sin(a) * 0.18);
      opts.headPivot.add(tip);
    }
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.042, 0),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7, clearcoat: 1 })
    );
    gem.position.set(0, 0.78, 0.21);
    opts.headPivot.add(gem);
  } else if (acc === "explorer_hat") {
    const hatMat = new THREE.MeshPhysicalMaterial({ color: 0x92400e, roughness: 0.65, sheen: 0.5 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 0.05, 22), hatMat);
    brim.position.set(0, 0.66, -0.01);
    brim.castShadow = true;
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.26, 20), hatMat);
    dome.position.set(0, 0.79, -0.01);
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 22), opts.secondaryClothMat);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.set(0, 0.69, -0.01);
    opts.headPivot.add(brim, dome, ribbon);
  } else if (acc === "wizard_hat") {
    const hatMat = new THREE.MeshPhysicalMaterial({ color: 0x312e81, roughness: 0.55, sheen: 0.85 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.04, 24), hatMat);
    brim.position.set(0, 0.65, -0.01);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.68, 20), hatMat);
    cone.position.set(0, 0.98, -0.04);
    cone.rotation.x = -0.15;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 22), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.68, -0.01);
    const starTip = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.06, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.1 })
    );
    starTip.position.set(0, 1.32, -0.1);
    opts.headPivot.add(brim, cone, band, starTip);
  } else if (acc === "headphones") {
    const bandMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.3, clearcoat: 0.7 });
    const cupMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(opts.actor.secondaryColor || "#38bdf8"),
      emissive: new THREE.Color(opts.actor.secondaryColor || "#38bdf8"),
      emissiveIntensity: 0.4,
      clearcoat: 0.9,
      roughness: 0.2,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.032, 10, 24, Math.PI), bandMat);
    arc.position.set(0, 0.41, 0);
    opts.headPivot.add(arc);
    for (const s of [-1, 1] as const) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), cupMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(s * 0.39, 0.37, 0);
      opts.headPivot.add(cup);
    }
  } else if (acc === "backpack") {
    const packMat = new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.6, sheen: 0.5 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.24), packMat);
    pack.position.set(0, 0.36, -0.34);
    pack.castShadow = true;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.26), opts.secondaryClothMat);
    flap.position.set(0, 0.55, -0.34);
    opts.bodyPivot.add(pack, flap);
  } else if (acc === "lantern_staff") {
    const staffMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.35, 10), staffMat);
    pole.position.set(0.08, -0.05, 0.12);
    const lantern = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
    );
    lantern.position.set(0.08, 0.64, 0.12);
    opts.rightArmPivot.add(pole, lantern);
  } else if (acc === "cape") {
    const capePivot = new THREE.Group();
    capePivot.position.set(0, 0.62, -0.22);
    const capeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(opts.actor.capeColor || opts.actor.secondaryColor || "#e11d48"),
      roughness: 0.62,
      sheen: 0.9,
      side: THREE.DoubleSide,
    });
    const capeGeo = new THREE.CylinderGeometry(0.22, 0.44, 0.85, 14, 1, true, Math.PI * 0.72, Math.PI * 0.56);
    const capeMesh = new THREE.Mesh(capeGeo, capeMat);
    capeMesh.position.set(0, -0.42, -0.04);
    capeMesh.rotation.x = 0.18;
    capeMesh.castShadow = true;
    capePivot.add(capeMesh);
    opts.bodyPivot.add(capePivot);
    return { capePivot };
  } else if (acc === "wings") {
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.82,
      roughness: 0.18,
      clearcoat: 0.9,
      side: THREE.DoubleSide,
    });
    const makeWing = (side: -1 | 1) => {
      const wp = new THREE.Group();
      wp.position.set(side * 0.14, 0.48, -0.25);
      const upper = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), wingMat);
      upper.scale.set(1.5, 0.68, 0.14);
      upper.position.set(side * 0.28, 0.12, -0.05);
      upper.rotation.z = side * 0.42;
      const lower = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), wingMat);
      lower.scale.set(1.25, 0.58, 0.12);
      lower.position.set(side * 0.22, -0.1, -0.04);
      lower.rotation.z = -side * 0.3;
      wp.add(upper, lower);
      opts.bodyPivot.add(wp);
      return wp;
    };
    return { leftWingPivot: makeWing(-1), rightWingPivot: makeWing(1) };
  }

  return {};
}

function createIrisTexture(irisHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = irisHex;
  ctx.fillRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(64, 64, 16, 64, 64, 60);
  grad.addColorStop(0, "#090d16");
  grad.addColorStop(0.32, "#090d16");
  grad.addColorStop(0.35, irisHex);
  grad.addColorStop(0.82, irisHex);
  grad.addColorStop(1, "#0f172a");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();

  // Catchlights (classic Pixar luminous dual sparkle)
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  ctx.beginPath();
  ctx.arc(46, 44, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, 78, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHumanPixarCharacter(
  actor: PixarCharacterActor,
  irisTexture: THREE.Texture
): PixarRigRefs {
  const root = new THREE.Group();
  const baseScale = actor.scale || 1;
  root.scale.setScalar(baseScale);
  addCharacterContactShadow(root, 0.48);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.skinTone || "#ecc09b"),
    roughness: 0.42,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color("#ffb4a2"),
  });

  const primaryClothMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.primaryColor || "#38bdf8"),
    roughness: 0.68,
    metalness: 0.04,
    sheen: 0.85,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color("#ffffff"),
  });

  const secondaryClothMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.secondaryColor || "#f59e0b"),
    roughness: 0.55,
    metalness: 0.12,
    sheen: 0.6,
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.hairColor || "#291d16"),
    roughness: 0.48,
    metalness: 0.05,
    sheen: 0.55,
    sheenColor: new THREE.Color("#94a3b8"),
  });

  const darkShoeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });

  const whiteSoleMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
  });

  // Legs + Chunky Pixar Sneakers
  const isGulfRobe = actor.outfit === "gulf";
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 0.54, 0);

    if (!isGulfRobe) {
      const thigh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.105, 0.26, 8, 16),
        secondaryClothMat
      );
      thigh.position.set(0, -0.22, 0);
      thigh.castShadow = true;
      legPivot.add(thigh);
    }

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.46, 0.04);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.32), whiteSoleMat);
    sole.position.set(0, -0.04, 0.02);
    sole.castShadow = true;

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.095, 0.14, 8, 14),
      darkShoeMat
    );
    upper.rotation.x = Math.PI / 2;
    upper.position.set(0, 0.02, 0.02);
    upper.castShadow = true;

    shoeGroup.add(sole, upper);
    legPivot.add(shoeGroup);
    return legPivot;
  };

  const leftLegPivot = makeLeg(-1);
  const rightLegPivot = makeLeg(1);
  root.add(leftLegPivot, rightLegPivot);

  // Volumetric Torso & Clothing
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.54, 0);
  root.add(bodyPivot);

  if (isGulfRobe) {
    // Full flowing sculpted 3D Thobe using LatheGeometry
    const thobePts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.32, 0),
      new THREE.Vector2(0.28, 0.28),
      new THREE.Vector2(0.25, 0.56),
      new THREE.Vector2(0.27, 0.72),
      new THREE.Vector2(0.13, 0.8),
      new THREE.Vector2(0.0, 0.8),
    ];
    const thobeGeo = new THREE.LatheGeometry(thobePts, 24);
    const thobeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.65,
      sheen: 0.85,
      sheenColor: new THREE.Color("#fffbeb"),
    });
    const thobe = new THREE.Mesh(thobeGeo, thobeMat);
    thobe.position.y = -0.36;
    thobe.castShadow = true;
    thobe.receiveShadow = true;
    bodyPivot.add(thobe);

    // Golden embroidered Bisht cape trim
    const bishtTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.026, 10, 24, Math.PI * 1.4),
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        metalness: 0.72,
        roughness: 0.28,
        clearcoat: 0.4,
      })
    );
    bishtTrim.rotation.x = Math.PI / 2;
    bishtTrim.rotation.z = -Math.PI * 0.2;
    bishtTrim.position.set(0, 0.36, 0.03);
    bodyPivot.add(bishtTrim);
  } else {
    // Sculpted Pixar Hoodie / Jacket / Tunic torso
    const torsoPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.25, 0.04),
      new THREE.Vector2(0.29, 0.26),
      new THREE.Vector2(0.26, 0.56),
      new THREE.Vector2(0.16, 0.66),
      new THREE.Vector2(0.0, 0.67),
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), primaryClothMat);
    torso.position.y = 0.0;
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyPivot.add(torso);

    // Rounded collar / scarf / cultural accent
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.045, 12, 24),
      secondaryClothMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.62, 0.01);
    collar.castShadow = true;
    bodyPivot.add(collar);

    // Belt / pocket trim
    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(0.275, 0.028, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0, 0.14, 0);
    bodyPivot.add(belt);

    if (actor.outfit === "chinese") {
      // Gold Frog Buttons down center
      for (let i = 0; i < 3; i++) {
        const btn = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.022, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25 })
        );
        btn.position.set(0, 0.28 + i * 0.12, 0.275);
        bodyPivot.add(btn);
      }
    } else if (actor.outfit === "african") {
      // Kente Geometric Sash
      const sash = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.56, 0.56),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
      );
      sash.rotation.z = 0.38;
      sash.position.set(0.02, 0.35, 0);
      bodyPivot.add(sash);
    }
  }

  // Arms with Sleeves + Plump 3D Hands
  const makeArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.31, 0.55, 0);

    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.082, 0.24, 8, 14),
      isGulfRobe
        ? new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.6, sheen: 0.7 })
        : primaryClothMat
    );
    sleeve.position.set(side * 0.03, -0.16, 0);
    sleeve.rotation.z = side * 0.12;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    // Rounded Plump Pixar Hand + Thumb
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), skinMat);
    hand.position.set(side * 0.06, -0.35, 0.02);
    hand.scale.set(0.95, 1.1, 0.85);
    hand.castShadow = true;
    armPivot.add(hand);

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), skinMat);
    thumb.position.set(side * 0.01, -0.33, 0.075);
    armPivot.add(thumb);

    return armPivot;
  };

  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  // Neck + Sculpted Pixar Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.68, 0);
  bodyPivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 16), skinMat);
  neck.position.set(0, 0.05, 0);
  headPivot.add(neck);

  // Rounded Cranium & Soft Cheeks
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 24), skinMat);
  cranium.position.set(0, 0.36, 0);
  cranium.scale.set(1.04, 1.0, 0.96);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  headPivot.add(cranium);

  const cheekMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    roughness: 0.65,
    transparent: true,
    opacity: 0.25,
  });
  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), skinMat);
    cheek.position.set(s * 0.19, 0.26, 0.22);
    cheek.scale.set(1.15, 0.85, 0.8);
    headPivot.add(cheek);

    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), cheekMat);
    blush.position.set(s * 0.2, 0.26, 0.275);
    blush.scale.set(1.2, 0.75, 0.45);
    headPivot.add(blush);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), skinMat);
    ear.position.set(s * 0.36, 0.34, -0.02);
    ear.scale.set(0.55, 1.0, 0.75);
    headPivot.add(ear);
  }

  // Cute Pixar Button Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), skinMat);
  nose.position.set(0, 0.31, 0.36);
  nose.scale.set(1.08, 0.88, 1.02);
  nose.castShadow = true;
  headPivot.add(nose);

  // Expressive Multi-Layered Pixar Eyes (Sclera + Iris + Glossy Cornea Dome + Eyelid)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 });
  const irisMat = new THREE.MeshStandardMaterial({ map: irisTexture, roughness: 0.15 });
  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.34,
  });

  const makeEye = (side: -1 | 1) => {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.14, 0.39, 0.295);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 16), scleraMat);
    sclera.scale.set(0.95, 1.12, 0.68);
    eyeGrp.add(sclera);

    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.056, 20), irisMat);
    iris.position.set(-side * 0.008, 0, 0.058);
    eyeGrp.add(iris);

    const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), corneaMat);
    cornea.position.set(0, 0, 0.024);
    cornea.scale.set(0.92, 1.06, 0.65);
    eyeGrp.add(cornea);

    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.094, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      skinMat
    );
    eyelid.scale.set(0.98, 1.15, 0.76);
    eyelid.rotation.x = -0.7;
    eyeGrp.add(eyelid);

    // Soft upper eyelash arc for expressive Pixar beauty
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.084, 0.011, 6, 14, Math.PI * 0.85),
      hairMat
    );
    lash.position.set(0, 0.032, 0.038);
    lash.rotation.z = Math.PI * 0.075;
    eyeGrp.add(lash);

    // Expressive Dynamic Eyebrow
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.019, 0.092, 6, 10),
      hairMat
    );
    brow.rotation.z = Math.PI / 2;
    brow.position.set(0, 0.135, 0.046);
    eyeGrp.add(brow);

    headPivot.add(eyeGrp);
    return { eyelid, brow };
  };

  const leftEyeParts = makeEye(-1);
  const rightEyeParts = makeEye(1);
  const leftEyelid = leftEyeParts.eyelid;
  const rightEyelid = rightEyeParts.eyelid;

  // Expressive Multi-Shape Mouth (Smile + Frown + Open-O / Lip-Sync)
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.42 });
  const mouthCavityMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, roughness: 0.35 });
  const mouthMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.018, 10, 18, Math.PI),
    mouthMat
  );
  mouthMesh.position.set(0, 0.19, 0.315);
  mouthMesh.rotation.z = Math.PI;
  headPivot.add(mouthMesh);

  const mouthFrown = new THREE.Mesh(
    new THREE.TorusGeometry(0.064, 0.017, 10, 18, Math.PI),
    mouthMat
  );
  mouthFrown.position.set(0, 0.135, 0.318);
  mouthFrown.visible = false;
  headPivot.add(mouthFrown);

  const mouthOpenO = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 14, 12),
    mouthCavityMat
  );
  mouthOpenO.scale.set(1.05, 0.85, 0.45);
  mouthOpenO.position.set(0, 0.168, 0.322);
  mouthOpenO.visible = false;
  headPivot.add(mouthOpenO);

  // Subtle Emotional Cues: Tears (sad) & Sweat Drop (scared)
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  const leftTear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), waterMat);
  leftTear.scale.set(0.8, 1.35, 0.65);
  leftTear.position.set(-0.145, 0.27, 0.34);
  leftTear.visible = false;
  const rightTear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), waterMat);
  rightTear.scale.set(0.8, 1.35, 0.65);
  rightTear.position.set(0.145, 0.27, 0.34);
  rightTear.visible = false;
  const sweatDrop = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.062, 10), waterMat);
  sweatDrop.position.set(0.28, 0.48, 0.24);
  sweatDrop.rotation.z = -0.15;
  sweatDrop.visible = false;
  headPivot.add(leftTear, rightTear, sweatDrop);

  // Hair OR Cultural 3D Headwear
  if (actor.outfit === "gulf") {
    // 3D Draped Ghutra + Black Agal Double Ring
    const ghutra = new THREE.Mesh(
      new THREE.SphereGeometry(0.385, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.65),
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.62, sheen: 0.8 })
    );
    ghutra.position.set(0, 0.38, -0.02);
    ghutra.castShadow = true;
    headPivot.add(ghutra);

    const drapeBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.4, 0.42, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7),
      new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.65, side: THREE.DoubleSide })
    );
    drapeBack.position.set(0, 0.22, -0.04);
    headPivot.add(drapeBack);

    const agal = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.036, 12, 28),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    agal.rotation.x = Math.PI / 2 - 0.14;
    agal.position.set(0, 0.56, -0.01);
    headPivot.add(agal);
  } else if (actor.outfit === "european") {
    // Classic Stylized Pixar Beret
    const beret = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 14),
      secondaryClothMat
    );
    beret.scale.set(1.12, 0.42, 1.12);
    beret.position.set(0.04, 0.66, -0.02);
    beret.rotation.z = -0.18;
    beret.castShadow = true;
    headPivot.add(beret);
  } else if (actor.outfit === "chinese") {
    // Tang Cap with Jade Finial
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.46),
      new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.5, sheen: 0.8 })
    );
    cap.position.set(0, 0.41, -0.01);
    headPivot.add(cap);
    const knot = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
    );
    knot.position.set(0, 0.79, -0.01);
    headPivot.add(knot);
  } else if (actor.outfit === "african") {
    // Woven Kufi Crown
    const kufi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.35, 0.16, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.55, sheen: 0.7 })
    );
    kufi.position.set(0, 0.65, -0.01);
    headPivot.add(kufi);
  } else {
    buildHumanHairStyle(
      headPivot,
      hairMat,
      secondaryClothMat,
      actor.hairStyle ?? (actor.archetype === "elder_mentor" ? "wizard_locks" : "hero_sweep"),
      actor.archetype === "elder_mentor"
    );
  }

  const attachedFx = attachHumanAccessory({
    actor,
    headPivot,
    bodyPivot,
    rightArmPivot,
    secondaryClothMat,
  });

  if (actor.hasMicProp) {
    const micGrp = new THREE.Group();
    micGrp.position.set(0.08, -0.34, 0.08);
    micGrp.rotation.x = -0.75;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.02, 0.22, 12),
      new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.3, clearcoat: 0.8 })
    );
    handle.position.y = 0.1;
    const flagBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.055, 0.068),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.45,
      })
    );
    flagBox.position.y = 0.19;
    const sponge = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
    );
    sponge.position.y = 0.245;
    micGrp.add(handle, flagBox, sponge);
    rightArmPivot.add(micGrp);
  }

  if (actor.roleBadge && actor.roleBadge !== "none") {
    const badgeColor =
      actor.roleBadge === "press"
        ? 0xef4444
        : actor.roleBadge === "science"
        ? 0x06b6d4
        : 0xfacc15;
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.14, 0.03),
      new THREE.MeshPhysicalMaterial({
        color: badgeColor,
        emissive: badgeColor,
        emissiveIntensity: 0.35,
        clearcoat: 0.9,
      })
    );
    badge.position.set(0.14, 0.44, 0.24);
    bodyPivot.add(badge);
  }

  return {
    root,
    bodyPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftEyelid,
    rightEyelid,
    mouthMesh,
    mouthFrown,
    mouthOpenO,
    leftBrow: leftEyeParts.brow,
    rightBrow: rightEyeParts.brow,
    leftTear,
    rightTear,
    sweatDrop,
    capePivot: attachedFx.capePivot,
    leftWingPivot: attachedFx.leftWingPivot,
    rightWingPivot: attachedFx.rightWingPivot,
    baseBodyY: 0.54,
    baseScale,
  };
}

function buildRobotPixarCharacter(actor: PixarCharacterActor): PixarRigRefs {
  const root = new THREE.Group();
  const baseScale = actor.scale || 1;
  root.scale.setScalar(baseScale);
  addCharacterContactShadow(root, 0.45);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.primaryColor || "#f8fafc"),
    roughness: 0.18,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.secondaryColor || "#38bdf8"),
    emissive: new THREE.Color(actor.secondaryColor || "#38bdf8"),
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });

  const darkVisorMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const makeFoot = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.17, 0.35, 0);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 8, 14), shellMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -0.25, 0.03);
    foot.castShadow = true;
    legPivot.add(foot);
    return legPivot;
  };
  const leftLegPivot = makeFoot(-1);
  const rightLegPivot = makeFoot(1);
  root.add(leftLegPivot, rightLegPivot);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.42, 0);
  root.add(bodyPivot);

  const pod = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 20), shellMat);
  pod.scale.set(1.0, 1.28, 0.92);
  pod.position.set(0, 0.34, 0);
  pod.castShadow = true;
  bodyPivot.add(pod);

  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 22), accentMat);
  coreRing.position.set(0, 0.36, 0.31);
  bodyPivot.add(coreRing);

  const makeArm = (side: -1 | 1): THREE.Group => {
    const p = new THREE.Group();
    p.position.set(side * 0.38, 0.44, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 8, 14), shellMat);
    arm.position.set(side * 0.04, -0.14, 0);
    arm.castShadow = true;
    p.add(arm);
    return p;
  };
  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.82, 0);
  bodyPivot.add(headPivot);

  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.33, 24, 20), shellMat);
  headShell.scale.set(1.12, 0.94, 0.96);
  headShell.position.set(0, 0.28, 0);
  headShell.castShadow = true;
  headPivot.add(headShell);

  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), darkVisorMat);
  visor.scale.set(1.1, 0.72, 0.65);
  visor.position.set(0, 0.28, 0.16);
  headPivot.add(visor);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), accentMat);
  eyeL.position.set(-0.11, 0.29, 0.33);
  eyeL.scale.set(1.0, 1.35, 0.4);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), accentMat);
  eyeR.position.set(0.11, 0.29, 0.33);
  eyeR.scale.set(1.0, 1.35, 0.4);
  headPivot.add(eyeL, eyeR);

  const dummyMat = new THREE.MeshBasicMaterial({ visible: false });
  const leftEyelid = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), dummyMat);
  const rightEyelid = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), dummyMat);
  const mouthMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.016, 0.022), accentMat);
  mouthMesh.position.set(0, 0.19, 0.33);
  const mouthOpenO = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), accentMat);
  mouthOpenO.scale.set(1.1, 0.75, 0.35);
  mouthOpenO.position.set(0, 0.19, 0.332);
  mouthOpenO.visible = false;
  headPivot.add(leftEyelid, rightEyelid, mouthMesh, mouthOpenO);

  return {
    root,
    bodyPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftEyelid,
    rightEyelid,
    mouthMesh,
    mouthOpenO,
    robotEyeL: eyeL,
    robotEyeR: eyeR,
    baseBodyY: 0.42,
    baseScale,
  };
}

function buildFoxPixarCharacter(
  actor: PixarCharacterActor,
  irisTexture: THREE.Texture
): PixarRigRefs {
  const root = new THREE.Group();
  const baseScale = actor.scale || 1;
  root.scale.setScalar(baseScale);
  addCharacterContactShadow(root, 0.42);

  const furMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(actor.primaryColor || "#ea580c"),
    roughness: 0.72,
    sheen: 0.92,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color("#fed7aa"),
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff7ed,
    roughness: 0.7,
    sheen: 0.8,
  });

  const makePaw = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.14, 0.38, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.2, 8, 12), furMat);
    leg.position.set(0, -0.18, 0);
    leg.castShadow = true;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), creamMat);
    paw.position.set(0, -0.32, 0.04);
    legPivot.add(leg, paw);
    return legPivot;
  };
  const leftLegPivot = makePaw(-1);
  const rightLegPivot = makePaw(1);
  root.add(leftLegPivot, rightLegPivot);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.42, 0);
  root.add(bodyPivot);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.32, 10, 18), furMat);
  torso.position.set(0, 0.25, 0);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), creamMat);
  belly.position.set(0, 0.25, 0.11);
  belly.scale.set(0.9, 1.3, 0.65);
  bodyPivot.add(belly);

  // Fluffy Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.16, -0.18);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 8, 14), furMat);
  tail.rotation.x = -0.95;
  tail.position.set(0, 0.1, -0.22);
  tail.castShadow = true;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), creamMat);
  tailTip.position.set(0, 0.24, -0.4);
  tailPivot.add(tail, tailTip);
  bodyPivot.add(tailPivot);

  const makeArm = (side: -1 | 1): THREE.Group => {
    const p = new THREE.Group();
    p.position.set(side * 0.24, 0.4, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.2, 8, 12), furMat);
    arm.position.set(side * 0.03, -0.13, 0);
    arm.castShadow = true;
    p.add(arm);
    return p;
  };
  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.56, 0.02);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 18), furMat);
  head.position.set(0, 0.28, 0);
  head.scale.set(1.12, 0.95, 1.0);
  head.castShadow = true;
  headPivot.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), creamMat);
  snout.position.set(0, 0.2, 0.25);
  snout.scale.set(1.05, 0.72, 1.15);
  headPivot.add(snout);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.15, clearcoat: 0.8 })
  );
  nose.position.set(0, 0.23, 0.39);
  headPivot.add(nose);

  const foxEars: THREE.Mesh[] = [];
  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 14), furMat);
    ear.position.set(s * 0.2, 0.58, -0.02);
    ear.rotation.z = -s * 0.25;
    ear.castShadow = true;
    headPivot.add(ear);
    foxEars.push(ear);
  }

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ map: irisTexture, roughness: 0.15 });
  const makeEye = (s: -1 | 1) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), scleraMat);
    sclera.position.set(s * 0.12, 0.33, 0.25);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.048, 16), irisMat);
    iris.position.set(s * 0.115, 0.33, 0.318);
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      furMat
    );
    lid.position.set(s * 0.12, 0.33, 0.25);
    lid.rotation.x = -0.8;
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015, 0.068, 6, 8),
      furMat
    );
    brow.rotation.z = Math.PI / 2;
    brow.position.set(s * 0.12, 0.435, 0.295);
    headPivot.add(sclera, iris, lid, brow);
    return { lid, brow };
  };
  const leftFoxEye = makeEye(-1);
  const rightFoxEye = makeEye(1);
  const leftEyelid = leftFoxEye.lid;
  const rightEyelid = rightFoxEye.lid;

  const mouthMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.014, 8, 14, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d })
  );
  mouthMesh.position.set(0, 0.14, 0.34);
  mouthMesh.rotation.z = Math.PI;
  headPivot.add(mouthMesh);

  const mouthFrown = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.013, 8, 14, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d })
  );
  mouthFrown.position.set(0, 0.1, 0.34);
  mouthFrown.visible = false;
  headPivot.add(mouthFrown);

  const mouthOpenO = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x450a0a })
  );
  mouthOpenO.scale.set(1.0, 0.9, 0.45);
  mouthOpenO.position.set(0, 0.13, 0.345);
  mouthOpenO.visible = false;
  headPivot.add(mouthOpenO);

  return {
    root,
    bodyPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftEyelid,
    rightEyelid,
    mouthMesh,
    mouthFrown,
    mouthOpenO,
    leftBrow: leftFoxEye.brow,
    rightBrow: rightFoxEye.brow,
    foxEarL: foxEars[0],
    foxEarR: foxEars[1],
    tailPivot,
    baseBodyY: 0.42,
    baseScale,
  };
}

export function buildPixarCharacterRig(actor: PixarCharacterActor): PixarRigRefs {
  const irisColors = ["#0284c7", "#059669", "#7c3aed", "#b45309", "#1d4ed8"];
  const hash = actor.name.split("").reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const resolvedIris =
    actor.eyeColor && /^#[0-9a-fA-F]{6}$/.test(actor.eyeColor)
      ? actor.eyeColor
      : irisColors[hash % irisColors.length];
  const irisTex = createIrisTexture(resolvedIris);

  if (actor.archetype === "cute_robot") {
    return buildRobotPixarCharacter(actor);
  }
  if (actor.archetype === "fox_companion") {
    return buildFoxPixarCharacter(actor, irisTex);
  }
  return buildHumanPixarCharacter(actor, irisTex);
}

export function animatePixarCharacterRig(
  rig: PixarRigRefs,
  actor: PixarCharacterActor,
  tNorm: number,
  elapsedSec: number,
  isSpeaking: boolean,
  mouthOpen = 0,
  physicsFx?: { squashY?: number; windX?: number; impactLean?: number },
  faceCameraOverride = false
) {
  const action: PixarAction = actor.action;
  const exp: PixarExpression = actor.expression;
  const isFacingCamera = Boolean(
    faceCameraOverride ||
      (actor.faceCamera === true && action !== "walk" && action !== "run" && action !== "jump")
  );

  const isStudioPress = isFacingCamera && actor.roleBadge === "press";
  const preventJumpBounce = Boolean(isFacingCamera || actor.roleBadge === "press");

  const easeX = isStudioPress ? actor.startX : actor.startX + (actor.endX - actor.startX) * tNorm;
  const facingYaw = isFacingCamera
    ? Math.sin(elapsedSec * 0.45) * (isStudioPress ? 0.025 : 0.04)
    : actor.facingRight
    ? Math.PI * 0.28
    : -Math.PI * 0.28;
  const shiverX =
    !preventJumpBounce && (exp === "scared" || action === "scared_recoil")
      ? Math.sin(elapsedSec * 42) * 0.018
      : 0;
  rig.root.position.set(easeX + shiverX, 0, actor.zPos);
  rig.root.rotation.y = facingYaw;

  // Volume-preserving Pixar Squash & Stretch anchored cleanly at ground y=0 (disabled for calm broadcast presenters)
  const sqY = preventJumpBounce ? 1.0 : Math.max(0.65, Math.min(1.4, physicsFx?.squashY ?? 1.0));
  const invSqrt = 1 / Math.sqrt(sqY);
  rig.root.scale.set(
    rig.baseScale * invSqrt,
    rig.baseScale * sqY,
    rig.baseScale * invSqrt
  );

  // Periodic natural Pixar blink + Emotional eyelid aperture
  const blinkCycle = (elapsedSec * 0.9 + (actor.startX + 3) * 0.4) % 3.6;
  const blinkAmt = blinkCycle < 0.14 ? Math.sin((blinkCycle / 0.14) * Math.PI) : 0;
  let baseLid = -0.75;
  if (exp === "surprised" || exp === "scared") baseLid = -1.02;
  else if (exp === "sad" || exp === "calm") baseLid = -0.45;
  else if (exp === "angry" || exp === "determined") baseLid = -0.58;
  rig.leftEyelid.rotation.x = baseLid + blinkAmt * 0.95;
  rig.rightEyelid.rotation.x = baseLid + blinkAmt * 0.95;

  // Dynamic Eyebrow Rig
  if (rig.leftBrow && rig.rightBrow) {
    let browZ = 0.08;
    let browY = rig.foxEarL ? 0.435 : 0.135;
    if (exp === "sad" || exp === "scared") {
      browZ = -0.28; // inner-up worried arch
      browY += 0.014;
    } else if (exp === "angry" || exp === "determined") {
      browZ = exp === "angry" ? 0.34 : 0.22; // furrowed V-angle
      browY -= 0.012;
    } else if (exp === "surprised" || exp === "excited") {
      browZ = 0.04;
      browY += 0.025;
    } else if (exp === "curious") {
      rig.leftBrow.rotation.z = Math.PI / 2 + 0.18;
      rig.rightBrow.rotation.z = Math.PI / 2 - 0.12;
      rig.leftBrow.position.y = browY + 0.022;
      rig.rightBrow.position.y = browY - 0.008;
    }
    if (exp !== "curious") {
      rig.leftBrow.rotation.z = Math.PI / 2 - browZ;
      rig.rightBrow.rotation.z = Math.PI / 2 + browZ;
      rig.leftBrow.position.y = browY;
      rig.rightBrow.position.y = browY;
    }
  }

  // Robot Visor Expressive Eyes
  if (rig.robotEyeL && rig.robotEyeR) {
    const scaleY =
      blinkAmt > 0.35
        ? 0.25
        : exp === "surprised" || exp === "scared"
        ? 1.75
        : exp === "sad"
        ? 0.85
        : exp === "happy" || exp === "excited"
        ? 1.15
        : 1.35;
    rig.robotEyeL.scale.set(1.0, scaleY, 0.4);
    rig.robotEyeR.scale.set(1.0, scaleY, 0.4);
    rig.robotEyeL.rotation.z = exp === "sad" ? 0.26 : exp === "angry" ? -0.26 : 0;
    rig.robotEyeR.rotation.z = exp === "sad" ? -0.26 : exp === "angry" ? 0.26 : 0;
  }

  // Tears & Sweat Visual Indicators
  if (rig.leftTear && rig.rightTear) {
    const isSad = exp === "sad" || action === "sad_slump";
    rig.leftTear.visible = isSad;
    rig.rightTear.visible = isSad;
    if (isSad) {
      const drop = (elapsedSec * 0.45) % 1;
      rig.leftTear.position.y = 0.29 - drop * 0.08;
      rig.rightTear.position.y = 0.29 - ((drop + 0.4) % 1) * 0.08;
    }
  }
  if (rig.sweatDrop) {
    const isScared = exp === "scared" || action === "scared_recoil";
    rig.sweatDrop.visible = isScared;
    if (isScared) {
      rig.sweatDrop.position.y = 0.5 - ((elapsedSec * 0.8) % 1) * 0.08;
    }
  }

  // Expressive Mouth & Accurate Word-Synced Lip Aperture
  const activeMouth =
    mouthOpen > 0.06
      ? mouthOpen
      : isSpeaking || action === "talk"
      ? 0.35 + 0.45 * Math.abs(Math.sin(elapsedSec * 15))
      : 0;

  if (activeMouth > 0.08) {
    rig.mouthMesh.visible = false;
    if (rig.mouthFrown) rig.mouthFrown.visible = false;
    if (rig.mouthOpenO) {
      rig.mouthOpenO.visible = true;
      rig.mouthOpenO.scale.set(
        0.85 + activeMouth * 0.35,
        0.35 + activeMouth * 1.15,
        0.48
      );
    } else {
      rig.mouthMesh.visible = true;
      rig.mouthMesh.scale.set(1.0, 0.7 + activeMouth * 0.8, 1.0);
    }
  } else if (exp === "sad" || exp === "scared" || exp === "angry") {
    rig.mouthMesh.visible = false;
    if (rig.mouthOpenO) rig.mouthOpenO.visible = false;
    if (rig.mouthFrown) {
      rig.mouthFrown.visible = true;
      rig.mouthFrown.scale.set(exp === "scared" ? 0.85 : 1.05, 1.0, 1.0);
    } else {
      rig.mouthMesh.visible = true;
      rig.mouthMesh.scale.set(0.85, 0.5, 1.0);
    }
  } else if (exp === "surprised") {
    rig.mouthMesh.visible = false;
    if (rig.mouthFrown) rig.mouthFrown.visible = false;
    if (rig.mouthOpenO) {
      rig.mouthOpenO.visible = true;
      rig.mouthOpenO.scale.set(0.82, 1.18, 0.48);
    } else {
      rig.mouthMesh.visible = true;
      rig.mouthMesh.scale.set(0.75, 1.4, 1.0);
    }
  } else {
    rig.mouthMesh.visible = true;
    if (rig.mouthFrown) rig.mouthFrown.visible = false;
    if (rig.mouthOpenO) rig.mouthOpenO.visible = false;
    const smileW = exp === "excited" || exp === "happy" ? 1.16 : 0.92;
    const smileH = exp === "excited" ? 1.18 : exp === "calm" ? 0.65 : 0.92;
    rig.mouthMesh.scale.set(smileW, smileH, 1.0);
  }

  // Body & Limb Choreography
  const cycle = elapsedSec * (action === "run" ? 9.5 : 5.4);
  let bobY = preventJumpBounce ? Math.sin(elapsedSec * 1.4) * 0.008 : Math.sin(elapsedSec * 2.4) * 0.025;
  let torsoTilt = 0;
  let headBob = preventJumpBounce ? Math.sin(elapsedSec * 1.5) * 0.015 : Math.sin(elapsedSec * 2.4 + 0.4) * 0.04;
  let headRoll = 0;
  let headYaw = preventJumpBounce ? Math.sin(elapsedSec * 0.7) * 0.025 : Math.sin(elapsedSec * 1.1) * 0.08;
  let lLeg = 0;
  let rLeg = 0;
  let lArm = 0;
  let rArm = 0;
  let lArmZ = 0.12;
  let rArmZ = -0.12;

  if (action === "walk" || action === "run") {
    if (preventJumpBounce) {
      // Broadcast anchors remain grounded in place instead of walking/running in studio
      lArm = actor.hasMicProp ? -0.22 : -0.26;
      rArm = actor.hasMicProp ? -0.96 : -0.26;
      lArmZ = 0.14;
      rArmZ = actor.hasMicProp ? -0.06 : -0.14;
    } else {
      const amp = action === "run" ? 0.78 : 0.46;
      lLeg = Math.sin(cycle) * amp;
      rLeg = -Math.sin(cycle) * amp;
      lArm = -Math.sin(cycle) * (amp * 0.85);
      rArm = Math.sin(cycle) * (amp * 0.85);
      bobY = Math.abs(Math.sin(cycle)) * (action === "run" ? 0.09 : 0.045);
      torsoTilt = action === "run" ? 0.18 : 0.06;
    }
  } else if (action === "jump" || action === "celebrate") {
    if (preventJumpBounce) {
      // Never jump or bounce in the news studio — keep feet firmly planted and arms composed
      bobY = 0;
      lLeg = 0;
      rLeg = 0;
      lArm = -0.24;
      rArm = actor.hasMicProp ? -0.96 : -0.24;
      lArmZ = 0.14;
      rArmZ = actor.hasMicProp ? -0.06 : -0.14;
    } else {
      const jumpSin = Math.max(0, Math.sin(elapsedSec * 4.2));
      bobY = jumpSin * 0.46;
      lArm = -2.2 - Math.sin(elapsedSec * 8) * 0.25;
      rArm = -2.2 + Math.sin(elapsedSec * 8) * 0.25;
      lArmZ = 0.45;
      rArmZ = -0.45;
      lLeg = -jumpSin * 0.35;
      rLeg = -jumpSin * 0.35;
    }
  } else if (action === "wave") {
    rArm = -2.35;
    rArmZ = -0.35 - Math.sin(elapsedSec * 7.5) * 0.35;
    lArm = 0.12;
    headBob = Math.sin(elapsedSec * 3) * 0.08;
  } else if (action === "talk") {
    if (isFacingCamera) {
      const emphasis = 0.45 + Math.min(1, mouthOpen) * 0.35;
      const beatCycle = (tNorm * 1.4) % 1;
      torsoTilt = 0.015;
      // Direct steady eye contact locked on camera lens; brief cue-card glance down
      const noteSlot = (elapsedSec * 0.17) % 1;
      if (noteSlot > 0.88 && noteSlot < 0.94) {
        headBob = 0.08;
        headYaw = -0.03;
      } else {
        headYaw = Math.sin(elapsedSec * 0.6) * 0.024;
        headBob = Math.sin(elapsedSec * 1.8) * 0.018 * emphasis + mouthOpen * 0.015;
      }
      headRoll = Math.sin(elapsedSec * 0.7) * 0.02;
      if (actor.hasMicProp) {
        // Lock microphone hand COMPLETELY STILL near chest/chin; keep free hand calm & relaxed
        rArm = -0.96;
        rArmZ = -0.06;
        lArm = -0.22 + Math.sin(elapsedSec * 1.1) * 0.03;
        lArmZ = 0.14;
      } else if (beatCycle < 0.5) {
        // Dignified calm desk framing
        lArm = -0.28 + Math.sin(elapsedSec * 1.2) * 0.04 * emphasis;
        rArm = -0.28 + Math.cos(elapsedSec * 1.2) * 0.04 * emphasis;
        lArmZ = 0.16;
        rArmZ = -0.16;
      } else {
        // Subtle single-hand broadcast emphasis
        lArm = -0.24;
        lArmZ = 0.14;
        rArm = -0.34 + Math.sin(elapsedSec * 1.4) * 0.06 * emphasis;
        rArmZ = -0.18;
      }
    } else {
      lArm = -0.45 + Math.sin(elapsedSec * 4.5) * 0.25;
      rArm = -0.55 - Math.cos(elapsedSec * 4.2) * 0.28;
      lArmZ = 0.24;
      rArmZ = -0.24;
      headBob = Math.sin(elapsedSec * 3.8) * 0.09;
    }
  } else if (action === "look_around") {
    headYaw = Math.sin(elapsedSec * 1.4) * 0.48;
    lArm = -0.2;
    rArm = -0.35;
  } else if (action === "point") {
    rArm = -1.45;
    rArmZ = -0.18;
    lArm = 0.22;
    torsoTilt = 0.08;
    headYaw = 0.18;
  } else if (action === "think") {
    rArm = -1.75;
    rArmZ = 0.32;
    lArm = -0.25;
    lArmZ = 0.18;
    headRoll = 0.14;
    headBob = -0.08 + Math.sin(elapsedSec * 1.6) * 0.03;
  } else if (action === "sad_slump") {
    torsoTilt = 0.22;
    bobY = -0.06 + Math.sin(elapsedSec * 1.3) * 0.015;
    headBob = 0.28;
    lArm = 0.15;
    rArm = 0.15;
    lArmZ = 0.05;
    rArmZ = -0.05;
  } else if (action === "scared_recoil") {
    torsoTilt = -0.16;
    bobY = -0.04;
    headBob = -0.1 + Math.sin(elapsedSec * 16) * 0.03;
    lArm = -1.15;
    rArm = -1.15;
    lArmZ = 0.42;
    rArmZ = -0.42;
    lLeg = -0.18;
    rLeg = 0.18;
  }

  // Emotional posture overlays so faces & bodies reinforce the scene mood
  if (exp === "sad" && action !== "sad_slump") {
    headBob += 0.16;
    torsoTilt += 0.1;
  } else if (exp === "curious") {
    headRoll += 0.14;
  } else if (exp === "excited" && !preventJumpBounce) {
    bobY += Math.abs(Math.sin(elapsedSec * 5.2)) * 0.04;
  } else if (exp === "scared" && action !== "scared_recoil" && !preventJumpBounce) {
    lArm -= 0.35;
    rArm -= 0.35;
  }

  const windX = isStudioPress ? 0 : (physicsFx?.windX ?? 0);
  const impactLean = isStudioPress ? 0 : (physicsFx?.impactLean ?? 0);
  const windLean = windX * 0.012 + Math.sin(elapsedSec * 3.2) * Math.abs(windX) * 0.006;

  rig.bodyPivot.position.y = rig.baseBodyY + bobY;
  rig.bodyPivot.rotation.x = torsoTilt;
  rig.bodyPivot.rotation.z = impactLean - windLean;
  rig.headPivot.rotation.x = headBob;
  rig.headPivot.rotation.y = headYaw;
  rig.headPivot.rotation.z = headRoll + windLean * 0.45;

  rig.leftLegPivot.rotation.x = lLeg;
  rig.rightLegPivot.rotation.x = rLeg;
  rig.leftArmPivot.rotation.x = lArm;
  rig.rightArmPivot.rotation.x = rArm;
  rig.leftArmPivot.rotation.z = lArmZ;
  rig.rightArmPivot.rotation.z = rArmZ;

  if (rig.foxEarL && rig.foxEarR) {
    const earDroop = exp === "sad" || exp === "scared" ? 0.38 : exp === "excited" ? -0.12 : 0;
    const earWind = Math.sin(elapsedSec * 5.8) * Math.min(0.18, Math.abs(windX) * 0.03);
    rig.foxEarL.rotation.z = 0.25 + earDroop + earWind;
    rig.foxEarR.rotation.z = -0.25 - earDroop + earWind;
  }

  if (rig.tailPivot) {
    const tailSpeed =
      (exp === "excited" || exp === "happy" ? 7.2 : exp === "sad" ? 1.8 : 4.5) +
      Math.abs(windX) * 0.4;
    rig.tailPivot.rotation.y =
      Math.sin(elapsedSec * tailSpeed) * (exp === "sad" ? 0.15 : 0.45) + windX * 0.03;
  }

  if (rig.capePivot) {
    const speedFactor = action === "run" ? 0.45 : action === "walk" ? 0.2 : 0.05;
    rig.capePivot.rotation.x =
      speedFactor + Math.sin(elapsedSec * 4.8) * (0.08 + Math.abs(windX) * 0.025);
    rig.capePivot.rotation.z = windX * 0.04;
  }

  if (rig.leftWingPivot && rig.rightWingPivot) {
    const flapSpeed = action === "jump" || action === "celebrate" ? 14 : 4.2;
    const flapAmp = action === "jump" || action === "celebrate" ? 0.45 : 0.16;
    const flap = Math.sin(elapsedSec * flapSpeed) * flapAmp;
    rig.leftWingPivot.rotation.y = 0.25 + flap;
    rig.rightWingPivot.rotation.y = -0.25 - flap;
  }
}
