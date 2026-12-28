import * as THREE from "three";
import {
  DEFAULT_PIXAR_PHYSICS,
  type PixarAction,
  type PixarExpression,
  type PixarPhysicsBodyKind,
  type PixarPhysicsConfig,
  type PixarPhysicsPreset,
} from "./pixar3DTypes";

// Reusable module-scope math objects (Zero GC inside step/render loops)
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hitPoint = new THREE.Vector3();
const _diffVec = new THREE.Vector3();

export interface PhysicsActorSample {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  action: PixarAction;
  expression: PixarExpression;
}

export interface ActorPhysicsFeedback {
  squashY: number;
  impactLean: number;
  windX: number;
}

interface RigidPhysicsBody {
  id: string;
  kind: PixarPhysicsBodyKind;
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  radius: number;
  mass: number;
  restitution: number;
  squash: number;
  squashVel: number;
  seed: number;
}

interface ImpactParticle {
  mesh: THREE.Mesh;
  active: boolean;
  life: number;
  maxLife: number;
  vel: THREE.Vector3;
}

interface ActorSpringState {
  lastX: number;
  lastY: number;
  velY: number;
  squashY: number;
  squashVel: number;
  impactLean: number;
  initialized: boolean;
}

const BODY_COLORS = [0xef4444, 0xf59e0b, 0x0ea5e9, 0x10b981, 0xa855f7, 0xfb7185];

function disposeGroup(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

function buildPhysicsBodyGroup(
  kind: PixarPhysicsBodyKind,
  colorHex: number,
  radius: number
): THREE.Group {
  const g = new THREE.Group();

  if (kind === "ball") {
    // Classic Pixar Toybox Striped Star Ball
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 20, 16),
      new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      })
    );
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.99, radius * 0.09, 10, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0xfacc15,
        roughness: 0.25,
        clearcoat: 0.8,
      })
    );
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.44, 14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    cap.position.y = radius * 0.72;
    g.add(sphere, stripe, cap);
    return g;
  }

  if (kind === "toy_cube") {
    const size = radius * 1.48;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(size, size, size),
      new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.36,
        clearcoat: 0.55,
      })
    );
    box.castShadow = true;
    box.receiveShadow = true;
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(size * 1.04, size * 0.26, size * 1.04),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.42 })
    );
    const stud = new THREE.Mesh(
      new THREE.CylinderGeometry(size * 0.26, size * 0.26, size * 0.14, 14),
      new THREE.MeshPhysicalMaterial({ color: 0xfacc15, clearcoat: 0.7, roughness: 0.25 })
    );
    stud.position.y = size * 0.54;
    g.add(box, trim, stud);
    return g;
  }

  if (kind === "star_orb") {
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(radius * 0.88, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.65,
        roughness: 0.12,
        clearcoat: 1.0,
      })
    );
    core.castShadow = true;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 1.05, radius * 0.08, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.45,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    ring.rotation.x = Math.PI / 3;
    g.add(core, ring);
    return g;
  }

  if (kind === "lantern") {
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.72, radius * 0.62, radius * 1.45, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0xfb7185,
        emissive: 0xf97316,
        emissiveIntensity: 0.75,
        roughness: 0.45,
      })
    );
    shade.castShadow = true;
    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, radius * 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25 })
    );
    capTop.position.y = radius * 0.75;
    const capBot = capTop.clone();
    capBot.position.y = -radius * 0.75;
    g.add(shade, capTop, capBot);
    return g;
  }

  if (kind === "gift_box") {
    const s = radius * 1.52;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(s, s, s),
      new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.35,
        clearcoat: 0.6,
      })
    );
    box.castShadow = true;
    box.receiveShadow = true;
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      metalness: 0.45,
      roughness: 0.25,
      clearcoat: 0.8,
    });
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(s * 1.06, s * 1.04, s * 0.22), ribbonMat);
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(s * 0.22, s * 1.04, s * 1.06), ribbonMat);
    const bowL = new THREE.Mesh(new THREE.TorusGeometry(s * 0.18, s * 0.055, 8, 14), ribbonMat);
    bowL.position.set(-s * 0.14, s * 0.56, 0);
    bowL.rotation.y = Math.PI / 5;
    const bowR = bowL.clone();
    bowR.position.x = s * 0.14;
    bowR.rotation.y = -Math.PI / 5;
    g.add(box, ribA, ribB, bowL, bowR);
    return g;
  }

  // domino slab
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 0.68, radius * 2.1, radius * 1.25),
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.28,
      clearcoat: 0.75,
    })
  );
  slab.castShadow = true;
  slab.receiveShadow = true;
  const band = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 0.72, radius * 0.1, radius * 1.15),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
  );
  const pip = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.12, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 })
  );
  pip.position.set(radius * 0.34, radius * 0.52, 0);
  g.add(slab, band, pip);
  return g;
}

