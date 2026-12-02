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

export const DACHANDE_BOSS_TEXTURES = Object.freeze({
  clanBronze: '/assets/textures/yautja-alloy.webp',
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
 * Boss 3D #26 : Dachande « Broken Tusk » — Chef de Clan Yautja de Ryushi (AVP: Prey 1990).
 * Vétéran honoré portant le bio-masque marqué au sang acide du clan Broken Tusk (destructible),
 * défense mandibulaire supérieure gauche brisée visible sous le masque, armure bronze-acier,
 * canon plasma d'épaule destructible et Combi-Stick cérémoniel.
 */
export class DachandeBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('DachandeBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'dachande_broken_tusk';
    this.name = 'Dachande « Broken Tusk » — Chef de Clan de Ryushi';
    this.bossType = 'dachandeBrokenTusk';
    this.nativeHighDetail = true;

    this.maxHealth = 3500;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.markedMaskIntact = true;
    this.markedMaskHealth = 680;
    this.plasmaCasterIntact = true;
    this.plasmaCasterHealth = 620;

    this.state = 'STALK';
    this.attackCooldown = 1.55;
    this.animClock = 0;
    this.moveSpeed = 30.0;
    this.colliderRadius = 5.1;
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
    root.name = 'boss:dachandeBrokenTusk';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const alloyTex = loadSharedTexture(DACHANDE_BOSS_TEXTURES.clanBronze);
    const skinTex = loadSharedTexture(DACHANDE_BOSS_TEXTURES.hunterSkin);

    const bronzeArmor = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x8f6b3a,
      map: alloyTex,
      roughness: 0.34,
      metalness: 0.78,
    }), { kind: 'alloy', repeat: [3, 3] });

    const darkSteel = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x2c333c,
      roughness: 0.4,
      metalness: 0.72,
    }), { kind: 'alloy', repeat: [2, 2] });

    const hunterSkin = new THREE.MeshStandardMaterial({
      color: 0x9b8967,
      map: skinTex,
      roughness: 0.62,
      metalness: 0.08,
    });

    const acidBloodMark = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x65a30d,
      emissiveIntensity: 1.3,
      roughness: 0.2,
    });

    const plasmaBlue = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.5,
      roughness: 0.16,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'dachande-body';
    root.add(this.bodyGroup);

    // Torse athlétique + cuirasse clanique bronze & filet thermique
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.96, 1.85, 8, 12), hunterSkin);
    torso.position.set(0, 4.95, 0);
    this.bodyGroup.add(torso);

    const cuirass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.72, 1.24), bronzeArmor);
    cuirass.position.set(0, 5.25, 0.06);
    this.bodyGroup.add(cuirass);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.04, 0.56, 10), darkSteel);
    belt.position.set(0, 3.68, 0);
    this.bodyGroup.add(belt);

    // Épaulières cérémonielles
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), bronzeArmor);
      pauldron.position.set(side * 1.28, 6.02, 0.04);
      pauldron.scale.set(1.0, 0.72, 1.15);
      this.bodyGroup.add(pauldron);
    }

    // Point faible #2 : Canon Plasma d'Épaule (gauche) destructible
    this.plasmaCasterGroup = new THREE.Group();
    this.plasmaCasterGroup.name = 'dachande-plasma-caster';
    this.plasmaCasterGroup.position.set(-1.26, 6.82, 0.18);
    const casterMount = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.78, 8), darkSteel);
    const casterBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 1.38), bronzeArmor);
    casterBarrel.position.set(0, 0.36, 0.42);
    const casterLens = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), plasmaBlue);
    casterLens.position.set(0, 0.36, 1.14);
    this.plasmaCasterGroup.add(casterMount, casterBarrel, casterLens);
    this.bodyGroup.add(this.plasmaCasterGroup);

    // Tête + Défense supérieure gauche BRISÉE + Dreadlocks perlées
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'dachande-head';
    this.headGroup.position.set(0, 6.9, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 10), hunterSkin);
    skull.scale.set(0.95, 1.12, 1.08);
    this.headGroup.add(skull);

    // 4 mandibules dont la supérieure gauche volontairement tronquée (Broken Tusk !)
    const tuskSpecs = [
      [-0.36, 0.06, 0.56, 0.24], // Défense brisée (courte !)
      [0.36, 0.06, 0.56, 0.54],
      [-0.32, -0.26, 0.54, 0.48],
      [0.32, -0.26, 0.54, 0.48],
    ];
    for (const [x, y, z, len] of tuskSpecs) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.09, len, 6), hunterSkin);
      tusk.position.set(x, y, z + len * 0.35);
      tusk.rotation.x = Math.PI / 2;
      this.headGroup.add(tusk);
    }

    // Dreadlocks perlées
    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.65 + (d / 7) * Math.PI * 1.7;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 1.25, 4, 6), darkSteel);
      dread.position.set(Math.cos(a) * 0.62, -0.35, Math.sin(a) * 0.58 - 0.15);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque Marqué au Sang Acide (Marque Broken Tusk / Machiko)
    this.markedMaskGroup = new THREE.Group();
    this.markedMaskGroup.name = 'dachande-marked-biomask';
    this.markedMaskGroup.position.set(0, 0.05, 0.24);
    const maskPlate = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10, -Math.PI / 2, Math.PI, 0.25, Math.PI * 0.72), bronzeArmor);
    maskPlate.rotation.y = Math.PI / 2;
    // Glyphe sacré au sang acide gravé sur le front du bio-masque
    const acidMarkV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.08), acidBloodMark);
    acidMarkV.position.set(0, 0.24, 0.7);
    const acidMarkH = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.08), acidBloodMark);
    acidMarkH.position.set(0, 0.24, 0.7);
    // Viseur laser triangulaire
    const laserPod = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), plasmaBlue);
    laserPod.position.set(-0.34, 0.22, 0.62);
    this.markedMaskGroup.add(maskPlate, acidMarkV, acidMarkH, laserPod);
    this.headGroup.add(this.markedMaskGroup);

    // Bras + Combi-Stick cérémoniel (main droite) + Lames de poignet gravées (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.26, 5.75, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.15, 6, 8), hunterSkin);
      upper.position.set(side * 0.08, -0.68, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.12, 0.46), bronzeArmor);
      gauntlet.position.set(side * 0.1, -1.85, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        // Combi-Stick cérémoniel de Dachande
        const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 8), darkSteel);
        staff.position.set(0.14, -2.15, 0.95);
        staff.rotation.x = Math.PI / 2.2;
        const tipA = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 6), bronzeArmor);
        tipA.position.set(0.14, -1.8, 3.65);
        tipA.rotation.x = Math.PI / 2.2;
        arm.add(staff, tipA);
      } else {
        // Doubles lames de poignet
        for (const bz of [-0.08, 0.08]) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 1.35), darkSteel);
          blade.position.set(-0.14 + bz, -2.05, 1.05);
          arm.add(blade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves blindées bronze
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.56, 3.55, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.48, 6, 10), hunterSkin);
      thigh.position.set(0, -0.82, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.68, 0.62), bronzeArmor);
      greave.position.set(0, -2.32, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 1.05), darkSteel);
      foot.position.set(0, -3.32, 0.18);
      leg.add(thigh, greave, foot);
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

  getMarkedMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.markedMaskGroup) return this.markedMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.95, 0.4));
  }

  getPlasmaCasterWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.plasmaCasterGroup) return this.plasmaCasterGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.26, 6.82, 0.18));
  }

  getWeakPoints() {
    const pts = [];
    if (this.markedMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque marqué au sang acide', position: this.getMarkedMaskWorldPosition(), radius: 1.55 });
    if (this.plasmaCasterIntact) pts.push({ id: 'caster', label: "Canon plasma d'épaule", position: this.getPlasmaCasterWorldPosition(), radius: 1.45 });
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

    if (this.markedMaskIntact) {
      const maskPos = this.getMarkedMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.6 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.plasmaCasterIntact) {
      const casterPos = this.getPlasmaCasterWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, casterPos, closest);
      if (closest.distanceTo(casterPos) <= 1.5 + radius) {
        return { part: 'caster', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.4, 0));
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
      const maskPos = this.getMarkedMaskWorldPosition();
      const casterPos = this.getPlasmaCasterWorldPosition();
      if (this.markedMaskIntact && hitPosition.distanceTo(maskPos) <= 2.15) {
        dmg *= 1.35;
        this.markedMaskHealth -= dmg;
        if (this.markedMaskHealth <= 0) {
          this.markedMaskIntact = false;
          if (this.markedMaskGroup) this.markedMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.plasmaCasterIntact && hitPosition.distanceTo(casterPos) <= 2.05) {
        dmg *= 1.3;
        this.plasmaCasterHealth -= dmg;
        if (this.plasmaCasterHealth <= 0) {
          this.plasmaCasterIntact = false;
          if (this.plasmaCasterGroup) this.plasmaCasterGroup.visible = false;
          partBroken = 'caster';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 36.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnPlasmaBolt(targetPos) {
    const origin = this.getPlasmaCasterWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 92 : 76,
      damage: this.isEnraged ? 34 : 26,
      type: 'dachande_plasma_bolt',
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
      const detectRange = playerCloaked ? (this.markedMaskIntact ? 52 : 26) : 142;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 8.6) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 10.2) {
            attackSignal = {
              type: 'dachande_combistick_thrust',
              damage: this.isEnraged ? 44 : 34,
              status: 'bleed',
              range: 10.5,
            };
            this.attackCooldown = this.isEnraged ? 1.15 : 1.55;
          } else if (dist <= 62 && this.plasmaCasterIntact) {
            this.spawnPlasmaBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.85 : 2.55;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 9.6 : 7.2);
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
