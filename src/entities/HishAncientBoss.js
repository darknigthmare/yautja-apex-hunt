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

export const HISH_ANCIENT_TEXTURES = Object.freeze({
  ancientBronze: '/assets/textures/yautja-ceremonial-bronze.webp',
  titanAlloy: '/assets/textures/yautja-alloy.webp',
  ritualBone: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #42 : Guerrier Hish-qu-Ten Ancient (Predator: Forever Midnight 2006).
 * Combattant primordial de l'ère pré-clanique (3.2 m) : masque d'os archaïque à cornes destructible
 * (hishMaskIntact), réacteur dorsal solaire / glande-kill destructible (hishReactorIntact),
 * doubles lances rituelles en bronze et salves solaires.
 */
export class HishAncientBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('HishAncientBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'hish_qu_ten_ancient';
    this.name = 'Guerrier Hish-qu-Ten Ancient (Forever Midnight 2006)';
    this.bossType = 'hishAncient';
    this.nativeHighDetail = true;

    this.maxHealth = 5280;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.hishMaskIntact = true;
    this.hishMaskHealth = 920;
    this.hishReactorIntact = true;
    this.hishReactorHealth = 900;

    this.state = 'STALK';
    this.attackCooldown = 1.4;
    this.animClock = 0;
    this.moveSpeed = 32.4;
    this.colliderRadius = 5.6;
    this.position = new THREE.Vector3(0, 0, -190);
    this.solarProjectiles = [];
    this.projectiles = this.solarProjectiles;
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
    root.name = 'boss:hishAncient';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const bronzeTex = loadSharedTexture(HISH_ANCIENT_TEXTURES.ancientBronze);
    const alloyTex = loadSharedTexture(HISH_ANCIENT_TEXTURES.titanAlloy);
    const boneTex = loadSharedTexture(HISH_ANCIENT_TEXTURES.ritualBone);

    const hishSkin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x5c4734,
      map: alloyTex,
      roughness: 0.56,
      metalness: 0.14,
    }), { kind: 'chitin', repeat: [2, 2] });

    const antiqueBronze = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x9a6b32,
      map: bronzeTex,
      roughness: 0.28,
      metalness: 0.84,
    }), { kind: 'metal', repeat: [2, 2] });

    const carvedBone = new THREE.MeshStandardMaterial({
      color: 0xe7dec8,
      map: boneTex,
      roughness: 0.62,
      metalness: 0.08,
    });

    const killGlandGold = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 1.75,
      roughness: 0.16,
    });

    const dreadDark = new THREE.MeshStandardMaterial({
      color: 0x1e1916,
      roughness: 0.78,
      metalness: 0.12,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'hish-ancient-body';
    root.add(this.bodyGroup);

    // Torse cuirassé archaïque Hish-qu-Ten
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.22, 2.38, 8, 12), hishSkin);
    torso.position.set(0, 5.42, 0);
    this.bodyGroup.add(torso);

    const breastplate = new THREE.Mesh(new THREE.BoxGeometry(2.58, 2.1, 1.32), antiqueBronze);
    breastplate.position.set(0, 5.62, 0.14);
    this.bodyGroup.add(breastplate);

    const killGlandSeal = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), killGlandGold);
    killGlandSeal.position.set(0, 6.1, 0.88);
    this.bodyGroup.add(killGlandSeal);

    // Tête + dreadlocks + Point faible #1 : Masque d'Os Archaïque à Cornes
    const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.86, 12, 10), hishSkin);
    headBase.position.set(0, 7.62, 0.12);
    this.bodyGroup.add(headBase);

    for (let i = 0; i < 8; i += 1) {
      const a = Math.PI * 0.25 + (i / 7) * Math.PI * 1.5;
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 2.15, 6), dreadDark);
      dread.position.set(Math.cos(a) * 0.82, 6.95, Math.sin(a) * 0.72 - 0.18);
      dread.rotation.z = Math.cos(a) * 0.28;
      this.bodyGroup.add(dread);
    }

    this.hishMaskGroup = new THREE.Group();
    this.hishMaskGroup.name = 'hish-archaic-bone-mask';
    this.hishMaskGroup.position.set(0, 7.68, 0.65);
    const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.72, 0.86), carvedBone);
    const visorBar = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 0.28), killGlandGold);
    visorBar.position.set(0, 0.18, 0.44);
    this.hishMaskGroup.add(maskPlate, visorBar);
    for (const side of [-1, 1]) {
      const crownHorn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.65, 6), carvedBone);
      crownHorn.position.set(side * 0.78, 1.05, 0.05);
      crownHorn.rotation.z = side * -0.42;
      this.hishMaskGroup.add(crownHorn);
    }
    this.bodyGroup.add(this.hishMaskGroup);

    // Point faible #2 : Réacteur Dorsal Solaire Archaïque
    this.hishReactorGroup = new THREE.Group();
    this.hishReactorGroup.name = 'hish-solar-reactor';
    this.hishReactorGroup.position.set(0, 6.45, -1.24);
    const reactorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.85, 0.96), antiqueBronze);
    const solarCore = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), killGlandGold);
    solarCore.position.set(0, 0.1, -0.45);
    const emitterRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.16, 6, 14), antiqueBronze);
    emitterRing.position.set(0, 0.1, -0.45);
    this.hishReactorGroup.add(reactorFrame, solarCore, emitterRing);
    this.bodyGroup.add(this.hishReactorGroup);

    // Bras & Doubles Lances Cérémonielles Hish-qu-Ten
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.72, 6.28, 0.05);
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 1.24), antiqueBronze);
      pauldron.position.set(side * 0.12, 0.25, 0);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.38, 5, 8), hishSkin);
      upper.position.set(0, -0.82, 0.12);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.68), antiqueBronze);
      gauntlet.position.set(0, -2.05, 0.42);
      const spearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.9, 7), antiqueBronze);
      spearShaft.position.set(side * 0.16, -2.25, 1.45);
      spearShaft.rotation.x = Math.PI / 2.25;
      const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.12, 5), killGlandGold);
      spearTip.position.set(side * 0.16, -2.65, 3.85);
      spearTip.rotation.x = Math.PI / 2;
      arm.add(pauldron, upper, gauntlet, spearShaft, spearTip);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes lourdes cuirassées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.96, 3.68, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.55, 6, 10), hishSkin);
      thigh.position.set(0, -0.88, 0.08);
      const greave = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.62, 6, 10), antiqueBronze);
      greave.position.set(0, -2.42, -0.05);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 1.38), antiqueBronze);
      boot.position.set(0, -3.48, 0.22);
      leg.add(thigh, greave, boot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getHishMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.hishMaskGroup) return this.hishMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.8, 0.65));
  }

  getHishReactorWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.hishReactorGroup) return this.hishReactorGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.5, -1.25));
  }

  getWeakPoints() {
    const pts = [];
    if (this.hishMaskIntact) pts.push({ id: 'mask', label: 'Masque d’Os Archaïque Hish-qu-Ten', position: this.getHishMaskWorldPosition(), radius: 1.9 });
    if (this.hishReactorIntact) pts.push({ id: 'reactor', label: 'Réacteur Solaire Dorsal Hish', position: this.getHishReactorWorldPosition(), radius: 1.95 });
    return pts;
  }

  applyNet(duration = 2.6) {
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
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.32 });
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

    if (this.hishMaskIntact) {
      const maskPos = this.getHishMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.95 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.hishReactorIntact) {
      const reactorPos = this.getHishReactorWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, reactorPos, closest);
      if (closest.distanceTo(reactorPos) <= 1.95 + radius) {
        return { part: 'reactor', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.1, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.15 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const maskPos = this.getHishMaskWorldPosition();
      const reactorPos = this.getHishReactorWorldPosition();
      if (this.hishMaskIntact && hitPosition.distanceTo(maskPos) <= 2.45) {
        dmg *= 1.4;
        this.hishMaskHealth -= dmg;
        if (this.hishMaskHealth <= 0) {
          this.hishMaskIntact = false;
          if (this.hishMaskGroup) this.hishMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.hishReactorIntact && hitPosition.distanceTo(reactorPos) <= 2.45) {
        dmg *= 1.38;
        this.hishReactorHealth -= dmg;
        if (this.hishReactorHealth <= 0) {
          this.hishReactorIntact = false;
          if (this.hishReactorGroup) this.hishReactorGroup.visible = false;
          partBroken = 'reactor';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 38.5;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearSolarProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnSolarPlasmaBolt(targetPos) {
    const origin = this.getHishReactorWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.solarProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 96 : 82,
      damage: this.isEnraged ? 48 : 38,
      type: 'hish_solar_plasma',
      status: 'burn',
      lifetime: 2.8,
    });
    audioSynth.playPlasmaShot?.();
  }

  clearSolarProjectiles() {
    for (const proj of this.solarProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.solarProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.solarProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.solarProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.solarProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.hishMaskIntact ? 68 : 34) : 166;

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
              type: 'hish_dual_spear_frenzy',
              damage: this.isEnraged ? 56 : 44,
              status: 'burn',
              range: 12.2,
            };
            this.attackCooldown = this.isEnraged ? 1.15 : 1.55;
          } else if (dist <= 78 && this.hishReactorIntact) {
            this.spawnSolarPlasmaBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.75 : 2.4;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.2 : 6.8);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.36;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.34;
    });
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearSolarProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
