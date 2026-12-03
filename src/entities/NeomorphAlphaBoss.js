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

export const NEOMORPH_ALPHA_TEXTURES = Object.freeze({
  albinoFlesh: '/assets/textures/trophy-bone.webp',
  sporeMembrane: '/assets/textures/hive-biomechanical-membrane.webp',
  razorChitin: '/assets/textures/xeno-carapace.webp',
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
 * Boss 3D #44 : Néomorphe Adulte Alpha (Alien: Covenant 2017).
 * Prédateur albinos véloce né des spores noires (3.0 m) : crâne blanc translucide destructible
 * (neoSkullIntact), épines dorsales rasoir destructibles (neoSpinesIntact),
 * fente vocale hurlante, queue lame-rasoir et projection de spores mutagènes.
 */
export class NeomorphAlphaBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('NeomorphAlphaBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'neomorph_alpha_stalker';
    this.name = 'Néomorphe Adulte Alpha (Alien: Covenant 2017)';
    this.bossType = 'neomorphAlpha';
    this.nativeHighDetail = true;

    this.maxHealth = 4920;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.neoSkullIntact = true;
    this.neoSkullHealth = 860;
    this.neoSpinesIntact = true;
    this.neoSpinesHealth = 840;

    this.state = 'STALK';
    this.attackCooldown = 1.25;
    this.animClock = 0;
    this.moveSpeed = 36.4;
    this.colliderRadius = 5.4;
    this.position = new THREE.Vector3(0, 0, -186);
    this.sporeProjectiles = [];
    this.projectiles = this.sporeProjectiles;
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
    root.name = 'boss:neomorphAlpha';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const albinoTex = loadSharedTexture(NEOMORPH_ALPHA_TEXTURES.albinoFlesh);
    const membraneTex = loadSharedTexture(NEOMORPH_ALPHA_TEXTURES.sporeMembrane);
    const chitinTex = loadSharedTexture(NEOMORPH_ALPHA_TEXTURES.razorChitin);

    const paleWhite = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      map: albinoTex,
      roughness: 0.28,
      metalness: 0.14,
    }), { kind: 'chitin', repeat: [3, 3] });

    const paleSinew = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xb8c4d0,
      map: membraneTex,
      roughness: 0.42,
      metalness: 0.18,
    }), { kind: 'chitin', repeat: [2, 2] });

    const boneSpur = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      map: chitinTex,
      roughness: 0.2,
      metalness: 0.52,
    });

    const mawCrimson = new THREE.MeshStandardMaterial({
      color: 0xbe123c,
      emissive: 0x881337,
      emissiveIntensity: 1.2,
      roughness: 0.24,
    });

    const blackSporeGlow = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0e7490,
      emissiveIntensity: 1.6,
      roughness: 0.18,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'neomorph-alpha-body';
    root.add(this.bodyGroup);

    // Torse fin et nerveux de Néomorphe Adulte (Alien: Covenant 2017)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.96, 2.38, 8, 12), paleWhite);
    torso.position.set(0, 5.1, 0);
    torso.rotation.x = 0.38;
    this.bodyGroup.add(torso);

    // Point faible #2 : Crête d'Épines Dorsales Osseuses Rasoir
    this.neoSpinesGroup = new THREE.Group();
    this.neoSpinesGroup.name = 'neomorph-dorsal-spines';
    this.neoSpinesGroup.position.set(0, 5.65, -0.82);
    for (let i = 0; i < 6; i += 1) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.95 - i * 0.14, 5), boneSpur);
      spine.position.set(0, 1.15 - i * 0.44, -0.25 - i * 0.16);
      spine.rotation.x = -0.78;
      this.neoSpinesGroup.add(spine);
    }
    const sporeNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.54, 1), blackSporeGlow);
    sporeNode.position.set(0, 0.25, -0.35);
    this.neoSpinesGroup.add(sporeNode);
    this.bodyGroup.add(this.neoSpinesGroup);

    // Point faible #1 : Crâne Albinos Translucide à Mâchoire Fendue
    this.neoSkullGroup = new THREE.Group();
    this.neoSkullGroup.name = 'neomorph-translucent-skull';
    this.neoSkullGroup.position.set(0, 7.15, 1.12);
    const skullDome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), paleWhite);
    skullDome.scale.set(0.84, 0.88, 1.54);
    const gapingMaw = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.54, 1.15), mawCrimson);
    gapingMaw.position.set(0, -0.42, 0.65);
    const cranialPulse = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), blackSporeGlow);
    cranialPulse.position.set(0, 0.18, -0.25);
    this.neoSkullGroup.add(skullDome, gapingMaw, cranialPulse);
    this.bodyGroup.add(this.neoSkullGroup);

    // Bras allongés munis de griffes rasoir
    this.arms = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 1.48, 5.85, 0.35);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.65, 5, 8), paleWhite);
      upper.position.set(0, -0.9, 0.2);
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.75, 5, 8), paleSinew);
      forearm.position.set(0, -2.35, 0.78);
      forearm.rotation.x = -0.45;
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.38, 5), boneSpur);
      claw.position.set(0, -3.25, 1.52);
      claw.rotation.x = Math.PI / 2.2;
      arm.add(upper, forearm, claw);
      this.bodyGroup.add(arm);
      this.arms.push(arm);
    }

    // Jambes rapides digigrades
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.88, 3.68, -0.15);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.68, 6, 10), paleWhite);
      thigh.position.set(0, -0.88, 0.18);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.76, 6, 10), paleSinew);
      shin.position.set(0, -2.52, -0.14);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.38, 1.34), paleWhite);
      foot.position.set(0, -3.6, 0.25);
      leg.add(thigh, shin, foot);
      this.bodyGroup.add(leg);
      this.legs.push({ group: leg, phase: side > 0 ? 0 : Math.PI });
    }

    // Queue-rasoir albinos segmentée
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 3.9, -1.1);
    for (let seg = 0; seg < 6; seg += 1) {
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22 - seg * 0.025, 0.28 - seg * 0.025, 1.48, 7),
        seg % 2 === 0 ? paleWhite : paleSinew,
      );
      segMesh.position.set(0, -seg * 0.14, -seg * 1.2);
      segMesh.rotation.x = Math.PI / 2.15;
      this.tailGroup.add(segMesh);
    }
    const razorTip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.25, 4), boneSpur);
    razorTip.position.set(0, -0.85, -7.55);
    razorTip.rotation.x = -Math.PI / 2;
    this.tailGroup.add(razorTip);
    this.bodyGroup.add(this.tailGroup);

    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getNeoSkullWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.neoSkullGroup) return this.neoSkullGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 7.2, 1.1));
  }

  getNeoSpinesWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.neoSpinesGroup) return this.neoSpinesGroup.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 5.7, -0.82));
  }

  getWeakPoints() {
    const pts = [];
    if (this.neoSkullIntact) pts.push({ id: 'skull', label: 'Crâne Translucide Néomorphe', position: this.getNeoSkullWorldPosition(), radius: 1.9 });
    if (this.neoSpinesIntact) pts.push({ id: 'spines', label: 'Épines Dorsales Rasoir', position: this.getNeoSpinesWorldPosition(), radius: 1.95 });
    return pts;
  }

  applyNet(duration = 2.6) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.18 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.38 });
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

    if (this.neoSkullIntact) {
      const skullPos = this.getNeoSkullWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, skullPos, closest);
      if (closest.distanceTo(skullPos) <= 1.95 + radius) {
        return { part: 'skull', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.neoSpinesIntact) {
      const spinesPos = this.getNeoSpinesWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, spinesPos, closest);
      if (closest.distanceTo(spinesPos) <= 1.95 + radius) {
        return { part: 'spines', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 4.9, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 3.1 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const skullPos = this.getNeoSkullWorldPosition();
      const spinesPos = this.getNeoSpinesWorldPosition();
      if (this.neoSkullIntact && hitPosition.distanceTo(skullPos) <= 2.45) {
        dmg *= 1.44;
        this.neoSkullHealth -= dmg;
        if (this.neoSkullHealth <= 0) {
          this.neoSkullIntact = false;
          if (this.neoSkullGroup) this.neoSkullGroup.visible = false;
          partBroken = 'skull';
          audioSynth.playArmorBreak?.();
        }
      } else if (this.neoSpinesIntact && hitPosition.distanceTo(spinesPos) <= 2.45) {
        dmg *= 1.38;
        this.neoSpinesHealth -= dmg;
        if (this.neoSpinesHealth <= 0) {
          this.neoSpinesIntact = false;
          if (this.neoSpinesGroup) this.neoSpinesGroup.visible = false;
          partBroken = 'spines';
          audioSynth.playArmorBreak?.();
        }
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.5) {
      this.isEnraged = true;
      this.moveSpeed = 42.5;
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.state = 'DEAD';
      this.clearSporeProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnSporeVolley(targetPos) {
    const origin = this.getNeoSpinesWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.0, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.sporeProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 96 : 80,
      damage: this.isEnraged ? 44 : 34,
      type: 'neomorph_mutagen_spore',
      status: 'corrosion',
      lifetime: 2.6,
    });
    audioSynth.playPlasmaShot?.();
  }

  clearSporeProjectiles() {
    for (const proj of this.sporeProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.sporeProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.sporeProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.sporeProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.sporeProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.neoSkullIntact ? 64 : 34) : 164;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 9.4) {
          this.position.addScaledVector(dir, this.moveSpeed * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 11.6) {
            attackSignal = {
              type: 'neomorph_razor_pounce',
              damage: this.isEnraged ? 54 : 42,
              status: 'bleed',
              range: 12.0,
            };
            this.attackCooldown = this.isEnraged ? 1.05 : 1.45;
          } else if (dist <= 72 && this.neoSpinesIntact) {
            this.spawnSporeVolley(playerPos);
            this.attackCooldown = this.isEnraged ? 1.75 : 2.35;
          }
        }
      }
    }

    const stride = this.animClock * (this.isEnraged ? 10.4 : 7.6);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.42;
    });
    this.arms.forEach((arm, idx) => {
      arm.rotation.x = Math.sin(stride + idx * Math.PI) * 0.36;
    });
    if (this.tailGroup) this.tailGroup.rotation.y = Math.sin(this.animClock * 4.2) * 0.42;
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearSporeProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
