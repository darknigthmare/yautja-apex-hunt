import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { RunnerDragonBoss } from '../src/entities/RunnerDragonBoss.js';
import { TrackerBoss } from '../src/entities/TrackerBoss.js';
import { createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { PHYSICAL_NPC_TROPHY_SOURCE_IDS } from '../src/gameplay/CraftRecipeReferences.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { getVisualBounds } from '../src/utils/worldScale.js';
import { audioSynth } from '../src/AudioSynthesizer.js';

const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('V28 Hub: portes pressurisées animées à l’approche du joueur et écoutille arrière scellée', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    const leaves = hub.group.getObjectByName('pressure-door-retracted-leaves');
    assert.ok(leaves?.isInstancedMesh);
    assert.equal(leaves.geometry.userData.canonModel, 'yautja_chevron_pressure_door_leaf');
    assert.equal(hub.getDoorOpenProgress('rear-pressure-hatch'), 0);

    // Joueur au centre du Nexus (0, 0, 10) : loin de bridge-spine-gate (z=-52)
    const farPos = new THREE.Vector3(0, 0, 10);
    for (let i = 0; i < 40; i += 1) hub.update(0.1, false, farPos);
    assert.equal(hub.getDoorOpenProgress('bridge-spine-gate'), 0, 'la porte distante du pont doit se fermer');
    assert.equal(hub.getDoorOpenProgress('rear-pressure-hatch'), 0, 'l’écoutille arrière reste toujours scellée');

    const closedMatrix = new THREE.Matrix4();
    const openMatrix = new THREE.Matrix4();
    leaves.getMatrixAt(0, closedMatrix);

    // Le joueur s'approche devant bridge-spine-gate (0, 0, -48) : la porte coulisse et s'ouvre
    const nearBridge = new THREE.Vector3(0, 0, -48);
    for (let i = 0; i < 40; i += 1) hub.update(0.1, false, nearBridge);
    assert.equal(hub.getDoorOpenProgress('bridge-spine-gate'), 1, 'la porte doit s’ouvrir à l’approche du joueur');
    leaves.getMatrixAt(0, openMatrix);
    assert.notDeepEqual(closedMatrix.toArray(), openMatrix.toArray(), 'les matrices des vantaux doivent réellement se déplacer');

    // SFX pneumatique utilisable en headless
    const sfx = audioSynth.playPressureDoorSlide(true);
    assert.equal(sfx.opening, true);
  } finally {
    hub.dispose();
  }
});

test('V28 Hub: modèles 1:1 (Drop Pods AVP 2004, Scout Ship, Gunship, Cryo, Trône, Cleaner) et budget WebGL avec 20 boss', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    const escapePods = hub.group.getObjectByName('escape-pod-hull-instances');
    assert.equal(escapePods.geometry.userData.canonModel, 'avp_2004_drop_pod');
    assert.ok(escapePods.geometry.userData.canonFeatures.includes('six_radial_stabilizer_petals'));
    assert.ok(escapePods.geometry.userData.canonFeatures.includes('hex_heatshield'));

    const hangarPod = hub.group.getObjectByName('hangar-pod');
    assert.equal(hangarPod.userData.canonModel, 'avp_2004_drop_pod');

    const hangarScout = hub.group.getObjectByName('hangar-scout');
    assert.equal(hangarScout.userData.canonModel, 'yautja_scout_ship_p2_avpr');

    const hangarShuttle = hub.group.getObjectByName('hangar-shuttle');
    assert.equal(hangarShuttle.userData.canonModel, 'yautja_gunship_shuttle');

    const parkedCraft = hub.group.getObjectByName('hangar-parked-hunt-craft');
    assert.equal(parkedCraft.geometry.userData.canonModel, 'yautja_scout_ship_p2_avpr');

    const cryoShells = hub.group.getObjectByName('cryo-pod-shell-instances');
    assert.equal(cryoShells.geometry.userData.canonModel, 'yautja_cryo_sarcophagus_kok');

    const pilotThrone = hub.group.getObjectByName('bridge-pilot-throne');
    assert.equal(pilotThrone.userData.canonModel, 'yautja_bridge_pilot_throne');

    const cleanerTable = hub.group.getObjectByName('cleaner-surgery-slab');
    assert.equal(cleanerTable.geometry.userData.canonModel, 'wolf_cleaner_autopsy_table_avpr');

    const snapshot = hub.getPerformanceSnapshot();
    assert.ok(snapshot.drawCallEstimate <= 300, `drawCallEstimate dépassé: ${snapshot.drawCallEstimate}`);
    assert.ok(snapshot.meshCount <= 300, `meshCount dépassé: ${snapshot.meshCount}`);
    assert.ok(snapshot.triangleEstimate <= 500000, `triangleEstimate dépassé: ${snapshot.triangleEstimate}`);
    assert.equal(hub.trophyDisplays.size, 20);
    assert.equal(hub.getStations().length, 30);
  } finally {
    hub.dispose();
  }
});

