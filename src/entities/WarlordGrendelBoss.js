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

export const WARLORD_GRENDEL_TEXTURES = Object.freeze({
  warlordPlate: '/assets/textures/yautja-alloy.webp',
  ceremonialBronze: '/assets/textures/yautja-ceremonial-bronze.webp',
  trophyBone: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #29 : Warlord Grendel — Seigneur de Guerre Yautja (Predator: Killer of Killers 2025).
 * Colosse souverain de l'arène des Éres, coiffé d'une couronne-heaume cornue destructible
 * (warCrownIntact), équipé d'un canon plasma lourd d'épaule destructible (heavyCannonIntact)
 * et d'une grande hache-hallebarde à tranchant plasma ambre.
 */
export class WarlordGrendelBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('WarlordGrendelBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'warlord_grendel_kok';
    this.name = 'Warlord Grendel — Seigneur de Guerre des Ères (Killer of Killers)';
    this.bossType = 'warlordGrendel';
    this.nativeHighDetail = true;

    this.maxHealth = 4150;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.warCrownIntact = true;
    this.warCrownHealth = 820;
    this.heavyCannonIntact = true;
    this.heavyCannonHealth = 740;

    this.state = 'STALK';
    this.attackCooldown = 1.65;
    this.animClock = 0;
    this.moveSpeed = 28.5;
    this.colliderRadius = 5.8;
    this.position = new THREE.Vector3(0, 0, -185);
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
    root.name = 'boss:warlordGrendel';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const plateTex = loadSharedTexture(WARLORD_GRENDEL_TEXTURES.warlordPlate);
    const bronzeTex = loadSharedTexture(WARLORD_GRENDEL_TEXTURES.ceremonialBronze);
    const boneTex = loadSharedTexture(WARLORD_GRENDEL_TEXTURES.trophyBone);

    const obsidianPlate = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x262930,
      map: plateTex,
      roughness: 0.3,
      metalness: 0.86,
    }), { kind: 'alloy', repeat: [3, 3] });

    const warlordBronze = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xa17339,
      map: bronzeTex,
      roughness: 0.34,
      metalness: 0.82,
    }), { kind: 'alloy', repeat: [2, 2] });

    const darkSkin = new THREE.MeshStandardMaterial({
      color: 0x5c4f3d,
      map: boneTex,
      roughness: 0.64,
      metalness: 0.1,
    });

    const skullBone = new THREE.MeshStandardMaterial({
      color: 0xd6cbb8,
      map: boneTex,
      roughness: 0.56,
      metalness: 0.06,
    });

    const amberPlasma = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.5,
      roughness: 0.16,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'warlord-grendel-body';
    root.add(this.bodyGroup);

    // Torse massif de Seigneur de Guerre (stature colossale)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.18, 2.08, 8, 12), darkSkin);
    torso.position.set(0, 5.45, 0);
    this.bodyGroup.add(torso);

    const cuirass = new THREE.Mesh(new THREE.BoxGeometry(2.64, 2.08, 1.56), obsidianPlate);
    cuirass.position.set(0, 5.74, 0.08);
    this.bodyGroup.add(cuirass);

    const chestCrest = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.9, 0.36), warlordBronze);
    chestCrest.position.set(0, 6.0, 0.88);
    this.bodyGroup.add(chestCrest);

    const warBelt = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.32, 0.68, 10), warlordBronze);
    warBelt.position.set(0, 4.02, 0);
    this.bodyGroup.add(warBelt);

    // Trophées crâniens d'ères sur la ceinture et les épaulières
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.92, 10, 8), obsidianPlate);
      pauldron.position.set(side * 1.62, 6.62, 0.04);
      pauldron.scale.set(1.1, 0.78, 1.24);
      this.bodyGroup.add(pauldron);

      const pauldronSpike = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.05, 6), warlordBronze);
      pauldronSpike.position.set(side * 1.98, 7.28, 0.04);
      pauldronSpike.rotation.z = side * -0.45;
      this.bodyGroup.add(pauldronSpike);

      const beltSkull = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), skullBone);
      beltSkull.position.set(side * 0.72, 3.82, 1.12);
      this.bodyGroup.add(beltSkull);
    }

    // Manteau dorsal blindé en plaques cérémonielles
    const mantle = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.6, 0.24), obsidianPlate);
    mantle.position.set(0, 4.65, -0.96);
    mantle.rotation.x = 0.14;
    this.bodyGroup.add(mantle);

    // Point faible #2 : Canon Plasma Lourd d'Épaule à double chambre destructible
    this.heavyCannonGroup = new THREE.Group();
    this.heavyCannonGroup.name = 'warlord-heavy-cannon';
    this.heavyCannonGroup.position.set(-1.58, 7.62, 0.22);
    const cannonMount = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.96, 8), obsidianPlate);
    const cannonHousing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 1.78), warlordBronze);
    cannonHousing.position.set(0, 0.44, 0.55);
    const cannonBarrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.65, 8), obsidianPlate);
    cannonBarrelTop.rotation.x = Math.PI / 2;
    cannonBarrelTop.position.set(0, 0.58, 1.15);
    const cannonCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), amberPlasma);
    cannonCore.position.set(0, 0.46, 1.56);
    this.heavyCannonGroup.add(cannonMount, cannonHousing, cannonBarrelTop, cannonCore);
    this.bodyGroup.add(this.heavyCannonGroup);

    // Tête colossale + Dreadlocks blindées
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'warlord-grendel-head';
    this.headGroup.position.set(0, 7.68, 0.18);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), darkSkin);
    skull.scale.set(0.98, 1.14, 1.12);
    this.headGroup.add(skull);

    for (let d = 0; d < 10; d += 1) {
      const a = Math.PI * 0.62 + (d / 9) * Math.PI * 1.76;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 1.52, 4, 6), obsidianPlate);
      dread.position.set(Math.cos(a) * 0.72, -0.44, Math.sin(a) * 0.66 - 0.16);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Couronne de Guerre cornue (heaume-trophée Warlord) destructible
    this.warCrownGroup = new THREE.Group();
    this.warCrownGroup.name = 'warlord-war-crown';
    this.warCrownGroup.position.set(0, 0.1, 0.24);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 12, 10, -Math.PI / 2, Math.PI, 0.2, Math.PI * 0.76),
      warlordBronze,
    );
    helm.rotation.y = Math.PI / 2;
    const visorSlit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.12), amberPlasma);
    visorSlit.position.set(0, 0.16, 0.76);
    const browPlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.32), obsidianPlate);
    browPlate.position.set(0, 0.46, 0.64);
    this.warCrownGroup.add(helm, visorSlit, browPlate);
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.38, 6), skullBone);
      horn.position.set(side * 0.74, 0.92, 0.26);
      horn.rotation.z = side * -0.42;
      horn.rotation.x = 0.22;
      this.warCrownGroup.add(horn);
    }
    this.headGroup.add(this.warCrownGroup);

    // Bras + Grande Hache-Hallebarde énergétique (droit) + Gantelet de siège (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.56, 6.32, 0.08);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.3, 6, 8), darkSkin);
      upper.position.set(side * 0.1, -0.78, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.34, 0.6), obsidianPlate);
      gauntlet.position.set(side * 0.12, -2.08, 0.32);
      arm.add(upper, gauntlet);
      if (side > 0) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 6.2, 8), obsidianPlate);
        shaft.position.set(0.22, -2.25, 1.15);
        shaft.rotation.x = Math.PI / 2.25;
        const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 1.68), warlordBronze);
        axeHead.position.set(0.22, -1.7, 3.85);
        const axeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.48, 0.32), amberPlasma);
        axeEdge.position.set(0.22, -1.7, 4.74);
        arm.add(shaft, axeHead, axeEdge);
      } else {
        for (const bz of [-0.12, 0, 0.12]) {
          const siegeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 1.72), warlordBronze);
          siegeBlade.position.set(-0.18 + bz, -2.24, 1.24);
          arm.add(siegeBlade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes massives + Grèves blindées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.68, 3.84, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.62, 6, 10), darkSkin);
      thigh.position.set(0, -0.88, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.84, 0.74), obsidianPlate);
      greave.position.set(0, -2.52, 0.06);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 1.24), warlordBronze);
      foot.position.set(0, -3.6, 0.2);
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

  getWarCrownWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.warCrownGroup) return this.warCrownGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.8, 0.4));
  }

  getHeavyCannonWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.heavyCannonGroup) return this.heavyCannonGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.58, 7.62, 0.22));
  }

  getWeakPoints() {
    const pts = [];
    if (this.warCrownIntact) pts.push({ id: 'crown', label: 'Couronne de Guerre', position: this.getWarCrownWorldPosition(), radius: 1.75 });
    if (this.heavyCannonIntact) pts.push({ id: 'cannon', label: 'Canon Plasma Lourd', position: this.getHeavyCannonWorldPosition(), radius: 1.6 });
    return pts;
  }

  applyNet(duration = 3.0) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.2 });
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

    if (this.warCrownIntact) {
      const crownPos = this.getWarCrownWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crownPos, closest);
      if (closest.distanceTo(crownPos) <= 1.8 + radius) {
        return { part: 'crown', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.heavyCannonIntact) {
      const cannonPos = this.getHeavyCannonWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, cannonPos, closest);
      if (closest.distanceTo(cannonPos) <= 1.65 + radius) {
        return { part: 'cannon', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.9, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.0 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crownPos = this.getWarCrownWorldPosition();
      const cannonPos = this.getHeavyCannonWorldPosition();
      if (this.warCrownIntact && hitPosition.distanceTo(crownPos) <= 2.35) {
        dmg *= 1.38;
        this.warCrownHealth -= dmg;
        if (this.warCrownHealth <= 0) {
          this.warCrownIntact = false;
          if (this.warCrownGroup) this.warCrownGroup.visible = false;
          partBroken = 'crown';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.heavyCannonIntact && hitPosition.distanceTo(cannonPos) <= 2.2) {
        dmg *= 1.32;
        this.heavyCannonHealth -= dmg;
        if (this.heavyCannonHealth <= 0) {
          this.heavyCannonIntact = false;
          if (this.heavyCannonGroup) this.heavyCannonGroup.visible = false;
          partBroken = 'cannon';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 34.5;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnHeavyPlasmaSalvo(targetPos) {
    const origin = this.getHeavyCannonWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 92 : 76,
      damage: this.isEnraged ? 44 : 34,
      type: 'warlord_heavy_plasma',
      status: 'burn',
      lifetime: 2.8,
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
      const detectRange = playerCloaked ? (this.warCrownIntact ? 58 : 28) : 155;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 9.6) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 11.4) {
            attackSignal = {
              type: 'warlord_halberd_slam',
              damage: this.isEnraged ? 52 : 40,
              status: 'stagger',
              range: 11.6,
            };
            this.attackCooldown = this.isEnraged ? 1.25 : 1.72;
          } else if (dist <= 72 && this.heavyCannonIntact) {
            this.spawnHeavyPlasmaSalvo(playerPos);
            this.attackCooldown = this.isEnraged ? 1.9 : 2.65;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.6 : 6.4);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.38;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.3;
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
