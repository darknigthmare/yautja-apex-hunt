import * as THREE from 'three';
import { ShaderManager } from '../Shaders.js';
import { audioSynth } from '../AudioSynthesizer.js';
import { captureBaseMaterials, overrideMaterials, restoreBaseMaterials } from '../utils/materialState.js';
import { getRuntimeTexture } from '../utils/runtimeTextures.js';
import { containsBossPartImpact, resolveBossGeometryImpact } from './BossProjectileGeometry.js';
import { getVisualBounds, getVisualCenter } from '../utils/worldScale.js';

export const ENGINEER_BOSS_TEXTURES = Object.freeze({
  bioSuit: '/assets/textures/yautja-stone.webp',
  jockeyBone: '/assets/textures/bouvetoya-pyramid-stone.webp',
  arcaneLattice: '/assets/textures/yautja-energy-lattice.webp',
});

export const ENGINEER_ATTACK_SPECS = Object.freeze({
  kinetic_slam: Object.freeze({ id: 'engineer_kinetic_slam', state: 'kinetic_slam', windup: 0.72, impact: 0.24, recovery: 0.62, cooldown: 2.6, range: 11.5 }),
  juggernaut_charge: Object.freeze({ id: 'engineer_juggernaut_charge', state: 'juggernaut_charge', windup: 0.85, impact: 0.95, recovery: 0.7, cooldown: 4.2, range: 15, speedKey: 'chargeSpeed' }),
  pathogen_barrage: Object.freeze({ id: 'engineer_pathogen_barrage', state: 'pathogen_barrage', windup: 0.55, impact: 0.2, recovery: 0.55, cooldown: 3.4, range: 54 }),
});

/**
 * Boss 3D procédural : Ingénieur Mala'kak — Dernier Architecte de LV-223 (3.2 m).
 * Équipé d'un heaume Space Jockey à trompe ossifiée (destructible), d'un noyau
 * d'ampoules de Pathogène Noir (destructible) et d'un canon biomécanique à énergie.
 */
export class EngineerBoss {
  constructor(scene) {
    if (!scene?.add) throw new TypeError('EngineerBoss requiert une scène THREE valide.');
    this.scene = scene;
    this.name = "Ingénieur Mala'kak — Dernier Architecte de LV-223";
    this.colliderRadius = 5.8;
    this.nativeHighDetail = true;

    this.maxHealth = 3050;
    this.health = 3050;
    this.isDead = false;
    this.isEnraged = false;
    this.isNetted = false;
    this.netTimer = 0;

    this.maxStamina = 1100;
    this.stamina = 1100;
    this.isExhausted = false;
    this.isToppled = false;
    this.toppleTimer = 0;
    this.isCarved = false;

    // Parties destructibles 1:1
    this.helmetIntact = true;
    this.ampouleCoreIntact = true;
    this.helmetHealth = 420;
    this.ampouleCoreHealth = 380;

    this.position = new THREE.Vector3(0, 0, -50);
    this.moveSpeed = 9.8;
    this.chargeSpeed = 19.5;
    this.enragedSpeed = 14.5;

    this.aiState = 'roam';
    this.attackCooldown = 0;
    this.attackSpecs = ENGINEER_ATTACK_SPECS;
    this.activeAttackType = null;
    this.activeAttackKind = null;
    this.attackStage = 'idle';
    this.attackStageTimer = 0;
    this.attackWindupTimer = 0;
    this.attackWindupDuration = 0;
    this.attackRecoveryTimer = 0;
    this.attackImpactReady = false;
    this.attackImpactConsumed = false;
    this.attackTelegraphAnnounced = false;
    this.attackSequence = 0;
    this.attackTravelRemaining = 0;
    this.attackDirection = new THREE.Vector3(0, 0, 1);
    this.attackTarget = new THREE.Vector3();
    this.projectiles = [];
    this.stridePhase = 0;

    this.mesh = this.createEngineerMesh();
    this.scene.add(this.mesh);
    captureBaseMaterials(this.mesh);

    this.helmetMesh = this.mesh.getObjectByName('engineerSpaceJockeyHelmet');
    this.ampouleCoreMesh = this.mesh.getObjectByName('engineerAmpouleCore');
    this.cannonMesh = this.mesh.getObjectByName('engineerArcaneCannon');
    this.leftLegMesh = this.mesh.getObjectByName('engineerLeftLeg');
    this.rightLegMesh = this.mesh.getObjectByName('engineerRightLeg');

    this.normalMaterial = this.mesh.children[0].material;
    this.thermalMaterial = ShaderManager.createThermalMaterial(0x9f7aea, 0.92);

    this.mesh.userData.nativeHighDetail = true;
    this.mesh.userData.archetype = 'engineerJuggernaut';
    this.mesh.userData.bossVisualArchetype = 'engineerJuggernaut';
    this.mesh.userData.bossVisualDetail = { archetype: 'engineerJuggernaut' };
    this.visualDetail = this.mesh;
  }

