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

export const DEACON_BOSS_TEXTURES = Object.freeze({
  slateSkin: '/assets/textures/xeno-carapace.webp',
  paleGums: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #22 : Le Deacon — Proto-Xénomorphe Apex (Prometheus 2012 / Planète 4).
 * Peau bleu-ardoise lisse, crête crânienne conique pointue en mitre destructible,
 * mâchoire interne à gencives pâles et poche dorsale de Pathogène Noir destructible.
 */
export class DeaconBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('DeaconBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'deacon_necropolis';
    this.name = 'Le Deacon — Proto-Xénomorphe Apex de Planète 4';
    this.bossType = 'deaconApex';
    this.nativeHighDetail = true;

    this.maxHealth = 2950;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.mitreCrestIntact = true;
    this.mitreCrestHealth = 580;
    this.pathogenSacIntact = true;
    this.pathogenSacHealth = 560;

    this.state = 'STALK';
    this.attackCooldown = 1.7;
    this.animClock = 0;
    this.moveSpeed = 28.0;
    this.colliderRadius = 5.1;
    this.position = new THREE.Vector3(0, 0, -180);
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
    root.name = 'boss:deaconApex';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const skinTex = loadSharedTexture(DEACON_BOSS_TEXTURES.slateSkin);
    const boneTex = loadSharedTexture(DEACON_BOSS_TEXTURES.paleGums);

    const slateFlesh = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x1e2c38,
      map: skinTex,
      roughness: 0.2,
      metalness: 0.45,
    }), { kind: 'chitin', repeat: [3, 3] });

    const darkObsidian = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x0f1720,
      roughness: 0.16,
      metalness: 0.62,
    }), { kind: 'chitin', repeat: [2, 2] });

    const paleGumMat = new THREE.MeshStandardMaterial({
      color: 0xd8c6be,
      map: boneTex,
      roughness: 0.42,
      metalness: 0.08,
    });

    const pathogenMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.25,
      roughness: 0.15,
      metalness: 0.72,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'deaconBody';
    root.add(this.bodyGroup);

    // Torse athlétique bleu-ardoise sans queue (anatomie 1:1 Deacon Prometheus)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 2.35, 8, 16), slateFlesh);
    torso.position.set(0, 4.65, 0.06);
    torso.rotation.x = 0.14;
    this.bodyGroup.add(torso);

    for (let r = 0; r < 5; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.96 - r * 0.04, 0.075, 6, 14, Math.PI), darkObsidian);
      rib.position.set(0, 5.25 - r * 0.34, 0.14);
      rib.rotation.x = Math.PI / 2;
      this.bodyGroup.add(rib);
    }

    // Point faible #2 : Poche dorsale mutagène de Pathogène Noir destructible
    this.pathogenSacGroup = new THREE.Group();
    this.pathogenSacGroup.name = 'deaconPathogenSac';
    this.pathogenSacGroup.position.set(0, 5.05, -0.78);
    const mainSac = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), pathogenMat);
    mainSac.scale.set(0.95, 1.35, 0.75);
    this.pathogenSacGroup.add(mainSac);
    for (let s = 0; s < 3; s += 1) {
      const pustule = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), pathogenMat);
      pustule.position.set((s - 1) * 0.42, 0.35 - Math.abs(s - 1) * 0.25, -0.32);
      this.pathogenSacGroup.add(pustule);
    }
    this.bodyGroup.add(this.pathogenSacGroup);

    // Tête avec mâchoire interne à gencives pâles + Point faible #1 : Crête conique en mitre
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'deaconHead';
    this.headGroup.position.set(0, 6.55, 0.48);
    this.bodyGroup.add(this.headGroup);

    const faceCore = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), slateFlesh);
    faceCore.scale.set(0.9, 1.05, 1.15);
    this.headGroup.add(faceCore);

    // Mâchoire protractile à gencives pâles (signature 1:1 Deacon Prometheus)
    const upperGum = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.92), paleGumMat);
    upperGum.position.set(0, -0.18, 0.65);
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.2, 0.88), slateFlesh);
    lowerJaw.position.set(0, -0.42, 0.58);
    this.headGroup.add(upperGum, lowerJaw);

    this.mitreCrestMesh = new THREE.Group();
    this.mitreCrestMesh.name = 'deaconMitreCrest';
    const mitreCone = new THREE.Mesh(new THREE.ConeGeometry(0.56, 2.35, 10), darkObsidian);
    mitreCone.rotation.x = -0.82;
    mitreCone.position.set(0, 0.88, -0.68);
    this.mitreCrestMesh.add(mitreCone);
    this.headGroup.add(this.mitreCrestMesh);

    // Bras griffus & jambes puissantes
    this.arms = [];
    this.legs = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.25, 5.55, 0.16);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.38, 6, 10), slateFlesh);
      upper.position.set(0, -0.78, 0.16);
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.44, 6, 10), darkObsidian);
      fore.position.set(0, -2.05, 0.52);
      fore.rotation.x = 0.36;
      arm.add(upper, fore);
      for (let c = -1; c <= 1; c += 1) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.5, 5), paleGumMat);
        claw.rotation.x = Math.PI / 2;
        claw.position.set(c * 0.13, -2.78, 0.98);
        arm.add(claw);
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);

      const leg = new THREE.Group();
      leg.position.set(side * 0.72, 3.25, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.48, 6, 10), slateFlesh);
      thigh.position.set(0, -0.84, 0.12);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 1.62, 6, 10), darkObsidian);
      shin.position.set(0, -2.24, -0.06);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 1.16), darkObsidian);
      foot.position.set(0, -3.08, 0.24);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Ancrage strict au sol
    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getCrestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.mitreCrestMesh) return this.mitreCrestMesh.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.3, -0.2));
  }

  getPathogenSacWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.pathogenSacGroup) return this.pathogenSacGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 5.1, -0.85));
  }

  getWeakPoints() {
    const pts = [];
    if (this.mitreCrestIntact) pts.push({ id: 'crest', label: 'Crête en mitre', position: this.getCrestWorldPosition(), radius: 1.65 });
    if (this.pathogenSacIntact) pts.push({ id: 'sac', label: 'Poche Pathogène Noir', position: this.getPathogenSacWorldPosition(), radius: 1.8 });
    return pts;
  }

  applyNet(duration = 3.8) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.1 });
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

    if (this.mitreCrestIntact) {
      const crestPos = this.getCrestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crestPos, closest);
      if (closest.distanceTo(crestPos) <= 1.7 + radius) {
        return { part: 'crest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.pathogenSacIntact) {
      const sacPos = this.getPathogenSacWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, sacPos, closest);
      if (closest.distanceTo(sacPos) <= 1.85 + radius) {
        return { part: 'sac', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.4, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.85 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crestPos = this.getCrestWorldPosition();
      const sacPos = this.getPathogenSacWorldPosition();
      if (this.mitreCrestIntact && hitPosition.distanceTo(crestPos) <= 2.3) {
        dmg *= 1.35;
        this.mitreCrestHealth -= dmg;
        if (this.mitreCrestHealth <= 0) {
          this.mitreCrestIntact = false;
          if (this.mitreCrestMesh) this.mitreCrestMesh.visible = false;
          partBroken = 'crest';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.pathogenSacIntact && hitPosition.distanceTo(sacPos) <= 2.45) {
        dmg *= 1.28;
        this.pathogenSacHealth -= dmg;
        if (this.pathogenSacHealth <= 0) {
          this.pathogenSacIntact = false;
          if (this.pathogenSacGroup) this.pathogenSacGroup.visible = false;
          partBroken = 'sac';
          audioSynth.playAcidSizzle?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 34.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPathogenProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnPathogenGlob(targetPos) {
    const origin = this.getCrestWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.2, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.pathogenProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 75 : 62,
      damage: this.isEnraged ? 28 : 22,
      type: 'black_pathogen_glob',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playAcidSizzle?.();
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
      const detectRange = playerCloaked ? (this.mitreCrestIntact ? 44 : 24) : 135;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 8.4) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 9.8) {
            attackSignal = {
              type: 'protractile_jaw_rend',
              damage: this.isEnraged ? 40 : 30,
              status: 'corrosion',
              range: 10.0,
            };
            this.attackCooldown = this.isEnraged ? 1.2 : 1.65;
          } else if (dist <= 52 && this.pathogenSacIntact) {
            this.spawnPathogenGlob(playerPos);
            this.attackCooldown = this.isEnraged ? 2.0 : 2.75;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.6 : 7.0);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.44;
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
    this.clearPathogenProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
