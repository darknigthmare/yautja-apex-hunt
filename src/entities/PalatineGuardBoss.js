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

export const PALATINE_GUARD_TEXTURES = Object.freeze({
  royalChitin: '/assets/textures/xeno-carapace.webp',
  heavyHide: '/assets/textures/goliath-armored-hide.webp',
  hiveMembrane: '/assets/textures/hive-biomechanical-membrane.webp',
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
 * Boss 3D #34 : Garde Palatin — Élite de la Garde Rapprochée Royale (LV-742 / AVP: Extinction).
 * Colosse Xénomorphe blindé de la garde impériale : crête couronnée pourpre destructible
 * (palatineCrestIntact), cuirasse chitineuse royale destructible (royalCarapaceIntact),
 * 6 grands tubes dorsaux royaux, queue-lance barbelée et projections d'acide royal.
 */
export class PalatineGuardBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('PalatineGuardBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'palatine_royal_guard';
    this.name = 'Garde Palatin — Élite de la Garde Rapprochée Royale (LV-742)';
    this.bossType = 'palatineGuard';
    this.nativeHighDetail = true;

    this.maxHealth = 4480;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.palatineCrestIntact = true;
    this.palatineCrestHealth = 860;
    this.royalCarapaceIntact = true;
    this.royalCarapaceHealth = 800;

    this.state = 'STALK';
    this.attackCooldown = 1.6;
    this.animClock = 0;
    this.moveSpeed = 29.8;
    this.colliderRadius = 6.1;
    this.position = new THREE.Vector3(0, 0, -188);
    this.acidProjectiles = [];
    this.projectiles = this.acidProjectiles;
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
    root.name = 'boss:palatineGuard';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(PALATINE_GUARD_TEXTURES.royalChitin);
    const hideTex = loadSharedTexture(PALATINE_GUARD_TEXTURES.heavyHide);
    const membraneTex = loadSharedTexture(PALATINE_GUARD_TEXTURES.hiveMembrane);

    const obsidianChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x16141f,
      map: chitinTex,
      roughness: 0.24,
      metalness: 0.62,
    }), { kind: 'chitin', repeat: [3, 3] });

    const royalPurplePlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x581c87,
      map: hideTex,
      roughness: 0.3,
      metalness: 0.56,
    }), { kind: 'chitin', repeat: [2, 2] });

    const innerMembrane = new THREE.MeshStandardMaterial({
      color: 0x2c1b3d,
      map: membraneTex,
      roughness: 0.44,
      metalness: 0.28,
    });

    const acidGlow = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 1.45,
      roughness: 0.16,
    });

    const teethChrome = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.2,
      metalness: 0.9,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'palatine-guard-body';
    root.add(this.bodyGroup);

    // Torse colossal de Garde Palatin + 6 tubes dorsaux royaux
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.24, 2.35, 8, 12), obsidianChitin);
    torso.position.set(0, 5.5, 0);
    torso.rotation.x = 0.24;
    this.bodyGroup.add(torso);

    // Point faible #2 : Cuirasse Chitineuse Royale Thoracique destructible
    this.royalCarapaceGroup = new THREE.Group();
    this.royalCarapaceGroup.name = 'palatine-royal-carapace';
    this.royalCarapaceGroup.position.set(0, 5.72, 0.45);
    const breastPlate = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.15, 1.38), royalPurplePlate);
    const sternumCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 1), acidGlow);
    sternumCore.position.set(0, 0.18, 0.72);
    this.royalCarapaceGroup.add(breastPlate, sternumCore);
    for (const side of [-1, 1]) {
      const shoulderFin = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.85, 6), royalPurplePlate);
      shoulderFin.position.set(side * 1.62, 0.95, 0.04);
      shoulderFin.rotation.z = side * -0.5;
      this.royalCarapaceGroup.add(shoulderFin);
    }
    this.bodyGroup.add(this.royalCarapaceGroup);

    // 6 grands tubes dorsaux royaux
    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.5 - tier * 0.28, 7), obsidianChitin);
      tube.position.set(side * (0.72 + tier * 0.22), 6.95 - tier * 0.56, -0.95 - tier * 0.14);
      tube.rotation.set(0.68, 0, side * 0.28);
      this.bodyGroup.add(tube);
    }

    // Tête + Mâchoire chromée + Point faible #1 : Crête Couronnée Palatine Pourpre
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'palatine-guard-head';
    this.headGroup.position.set(0, 7.65, 0.75);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.CapsuleGeometry(0.68, 1.65, 6, 10), obsidianChitin);
    skull.rotation.x = 1.24;
    this.headGroup.add(skull);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 0.96), teethChrome);
    jaw.position.set(0, -0.42, 0.88);
    this.headGroup.add(jaw);

    this.palatineCrestGroup = new THREE.Group();
    this.palatineCrestGroup.name = 'palatine-imperial-crest';
    this.palatineCrestGroup.position.set(0, 0.96, -0.68);
    const crestPlate = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.55, 2.3), royalPurplePlate);
    crestPlate.rotation.x = -0.34;
    const crestEdge = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.22, 2.42), acidGlow);
    crestEdge.position.set(0, 0.68, -0.1);
    crestEdge.rotation.x = -0.34;
    this.palatineCrestGroup.add(crestPlate, crestEdge);
    for (let s = -2; s <= 2; s += 1) {
      const crownSpike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.25, 5), obsidianChitin);
      crownSpike.position.set(s * 0.54, 1.12, -1.15);
      crownSpike.rotation.x = -0.65;
      this.palatineCrestGroup.add(crownSpike);
    }
    this.headGroup.add(this.palatineCrestGroup);

    // Bras puissants à griffes-lames
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.52, 6.1, 0.3);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.55, 6, 8), obsidianChitin);
      upper.position.set(side * 0.1, -0.82, 0.22);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.48, 6, 8), innerMembrane);
      forearm.position.set(side * 0.14, -2.18, 0.64);
      forearm.rotation.x = -0.4;
      const bladeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.65, 6), teethChrome);
      bladeClaw.position.set(side * 0.14, -2.62, 1.58);
      bladeClaw.rotation.x = Math.PI / 2;
      arm.add(upper, forearm, bladeClaw);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes digitigrades massives
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.78, 3.85, -0.1);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 1.68, 6, 10), obsidianChitin);
      thigh.position.set(0, -0.9, 0.14);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.72, 6, 10), royalPurplePlate);
      shin.position.set(0, -2.52, -0.12);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 1.38), obsidianChitin);
      foot.position.set(0, -3.62, 0.24);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue-lance royale segmentée
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 3.9, -1.1);
    for (let seg = 0; seg < 6; seg += 1) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28 - seg * 0.032, 0.34 - seg * 0.032, 1.4, 7),
        seg % 2 === 0 ? obsidianChitin : royalPurplePlate,
      );
      segMesh.position.set(0, -seg * 0.14, -seg * 1.15);
      segMesh.rotation.x = Math.PI / 2.15;
      this.tailGroup.add(segMesh);
    }
    const tailSpear = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.9, 6), teethChrome);
    tailSpear.position.set(0, -0.85, -7.2);
    tailSpear.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailSpear);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getPalatineCrestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.palatineCrestGroup) return this.palatineCrestGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 8.6, 0.2));
  }

  getRoyalCarapaceWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.royalCarapaceGroup) return this.royalCarapaceGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 5.7, 0.5));
  }

  getWeakPoints() {
    const pts = [];
    if (this.palatineCrestIntact) pts.push({ id: 'crest', label: 'Crête Couronnée Palatine', position: this.getPalatineCrestWorldPosition(), radius: 1.9 });
    if (this.royalCarapaceIntact) pts.push({ id: 'carapace', label: 'Cuirasse Chitineuse Royale', position: this.getRoyalCarapaceWorldPosition(), radius: 1.8 });
    return pts;
  }

  applyNet(duration = 2.8) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.18 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.38 });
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

    if (this.palatineCrestIntact) {
      const crestPos = this.getPalatineCrestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crestPos, closest);
      if (closest.distanceTo(crestPos) <= 1.95 + radius) {
        return { part: 'crest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.royalCarapaceIntact) {
      const caraPos = this.getRoyalCarapaceWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, caraPos, closest);
      if (closest.distanceTo(caraPos) <= 1.85 + radius) {
        return { part: 'carapace', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.1, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.2 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crestPos = this.getPalatineCrestWorldPosition();
      const caraPos = this.getRoyalCarapaceWorldPosition();
      if (this.palatineCrestIntact && hitPosition.distanceTo(crestPos) <= 2.45) {
        dmg *= 1.38;
        this.palatineCrestHealth -= dmg;
        if (this.palatineCrestHealth <= 0) {
          this.palatineCrestIntact = false;
          if (this.palatineCrestGroup) this.palatineCrestGroup.visible = false;
          partBroken = 'crest';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.royalCarapaceIntact && hitPosition.distanceTo(caraPos) <= 2.35) {
        dmg *= 1.34;
        this.royalCarapaceHealth -= dmg;
        if (this.royalCarapaceHealth <= 0) {
          this.royalCarapaceIntact = false;
          if (this.royalCarapaceGroup) this.royalCarapaceGroup.visible = false;
          partBroken = 'carapace';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 35.8;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnRoyalAcidGlob(targetPos) {
    const origin = this.getPalatineCrestWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xa855f7 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 88 : 74,
      damage: this.isEnraged ? 44 : 33,
      type: 'palatine_royal_acid',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playPlasmaShot?.();
  }

  clearAcidProjectiles() {
    for (const proj of this.acidProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.acidProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.acidProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.acidProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.acidProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.palatineCrestIntact ? 60 : 32) : 158;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 9.8) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 11.8) {
            attackSignal = {
              type: 'palatine_royal_ram_sweep',
              damage: this.isEnraged ? 54 : 42,
              status: 'corrosion',
              range: 12.0,
            };
            this.attackCooldown = this.isEnraged ? 1.2 : 1.65;
          } else if (dist <= 68 && this.royalCarapaceIntact) {
            this.spawnRoyalAcidGlob(playerPos);
            this.attackCooldown = this.isEnraged ? 1.9 : 2.65;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.8 : 6.6);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.38;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.32;
    });
    if (this.tailGroup) this.tailGroup.rotation.y = Math.sin(this.animClock * 3.2) * 0.36;
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearAcidProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
