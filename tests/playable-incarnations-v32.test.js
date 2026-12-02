import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { Specimen6Boss } from '../src/entities/Specimen6Boss.js';
import { ScarfaceBoss } from '../src/entities/ScarfaceBoss.js';
import { createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { PHYSICAL_NPC_TROPHY_SOURCE_IDS } from '../src/gameplay/CraftRecipeReferences.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('V32 Hub: 28 boss (7N+7S piédestaux, 14+14 trophées, 38 stations) sous budget WebGL strict', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    const snapshot = hub.getPerformanceSnapshot();
    assert.ok(snapshot.drawCallEstimate <= 300, `drawCallEstimate dépassé: ${snapshot.drawCallEstimate}`);
    assert.ok(snapshot.meshCount <= 300, `meshCount dépassé: ${snapshot.meshCount}`);
    assert.ok(snapshot.triangleEstimate <= 500000, `triangleEstimate dépassé: ${snapshot.triangleEstimate}`);
    assert.ok(hub.trophyDisplays.size >= 28);
    assert.ok(hub.getStations().length >= 38);
  } finally {
    hub.dispose();
  }
});

test('V32: 2 nouveaux lieux 3D (BG-386 & Neonopolis 2030 = 24 biomes) + 4 castes Alien_base 3D (59 PNJ)', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 24);
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 59);
  for (const id of ['xeno_spitter', 'xeno_ravager', 'xeno_boiler', 'xenoborg_cyborg']) {
    assert.ok(PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes(id), `${id} doit être récoltable`);
  }

  const env = new Environment(new THREE.Scene());
  try {
    for (const biomeId of ['bg386_freyas_prospect', 'neonopolis_2030']) {
      assert.ok(indexHtml.includes(`value="${biomeId}"`), `Option manquante dans #planet-selector pour ${biomeId}`);
      env.setBiome(biomeId);
      assert.ok(env.obstacleColliders.length >= 40, `${biomeId} doit exposer des colliders 3D`);
      assert.equal(env.pointsOfInterest.length, 3);
      assert.equal(env.hazardZones.length, 2);
      const mini = getMapMiniatureSvg({ biomeId });
      assert.ok(mini.includes('<svg'), `Miniature manquante pour ${biomeId}`);
    }
  } finally {
    env.dispose();
  }

  const salvage = new TrophySalvage({ capacity: 8 });
  for (const type of ['xeno_spitter', 'xeno_ravager', 'xeno_boiler', 'xenoborg_cyborg']) {
    const npc = new HuntNPC(type);
    assert.ok(npc.mesh.isObject3D);
    npc.setVisionMode('thermal');
    npc.setVisionMode('normal');
    npc.isDead = true;
    npc.position.set(0, 0, 0);
    npc.mesh.position.set(0, 0, 0);
    assert.equal(salvage.register(npc), true);
    const col = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
    assert.equal(col?.sourceId, type);
  }
  salvage.clear();
});

test('V32: Boss 3D #27 Specimen6Boss & #28 ScarfaceBoss + 28 cartes HTML & trophées crâniens', () => {
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.ok(huntIds.length >= 28);
  for (const id of huntIds) {
    assert.ok(indexHtml.includes(`data-hunt="${id}"`), `Carte contrat manquante pour ${id}`);
  }
  assert.match(getHuntCardLogo('specimen_6_bg386', 80), /logo-hunt-specimen-six/);
  assert.match(getHuntCardLogo('scarface_neonopolis', 80), /logo-hunt-scarface/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.alien_base_specimen_six_warrior_apex, 'specimen_6_bg386');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_yautja_scarface_neonopolis, 'scarface_neonopolis');

  // Boss #27: Specimen6Boss
  const six = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.specimen_6_bg386);
  assert.ok(six instanceof Specimen6Boss);
  six.position.set(12, 4, -22);
  six.mesh.position.copy(six.position);
  six.mesh.updateMatrixWorld(true);
  const s6Bounds = getVisualBounds(six.mesh);
  assert.ok(Math.abs(s6Bounds.min.y - six.position.y) < 0.05);
  six.takeDamage(six.brandedDomeHealth + 50, six.getBrandedDomeWorldPosition());
  assert.equal(six.brandedDomeIntact, false);
  six.takeDamage(six.royalTubesHealth + 50, six.getRoyalTubesWorldPosition());
  assert.equal(six.royalTubesIntact, false);
  assert.equal(six.setVisionMode('thermal'), true);
  assert.equal(six.setVisionMode('normal'), true);
  six.dispose();

  // Boss #28: ScarfaceBoss
  const scarface = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.scarface_neonopolis);
  assert.ok(scarface instanceof ScarfaceBoss);
  scarface.position.set(-14, 3, -18);
  scarface.mesh.position.copy(scarface.position);
  scarface.mesh.updateMatrixWorld(true);
  const sfBounds = getVisualBounds(scarface.mesh);
  assert.ok(Math.abs(sfBounds.min.y - scarface.position.y) < 0.05);
  scarface.takeDamage(scarface.darkBladeMaskHealth + 50, scarface.getDarkBladeMaskWorldPosition());
  assert.equal(scarface.darkBladeMaskIntact, false);
  scarface.takeDamage(scarface.shoulderCasterHealth + 50, scarface.getShoulderCasterWorldPosition());
  assert.equal(scarface.shoulderCasterIntact, false);
  assert.equal(scarface.setVisionMode('thermal'), true);
  assert.equal(scarface.setVisionMode('normal'), true);
  scarface.dispose();

  for (const bt of ['specimenSix', 'scarfacePredator']) {
    const geom = createShipTrophyGeometry(bt);
    assert.ok(geom.attributes.position.count > 100);
    geom.dispose();
  }
});
