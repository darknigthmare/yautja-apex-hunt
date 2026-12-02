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

export const GARGANTUA_WARLORD_TEXTURES = Object.freeze({
  titanArmor: '/assets/textures/yautja-alloy.webp',
  bloodBronze: '/assets/textures/yautja-ceremonial-bronze.webp',
  trophyBone: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #40 : Seigneur de Guerre Yautja — Titan Berserker (Hunters and Hunted 2018).
 * Colosse Yautja titanesque (5.5 m) en armure d'obsidienne et d'or sanglant :
 * bio-masque de guerre à défenses destructible (warlordMaskIntact),
 * batterie double plasma dorsale destructible (warlordBatteryIntact),
 * hache-marteau titanesque et barrages plasma thermiques.
 */
export class GargantuaWarlordBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('GargantuaWarlordBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'gargantua_titan_warlord';
    this.name = 'Seigneur de Guerre Yautja — Titan Berserker';
    this.bossType = 'gargantuaWarlord';
    this.nativeHighDetail = true;

    this.maxHealth = 5280;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.warlordMaskIntact = true;
    this.warlordMaskHealth = 960;
    this.warlordBatteryIntact = true;
    this.warlordBatteryHealth = 920;

    this.state = 'STALK';
    this.attackCooldown = 1.5;
    this.animClock = 0;
    this.moveSpeed = 30.2;
    this.colliderRadius = 6.6;
    this.position = new THREE.Vector3(0, 0, -192);
    this.plasmaProjectiles = [];
    this.projectiles = this.plasmaProjectiles;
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
    root.name = 'boss:gargantuaWarlord';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const alloyTex = loadSharedTexture(GARGANTUA_WARLORD_TEXTURES.titanArmor);
    const bronzeTex = loadSharedTexture(GARGANTUA_WARLORD_TEXTURES.bloodBronze);
    const boneTex = loadSharedTexture(GARGANTUA_WARLORD_TEXTURES.trophyBone);

    const obsidianPlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      map: alloyTex,
      roughness: 0.28,
      metalness: 0.84,
    }), { kind: 'metal', repeat: [2, 2] });

    const bloodGoldTrim = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xb45309,
      map: bronzeTex,
      roughness: 0.3,
      metalness: 0.8,
    }), { kind: 'metal', repeat: [2, 2] });

    const titanSkin = new THREE.MeshStandardMaterial({
      color: 0x574334,
      roughness: 0.62,
      metalness: 0.14,
    });

    const boneTusk = new THREE.MeshStandardMaterial({
      color: 0xe7e5e4,
      map: boneTex,
      roughness: 0.56,
      metalness: 0.12,
    });

    const plasmaCrimson = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.75,
      roughness: 0.16,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'gargantua-warlord-body';
    root.add(this.bodyGroup);

    // Torse titanesque en armure lourde d'obsidienne et d'or sanglant
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.48, 2.75, 8, 12), titanSkin);
    torso.position.set(0, 6.45, 0);
    this.bodyGroup.add(torso);

    const cuirass = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.7, 1.88), obsidianPlate);
    cuirass.position.set(0, 6.72, 0.16);
    this.bodyGroup.add(cuirass);

    const warBelt = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.72, 1.72), bloodGoldTrim);
    warBelt.position.set(0, 4.92, 0.08);
    this.bodyGroup.add(warBelt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 1.65), bloodGoldTrim);
      pauldron.position.set(side * 2.15, 7.75, 0.05);
      pauldron.rotation.z = side * -0.26;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.45, 5), boneTusk);
      spike.position.set(side * 2.55, 8.65, 0.08);
      spike.rotation.z = side * -0.42;
      this.bodyGroup.add(pauldron, spike);
    }

    // Tête + Dreadlocks géantes + Point faible #1 : Bio-Masque de Guerre Titanesque à Défenses
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'gargantua-warlord-head';
    this.headGroup.position.set(0, 8.95, 0.25);
    this.bodyGroup.add(this.headGroup);

    const headSkull = new THREE.Mesh(new THREE.SphereGeometry(0.84, 12, 10), titanSkin);
    this.headGroup.add(headSkull);

    for (let d = 0; d < 10; d += 1) {
      const angle = (d / 10) * Math.PI * 1.4 - Math.PI * 0.7;
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.85, 6), obsidianPlate);
      dread.position.set(Math.sin(angle) * 0.82, -0.32, -Math.cos(angle) * 0.76 - 0.18);
      dread.rotation.x = 0.26;
      this.headGroup.add(dread);
    }

    this.warlordMaskGroup = new THREE.Group();
    this.warlordMaskGroup.name = 'gargantua-titan-biomask';
    this.warlordMaskGroup.position.set(0, 0.05, 0.56);
    const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.56, 0.72), obsidianPlate);
    const maskVisor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.18), plasmaCrimson);
    maskVisor.position.set(0, 0.22, 0.34);
    const maskCrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.96, 0.56), bloodGoldTrim);
    maskCrest.position.set(0, 0.88, -0.02);
    this.warlordMaskGroup.add(maskPlate, maskVisor, maskCrest);
    for (const side of [-1, 1]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.15, 5), boneTusk);
      tusk.position.set(side * 0.74, -0.45, 0.36);
      tusk.rotation.set(0.55, 0, side * -0.45);
      this.warlordMaskGroup.add(tusk);
    }
    this.headGroup.add(this.warlordMaskGroup);

    // Point faible #2 : Batterie Double Plasma Dorsale d'Assaut
    this.warlordBatteryGroup = new THREE.Group();
    this.warlordBatteryGroup.name = 'gargantua-plasma-battery';
    this.warlordBatteryGroup.position.set(0, 8.35, -0.82);
    const packBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.55, 1.05), obsidianPlate);
    this.warlordBatteryGroup.add(packBody);
    for (const side of [-1, 1]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 2.35, 8), bloodGoldTrim);
      barrel.position.set(side * 1.15, 0.52, 0.95);
      barrel.rotation.x = Math.PI / 2;
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), plasmaCrimson);
      muzzle.position.set(side * 1.15, 0.52, 2.15);
      this.warlordBatteryGroup.add(barrel, muzzle);
    }
    this.bodyGroup.add(this.warlordBatteryGroup);

    // Bras titanesques + Hache-Marteau de Guerre Yautja
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 2.02, 7.25, 0.14);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.75, 6, 8), titanSkin);
      upper.position.set(side * 0.1, -0.95, 0.14);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.68, 0.78), obsidianPlate);
      gauntlet.position.set(side * 0.16, -2.55, 0.42);
      arm.add(upper, gauntlet);
      if (side > 0) {
        const axeHaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 6.2, 8), obsidianPlate);
        axeHaft.position.set(0.26, -3.1, 1.65);
        axeHaft.rotation.x = Math.PI / 2.6;
        const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.95, 1.85), bloodGoldTrim);
        axeHead.position.set(0.26, -1.9, 4.1);
        const axeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.36), plasmaCrimson);
        axeEdge.position.set(0.26, -1.9, 5.05);
        arm.add(axeHaft, axeHead, axeEdge);
      } else {
        const wristBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 2.55), boneTusk);
        wristBlade.position.set(-0.26, -3.0, 1.55);
        arm.add(wristBlade);
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes colossales blindées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.96, 4.55, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 1.95, 6, 10), titanSkin);
      thigh.position.set(0, -1.05, 0);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.1, 1.05), obsidianPlate);
      greave.position.set(0, -2.88, 0.08);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 1.62), bloodGoldTrim);
      boot.position.set(0, -4.18, 0.28);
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

  getWarlordMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.warlordMaskGroup) return this.warlordMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 9.2, 0.7));
  }

  getWarlordBatteryWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.warlordBatteryGroup) return this.warlordBatteryGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 8.6, -0.8));
  }

  getWeakPoints() {
    const pts = [];
    if (this.warlordMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Titanesque du Seigneur de Guerre', position: this.getWarlordMaskWorldPosition(), radius: 1.95 });
    if (this.warlordBatteryIntact) pts.push({ id: 'battery', label: 'Batterie Double Plasma Dorsale', position: this.getWarlordBatteryWorldPosition(), radius: 2.05 });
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
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.25 });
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

    if (this.warlordMaskIntact) {
      const maskPos = this.getWarlordMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 2.0 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.warlordBatteryIntact) {
      const batPos = this.getWarlordBatteryWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, batPos, closest);
      if (closest.distanceTo(batPos) <= 2.1 + radius) {
        return { part: 'battery', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 6.1, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.6 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const maskPos = this.getWarlordMaskWorldPosition();
      const batPos = this.getWarlordBatteryWorldPosition();
      if (this.warlordMaskIntact && hitPosition.distanceTo(maskPos) <= 2.5) {
        dmg *= 1.4;
        this.warlordMaskHealth -= dmg;
        if (this.warlordMaskHealth <= 0) {
          this.warlordMaskIntact = false;
          if (this.warlordMaskGroup) this.warlordMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.warlordBatteryIntact && hitPosition.distanceTo(batPos) <= 2.55) {
        dmg *= 1.36;
        this.warlordBatteryHealth -= dmg;
        if (this.warlordBatteryHealth <= 0) {
          this.warlordBatteryIntact = false;
          if (this.warlordBatteryGroup) this.warlordBatteryGroup.visible = false;
          partBroken = 'battery';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 36.2;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnWarlordPlasmaBarrage(targetPos) {
    const origin = this.getWarlordBatteryWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 96 : 82,
      damage: this.isEnraged ? 52 : 38,
      type: 'gargantua_heavy_plasma',
      status: 'thermal_overload',
      lifetime: 2.8,
    });
    audioSynth.playPlasmaShot?.();
  }

  clearPlasmaProjectiles() {
    for (const proj of this.plasmaProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.plasmaProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.plasmaProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.plasmaProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.plasmaProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.warlordMaskIntact ? 68 : 34) : 168;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 10.6) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 13.0) {
            attackSignal = {
              type: 'gargantua_waraxe_quake',
              damage: this.isEnraged ? 62 : 48,
              status: 'bleeding',
              range: 13.2,
            };
            this.attackCooldown = this.isEnraged ? 1.25 : 1.7;
          } else if (dist <= 76 && this.warlordBatteryIntact) {
            this.spawnWarlordPlasmaBarrage(playerPos);
            this.attackCooldown = this.isEnraged ? 1.8 : 2.5;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.2 : 6.0);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.34;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.28;
    });
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearPlasmaProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
