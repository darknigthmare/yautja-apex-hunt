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

export const CLEOPATRA_BOSS_TEXTURES = Object.freeze({
  imperialGold: '/assets/textures/yautja-ceremonial-bronze.webp',
  royalAlloy: '/assets/textures/yautja-alloy.webp',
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
 * Boss 3D #32 : Cleopatra Predator — Reine Chasseresse du Nil Antique (Predator: Hunting Grounds).
 * Guerrière impériale parée d'or et de lapis-lazuli : bio-masque pharaonique doré à uræus
 * destructible (pharaohMaskIntact), canon plasma solaire d'épaule destructible (solarCasterIntact)
 * et grand Khopesh énergétique recourbé.
 */
export class CleopatraBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('CleopatraBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'cleopatra_predator';
    this.name = 'Cleopatra Predator — Reine Chasseresse du Nil Antique';
    this.bossType = 'cleopatraPredator';
    this.nativeHighDetail = true;

    this.maxHealth = 3720;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.pharaohMaskIntact = true;
    this.pharaohMaskHealth = 720;
    this.solarCasterIntact = true;
    this.solarCasterHealth = 660;

    this.state = 'STALK';
    this.attackCooldown = 1.45;
    this.animClock = 0;
    this.moveSpeed = 33.2;
    this.colliderRadius = 5.0;
    this.position = new THREE.Vector3(0, 0, -180);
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
    root.name = 'boss:cleopatraPredator';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const goldTex = loadSharedTexture(CLEOPATRA_BOSS_TEXTURES.imperialGold);
    const alloyTex = loadSharedTexture(CLEOPATRA_BOSS_TEXTURES.royalAlloy);
    const skinTex = loadSharedTexture(CLEOPATRA_BOSS_TEXTURES.hunterSkin);

    const royalGold = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xd4a438,
      map: goldTex,
      roughness: 0.24,
      metalness: 0.88,
    }), { kind: 'alloy', repeat: [3, 3] });

    const lapisArmor = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      map: alloyTex,
      roughness: 0.34,
      metalness: 0.72,
    }), { kind: 'alloy', repeat: [2, 2] });

    const desertSkin = new THREE.MeshStandardMaterial({
      color: 0xa18868,
      map: skinTex,
      roughness: 0.56,
      metalness: 0.08,
    });

    const solarPlasma = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xeab308,
      emissiveIntensity: 1.55,
      roughness: 0.14,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'cleopatra-body';
    root.add(this.bodyGroup);

    // Silhouette élancée et royale + pectoral doré égyptien + pagne de lapis-lazuli
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.88, 1.88, 8, 12), desertSkin);
    torso.position.set(0, 4.96, 0);
    this.bodyGroup.add(torso);

    const pectoralCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 0.94, 0.74, 10), royalGold);
    pectoralCollar.position.set(0, 5.76, 0.04);
    this.bodyGroup.add(pectoralCollar);

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.52, 1.18), lapisArmor);
    chestPlate.position.set(0, 5.18, 0.06);
    this.bodyGroup.add(chestPlate);

    const royalBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 1.04, 0.62, 10), royalGold);
    royalBelt.position.set(0, 3.68, 0);
    this.bodyGroup.add(royalBelt);

    const royalSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.85, 0.22), lapisArmor);
    royalSkirt.position.set(0, 2.72, 0.54);
    this.bodyGroup.add(royalSkirt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), royalGold);
      pauldron.position.set(side * 1.24, 5.96, 0.04);
      pauldron.scale.set(1.02, 0.7, 1.14);
      this.bodyGroup.add(pauldron);
    }

    // Point faible #2 : Canon Plasma Solaire Doré d'Épaule destructible
    this.solarCasterGroup = new THREE.Group();
    this.solarCasterGroup.name = 'cleopatra-solar-caster';
    this.solarCasterGroup.position.set(-1.26, 6.82, 0.22);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.8, 8), lapisArmor);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.48), royalGold);
    barrel.position.set(0, 0.36, 0.48);
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), solarPlasma);
    sunDisc.position.set(0, 0.36, 1.26);
    this.solarCasterGroup.add(mount, barrel, sunDisc);
    this.bodyGroup.add(this.solarCasterGroup);

    // Tête + Dreadlocks baguées d'or
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'cleopatra-head';
    this.headGroup.position.set(0, 6.92, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.64, 12, 10), desertSkin);
    skull.scale.set(0.94, 1.12, 1.06);
    this.headGroup.add(skull);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.65 + (d / 7) * Math.PI * 1.7;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 1.32, 4, 6), lapisArmor);
      dread.position.set(Math.cos(a) * 0.6, -0.36, Math.sin(a) * 0.54 - 0.14);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque Pharaonique Doré à Uræus & Coiffe Némès destructible
    this.pharaohMaskGroup = new THREE.Group();
    this.pharaohMaskGroup.name = 'cleopatra-pharaoh-mask';
    this.pharaohMaskGroup.position.set(0, 0.08, 0.24);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.74, 12, 10, -Math.PI / 2, Math.PI, 0.22, Math.PI * 0.74),
      royalGold,
    );
    helm.rotation.y = Math.PI / 2;
    const nemesCrown = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.86, 0.24), lapisArmor);
    nemesCrown.position.set(0, 0.26, -0.08);
    const uraeusCobra = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.76, 6), royalGold);
    uraeusCobra.position.set(0, 0.78, 0.56);
    uraeusCobra.rotation.x = 0.24;
    const visorEye = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.1), solarPlasma);
    visorEye.position.set(0, 0.18, 0.68);
    this.pharaohMaskGroup.add(helm, nemesCrown, uraeusCobra, visorEye);
    this.headGroup.add(this.pharaohMaskGroup);

    // Bras + Khopesh énergétique solaire (droit) + Lames cérémonielles dorées (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.24, 5.72, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.14, 6, 8), desertSkin);
      upper.position.set(side * 0.08, -0.68, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.12, 0.46), royalGold);
      gauntlet.position.set(side * 0.1, -1.82, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        // Grand Khopesh recourbé à tranchant solaire
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 1.4, 8), lapisArmor);
        handle.position.set(0.16, -2.0, 0.88);
        handle.rotation.x = Math.PI / 2.2;
        const khopeshCurve = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.12, 6, 12, Math.PI * 0.85), solarPlasma);
        khopeshCurve.position.set(0.16, -1.55, 2.22);
        khopeshCurve.rotation.y = Math.PI / 2;
        arm.add(handle, khopeshCurve);
      } else {
        for (const bz of [-0.08, 0.08]) {
          const goldBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 1.5), royalGold);
          goldBlade.position.set(-0.14 + bz, -2.02, 1.12);
          arm.add(goldBlade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves dorées cérémonielles
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.52, 3.52, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.46, 6, 10), desertSkin);
      thigh.position.set(0, -0.82, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.66, 0.58), royalGold);
      greave.position.set(0, -2.3, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 1.04), lapisArmor);
      foot.position.set(0, -3.3, 0.18);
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

  getPharaohMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.pharaohMaskGroup) return this.pharaohMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.0, 0.4));
  }

  getSolarCasterWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.solarCasterGroup) return this.solarCasterGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.26, 6.82, 0.22));
  }

  getWeakPoints() {
    const pts = [];
    if (this.pharaohMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Pharaonique', position: this.getPharaohMaskWorldPosition(), radius: 1.55 });
    if (this.solarCasterIntact) pts.push({ id: 'caster', label: 'Canon Plasma Solaire', position: this.getSolarCasterWorldPosition(), radius: 1.45 });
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
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.15 });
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

    if (this.pharaohMaskIntact) {
      const maskPos = this.getPharaohMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.6 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.solarCasterIntact) {
      const casterPos = this.getSolarCasterWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, casterPos, closest);
      if (closest.distanceTo(casterPos) <= 1.5 + radius) {
        return { part: 'caster', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.4, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.55 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const maskPos = this.getPharaohMaskWorldPosition();
      const casterPos = this.getSolarCasterWorldPosition();
      if (this.pharaohMaskIntact && hitPosition.distanceTo(maskPos) <= 2.15) {
        dmg *= 1.35;
        this.pharaohMaskHealth -= dmg;
        if (this.pharaohMaskHealth <= 0) {
          this.pharaohMaskIntact = false;
          if (this.pharaohMaskGroup) this.pharaohMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.solarCasterIntact && hitPosition.distanceTo(casterPos) <= 2.05) {
        dmg *= 1.3;
        this.solarCasterHealth -= dmg;
        if (this.solarCasterHealth <= 0) {
          this.solarCasterIntact = false;
          if (this.solarCasterGroup) this.solarCasterGroup.visible = false;
          partBroken = 'caster';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 39.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnSolarPlasmaBolt(targetPos) {
    const origin = this.getSolarCasterWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xfde047 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 98 : 82,
      damage: this.isEnraged ? 38 : 28,
      type: 'cleopatra_solar_plasma',
      status: 'burn',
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
      const detectRange = playerCloaked ? (this.pharaohMaskIntact ? 56 : 26) : 148;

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
          if (dist <= 10.4) {
            attackSignal = {
              type: 'cleopatra_solar_khopesh_slash',
              damage: this.isEnraged ? 46 : 35,
              status: 'burn',
              range: 10.6,
            };
            this.attackCooldown = this.isEnraged ? 1.08 : 1.48;
          } else if (dist <= 68 && this.solarCasterIntact) {
            this.spawnSolarPlasmaBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.75 : 2.45;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 10.2 : 7.8);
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
    this.clearPlasmaProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
