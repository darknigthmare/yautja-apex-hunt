import * as THREE from 'three';
import { audioSynth } from '../AudioSynthesizer.js';
import { ShaderManager } from '../Shaders.js';
import {
  disposeObject3D,
  overrideMaterials,
  captureBaseMaterials,
  restoreBaseMaterials,
} from '../utils/materialState.js';
import { applySurfaceDetail } from '../utils/surfaceDetail.js';
import { getVisualBounds } from '../utils/worldScale.js';

export const RED_QUEEN_BOSS_TEXTURES = Object.freeze({
  crimsonChitin: '/assets/textures/xeno-carapace.webp',
  royalBone: '/assets/textures/trophy-bone.webp',
});

const sharedTextureCache = new Map();

function loadSharedTexture(path) {
  if (typeof document === 'undefined' || !path) return null;
  if (sharedTextureCache.has(path)) return sharedTextureCache.get(path);
  const loader = new THREE.TextureLoader();
  const texture = loader.load(path);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  sharedTextureCache.set(path, texture);
  return texture;
}

function getSegmentClosestPoint(segmentStart, segmentEnd, target, out = new THREE.Vector3()) {
  const seg = segmentEnd.clone().sub(segmentStart);
  const lenSq = seg.lengthSq();
  if (lenSq < 1e-8) return out.copy(segmentStart);
  const t = THREE.MathUtils.clamp(target.clone().sub(segmentStart).dot(seg) / lenSq, 0, 1);
  return out.copy(segmentStart).addScaledVector(seg, t);
}

/**
 * Boss 3D #24 : Reine Rouge — Matriarche de la Guerre des Ruches (Aliens: Genocide 1991).
 * Carapace royale carmin-écarlate, immense crête céphalique écarlate destructible,
 * double paire de bras, 6 tubes dorsaux couronnés, sac dorsal de phéromones royales
 * destructible et longue queue-harpon à dard cramoisi.
 */