  createEngineerMesh() {
    const group = new THREE.Group();
    group.name = 'bossVisualDetail:engineerJuggernaut';

    const suitTex = getRuntimeTexture(ENGINEER_BOSS_TEXTURES.bioSuit);
    const boneTex = getRuntimeTexture(ENGINEER_BOSS_TEXTURES.jockeyBone);
    const latticeTex = getRuntimeTexture(ENGINEER_BOSS_TEXTURES.arcaneLattice);

    const suitMat = new THREE.MeshStandardMaterial({ color: 0x3b4454, map: suitTex, roughness: 0.44, metalness: 0.48 });
    const alabasterMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.48, metalness: 0.12 });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0x7a8596, map: boneTex, roughness: 0.42, metalness: 0.34 });
    const darkRibMat = new THREE.MeshStandardMaterial({ color: 0x1e2532, map: latticeTex, roughness: 0.34, metalness: 0.65 });
    const pathogenMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6, emissive: 0x6d28d9, emissiveIntensity: 1.65, roughness: 0.2, metalness: 0.28,
    });
    const energyMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.8, roughness: 0.16, metalness: 0.3,
    });

    // Jambes monumentales ancrées strictement à y = 0 (3.2m = 9.6 unités)
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.name = side < 0 ? 'engineerLeftLeg' : 'engineerRightLeg';
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 1.85), darkRibMat);
      foot.position.set(side * 1.12, 0.24, 0.28);
      leg.add(foot);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 2.25, 12), suitMat);
      shin.position.set(side * 1.12, 1.56, 0.04);
      leg.add(shin);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.5, 2.35, 12), suitMat);
      thigh.position.set(side * 1.12, 3.68, 0.02);
      leg.add(thigh);
      const kneePlate = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), darkRibMat);
      kneePlate.position.set(side * 1.12, 2.65, 0.36);
      leg.add(kneePlate);
      group.add(leg);
    }

    // Bassin & Torse biomécanique massif
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.28, 1.15, 14), darkRibMat);
    pelvis.position.set(0, 4.95, 0);
    group.add(pelvis);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(1.85, 18, 14), suitMat);
    torso.scale.set(1.06, 1.28, 0.84);
    torso.position.set(0, 6.45, 0.06);
    group.add(torso);

    // Côtes biomécaniques sculptées
    for (let i = 0; i < 4; i += 1) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(1.58 - i * 0.1, 0.14, 7, 16, Math.PI), darkRibMat);
      rib.position.set(0, 5.75 + i * 0.45, 0.62);
      group.add(rib);
    }

    // Épaulières Space Jockey
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), boneMat);
      pauldron.scale.set(1.18, 0.85, 1.15);
      pauldron.position.set(side * 2.25, 7.65, 0.05);
      group.add(pauldron);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 2.1, 10), suitMat);
      upperArm.position.set(side * 2.42, 6.35, 0.18);
      upperArm.rotation.z = side * 0.16;
      group.add(upperArm);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.95, 10), darkRibMat);
      forearm.position.set(side * 2.52, 4.75, 0.72);
      forearm.rotation.x = Math.PI / 4;
      group.add(forearm);
    }

    // Tête d'albâtre (révélée lorsque le heaume Space Jockey est brisé)
    const bareHead = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 12), alabasterMat);
    bareHead.scale.set(0.88, 1.16, 0.96);
    bareHead.position.set(0, 8.55, 0.18);
    group.add(bareHead);

    // PARTIE DESTRUCTIBLE #1 : Heaume Space Jockey à trompe ossifiée
    const helmetGroup = new THREE.Group();
    helmetGroup.name = 'engineerSpaceJockeyHelmet';
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.96, 14, 12), boneMat);
    dome.scale.set(0.96, 1.14, 1.24);
    dome.position.set(0, 8.62, 0.22);
    helmetGroup.add(dome);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.15, 10), boneMat);
    trunk.position.set(0, 7.55, 1.28);
    trunk.rotation.x = 0.56;
    helmetGroup.add(trunk);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), energyMat);
      eye.position.set(side * 0.36, 8.68, 1.05);
      helmetGroup.add(eye);
    }
    group.add(helmetGroup);

    // PARTIE DESTRUCTIBLE #2 : Noyau d'ampoules de Pathogène Noir (épaule dorsale gauche)
    const ampouleGroup = new THREE.Group();
    ampouleGroup.name = 'engineerAmpouleCore';
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.65, 1.15), darkRibMat);
    rack.position.set(-1.55, 7.85, -1.05);
    ampouleGroup.add(rack);
    for (let u = -1; u <= 1; u += 1) {
      const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.35, 9), pathogenMat);
      urn.position.set(-1.55 + u * 0.42, 8.25, -1.05);
      ampouleGroup.add(urn);
    }
    group.add(ampouleGroup);

    // Canon biomécanique à énergie sur l'avant-bras droit
    const cannonGroup = new THREE.Group();
    cannonGroup.name = 'engineerArcaneCannon';
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.1, 12), darkRibMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(2.58, 4.45, 2.1);
    cannonGroup.add(barrel);
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), energyMat);
    emitter.position.set(2.58, 4.45, 3.65);
    cannonGroup.add(emitter);
    group.add(cannonGroup);

    // Normalisation stricte du contact sol y = 0
    group.updateMatrixWorld(true);
    const bounds = getVisualBounds(group, { local: true });
    if (!bounds.isEmpty() && Math.abs(bounds.min.y) > 1e-5) {
      group.children.forEach((child) => { child.position.y -= bounds.min.y; });
    }

    group.position.copy(this.position);
    return group;
  }

  getHelmetWorldPosition() {
    this.mesh.updateWorldMatrix(true, true);
    return this.helmetMesh ? getVisualCenter(this.helmetMesh) : this.mesh.localToWorld(new THREE.Vector3(0, 8.6, 0.4));
  }

  getAmpouleCoreWorldPosition() {
    this.mesh.updateWorldMatrix(true, true);
    return this.ampouleCoreMesh ? getVisualCenter(this.ampouleCoreMesh) : this.mesh.localToWorld(new THREE.Vector3(-1.55, 8.0, -1.05));
  }

  getAimPoint() {
    if (this.ampouleCoreIntact) return this.getAmpouleCoreWorldPosition();
    return this.mesh.localToWorld(new THREE.Vector3(0, 6.2, 0));
  }

  breakHelmet() {
    if (!this.helmetIntact) return;
    this.helmetIntact = false;
    if (this.helmetMesh) this.helmetMesh.visible = false;
    this.triggerTopple(4.5);
  }

  breakAmpouleCore() {
    if (!this.ampouleCoreIntact) return;
    this.ampouleCoreIntact = false;
    if (this.ampouleCoreMesh) this.ampouleCoreMesh.visible = false;
    this.triggerTopple(5.5);
  }

  triggerTopple(durationSeconds = 5.0) {
    if (this.isDead || this.isToppled) return;
    this.cancelAttack('toppled');
    this.isToppled = true;
    this.toppleTimer = durationSeconds;
    this.aiState = 'toppled';
    audioSynth.playMonsterRoar();
  }

  resolveProjectileImpact(position, radius = 0.35, previousPosition = position) {
    return resolveBossGeometryImpact(this.mesh, position, radius, previousPosition);
  }

  takeDamage(amount, hitPoint = null) {
    if (this.isDead) return 0;
    let dmg = Math.max(0, Number(amount) || 0);
    if (!dmg) return 0;

    if (hitPoint?.isVector3) {
      if (this.helmetIntact && containsBossPartImpact(this.helmetMesh, hitPoint, 1.45)) {
        this.helmetHealth -= dmg;
        dmg *= 1.35;
        if (this.helmetHealth <= 0) this.breakHelmet();
      } else if (this.ampouleCoreIntact && containsBossPartImpact(this.ampouleCoreMesh, hitPoint, 1.55)) {
        this.ampouleCoreHealth -= dmg;
        dmg *= 1.5;
        if (this.ampouleCoreHealth <= 0) this.breakAmpouleCore();
      }
    }

    this.health = Math.max(0, this.health - dmg);
    if (!this.isEnraged && this.health <= this.maxHealth * 0.45) {
      this.isEnraged = true;
      audioSynth.playMonsterRoar();
    }
    if (this.health <= 0) {
      this.isDead = true;
      this.cancelAttack('dead');
      this.clearProjectiles();
      audioSynth.playMonsterRoar();
    }
    return dmg;
  }

  applyNet(duration = 4.0) {
    if (this.isDead) return;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, Number(duration) || 4.0);
    this.cancelAttack('netted');
  }

  setVisionMode(mode) {
    if (mode === 'thermal') {
      overrideMaterials(this.mesh, this.thermalMaterial);
    } else {
      restoreBaseMaterials(this.mesh);
    }
    return true;
  }

  spawnPathogenBolt(playerPos) {
    if (!this.scene || !playerPos?.isVector3) return;
    const origin = this.mesh.localToWorld(new THREE.Vector3(2.58, 4.45, 3.65));
    const dir = playerPos.clone().add(new THREE.Vector3(0, 3.6, 0)).sub(origin);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    dir.normalize();
    const boltGeo = new THREE.SphereGeometry(0.65, 10, 8);
    const boltMat = new THREE.MeshStandardMaterial({
      color: this.ampouleCoreIntact ? 0xa855f7 : 0x38bdf8,
      emissive: this.ampouleCoreIntact ? 0x7c3aed : 0x0284c7,
      emissiveIntensity: 2.0,
    });
    const bolt = new THREE.Mesh(boltGeo, boltMat);
    bolt.position.copy(origin);
    this.scene.add(bolt);
    this.projectiles.push({
      mesh: bolt,
      velocity: dir.multiplyScalar(38),
      damage: this.ampouleCoreIntact ? 36 : 24,
      damageType: this.ampouleCoreIntact ? 'acid' : 'energy',
      life: 4.5,
    });
  }

  clearProjectiles() {
    for (const proj of this.projectiles) {
      this.scene?.remove(proj.mesh);
      proj.mesh?.geometry?.dispose?.();
      proj.mesh?.material?.dispose?.();
    }
    this.projectiles = [];
  }

  updateProjectiles(delta) {
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      p.life -= delta;
      p.mesh.position.addScaledVector(p.velocity, delta);
      if (p.life <= 0) {
        this.scene?.remove(p.mesh);
        p.mesh?.geometry?.dispose?.();
        p.mesh?.material?.dispose?.();
        this.projectiles.splice(i, 1);
      }
    }
  }

  consumeAttackImpact() {
    if (!this.attackImpactReady || this.attackImpactConsumed) return false;
    this.attackImpactConsumed = true;
    return true;
  }

  startTelegraphedAttack(kind, playerPos) {
    const spec = this.attackSpecs[kind];
    if (!spec || this.activeAttackType) return false;
    this.activeAttackKind = kind;
    this.activeAttackType = spec.id;
    this.attackStage = 'windup';
    this.attackStageTimer = spec.windup;
    this.attackWindupDuration = spec.windup;
    this.attackWindupTimer = spec.windup;
    this.attackRecoveryTimer = 0;
    this.attackImpactReady = false;
    this.attackImpactConsumed = false;
    this.attackTelegraphAnnounced = true;
    this.attackSequence += 1;
    this.attackCooldown = spec.cooldown * (this.isEnraged ? 0.78 : 1);
    if (playerPos?.isVector3) {
      this.attackTarget.copy(playerPos);
      this.attackDirection.copy(playerPos).sub(this.position);
      this.attackDirection.y = 0;
      if (this.attackDirection.lengthSq() > 1e-8) this.attackDirection.normalize();
      else this.attackDirection.set(0, 0, 1);
      this.attackTravelRemaining = Math.min(28, Math.max(8, this.position.distanceTo(playerPos)));
    }
    this.aiState = spec.state;
    return true;
  }

  cancelAttack(nextState = this.isDead ? 'dead' : 'chase') {
    this.activeAttackType = null;
    this.activeAttackKind = null;
    this.attackStage = 'idle';
    this.attackStageTimer = 0;
    this.attackWindupTimer = 0;
    this.attackWindupDuration = 0;
    this.attackRecoveryTimer = 0;
    this.attackImpactReady = false;
    this.attackImpactConsumed = false;
    this.attackTelegraphAnnounced = false;
    this.attackTravelRemaining = 0;
    this.aiState = nextState;
  }

  updateTelegraphedAttack(delta, playerPos) {
    if (!this.activeAttackType) return false;
    const spec = this.attackSpecs[this.activeAttackKind];
    if (this.attackStage === 'windup') {
      this.aiState = spec.state;
      const angle = Math.atan2(this.attackDirection.x, this.attackDirection.z);
      const diff = Math.atan2(Math.sin(angle - this.mesh.rotation.y), Math.cos(angle - this.mesh.rotation.y));
      this.mesh.rotation.y += diff * Math.min(1, delta * 5);
      this.attackStageTimer = Math.max(0, this.attackStageTimer - delta);
      this.attackWindupTimer = this.attackStageTimer;
      if (this.attackStageTimer === 0) {
        this.attackStage = 'impact';
        this.attackStageTimer = spec.impact;
        this.attackImpactReady = true;
        if (this.activeAttackKind === 'pathogen_barrage') {
          this.spawnPathogenBolt(playerPos || this.attackTarget);
        }
      }
    } else if (this.attackStage === 'impact') {
      this.aiState = spec.state;
      if (spec.speedKey) {
        const speed = this[spec.speedKey] * (this.isExhausted ? 0.75 : 1);
        const travel = Math.min(this.attackTravelRemaining, speed * Math.min(delta, this.attackStageTimer));
        this.position.addScaledVector(this.attackDirection, travel);
        this.attackTravelRemaining -= travel;
      }
      this.attackStageTimer = Math.max(0, this.attackStageTimer - delta);
      if (this.attackStageTimer === 0) {
        this.attackStage = 'recovery';
        this.attackStageTimer = spec.recovery;
        this.attackRecoveryTimer = spec.recovery;
        this.attackImpactReady = false;
        this.aiState = 'recover';
      }
    } else if (this.attackStage === 'recovery') {
      this.attackStageTimer = Math.max(0, this.attackStageTimer - delta);
      this.attackRecoveryTimer = this.attackStageTimer;
      this.aiState = 'recover';
      if (this.attackStageTimer === 0) this.cancelAttack();
    }
    const boundary = Math.max(40, Number(this.arenaBoundary) || 350);
    this.position.x = THREE.MathUtils.clamp(this.position.x, -boundary, boundary);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -boundary, boundary);
    this.mesh.position.copy(this.position);
    return true;
  }

  update(delta, playerPos, isPlayerCloaked) {
    delta = Number.isFinite(delta) ? Math.max(0, delta) : 0;
    this.updateProjectiles(delta);
    if (this.isDead) { this.cancelAttack('dead'); return; }
    if (this.isToppled) {
      this.cancelAttack('toppled');
      this.toppleTimer = Math.max(0, this.toppleTimer - delta);
      if (this.toppleTimer === 0) { this.isToppled = false; this.aiState = 'chase'; }
      return;
    }
    if (this.isNetted) {
      this.cancelAttack('netted');
      this.netTimer = Math.max(0, this.netTimer - delta);
      if (this.netTimer === 0) { this.isNetted = false; this.aiState = 'chase'; }
      return;
    }
    this.attackCooldown = Math.max(0, this.attackCooldown - delta);
    if (this.updateTelegraphedAttack(delta, playerPos)) return;

    const distToPlayer = playerPos?.isVector3
      ? Math.hypot(playerPos.x - this.position.x, playerPos.z - this.position.z) : Infinity;
    const detectionRadius = isPlayerCloaked ? 32 : 220;
    if (distToPlayer < detectionRadius) {
      this.aiState = 'chase';
      const targetDir = playerPos.clone().sub(this.position);
      targetDir.y = 0;
      if (targetDir.lengthSq() > 1e-8) targetDir.normalize();
      const targetAngle = Math.atan2(targetDir.x, targetDir.z);
      const diff = Math.atan2(Math.sin(targetAngle - this.mesh.rotation.y), Math.cos(targetAngle - this.mesh.rotation.y));
      this.mesh.rotation.y += diff * Math.min(1, delta * 3.8);

      if (this.attackCooldown === 0) {
        if (distToPlayer <= this.attackSpecs.kinetic_slam.range) {
          this.startTelegraphedAttack('kinetic_slam', playerPos);
        } else if (distToPlayer <= 28) {
          this.startTelegraphedAttack('juggernaut_charge', playerPos);
        } else if (distToPlayer <= this.attackSpecs.pathogen_barrage.range) {
          this.startTelegraphedAttack('pathogen_barrage', playerPos);
        }
      }
      if (!this.activeAttackType) {
        const speed = this.isEnraged ? this.enragedSpeed : this.moveSpeed;
        const travel = Math.min(speed * delta, Math.max(0, distToPlayer - this.colliderRadius - 1.5));
        this.position.addScaledVector(targetDir, travel);
        this.stridePhase += delta * 5.2;
        if (this.leftLegMesh && this.rightLegMesh) {
          this.leftLegMesh.rotation.x = Math.sin(this.stridePhase) * 0.25;
          this.rightLegMesh.rotation.x = -Math.sin(this.stridePhase) * 0.25;
        }
      }
    } else {
      this.aiState = 'roam';
    }

    const boundary = Math.max(40, Number(this.arenaBoundary) || 350);
    this.position.x = THREE.MathUtils.clamp(this.position.x, -boundary, boundary);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -boundary, boundary);
    this.mesh.position.copy(this.position);
  }

  dispose() {
    this.clearProjectiles();
    restoreBaseMaterials(this.mesh);
    this.thermalMaterial.dispose?.();
    this.scene?.remove(this.mesh);
  }
}
