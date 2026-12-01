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

export const TRACKER_BOSS_TEXTURES = Object.freeze({
  armorAlloy: '/assets/textures/yautja-alloy.webp',
  houndHide: '/assets/textures/hunting-hound-hide.webp',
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
 * Boss 3D #20 : Super Predator Tracker & Meute de Hell-Hounds (Predators 2010).
 * Bio-masque iconique à 2 défenses de sanglier géantes destructible +
 * 2 Molosses Hell-Hounds 3D hérissés d'épines en escorte destructible +
 * plasmacaster rotatif et lames de poignet. Hauteur nominale ~2,55 m (7,65 unités).
 */
export class TrackerBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('TrackerBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'tracker_predator';
    this.name = 'Tracker — Super Predator & Meute de Hell-Hounds';
    this.bossType = 'trackerPredator';
    this.nativeHighDetail = true;

    this.maxHealth = 2800;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.tusksMaskIntact = true;
    this.tusksMaskHealth = 580;
    this.houndPackIntact = true;
    this.houndPackHealth = 540;

    this.state = 'STALK';
    this.attackCooldown = 1.9;
    this.animClock = 0;
    this.moveSpeed = 24.5;
    this.colliderRadius = 5.3;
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
    root.name = 'boss:trackerPredator';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const alloyTex = loadSharedTexture(TRACKER_BOSS_TEXTURES.armorAlloy);
    const hideTex = loadSharedTexture(TRACKER_BOSS_TEXTURES.houndHide);

    const skinMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x3b2822,
      map: hideTex,
      roughness: 0.68,
      metalness: 0.12,
    }), { kind: 'organic', repeat: [2, 2] });

    const armorMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x393c40,
      map: alloyTex,
      roughness: 0.34,
      metalness: 0.84,
    }), { kind: 'metal', repeat: [3, 3] });

    const tuskMat = new THREE.MeshStandardMaterial({
      color: 0xdccbb0,
      roughness: 0.45,
      metalness: 0.12,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xd9e4ec,
      roughness: 0.15,
      metalness: 0.96,
    });

    const opticMat = new THREE.MeshStandardMaterial({
      color: 0xff3b22,
      emissive: 0xff1e00,
      emissiveIntensity: 1.9,
      roughness: 0.18,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'trackerBody';
    root.add(this.bodyGroup);

    // Torse & plastron blindé massif Super Predator
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.16, 2.25, 8, 16), skinMat);
    torso.position.set(0, 4.75, 0);
    torso.scale.set(1.14, 1.0, 0.88);
    this.bodyGroup.add(torso);

    const chestArmor = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.85, 1.48), armorMat);
    chestArmor.position.set(0, 5.15, 0.14);
    this.bodyGroup.add(chestArmor);

    // Plasmacaster rotatif d'épaule gauche (signature Tracker)
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.45, 8), armorMat);
    caster.rotation.x = Math.PI / 2;
    caster.position.set(-1.55, 6.28, 0.32);
    this.bodyGroup.add(caster);
    const casterLens = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), opticMat);
    casterLens.position.set(-1.55, 6.28, 1.06);
    this.bodyGroup.add(casterLens);

    // Tête + dreadlocks épaisses + Point faible #1 : Bio-masque à 2 défenses de sanglier géantes
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'trackerHead';
    this.headGroup.position.set(0, 6.72, 0.15);
    this.bodyGroup.add(this.headGroup);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), skinMat);
    skull.scale.set(0.95, 1.12, 1.05);
    this.headGroup.add(skull);

    for (let d = 0; d < 10; d += 1) {
      const a = -1.6 + (d / 9) * 3.2;
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.55, 6), skinMat);
      dread.position.set(Math.sin(a) * 0.72, -0.35, -0.35 - Math.cos(a) * 0.25);
      dread.rotation.z = Math.sin(a) * 0.3;
      this.headGroup.add(dread);
    }

    this.tusksMaskMesh = new THREE.Group();
    this.tusksMaskMesh.name = 'trackerTusksBiomask';
    const maskPlate = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.38, 0.72), armorMat);
    maskPlate.position.set(0, -0.02, 0.44);
    this.tusksMaskMesh.add(maskPlate);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.14), opticMat);
      eye.position.set(side * 0.28, 0.18, 0.8);
      this.tusksMaskMesh.add(eye);
      // Défense de sanglier géante recourbée (signature 1:1 Tracker Predators 2010)
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.48, 7), tuskMat);
      tusk.position.set(side * 0.62, -0.15, 0.92);
      tusk.rotation.set(0.88, side * 0.28, side * -0.52);
      this.tusksMaskMesh.add(tusk);
    }
    this.headGroup.add(this.tusksMaskMesh);

    // Bras musclés + double lame de poignet + sifflet/gantelet de meute
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.68, 5.72, 0);
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.72, 1.05), armorMat);
      pauldron.position.set(0, 0.15, 0);
      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.25, 6, 10), skinMat);
      upperArm.position.set(0, -0.82, 0.08);
      const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.35, 8), armorMat);
      gauntlet.position.set(0, -2.05, 0.22);
      arm.add(pauldron, upperArm, gauntlet);
      if (side === 1) {
        for (const offset of [-0.12, 0.12]) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 2.05), bladeMat);
          blade.position.set(offset, -2.55, 1.25);
          arm.add(blade);
        }
      }
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes puissantes + jambières blindées
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.78, 3.25, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.42, 6, 10), skinMat);
      thigh.position.set(0, -0.88, 0);
      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.65, 8), armorMat);
      greave.position.set(0, -2.28, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 1.22), armorMat);
      foot.position.set(0, -3.12, 0.2);
      leg.add(thigh, greave, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Ancrage strict au sol du corps principal
    root.updateMatrixWorld(true);
    const bodyBounds = getVisualBounds(this.bodyGroup);
    if (!bodyBounds.isEmpty() && Math.abs(bodyBounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bodyBounds.min.y;
    }

    // Point faible #2 : Meute de 2 Hell-Hounds 3D escorteurs (Predators 2010)
    this.houndPackGroup = new THREE.Group();
    this.houndPackGroup.name = 'trackerHellHoundPack';
    for (const side of [-1, 1]) {
      const hound = new THREE.Group();
      hound.name = `trackerHellHound_${side < 0 ? 'L' : 'R'}`;
      hound.position.set(side * 3.85, 1.45, 1.85);
      const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 1.4, 6, 10), skinMat);
      hBody.rotation.x = Math.PI / 2;
      const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.56, 0.92), skinMat);
      hHead.position.set(0, 0.25, 1.15);
      hound.add(hBody, hHead);
      for (let s = 0; s < 4; s += 1) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 5), tuskMat);
        spike.position.set(0, 0.88, 0.55 - s * 0.42);
        spike.rotation.x = -0.32;
        hound.add(spike);
      }
      for (const legSide of [-1, 1]) {
        for (const z of [-0.65, 0.65]) {
          const hLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 1.35, 6), skinMat);
          hLeg.position.set(legSide * 0.45, -0.78, z);
          hound.add(hLeg);
        }
      }
      this.houndPackGroup.add(hound);
    }
    root.add(this.houndPackGroup);
    root.updateMatrixWorld(true);
    return root;
  }

  getMaskWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.tusksMaskMesh) return this.tusksMaskMesh.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 6.7, 0.6));
  }

  getHoundPackWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.houndPackGroup) {
      return target.set(3.85, 1.6, 1.85).applyMatrix4(this.houndPackGroup.matrixWorld);
    }
    return target.copy(this.position).add(new THREE.Vector3(3.8, 1.6, 1.8));
  }

  getWeakPoints() {
    const pts = [];
    if (this.tusksMaskIntact) pts.push({ id: 'mask', label: 'Masque à défenses', position: this.getMaskWorldPosition(), radius: 1.55 });
    if (this.houndPackIntact) pts.push({ id: 'hounds', label: 'Meute Hell-Hounds', position: this.getHoundPackWorldPosition(), radius: 2.2 });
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
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.25 });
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

    if (this.tusksMaskIntact) {
      const maskPos = this.getMaskWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, maskPos, closest);
      if (closest.distanceTo(maskPos) <= 1.65 + radius) {
        return { part: 'mask', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.houndPackIntact) {
      const houndPos = this.getHoundPackWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, houndPos, closest);
      if (closest.distanceTo(houndPos) <= 2.3 + radius) {
        return { part: 'hounds', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.4, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.85 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const maskPos = this.getMaskWorldPosition();
      const houndPos = this.getHoundPackWorldPosition();
      if (this.tusksMaskIntact && hitPosition.distanceTo(maskPos) <= 2.2) {
        dmg *= 1.35;
        this.tusksMaskHealth -= dmg;
        if (this.tusksMaskHealth <= 0) {
          this.tusksMaskIntact = false;
          if (this.tusksMaskMesh) this.tusksMaskMesh.visible = false;
          partBroken = 'mask';
          audioSynth.playExplosion?.();
        }
      } else if (this.houndPackIntact && hitPosition.distanceTo(houndPos) <= 2.8) {
        dmg *= 1.25;
        this.houndPackHealth -= dmg;
        if (this.houndPackHealth <= 0) {
          this.houndPackIntact = false;
          if (this.houndPackGroup) this.houndPackGroup.visible = false;
          partBroken = 'hounds';
          audioSynth.playExplosion?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 30.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPlasmaProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  fireRotaryPlasma(targetPos) {
    const origin = this.position.clone().add(new THREE.Vector3(0, 6.2, 0));
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.2, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.plasmaProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 82 : 68,
      damage: this.isEnraged ? 28 : 22,
      type: 'tracker_plasma',
      lifetime: 2.8,
    });
    audioSynth.playPlasmacasterBlast?.();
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

    if (this.houndPackGroup && this.houndPackIntact) {
      this.houndPackGroup.rotation.y = Math.sin(this.animClock * 1.45) * 0.42;
      this.houndPackGroup.children.forEach((hound, idx) => {
        hound.position.y = 1.45 + Math.abs(Math.sin(this.animClock * 5.2 + idx * Math.PI)) * 0.42;
      });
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
      const detectRange = playerCloaked ? (this.tusksMaskIntact || this.houndPackIntact ? 48 : 22) : 135;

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
          if (dist <= 10.5) {
            attackSignal = {
              type: this.houndPackIntact ? 'hound_pack_maul' : 'wristblade_cleave',
              damage: this.isEnraged ? 38 : 28,
              status: this.houndPackIntact ? 'bleed' : null,
              range: 10.5,
            };
            this.attackCooldown = this.isEnraged ? 1.3 : 1.75;
          } else if (dist <= 58) {
            this.fireRotaryPlasma(playerPos);
            this.attackCooldown = this.isEnraged ? 1.9 : 2.6;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.5 : 6.2);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.42;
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
