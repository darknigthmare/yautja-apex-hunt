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

export const RUNNER_DRAGON_TEXTURES = Object.freeze({
  copperCarapace: '/assets/textures/xeno-carapace.webp',
  boneClaws: '/assets/textures/trophy-bone.webp',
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
 * Boss 3D #19 : Le Dragon / Runner Xénomorphe Quadrupède de Fiorina 161 (Alien³ 1992).
 * Carapace brun-cuivré lisse sans tubes dorsaux, dôme crânien destructible +
 * queue fouettante effilée destructible + crachats d'acide & bonds rapides.
 */
export class RunnerDragonBoss {
  constructor(scene) {
    if (!scene?.isObject3D) throw new Error('RunnerDragonBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.id = 'runner_dragon_fiorina';
    this.name = 'The Dragon — Runner Xénomorphe Fiorina 161';
    this.bossType = 'runnerDragon';
    this.nativeHighDetail = true;

    this.maxHealth = 2550;
    this.health = this.maxHealth;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.domeIntact = true;
    this.domeHealth = 560;
    this.tailIntact = true;
    this.tailHealth = 520;

    this.state = 'STALK';
    this.stateTimer = 2.0;
    this.attackCooldown = 1.6;
    this.animClock = 0;
    this.moveSpeed = 30.5;
    this.colliderRadius = 4.9;
    this.position = new THREE.Vector3(0, 0, -180);
    this.velocity = new THREE.Vector3();
    this.acidProjectiles = [];
    this.projectiles = this.acidProjectiles;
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
    root.name = 'boss:runnerDragon';
    root.userData.bossType = this.bossType;
    root.userData.nativeHighDetail = true;

    const carapaceTex = loadSharedTexture(RUNNER_DRAGON_TEXTURES.copperCarapace);
    const boneTex = loadSharedTexture(RUNNER_DRAGON_TEXTURES.boneClaws);

    const copperChitin = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x3b261b,
      map: carapaceTex,
      roughness: 0.24,
      metalness: 0.56,
    }), { kind: 'chitin', repeat: [3, 3] });

    const smoothDomeMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x563928,
      map: carapaceTex,
      roughness: 0.11,
      metalness: 0.72,
    }), { kind: 'chitin', repeat: [2, 2] });

    const tendonMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0x241711,
      roughness: 0.42,
      metalness: 0.34,
    }), { kind: 'organic', repeat: [2, 2] });

    const toothMat = new THREE.MeshStandardMaterial({
      color: 0xd8d3c2,
      map: boneTex,
      roughness: 0.22,
      metalness: 0.78,
    });

    const acidGlowMat = new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0x65a30d,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = 'runnerBody';
    root.add(this.bodyGroup);

    // Torse quadrupède félin allongé (pas de tubes dorsaux : 1:1 Alien³ Runner)
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 2.35, 8, 16), copperChitin);
    chest.rotation.x = Math.PI / 2 - 0.08;
    chest.position.set(0, 3.35, 0.55);
    chest.scale.set(0.95, 1.0, 0.88);
    this.bodyGroup.add(chest);

    const abdomen = new THREE.Mesh(new THREE.CapsuleGeometry(0.76, 2.05, 8, 14), tendonMat);
    abdomen.rotation.x = Math.PI / 2 + 0.1;
    abdomen.position.set(0, 3.05, -1.65);
    this.bodyGroup.add(abdomen);

    // Côtes thoraciques fines sans tubes dorsaux
    for (let r = 0; r < 5; r += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.98 - r * 0.05, 0.08, 6, 14, Math.PI * 1.15), copperChitin);
      rib.position.set(0, 3.25 - r * 0.06, 1.35 - r * 0.52);
      rib.rotation.z = -Math.PI * 0.08;
      this.bodyGroup.add(rib);
    }

    // Cou musclé + Tête & Dôme crânien cuivré lisse destructible
    this.headGroup = new THREE.Group();
    this.headGroup.name = 'runnerHead';
    this.headGroup.position.set(0, 3.85, 2.45);
    this.bodyGroup.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 1.25, 10), tendonMat);
    neck.rotation.x = Math.PI / 2 - 0.22;
    neck.position.set(0, -0.15, -0.35);
    this.headGroup.add(neck);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 1.48), copperChitin);
    jaw.position.set(0, -0.22, 0.72);
    this.headGroup.add(jaw);

    const innerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.82), acidGlowMat);
    innerJaw.position.set(0, -0.2, 1.45);
    this.headGroup.add(innerJaw);

    for (let t = -2; t <= 2; t += 1) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 5), toothMat);
      tooth.position.set(t * 0.14, -0.32, 1.35);
      tooth.rotation.x = Math.PI;
      this.headGroup.add(tooth);
    }

    // Point faible #1 : Dôme crânien cuivré lisse (Alien³)
    this.domeMesh = new THREE.Group();
    this.domeMesh.name = 'runnerSmoothDome';
    const cranium = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 1.95, 8, 16), smoothDomeMat);
    cranium.rotation.x = Math.PI / 2 + 0.18;
    cranium.position.set(0, 0.42, 0.18);
    this.domeMesh.add(cranium);
    this.headGroup.add(this.domeMesh);

    // 4 membres quadrupèdes digitigrades
    this.legs = [];
    for (const side of [-1, 1]) {
      // Pattes avant
      const foreLeg = new THREE.Group();
      foreLeg.position.set(side * 1.12, 3.15, 1.45);
      const fUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.45, 6, 10), copperChitin);
      fUpper.position.set(0, -0.78, 0.18);
      fUpper.rotation.x = -0.22;
      const fLower = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.55, 6, 10), tendonMat);
      fLower.position.set(0, -2.18, -0.02);
      fLower.rotation.x = 0.18;
      const fPaw = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 1.05), copperChitin);
      fPaw.position.set(0, -3.02, 0.32);
      foreLeg.add(fUpper, fLower, fPaw);
      for (let c = -1; c <= 1; c += 1) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.52, 5), toothMat);
        claw.rotation.x = Math.PI / 2;
        claw.position.set(c * 0.18, -3.08, 0.92);
        foreLeg.add(claw);
      }
      this.bodyGroup.add(foreLeg);
      this.legs.push({ group: foreLeg, phase: side > 0 ? 0 : Math.PI });

      // Pattes arrière digitigrades puissantes
      const hindLeg = new THREE.Group();
      hindLeg.position.set(side * 1.08, 2.95, -2.05);
      const hThigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.5, 6, 10), copperChitin);
      hThigh.position.set(0, -0.68, 0.22);
      hThigh.rotation.x = -0.45;
      const hShin = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.65, 6, 10), tendonMat);
      hShin.position.set(0, -1.98, -0.18);
      hShin.rotation.x = 0.38;
      const hFoot = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.36, 1.15), copperChitin);
      hFoot.position.set(0, -2.84, 0.24);
      hindLeg.add(hThigh, hShin, hFoot);
      this.bodyGroup.add(hindLeg);
      this.legs.push({ group: hindLeg, phase: side > 0 ? Math.PI : 0 });
    }

    // Point faible #2 : Queue fouettante segmentée destructible
    this.tailGroup = new THREE.Group();
    this.tailGroup.name = 'runnerWhipTail';
    this.tailGroup.position.set(0, 2.85, -2.95);
    for (let s = 0; s < 6; s += 1) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28 - s * 0.032, 0.32 - s * 0.032, 0.95, 8),
        copperChitin,
      );
      seg.rotation.x = Math.PI / 2;
      seg.position.set(0, -s * 0.12, -s * 0.88);
      this.tailGroup.add(seg);
    }
    const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.55, 4), toothMat);
    tailBlade.rotation.x = -Math.PI / 2;
    tailBlade.position.set(0, -0.72, -5.65);
    this.tailGroup.add(tailBlade);
    this.bodyGroup.add(this.tailGroup);

    // Ancrage exact au sol (min.y === 0)
    root.updateMatrixWorld(true);
    const bounds = getVisualBounds(root);
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-4) {
      this.bodyGroup.position.y -= bounds.min.y;
      root.updateMatrixWorld(true);
    }
    return root;
  }

  getDomeWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.domeMesh) return this.domeMesh.getWorldPosition(target);
    return target.copy(this.position).add(new THREE.Vector3(0, 4.4, 2.6));
  }

  getTailWorldPosition(target = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.tailGroup) {
      return target.set(0, -0.4, -3.5).applyMatrix4(this.tailGroup.matrixWorld);
    }
    return target.copy(this.position).add(new THREE.Vector3(0, 2.4, -5.2));
  }

  getWeakPoints() {
    const pts = [];
    if (this.domeIntact) pts.push({ id: 'dome', label: 'Dôme cuivré', position: this.getDomeWorldPosition(), radius: 1.65 });
    if (this.tailIntact) pts.push({ id: 'tail', label: 'Queue fouettante', position: this.getTailWorldPosition(), radius: 1.85 });
    return pts;
  }

  applyNet(duration = 3.8) {
    if (this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, duration);
    return true;
  }

  setVisionMode(mode = 'normal') {
    this.visionMode = mode;
    if (mode === 'thermal') {
      const thermalMat = ShaderManager.createThermalMaterial({ cold: false, intensity: 1.05 });
      overrideMaterials(this.mesh, thermalMat);
      return true;
    }
    if (mode === 'xeno') {
      const xenoMat = ShaderManager.createXenoVisionMaterial?.() ?? ShaderManager.createThermalMaterial({ cold: false, intensity: 1.35 });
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

    if (this.domeIntact) {
      const domePos = this.getDomeWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, domePos, closest);
      if (closest.distanceTo(domePos) <= 1.7 + radius) {
        return { part: 'dome', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    if (this.tailIntact) {
      const tailPos = this.getTailWorldPosition();
      getSegmentClosestPoint(segmentStart, segmentEnd, tailPos, closest);
      if (closest.distanceTo(tailPos) <= 1.9 + radius) {
        return { part: 'tail', hitPosition: closest.clone(), weakpoint: true };
      }
    }
    const center = this.position.clone().add(new THREE.Vector3(0, 3.0, 0));
    getSegmentClosestPoint(segmentStart, segmentEnd, center, closest);
    if (closest.distanceTo(center) <= 2.9 + radius) {
      return { part: 'body', hitPosition: closest.clone(), weakpoint: false };
    }
    return null;
  }

  takeDamage(amount, hitPosition = null) {
    if (this.isDead) return { damage: 0, killed: true, partBroken: null };
    let dmg = Math.max(0, Number(amount) || 0);
    let partBroken = null;

    if (hitPosition) {
      const domePos = this.getDomeWorldPosition();
      const tailPos = this.getTailWorldPosition();
      if (this.domeIntact && hitPosition.distanceTo(domePos) <= 2.35) {
        dmg *= 1.32;
        this.domeHealth -= dmg;
        if (this.domeHealth <= 0) {
          this.domeIntact = false;
          if (this.domeMesh) this.domeMesh.visible = false;
          partBroken = 'dome';
          audioSynth.playAcidSizzle?.();
        }
      } else if (this.tailIntact && hitPosition.distanceTo(tailPos) <= 2.55) {
        dmg *= 1.25;
        this.tailHealth -= dmg;
        if (this.tailHealth <= 0) {
          this.tailIntact = false;
          if (this.tailGroup) this.tailGroup.visible = false;
          partBroken = 'tail';
          audioSynth.playAcidSizzle?.();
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
      this.clearAcidProjectiles();
    }
    return { damage: dmg, killed: this.isDead, partBroken };
  }

  spawnAcidSpit(targetPos) {
    const origin = this.getDomeWorldPosition();
    const dir = targetPos.clone().add(new THREE.Vector3(0, 3.2, 0)).sub(origin).normalize();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xa3e635 }),
    );
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.acidProjectiles.push({
      mesh,
      dir,
      speed: this.isEnraged ? 74 : 60,
      damage: this.isEnraged ? 24 : 18,
      type: 'acid_spit',
      status: 'corrosion',
      lifetime: 2.8,
    });
    audioSynth.playAcidSizzle?.();
  }

  clearAcidProjectiles() {
    for (const proj of this.acidProjectiles) {
      if (proj.mesh) {
        this.scene.remove(proj.mesh);
        disposeObject3D(proj.mesh);
      }
    }
    this.acidProjectiles.length = 0;
  }

  update(delta, playerPos, playerCloaked = false, environment = null) {
    if (this.disposed || this.isDead) return null;
    const dt = Math.min(0.1, Math.max(0, Number(delta) || 0));
    this.animClock += dt;

    for (let i = this.acidProjectiles.length - 1; i >= 0; i -= 1) {
      const p = this.acidProjectiles[i];
      p.mesh.position.addScaledVector(p.dir, p.speed * dt);
      p.lifetime -= dt;
      if (p.lifetime <= 0) {
        this.scene.remove(p.mesh);
        disposeObject3D(p.mesh);
        this.acidProjectiles.splice(i, 1);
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
      const detectRange = playerCloaked ? (this.domeIntact ? 38 : 24) : 130;

      if (dist > 0.1 && dist < detectRange) {
        const dir = toPlayer.clone().normalize();
        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);

        if (dist > 7.5) {
          const rushMul = this.state === 'POUNCE' ? 1.7 : 1.0;
          this.position.addScaledVector(dir, this.moveSpeed * rushMul * dt);
        }
        if (environment?.sampleHeight) {
          this.position.y = environment.sampleHeight(this.position.x, this.position.z);
        }

        if (this.attackCooldown <= 0) {
          if (dist <= 9.0) {
            attackSignal = {
              type: this.tailIntact ? 'tail_whip' : 'claw_maul',
              damage: this.isEnraged ? 34 : 25,
              status: 'corrosion',
              range: this.tailIntact ? 9.5 : 7.5,
            };
            this.attackCooldown = this.isEnraged ? 1.15 : 1.55;
          } else if (dist <= 46) {
            this.spawnAcidSpit(playerPos);
            this.state = 'POUNCE';
            this.attackCooldown = this.isEnraged ? 2.1 : 2.9;
          }
        }
      }
    }

    // Animation galop quadrupède + fouet de queue
    const stride = this.animClock * (this.isEnraged ? 12.5 : 9.2);
    this.legs.forEach(({ group, phase }) => {
      group.rotation.x = Math.sin(stride + phase) * 0.55;
    });
    if (this.tailGroup && this.tailIntact) {
      this.tailGroup.rotation.y = Math.sin(this.animClock * 4.8) * 0.34;
    }
    this.mesh.position.copy(this.position);
    return attackSignal;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.clearAcidProjectiles();
    this.scene.remove(this.mesh);
    disposeObject3D(this.mesh);
  }
}
