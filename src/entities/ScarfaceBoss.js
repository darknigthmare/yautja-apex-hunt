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

export const SCARFACE_BOSS_TEXTURES = Object.freeze({
  darkBladeAlloy: '/assets/textures/yautja-alloy.webp',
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
 * Boss 3D #28 : Scarface — Proscrit du Clan Dark Blade (Predator: Concrete Jungle 2005).
 * Chasseur borgne balafré (œil gauche crevé visible sous le masque), bio-masque
 * Dark Blade en acier daktari destructible, canon plasma d'épaule destructible,
 * et glaive cérémoniel Maul à double lame énergétique.
 */
export class ScarfaceBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('ScarfaceBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'scarface_neonopolis';
    this.name = 'Scarface — Proscrit du Clan Dark Blade (Neonopolis)';
    this.bossType = 'scarfacePredator';
    this.nativeHighDetail = true;

    this.maxHealth = 3650;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.darkBladeMaskIntact = true;
    this.darkBladeMaskHealth = 700;
    this.shoulderCasterIntact = true;
    this.shoulderCasterHealth = 640;

    this.state = 'STALK';
    this.attackCooldown = 1.5;
    this.animClock = 0;
    this.moveSpeed = 31.0;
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
    root.name = 'boss:scarfacePredator';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const alloyTex = loadSharedTexture(SCARFACE_BOSS_TEXTURES.darkBladeAlloy);
    const skinTex = loadSharedTexture(SCARFACE_BOSS_TEXTURES.scarredSkin);

    const daktariSteel = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x3b4d5e,
      map: alloyTex,
      roughness: 0.28,
      metalness: 0.84,
    }), { kind: 'alloy', repeat: [3, 3] });

    const darkObsidian = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x1b222c,
      roughness: 0.36,
      metalness: 0.74,
    }), { kind: 'alloy', repeat: [2, 2] });

    const hunterSkin = new THREE.MeshStandardMaterial({
      color: 0x8e866a,
      map: skinTex,
      roughness: 0.6,
      metalness: 0.08,
    });

    const scarRed = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0x450a0a,
      emissiveIntensity: 0.5,
      roughness: 0.52,
    });

    const neonPlasma = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xd946ef,
      emissiveIntensity: 1.45,
      roughness: 0.16,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'scarface-body';
    root.add(this.bodyGroup);

    // Torse athlétique + armure lourde Dark Blade
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.96, 1.86, 8, 12), hunterSkin);
    torso.position.set(0, 4.98, 0);
    this.bodyGroup.add(torso);

    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.76, 1.28), daktariSteel);
    chestArmor.position.set(0, 5.28, 0.06);
    this.bodyGroup.add(chestArmor);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.06, 0.58, 10), darkObsidian);
    belt.position.set(0, 3.7, 0);
    this.bodyGroup.add(belt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), daktariSteel);
      pauldron.position.set(side * 1.3, 6.04, 0.04);
      pauldron.scale.set(1.0, 0.74, 1.16);
      this.bodyGroup.add(pauldron);
    }

    // Point faible #2 : Canon Plasma d'Épaule Dark Blade destructible
    this.shoulderCasterGroup = new THREE.Group();
    this.shoulderCasterGroup.name = 'scarface-shoulder-caster';
    this.shoulderCasterGroup.position.set(-1.28, 6.86, 0.2);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.8, 8), darkObsidian);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 1.44), daktariSteel);
    barrel.position.set(0, 0.36, 0.46);
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), neonPlasma);
    emitter.position.set(0, 0.36, 1.22);
    this.shoulderCasterGroup.add(mount, barrel, emitter);
    this.bodyGroup.add(this.shoulderCasterGroup);

    // Tête balafrée (œil gauche crevé + cicatrice oblique 1930) + Dreadlocks
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'scarface-head';
    this.headGroup.position.set(0, 6.95, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 10), hunterSkin);
    skull.scale.set(0.95, 1.12, 1.08);
    this.headGroup.add(skull);

    // Balafre faciale oblique & orbite gauche crevée (signature Scarface)
    const scarSlash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 0.08), scarRed);
    scarSlash.position.set(-0.24, 0.14, 0.66);
    scarSlash.rotation.z = 0.28;
    this.headGroup.add(scarSlash);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.65 + (d / 7) * Math.PI * 1.7;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 1.28, 4, 6), darkObsidian);
      dread.position.set(Math.cos(a) * 0.62, -0.35, Math.sin(a) * 0.58 - 0.15);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque Dark Blade à viseur plasma destructible
    this.darkBladeMaskGroup = new THREE.Group();
    this.darkBladeMaskGroup.name = 'scarface-dark-blade-mask';
    this.darkBladeMaskGroup.position.set(0, 0.05, 0.24);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.74, 12, 10, -Math.PI / 2, Math.PI, 0.24, Math.PI * 0.72), daktariSteel);
    helm.rotation.y = Math.PI / 2;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.3), darkObsidian);
    ridge.position.set(0, 0.34, 0.62);
    const visorBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.1), neonPlasma);
    visorBar.position.set(0, 0.18, 0.68);
    this.darkBladeMaskGroup.add(helm, ridge, visorBar);
    this.headGroup.add(this.darkBladeMaskGroup);

    // Bras + Glaive cérémoniel Maul à double lame (droit) + Poignet-Lames (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.28, 5.78, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.15, 6, 8), hunterSkin);
      upper.position.set(side * 0.08, -0.68, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.14, 0.48), daktariSteel);
      gauntlet.position.set(side * 0.1, -1.85, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        // Glaive Maul à double lame énergétique de Concrete Jungle
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.2, 8), darkObsidian);
        shaft.position.set(0.16, -2.1, 0.95);
        shaft.rotation.x = Math.PI / 2.2;
        const maulBladeF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.5), neonPlasma);
        maulBladeF.position.set(0.16, -1.72, 3.65);
        const maulBladeB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.1), daktariSteel);
        maulBladeB.position.set(0.16, -2.42, -1.55);
        arm.add(shaft, maulBladeF, maulBladeB);
      } else {
        for (const bz of [-0.08, 0.08]) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 1.45), daktariSteel);
          blade.position.set(-0.14 + bz, -2.05, 1.1);
          arm.add(blade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves blindées Dark Blade
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.56, 3.55, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.48, 6, 10), hunterSkin);
      thigh.position.set(0, -0.82, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.68, 0.62), daktariSteel);
      greave.position.set(0, -2.32, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 1.06), darkObsidian);
      foot.position.set(0, -3.32, 0.18);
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

  getDarkBladeMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.darkBladeMaskGroup) return this.darkBladeMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.0, 0.4));
  }

  getShoulderCasterWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.shoulderCasterGroup) return this.shoulderCasterGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.28, 6.86, 0.2));
  }

  getWeakPoints() {
    const pts = [];
    if (this.darkBladeMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Dark Blade', position: this.getDarkBladeMaskWorldPosition(), radius: 1.55 });
    if (this.shoulderCasterIntact) pts.push({ id: 'caster', label: "Canon plasma d'épaule", position: this.getShoulderCasterWorldPosition(), radius: 1.45 });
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

    if (this.darkBladeMaskIntact) {
      const maskPos = this.getDarkBladeMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.6 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.shoulderCasterIntact) {
      const casterPos = this.getShoulderCasterWorldPosition();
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
      const maskPos = this.getDarkBladeMaskWorldPosition();
      const casterPos = this.getShoulderCasterWorldPosition();
      if (this.darkBladeMaskIntact && hitPosition.distanceTo(maskPos) <= 2.15) {
        dmg *= 1.35;
        this.darkBladeMaskHealth -= dmg;
        if (this.darkBladeMaskHealth <= 0) {
          this.darkBladeMaskIntact = false;
          if (this.darkBladeMaskGroup) this.darkBladeMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.shoulderCasterIntact && hitPosition.distanceTo(casterPos) <= 2.05) {
        dmg *= 1.3;
        this.shoulderCasterHealth -= dmg;
        if (this.shoulderCasterHealth <= 0) {
          this.shoulderCasterIntact = false;
          if (this.shoulderCasterGroup) this.shoulderCasterGroup.visible = false;
          partBroken = 'caster';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 37.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnPlasmaBolt(targetPos) {
    const origin = this.getShoulderCasterWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xe879f9 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 94 : 78,
      damage: this.isEnraged ? 36 : 27,
      type: 'scarface_plasma_bolt',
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
      const detectRange = playerCloaked ? (this.darkBladeMaskIntact ? 54 : 26) : 144;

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
          if (dist <= 10.4) {
            attackSignal = {
              type: 'scarface_maul_glaive_cleave',
              damage: this.isEnraged ? 46 : 35,
              status: 'bleed',
              range: 10.6,
            };
            this.attackCooldown = this.isEnraged ? 1.12 : 1.52;
          } else if (dist <= 64 && this.shoulderCasterIntact) {
            this.spawnPlasmaBolt(playerPos);
            this.attackCooldown = this.isEnraged ? 1.8 : 2.5;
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
