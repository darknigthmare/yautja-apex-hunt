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

export const RED_KING_TEXTURES = Object.freeze({
  crimsonCarapace: '/assets/textures/xeno-carapace.webp',
  armoredHide: '/assets/textures/goliath-armored-hide.webp',
  bioMembrane: '/assets/textures/hive-biomechanical-membrane.webp',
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
 * Boss 3D #43 : Roi Xénomorphe Rouge de Charon (Aliens: Rogue 1993).
 * Titan bio-modifié à la chitine carmin (8.8 m) : couronne royale écarlate à pointes destructible
 * (redKingCrownIntact), carapace thoracique génétique destructible (redKingChestIntact),
 * double queue-fouet tranchante et jets acides bouillants.
 */
export class RedKingBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('RedKingBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'xeno_red_king_charon';
    this.name = 'Roi Xénomorphe Rouge de Charon (Aliens: Rogue 1993)';
    this.bossType = 'xenoRedKing';
    this.nativeHighDetail = true;

    this.maxHealth = 5600;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.redKingCrownIntact = true;
    this.redKingCrownHealth = 1020;
    this.redKingChestIntact = true;
    this.redKingChestHealth = 980;

    this.state = 'STALK';
    this.attackCooldown = 1.4;
    this.animClock = 0;
    this.moveSpeed = 31.2;
    this.colliderRadius = 7.4;
    this.position = new THREE.Vector3(0, 0, -198);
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
    root.name = 'boss:xenoRedKing';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(RED_KING_TEXTURES.crimsonCarapace);
    const hideTex = loadSharedTexture(RED_KING_TEXTURES.armoredHide);
    const membraneTex = loadSharedTexture(RED_KING_TEXTURES.bioMembrane);

    const crimsonChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      map: chitinTex,
      roughness: 0.22,
      metalness: 0.62,
    }), { kind: 'chitin', repeat: [3, 3] });

    const darkBloodPlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x450a0a,
      map: hideTex,
      roughness: 0.3,
      metalness: 0.56,
    }), { kind: 'chitin', repeat: [2, 2] });

    const sinewMembrane = new THREE.MeshStandardMaterial({
      color: 0x3b1218,
      map: membraneTex,
      roughness: 0.42,
      metalness: 0.24,
    });

    const moltenGlow = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xdc2626,
      emissiveIntensity: 1.75,
      roughness: 0.16,
    });

    const boneFangs = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.2,
      metalness: 0.88,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'red-king-charon-body';
    root.add(this.bodyGroup);

    // Torse titanesque du Roi Rouge + 6 conduits dorsaux carmin
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.62, 2.9, 8, 12), crimsonChitin);
    torso.position.set(0, 6.4, 0);
    torso.rotation.x = 0.24;
    this.bodyGroup.add(torso);

    // Point faible #2 : Carapace Thoracique Génétique Carmin
    this.redKingChestGroup = new THREE.Group();
    this.redKingChestGroup.name = 'red-king-thoracic-carapace';
    this.redKingChestGroup.position.set(0, 6.55, 0.72);
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.55, 1.56), darkBloodPlate);
    const mutagenHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.84, 1), moltenGlow);
    mutagenHeart.position.set(0, 0.18, 0.85);
    this.redKingChestGroup.add(chestPlate, mutagenHeart);
    for (const side of [-1, 1]) {
      const shoulderHorn = new THREE.Mesh(new THREE.ConeGeometry(0.56, 2.3, 6), crimsonChitin);
      shoulderHorn.position.set(side * 1.92, 1.15, 0.05);
      shoulderHorn.rotation.z = side * -0.48;
      this.redKingChestGroup.add(shoulderHorn);
    }
    this.bodyGroup.add(this.redKingChestGroup);

    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const dorsalTube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 3.15 - tier * 0.25, 7), darkBloodPlate);
      dorsalTube.position.set(side * (0.85 + tier * 0.18), 7.6 - tier * 0.85, -1.55 - tier * 0.25);
      dorsalTube.rotation.set(-0.68, 0, side * 0.24);
      this.bodyGroup.add(dorsalTube);
    }

    // Crâne + Point faible #1 : Couronne Royale Écarlate à Pointes
    const skull = new THREE.Mesh(new THREE.SphereGeometry(1.12, 14, 10), crimsonChitin);
    skull.position.set(0, 9.15, 0.96);
    skull.scale.set(0.95, 0.88, 1.48);
    this.bodyGroup.add(skull);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.62, 1.52), boneFangs);
    jaw.position.set(0, 8.38, 1.64);
    this.bodyGroup.add(jaw);

    this.redKingCrownGroup = new THREE.Group();
    this.redKingCrownGroup.name = 'red-king-crimson-crown';
    this.redKingCrownGroup.position.set(0, 10.35, -0.32);
    const crownPlate = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.15, 2.55), crimsonChitin);
    crownPlate.rotation.x = -0.34;
    const crownCore = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 0.42), moltenGlow);
    crownCore.position.set(0, 0.25, 1.16);
    this.redKingCrownGroup.add(crownPlate, crownCore);
    for (const side of [-1, 0, 1]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.05, 5), boneFangs);
      spike.position.set(side * 1.25, 1.25, -0.78);
      spike.rotation.set(-0.48, 0, side * -0.22);
      this.redKingCrownGroup.add(spike);
    }
    this.bodyGroup.add(this.redKingCrownGroup);

    // Bras titanesques à griffes doubles
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 2.18, 7.15, 0.35);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.85, 6, 8), crimsonChitin);
      upper.position.set(0, -1.0, 0.22);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.9, 6, 8), darkBloodPlate);
      forearm.position.set(0, -2.6, 0.88);
      forearm.rotation.x = -0.45;
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.75, 5), boneFangs);
      claw.position.set(0, -3.55, 1.72);
      claw.rotation.x = Math.PI / 2.2;
      arm.add(upper, forearm, claw);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes lourdes digigrades
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 1.28, 4.25, -0.15);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 1.95, 6, 10), crimsonChitin);
      thigh.position.set(0, -1.02, 0.18);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 2.0, 6, 10), darkBloodPlate);
      shin.position.set(0, -2.92, -0.14);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.5, 1.68), sinewMembrane);
      foot.position.set(0, -4.18, 0.28);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue-fouet blindée segmentée
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 4.55, -1.45);
    for (let seg = 0; seg < 6; seg += 1) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34 - seg * 0.036, 0.42 - seg * 0.036, 1.62, 7),
        seg % 2 === 0 ? crimsonChitin : darkBloodPlate,
      );
      segMesh.position.set(0, -seg * 0.16, -seg * 1.32);
      segMesh.rotation.x = Math.PI / 2.15;
      this.tailGroup.add(segMesh);
    }
    const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.44, 2.45, 5), boneFangs);
    tailBlade.position.set(0, -0.96, -8.35);
    tailBlade.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailBlade);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getRedKingCrownWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.redKingCrownGroup) return this.redKingCrownGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 10.4, -0.3));
  }

  getRedKingChestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.redKingChestGroup) return this.redKingChestGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.6, 0.72));
  }

  getWeakPoints() {
    const pts = [];
    if (this.redKingCrownIntact) pts.push({ id: 'crown', label: 'Couronne Royale Écarlate', position: this.getRedKingCrownWorldPosition(), radius: 2.25 });
    if (this.redKingChestIntact) pts.push({ id: 'chest', label: 'Carapace Thoracique Carmin', position: this.getRedKingChestWorldPosition(), radius: 2.15 });
    return pts;
  }

  applyNet(duration = 2.4) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.24 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.42 });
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

    if (this.redKingCrownIntact) {
      const crownPos = this.getRedKingCrownWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crownPos, closest);
      if (closest.distanceTo(crownPos) <= 2.25 + radius) {
        return { part: 'crown', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.redKingChestIntact) {
      const chestPos = this.getRedKingChestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, chestPos, closest);
      if (closest.distanceTo(chestPos) <= 2.15 + radius) {
        return { part: 'chest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.8, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.85 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crownPos = this.getRedKingCrownWorldPosition();
      const chestPos = this.getRedKingChestWorldPosition();
      if (this.redKingCrownIntact && hitPosition.distanceTo(crownPos) <= 2.8) {
        dmg *= 1.42;
        this.redKingCrownHealth -= dmg;
        if (this.redKingCrownHealth <= 0) {
          this.redKingCrownIntact = false;
          if (this.redKingCrownGroup) this.redKingCrownGroup.visible = false;
          partBroken = 'crown';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.redKingChestIntact && hitPosition.distanceTo(chestPos) <= 2.7) {
        dmg *= 1.38;
        this.redKingChestHealth -= dmg;
        if (this.redKingChestHealth <= 0) {
          this.redKingChestIntact = false;
          if (this.redKingChestGroup) this.redKingChestGroup.visible = false;
          partBroken = 'chest';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 37.8;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnRedKingAcidBlast(targetPos) {
    const origin = this.getRedKingCrownWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 92 : 78,
      damage: this.isEnraged ? 50 : 38,
      type: 'red_king_boiling_acid',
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
      const detectRange = playerCloaked ? (this.redKingCrownIntact ? 66 : 34) : 170;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 11.2) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 13.5) {
            attackSignal = {
              type: 'red_king_colossus_slam',
              damage: this.isEnraged ? 60 : 48,
              status: 'corrosion',
              range: 13.8,
            };
            this.attackCooldown = this.isEnraged ? 1.2 : 1.65;
          } else if (dist <= 76 && this.redKingChestIntact) {
            this.spawnRedKingAcidBlast(playerPos);
            this.attackCooldown = this.isEnraged ? 1.8 : 2.45;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.4 : 6.2);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.36;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.34;
    });
    if (this.tailGroup) this.tailGroup.rotation.y = Math.sin(this.animClock * 3.4) * 0.38;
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