test('V28: 2 nouveaux lieux 3D (Fiorina 161 & Planète-Réserve = 16 biomes) + 3 nouveaux PNJ 3D (44 au total)', () => {
  assert.equal(Object.keys(BIOME_DEFINITIONS).length, 16);
  assert.equal(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length, 44);
  assert.ok(PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes('hell_hound_predators'));

  const env = new Environment(new THREE.Scene());
  try {
    for (const biomeId of ['fiorina_fury_161', 'game_preserve_planet']) {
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
  for (const type of ['hell_hound_predators', 'fiorina_inmate', 'weyland_biohazard_commando']) {
    const npc = new HuntNPC(type);
    try {
      assert.ok(npc.mesh.isObject3D);
      npc.setVisionMode('thermal');
      npc.setVisionMode('normal');
      if (type === 'hell_hound_predators') {
        npc.isDead = true;
        npc.position.set(0, 0, 0);
        npc.mesh.position.set(0, 0, 0);
        assert.equal(salvage.register(npc), true);
        const col = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
        assert.equal(col?.sourceId, 'hell_hound_predators');
      }
    } finally {
      if (type !== 'hell_hound_predators') npc.dispose();
    }
  }
  salvage.clear();
});

test('V28: Boss 3D #19 RunnerDragonBoss (Fiorina 161) et Boss 3D #20 TrackerBoss (Hell-Hounds) + 20 cartes HTML & trophées', () => {
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.equal(huntIds.length, 20);
  for (const id of huntIds) {
    assert.ok(indexHtml.includes(`data-hunt="${id}"`), `Carte contrat manquante pour ${id}`);
  }
  assert.match(getHuntCardLogo('runner_dragon_fiorina', 80), /logo-hunt-runner-dragon/);
  assert.match(getHuntCardLogo('tracker_predator', 80), /logo-hunt-tracker-predator/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_xeno_runner_dog_alien, 'runner_dragon_fiorina');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_yautja_tracker_flute, 'tracker_predator');

  // Boss #19: RunnerDragonBoss
  const runner = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.runner_dragon_fiorina);
  assert.ok(runner instanceof RunnerDragonBoss);
  runner.position.set(12, 4, -20);
  runner.mesh.position.copy(runner.position);
  runner.mesh.updateMatrixWorld(true);
  const rBounds = getVisualBounds(runner.mesh);
  assert.ok(Math.abs(rBounds.min.y - runner.position.y) < 0.05);
  runner.takeDamage(runner.domeHealth + 50, runner.getDomeWorldPosition());
  assert.equal(runner.domeIntact, false);
  runner.takeDamage(runner.tailHealth + 50, runner.getTailWorldPosition());
  assert.equal(runner.tailIntact, false);
  assert.equal(runner.setVisionMode('thermal'), true);
  assert.equal(runner.setVisionMode('normal'), true);
  runner.dispose();

  // Boss #20: TrackerBoss
  const tracker = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.tracker_predator);
  assert.ok(tracker instanceof TrackerBoss);
  tracker.position.set(-14, 3, -22);
  tracker.mesh.position.copy(tracker.position);
  tracker.mesh.updateMatrixWorld(true);
  const tBodyBounds = getVisualBounds(tracker.mesh.getObjectByName('trackerBody'));
  assert.ok(Math.abs(tBodyBounds.min.y - tracker.position.y) < 0.05);
  assert.ok(tracker.mesh.getObjectByName('trackerTusksBiomask'));
  assert.ok(tracker.mesh.getObjectByName('trackerHellHoundPack'));
  tracker.takeDamage(tracker.houndPackHealth + 50, tracker.getHoundPackWorldPosition());
  assert.equal(tracker.houndPackIntact, false);
  tracker.takeDamage(tracker.tusksMaskHealth + 50, tracker.getMaskWorldPosition());
  assert.equal(tracker.tusksMaskIntact, false);
  assert.equal(tracker.setVisionMode('thermal'), true);
  assert.equal(tracker.setVisionMode('normal'), true);
  tracker.dispose();

  // Trophées 3D dédiés
  for (const bossType of ['runnerDragon', 'trackerPredator']) {
    const geom = createShipTrophyGeometry(bossType);
    assert.ok(geom.attributes.position.count > 100);
    assert.ok(geom.userData.features.includes('orbital-cavity'));
    geom.dispose();
  }
});
