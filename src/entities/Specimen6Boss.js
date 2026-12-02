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

export const SPECIMEN6_BOSS_TEXTURES = Object.freeze({
  alphaChitin: '/assets/textures/xeno-carapace.webp',
  royalBone: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #27 : Spécimen 6 (« Six ») — Xénomorphe Alpha de BG-386 (AVP 2010).
 * Dôme frontal marqué au fer laser du chiffre « 6 » destructible, quatre grands tubes
 * dorsaux royaux en maturation destructibles, carapace noir-vert métallique, griffes
 * acérées et projection acide haute vélocité.
 */
export class Specimen6Boss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('Specimen6Boss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'specimen_6_bg386';
    this.name = 'Spécimen 6 (« Six ») — Xénomorphe Alpha de BG-386';
    this.bossType = 'specimenSix';
    this.nativeHighDetail = true;

    this.maxHealth = 3350;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.brandedDomeIntact = true;
    this.brandedDomeHealth = 640;
    this.royalTubesIntact = true;
    this.royalTubesHealth = 600;

    this.state = 'STALK';
    this.attackCooldown = 1.5;
    this.animClock = 0;
    this.moveSpeed = 32.0;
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
    root.name = 'boss:specimenSix';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(SPECIMEN6_BOSS_TEXTURES.alphaChitin);
    const boneTex = loadSharedTexture(SPECIMEN6_BOSS_TEXTURES.royalBone);

    const alphaShell = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x131d21,
      map: chitinTex,
      roughness: 0.2,
      metalness: 0.62,
    }), { kind: 'chitin', repeat: [3, 3] });

    const deepSteel = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x0b1014,
      roughness: 0.16,
      metalness: 0.72,
    }), { kind: 'chitin', repeat: [2, 2] });

    const brandGlow = new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0x84cc16,
      emissiveIntensity: 1.5,
      roughness: 0.18,
    });

    const chromeFang = new THREE.MeshStandardMaterial({
      color: 0xd8e0e6,
      map: boneTex,
      roughness: 0.22,
      metalness: 0.8,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'specimen6-body';
    root.add(this.bodyGroup);

    // Torse athlétique biomécanique
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.58, 1.15, 8), deepSteel);
    pelvis.position.set(0, 3.65, -0.1);
    this.bodyGroup.add(pelvis);

    const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(0.92, 1.8, 8, 12), alphaShell);
    thorax.position.set(0, 5.45, 0.22);
    thorax.rotation.x = 0.28;
    this.bodyGroup.add(thorax);

    for (let r = 0; r < 5; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.98 - r * 0.05, 0.09, 6, 14, Math.PI * 1.4), deepSteel);
      rib.position.set(0, 6.1 - r * 0.34, 0.26);
      rib.rotation.set(Math.PI / 2 + 0.16, 0, -Math.PI * 0.2);
      this.bodyGroup.add(rib);
    }

    // Point faible #2 : 4 tubes dorsaux royaux en gestation destructibles
    this.royalTubesGroup = new THREE.Group();
    this.royalTubesGroup.name = 'specimen6-royal-tubes';
    this.royalTubesGroup.position.set(0, 6.2, -0.92);
    for (let i = 0; i < 4; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.35 - tier * 0.35, 8), deepSteel);
      tube.position.set(side * (0.48 + tier * 0.14), 0.38 - tier * 0.68, -0.24 - tier * 0.12);
      tube.rotation.set(-0.68, 0, side * -0.22);
      this.royalTubesGroup.add(tube);
    }
    this.bodyGroup.add(this.royalTubesGroup);

    // Tête + Point faible #1 : Dôme frontal marqué au fer laser « 6 » destructible
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'specimen6-head';
    this.headGroup.position.set(0, 6.95, 0.92);
    this.bodyGroup.add(this.headGroup);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 1.65), alphaShell);
    snout.position.set(0, -0.08, 0.32);
    this.headGroup.add(snout);

    const innerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.85, 8), chromeFang);
    innerJaw.position.set(0, -0.24, 1.24);
    innerJaw.rotation.x = Math.PI / 2;
    this.headGroup.add(innerJaw);

    this.brandedDomeGroup = new THREE.Group();
    this.brandedDomeGroup.name = 'specimen6-branded-dome';
    this.brandedDomeGroup.position.set(0, 0.56, -0.68);
    const dome = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 2.05, 8, 12), alphaShell);
    dome.rotation.x = Math.PI / 2 - 0.24;
    // Cicatrice laser luminescente du chiffre « 6 » sur le front du dôme
    const brandRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 6, 12), brandGlow);
    brandRing.position.set(0, 0.18, 1.05);
    const brandStem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.08), brandGlow);
    brandStem.position.set(-0.14, 0.38, 1.02);
    brandStem.rotation.z = -0.35;
    this.brandedDomeGroup.add(dome, brandRing, brandStem);
    this.headGroup.add(this.brandedDomeGroup);

    // Bras & Griffes Alpha
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.12, 6.0, 0.28);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.35, 6, 8), alphaShell);
      upper.position.set(side * 0.12, -0.78, 0.16);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 1.45, 6, 8), deepSteel);
      forearm.position.set(side * 0.18, -2.05, 0.62);
      forearm.rotation.x = -0.45;
      const claws = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.82, 5), chromeFang);
      claws.position.set(side * 0.2, -2.95, 1.02);
      claws.rotation.x = Math.PI - 0.4;
      arm.add(upper, forearm, claws);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes digitigrades rapides
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.66, 3.55, -0.08);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.6, 6, 10), alphaShell);
      thigh.position.set(0, -0.88, 0.18);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 1.72, 6, 10), deepSteel);
      shin.position.set(0, -2.4, -0.12);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 1.24), deepSteel);
      foot.position.set(0, -3.38, 0.28);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Longue queue-lame alpha
    this.tailGroup = new THREE.Group();
    this.tailGroup.name = 'specimen6-tail';
    this.tailGroup.position.set(0, 3.55, -0.68);
    for (let s = 0; s < 6; s += 1) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.22 - s * 0.022, 0.26 - s * 0.022, 1.0, 7), alphaShell);
      seg.position.set(0, -0.2 * s, -0.58 - s * 0.86);
      seg.rotation.x = Math.PI / 2 + 0.14;
      this.tailGroup.add(seg);
    }
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 4), chromeFang);
    blade.position.set(0, -1.25, -6.15);
    blade.rotation.x = -Math.PI / 2;
    this.tailGroup.add(blade);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getBrandedDomeWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.brandedDomeGroup) return this.brandedDomeGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.5, 0.24));
  }

  getRoyalTubesWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.royalTubesGroup) return this.royalTubesGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.2, -0.92));
  }

  getWeakPoints() {
    const pts = [];
    if (this.brandedDomeIntact) pts.push({ id: 'dome', label: 'Dôme marqué « 6 »', position: this.getBrandedDomeWorldPosition(), radius: 1.65 });
    if (this.royalTubesIntact) pts.push({ id: 'tubes', label: 'Tubes dorsaux royaux', position: this.getRoyalTubesWorldPosition(), radius: 1.7 });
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
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.4 });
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

    if (this.brandedDomeIntact) {
      const domePos = this.getBrandedDomeWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, domePos, closest);
      if (closest.distanceTo(domePos) <= 1.7 + radius) {
        return { part: 'dome', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.royalTubesIntact) {
      const tubesPos = this.getRoyalTubesWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, tubesPos, closest);
      if (closest.distanceTo(tubesPos) <= 1.75 + radius) {
        return { part: 'tubes', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.6, 0));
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
      const domePos = this.getBrandedDomeWorldPosition();
      const tubesPos = this.getRoyalTubesWorldPosition();
      if (this.brandedDomeIntact && hitPosition.distanceTo(domePos) <= 2.3) {
        dmg *= 1.38;
        this.brandedDomeHealth -= dmg;
        if (this.brandedDomeHealth <= 0) {
          this.brandedDomeIntact = false;
          if (this.brandedDomeGroup) this.brandedDomeGroup.visible = false;
          partBroken = 'dome';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.royalTubesIntact && hitPosition.distanceTo(tubesPos) <= 2.35) {
        dmg *= 1.3;
        this.royalTubesHealth -= dmg;
        if (this.royalTubesHealth <= 0) {
          this.royalTubesIntact = false;
          if (this.royalTubesGroup) this.royalTubesGroup.visible = false;
          partBroken = 'tubes';
          audioSynth.playAcidSizzle?.();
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
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnAcidSpit(targetPos) {
    const origin = this.getBrandedDomeWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x84cc16 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 84 : 68,
      damage: this.isEnraged ? 32 : 24,
      type: 'specimen6_acid_spit',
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
      const detectRange = playerCloaked ? (this.brandedDomeIntact ? 48 : 26) : 140;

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
          if (dist <= 10.2) {
            attackSignal = {
              type: 'specimen6_headbite_pounce',
              damage: this.isEnraged ? 44 : 32,
              status: 'corrosion',
              range: 10.4,
            };
            this.attackCooldown = this.isEnraged ? 1.12 : 1.55;
          } else if (dist <= 56 && this.royalTubesIntact) {
            this.spawnAcidSpit(playerPos);
            this.attackCooldown = this.isEnraged ? 1.9 : 2.65;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 10.4 : 7.6);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.45;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.36;
    });
    if (this.tailGroup) {
      this.tailGroup.rotation.y = Math.sin(this.animClock * 4.5) * 0.36;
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
