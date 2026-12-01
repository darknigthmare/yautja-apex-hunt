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

export const FALCONER_BOSS_TEXTURES = Object.freeze({
  armorAlloy: '/assets/textures/yautja-alloy.webp',
  skinLeather: '/assets/textures/yautja-leather-net.webp',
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
 * Boss 3D #18 : Super Predator Falconer (Predators 2010 — Duel d'honneur à la lame).
 * Bio-masque anguleux destructible + Lame unique allongée au poignet droit +
 * Drone Faucon 3D en orbite destructible qui marque et harcèle le joueur.
 * Hauteur nominale ~2,45 m (7,35 unités).
 */
export class FalconerBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('FalconerBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'falconer_predator';
    this.name = 'Falconer — Super Predator au Drone Faucon';
    this.bossType = 'falconerPredator';
    this.nativeHighDetail = true;

    this.maxHealth = 2650;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.maskIntact = true;
    this.maskHealth = 520;
    this.falconDroneIntact = true;
    this.falconDroneHealth = 480;

    this.position = new THREE.Vector3(0, 0, -240);
    this.velocity = new THREE.Vector3();
    this.colliderRadius = 5.1;
    this.moveSpeed = 15.8;

    this.aiState = 'duel_circle';
    this.attackCooldown = 1.8;
    this.animTime = 0;
    this.droneOrbitAngle = 0;
    this.projectiles = [];
    this.pendingDamage = 0;
    this.pendingDamageType = 'generic';
    this.disposed = false;

    this.thermalMaterial = ShaderManager.createThermalMaterial(0.9);
    this.mesh = this.buildMesh();
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
    captureBaseMaterials(this.mesh);
  }

  buildMesh() {
    const root = new THREE.Group();
    root.name = 'boss-falconer-predator';
    root.userData.nativeHighDetail = true;
    root.userData.silhouette = 'falconer_super_predator';

    const alloyTex = loadSharedTexture(FALCONER_BOSS_TEXTURES.armorAlloy);
    const skinTex = loadSharedTexture(FALCONER_BOSS_TEXTURES.skinLeather);

    const skinMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x5c362c,
      map: skinTex,
      roughness: 0.68,
      metalness: 0.08,
    }), { kind: 'skin', repeat: [2, 2], normalStrength: 0.34, roughnessStrength: 0.3 });

    const armorMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x3b444d,
      map: alloyTex,
      roughness: 0.34,
      metalness: 0.84,
    }), { kind: 'metal', repeat: [2, 2], normalStrength: 0.34, roughnessStrength: 0.32 });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x8a643c,
      map: alloyTex,
      roughness: 0.38,
      metalness: 0.78,
    });

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe6ef,
      roughness: 0.16,
      metalness: 0.96,
    });

    const opticMat = new THREE.MeshStandardMaterial({
      color: 0xff2a1a,
      emissive: 0xff1100,
      emissiveIntensity: 1.85,
      roughness: 0.18,
    });

    const body = new THREE.Group();
    body.name = 'falconerBody';
    root.add(body);

    // Jambes blindées posées à y = 0
    for (const side of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.38, 1.35), armorMat);
      foot.position.set(side * 0.88, 0.19, 0.22);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.45, 6, 10), armorMat);
      shin.position.set(side * 0.88, 1.35, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.5, 6, 10), skinMat);
      thigh.position.set(side * 0.84, 2.85, 0.05);
      body.add(foot, shin, thigh);
    }

    // Bassin & torse athlétique Super Predator (asymétrique, sans canon d'épaule)
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.95, 1.05), bronzeMat);
    pelvis.position.set(0, 3.65, 0);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 1.35, 8, 12), skinMat);
    torso.position.set(0, 5.05, 0);
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.45, 1.24), armorMat);
    chestPlate.position.set(0, 5.32, 0.14);
    const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), armorMat);
    pauldronL.scale.set(1.25, 0.82, 1.08);
    pauldronL.position.set(-1.38, 5.95, 0.06);
    const pauldronR = new THREE.Mesh(new THREE.SphereGeometry(0.74, 10, 8), bronzeMat);
    pauldronR.scale.set(1.3, 0.9, 1.12);
    pauldronR.position.set(1.42, 6.0, 0.08);
    body.add(pelvis, torso, chestPlate, pauldronL, pauldronR);

    // Tête + dreadlocks + Bio-masque anguleux Falconer destructible
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), skinMat);
    head.position.set(0, 6.62, 0.14);
    body.add(head);
    for (let d = 0; d < 8; d += 1) {
      const a = -0.95 + (d / 7) * 1.9;
      const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 1.75, 6), new THREE.MeshStandardMaterial({ color: 0x181514, roughness: 0.82 }));
      dread.position.set(Math.sin(a) * 0.62, 6.18, -0.35 - Math.cos(a) * 0.25);
      dread.rotation.x = 0.24;
      dread.rotation.z = -a * 0.28;
      body.add(dread);
    }

    this.maskMesh = new THREE.Group();
    this.maskMesh.name = 'falconerBioMask';
    this.maskMesh.position.set(0, 6.64, 0.42);
    const faceplate = new THREE.Mesh(new THREE.ConeGeometry(0.66, 1.18, 5), armorMat);
    faceplate.rotation.x = Math.PI / 2;
    faceplate.scale.set(0.95, 1.0, 1.12);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.78), bronzeMat);
    crest.position.set(0, 0.34, -0.1);
    for (const side of [-1, 1]) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.12), opticMat);
      slit.position.set(side * 0.24, 0.1, 0.44);
      this.maskMesh.add(slit);
    }
    this.maskMesh.add(faceplate, crest);
    body.add(this.maskMesh);

    // Bras gauche (gantelet de commande du drone) & Bras droit (LAME UNIQUE ALLONGÉE 1:1)
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-1.52, 5.65, 0.1);
    const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.25, 6, 8), skinMat);
    lUpper.position.set(-0.18, -0.78, 0.12);
    const lGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.62), bronzeMat);
    lGauntlet.position.set(-0.26, -1.95, 0.46);
    const holoPad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), opticMat);
    holoPad.position.set(-0.26, -1.65, 0.78);
    this.leftArm.add(lUpper, lGauntlet, holoPad);
    body.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(1.56, 5.65, 0.12);
    const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.25, 6, 8), skinMat);
    rUpper.position.set(0.18, -0.78, 0.14);
    const rGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.72), armorMat);
    rGauntlet.position.set(0.26, -1.95, 0.56);
    // Lame unique de duel allongée emblématique du Falconer (Predators 2010)
    this.wristBladeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 3.85), bladeMat);
    this.wristBladeMesh.name = 'falconerLongSingleBlade';
    this.wristBladeMesh.position.set(0.32, -2.02, 2.75);
    this.rightArm.add(rUpper, rGauntlet, this.wristBladeMesh);
    body.add(this.rightArm);

    // Drone Faucon 3D en orbite destructible
    this.falconDroneGroup = new THREE.Group();
    this.falconDroneGroup.name = 'falconerReconDrone';
    this.falconDroneGroup.position.set(3.4, 8.2, 1.2);
    const dFuselage = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.9, 6), armorMat);
    dFuselage.rotation.x = Math.PI / 2;
    const dWingL = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.7), bronzeMat);
    dWingL.position.set(-1.05, 0.05, -0.15);
    dWingL.rotation.y = 0.28;
    const dWingR = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.7), bronzeMat);
    dWingR.position.set(1.05, 0.05, -0.15);
    dWingR.rotation.y = -0.28;
    const dOptic = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), opticMat);
    dOptic.position.set(0, -0.05, 0.92);
    this.falconDroneGroup.add(dFuselage, dWingL, dWingR, dOptic);
    root.add(this.falconDroneGroup);

    // Calibrage au sol exact y = 0 (basé sur le corps, sans le drone en vol)
    root.updateMatrixWorld(true);
    const bodyBounds = getVisualBounds(body);
    if (!bodyBounds.isEmpty()) {
      body.position.y -= bodyBounds.min.y;
    }
    root.updateMatrixWorld(true);
    return root;
  }

  getMaskWorldPosition() {
    this.mesh.updateMatrixWorld(true);
    return this.maskMesh.getWorldPosition(new THREE.Vector3());
  }

  getFalconDroneWorldPosition() {
    this.mesh.updateMatrixWorld(true);
    return this.falconDroneGroup.getWorldPosition(new THREE.Vector3());
  }

  getAimPoint() {
    return this.maskIntact ? this.getMaskWorldPosition() : this.position.clone().add(new THREE.Vector3(0, 5.2, 0));
  }

  resolveProjectileImpact(position, radius = 0.35, previousPosition = position) {
    if (this.isDead || !position?.isVector3 || !previousPosition?.isVector3) return null;
    const pad = Math.max(0, Number(radius) || 0);
    const targets = [];
    if (this.falconDroneIntact) targets.push({ pos: this.getFalconDroneWorldPosition(), r: 1.4 + pad });
    targets.push({ pos: this.getMaskWorldPosition(), r: 1.2 + pad });
    targets.push({ pos: this.position.clone().add(new THREE.Vector3(0, 4.0, 0)), r: 2.1 + pad });
    const closest = new THREE.Vector3();
    for (const target of targets) {
      getSegmentClosestPoint(previousPosition, position, target.pos, closest);
      if (closest.distanceTo(target.pos) <= target.r) return closest.clone();
    }
    return null;
  }

  takeDamage(amount, hitPoint = null) {
    if (this.isDead) return 0;
    const raw = Math.max(0, Number(amount) || 0);
    if (!raw) return 0;
    let dmg = raw;
    if (hitPoint?.isVector3) {
      if (this.falconDroneIntact && hitPoint.distanceTo(this.getFalconDroneWorldPosition()) <= 2.1) {
        this.falconDroneHealth -= raw;
        dmg = raw * 1.1;
        if (this.falconDroneHealth <= 0) {
          this.falconDroneIntact = false;
          this.falconDroneGroup.visible = false;
          audioSynth.playYautjaClick();
        }
      } else if (this.maskIntact && hitPoint.distanceTo(this.getMaskWorldPosition()) <= 2.0) {
        this.maskHealth -= raw;
        dmg = raw * 1.3;
        if (this.maskHealth <= 0) {
          this.maskIntact = false;
          this.maskMesh.visible = false;
          audioSynth.playMonsterRoar();
        }
      }
    }
    if (!this.maskIntact) dmg *= 1.15;
    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.45) {
      this.isEnraged = true;
      this.moveSpeed = 19.2;
      audioSynth.playMonsterRoar();
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.clearProjectiles();
      audioSynth.playMonsterRoar();
    }
    return dmg;
  }

  applyNet(duration = 4.0) {
    if (this.isDead) return;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, Number(duration) || 4.0);
  }

  setVisionMode(mode) {
    if (mode === 'thermal') {
      overrideMaterials(this.mesh, this.thermalMaterial);
    } else {
      restoreBaseMaterials(this.mesh);
    }
    return true;
  }

  fireFalconLaserStrike(playerPos) {
    if (!this.scene || !this.falconDroneIntact || !playerPos?.isVector3) return;
    const origin = this.getFalconDroneWorldPosition();
    const dir = playerPos.clone().add(new THREE.Vector3(0, 3.6, 0)).sub(origin);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    dir.normalize();
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 2.2, 6),
      new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff1100, emissiveIntensity: 2.0 }),
    );
    bolt.position.copy(origin);
    bolt.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    this.scene.add(bolt);
    this.projectiles.push({ mesh: bolt, dir, speed: 68, damage: 24, damageType: 'energy', lifetime: 2.8 });
  }

  clearProjectiles() {
    for (const p of this.projectiles) disposeObject3D(p.mesh);
    this.projectiles = [];
  }

  update(delta, playerPos, playerCloaked = false) {
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animTime += dt;
    this.pendingDamage = 0;

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        disposeObject3D(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    if (this.isDead) return;
    if (this.falconDroneIntact) {
      this.droneOrbitAngle += dt * (this.isEnraged ? 2.4 : 1.55);
      this.falconDroneGroup.position.set(
        Math.cos(this.droneOrbitAngle) * 3.8,
        8.2 + Math.sin(this.animTime * 2.2) * 0.45,
        Math.sin(this.droneOrbitAngle) * 3.8,
      );
      this.falconDroneGroup.rotation.y = -this.droneOrbitAngle;
    }

    if (this.isNetted) {
      this.netTimer -= dt;
      if (this.netTimer <= 0) this.isNetted = false;
      return;
    }

    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (playerPos?.isVector3) {
      const toPlayer = playerPos.clone().sub(this.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      if (dist > 0.1) {
        const dir = toPlayer.clone().divideScalar(dist);
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        const canSee = !playerCloaked || this.falconDroneIntact;
        if (canSee && dist > 8.2) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
          this.aiState = 'blade_advance';
        }
        if (this.attackCooldown <= 0 && canSee) {
          if (dist <= 11.5) {
            this.aiState = 'honor_blade_lunge';
            this.pendingDamage = this.isEnraged ? 36 : 26;
            this.pendingDamageType = 'generic';
            this.attackCooldown = this.isEnraged ? 1.55 : 2.15;
          } else if (this.falconDroneIntact && dist <= 56) {
            this.aiState = 'falcon_recon_strike';
            this.fireFalconLaserStrike(playerPos);
            this.attackCooldown = this.isEnraged ? 2.4 : 3.4;
          }
        }
      }
    }

    // Garde d'escrimeur à la lame droite
    this.rightArm.rotation.x = -0.35 + Math.sin(this.animTime * 3.8) * 0.18;
    this.mesh.position.copy(this.position);
    this.mesh.updateMatrixWorld(true);
  }

  dispose() {
    if (this.disposed) return false;
    this.disposed = true;
    this.clearProjectiles();
    disposeObject3D(this.mesh);
    this.thermalMaterial?.dispose?.();
    return true;
  }
}
