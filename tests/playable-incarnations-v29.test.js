import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { BigChapBoss } from '../src/entities/BigChapBoss.js';
import { DeaconBoss } from '../src/entities/DeaconBoss.js';
import { createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { PHYSICAL_NPC_TROPHY_SOURCE_IDS } from '../src/gameplay/CraftRecipeReferences.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('V29 Hub: modèles 1:1 (Réacteur Plasma, Sas Iris & Pétales, Enclume Forge, Casiers, Astrolabe) et budget WebGL avec 22 boss', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    const reactor = hub.group.getObjectByName('engine-reactor-core');
    assert.equal(reactor.geometry.userData.canonModel, 'yautja_plasma_reactor_core');

    const irisRing = hub.group.getObjectByName('rear-airlock-hatch');
    assert.equal(irisRing.geometry.userData.canonModel, 'yautja_iris_airlock_ring');

    const irisPetals = hub.group.getObjectByName('rear-airlock-iris-petals');
    assert.equal(irisPetals.geometry.userData.canonModel, 'yautja_iris_airlock_petal');

    const forgeAnvil = hub.group.getObjectByName('molecular-forge-anvil-station');
    assert.equal(forgeAnvil.geometry.userData.canonModel, 'yautja_molecular_forge_anvil');

    const lockers = hub.group.getObjectByName('armory-loadout-locker-instances');
    assert.equal(lockers.geometry.userData.canonModel, 'yautja_armory_loadout_locker');

    const astrolabe = hub.group.getObjectByName('bridge-astrolabe-projector');
    assert.equal(astrolabe.geometry.userData.canonModel, 'yautja_bridge_astrolabe_projector');

    const snapshot = hub.getPerformanceSnapshot();
    assert.ok(snapshot.drawCallEstimate <= 300, `drawCallEstimate dépassé: ${snapshot.drawCallEstimate}`);
    assert.ok(snapshot.meshCount <= 300, `meshCount dépassé: ${snapshot.meshCount}`);
    assert.ok(snapshot.triangleEstimate <= 500000, `triangleEstimate dépassé: ${snapshot.triangleEstimate}`);
    assert.equal(hub.trophyDisplays.size, 22);
    assert.equal(hub.getStations().length, 32);
  } finally {
    hub.dispose();
  }
});

test('V29: 2 nouveaux lieux 3D (USCSS Nostromo & Planète 4 Nécropole = 18 biomes) + 3 nouveaux PNJ 3D (47 au total)', () => {
  assert.equal(Object.keys(BIOME_DEFINITIONS).length, 18);
  assert.equal(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length, 47);
  assert.ok(PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes('protomorph_covenant'));

  const env = new Environment(new THREE.Scene());
  try {
    for (const biomeId of ['nostromo_derelict_lv426', 'planet4_necropolis']) {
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

  const salvage = new TrophySalvage({ capacity: 6 });
  for (const type of ['nostromo_crew_survivor', 'covenant_colonist_trooper', 'protomorph_covenant']) {
    const npc = new HuntNPC(type);
    try {
      assert.ok(npc.mesh.isObject3D);
      npc.setVisionMode('thermal');
      npc.setVisionMode('normal');
      if (type === 'protomorph_covenant') {
        npc.isDead = true;
        npc.position.set(0, 0, 0);
        npc.mesh.position.set(0, 0, 0);
        assert.equal(salvage.register(npc), true);
        const col = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
        assert.equal(col?.sourceId, 'protomorph_covenant');
      }
    } finally {
      if (type !== 'protomorph_covenant') npc.dispose();
    }
  }
  salvage.clear();
});

test('V29: Boss 3D #21 BigChapBoss (Alien 1979) et Boss 3D #22 DeaconBoss (Planète 4) + 22 cartes HTML & trophées', () => {
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.equal(huntIds.length, 22);
  for (const id of huntIds) {
    assert.ok(indexHtml.includes(`data-hunt="${id}"`), `Carte contrat manquante pour ${id}`);
  }
  assert.match(getHuntCardLogo('big_chap_nostromo', 80), /logo-hunt-big-chap/);
  assert.match(getHuntCardLogo('deacon_necropolis', 80), /logo-hunt-deacon-apex/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_xeno_drone_1979, 'big_chap_nostromo');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_deacon_titan, 'deacon_necropolis');

  // Boss #21: BigChapBoss
  const bigChap = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.big_chap_nostromo);
  assert.ok(bigChap instanceof BigChapBoss);
  bigChap.position.set(10, 4, -20);
  bigChap.mesh.position.copy(bigChap.position);
  bigChap.mesh.updateMatrixWorld(true);
  const bcBounds = getVisualBounds(bigChap.mesh);
  assert.ok(Math.abs(bcBounds.min.y - bigChap.position.y) < 0.05);
  bigChap.takeDamage(bigChap.translucentDomeHealth + 50, bigChap.getDomeWorldPosition());
  assert.equal(bigChap.translucentDomeIntact, false);
  bigChap.takeDamage(bigChap.dorsalTubesHealth + 50, bigChap.getDorsalTubesWorldPosition());
  assert.equal(bigChap.dorsalTubesIntact, false);
  assert.equal(bigChap.setVisionMode('thermal'), true);
  assert.equal(bigChap.setVisionMode('normal'), true);
  bigChap.dispose();

  // Boss #22: DeaconBoss
  const deacon = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.deacon_necropolis);
  assert.ok(deacon instanceof DeaconBoss);
  deacon.position.set(-14, 3, -24);
  deacon.mesh.position.copy(deacon.position);
  deacon.mesh.updateMatrixWorld(true);
  const dcBounds = getVisualBounds(deacon.mesh);
  assert.ok(Math.abs(dcBounds.min.y - deacon.position.y) < 0.05);
  deacon.takeDamage(deacon.mitreCrestHealth + 50, deacon.getCrestWorldPosition());
  assert.equal(deacon.mitreCrestIntact, false);
  deacon.takeDamage(deacon.pathogenSacHealth + 50, deacon.getPathogenSacWorldPosition());
  assert.equal(deacon.pathogenSacIntact, false);
  assert.equal(deacon.setVisionMode('thermal'), true);
  assert.equal(deacon.setVisionMode('normal'), true);
  deacon.dispose();

  for (const bossType of ['bigChap', 'deaconApex']) {
    const geom = createShipTrophyGeometry(bossType);
    assert.ok(geom.attributes.position.count > 100);
    assert.ok(geom.userData.features.includes('orbital-cavity'));
    geom.dispose();
  }
});
