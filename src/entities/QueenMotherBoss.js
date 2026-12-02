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

export const QUEEN_MOTHER_BOSS_TEXTURES = Object.freeze({
  obsidianChitin: '/assets/textures/xeno-carapace.webp',
  royalBone: '/assets/textures/trophy-bone.webp',
});

const sharedTextureCache = new Map();

function loadSharedTexture(path) {
  if (typeof document === 'undefined' || !path) return null;
  if (sharedTextureCache.has(path)) return sharedTextureCache.get(path);
  const loader = new THREE.TextureLoader();
  const texture = loader.load(path);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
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
 * Boss 3D #25 : Reine-Mère Suprême — Matriarche Primordiale de Xenomorph Prime (G-435).
 * Carapace obsidienne souveraine, immense crête céphalique dorée couronnée destructible,
 * colonne dorsale chitinique à 8 tubes souverains destructible, double paire de bras
 * et queue-fléau monumentale.
 */
export class QueenMotherBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('QueenMotherBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'queen_mother_supreme';
    this.name = 'Reine-Mère Suprême — Matriarche de Xenomorph Prime';
    this.bossType = 'queenMotherSupreme';
    this.nativeHighDetail = true;

    this.maxHealth = 4400;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.goldenCrestIntact = true;
    this.goldenCrestHealth = 860;
    this.matriarchSpineIntact = true;
    this.matriarchSpineHealth = 820;

    this.state = 'STALK';
    this.attackCooldown = 1.85;
    this.animClock = 0;
    this.moveSpeed = 25.5;
    this.colliderRadius = 6.8;
    this.position = new THREE.Vector3(0, 0, -200);
    this.royalJellyProjectiles = [];
    this.projectiles = this.royalJellyProjectiles;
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
    root.name = 'boss:queenMotherSupreme';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const chitinTex = loadSharedTexture(QUEEN_MOTHER_BOSS_TEXTURES.obsidianChitin);
    const boneTex = loadSharedTexture(QUEEN_MOTHER_BOSS_TEXTURES.royalBone);

    const obsidianShell = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x16181f,
      map: chitinTex,
      roughness: 0.2,
      metalness: 0.64,
    }), { kind: 'chitin', repeat: [3, 3] });

    const sovereignGold = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xc8962c,
      map: boneTex,
      emissive: 0x714b0c,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.72,
    }), { kind: 'chitin', repeat: [2, 2] });

    const royalAmberGlow = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 1.35,
      roughness: 0.18,
      metalness: 0.35,
    });

    const fangMat = new THREE.MeshStandardMaterial({
      color: 0xebe4d4,
      map: boneTex,
      roughness: 0.32,
      metalness: 0.26,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'queen-mother-body';
    root.add(this.bodyGroup);

    // Bassin colossal & thorax blindé souverain
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.35, 2.3, 10), obsidianShell);
    pelvis.position.set(0, 6.4, -0.4);
    this.bodyGroup.add(pelvis);

    const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(2.05, 3.2, 8, 14), obsidianShell);
    thorax.position.set(0, 9.9, 0.28);
    thorax.rotation.x = 0.24;
    this.bodyGroup.add(thorax);

    for (let r = 0; r < 6; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(2.18 - r * 0.09, 0.19, 6, 14, Math.PI * 1.45), sovereignGold);
      rib.position.set(0, 11.1 - r * 0.58, 0.36);
      rib.rotation.set(Math.PI / 2 + 0.18, 0, -Math.PI * 0.22);
      this.bodyGroup.add(rib);
    }

    // Point faible #2 : Colonne dorsale chitinique de Matriarche Primordiale (8 tubes couronnés)
    this.matriarchSpineGroup = new THREE.Group();
    this.matriarchSpineGroup.name = 'queen-mother-matriarch-spine';
    this.matriarchSpineGroup.position.set(0, 10.6, -2.05);
    const spineRidge = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.4, 1.05), sovereignGold);
    this.matriarchSpineGroup.add(spineRidge);
    for (let i = 0; i < 8; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const tier = Math.floor(i / 2);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 3.8 - tier * 0.32, 8), obsidianShell);
      tube.position.set(side * (0.95 + tier * 0.18), 1.45 - tier * 0.92, -0.45 - tier * 0.14);
      tube.rotation.set(-0.66, 0, side * -0.28);
      this.matriarchSpineGroup.add(tube);
    }
    const jellyNode = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 1), royalAmberGlow);
    jellyNode.position.set(0, -1.2, -0.55);
    this.matriarchSpineGroup.add(jellyNode);
    this.bodyGroup.add(this.matriarchSpineGroup);

    // Cou royal & Tête à immense Crête Dorée Souveraine
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.05, 2.0, 10), obsidianShell);
    neck.position.set(0, 12.6, 1.15);
    neck.rotation.x = 0.4;
    this.bodyGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.name = 'queen-mother-head';
    this.headGroup.position.set(0, 13.7, 2.15);
    this.bodyGroup.add(this.headGroup);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.32, 3.2), obsidianShell);
    snout.position.set(0, -0.1, 0.8);
    this.headGroup.add(snout);

    const innerJaw = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.35, 8), fangMat);
    innerJaw.position.set(0, -0.48, 2.45);
    innerJaw.rotation.x = Math.PI / 2;
    this.headGroup.add(innerJaw);

    // Point faible #1 : Crête Dorée de la Reine-Mère Suprême destructible
    this.goldenCrestGroup = new THREE.Group();
    this.goldenCrestGroup.name = 'queen-mother-golden-crest';
    this.goldenCrestGroup.position.set(0, 1.85, -1.95);
    const crestPlate = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.66, 6.2), sovereignGold);
    crestPlate.rotation.x = 0.48;
    const crestRib = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.05, 6.5), royalAmberGlow);
    crestRib.rotation.x = 0.48;
    crestRib.position.y = 0.32;
    this.goldenCrestGroup.add(crestPlate, crestRib);
    for (let s = -3; s <= 3; s += 1) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.1, 6), obsidianShell);
      horn.position.set(s * 0.68, 1.65, -2.75);
      horn.rotation.x = -1.05;
      this.goldenCrestGroup.add(horn);
    }
    this.headGroup.add(this.goldenCrestGroup);

    // 2 grands bras souverains + 2 bras ventraux royaux
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 2.28, 11.2, 0.52);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 2.55, 6, 8), obsidianShell);
      upper.position.set(side * 0.24, -1.35, 0.38);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 2.75, 6, 8), sovereignGold);
      forearm.position.set(side * 0.38, -3.55, 1.32);
      forearm.rotation.x = -0.45;
      const claws = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.45, 6), fangMat);
      claws.position.set(side * 0.42, -5.05, 2.05);
      claws.rotation.x = Math.PI - 0.4;
      arm.add(upper, forearm, claws);
      this.bodyGroup.add(arm);
      this.arms.push(arm);

      const ventral = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.75, 6, 8), obsidianShell);
      ventral.position.set(side * 0.9, 9.1, 1.88);
      ventral.rotation.x = -0.68;
      this.bodyGroup.add(ventral);
    }

    // Pattes digitigrades colossales
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 1.56, 6.2, -0.22);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.74, 2.95, 6, 10), obsidianShell);
      thigh.position.set(0, -1.62, 0.28);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 3.05, 6, 10), sovereignGold);
      shin.position.set(0, -4.25, -0.2);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.64, 2.45), obsidianShell);
      foot.position.set(0, -5.92, 0.54);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Immense queue-fléau souveraine
    this.tailGroup = new THREE.Group();
    this.tailGroup.name = 'queen-mother-tail';
    this.tailGroup.position.set(0, 6.2, -1.65);
    for (let s = 0; s < 8; s += 1) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.48 - s * 0.04, 0.54 - s * 0.04, 1.65, 8), obsidianShell);
      seg.position.set(0, -0.36 * s, -0.9 - s * 1.42);
      seg.rotation.x = Math.PI / 2 + 0.14;
      this.tailGroup.add(seg);
    }
    const tailCrown = new THREE.Mesh(new THREE.ConeGeometry(0.66, 2.75, 5), royalAmberGlow);
    tailCrown.position.set(0, -2.75, -12.6);
    tailCrown.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailCrown);
    this.bodyGroup.add(this.tailGroup);

    // Ancrage strict au sol
    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getGoldenCrestWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.goldenCrestGroup) return this.goldenCrestGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 15.5, 0.2));
  }

  getMatriarchSpineWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.matriarchSpineGroup) return this.matriarchSpineGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 10.6, -2.05));
  }

  getWeakPoints() {
    const pts = [];
    if (this.goldenCrestIntact) pts.push({ id: 'crest', label: 'Crête dorée souveraine', position: this.getGoldenCrestWorldPosition(), radius: 2.6 });
    if (this.matriarchSpineIntact) pts.push({ id: 'spine', label: 'Colonne dorsale de matriarche', position: this.getMatriarchSpineWorldPosition(), radius: 2.4 });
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
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.25 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.45 });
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

    if (this.goldenCrestIntact) {
      const crestPos = this.getGoldenCrestWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, crestPos, closest);
      if (closest.distanceTo(crestPos) <= 2.65 + radius) {
        return { part: 'crest', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.matriarchSpineIntact) {
      const spinePos = this.getMatriarchSpineWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, spinePos, closest);
      if (closest.distanceTo(spinePos) <= 2.45 + radius) {
        return { part: 'spine', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 8.8, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 4.6 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const crestPos = this.getGoldenCrestWorldPosition();
      const spinePos = this.getMatriarchSpineWorldPosition();
      if (this.goldenCrestIntact && hitPosition.distanceTo(crestPos) <= 3.4) {
        dmg *= 1.4;
        this.goldenCrestHealth -= dmg;
        if (this.goldenCrestHealth <= 0) {
          this.goldenCrestIntact = false;
          if (this.goldenCrestGroup) this.goldenCrestGroup.visible = false;
          partBroken = 'crest';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.matriarchSpineIntact && hitPosition.distanceTo(spinePos) <= 3.2) {
        dmg *= 1.34;
        this.matriarchSpineHealth -= dmg;
        if (this.matriarchSpineHealth <= 0) {
          this.matriarchSpineIntact = false;
          if (this.matriarchSpineGroup) this.matriarchSpineGroup.visible = false;
          partBroken = 'spine';
          audioSynth.playAcidSizzle?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 32.0;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearRoyalJellyProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnRoyalJellyBarrage(targetPos) {
    const origin = this.getGoldenCrestWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.6, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.royalJellyProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 78 : 66,
      damage: this.isEnraged ? 38 : 28,
      type: 'sovereign_royal_acid',
      status: 'corrosion',
      lifetime: 3.1,
    });
    audioSynth.playAcidSizzle?.();
  }

  clearRoyalJellyProjectiles() {
    for (const proj of this.royalJellyProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.royalJellyProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.royalJellyProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.royalJellyProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.royalJellyProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.goldenCrestIntact ? 54 : 30) : 155;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 11.2) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 13.6) {
            attackSignal = {
              type: 'queen_mother_sovereign_flail',
              damage: this.isEnraged ? 54 : 40,
              status: 'corrosion',
              range: 14.0,
            };
            this.attackCooldown = this.isEnraged ? 1.3 : 1.8;
          } else if (dist <= 68 && this.matriarchSpineIntact) {
            this.spawnRoyalJellyBarrage(playerPos);
            this.attackCooldown = this.isEnraged ? 1.95 : 2.8;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 8.2 : 6.0);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.34;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.3;
    });
    if (this.tailGroup) {
      this.tailGroup.rotation.y = Math.sin(this.animClock * 3.6) * 0.34;
    }
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearRoyalJellyProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
