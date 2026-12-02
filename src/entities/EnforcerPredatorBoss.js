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

export const ENFORCER_BOSS_TEXTURES = Object.freeze({
  councilChrome: '/assets/textures/yautja-alloy.webp',
  ceremonialTrim: '/assets/textures/yautja-ceremonial-bronze.webp',
  hunterSkin: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #35 : Exécuteur Légiste du Grand Conseil Yautja (Predator: Bad Blood 1993).
 * Justicier d'élite traqueur de renégats : armure chromée et écarlate judiciaire,
 * bio-masque judiciaire chromé à croix de visée destructible (enforcerMaskIntact),
 * double canon plasma d'exécution destructible (enforcerCasterIntact) et épée de jugement.
 */
export class EnforcerPredatorBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('EnforcerPredatorBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'enforcer_predator_council';
    this.name = 'Exécuteur Légiste — Justicier du Grand Conseil Yautja (Bad Blood)';
    this.bossType = 'enforcerPredator';
    this.nativeHighDetail = true;

    this.maxHealth = 4080;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.enforcerMaskIntact = true;
    this.enforcerMaskHealth = 780;
    this.enforcerCasterIntact = true;
    this.enforcerCasterHealth = 720;

    this.state = 'STALK';
    this.attackCooldown = 1.45;
    this.animClock = 0;
    this.moveSpeed = 32.8;
    this.colliderRadius = 5.2;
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
    root.name = 'boss:enforcerPredator';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chromeTex = loadSharedTexture(ENFORCER_BOSS_TEXTURES.councilChrome);
    const bronzeTex = loadSharedTexture(ENFORCER_BOSS_TEXTURES.ceremonialTrim);
    const skinTex = loadSharedTexture(ENFORCER_BOSS_TEXTURES.hunterSkin);

    const councilChrome = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xaab6c4,
      map: chromeTex,
      roughness: 0.22,
      metalness: 0.9,
    }), { kind: 'alloy', repeat: [3, 3] });

    const judicialCrimson = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      map: bronzeTex,
      roughness: 0.36,
      metalness: 0.64,
    }), { kind: 'alloy', repeat: [2, 2] });

    const darkSkin = new THREE.MeshStandardMaterial({
      color: 0x7c745c,
      map: skinTex,
      roughness: 0.6,
      metalness: 0.08,
    });

    const judgmentPlasma = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 1.55,
      roughness: 0.14,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'enforcer-body';
    root.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 1.94, 8, 12), darkSkin);
    torso.position.set(0, 5.14, 0);
    this.bodyGroup.add(torso);

    const cuirass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.88, 1.4), councilChrome);
    cuirass.position.set(0, 5.46, 0.06);
    this.bodyGroup.add(cuirass);

    const councilTabard = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.25, 0.22), judicialCrimson);
    councilTabard.position.set(0, 2.95, 0.62);
    this.bodyGroup.add(councilTabard);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.6, 10), judicialCrimson);
    belt.position.set(0, 3.82, 0);
    this.bodyGroup.add(belt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), councilChrome);
      pauldron.position.set(side * 1.4, 6.22, 0.04);
      pauldron.scale.set(1.06, 0.76, 1.2);
      this.bodyGroup.add(pauldron);
    }

    // Point faible #2 : Double Canon Plasma d'Exécution Judiciaire destructible
    this.enforcerCasterGroup = new THREE.Group();
    this.enforcerCasterGroup.name = 'enforcer-double-caster';
    this.enforcerCasterGroup.position.set(-1.38, 7.05, 0.22);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.86, 8), judicialCrimson);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.44, 1.6), councilChrome);
    housing.position.set(0, 0.38, 0.5);
    for (const bx of [-0.16, 0.16]) {
      const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), judgmentPlasma);
      emitter.position.set(bx, 0.38, 1.36);
      this.enforcerCasterGroup.add(emitter);
    }
    this.enforcerCasterGroup.add(mount, housing);
    this.bodyGroup.add(this.enforcerCasterGroup);

    // Tête + Dreadlocks baguées
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'enforcer-head';
    this.headGroup.position.set(0, 7.2, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), darkSkin);
    skull.scale.set(0.95, 1.12, 1.08);
    this.headGroup.add(skull);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.64 + (d / 7) * Math.PI * 1.72;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 1.36, 4, 6), judicialCrimson);
      dread.position.set(Math.cos(a) * 0.64, -0.38, Math.sin(a) * 0.58 - 0.14);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque Judiciaire Chromé à Croix de Visée destructible
    this.enforcerMaskGroup = new THREE.Group();
    this.enforcerMaskGroup.name = 'enforcer-council-mask';
    this.enforcerMaskGroup.position.set(0, 0.08, 0.24);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.77, 12, 10, -Math.PI / 2, Math.PI, 0.22, Math.PI * 0.74),
      councilChrome,
    );
    helm.rotation.y = Math.PI / 2;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.12), judgmentPlasma);
    crossH.position.set(0, 0.18, 0.72);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.52, 0.12), judgmentPlasma);
    crossV.position.set(0, 0.24, 0.72);
    this.enforcerMaskGroup.add(helm, crossH, crossV);
    this.headGroup.add(this.enforcerMaskGroup);

    // Bras + Grande Épée Énergétique de Jugement (droit) + Poignet-Lames lourdes (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.36, 5.94, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.2, 6, 8), darkSkin);
      upper.position.set(side * 0.08, -0.72, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.2, 0.52), councilChrome);
      gauntlet.position.set(side * 0.1, -1.92, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.3, 8), judicialCrimson);
        hilt.position.set(0.18, -2.02, 0.85);
        hilt.rotation.x = Math.PI / 2.2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 3.65), judgmentPlasma);
        blade.position.set(0.18, -1.86, 3.15);
        arm.add(hilt, blade);
      } else {
        for (const bz of [-0.1, 0.1]) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 1.62), councilChrome);
          blade.position.set(-0.16 + bz, -2.08, 1.15);
          arm.add(blade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves chromées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.58, 3.68, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.54, 6, 10), darkSkin);
      thigh.position.set(0, -0.84, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.74, 0.66), councilChrome);
      greave.position.set(0, -2.38, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.38, 1.12), judicialCrimson);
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

  getEnforcerMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.enforcerMaskGroup) return this.enforcerMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.3, 0.4));
  }

  getEnforcerCasterWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.enforcerCasterGroup) return this.enforcerCasterGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.38, 7.05, 0.22));
  }

  getWeakPoints() {
    const pts = [];
    if (this.enforcerMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Judiciaire', position: this.getEnforcerMaskWorldPosition(), radius: 1.6 });
    if (this.enforcerCasterIntact) pts.push({ id: 'caster', label: "Double Canon d'Exécution", position: this.getEnforcerCasterWorldPosition(), radius: 1.55 });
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
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.16 });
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

    if (this.enforcerMaskIntact) {
      const maskPos = this.getEnforcerMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.65 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.enforcerCasterIntact) {
      const casterPos = this.getEnforcerCasterWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, casterPos, closest);
      if (closest.distanceTo(casterPos) <= 1.6 + radius) {
        return { part: 'caster', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.6, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.7 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const maskPos = this.getEnforcerMaskWorldPosition();
      const casterPos = this.getEnforcerCasterWorldPosition();
      if (this.enforcerMaskIntact && hitPosition.distanceTo(maskPos) <= 2.2) {
        dmg *= 1.36;
        this.enforcerMaskHealth -= dmg;
        if (this.enforcerMaskHealth <= 0) {
          this.enforcerMaskIntact = false;
          if (this.enforcerMaskGroup) this.enforcerMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.enforcerCasterIntact && hitPosition.distanceTo(casterPos) <= 2.15) {
        dmg *= 1.32;
        this.enforcerCasterHealth -= dmg;
        if (this.enforcerCasterHealth <= 0) {
          this.enforcerCasterIntact = false;
          if (this.enforcerCasterGroup) this.enforcerCasterGroup.visible = false;
          partBroken = 'caster';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 38.6;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnJudgmentPlasmaBolt(targetPos) {
    const origin = this.getEnforcerCasterWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 98 : 82,
      damage: this.isEnraged ? 41 : 31,
      type: 'enforcer_judgment_plasma',
      status: 'energy_jam',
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
      const detectRange = playerCloaked ? (this.enforcerMaskIntact ? 58 : 28) : 152;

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
              type: 'enforcer_judgment_sword_cleave',
              damage: this.isEnraged ? 50 : 38,
              status: 'bleed',
              range: 11.0,
            };
            this.attackCooldown = this.isEnraged ? 1.1 : 1.5;
          } else if (dist <= 70 && this.enforcerCasterIntact) {
            this.spawnJudgmentPlasmaBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.78 : 2.48;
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
