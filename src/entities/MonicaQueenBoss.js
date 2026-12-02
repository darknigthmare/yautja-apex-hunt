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

export const MONICA_QUEEN_TEXTURES = Object.freeze({
  crimsonChitin: '/assets/textures/xeno-carapace.webp',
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
 * Boss 3D #38 : Monica — Reine Rouge Évoluée de LV-895 (Katanga / Aliens: Fireteam Elite 2021).
 * Spécimen Reine muté au Pathogène Noir de la raffinerie Katanga :
 * couronne cramoisie mutagène destructible (monicaCrownIntact), sac dorsal de pathogène ardent
 * destructible (monicaMutagenSacIntact), doubles bras royaux et salves pathogènes corrosives.
 */
export class MonicaQueenBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('MonicaQueenBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'monica_red_queen_895';
    this.name = 'Monica — Reine Rouge Évoluée de LV-895 (Katanga)';
    this.bossType = 'monicaRedQueen';
    this.nativeHighDetail = true;

    this.maxHealth = 4920;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.monicaCrownIntact = true;
    this.monicaCrownHealth = 920;
    this.monicaMutagenSacIntact = true;
    this.monicaMutagenSacHealth = 880;

    this.state = 'STALK';
    this.attackCooldown = 1.55;
    this.animClock = 0;
    this.moveSpeed = 30.6;
    this.colliderRadius = 6.4;
    this.position = new THREE.Vector3(0, 0, -190);
    this.pathogenProjectiles = [];
    this.projectiles = this.pathogenProjectiles;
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
    root.name = 'boss:monicaRedQueen';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(MONICA_QUEEN_TEXTURES.crimsonChitin);
    const hideTex = loadSharedTexture(MONICA_QUEEN_TEXTURES.heavyHide);
    const membraneTex = loadSharedTexture(MONICA_QUEEN_TEXTURES.hiveMembrane);

    const crimsonChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x5c1018,
      map: chitinTex,
      roughness: 0.24,
      metalness: 0.56,
    }), { kind: 'chitin', repeat: [3, 3] });

    const charredArmor = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x260c12,
      map: hideTex,
      roughness: 0.34,
      metalness: 0.48,
    }), { kind: 'chitin', repeat: [2, 2] });

    const pathogenMembrane = new THREE.MeshStandardMaterial({
      color: 0x450a0a,
      map: membraneTex,
      roughness: 0.4,
      metalness: 0.22,
    });

    const mutagenGlow = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xdc2626,
      emissiveIntensity: 1.65,
      roughness: 0.14,
    });

    const boneFangs = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.22,
      metalness: 0.85,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'monica-queen-body';
    root.add(this.bodyGroup);

    // Torse royal massif
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.36, 2.65, 8, 12), crimsonChitin);
    torso.position.set(0, 6.05, 0);
    torso.rotation.x = 0.26;
    this.bodyGroup.add(torso);

    const sternum = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.25, 1.45), charredArmor);
    sternum.position.set(0, 6.2, 0.44);
    this.bodyGroup.add(sternum);

    // Point faible #2 : Sac Dorsal de Pathogène Mutant (Katanga Black Goo)
    this.monicaMutagenSacGroup = new THREE.Group();
    this.monicaMutagenSacGroup.name = 'monica-pathogen-sac';
    this.monicaMutagenSacGroup.position.set(0, 6.95, -1.25);
    const sacCore = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), mutagenGlow);
    sacCore.scale.set(1.08, 1.25, 0.92);
    this.monicaMutagenSacGroup.add(sacCore);
    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.55 - tier * 0.25, 7), charredArmor);
      spire.position.set(side * (0.85 + tier * 0.22), 0.7 - tier * 0.55, -0.35 - tier * 0.12);
      spire.rotation.set(0.62, 0, side * 0.34);
      this.monicaMutagenSacGroup.add(spire);
    }
    this.bodyGroup.add(this.monicaMutagenSacGroup);

    // Tête royale + Point faible #1 : Couronne Cramoisie Fissurée au Pathogène
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'monica-queen-head';
    this.headGroup.position.set(0, 8.45, 0.92);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 1.85, 6, 10), crimsonChitin);
    skull.rotation.x = 1.24;
    this.headGroup.add(skull);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 1.04), boneFangs);
    jaw.position.set(0, -0.44, 0.96);
    this.headGroup.add(jaw);

    this.monicaCrownGroup = new THREE.Group();
    this.monicaCrownGroup.name = 'monica-crimson-crown';
    this.monicaCrownGroup.position.set(0, 1.15, -0.82);
    const crownPlate = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.75, 2.65), crimsonChitin);
    crownPlate.rotation.x = -0.36;
    const crownFissure = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.26, 2.75), mutagenGlow);
    crownFissure.position.set(0, 0.72, -0.14);
    crownFissure.rotation.x = -0.36;
    this.monicaCrownGroup.add(crownPlate, crownFissure);
    for (let s = -2; s <= 2; s += 1) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.65, 5), charredArmor);
      horn.position.set(s * 0.68, 1.25, -1.35);
      horn.rotation.x = -0.7;
      this.monicaCrownGroup.add(horn);
    }
    this.headGroup.add(this.monicaCrownGroup);

    // Doubles paires de bras royaux (principaux + secondaires ventraux)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.68, 6.75, 0.32);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.75, 6, 8), crimsonChitin);
      upper.position.set(side * 0.12, -0.92, 0.24);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.62, 6, 8), pathogenMembrane);
      forearm.position.set(side * 0.16, -2.42, 0.72);
      forearm.rotation.x = -0.42;
      const talon = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.85, 6), boneFangs);
      talon.position.set(side * 0.16, -2.92, 1.76);
      talon.rotation.x = Math.PI / 2;
      arm.add(upper, forearm, talon);
      this.bodyGroup.add(arm);
      this.arms.push(arm);

      const innerArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.05, 5, 7), pathogenMembrane);
      innerArm.position.set(side * 0.72, 5.15, 1.05);
      innerArm.rotation.set(-0.85, 0, side * -0.22);
      this.bodyGroup.add(innerArm);
    }

    // Jambes digitigrades colossales
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.88, 4.22, -0.1);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 1.85, 6, 10), crimsonChitin);
      thigh.position.set(0, -0.98, 0.16);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.88, 6, 10), charredArmor);
      shin.position.set(0, -2.76, -0.14);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.46, 1.52), crimsonChitin);
      foot.position.set(0, -3.96, 0.26);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue royale à dard pathogène
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 4.25, -1.25);
    for (let seg = 0; seg < 7; seg += 1) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3 - seg * 0.03, 0.36 - seg * 0.03, 1.48, 7),
        seg % 2 === 0 ? crimsonChitin : charredArmor,
      );
      segMesh.position.set(0, -seg * 0.14, -seg * 1.22);
      segMesh.rotation.x = Math.PI / 2.15;
      this.tailGroup.add(segMesh);
    }
    const tailBarb = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.2, 6), mutagenGlow);
    tailBarb.position.set(0, -0.98, -8.7);
    tailBarb.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailBarb);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getMonicaCrownWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.monicaCrownGroup) return this.monicaCrownGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 9.6, 0.1));
  }

  getMonicaMutagenSacWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.monicaMutagenSacGroup) return this.monicaMutagenSacGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.0, -1.25));
  }

  getWeakPoints() {
    const pts = [];
    if (this.monicaCrownIntact) pts.push({ id: 'crown', label: 'Couronne Cramoisie de Monica', position: this.getMonicaCrownWorldPosition(), radius: 2.1 });
    if (this.monicaMutagenSacIntact) pts.push({ id: 'mutagen_sac', label: 'Sac Dorsal Pathogène Katanga', position: this.getMonicaMutagenSacWorldPosition(), radius: 1.95 });
    return pts;
  }

  applyNet(duration = 2.5) {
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

    if (this.monicaCrownIntact) {
      const crownPos = this.getMonicaCrownWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crownPos, closest);
      if (closest.distanceTo(crownPos) <= 2.15 + radius) {
        return { part: 'crown', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.monicaMutagenSacIntact) {
      const sacPos = this.getMonicaMutagenSacWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, sacPos, closest);
      if (closest.distanceTo(sacPos) <= 2.0 + radius) {
        return { part: 'mutagen_sac', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.6, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.5 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crownPos = this.getMonicaCrownWorldPosition();
      const sacPos = this.getMonicaMutagenSacWorldPosition();
      if (this.monicaCrownIntact && hitPosition.distanceTo(crownPos) <= 2.6) {
        dmg *= 1.4;
        this.monicaCrownHealth -= dmg;
        if (this.monicaCrownHealth <= 0) {
          this.monicaCrownIntact = false;
          if (this.monicaCrownGroup) this.monicaCrownGroup.visible = false;
          partBroken = 'crown';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.monicaMutagenSacIntact && hitPosition.distanceTo(sacPos) <= 2.45) {
        dmg *= 1.36;
        this.monicaMutagenSacHealth -= dmg;
        if (this.monicaMutagenSacHealth <= 0) {
          this.monicaMutagenSacIntact = false;
          if (this.monicaMutagenSacGroup) this.monicaMutagenSacGroup.visible = false;
          partBroken = 'mutagen_sac';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 36.8;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPathogenProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnPathogenBurst(targetPos) {
    const origin = this.getMonicaMutagenSacWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.pathogenProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 90 : 75,
      damage: this.isEnraged ? 48 : 36,
      type: 'monica_pathogen_orb',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playPlasmaShot?.();
  }

  clearPathogenProjectiles() {
    for (const proj of this.pathogenProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.pathogenProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.pathogenProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.pathogenProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.pathogenProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.monicaCrownIntact ? 65 : 34) : 165;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 10.4) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 12.6) {
            attackSignal = {
              type: 'monica_pathogen_shriek_cleave',
              damage: this.isEnraged ? 58 : 44,
              status: 'corrosion',
              range: 12.8,
            };
            this.attackCooldown = this.isEnraged ? 1.2 : 1.65;
          } else if (dist <= 72 && this.monicaMutagenSacIntact) {
            this.spawnPathogenBurst(playerPos);
            this.attackCooldown = this.isEnraged ? 1.85 : 2.6;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.6 : 6.4);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.36;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.3;
    });
    if (this.tailGroup) this.tailGroup.rotation.y = Math.sin(this.animClock * 3.1) * 0.36;
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearPathogenProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
