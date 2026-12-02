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

export const RAVAGER_XENO_TEXTURES = Object.freeze({
  bladeChitin: '/assets/textures/xeno-carapace.webp',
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
 * Boss 3D #37 : Xénomorphe Ravager — Fléau à Lames (AVP: Extinction / Colonial Marines).
 * Mutation de choc d'élite dotée de doubles faux-lames chitineuses aux avant-bras :
 * crête dentelée destructible (ravagerCrestIntact), lames chitineuses avant-bras destructibles
 * (ravagerBladesIntact), 4 tubes dorsaux acérés, queue-faux et assauts tourbillonnants.
 */
export class RavagerXenomorphBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('RavagerXenomorphBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'ravager_elite_blade';
    this.name = 'Xénomorphe Ravager — Fléau à Lames';
    this.bossType = 'xenoRavager';
    this.nativeHighDetail = true;

    this.maxHealth = 4560;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.ravagerCrestIntact = true;
    this.ravagerCrestHealth = 840;
    this.ravagerBladesIntact = true;
    this.ravagerBladesHealth = 820;

    this.state = 'STALK';
    this.attackCooldown = 1.45;
    this.animClock = 0;
    this.moveSpeed = 33.4;
    this.colliderRadius = 5.9;
    this.position = new THREE.Vector3(0, 0, -186);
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
    root.name = 'boss:xenoRavager';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(RAVAGER_XENO_TEXTURES.bladeChitin);
    const hideTex = loadSharedTexture(RAVAGER_XENO_TEXTURES.heavyHide);
    const membraneTex = loadSharedTexture(RAVAGER_XENO_TEXTURES.hiveMembrane);

    const obsidianChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x131921,
      map: chitinTex,
      roughness: 0.22,
      metalness: 0.68,
    }), { kind: 'chitin', repeat: [3, 3] });

    const steelSlatePlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x334155,
      map: hideTex,
      roughness: 0.28,
      metalness: 0.72,
    }), { kind: 'chitin', repeat: [2, 2] });

    const innerMembrane = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      map: membraneTex,
      roughness: 0.42,
      metalness: 0.3,
    });

    const acidVenom = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      emissive: 0x4d7c0f,
      emissiveIntensity: 1.5,
      roughness: 0.14,
    });

    const bladeEdgeChrome = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.94,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'ravager-xeno-body';
    root.add(this.bodyGroup);

    // Torse athlétique cuirassé + 4 tubes dorsaux acérés
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.16, 2.28, 8, 12), obsidianChitin);
    torso.position.set(0, 5.25, 0);
    torso.rotation.x = 0.32;
    this.bodyGroup.add(torso);

    const ribArmor = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.85, 1.28), steelSlatePlate);
    ribArmor.position.set(0, 5.45, 0.36);
    this.bodyGroup.add(ribArmor);

    for (let i = 0; i < 4; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.35 - tier * 0.25, 7), obsidianChitin);
      tube.position.set(side * (0.68 + tier * 0.22), 6.55 - tier * 0.52, -0.92 - tier * 0.14);
      tube.rotation.set(0.72, 0, side * 0.3);
      this.bodyGroup.add(tube);
    }

    // Tête + Mâchoire chromée + Point faible #1 : Crête Crânienne Dentelée du Ravager
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'ravager-xeno-head';
    this.headGroup.position.set(0, 7.22, 0.85);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.CapsuleGeometry(0.64, 1.68, 6, 10), obsidianChitin);
    skull.rotation.x = 1.26;
    this.headGroup.add(skull);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.96), bladeEdgeChrome);
    jaw.position.set(0, -0.4, 0.86);
    this.headGroup.add(jaw);

    this.ravagerCrestGroup = new THREE.Group();
    this.ravagerCrestGroup.name = 'ravager-serrated-crest';
    this.ravagerCrestGroup.position.set(0, 0.88, -0.62);
    const crestFin = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.38, 2.15), steelSlatePlate);
    crestFin.rotation.x = -0.36;
    const crestVenomVein = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.2, 2.25), acidVenom);
    crestVenomVein.position.set(0, 0.56, -0.08);
    crestVenomVein.rotation.x = -0.36;
    this.ravagerCrestGroup.add(crestFin, crestVenomVein);
    for (let s = -2; s <= 2; s += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.35, 5), bladeEdgeChrome);
      spike.position.set(s * 0.48, 1.05, -1.08);
      spike.rotation.x = -0.68;
      this.ravagerCrestGroup.add(spike);
    }
    this.headGroup.add(this.ravagerCrestGroup);

    // Bras + Point faible #2 : Doubles Faux-Lames Chitineuses Géantes (Ravager Scythes)
    this.arms = [];
    this.ravagerBladesGroup = new THREE.Group();
    this.ravagerBladesGroup.name = 'ravager-scythe-blades';
    this.ravagerBladesGroup.position.set(0, 4.45, 1.65);
    this.bodyGroup.add(this.ravagerBladesGroup);

    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.48, 5.85, 0.34);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.48, 6, 8), obsidianChitin);
      upper.position.set(side * 0.1, -0.78, 0.22);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.42, 6, 8), innerMembrane);
      forearm.position.set(side * 0.14, -2.06, 0.62);
      forearm.rotation.x = -0.45;
      arm.add(upper, forearm);
      this.bodyGroup.add(arm);
      this.arms.push(arm);

      // Faux-lame chitineuse géante attachée au groupe destructible
      const scytheBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 3.65), bladeEdgeChrome);
      scytheBody.position.set(side * 1.62, -0.35, 0.65);
      scytheBody.rotation.y = side * -0.14;
      const scytheEdge = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.95, 5), acidVenom);
      scytheEdge.position.set(side * 1.56, -0.35, 2.75);
      scytheEdge.rotation.x = Math.PI / 2;
      this.ravagerBladesGroup.add(scytheBody, scytheEdge);
    }

    // Jambes digitigrades rapides
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.76, 3.72, -0.1);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.62, 6, 10), obsidianChitin);
      thigh.position.set(0, -0.88, 0.14);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.66, 6, 10), steelSlatePlate);
      shin.position.set(0, -2.44, -0.12);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 1.32), obsidianChitin);
      foot.position.set(0, -3.52, 0.22);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue-faux segmentée
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 3.78, -1.08);
    for (let seg = 0; seg < 6; seg += 1) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26 - seg * 0.03, 0.32 - seg * 0.03, 1.38, 7),
        seg % 2 === 0 ? obsidianChitin : steelSlatePlate,
      );
      segMesh.position.set(0, -seg * 0.13, -seg * 1.12);
      segMesh.rotation.x = Math.PI / 2.15;
      this.tailGroup.add(segMesh);
    }
    const tailScythe = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.05, 6), bladeEdgeChrome);
    tailScythe.position.set(0, -0.82, -7.05);
    tailScythe.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailScythe);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getRavagerCrestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.ravagerCrestGroup) return this.ravagerCrestGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 8.1, 0.2));
  }

  getRavagerBladesWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.ravagerBladesGroup) return this.ravagerBladesGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 4.5, 1.7));
  }

  getWeakPoints() {
    const pts = [];
    if (this.ravagerCrestIntact) pts.push({ id: 'crest', label: 'Crête Dentelée du Ravager', position: this.getRavagerCrestWorldPosition(), radius: 1.85 });
    if (this.ravagerBladesIntact) pts.push({ id: 'blades', label: 'Faux-Lames Chitineuses', position: this.getRavagerBladesWorldPosition(), radius: 2.1 });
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
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.15 });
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

    if (this.ravagerCrestIntact) {
      const crestPos = this.getRavagerCrestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crestPos, closest);
      if (closest.distanceTo(crestPos) <= 1.9 + radius) {
        return { part: 'crest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.ravagerBladesIntact) {
      const bladesPos = this.getRavagerBladesWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, bladesPos, closest);
      if (closest.distanceTo(bladesPos) <= 2.15 + radius) {
        return { part: 'blades', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.9, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.1 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crestPos = this.getRavagerCrestWorldPosition();
      const bladesPos = this.getRavagerBladesWorldPosition();
      if (this.ravagerCrestIntact && hitPosition.distanceTo(crestPos) <= 2.4) {
        dmg *= 1.38;
        this.ravagerCrestHealth -= dmg;
        if (this.ravagerCrestHealth <= 0) {
          this.ravagerCrestIntact = false;
          if (this.ravagerCrestGroup) this.ravagerCrestGroup.visible = false;
          partBroken = 'crest';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.ravagerBladesIntact && hitPosition.distanceTo(bladesPos) <= 2.55) {
        dmg *= 1.35;
        this.ravagerBladesHealth -= dmg;
        if (this.ravagerBladesHealth <= 0) {
          this.ravagerBladesIntact = false;
          if (this.ravagerBladesGroup) this.ravagerBladesGroup.visible = false;
          partBroken = 'blades';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 39.6;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnRavagerAcidSlash(targetPos) {
    const origin = this.getRavagerBladesWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 2.8, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshBasicMaterial({ color: 0x84cc16 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 94 : 80,
      damage: this.isEnraged ? 46 : 34,
      type: 'ravager_acid_slash',
      status: 'bleeding',
      lifetime: 2.4,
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
      p.mesh.rotation.z += dt * 10;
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
      const detectRange = playerCloaked ? (this.ravagerCrestIntact ? 62 : 34) : 162;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 9.4) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 12.2) {
            attackSignal = {
              type: 'ravager_dual_scythe_whirlwind',
              damage: this.ravagerBladesIntact ? (this.isEnraged ? 58 : 45) : 30,
              status: 'bleeding',
              range: 12.4,
            };
            this.attackCooldown = this.isEnraged ? 1.1 : 1.5;
          } else if (dist <= 64 && this.ravagerBladesIntact) {
            this.spawnRavagerAcidSlash(playerPos);
            this.attackCooldown = this.isEnraged ? 1.8 : 2.45;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.6 : 7.2);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.42;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.36;
    });
    if (this.ravagerBladesGroup && this.ravagerBladesIntact) {
      this.ravagerBladesGroup.rotation.x = Math.sin(stride * 0.8) * 0.18;
    }
    if (this.tailGroup) this.tailGroup.rotation.y = Math.sin(this.animClock * 3.8) * 0.4;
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
