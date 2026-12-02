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

export const BIG_CHAP_TEXTURES = Object.freeze({
  biomechChitin: '/assets/textures/xeno-carapace.webp',
  innerSkull: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #21 : Big Chap — Spécimen Originel du Nostromo (Alien 1979, H.R. Giger).
 * Dôme translucide 1:1 laissant apparaître le crâne humain pâle sous-jacent (destructible),
 * 4 grands tubes dorsaux biomécaniques (destructibles), double mâchoire chromée et queue à dard.
 */
export class BigChapBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('BigChapBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'big_chap_nostromo';
    this.name = 'Big Chap — Spécimen Originel USCSS Nostromo (1979)';
    this.bossType = 'bigChap';
    this.nativeHighDetail = true;

    this.maxHealth = 2850;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.translucentDomeIntact = true;
    this.translucentDomeHealth = 600;
    this.dorsalTubesIntact = true;
    this.dorsalTubesHealth = 540;

    this.state = 'STALK';
    this.attackCooldown = 1.75;
    this.animClock = 0;
    this.moveSpeed = 27.0;
    this.colliderRadius = 5.0;
    this.position = new THREE.Vector3(0, 0, -180);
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
    root.name = 'boss:bigChap';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(BIG_CHAP_TEXTURES.biomechChitin);
    const skullTex = loadSharedTexture(BIG_CHAP_TEXTURES.innerSkull);

    const biomechMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x101618,
      map: chitinTex,
      roughness: 0.22,
      metalness: 0.64,
    }), { kind: 'chitin', repeat: [3, 3] });

    const domeGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c32,
      roughness: 0.08,
      metalness: 0.72,
      transparent: true,
      opacity: 0.62,
    });

    const innerSkullMat = new THREE.MeshStandardMaterial({
      color: 0xc8c0ae,
      map: skullTex,
      roughness: 0.56,
      metalness: 0.12,
    });

    const chromeToothMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.12,
      metalness: 0.96,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'bigChapBody';
    root.add(this.bodyGroup);

    // Torse biomécanique élancé H.R. Giger + cage thoracique nervurée
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.86, 2.35, 8, 16), biomechMat);
    torso.position.set(0, 4.55, 0.12);
    torso.rotation.x = 0.18;
    this.bodyGroup.add(torso);

    for (let r = 0; r < 6; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.92 - r * 0.04, 0.085, 6, 14, Math.PI * 1.15), biomechMat);
      rib.position.set(0, 5.25 - r * 0.32, 0.18);
      rib.rotation.x = Math.PI / 2 + 0.15;
      this.bodyGroup.add(rib);
    }

    // Point faible #2 : 4 grands tubes dorsaux biomécaniques (Alien 1979)
    this.dorsalTubesGroup = new THREE.Group();
    this.dorsalTubesGroup.name = 'bigChapDorsalTubes';
    this.dorsalTubesGroup.position.set(0, 5.15, -0.68);
    const tubeOffsets = [
      [-0.42, 0.65, -0.25, 1.85],
      [0.42, 0.65, -0.25, 1.85],
      [-0.36, -0.15, -0.32, 1.55],
      [0.36, -0.15, -0.32, 1.55],
    ];
    tubeOffsets.forEach(([x, y, z, len]) => {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, len, 8), biomechMat);
      tube.position.set(x, y, z);
      tube.rotation.x = -0.82;
      this.dorsalTubesGroup.add(tube);
    });
    this.bodyGroup.add(this.dorsalTubesGroup);

    // Tête iconique 1979 : crâne humain sous-jacent + Point faible #1 dôme translucide
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'bigChapHead';
    this.headGroup.position.set(0, 6.45, 0.65);
    this.bodyGroup.add(this.headGroup);

    const innerHumanSkull = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), innerSkullMat);
    innerHumanSkull.scale.set(0.88, 1.05, 1.15);
    innerHumanSkull.position.set(0, 0.12, 0.48);
    this.headGroup.add(innerHumanSkull);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 1.25), biomechMat);
    jaw.position.set(0, -0.34, 0.62);
    this.headGroup.add(jaw);

    const innerMouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.78), chromeToothMat);
    innerMouth.position.set(0, -0.32, 1.28);
    this.headGroup.add(innerMouth);

    for (let t = -2; t <= 2; t += 1) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), chromeToothMat);
      tooth.position.set(t * 0.12, -0.22, 1.22);
      tooth.rotation.x = Math.PI;
      this.headGroup.add(tooth);
    }

    this.translucentDomeMesh = new THREE.Group();
    this.translucentDomeMesh.name = 'bigChapTranslucentDome';
    const domeCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 2.25, 10, 18), domeGlassMat);
    domeCap.rotation.x = Math.PI / 2 + 0.18;
    domeCap.position.set(0, 0.34, -0.25);
    this.translucentDomeMesh.add(domeCap);
    this.headGroup.add(this.translucentDomeMesh);

    // Bras biomécaniques à 6 doigts + jambes digitigrades
    this.arms = [];
    this.legs = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.18, 5.45, 0.22);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.38, 6, 10), biomechMat);
      upper.position.set(0, -0.78, 0.18);
      upper.rotation.x = 0.24;
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 1.42, 6, 10), biomechMat);
      fore.position.set(0, -2.02, 0.56);
      fore.rotation.x = 0.42;
      arm.add(upper, fore);
      for (let c = -1; c <= 1; c += 1) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.48, 5), chromeToothMat);
        claw.rotation.x = Math.PI / 2;
        claw.position.set(c * 0.11, -2.75, 1.05);
        arm.add(claw);
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);

      const leg = new THREE.Group();
      leg.position.set(side * 0.68, 3.15, -0.05);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.48, 6, 10), biomechMat);
      thigh.position.set(0, -0.82, 0.14);
      thigh.rotation.x = -0.2;
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.62, 6, 10), biomechMat);
      shin.position.set(0, -2.22, -0.08);
      shin.rotation.x = 0.18;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 1.12), biomechMat);
      foot.position.set(0, -3.02, 0.26);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue biomécanique segmentée à dard tranchant
    this.tailGroup = new THREE.Group();
    this.tailGroup.name = 'bigChapTail';
    this.tailGroup.position.set(0, 3.05, -0.65);
    for (let s = 0; s < 6; s += 1) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - s * 0.028, 0.28 - s * 0.028, 0.92, 8), biomechMat);
      seg.rotation.x = Math.PI / 2;
      seg.position.set(0, -s * 0.16, -s * 0.84);
      this.tailGroup.add(seg);
    }
    const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.48, 4), chromeToothMat);
    stinger.rotation.x = -Math.PI / 2;
    stinger.position.set(0, -0.96, -5.42);
    this.tailGroup.add(stinger);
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

  getDomeWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.translucentDomeMesh) return this.translucentDomeMesh.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.7, 0.5));
  }

  getDorsalTubesWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.dorsalTubesGroup) return this.dorsalTubesGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 5.2, -0.9));
  }

  getWeakPoints() {
    const pts = [];
    if (this.translucentDomeIntact) pts.push({ id: 'dome', label: 'Dôme translucide', position: this.getDomeWorldPosition(), radius: 1.65 });
    if (this.dorsalTubesIntact) pts.push({ id: 'tubes', label: 'Tubes dorsaux', position: this.getDorsalTubesWorldPosition(), radius: 1.8 });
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
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.05 });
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

    if (this.translucentDomeIntact) {
      const domePos = this.getDomeWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, domePos, closest);
      if (closest.distanceTo(domePos) <= 1.7 + radius) {
        return { part: 'dome', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.dorsalTubesIntact) {
      const tubesPos = this.getDorsalTubesWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, tubesPos, closest);
      if (closest.distanceTo(tubesPos) <= 1.85 + radius) {
        return { part: 'tubes', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.3, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.8 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const domePos = this.getDomeWorldPosition();
      const tubesPos = this.getDorsalTubesWorldPosition();
      if (this.translucentDomeIntact && hitPosition.distanceTo(domePos) <= 2.3) {
        dmg *= 1.35;
        this.translucentDomeHealth -= dmg;
        if (this.translucentDomeHealth <= 0) {
          this.translucentDomeIntact = false;
          if (this.translucentDomeMesh) this.translucentDomeMesh.visible = false;
          partBroken = 'dome';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.dorsalTubesIntact && hitPosition.distanceTo(tubesPos) <= 2.4) {
        dmg *= 1.25;
        this.dorsalTubesHealth -= dmg;
        if (this.dorsalTubesHealth <= 0) {
          this.dorsalTubesIntact = false;
          if (this.dorsalTubesGroup) this.dorsalTubesGroup.visible = false;
          partBroken = 'tubes';
          audioSynth.playAcidSizzle?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 33.5;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnAcidSpray(targetPos) {
    const origin = this.getDomeWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.2, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xa3e635 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 72 : 58,
      damage: this.isEnraged ? 26 : 20,
      type: 'molecular_acid',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playAcidSizzle?.();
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
      const detectRange = playerCloaked ? (this.translucentDomeIntact ? 42 : 24) : 132;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 8.2) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 9.6) {
            attackSignal = {
              type: 'inner_jaw_impale',
              damage: this.isEnraged ? 38 : 28,
              status: 'corrosion',
              range: 9.8,
            };
            this.attackCooldown = this.isEnraged ? 1.25 : 1.7;
          } else if (dist <= 48) {
            this.spawnAcidSpray(playerPos);
            this.attackCooldown = this.isEnraged ? 2.1 : 2.85;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.4 : 6.8);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.44;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.34;
    });
    if (this.tailGroup) {
      this.tailGroup.rotation.y = Math.sin(this.animClock * 3.8) * 0.32;
    }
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