export class PixarPhysicsWorld {
  private group: THREE.Group;
  private bodies: RigidPhysicsBody[] = [];
  private actorSprings = new Map<string, ActorSpringState>();
  private particles: ImpactParticle[] = [];
  private particleCursor = 0;
  private activePreset: PixarPhysicsPreset = "bouncy_playground";
  private lastSceneSignature = "";
  private totalBodiesCreated = 0;

  constructor(parentScene: THREE.Scene) {
    this.group = new THREE.Group();
    this.group.name = "pixarPhysicsGroup";
    parentScene.add(this.group);

    // Pre-allocate pooled 3D impact dust/spark spheres (Zero GC in physics loop)
    const pGeo = new THREE.SphereGeometry(0.055, 8, 6);
    for (let i = 0; i < 48; i++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xfef08a : 0xe2e8f0,
        transparent: true,
        opacity: 0.0,
      });
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.particles.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.45,
        vel: new THREE.Vector3(),
      });
    }
  }

  public setVisible(visible: boolean) {
    this.group.visible = visible;
  }

  public reset(preset?: PixarPhysicsPreset, sceneSignature?: string) {
    for (const b of this.bodies) {
      this.group.remove(b.mesh);
      disposeGroup(b.mesh);
    }
    this.bodies = [];
    this.actorSprings.clear();
    for (const p of this.particles) {
      p.active = false;
      p.mesh.visible = false;
    }
    if (preset) {
      this.activePreset = preset;
    }
    if (sceneSignature !== undefined) {
      this.lastSceneSignature = sceneSignature;
    }
    this.spawnPreset(this.activePreset);
  }

  public syncPresetIfChanged(config: PixarPhysicsConfig, sceneSignature: string) {
    if (!config.enabled) {
      this.setVisible(false);
      return;
    }
    this.setVisible(true);
    if (config.preset !== this.activePreset || sceneSignature !== this.lastSceneSignature) {
      this.reset(config.preset, sceneSignature);
    }
  }

  public spawnBody(
    kind: PixarPhysicsBodyKind,
    x: number,
    y: number,
    z: number,
    vx = 0,
    vy = 0,
    vz = 0,
    radius = 0.26
  ) {
    // Cap active dynamic bodies for rock-solid 60fps in WebGL / software GL
    if (this.bodies.length >= 26) {
      const oldest = this.bodies.shift();
      if (oldest) {
        this.group.remove(oldest.mesh);
        disposeGroup(oldest.mesh);
      }
    }

    const idx = this.totalBodiesCreated++;
    const color = BODY_COLORS[idx % BODY_COLORS.length];
    const mesh = buildPhysicsBodyGroup(kind, color, radius);
    mesh.position.set(x, y, z);
    this.group.add(mesh);

    const mass = kind === "toy_cube" || kind === "gift_box" ? 1.35 : kind === "domino" ? 1.15 : 0.85;
    const restitution =
      kind === "ball"
        ? 0.92
        : kind === "star_orb"
        ? 0.88
        : kind === "domino"
        ? 0.42
        : 0.68;

    this.bodies.push({
      id: `pb-${idx}`,
      kind,
      mesh,
      pos: mesh.position,
      vel: new THREE.Vector3(vx, vy, vz),
      angVel: new THREE.Vector3(
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 3.5
      ),
      radius,
      mass,
      restitution,
      squash: 1,
      squashVel: 0,
      seed: idx * 1.37,
    });
  }

  public spawnPreset(preset: PixarPhysicsPreset) {
    this.activePreset = preset;

    if (preset === "domino_cascade") {
      // Domino line + rolling trigger ball
      for (let i = 0; i < 6; i++) {
        this.spawnBody("domino", -1.4 + i * 0.56, 0.48, -0.35, 0, 0, 0, 0.25);
      }
      this.spawnBody("ball", -2.85, 2.2, -0.35, 3.6, 0.5, 0, 0.28);
      this.spawnBody("toy_cube", 2.2, 1.8, 0.5, -0.8, 0, 0.2, 0.24);
      return;
    }

    if (preset === "celebration_drop") {
      const kinds: PixarPhysicsBodyKind[] = ["gift_box", "star_orb", "lantern", "ball", "gift_box", "star_orb"];
      for (let i = 0; i < kinds.length; i++) {
        this.spawnBody(
          kinds[i],
          -2.2 + i * 0.88,
          2.6 + (i % 3) * 0.85,
          -0.6 + (i % 2) * 1.1,
          (Math.random() - 0.5) * 1.6,
          0.4,
          (Math.random() - 0.5) * 0.9,
          kinds[i] === "star_orb" ? 0.23 : 0.26
        );
      }
      return;
    }

    if (preset === "zero_g_float") {
      const kinds: PixarPhysicsBodyKind[] = ["star_orb", "ball", "toy_cube", "lantern", "star_orb", "ball"];
      for (let i = 0; i < kinds.length; i++) {
        this.spawnBody(
          kinds[i],
          -2.4 + i * 0.95,
          1.2 + (i % 3) * 0.75,
          -0.8 + (i % 2) * 1.3,
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 0.9,
          (Math.random() - 0.5) * 0.9,
          0.25
        );
      }
      return;
    }

    if (preset === "storm_wind") {
      const kinds: PixarPhysicsBodyKind[] = ["lantern", "ball", "toy_cube", "ball", "gift_box"];
      for (let i = 0; i < kinds.length; i++) {
        this.spawnBody(
          kinds[i],
          -2.8 + i * 1.1,
          1.9 + (i % 2) * 0.9,
          -0.7 + (i % 3) * 0.65,
          1.8,
          0.5,
          (Math.random() - 0.5) * 0.7,
          0.24
        );
      }
      return;
    }

    // "bouncy_playground" or "standard"
    this.spawnBody("ball", -1.9, 2.5, 0.55, 1.4, 0.4, -0.35, 0.27);
    this.spawnBody("toy_cube", -0.6, 3.1, -0.45, 0.6, 0, 0.25, 0.25);
    this.spawnBody("star_orb", 0.85, 2.7, 0.65, -0.9, 0.6, -0.3, 0.23);
    this.spawnBody("ball", 2.0, 2.9, -0.3, -1.5, 0.3, 0.4, 0.26);
    this.spawnBody("gift_box", 0.1, 3.5, 0.15, 0.3, 0, -0.2, 0.24);
  }

  public spawnBurst(kind: PixarPhysicsBodyKind, originX = 0, originZ = 0.2) {
    const count = kind === "domino" ? 5 : 4;
    for (let i = 0; i < count; i++) {
      const spreadX = kind === "domino" ? -1.2 + i * 0.6 : originX + (Math.random() - 0.5) * 2.4;
      const spreadY = kind === "domino" ? 0.55 + i * 0.08 : 2.6 + i * 0.45;
      const spreadZ = originZ + (Math.random() - 0.5) * 1.4;
      this.spawnBody(
        kind,
        spreadX,
        spreadY,
        spreadZ,
        kind === "domino" ? (i === 0 ? 2.4 : 0) : (Math.random() - 0.5) * 2.6,
        kind === "domino" ? 0 : 1.0 + Math.random() * 1.5,
        (Math.random() - 0.5) * 1.8,
        kind === "star_orb" ? 0.22 : 0.26
      );
    }
  }

  public pokeAtNdc(ndcX: number, ndcY: number, camera: THREE.Camera): boolean {
    _ndc.set(ndcX, ndcY);
    _raycaster.setFromCamera(_ndc, camera);

    // 1. Check if clicking directly on an existing 3D physics prop -> launch/kick it!
    const meshes = this.bodies.map((b) => b.mesh);
    if (meshes.length > 0) {
      const hits = _raycaster.intersectObjects(meshes, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && obj.parent !== this.group) {
          obj = obj.parent;
        }
        const body = this.bodies.find((b) => b.mesh === obj);
        if (body) {
          body.vel.y = Math.max(body.vel.y, 4.8);
          body.vel.x += (Math.random() - 0.5) * 4.2;
          body.vel.z += (Math.random() - 0.5) * 3.0;
          body.angVel.set(4.5, -3.2, 5.0);
          body.squash = 0.72;
          this.emitImpactSparks(body.pos.x, body.pos.y, body.pos.z, 6);
          return true;
        }
      }
    }

    // 2. Otherwise drop a new bouncy physics prop right onto clicked world point
    if (_raycaster.ray.intersectPlane(_groundPlane, _hitPoint)) {
      const clampedX = Math.max(-4.2, Math.min(4.2, _hitPoint.x));
      const clampedZ = Math.max(-2.6, Math.min(2.2, _hitPoint.z));
      const pool: PixarPhysicsBodyKind[] = ["ball", "star_orb", "toy_cube", "gift_box"];
      const pick = pool[this.totalBodiesCreated % pool.length];
      this.spawnBody(
        pick,
        clampedX,
        2.9,
        clampedZ,
        (Math.random() - 0.5) * 1.4,
        -0.5,
        (Math.random() - 0.5) * 1.0,
        0.26
      );
      this.emitImpactSparks(clampedX, 0.15, clampedZ, 5);
      return true;
    }

    return false;
  }

  private emitImpactSparks(x: number, y: number, z: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor % this.particles.length];
      this.particleCursor++;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.25;
      p.mesh.position.set(x, Math.max(0.06, y), z);
      p.mesh.scale.setScalar(1.0);
      p.mesh.visible = true;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.9;
      p.vel.set(
        (Math.random() - 0.5) * 3.4,
        1.2 + Math.random() * 2.5,
        (Math.random() - 0.5) * 3.4
      );
    }
  }

  public step(
    rawDt: number,
    config: PixarPhysicsConfig = DEFAULT_PIXAR_PHYSICS,
    actors: PhysicsActorSample[],
    sceneTimeSec: number
  ): Map<string, ActorPhysicsFeedback> {
    const feedbackMap = new Map<string, ActorPhysicsFeedback>();
    const dt = Math.min(0.035, Math.max(0.001, rawDt));

    if (!config.enabled) {
      this.setVisible(false);
      for (const a of actors) {
        feedbackMap.set(a.id, { squashY: 1, impactLean: 0, windX: 0 });
      }
      return feedbackMap;
    }
    this.setVisible(true);

    // 1. Update Character Squash & Stretch Springs + Collect Collision Impulses
    for (const actor of actors) {
      let sp = this.actorSprings.get(actor.id);
      if (!sp) {
        sp = {
          lastX: actor.x,
          lastY: actor.y,
          velY: 0,
          squashY: 1,
          squashVel: 0,
          impactLean: 0,
          initialized: false,
        };
        this.actorSprings.set(actor.id, sp);
      }

      if (sp.initialized) {
        const curVelY = (actor.y - sp.lastY) / dt;
        // Landing or apex impulse
        if (sp.velY < -0.55 && curVelY >= -0.08 && actor.y < 0.08) {
          const strength = Math.min(0.32, Math.abs(sp.velY) * 0.14) * config.squashIntensity;
          sp.squashVel -= strength * 26;
          this.emitImpactSparks(actor.x, 0.08, actor.z, 4);
        } else if (sp.velY <= 0.08 && curVelY > 0.75) {
          // Takeoff stretch
          sp.squashVel += 0.24 * config.squashIntensity * 18;
        }
        if (actor.action === "scared_recoil" && Math.abs(sp.squashY - 1) < 0.05) {
          sp.squashVel -= 2.2 * config.squashIntensity;
        }
        sp.velY = curVelY;
      } else {
        sp.initialized = true;
      }
      sp.lastX = actor.x;
      sp.lastY = actor.y;

      // Second-order Hooke's law spring (k = 175, damping = 13.5)
      const springForce = -175 * (sp.squashY - 1.0) - 13.5 * sp.squashVel;
      sp.squashVel += springForce * dt;
      sp.squashY = Math.max(0.68, Math.min(1.36, sp.squashY + sp.squashVel * dt));
      sp.impactLean *= Math.exp(-8 * dt);

      feedbackMap.set(actor.id, {
        squashY: sp.squashY,
        impactLean: sp.impactLean,
        windX: config.windX,
      });
    }

    // 2. Step 3D Rigid Physics Bodies (Gravity, Wind, Ground Bounce, Rotation)
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];

      // Forces: Gravity + Lateral Wind (with smooth gust wave)
      if (config.gravity < 0.8) {
        // Zero-G gentle hover drift
        b.vel.y += (-config.gravity + Math.sin(sceneTimeSec * 1.6 + b.seed) * 0.65) * dt;
        b.vel.multiplyScalar(Math.exp(-0.25 * dt));
      } else {
        b.vel.y -= config.gravity * dt;
      }

      const windGust = config.windX * (0.8 + 0.35 * Math.sin(sceneTimeSec * 2.2 + b.seed));
      b.vel.x += (windGust / b.mass) * dt;

      // Air damping
      b.vel.x *= Math.exp(-0.18 * dt);
      b.vel.z *= Math.exp(-0.18 * dt);

      // Integrate position
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
      b.pos.z += b.vel.z * dt;

      // Ground plane bounce (y = b.radius)
      const minY = b.kind === "domino" ? b.radius * 1.02 : b.radius;
      if (b.pos.y <= minY) {
        const impactVy = Math.abs(b.vel.y);
        b.pos.y = minY;
        const effRest = Math.min(0.95, (config.restitution + b.restitution) * 0.5);

        if (impactVy > 0.7) {
          b.vel.y = impactVy * effRest;
          b.squashVel -= Math.min(8, impactVy * 1.6) * config.squashIntensity;
          if (impactVy > 1.8) {
            this.emitImpactSparks(b.pos.x, 0.06, b.pos.z, 3);
          }
        } else {
          b.vel.y = 0;
        }

        // Floor friction & rolling spin
        b.vel.x *= Math.exp(-2.1 * dt);
        b.vel.z *= Math.exp(-2.1 * dt);
        b.angVel.z = -b.vel.x / Math.max(0.15, b.radius);
        b.angVel.x = b.vel.z / Math.max(0.15, b.radius);
      }

      // Soft cinema ceiling / floor arena bounds
      if (b.pos.y > 5.2 && config.gravity < 0.8) {
        b.pos.y = 5.2;
        b.vel.y = -Math.abs(b.vel.y) * 0.85;
      }
      if (b.pos.x < -4.8) {
        b.pos.x = -4.8;
        b.vel.x = Math.abs(b.vel.x) * 0.75;
      } else if (b.pos.x > 4.8) {
        b.pos.x = 4.8;
        b.vel.x = -Math.abs(b.vel.x) * 0.75;
      }
      if (b.pos.z < -3.2) {
        b.pos.z = -3.2;
        b.vel.z = Math.abs(b.vel.z) * 0.75;
      } else if (b.pos.z > 2.6) {
        b.pos.z = 2.6;
        b.vel.z = -Math.abs(b.vel.z) * 0.75;
      }

      // Angular rotation & domino topple tilt
      if (b.kind === "domino" && (Math.abs(b.vel.x) > 0.28 || Math.abs(b.angVel.z) > 0.5)) {
        b.mesh.rotation.z = Math.max(-Math.PI * 0.44, Math.min(Math.PI * 0.44, b.mesh.rotation.z - b.vel.x * dt * 2.2));
      } else {
        b.mesh.rotation.x += b.angVel.x * dt;
        b.mesh.rotation.y += b.angVel.y * dt;
        b.mesh.rotation.z += b.angVel.z * dt;
      }

      // Body squash & stretch spring
      const bSpring = -210 * (b.squash - 1.0) - 16 * b.squashVel;
      b.squashVel += bSpring * dt;
      b.squash = Math.max(0.7, Math.min(1.32, b.squash + b.squashVel * dt));
      const invSqrt = 1 / Math.sqrt(Math.max(0.5, b.squash));
      b.mesh.scale.set(invSqrt, b.squash, invSqrt);
    }

    // 3. Body-to-Body Elastic Collisions
    for (let i = 0; i < this.bodies.length; i++) {
      for (let j = i + 1; j < this.bodies.length; j++) {
        const a = this.bodies[i];
        const b = this.bodies[j];
        _diffVec.subVectors(b.pos, a.pos);
        const distSq = _diffVec.lengthSq();
        const minDist = a.radius + b.radius;
        if (distSq < minDist * minDist && distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          _diffVec.divideScalar(dist); // normal from a -> b
          const overlap = minDist - dist;
          const invMassSum = 1 / a.mass + 1 / b.mass;

          a.pos.addScaledVector(_diffVec, -overlap * ((1 / a.mass) / invMassSum));
          b.pos.addScaledVector(_diffVec, overlap * ((1 / b.mass) / invMassSum));

          const relVelN =
            (b.vel.x - a.vel.x) * _diffVec.x +
            (b.vel.y - a.vel.y) * _diffVec.y +
            (b.vel.z - a.vel.z) * _diffVec.z;

          if (relVelN < 0) {
            const e = Math.min(0.92, config.restitution);
            const jImp = (-(1 + e) * relVelN) / invMassSum;
            a.vel.addScaledVector(_diffVec, -jImp / a.mass);
            b.vel.addScaledVector(_diffVec, jImp / b.mass);

            if (Math.abs(relVelN) > 1.2) {
              a.squashVel -= 2.8 * config.squashIntensity;
              b.squashVel -= 2.8 * config.squashIntensity;
              this.emitImpactSparks(
                (a.pos.x + b.pos.x) * 0.5,
                (a.pos.y + b.pos.y) * 0.5,
                (a.pos.z + b.pos.z) * 0.5,
                3
              );
            }
          }
        }
      }
    }

    // 4. Character-to-Body Dynamic Push & Kick Interaction
    for (const actor of actors) {
      const sp = this.actorSprings.get(actor.id);
      const actorCenterY = actor.y + 0.52;
      for (const b of this.bodies) {
        const dx = b.pos.x - actor.x;
        const dy = b.pos.y - actorCenterY;
        const dz = b.pos.z - actor.z;
        const minR = actor.radius + b.radius;
        const dSq = dx * dx + dy * dy * 0.45 + dz * dz;
        if (dSq < minR * minR && dSq > 1e-5) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const nz = dz / d;
          const overlap = minR - d;
          b.pos.x += nx * overlap;
          b.pos.z += nz * overlap;

          const kickBoost = actor.action === "run" ? 4.4 : actor.action === "walk" ? 2.8 : 1.9;
          b.vel.x += nx * kickBoost;
          b.vel.y = Math.max(b.vel.y, 1.4 + Math.random() * 1.1);
          b.vel.z += nz * kickBoost * 0.85;
          b.angVel.set(3.2, 2.0, -nx * 4.5);
          b.squashVel -= 3.5 * config.squashIntensity;

          if (sp) {
            sp.squashVel -= 2.1 * config.squashIntensity;
            sp.impactLean = -nx * 0.14;
            feedbackMap.set(actor.id, {
              squashY: sp.squashY,
              impactLean: sp.impactLean,
              windX: config.windX,
            });
          }
          this.emitImpactSparks(b.pos.x, b.pos.y, b.pos.z, 4);
        }
      }
    }

    // 5. Update Impact Dust/Spark Particle Pool
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 6.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const frac = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(0.45 + frac * 0.85);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = frac * 0.85;
    }

    return feedbackMap;
  }

  public dispose() {
    for (const b of this.bodies) {
      disposeGroup(b.mesh);
    }
    this.bodies = [];
    for (const p of this.particles) {
      p.mesh.geometry.dispose();
      (p.mesh.material as THREE.Material).dispose();
    }
    this.particles = [];
    this.group.parent?.remove(this.group);
  }
}
