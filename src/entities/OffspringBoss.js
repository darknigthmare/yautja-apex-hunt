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

export const OFFSPRING_BOSS_TEXTURES = Object.freeze({
  paleSkin: '/assets/textures/trophy-bone.webp',
  darkChitin: '/assets/textures/xeno-carapace.webp',
});

const sharedTextureCache = new Map();

function loadSharedTexture(path) {
  if (typeof document === 'undefined' || !path) return null;
  if (sharedTextureCache.has(path)) return sharedTextureCache.get(path);
  const loader = new THREE.TextureLoader();
  const texture = loader.load(path);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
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
 * Boss 3D #23 : The Offspring — Hybride Composé Z-01 (Alien: Romulus 2024).
 * Silhouette squelettique géante (~3.2 m), peau blafarde ivoire-gris d'Ingénieur,
 * boîte crânienne hybride allongée translucide destructible, cage thoracique exposée,
 * plaque sternale-vertébrale destructible, bras démesurés et queue xénomorphe barbelée.
 */
export class OffspringBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('OffspringBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'offspring_romulus';
    this.name = 'The Offspring — Hybride Composé Z-01 (Station Renaissance)';
    this.bossType = 'offspringRomulus';
    this.nativeHighDetail = true;

    this.maxHealth = 3200;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.hybridSkullIntact = true;
    this.hybridSkullHealth = 640;
    this.sternalSpineIntact = true;
    this.sternalSpineHealth = 600;

    this.state = 'STALK';
    this.attackCooldown = 1.65;
    this.animClock = 0;
    this.moveSpeed = 29.0;
    this.colliderRadius = 5.2;
    this.position = new THREE.Vector3(0, 0, -180);
    this.z01Projectiles = [];
    this.projectiles = this.z01Projectiles;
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
    root.name = 'boss:offspringRomulus';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const paleTex = loadSharedTexture(OFFSPRING_BOSS_TEXTURES.paleSkin);
    const chitinTex = loadSharedTexture(OFFSPRING_BOSS_TEXTURES.darkChitin);

    const paleFlesh = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xd9d2c5,
      map: paleTex,
      roughness: 0.42,
      metalness: 0.12,
    }), { kind: 'bone', repeat: [3, 3] });

    const sinewMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x8e867c,
      roughness: 0.34,
      metalness: 0.2,
    }), { kind: 'chitin', repeat: [2, 2] });

    const translucentDomeMat = new THREE.MeshStandardMaterial({
      color: 0xb9c3bd,
      roughness: 0.14,
      metalness: 0.35,
      transparent: true,
      opacity: 0.78,
    });

    const darkChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x1b2126,
      map: chitinTex,
      roughness: 0.24,
      metalness: 0.52,
    }), { kind: 'chitin', repeat: [2, 2] });

    const z01GlowMat = new THREE.MeshStandardMaterial({
      color: 0x0f1a16,
      emissive: 0x4ade80,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.65,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'offspring-body';
    root.add(this.bodyGroup);

    // Bassin émacié & colonne lombaire allongée
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.56, 1.15, 8), paleFlesh);
    pelvis.position.set(0, 4.15, 0);
    this.bodyGroup.add(pelvis);

    const lumbar = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.45, 6, 10), sinewMat);
    lumbar.position.set(0, 5.25, -0.05);
    this.bodyGroup.add(lumbar);

    // Cage thoracique haute & étroite (anatomie Ingénieur-Xénomorphe)
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.92, 1.55, 8, 12), paleFlesh);
    chest.position.set(0, 6.65, 0.12);
    chest.scale.set(1.08, 1.0, 0.82);
    this.bodyGroup.add(chest);

    for (let r = 0; r < 5; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.95 - r * 0.06, 0.085, 6, 14, Math.PI * 1.45), paleFlesh);
      rib.position.set(0, 7.25 - r * 0.34, 0.16);
      rib.rotation.set(Math.PI / 2 + 0.12, 0, -Math.PI * 0.22);
      this.bodyGroup.add(rib);
    }

    // Point faible #2 : Plaque sternale & vertèbres cervicales hybrides destructibles
    this.sternalSpineGroup = new THREE.Group();
    this.sternalSpineGroup.name = 'offspring-sternal-spine';
    this.sternalSpineGroup.position.set(0, 6.75, 0.88);
    const sternumPlate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.65, 0.42), darkChitin);
    this.sternalSpineGroup.add(sternumPlate);
    for (let v = 0; v < 4; v += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.58, 6), z01GlowMat);
      spike.position.set(0, -0.55 + v * 0.38, 0.26);
      spike.rotation.x = Math.PI / 2;
      this.sternalSpineGroup.add(spike);
    }
    this.bodyGroup.add(this.sternalSpineGroup);

    // Cou élongé + Tête hybride (visage Ingénieur blafard + crâne xénomorphe arrière)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.95, 8), sinewMat);
    neck.position.set(0, 7.95, 0.32);
    neck.rotation.x = 0.24;
    this.bodyGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.name = 'offspring-head';
    this.headGroup.position.set(0, 8.65, 0.58);
    this.bodyGroup.add(this.headGroup);

    const faceSkull = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 10), paleFlesh);
    faceSkull.scale.set(0.88, 1.18, 1.12);
    this.headGroup.add(faceSkull);

    // Orbites creuses sombres & mâchoire interne xénomorphe
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), darkChitin);
      socket.position.set(side * 0.24, 0.14, 0.58);
      this.headGroup.add(socket);
    }
    const innerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.72, 8), darkChitin);
    innerJaw.position.set(0, -0.34, 0.62);
    innerJaw.rotation.x = Math.PI / 2;
    this.headGroup.add(innerJaw);

    // Point faible #1 : Boîte crânienne allongée hybride Z-01 destructible
    this.hybridSkullMesh = new THREE.Group();
    this.hybridSkullMesh.name = 'offspring-hybrid-skull-dome';
    this.hybridSkullMesh.position.set(0, 0.48, -0.68);
    const domeCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 1.68, 8, 12), translucentDomeMat);
    domeCore.rotation.x = Math.PI / 2 - 0.32;
    const innerCranium = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.32, 6, 10), z01GlowMat);
    innerCranium.rotation.x = Math.PI / 2 - 0.32;
    this.hybridSkullMesh.add(domeCore, innerCranium);
    this.headGroup.add(this.hybridSkullMesh);

    // Longs bras émaciés à griffes osseuses (envergure impressionnante)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.15, 7.35, 0.1);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.85, 6, 8), paleFlesh);
      upper.position.set(side * 0.14, -1.05, 0.1);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.95, 6, 8), sinewMat);
      forearm.position.set(side * 0.22, -2.85, 0.42);
      forearm.rotation.x = -0.32;
      const hand = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.95, 6), darkChitin);
      hand.position.set(side * 0.24, -4.05, 0.78);
      hand.rotation.x = Math.PI - 0.35;
      arm.add(upper, forearm, hand);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Longues jambes digitigrades élancées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.64, 4.05, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.85, 6, 10), paleFlesh);
      thigh.position.set(0, -1.05, 0.16);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.92, 6, 10), sinewMat);
      shin.position.set(0, -2.8, -0.1);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 1.24), darkChitin);
      foot.position.set(0, -3.88, 0.24);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue xénomorphe articulée à dard osseux
    this.tailGroup = new THREE.Group();
    this.tailGroup.name = 'offspring-tail';
    this.tailGroup.position.set(0, 4.15, -0.58);
    for (let s = 0; s < 6; s += 1) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.18 - s * 0.02, 0.22 - s * 0.02, 0.95, 7), darkChitin);
      seg.position.set(0, -0.22 * s, -0.55 - s * 0.82);
      seg.rotation.x = Math.PI / 2 + 0.14;
      this.tailGroup.add(seg);
    }
    const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.25, 5), paleFlesh);
    tailBlade.position.set(0, -1.2, -5.85);
    tailBlade.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailBlade);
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

  getHybridSkullWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.hybridSkullMesh) return this.hybridSkullMesh.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 9.1, -0.1));
  }

  getSternalSpineWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.sternalSpineGroup) return this.sternalSpineGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.75, 0.88));
  }

  getWeakPoints() {
    const pts = [];
    if (this.hybridSkullIntact) pts.push({ id: 'skull', label: 'Crâne hybride Z-01', position: this.getHybridSkullWorldPosition(), radius: 1.75 });
    if (this.sternalSpineIntact) pts.push({ id: 'sternum', label: 'Plaque sternale vertébrale', position: this.getSternalSpineWorldPosition(), radius: 1.8 });
    return pts;
  }

  applyNet(duration = 3.6) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.15 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.35 });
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

    if (this.hybridSkullIntact) {
      const skullPos = this.getHybridSkullWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, skullPos, closest);
      if (closest.distanceTo(skullPos) <= 1.75 + radius) {
        return { part: 'skull', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.sternalSpineIntact) {
      const sternPos = this.getSternalSpineWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, sternPos, closest);
      if (closest.distanceTo(sternPos) <= 1.85 + radius) {
        return { part: 'sternum', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.2, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.0 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const skullPos = this.getHybridSkullWorldPosition();
      const sternPos = this.getSternalSpineWorldPosition();
      if (this.hybridSkullIntact && hitPosition.distanceTo(skullPos) <= 2.4) {
        dmg *= 1.38;
        this.hybridSkullHealth -= dmg;
        if (this.hybridSkullHealth <= 0) {
          this.hybridSkullIntact = false;
          if (this.hybridSkullMesh) this.hybridSkullMesh.visible = false;
          partBroken = 'skull';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.sternalSpineIntact && hitPosition.distanceTo(sternPos) <= 2.45) {
        dmg *= 1.3;
        this.sternalSpineHealth -= dmg;
        if (this.sternalSpineHealth <= 0) {
          this.sternalSpineIntact = false;
          if (this.sternalSpineGroup) this.sternalSpineGroup.visible = false;
          partBroken = 'sternum';
          audioSynth.playAcidSizzle?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 35.5;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearZ01Projectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnZ01Bile(targetPos) {
    const origin = this.getHybridSkullWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.2, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x4ade80 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.z01Projectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 78 : 65,
      damage: this.isEnraged ? 30 : 23,
      type: 'z01_acid_bile',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playAcidSizzle?.();
  }

  clearZ01Projectiles() {
    for (const proj of this.z01Projectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.z01Projectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.z01Projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.z01Projectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.z01Projectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.hybridSkullIntact ? 46 : 24) : 138;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 8.8) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 10.6) {
            attackSignal = {
              type: 'offspring_claw_tail_lash',
              damage: this.isEnraged ? 42 : 32,
              status: 'corrosion',
              range: 10.8,
            };
            this.attackCooldown = this.isEnraged ? 1.18 : 1.62;
          } else if (dist <= 56 && this.sternalSpineIntact) {
            this.spawnZ01Bile(playerPos);
            this.attackCooldown = this.isEnraged ? 1.95 : 2.7;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.8 : 7.2);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.42;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.36;
    });
    if (this.tailGroup) {
      this.tailGroup.rotation.y = Math.sin(this.animClock * 4.2) * 0.34;
    }
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearZ01Projectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
