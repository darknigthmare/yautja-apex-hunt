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

export const AHAB_ELDER_TEXTURES = Object.freeze({
  elderAlloy: '/assets/textures/yautja-alloy.webp',
  ceremonialBronze: '/assets/textures/yautja-ceremonial-bronze.webp',
  scarredSkin: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #30 : Ahab — Ancien Chasseur d'Ingénieurs (Fire and Stone / Life and Death — LV-223).
 * Vétéran borgne balafré (œil droit crevé, longue cape d'Ancien, collier de crocs),
 * bio-masque balafré destructible (scarredMaskIntact), fusil d'Ingénieur détourné
 * destructible (engineerRifleIntact) et harpon à géant daktari.
 */
export class AhabElderBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('AhabElderBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'ahab_elder_lv223';
    this.name = "Ahab — Ancien Chasseur d'Ingénieurs (LV-223 / Katanga)";
    this.bossType = 'ahabElder';
    this.nativeHighDetail = true;

    this.maxHealth = 3780;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.scarredMaskIntact = true;
    this.scarredMaskHealth = 720;
    this.engineerRifleIntact = true;
    this.engineerRifleHealth = 680;

    this.state = 'STALK';
    this.attackCooldown = 1.55;
    this.animClock = 0;
    this.moveSpeed = 30.2;
    this.colliderRadius = 5.1;
    this.position = new THREE.Vector3(0, 0, -182);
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
    root.name = 'boss:ahabElder';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const alloyTex = loadSharedTexture(AHAB_ELDER_TEXTURES.elderAlloy);
    const bronzeTex = loadSharedTexture(AHAB_ELDER_TEXTURES.ceremonialBronze);
    const skinTex = loadSharedTexture(AHAB_ELDER_TEXTURES.scarredSkin);

    const agedSteel = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x4c545c,
      map: alloyTex,
      roughness: 0.34,
      metalness: 0.82,
    }), { kind: 'alloy', repeat: [3, 3] });

    const elderBronze = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x8f6b43,
      map: bronzeTex,
      roughness: 0.38,
      metalness: 0.78,
    }), { kind: 'alloy', repeat: [2, 2] });

    const weatheredSkin = new THREE.MeshStandardMaterial({
      color: 0x8b7e62,
      map: skinTex,
      roughness: 0.62,
      metalness: 0.08,
    });

    const elderCapeMat = new THREE.MeshStandardMaterial({
      color: 0x3b261d,
      roughness: 0.86,
      metalness: 0.05,
    });

    const scarRed = new THREE.MeshStandardMaterial({
      color: 0x881337,
      emissive: 0x4c0519,
      emissiveIntensity: 0.45,
      roughness: 0.55,
    });

    const engineerEnergy = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.55,
      roughness: 0.14,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'ahab-elder-body';
    root.add(this.bodyGroup);

    // Torse de vétéran Ancien + cuirasse gravée + longue cape d'Ancien
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.98, 1.9, 8, 12), weatheredSkin);
    torso.position.set(0, 5.05, 0);
    this.bodyGroup.add(torso);

    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.78, 1.32), agedSteel);
    chestArmor.position.set(0, 5.34, 0.06);
    this.bodyGroup.add(chestArmor);

    const trophySash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.85, 1.36), elderBronze);
    trophySash.position.set(0.24, 5.32, 0.08);
    trophySash.rotation.z = 0.52;
    this.bodyGroup.add(trophySash);

    const cape = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.4, 0.16), elderCapeMat);
    cape.position.set(0, 3.92, -0.84);
    cape.rotation.x = 0.12;
    this.bodyGroup.add(cape);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 0.58, 10), elderBronze);
    belt.position.set(0, 3.74, 0);
    this.bodyGroup.add(belt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), elderBronze);
      pauldron.position.set(side * 1.32, 6.1, 0.04);
      pauldron.scale.set(1.02, 0.74, 1.18);
      this.bodyGroup.add(pauldron);
    }

    // Tête balafrée d'Ahab (œil droit crevé + dreadlocks grisonnantes baguées)
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'ahab-elder-head';
    this.headGroup.position.set(0, 7.04, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), weatheredSkin);
    skull.scale.set(0.95, 1.12, 1.08);
    this.headGroup.add(skull);

    // Balafre faciale sur l'œil droit (signature Ahab de Fire & Stone)
    const rightEyeScar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.08), scarRed);
    rightEyeScar.position.set(0.24, 0.12, 0.68);
    rightEyeScar.rotation.z = -0.24;
    this.headGroup.add(rightEyeScar);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.64 + (d / 7) * Math.PI * 1.72;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 1.34, 4, 6), agedSteel);
      dread.position.set(Math.cos(a) * 0.64, -0.38, Math.sin(a) * 0.58 - 0.14);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque balafré d'Ancien destructible
    this.scarredMaskGroup = new THREE.Group();
    this.scarredMaskGroup.name = 'ahab-scarred-mask';
    this.scarredMaskGroup.position.set(0, 0.06, 0.24);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 12, 10, -Math.PI / 2, Math.PI, 0.24, Math.PI * 0.72),
      elderBronze,
    );
    helm.rotation.y = Math.PI / 2;
    const maskGash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.14), scarRed);
    maskGash.position.set(0.24, 0.16, 0.68);
    maskGash.rotation.z = -0.22;
    const leftEyeLens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.1), engineerEnergy);
    leftEyeLens.position.set(-0.22, 0.18, 0.7);
    this.scarredMaskGroup.add(helm, maskGash, leftEyeLens);
    this.headGroup.add(this.scarredMaskGroup);

    // Bras + Harpon à géant (droit) + Fusil d'Ingénieur détourné (gauche, point faible #2)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.3, 5.84, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.18, 6, 8), weatheredSkin);
      upper.position.set(side * 0.08, -0.7, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.16, 0.48), agedSteel);
      gauntlet.position.set(side * 0.1, -1.88, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        // Harpon de chasse aux Ingénieurs (LV-223)
        const harpoonShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.5, 8), agedSteel);
        harpoonShaft.position.set(0.16, -2.1, 1.05);
        harpoonShaft.rotation.x = Math.PI / 2.2;
        const harpoonTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.25, 6), elderBronze);
        harpoonTip.position.set(0.16, -1.62, 3.92);
        harpoonTip.rotation.x = Math.PI / 2;
        arm.add(harpoonShaft, harpoonTip);
      } else {
        // Point faible #2 : Fusil biomécanique d'Ingénieur détourné destructible
        this.engineerRifleGroup = new THREE.Group();
        this.engineerRifleGroup.name = 'ahab-engineer-rifle';
        this.engineerRifleGroup.position.set(-0.18, -1.96, 1.12);
        const rifleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.3, 8), agedSteel);
        rifleBody.rotation.x = Math.PI / 2;
        const rifleSpine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 1.95), elderBronze);
        rifleSpine.position.set(0, 0.16, 0.1);
        const rifleCoil = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), engineerEnergy);
        rifleCoil.position.set(0, 0.06, 1.18);
        this.engineerRifleGroup.add(rifleBody, rifleSpine, rifleCoil);
        arm.add(this.engineerRifleGroup);
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves d'Ancien
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.56, 3.6, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.5, 6, 10), weatheredSkin);
      thigh.position.set(0, -0.84, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.7, 0.62), agedSteel);
      greave.position.set(0, -2.35, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 1.08), elderBronze);
      foot.position.set(0, -3.36, 0.18);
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

  getScarredMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.scarredMaskGroup) return this.scarredMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.1, 0.4));
  }

  getEngineerRifleWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.engineerRifleGroup) return this.engineerRifleGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.48, 3.9, 1.2));
  }

  getWeakPoints() {
    const pts = [];
    if (this.scarredMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Balafré', position: this.getScarredMaskWorldPosition(), radius: 1.55 });
    if (this.engineerRifleIntact) pts.push({ id: 'rifle', label: "Fusil d'Ingénieur", position: this.getEngineerRifleWorldPosition(), radius: 1.55 });
    return pts;
  }

  applyNet(duration = 3.5) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.16 });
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

    if (this.scarredMaskIntact) {
      const maskPos = this.getScarredMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.6 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.engineerRifleIntact) {
      const riflePos = this.getEngineerRifleWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, riflePos, closest);
      if (closest.distanceTo(riflePos) <= 1.6 + radius) {
        return { part: 'rifle', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.45, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.6 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const maskPos = this.getScarredMaskWorldPosition();
      const riflePos = this.getEngineerRifleWorldPosition();
      if (this.scarredMaskIntact && hitPosition.distanceTo(maskPos) <= 2.15) {
        dmg *= 1.35;
        this.scarredMaskHealth -= dmg;
        if (this.scarredMaskHealth <= 0) {
          this.scarredMaskIntact = false;
          if (this.scarredMaskGroup) this.scarredMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.engineerRifleIntact && hitPosition.distanceTo(riflePos) <= 2.15) {
        dmg *= 1.32;
        this.engineerRifleHealth -= dmg;
        if (this.engineerRifleHealth <= 0) {
          this.engineerRifleIntact = false;
          if (this.engineerRifleGroup) this.engineerRifleGroup.visible = false;
          partBroken = 'rifle';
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

  spawnEngineerBeamBolt(targetPos) {
    const origin = this.getEngineerRifleWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 98 : 82,
      damage: this.isEnraged ? 40 : 30,
      type: 'ahab_engineer_rifle_blast',
      status: 'shock',
      lifetime: 2.7,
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
      const detectRange = playerCloaked ? (this.scarredMaskIntact ? 56 : 26) : 148;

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
          if (dist <= 10.6) {
            attackSignal = {
              type: 'ahab_giant_harpoon_thrust',
              damage: this.isEnraged ? 48 : 36,
              status: 'bleed',
              range: 10.8,
            };
            this.attackCooldown = this.isEnraged ? 1.15 : 1.56;
          } else if (dist <= 70 && this.engineerRifleIntact) {
            this.spawnEngineerBeamBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.85 : 2.55;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.4 : 7.1);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.4;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.32;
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
