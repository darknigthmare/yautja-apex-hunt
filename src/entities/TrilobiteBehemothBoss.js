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

export const TRILOBITE_BEHEMOTH_TEXTURES = Object.freeze({
  paleFlesh: '/assets/textures/trophy-bone.webp',
  pathogenMembrane: '/assets/textures/hive-biomechanical-membrane.webp',
  abyssalCarapace: '/assets/textures/xeno-carapace.webp',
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
 * Boss 3D #41 : Trilobite Céphalopode Adulte — Béhémoth de LV-223 (Prometheus 2012).
 * Colosse tentaculaire issu du Pathogène Noir (12 m d'envergure) : 7 tentacules musculaires articulés,
 * couronne buccale rétractile à crochets destructible (trilobiteMawIntact),
 * poche pathogène dorsale bioluminescente destructible (trilobiteSacIntact) et jets de mucus noir.
 */
export class TrilobiteBehemothBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('TrilobiteBehemothBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'trilobite_behemoth';
    this.name = 'Trilobite Céphalopode Adulte — Béhémoth (Prometheus 2012)';
    this.bossType = 'trilobiteBehemoth';
    this.nativeHighDetail = true;

    this.maxHealth = 5350;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.trilobiteMawIntact = true;
    this.trilobiteMawHealth = 980;
    this.trilobiteSacIntact = true;
    this.trilobiteSacHealth = 940;

    this.state = 'STALK';
    this.attackCooldown = 1.45;
    this.animClock = 0;
    this.moveSpeed = 29.4;
    this.colliderRadius = 7.2;
    this.position = new THREE.Vector3(0, 0, -196);
    this.pathogenProjectiles = [];
    this.projectiles = this.pathogenProjectiles;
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
    root.name = 'boss:trilobiteBehemoth';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const paleTex = loadSharedTexture(TRILOBITE_BEHEMOTH_TEXTURES.paleFlesh);
    const membraneTex = loadSharedTexture(TRILOBITE_BEHEMOTH_TEXTURES.pathogenMembrane);
    const carapaceTex = loadSharedTexture(TRILOBITE_BEHEMOTH_TEXTURES.abyssalCarapace);

    const paleSkin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      map: paleTex,
      roughness: 0.34,
      metalness: 0.14,
    }), { kind: 'chitin', repeat: [3, 3] });

    const deepTissue = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x3b4859,
      map: membraneTex,
      roughness: 0.44,
      metalness: 0.24,
    }), { kind: 'chitin', repeat: [2, 2] });

    const obsidianSpine = new THREE.MeshStandardMaterial({
      color: 0x111827,
      map: carapaceTex,
      roughness: 0.22,
      metalness: 0.65,
    });

    const mutagenCyan = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.65,
      roughness: 0.16,
    });

    const mawCrimson = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.9,
      roughness: 0.28,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'trilobite-behemoth-body';
    root.add(this.bodyGroup);

    // Manteau céphalopode massif & nerfs bioluminescents
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(2.55, 16, 12), paleSkin);
    mantle.position.set(0, 5.2, -0.4);
    mantle.scale.set(1.18, 1.32, 1.24);
    this.bodyGroup.add(mantle);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.58, 8, 16), deepTissue);
    collar.position.set(0, 3.65, 0.2);
    collar.rotation.x = Math.PI / 2.2;
    this.bodyGroup.add(collar);

    // Point faible #1 : Couronne Buccale Rétractile à Crochets (Ovipositeur)
    this.trilobiteMawGroup = new THREE.Group();
    this.trilobiteMawGroup.name = 'trilobite-retractable-maw';
    this.trilobiteMawGroup.position.set(0, 4.9, 2.75);
    const mawRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.34, 8, 14), mawCrimson);
    const proboscis = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 2.35, 9), deepTissue);
    proboscis.rotation.x = Math.PI / 2;
    proboscis.position.set(0, 0, 0.85);
    const mawCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 1), mutagenCyan);
    mawCore.position.set(0, 0, 1.95);
    this.trilobiteMawGroup.add(mawRing, proboscis, mawCore);
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.05, 5), obsidianSpine);
      fang.position.set(Math.cos(angle) * 1.15, Math.sin(angle) * 1.15, 0.65);
      fang.rotation.set(Math.PI / 2.3, 0, angle);
      this.trilobiteMawGroup.add(fang);
    }
    this.bodyGroup.add(this.trilobiteMawGroup);

    // Point faible #2 : Poche Pathogène Dorsale Bioluminescente
    this.trilobiteSacGroup = new THREE.Group();
    this.trilobiteSacGroup.name = 'trilobite-pathogen-sac';
    this.trilobiteSacGroup.position.set(0, 8.35, -1.05);
    const sacDome = new THREE.Mesh(new THREE.SphereGeometry(1.48, 14, 10), mutagenCyan);
    sacDome.scale.set(1.05, 0.92, 1.25);
    const sacShield = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.24, 6, 14), obsidianSpine);
    sacShield.rotation.x = Math.PI / 2;
    this.trilobiteSacGroup.add(sacDome, sacShield);
    for (const side of [-1, 1]) {
      const crestFin = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.2, 5), deepTissue);
      crestFin.position.set(side * 1.55, 0.25, -0.15);
      crestFin.rotation.z = side * -0.45;
      this.trilobiteSacGroup.add(crestFin);
    }
    this.bodyGroup.add(this.trilobiteSacGroup);

    // 7 Tentacules Musculaires Radiaux (Prometheus 2012)
    this.tentacles = [];
    for (let i = 0; i < 7; i += 1) {
      const angle = (i / 7) * Math.PI * 2;
      const tentacle = new THREE.Group();
      tentacle.position.set(Math.cos(angle) * 1.95, 3.2, Math.sin(angle) * 1.95);
      tentacle.rotation.y = -angle;
      for (let seg = 0; seg < 4; seg += 1) {
        const radius = 0.56 - seg * 0.1;
        const part = new THREE.Mesh(
          new THREE.CapsuleGeometry(radius, 1.45, 5, 8),
          seg % 2 === 0 ? paleSkin : deepTissue,
        );
        part.position.set(seg * 1.05 + 0.55, -seg * 0.88 - 0.35, 0);
        part.rotation.z = -0.68 + seg * 0.14;
        tentacle.add(part);
      }
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.15, 5), obsidianSpine);
      claw.position.set(4.65, -3.1, 0);
      claw.rotation.z = -Math.PI / 2;
      tentacle.add(claw);
      this.bodyGroup.add(tentacle);
      this.tentacles.push({ group: tentacle, phase: i * ((Math.PI * 2) / 7) });
    }

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getTrilobiteMawWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.trilobiteMawGroup) return this.trilobiteMawGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 5.2, 2.8));
  }

  getTrilobiteSacWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.trilobiteSacGroup) return this.trilobiteSacGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 8.6, -1.0));
  }

  getWeakPoints() {
    const pts = [];
    if (this.trilobiteMawIntact) pts.push({ id: 'maw', label: 'Couronne Buccale du Trilobite', position: this.getTrilobiteMawWorldPosition(), radius: 2.15 });
    if (this.trilobiteSacIntact) pts.push({ id: 'sac', label: 'Poche Pathogène Dorsale', position: this.getTrilobiteSacWorldPosition(), radius: 2.1 });
    return pts;
  }

  applyNet(duration = 2.4) {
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
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.4 });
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

    if (this.trilobiteMawIntact) {
      const mawPos = this.getTrilobiteMawWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, mawPos, closest);
      if (closest.distanceTo(mawPos) <= 2.15 + radius) {
        return { part: 'maw', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.trilobiteSacIntact) {
      const sacPos = this.getTrilobiteSacWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, sacPos, closest);
      if (closest.distanceTo(sacPos) <= 2.1 + radius) {
        return { part: 'sac', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 5.1, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.85 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const mawPos = this.getTrilobiteMawWorldPosition();
      const sacPos = this.getTrilobiteSacWorldPosition();
      if (this.trilobiteMawIntact && hitPosition.distanceTo(mawPos) <= 2.75) {
        dmg *= 1.42;
        this.trilobiteMawHealth -= dmg;
        if (this.trilobiteMawHealth <= 0) {
          this.trilobiteMawIntact = false;
          if (this.trilobiteMawGroup) this.trilobiteMawGroup.visible = false;
          partBroken = 'maw';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.trilobiteSacIntact && hitPosition.distanceTo(sacPos) <= 2.65) {
        dmg *= 1.38;
        this.trilobiteSacHealth -= dmg;
        if (this.trilobiteSacHealth <= 0) {
          this.trilobiteSacIntact = false;
          if (this.trilobiteSacGroup) this.trilobiteSacGroup.visible = false;
          partBroken = 'sac';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 35.6;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearPathogenProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnPathogenBurst(targetPos) {
    const origin = this.getTrilobiteSacWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.pathogenProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 88 : 74,
      damage: this.isEnraged ? 48 : 36,
      type: 'trilobite_pathogen_jet',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playPlasmaShot?.();
  }

  clearPathogenProjectiles() {
    for (const proj of this.pathogenProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.pathogenProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.pathogenProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.pathogenProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.pathogenProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.trilobiteMawIntact ? 60 : 34) : 168;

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
          if (dist <= 13.5) {
            attackSignal = {
              type: 'trilobite_tentacle_crush',
              damage: this.isEnraged ? 58 : 46,
              status: 'bleed',
              range: 13.8,
            };
            this.attackCooldown = this.isEnraged ? 1.2 : 1.65;
          } else if (dist <= 76 && this.trilobiteSacIntact) {
            this.spawnPathogenBurst(playerPos);
            this.attackCooldown = this.isEnraged ? 1.85 : 2.5;
          }
        }
      }
    }

    const wave = this.animClock * (this.isEnraged ? 7.2 : 4.8);
    this.tentacles.forEach(({ group, phase }) => {
      group.rotation.z = Math.sin(wave + phase) * 0.24;
    });
    if (this.trilobiteMawGroup) {
      this.trilobiteMawGroup.rotation.z = Math.sin(this.animClock * 2.6) * 0.32;
    }
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearPathogenProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
