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

export const NEWBORN_BOSS_TEXTURES = Object.freeze({
  paleFlesh: '/assets/textures/trophy-bone.webp',
  chitinRibs: '/assets/textures/xeno-carapace.webp',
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
 * Boss 3D #17 : Le Newborn Hybride de l'USM Auriga (Alien: Resurrection 1997).
 * Crâne pâle à orbites noires destructible + cage thoracique exposée destructible +
 * cri sonique acide & charges déchirantes. Hauteur nominale ~2,95 m (8,85 unités).
 */
export class NewbornBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('NewbornBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'newborn_auriga';
    this.name = 'Newborn — Hybride Apex USM Auriga';
    this.bossType = 'newbornAuriga';
    this.nativeHighDetail = true;

    this.maxHealth = 2900;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.skullIntact = true;
    this.skullHealth = 640;
    this.ribcageIntact = true;
    this.ribcageHealth = 580;

    this.position = new THREE.Vector3(0, 0, -240);
    this.velocity = new THREE.Vector3();
    this.colliderRadius = 5.6;
    this.moveSpeed = 13.5;

    this.aiState = 'stalk';
    this.stateTimer = 0;
    this.attackCooldown = 2.0;
    this.activeAttack = null;
    this.attackTimer = 0;
    this.animTime = 0;
    this.projectiles = [];
    this.pendingDamage = 0;
    this.pendingDamageType = 'corrosion';
    this.disposed = false;

    this.thermalMaterial = ShaderManager.createThermalMaterial(0.82);
    this.mesh = this.buildMesh();
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
    captureBaseMaterials(this.mesh);
  }

  buildMesh() {
    const root = new THREE.Group();
    root.name = 'boss-newborn-auriga';
    root.userData.nativeHighDetail = true;
    root.userData.silhouette = 'newborn_hybrid_apex';

    const boneTex = loadSharedTexture(NEWBORN_BOSS_TEXTURES.paleFlesh);
    const ribTex = loadSharedTexture(NEWBORN_BOSS_TEXTURES.chitinRibs);

    const paleSkin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xd8cab8,
      map: boneTex,
      roughness: 0.56,
      metalness: 0.08,
    }), { kind: 'skin', repeat: [2, 2], normalStrength: 0.35, roughnessStrength: 0.3 });

    const sinewMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x8a5b54,
      map: boneTex,
      roughness: 0.44,
      metalness: 0.14,
    }), { kind: 'skin', repeat: [2, 2], normalStrength: 0.32, roughnessStrength: 0.3 });

    const darkOrbMat = new THREE.MeshStandardMaterial({
      color: 0x0b0a0c,
      roughness: 0.16,
      metalness: 0.72,
    });

    const acidCoreMat = new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0x65a30d,
      emissiveIntensity: 1.5,
      roughness: 0.22,
    });

    const clawMat = new THREE.MeshStandardMaterial({
      color: 0x453b36,
      map: ribTex,
      roughness: 0.34,
      metalness: 0.46,
    });

    const body = new THREE.Group();
    body.name = 'newbornBody';
    root.add(body);

    // Jambes digitigrades musculeuses posées à y = 0
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 1.12, 0, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 1.85), paleSkin);
      foot.position.set(0, 0.21, 0.35);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.85, 6, 10), paleSkin);
      shin.position.set(0, 1.45, -0.15);
      shin.rotation.x = 0.22;
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 1.9, 6, 10), sinewMat);
      thigh.position.set(0, 3.25, 0.22);
      thigh.rotation.x = -0.24;
      for (let toe = -1; toe <= 1; toe += 1) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 6), clawMat);
        claw.position.set(toe * 0.28, 0.16, 1.38);
        claw.rotation.x = Math.PI / 2;
        leg.add(claw);
      }
      leg.add(foot, shin, thigh);
      body.add(leg);
      this.legs.push(leg);
    }

    // Bassin & abdomen tendineux étroit
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1.18, 12, 10), sinewMat);
    pelvis.scale.set(1.08, 0.82, 0.9);
    pelvis.position.set(0, 4.1, 0);
    body.add(pelvis);

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.72, 1.6, 10), sinewMat);
    abdomen.position.set(0, 5.1, 0.14);
    abdomen.rotation.x = 0.16;
    body.add(abdomen);

    // Torse & cage thoracique externe destructible
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.48, 14, 12), paleSkin);
    chest.scale.set(1.22, 1.15, 0.96);
    chest.position.set(0, 6.45, 0.36);
    body.add(chest);

    this.ribcageGroup = new THREE.Group();
    this.ribcageGroup.name = 'newbornRibcage';
    this.ribcageGroup.position.set(0, 6.3, 0.65);
    for (let r = 0; r < 4; r += 1) {
      for (const side of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(1.18 - r * 0.08, 0.13, 6, 12, Math.PI * 0.75), paleSkin);
        rib.position.set(side * 0.22, 0.52 - r * 0.42, 0.08);
        rib.rotation.set(0.25, side > 0 ? 0.35 : Math.PI - 0.35, 0);
        this.ribcageGroup.add(rib);
      }
    }
    const innerHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), acidCoreMat);
    innerHeart.position.set(0, 0.05, 0.15);
    this.ribcageGroup.add(innerHeart);
    body.add(this.ribcageGroup);

    // Crâne pâle allongé humano-xénomorphe à orbites noires (destructible)
    this.skullGroup = new THREE.Group();
    this.skullGroup.name = 'newbornSkull';
    this.skullGroup.position.set(0, 7.95, 1.12);
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.86, 14, 12), paleSkin);
    cranium.scale.set(0.82, 0.92, 1.48);
    cranium.position.set(0, 0.24, -0.18);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.96), paleSkin);
    snout.position.set(0, -0.22, 0.42);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.32, 0.88), sinewMat);
    jaw.position.set(0, -0.62, 0.45);
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), darkOrbMat);
      socket.position.set(side * 0.3, 0.04, 0.76);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.45), paleSkin);
      ridge.position.set(side * 0.3, 0.26, 0.68);
      this.skullGroup.add(socket, ridge);
    }
    this.skullGroup.add(cranium, snout, jaw);
    body.add(this.skullGroup);

    // Bras démesurés aux griffes déchirantes
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.95, 6.95, 0.25);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.05, 6, 10), paleSkin);
      upper.position.set(side * 0.22, -1.15, 0.15);
      upper.rotation.z = side * 0.16;
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 2.2, 6, 10), sinewMat);
      forearm.position.set(side * 0.48, -3.1, 0.65);
      forearm.rotation.x = -0.34;
      for (let c = -1; c <= 1; c += 1) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 6), clawMat);
        claw.position.set(side * 0.52 + c * 0.18, -4.35, 1.08);
        claw.rotation.x = 0.65;
        arm.add(claw);
      }
      arm.add(upper, forearm);
      body.add(arm);
      this.arms.push(arm);
    }

    // Calibrage au sol exact y = 0
    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty()) {
      body.position.y -= bounds.min.y;
    }
    root.updateMatrixWorld(true);
    return root;
  }

  getSkullWorldPosition() {
    this.mesh.updateMatrixWorld(true);
    return this.skullGroup.getWorldPosition(new THREE.Vector3());
  }

  getRibcageWorldPosition() {
    this.mesh.updateMatrixWorld(true);
    return this.ribcageGroup.getWorldPosition(new THREE.Vector3());
  }

  getAimPoint() {
    return this.skullIntact ? this.getSkullWorldPosition() : this.getRibcageWorldPosition();
  }

  resolveProjectileImpact(position, radius = 0.35, previousPosition = position) {
    if (this.isDead || !position?.isVector3 || !previousPosition?.isVector3) return null;
    const pad = Math.max(0, Number(radius) || 0);
    const targets = [
      { pos: this.getSkullWorldPosition(), r: 1.45 + pad },
      { pos: this.getRibcageWorldPosition(), r: 1.9 + pad },
      { pos: this.position.clone().add(new THREE.Vector3(0, 4.4, 0)), r: 2.3 + pad },
    ];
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
      if (this.skullIntact && hitPoint.distanceTo(this.getSkullWorldPosition()) <= 2.3) {
        this.skullHealth -= raw;
        dmg = raw * 1.35;
        if (this.skullHealth <= 0) {
          this.skullIntact = false;
          this.skullGroup.scale.set(0.92, 0.85, 0.92);
          audioSynth.playMonsterRoar();
        }
      } else if (this.ribcageIntact && hitPoint.distanceTo(this.getRibcageWorldPosition()) <= 2.5) {
        this.ribcageHealth -= raw;
        dmg = raw * 1.25;
        if (this.ribcageHealth <= 0) {
          this.ribcageIntact = false;
          this.ribcageGroup.visible = false;
          audioSynth.playMonsterRoar();
        }
      }
    }
    if (!this.skullIntact) dmg *= 1.15;
    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.45) {
      this.isEnraged = true;
      this.moveSpeed = 16.5;
      audioSynth.playMonsterRoar();
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.activeAttack = null;
      this.clearProjectiles();
      audioSynth.playMonsterRoar();
    }
    return dmg;
  }

  applyNet(duration = 4.0) {
    if (this.isDead) return;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, Number(duration) || 4.0);
    this.activeAttack = null;
  }

  setVisionMode(mode) {
    if (mode === 'thermal') {
      overrideMaterials(this.mesh, this.thermalMaterial);
    } else {
      restoreBaseMaterials(this.mesh);
    }
    return true;
  }

  spawnAcidShriek(playerPos) {
    if (!this.scene || !playerPos?.isVector3) return;
    const origin = this.getSkullWorldPosition();
    const baseDir = playerPos.clone().add(new THREE.Vector3(0, 3.6, 0)).sub(origin);
    if (baseDir.lengthSq() < 1e-6) baseDir.set(0, 0, 1);
    baseDir.normalize();
    for (const spread of [-0.14, 0, 0.14]) {
      const dir = baseDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spread).normalize();
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x65a30d, emissiveIntensity: 1.8 }),
      );
      orb.position.copy(origin);
      this.scene.add(orb);
      this.projectiles.push({ mesh: orb, dir, speed: 52, damage: 22, damageType: 'acid', lifetime: 3.2 });
    }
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
        if (!playerCloaked && dist > 9.5) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
          this.aiState = 'pursue';
        }
        if (this.attackCooldown <= 0 && !playerCloaked) {
          if (dist <= 13) {
            this.aiState = 'rend_crush';
            this.pendingDamage = this.isEnraged ? 38 : 28;
            this.pendingDamageType = 'generic';
            this.attackCooldown = this.isEnraged ? 1.8 : 2.5;
          } else if (dist <= 52) {
            this.aiState = 'acid_shriek';
            this.spawnAcidShriek(playerPos);
            this.attackCooldown = this.isEnraged ? 2.8 : 3.8;
          }
        }
      }
    }

    // Animation de démarche lourde et balancement des bras
    const swing = Math.sin(this.animTime * 4.2) * 0.28;
    if (this.arms[0]) this.arms[0].rotation.x = swing;
    if (this.arms[1]) this.arms[1].rotation.x = -swing;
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
