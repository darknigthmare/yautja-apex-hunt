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

export const BIG_MAMA_TEXTURES = Object.freeze({
  ivoryBone: '/assets/textures/trophy-bone.webp',
  ceremonialBronze: '/assets/textures/yautja-ceremonial-bronze.webp',
  royalAlloy: '/assets/textures/yautja-alloy.webp',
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
 * Boss 3D #36 : Big Mama — Matriarche Yautja Proscrite (AVP: Deadliest of the Species 1993).
 * Légendaire matriarche guerrière en armure cérémonielle blanche & bronze : bio-masque royal
 * à crête d'os destructible (matriarchMaskIntact), canon plasma de siège destructible
 * (matriarchCasterIntact), manteau royal et grande lance cérémonielle de matriarche.
 */
export class BigMamaBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('BigMamaBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'big_mama_matriarch';
    this.name = 'Big Mama — Matriarche Yautja Proscrite (Deadliest of the Species)';
    this.bossType = 'bigMamaPredator';
    this.nativeHighDetail = true;

    this.maxHealth = 4200;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.matriarchMaskIntact = true;
    this.matriarchMaskHealth = 800;
    this.matriarchCasterIntact = true;
    this.matriarchCasterHealth = 740;

    this.state = 'STALK';
    this.attackCooldown = 1.5;
    this.animClock = 0;
    this.moveSpeed = 31.6;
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
    root.name = 'boss:bigMamaPredator';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const boneTex = loadSharedTexture(BIG_MAMA_TEXTURES.ivoryBone);
    const bronzeTex = loadSharedTexture(BIG_MAMA_TEXTURES.ceremonialBronze);
    const alloyTex = loadSharedTexture(BIG_MAMA_TEXTURES.royalAlloy);

    const ivoryPlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xe7e2d6,
      map: boneTex,
      roughness: 0.34,
      metalness: 0.28,
    }), { kind: 'bone', repeat: [3, 3] });

    const antiqueBronze = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xa4793c,
      map: bronzeTex,
      roughness: 0.32,
      metalness: 0.84,
    }), { kind: 'alloy', repeat: [2, 2] });

    const royalSkin = new THREE.MeshStandardMaterial({
      color: 0x99876e,
      map: boneTex,
      roughness: 0.58,
      metalness: 0.08,
    });

    const cloakCloth = new THREE.MeshStandardMaterial({
      color: 0x164e63,
      map: alloyTex,
      roughness: 0.78,
      metalness: 0.16,
    });

    const tealPlasma = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 1.55,
      roughness: 0.14,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'big-mama-body';
    root.add(this.bodyGroup);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.04, 1.98, 8, 12), royalSkin);
    torso.position.set(0, 5.18, 0);
    this.bodyGroup.add(torso);

    const cuirass = new THREE.Mesh(new THREE.BoxGeometry(2.32, 1.9, 1.4), ivoryPlate);
    cuirass.position.set(0, 5.5, 0.06);
    this.bodyGroup.add(cuirass);

    const royalMantle = new THREE.Mesh(new THREE.BoxGeometry(2.45, 4.5, 0.2), cloakCloth);
    royalMantle.position.set(0, 4.1, -0.92);
    royalMantle.rotation.x = 0.12;
    this.bodyGroup.add(royalMantle);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.14, 0.62, 10), antiqueBronze);
    belt.position.set(0, 3.84, 0);
    this.bodyGroup.add(belt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.84, 10, 8), ivoryPlate);
      pauldron.position.set(side * 1.44, 6.28, 0.04);
      pauldron.scale.set(1.08, 0.76, 1.22);
      this.bodyGroup.add(pauldron);
    }

    // Point faible #2 : Canon Plasma de Siège de la Matriarche destructible
    this.matriarchCasterGroup = new THREE.Group();
    this.matriarchCasterGroup.name = 'big-mama-siege-caster';
    this.matriarchCasterGroup.position.set(-1.42, 7.12, 0.22);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.88, 8), antiqueBronze);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 1.68), ivoryPlate);
    barrel.position.set(0, 0.4, 0.52);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), tealPlasma);
    core.position.set(0, 0.4, 1.42);
    this.matriarchCasterGroup.add(mount, barrel, core);
    this.bodyGroup.add(this.matriarchCasterGroup);

    // Tête + Dreadlocks baguées d'or-bronze
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'big-mama-head';
    this.headGroup.position.set(0, 7.26, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10), royalSkin);
    skull.scale.set(0.95, 1.12, 1.08);
    this.headGroup.add(skull);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.64 + (d / 7) * Math.PI * 1.72;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 1.4, 4, 6), antiqueBronze);
      dread.position.set(Math.cos(a) * 0.66, -0.4, Math.sin(a) * 0.58 - 0.14);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque Royal Blanc à Crête d'Os destructible
    this.matriarchMaskGroup = new THREE.Group();
    this.matriarchMaskGroup.name = 'big-mama-matriarch-mask';
    this.matriarchMaskGroup.position.set(0, 0.08, 0.24);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 12, 10, -Math.PI / 2, Math.PI, 0.22, Math.PI * 0.74),
      ivoryPlate,
    );
    helm.rotation.y = Math.PI / 2;
    const boneCrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.84, 0.54), antiqueBronze);
    boneCrest.position.set(0, 0.62, 0.34);
    const visorBar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.12), tealPlasma);
    visorBar.position.set(0, 0.18, 0.72);
    this.matriarchMaskGroup.add(helm, boneCrest, visorBar);
    this.headGroup.add(this.matriarchMaskGroup);

    // Bras + Grande Lance Cérémonielle de Matriarche (droit) + Lames d'Ivoire (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.38, 5.98, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.22, 6, 8), royalSkin);
      upper.position.set(side * 0.08, -0.74, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.24, 0.54), antiqueBronze);
      gauntlet.position.set(side * 0.1, -1.96, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        const spearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 6.0, 8), antiqueBronze);
        spearShaft.position.set(0.18, -2.14, 1.1);
        spearShaft.rotation.x = Math.PI / 2.2;
        const spearHead = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.35, 6), tealPlasma);
        spearHead.position.set(0.18, -1.68, 4.18);
        spearHead.rotation.x = Math.PI / 2;
        arm.add(spearShaft, spearHead);
      } else {
        for (const bz of [-0.1, 0.1]) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 1.65), ivoryPlate);
          blade.position.set(-0.16 + bz, -2.1, 1.18);
          arm.add(blade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves d'ivoire & bronze
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.6, 3.72, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.56, 6, 10), royalSkin);
      thigh.position.set(0, -0.86, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.76, 0.68), ivoryPlate);
      greave.position.set(0, -2.42, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 1.14), antiqueBronze);
      foot.position.set(0, -3.48, 0.18);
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

  getMatriarchMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.matriarchMaskGroup) return this.matriarchMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.35, 0.4));
  }

  getMatriarchCasterWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.matriarchCasterGroup) return this.matriarchCasterGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.42, 7.12, 0.22));
  }

  getWeakPoints() {
    const pts = [];
    if (this.matriarchMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Matriarche', position: this.getMatriarchMaskWorldPosition(), radius: 1.65 });
    if (this.matriarchCasterIntact) pts.push({ id: 'caster', label: 'Canon Plasma de Siège', position: this.getMatriarchCasterWorldPosition(), radius: 1.55 });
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
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.34 });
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

    if (this.matriarchMaskIntact) {
      const maskPos = this.getMatriarchMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.7 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.matriarchCasterIntact) {
      const casterPos = this.getMatriarchCasterWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, casterPos, closest);
      if (closest.distanceTo(casterPos) <= 1.6 + radius) {
        return { part: 'caster', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.65, 0));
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
      const maskPos = this.getMatriarchMaskWorldPosition();
      const casterPos = this.getMatriarchCasterWorldPosition();
      if (this.matriarchMaskIntact && hitPosition.distanceTo(maskPos) <= 2.25) {
        dmg *= 1.36;
        this.matriarchMaskHealth -= dmg;
        if (this.matriarchMaskHealth <= 0) {
          this.matriarchMaskIntact = false;
          if (this.matriarchMaskGroup) this.matriarchMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.matriarchCasterIntact && hitPosition.distanceTo(casterPos) <= 2.15) {
        dmg *= 1.32;
        this.matriarchCasterHealth -= dmg;
        if (this.matriarchCasterHealth <= 0) {
          this.matriarchCasterIntact = false;
          if (this.matriarchCasterGroup) this.matriarchCasterGroup.visible = false;
          partBroken = 'caster';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 37.8;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnSiegePlasmaBolt(targetPos) {
    const origin = this.getMatriarchCasterWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 96 : 80,
      damage: this.isEnraged ? 43 : 33,
      type: 'big_mama_siege_plasma',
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
      const detectRange = playerCloaked ? (this.matriarchMaskIntact ? 58 : 28) : 154;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 9.0) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 11.2) {
            attackSignal = {
              type: 'big_mama_ceremonial_spear_sweep',
              damage: this.isEnraged ? 51 : 39,
              status: 'stagger',
              range: 11.4,
            };
            this.attackCooldown = this.isEnraged ? 1.15 : 1.56;
          } else if (dist <= 72 && this.matriarchCasterIntact) {
            this.spawnSiegePlasmaBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.82 : 2.52;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.4 : 7.2);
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
