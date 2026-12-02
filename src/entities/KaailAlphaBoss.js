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

export const KAAIL_ALPHA_TEXTURES = Object.freeze({
  amengiBone: '/assets/textures/feral-bone-composite.webp',
  trophyBone: '/assets/textures/trophy-bone.webp',
  leatherNet: '/assets/textures/yautja-leather-net.webp',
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
 * Boss 3D #31 : Kaail — L'Alpha Predator Originel (Insurrection Hish-Qu-Ten / NECA 100e).
 * Premier Yautja libérateur vêtu d'os et de carapace d'insectoïde Amengi :
 * heaume-crâne osseux Amengi destructible (amengiHelmIntact), grande faucille d'os
 * d'insurrection destructible (boneSickleIntact), carapace dorsale insectoïde et javelots d'os.
 */
export class KaailAlphaBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('KaailAlphaBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'kaail_alpha_predator';
    this.name = "Kaail — L'Alpha Predator Originel (Insurrection Hish-Qu-Ten)";
    this.bossType = 'kaailAlpha';
    this.nativeHighDetail = true;

    this.maxHealth = 3980;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.amengiHelmIntact = true;
    this.amengiHelmHealth = 780;
    this.boneSickleIntact = true;
    this.boneSickleHealth = 700;

    this.state = 'STALK';
    this.attackCooldown = 1.5;
    this.animClock = 0;
    this.moveSpeed = 32.0;
    this.colliderRadius = 5.3;
    this.position = new THREE.Vector3(0, 0, -184);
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
    root.name = 'boss:kaailAlpha';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const boneCompTex = loadSharedTexture(KAAIL_ALPHA_TEXTURES.amengiBone);
    const trophyBoneTex = loadSharedTexture(KAAIL_ALPHA_TEXTURES.trophyBone);
    const netTex = loadSharedTexture(KAAIL_ALPHA_TEXTURES.leatherNet);

    const amengiChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xd4c3a3,
      map: boneCompTex,
      roughness: 0.48,
      metalness: 0.16,
    }), { kind: 'bone', repeat: [3, 3] });

    const bleachedBone = new THREE.MeshStandardMaterial({
      color: 0xe7dec8,
      map: trophyBoneTex,
      roughness: 0.42,
      metalness: 0.1,
    });

    const alphaHide = new THREE.MeshStandardMaterial({
      color: 0x6b3f2b,
      map: netTex,
      roughness: 0.66,
      metalness: 0.08,
    });

    const obsidianBindings = new THREE.MeshStandardMaterial({
      color: 0x26201c,
      roughness: 0.56,
      metalness: 0.42,
    });

    const amberVenom = new THREE.MeshStandardMaterial({
      color: 0x84cc16,
      emissive: 0x4d7c0f,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'kaail-alpha-body';
    root.add(this.bodyGroup);

    // Torse athlétique primordial + plastron en chitine Amengi + cape-carapace dorsale
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 1.94, 8, 12), alphaHide);
    torso.position.set(0, 5.14, 0);
    this.bodyGroup.add(torso);

    const boneCuirass = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.84, 1.38), amengiChitin);
    boneCuirass.position.set(0, 5.44, 0.08);
    this.bodyGroup.add(boneCuirass);

    // Carapace dorsale d'insectoïde Amengi segmentée (signature Kaail Alpha)
    for (let seg = 0; seg < 4; seg += 1) {
      const shell = new THREE.Mesh(new THREE.BoxGeometry(2.2 - seg * 0.2, 0.72, 0.34), amengiChitin);
      shell.position.set(0, 6.2 - seg * 0.76, -0.88 - seg * 0.06);
      shell.rotation.x = 0.22;
      this.bodyGroup.add(shell);
    }

    const loinBelt = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.62, 10), obsidianBindings);
    loinBelt.position.set(0, 3.82, 0);
    this.bodyGroup.add(loinBelt);

    // Épaulières en mandibules & carapaces d'Amengi
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), amengiChitin);
      pauldron.position.set(side * 1.38, 6.22, 0.04);
      pauldron.scale.set(1.08, 0.76, 1.24);
      this.bodyGroup.add(pauldron);

      const boneSpike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 6), bleachedBone);
      boneSpike.position.set(side * 1.72, 6.86, 0.06);
      boneSpike.rotation.z = side * -0.5;
      this.bodyGroup.add(boneSpike);
    }

    // Tête + Dreadlocks primitives ligaturées d'os
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'kaail-alpha-head';
    this.headGroup.position.set(0, 7.2, 0.16);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), alphaHide);
    skull.scale.set(0.96, 1.12, 1.08);
    this.headGroup.add(skull);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.64 + (d / 7) * Math.PI * 1.72;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 1.38, 4, 6), obsidianBindings);
      dread.position.set(Math.cos(a) * 0.64, -0.4, Math.sin(a) * 0.58 - 0.14);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Heaume-crâne osseux d'insectoïde Amengi destructible
    this.amengiHelmGroup = new THREE.Group();
    this.amengiHelmGroup.name = 'kaail-amengi-helm';
    this.amengiHelmGroup.position.set(0, 0.1, 0.24);
    const helmDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.8, 12, 10, -Math.PI / 2, Math.PI, 0.2, Math.PI * 0.76),
      bleachedBone,
    );
    helmDome.rotation.y = Math.PI / 2;
    const helmCrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.52), amengiChitin);
    helmCrest.position.set(0, 0.58, 0.42);
    const visorEye = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.12), amberVenom);
    visorEye.position.set(0, 0.16, 0.74);
    this.amengiHelmGroup.add(helmDome, helmCrest, visorEye);
    for (const side of [-1, 1]) {
      const insectMandible = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.92, 6), bleachedBone);
      insectMandible.position.set(side * 0.48, -0.18, 0.72);
      insectMandible.rotation.set(0.6, 0, side * 0.35);
      this.amengiHelmGroup.add(insectMandible);
    }
    this.headGroup.add(this.amengiHelmGroup);

    // Bras + Point faible #2 : Grande Faucille d'Os d'Insurrection (droit) + Griffes d'os Amengi (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.34, 5.94, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.2, 6, 8), alphaHide);
      upper.position.set(side * 0.08, -0.72, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.2, 0.52), amengiChitin);
      gauntlet.position.set(side * 0.1, -1.94, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        this.boneSickleGroup = new THREE.Group();
        this.boneSickleGroup.name = 'kaail-bone-sickle';
        this.boneSickleGroup.position.set(0.18, -2.05, 1.2);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 5.4, 8), obsidianBindings);
        shaft.rotation.x = Math.PI / 2.2;
        const sickleArc = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 6, 12, Math.PI * 0.95), bleachedBone);
        sickleArc.position.set(0, 0.48, 2.35);
        sickleArc.rotation.y = Math.PI / 2;
        const sickleTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 6), amberVenom);
        sickleTip.position.set(0, -0.25, 3.15);
        sickleTip.rotation.x = Math.PI / 1.8;
        this.boneSickleGroup.add(shaft, sickleArc, sickleTip);
        arm.add(this.boneSickleGroup);
      } else {
        for (const bz of [-0.1, 0.1]) {
          const boneClaw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 1.65, 6), bleachedBone);
          boneClaw.position.set(-0.16 + bz, -2.1, 1.18);
          boneClaw.rotation.x = Math.PI / 2;
          arm.add(boneClaw);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves d'os Amengi
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.58, 3.68, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.54, 6, 10), alphaHide);
      thigh.position.set(0, -0.84, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.74, 0.66), amengiChitin);
      greave.position.set(0, -2.38, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.38, 1.12), bleachedBone);
      foot.position.set(0, -3.44, 0.18);
      leg.add(thigh, greave, foot);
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

  getAmengiHelmWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.amengiHelmGroup) return this.amengiHelmGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.3, 0.4));
  }

  getBoneSickleWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.boneSickleGroup) return this.boneSickleGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(1.5, 4.0, 1.4));
  }

  getWeakPoints() {
    const pts = [];
    if (this.amengiHelmIntact) pts.push({ id: 'helm', label: 'Heaume-crâne Amengi', position: this.getAmengiHelmWorldPosition(), radius: 1.65 });
    if (this.boneSickleIntact) pts.push({ id: 'sickle', label: "Grande Faucille d'Os", position: this.getBoneSickleWorldPosition(), radius: 1.6 });
    return pts;
  }

  applyNet(duration = 3.2) {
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
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.3 });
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

    if (this.amengiHelmIntact) {
      const helmPos = this.getAmengiHelmWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, helmPos, closest);
      if (closest.distanceTo(helmPos) <= 1.7 + radius) {
        return { part: 'helm', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.boneSickleIntact) {
      const sicklePos = this.getBoneSickleWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, sicklePos, closest);
      if (closest.distanceTo(sicklePos) <= 1.65 + radius) {
        return { part: 'sickle', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.6, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.75 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const helmPos = this.getAmengiHelmWorldPosition();
      const sicklePos = this.getBoneSickleWorldPosition();
      if (this.amengiHelmIntact && hitPosition.distanceTo(helmPos) <= 2.25) {
        dmg *= 1.36;
        this.amengiHelmHealth -= dmg;
        if (this.amengiHelmHealth <= 0) {
          this.amengiHelmIntact = false;
          if (this.amengiHelmGroup) this.amengiHelmGroup.visible = false;
          partBroken = 'helm';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.boneSickleIntact && hitPosition.distanceTo(sicklePos) <= 2.2) {
        dmg *= 1.32;
        this.boneSickleHealth -= dmg;
        if (this.boneSickleHealth <= 0) {
          this.boneSickleIntact = false;
          if (this.boneSickleGroup) this.boneSickleGroup.visible = false;
          partBroken = 'sickle';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 38.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnBoneJavelin(targetPos) {
    const origin = this.getBoneSickleWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 1.8, 6),
      new THREE.MeshBasicMaterial({ color: 0x84cc16 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 96 : 80,
      damage: this.isEnraged ? 39 : 30,
      type: 'kaail_bone_javelin',
      status: 'bleed',
      lifetime: 2.6,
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
      const detectRange = playerCloaked ? (this.amengiHelmIntact ? 55 : 28) : 150;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 8.8) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 10.8) {
            attackSignal = {
              type: 'kaail_bone_sickle_reap',
              damage: this.isEnraged ? 50 : 38,
              status: 'bleed',
              range: 11.0,
            };
            this.attackCooldown = this.isEnraged ? 1.1 : 1.5;
          } else if (dist <= 66 && this.boneSickleIntact) {
            this.spawnBoneJavelin(playerPos);
            this.attackCooldown = this.isEnraged ? 1.85 : 2.55;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.8 : 7.4);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.42;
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
    this.clearPlasmaProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
