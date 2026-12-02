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

export const PRAETORIAN_ROYAL_TEXTURES = Object.freeze({
  obsidianChitin: '/assets/textures/xeno-carapace.webp',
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
 * Boss 3D #39 : Prétorien — Garde Royale d'Élite (Aliens vs. Predator 2010).
 * Colosse blindé de la Garde Royale (3.8 m) : crête royale cannelée pare-balles destructible
 * (praetorianCrestIntact), carapace thoracique blindée destructible (praetorianCarapaceIntact),
 * 6 grands tubes dorsaux d'ébène et charge sismique de meute.
 */
export class PraetorianRoyalBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('PraetorianRoyalBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'praetorian_royal_guard';
    this.name = 'Prétorien — Garde Royale d’Élite (AVP 2010)';
    this.bossType = 'xenoPraetorian';
    this.nativeHighDetail = true;

    this.maxHealth = 4980;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.praetorianCrestIntact = true;
    this.praetorianCrestHealth = 920;
    this.praetorianCarapaceIntact = true;
    this.praetorianCarapaceHealth = 880;

    this.state = 'STALK';
    this.attackCooldown = 1.5;
    this.animClock = 0;
    this.moveSpeed = 30.8;
    this.colliderRadius = 6.2;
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
    root.name = 'boss:xenoPraetorian';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(PRAETORIAN_ROYAL_TEXTURES.obsidianChitin);
    const hideTex = loadSharedTexture(PRAETORIAN_ROYAL_TEXTURES.heavyHide);
    const membraneTex = loadSharedTexture(PRAETORIAN_ROYAL_TEXTURES.hiveMembrane);

    const ebonyChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x12151c,
      map: chitinTex,
      roughness: 0.22,
      metalness: 0.68,
    }), { kind: 'chitin', repeat: [3, 3] });

    const bronzeArmorPlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x4b3c28,
      map: hideTex,
      roughness: 0.28,
      metalness: 0.62,
    }), { kind: 'chitin', repeat: [2, 2] });

    const innerMembrane = new THREE.MeshStandardMaterial({
      color: 0x1f242c,
      map: membraneTex,
      roughness: 0.42,
      metalness: 0.28,
    });

    const royalAcidGlow = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 1.55,
      roughness: 0.16,
    });

    const chromeFangs = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      metalness: 0.92,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'praetorian-royal-body';
    root.add(this.bodyGroup);

    // Torse lourd de Prétorien + 6 grands tubes dorsaux
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.34, 2.52, 8, 12), ebonyChitin);
    torso.position.set(0, 5.82, 0);
    torso.rotation.x = 0.28;
    this.bodyGroup.add(torso);

    // Point faible #2 : Carapace Thoracique Blindée Pare-Balles
    this.praetorianCarapaceGroup = new THREE.Group();
    this.praetorianCarapaceGroup.name = 'praetorian-armored-carapace';
    this.praetorianCarapaceGroup.position.set(0, 5.95, 0.48);
    const chestShield = new THREE.Mesh(new THREE.BoxGeometry(2.92, 2.25, 1.48), bronzeArmorPlate);
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 1), royalAcidGlow);
    chestCore.position.set(0, 0.15, 0.78);
    this.praetorianCarapaceGroup.add(chestShield, chestCore);
    for (const side of [-1, 1]) {
      const pauldronPlate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 1.3), bronzeArmorPlate);
      pauldronPlate.position.set(side * 1.72, 0.75, 0.05);
      pauldronPlate.rotation.z = side * -0.35;
      this.praetorianCarapaceGroup.add(pauldronPlate);
    }
    this.bodyGroup.add(this.praetorianCarapaceGroup);

    for (let i = 0; i < 6; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.3, 2.65 - tier * 0.25, 7), ebonyChitin);
      tube.position.set(side * (0.78 + tier * 0.22), 7.25 - tier * 0.56, -1.02 - tier * 0.14);
      tube.rotation.set(0.68, 0, side * 0.3);
      this.bodyGroup.add(tube);
    }

    // Tête + Mâchoire chromée + Point faible #1 : Crête Royale Cannelée du Prétorien
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'praetorian-royal-head';
    this.headGroup.position.set(0, 8.15, 0.82);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.78, 6, 10), ebonyChitin);
    skull.rotation.x = 1.24;
    this.headGroup.add(skull);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.44, 1.0), chromeFangs);
    jaw.position.set(0, -0.42, 0.92);
    this.headGroup.add(jaw);

    this.praetorianCrestGroup = new THREE.Group();
    this.praetorianCrestGroup.name = 'praetorian-ribbed-crest';
    this.praetorianCrestGroup.position.set(0, 1.05, -0.75);
    const crestPlate = new THREE.Mesh(new THREE.BoxGeometry(2.95, 1.65, 2.55), bronzeArmorPlate);
    crestPlate.rotation.x = -0.34;
    const crestRidge = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.24, 2.68), royalAcidGlow);
    crestRidge.position.set(0, 0.72, -0.1);
    crestRidge.rotation.x = -0.34;
    this.praetorianCrestGroup.add(crestPlate, crestRidge);
    for (let s = -2; s <= 2; s += 1) {
      const rib = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.42, 5), ebonyChitin);
      rib.position.set(s * 0.6, 1.18, -1.25);
      rib.rotation.x = -0.68;
      this.praetorianCrestGroup.add(rib);
    }
    this.headGroup.add(this.praetorianCrestGroup);

    // Bras lourds blindés
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.62, 6.42, 0.32);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.65, 6, 8), ebonyChitin);
      upper.position.set(side * 0.12, -0.88, 0.22);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.56, 6, 8), innerMembrane);
      forearm.position.set(side * 0.16, -2.32, 0.68);
      forearm.rotation.x = -0.4;
      const talon = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.75, 6), chromeFangs);
      talon.position.set(side * 0.16, -2.78, 1.68);
      talon.rotation.x = Math.PI / 2;
      arm.add(upper, forearm, talon);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes digitigrades colossales
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.84, 4.05, -0.1);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.76, 6, 10), ebonyChitin);
      thigh.position.set(0, -0.94, 0.15);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.8, 6, 10), bronzeArmorPlate);
      shin.position.set(0, -2.64, -0.12);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.44, 1.45), ebonyChitin);
      foot.position.set(0, -3.78, 0.25);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue-fouet blindée segmentée
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 4.1, -1.18);
    for (let seg = 0; seg < 6; seg += 1) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29 - seg * 0.032, 0.35 - seg * 0.032, 1.44, 7),
        seg % 2 === 0 ? ebonyChitin : bronzeArmorPlate,
      );
      segMesh.position.set(0, -seg * 0.14, -seg * 1.18);
      segMesh.rotation.x = Math.PI / 2.15;
      this.tailGroup.add(segMesh);
    }
    const tailSpike = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.05, 6), chromeFangs);
    tailSpike.position.set(0, -0.88, -7.45);
    tailSpike.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailSpike);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getPraetorianCrestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.praetorianCrestGroup) return this.praetorianCrestGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 9.2, 0.1));
  }

  getPraetorianCarapaceWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.praetorianCarapaceGroup) return this.praetorianCarapaceGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.0, 0.5));
  }

  getWeakPoints() {
    const pts = [];
    if (this.praetorianCrestIntact) pts.push({ id: 'crest', label: 'Crête Royale du Prétorien', position: this.getPraetorianCrestWorldPosition(), radius: 2.0 });
    if (this.praetorianCarapaceIntact) pts.push({ id: 'carapace', label: 'Carapace Blindée Prétorienne', position: this.getPraetorianCarapaceWorldPosition(), radius: 1.95 });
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

    if (this.praetorianCrestIntact) {
      const crestPos = this.getPraetorianCrestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crestPos, closest);
      if (closest.distanceTo(crestPos) <= 2.05 + radius) {
        return { part: 'crest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.praetorianCarapaceIntact) {
      const caraPos = this.getPraetorianCarapaceWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, caraPos, closest);
      if (closest.distanceTo(caraPos) <= 1.95 + radius) {
        return { part: 'carapace', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.4, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.35 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crestPos = this.getPraetorianCrestWorldPosition();
      const caraPos = this.getPraetorianCarapaceWorldPosition();
      if (this.praetorianCrestIntact && hitPosition.distanceTo(crestPos) <= 2.55) {
        dmg *= 1.38;
        this.praetorianCrestHealth -= dmg;
        if (this.praetorianCrestHealth <= 0) {
          this.praetorianCrestIntact = false;
          if (this.praetorianCrestGroup) this.praetorianCrestGroup.visible = false;
          partBroken = 'crest';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.praetorianCarapaceIntact && hitPosition.distanceTo(caraPos) <= 2.45) {
        dmg *= 1.35;
        this.praetorianCarapaceHealth -= dmg;
        if (this.praetorianCarapaceHealth <= 0) {
          this.praetorianCarapaceIntact = false;
          if (this.praetorianCarapaceGroup) this.praetorianCarapaceGroup.visible = false;
          partBroken = 'carapace';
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
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnPraetorianAcidBlast(targetPos) {
    const origin = this.getPraetorianCrestWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x22c55e }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 90 : 76,
      damage: this.isEnraged ? 46 : 35,
      type: 'praetorian_royal_acid',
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
      const detectRange = playerCloaked ? (this.praetorianCrestIntact ? 62 : 34) : 162;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 10.0) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 12.2) {
            attackSignal = {
              type: 'praetorian_seismic_charge',
              damage: this.isEnraged ? 56 : 44,
              status: 'corrosion',
              range: 12.4,
            };
            this.attackCooldown = this.isEnraged ? 1.2 : 1.65;
          } else if (dist <= 70 && this.praetorianCarapaceIntact) {
            this.spawnPraetorianAcidBlast(playerPos);
            this.attackCooldown = this.isEnraged ? 1.85 : 2.55;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.8 : 6.5);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.38;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.32;
    });
    if (this.tailGroup) this.tailGroup.rotation.y = Math.sin(this.animClock * 3.3) * 0.36;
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
