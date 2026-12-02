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

export const SCAR_PREDATOR_TEXTURES = Object.freeze({
  avpSilverAlloy: '/assets/textures/yautja-alloy.webp',
  leatherNet: '/assets/textures/yautja-leather-net.webp',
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
 * Boss 3D #33 : Scar Predator — Jeune Sang Initié de Bouvetøya (AVP 2004).
 * Armure lourde argentée de la pyramide de Bouvetøya, bio-masque marqué au sang acide
 * du glyphe d'initié destructible (scarMaskIntact), canon plasma rituel d'épaule destructible
 * (ritualCasterIntact), Shuriken 6 lames déployé et Combi-Stick daktari.
 */
export class ScarPredatorBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('ScarPredatorBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'scar_young_blood';
    this.name = 'Scar Predator — Jeune Sang Initié de Bouvetøya (AVP 2004)';
    this.bossType = 'scarPredator';
    this.nativeHighDetail = true;

    this.maxHealth = 3820;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.scarMaskIntact = true;
    this.scarMaskHealth = 740;
    this.ritualCasterIntact = true;
    this.ritualCasterHealth = 680;

    this.state = 'STALK';
    this.attackCooldown = 1.45;
    this.animClock = 0;
    this.moveSpeed = 32.5;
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
    root.name = 'boss:scarPredator';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const silverTex = loadSharedTexture(SCAR_PREDATOR_TEXTURES.avpSilverAlloy);
    const netTex = loadSharedTexture(SCAR_PREDATOR_TEXTURES.leatherNet);
    const skinTex = loadSharedTexture(SCAR_PREDATOR_TEXTURES.hunterSkin);

    const heavySilver = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x8b95a0,
      map: silverTex,
      roughness: 0.28,
      metalness: 0.86,
    }), { kind: 'alloy', repeat: [3, 3] });

    const darkIron = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x262d36,
      map: netTex,
      roughness: 0.42,
      metalness: 0.72,
    }), { kind: 'alloy', repeat: [2, 2] });

    const hunterSkin = new THREE.MeshStandardMaterial({
      color: 0x8f8365,
      map: skinTex,
      roughness: 0.6,
      metalness: 0.08,
    });

    const acidGlyph = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x65a30d,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });

    const plasmaBlue = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.5,
      roughness: 0.16,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'scar-predator-body';
    root.add(this.bodyGroup);

    // Torse puissant d'AVP 2004 + plastron argenté massif + bandoulière cérémonielle
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.98, 1.9, 8, 12), hunterSkin);
    torso.position.set(0, 5.04, 0);
    this.bodyGroup.add(torso);

    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.82, 1.36), heavySilver);
    chestArmor.position.set(0, 5.36, 0.06);
    this.bodyGroup.add(chestArmor);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.08, 0.6, 10), darkIron);
    belt.position.set(0, 3.74, 0);
    this.bodyGroup.add(belt);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 8), heavySilver);
      pauldron.position.set(side * 1.34, 6.1, 0.04);
      pauldron.scale.set(1.06, 0.76, 1.2);
      this.bodyGroup.add(pauldron);
    }

    // Point faible #2 : Canon Plasma Rituel d'Épaule (chambre de Bouvetøya) destructible
    this.ritualCasterGroup = new THREE.Group();
    this.ritualCasterGroup.name = 'scar-ritual-caster';
    this.ritualCasterGroup.position.set(-1.32, 6.92, 0.22);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.82, 8), darkIron);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.5), heavySilver);
    barrel.position.set(0, 0.36, 0.48);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), plasmaBlue);
    core.position.set(0, 0.36, 1.26);
    this.ritualCasterGroup.add(mount, barrel, core);
    this.bodyGroup.add(this.ritualCasterGroup);

    // Tête + Marque du Sang sur le front + Dreadlocks
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'scar-predator-head';
    this.headGroup.position.set(0, 7.04, 0.14);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), hunterSkin);
    skull.scale.set(0.95, 1.12, 1.08);
    this.headGroup.add(skull);

    const foreheadMark = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.08), acidGlyph);
    foreheadMark.position.set(0, 0.32, 0.66);
    this.headGroup.add(foreheadMark);

    for (let d = 0; d < 8; d += 1) {
      const a = Math.PI * 0.64 + (d / 7) * Math.PI * 1.72;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 1.32, 4, 6), darkIron);
      dread.position.set(Math.cos(a) * 0.64, -0.36, Math.sin(a) * 0.58 - 0.14);
      this.headGroup.add(dread);
    }

    // Point faible #1 : Bio-Masque argenté marqué du glyphe d'initié à l'acide destructible
    this.scarMaskGroup = new THREE.Group();
    this.scarMaskGroup.name = 'scar-blooded-mask';
    this.scarMaskGroup.position.set(0, 0.06, 0.24);
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 12, 10, -Math.PI / 2, Math.PI, 0.24, Math.PI * 0.72),
      heavySilver,
    );
    helm.rotation.y = Math.PI / 2;
    const glyphVert = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.12), acidGlyph);
    glyphVert.position.set(0, 0.38, 0.66);
    const glyphCross = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.12), acidGlyph);
    glyphCross.position.set(0, 0.36, 0.66);
    const visorL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.1), plasmaBlue);
    visorL.position.set(-0.22, 0.16, 0.7);
    const visorR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.1), plasmaBlue);
    visorR.position.set(0.22, 0.16, 0.7);
    this.scarMaskGroup.add(helm, glyphVert, glyphCross, visorL, visorR);
    this.headGroup.add(this.scarMaskGroup);

    // Bras + Combi-Stick cérémoniel (droit) + Shuriken 6 lames déployé (gauche)
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.3, 5.84, 0.06);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.16, 6, 8), hunterSkin);
      upper.position.set(side * 0.08, -0.7, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.18, 0.5), heavySilver);
      gauntlet.position.set(side * 0.1, -1.88, 0.28);
      arm.add(upper, gauntlet);
      if (side > 0) {
        const combiStick = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 5.6, 8), heavySilver);
        combiStick.position.set(0.18, -2.1, 1.0);
        combiStick.rotation.x = Math.PI / 2.2;
        const tipF = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 6), plasmaBlue);
        tipF.position.set(0.18, -1.68, 3.85);
        tipF.rotation.x = Math.PI / 2;
        arm.add(combiStick, tipF);
      } else {
        // Shuriken 6 lames cérémoniel déployé de Scar
        const hubDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 10), darkIron);
        hubDisc.position.set(-0.18, -2.05, 1.02);
        arm.add(hubDisc);
        for (let b = 0; b < 6; b += 1) {
          const ang = (b / 6) * Math.PI * 2;
          const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.78), heavySilver);
          sBlade.position.set(-0.18 + Math.sin(ang) * 0.58, -2.05, 1.02 + Math.cos(ang) * 0.58);
          sBlade.rotation.y = ang;
          arm.add(sBlade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes + Grèves argentées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.56, 3.6, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.5, 6, 10), hunterSkin);
      thigh.position.set(0, -0.84, 0.08);
      const greave = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.7, 0.64), heavySilver);
      greave.position.set(0, -2.36, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 1.08), darkIron);
      foot.position.set(0, -3.38, 0.18);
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

  getScarMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.scarMaskGroup) return this.scarMaskGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.1, 0.4));
  }

  getRitualCasterWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.ritualCasterGroup) return this.ritualCasterGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(-1.32, 6.92, 0.22));
  }

  getWeakPoints() {
    const pts = [];
    if (this.scarMaskIntact) pts.push({ id: 'mask', label: 'Bio-Masque Marqué Scar', position: this.getScarMaskWorldPosition(), radius: 1.55 });
    if (this.ritualCasterIntact) pts.push({ id: 'caster', label: 'Canon Plasma Rituel', position: this.getRitualCasterWorldPosition(), radius: 1.45 });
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

    if (this.scarMaskIntact) {
      const maskPos = this.getScarMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.6 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.ritualCasterIntact) {
      const casterPos = this.getRitualCasterWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, casterPos, closest);
      if (closest.distanceTo(casterPos) <= 1.5 + radius) {
        return { part: 'caster', hitPosition: closest.clone(), weakpoint: true };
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
      const maskPos = this.getScarMaskWorldPosition();
      const casterPos = this.getRitualCasterWorldPosition();
      if (this.scarMaskIntact && hitPosition.distanceTo(maskPos) <= 2.15) {
        dmg *= 1.35;
        this.scarMaskHealth -= dmg;
        if (this.scarMaskHealth <= 0) {
          this.scarMaskIntact = false;
          if (this.scarMaskGroup) this.scarMaskGroup.visible = false;
          partBroken = 'mask';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.ritualCasterIntact && hitPosition.distanceTo(casterPos) <= 2.05) {
        dmg *= 1.3;
        this.ritualCasterHealth -= dmg;
        if (this.ritualCasterHealth <= 0) {
          this.ritualCasterIntact = false;
          if (this.ritualCasterGroup) this.ritualCasterGroup.visible = false;
          partBroken = 'caster';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 38.4;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnRitualPlasmaBolt(targetPos) {
    const origin = this.getRitualCasterWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 96 : 80,
      damage: this.isEnraged ? 38 : 28,
      type: 'scar_ritual_plasma',
      status: 'shock',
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
      const detectRange = playerCloaked ? (this.scarMaskIntact ? 56 : 26) : 148;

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
          if (dist <= 10.6) {
            attackSignal = {
              type: 'scar_shuriken_combistick_combo',
              damage: this.isEnraged ? 47 : 36,
              status: 'bleed',
              range: 10.8,
            };
            this.attackCooldown = this.isEnraged ? 1.1 : 1.5;
          } else if (dist <= 68 && this.ritualCasterIntact) {
            this.spawnRitualPlasmaBolt(playerPos);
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