export class RedQueenBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('RedQueenBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'red_queen_genocide';
    this.name = 'Reine Rouge — Matriarche de la Guerre des Ruches';
    this.bossType = 'redQueenGenocide';
    this.nativeHighDetail = true;

    this.maxHealth = 3850;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.crimsonCrestIntact = true;
    this.crimsonCrestHealth = 760;
    this.pheromoneSacIntact = true;
    this.pheromoneSacHealth = 720;

    this.state = 'STALK';
    this.attackCooldown = 1.8;
    this.animClock = 0;
    this.moveSpeed = 26.5;
    this.colliderRadius = 6.2;
    this.position = new THREE.Vector3(0, 0, -190);
    this.royalAcidProjectiles = [];
    this.projectiles = this.royalAcidProjectiles;
    this.visionMode = 'normal';
    this.baseMaterials = new WeakMap();
    this.disposed = false;

    this.mesh = this.createMesh();
    this.mesh.position.copy(this.position);
    captureBaseMaterials(this.mesh, this.baseMaterials);
    this.scene.add(this.mesh);
  }

  createMesh() {
    const root = new THREE.Group();
    root.name = 'boss:redQueenGenocide';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(RED_QUEEN_BOSS_TEXTURES.crimsonChitin);
    const boneTex = loadSharedTexture(RED_QUEEN_BOSS_TEXTURES.royalBone);

    const crimsonCarapace = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x7c121e,
      map: chitinTex,
      roughness: 0.22,
      metalness: 0.56,
    }), { kind: 'chitin', repeat: [3, 3] });

    const deepCarmine = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x3b0910,
      roughness: 0.2,
      metalness: 0.66,
    }), { kind: 'chitin', repeat: [2, 2] });

    const royalVeinMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      emissive: 0xef4444,
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.45,
    });

    const fangMat = new THREE.MeshStandardMaterial({
      color: 0xe7dfd1,
      map: boneTex,
      roughness: 0.32,
      metalness: 0.28,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'red-queen-body';
    root.add(this.bodyGroup);

    // Bassin royal & abdomen blindé
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.15, 2.0, 10), deepCarmine);
    pelvis.position.set(0, 5.6, -0.35);
    this.bodyGroup.add(pelvis);

    const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(1.72, 2.65, 8, 14), crimsonCarapace);
    thorax.position.set(0, 8.6, 0.25);
    thorax.rotation.x = 0.26;
    this.bodyGroup.add(thorax);

    for (let r = 0; r < 5; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(1.85 - r * 0.08, 0.16, 6, 14, Math.PI * 1.4), deepCarmine);
      rib.position.set(0, 9.6 - r * 0.55, 0.35);
      rib.rotation.set(Math.PI / 2 + 0.18, 0, -Math.PI * 0.2);
      this.bodyGroup.add(rib);
    }

    // 6 tubes dorsaux royaux couronnés
    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 3.2 - tier * 0.3, 8), deepCarmine);
      tube.position.set(side * (0.78 + tier * 0.16), 10.6 - tier * 0.85, -1.35 - tier * 0.18);
      tube.rotation.set(-0.62, 0, side * -0.26);
      this.bodyGroup.add(tube);
    }

    // Point faible #2 : Sac dorsal de phéromones royales cramoisies destructible
    this.pheromoneSacGroup = new THREE.Group();
    this.pheromoneSacGroup.name = 'red-queen-pheromone-sac';
    this.pheromoneSacGroup.position.set(0, 7.6, -2.15);
    const sacCore = new THREE.Mesh(new THREE.SphereGeometry(1.38, 12, 10), royalVeinMat);
    sacCore.scale.set(1.12, 1.25, 0.92);
    const sacRib = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.16, 6, 16), deepCarmine);
    this.pheromoneSacGroup.add(sacCore, sacRib);
    this.bodyGroup.add(this.pheromoneSacGroup);

    // Cou royal blindé & Tête à immense Crête Écarlate
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 1.8, 10), deepCarmine);
    neck.position.set(0, 10.9, 1.05);
    neck.rotation.x = 0.42;
    this.bodyGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.name = 'red-queen-head';
    this.headGroup.position.set(0, 11.8, 1.95);
    this.bodyGroup.add(this.headGroup);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.18, 2.85), crimsonCarapace);
    snout.position.set(0, -0.1, 0.72);
    this.headGroup.add(snout);

    const innerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.15, 8), fangMat);
    innerJaw.position.set(0, -0.45, 2.22);
    innerJaw.rotation.x = Math.PI / 2;
    this.headGroup.add(innerJaw);

    // Point faible #1 : Plaque céphalique / Crête Écarlate royale destructible
    this.crimsonCrestGroup = new THREE.Group();
    this.crimsonCrestGroup.name = 'red-queen-crimson-crest';
    this.crimsonCrestGroup.position.set(0, 1.45, -1.65);
    const crestFan = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.56, 5.2), crimsonCarapace);
    crestFan.rotation.x = 0.48;
    const crestCenterSpine = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 5.4), royalVeinMat);
    crestCenterSpine.rotation.x = 0.48;
    crestCenterSpine.position.y = 0.25;
    this.crimsonCrestGroup.add(crestFan, crestCenterSpine);
    for (let s = -2; s <= 2; s += 1) {
      const crownSpike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.65, 6), deepCarmine);
      crownSpike.position.set(s * 0.74, 1.35, -2.25);
      crownSpike.rotation.x = -1.05;
      this.crimsonCrestGroup.add(crownSpike);
    }
    this.headGroup.add(this.crimsonCrestGroup);

    // 2 grands bras principaux + 2 bras ventraux royaux
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.95, 9.65, 0.45);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.2, 6, 8), crimsonCarapace);
      upper.position.set(side * 0.22, -1.2, 0.35);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 2.35, 6, 8), deepCarmine);
      forearm.position.set(side * 0.35, -3.15, 1.15);
      forearm.rotation.x = -0.45;
      const claws = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 6), fangMat);
      claws.position.set(side * 0.38, -4.45, 1.82);
      claws.rotation.x = Math.PI - 0.4;
      arm.add(upper, forearm, claws);
      this.bodyGroup.add(arm);
      this.arms.push(arm);

      // Bras ventral royal (signature reine xénomorphe)
      const ventral = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.5, 6, 8), deepCarmine);
      ventral.position.set(side * 0.78, 7.85, 1.65);
      ventral.rotation.x = -0.68;
      this.bodyGroup.add(ventral);
    }

    // Puissantes pattes digitigrades royales
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 1.32, 5.45, -0.2);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.64, 2.55, 6, 10), crimsonCarapace);
      thigh.position.set(0, -1.4, 0.25);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 2.65, 6, 10), deepCarmine);
      shin.position.set(0, -3.7, -0.18);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.56, 2.15), deepCarmine);
      foot.position.set(0, -5.18, 0.48);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue-harpon royale écarlate
    this.tailGroup = new THREE.Group();
    this.tailGroup.name = 'red-queen-tail';
    this.tailGroup.position.set(0, 5.4, -1.4);
    for (let s = 0; s < 7; s += 1) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.42 - s * 0.04, 0.48 - s * 0.04, 1.45, 8), crimsonCarapace);
      seg.position.set(0, -0.35 * s, -0.8 - s * 1.25);
      seg.rotation.x = Math.PI / 2 + 0.16;
      this.tailGroup.add(seg);
    }
    const harpoon = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.35, 5), royalVeinMat);
    harpoon.position.set(0, -2.25, -9.85);
    harpoon.rotation.x = -Math.PI / 2;
    this.tailGroup.add(harpoon);
    this.bodyGroup.add(this.tailGroup);

    // Ancrage strict au sol
    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getCrimsonCrestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.crimsonCrestGroup) return this.crimsonCrestGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 13.2, 0.3));
  }

  getPheromoneSacWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.pheromoneSacGroup) return this.pheromoneSacGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.6, -2.15));
  }

  getWeakPoints() {
    const pts = [];
    if (this.crimsonCrestIntact) pts.push({ id: 'crest', label: 'Plaque céphalique écarlate', position: this.getCrimsonCrestWorldPosition(), radius: 2.35 });
    if (this.pheromoneSacIntact) pts.push({ id: 'sac', label: 'Sac de phéromones royales', position: this.getPheromoneSacWorldPosition(), radius: 2.2 });
    return pts;
  }

  applyNet(duration = 3.2) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.2 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.4 });
      overrideMaterials(this.mesh, xenoMat);
      return true;
    }
    restoreBaseMaterials(this.mesh, this.baseMaterials);
    return true;
  }

  resolveProjectileImpact(segmentStart, segmentEnd, radius = 0.45) {
    if (this.isDead) return null;
    this.mesh.updateMatrixWorld(true);
    const closest = new THREE.Vector3();

    if (this.crimsonCrestIntact) {
      const crestPos = this.getCrimsonCrestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crestPos, closest);
      if (closest.distanceTo(crestPos) <= 2.4 + radius) {
        return { part: 'crest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.pheromoneSacIntact) {
      const sacPos = this.getPheromoneSacWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, sacPos, closest);
      if (closest.distanceTo(sacPos) <= 2.25 + radius) {
        return { part: 'sac', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 7.6, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 4.1 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crestPos = this.getCrimsonCrestWorldPosition();
      const sacPos = this.getPheromoneSacWorldPosition();
      if (this.crimsonCrestIntact && hitPosition.distanceTo(crestPos) <= 3.1) {
        dmg *= 1.38;
        this.crimsonCrestHealth -= dmg;
        if (this.crimsonCrestHealth <= 0) {
          this.crimsonCrestIntact = false;
          if (this.crimsonCrestGroup) this.crimsonCrestGroup.visible = false;
          partBroken = 'crest';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.pheromoneSacIntact && hitPosition.distanceTo(sacPos) <= 3.0) {
        dmg *= 1.32;
        this.pheromoneSacHealth -= dmg;
        if (this.pheromoneSacHealth <= 0) {
          this.pheromoneSacIntact = false;
          if (this.pheromoneSacGroup) this.pheromoneSacGroup.visible = false;
          partBroken = 'sac';
          audioSynth.playAcidSizzle?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 33.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearRoyalAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnRoyalAcidGlob(targetPos) {
    const origin = this.getCrimsonCrestWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.4, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.royalAcidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 76 : 64,
      damage: this.isEnraged ? 34 : 26,
      type: 'crimson_royal_acid',
      status: 'corrosion',
      lifetime: 3.0,
    });
    audioSynth.playAcidSizzle?.();
  }

  clearRoyalAcidProjectiles() {
    for (const proj of this.royalAcidProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.royalAcidProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.royalAcidProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.royalAcidProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.royalAcidProjectiles.splice(i, 1);
      }
    }

    if (this.isNetted) {
      this.netTimer = Math.max(0, this.netTimer - dt);
      if (this.netTimer === 0) this.isNetted = false;
      this.mesh.position.copy(this.position);
      return null;
    }

    let attackSignal = null;
    if (playerPos) {
      const toPlayer = new THREE.Vector3(playerPos.x - this.position.x, 0, playerPos.z - this.position.z);
      const dist = toPlayer.length();
      const detectRange = playerCloaked ? (this.crimsonCrestIntact ? 50 : 28) : 145;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 10.2) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 12.2) {
            attackSignal = {
              type: 'red_queen_tail_harpoon',
              damage: this.isEnraged ? 48 : 36,
              status: 'corrosion',
              range: 12.5,
            };
            this.attackCooldown = this.isEnraged ? 1.25 : 1.75;
          } else if (dist <= 64 && this.pheromoneSacIntact) {
            this.spawnRoyalAcidGlob(playerPos);
            this.attackCooldown = this.isEnraged ? 2.0 : 2.85;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.6 : 6.4);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.36;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.32;
    });
    if (this.tailGroup) {
      this.tailGroup.rotation.y = Math.sin(this.animClock * 3.8) * 0.36;
    }
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearRoyalAcidProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
