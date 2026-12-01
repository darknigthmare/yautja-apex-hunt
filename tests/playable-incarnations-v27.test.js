import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { BIOME_HUNT_LAYOUTS } from '../src/data/BiomeHuntLayout.js';
import { BIOME_PROP_CATALOG, ENVIRONMENT_PERFORMANCE_BUDGETS } from '../src/data/BiomePropCatalog.js';
import { HUNT_LOCATIONS } from '../src/data/LoreCodex.js';
import { getMediaMapById } from '../src/data/MediaMapsAndArsenalCatalog.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { ShipNavigation } from '../src/world/ShipNavigation.js';
import { createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { NewbornBoss } from '../src/entities/NewbornBoss.js';
import { FalconerBoss } from '../src/entities/FalconerBoss.js';
import { AVAILABLE_HUNT_NPC_ARCHETYPES, HuntNPC } from '../src/entities/HuntNPC.js';
import { YautjaPlayer } from '../src/entities/YautjaPlayer.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { LevelEventDirector } from '../src/gameplay/LevelEventDirector.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { getVisualBounds } from '../src/utils/worldScale.js';
import { disposeObject3D } from '../src/utils/materialState.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexHtml = readFileSync(resolve(ROOT, 'index.html'), 'utf8');

test('V27 Hub: chaque porte du Vaisseau-Mère est 100% étanche (zéro trou latéral contournable) et chaque porte ouverte est librement franchissable', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    // Impostes pleines, vantaux rétractés et bouclier scellé arrière présents en 3D
    assert.ok(hub.group.getObjectByName('pressure-door-transoms'), 'impostes de porte absentes');
    assert.ok(hub.group.getObjectByName('pressure-door-retracted-leaves'), 'vantaux rétractés absents');
    assert.ok(hub.group.getObjectByName('rear-pressure-hatch-seal-slab'), 'panneau scellé arrière absent');

    const perf = hub.getPerformanceSnapshot();
    assert.ok(perf.drawCallEstimate <= 300, `drawCalls dépassés: ${perf.drawCallEstimate}`);
    assert.ok(perf.triangleEstimate <= 500_000, `triangles dépassés: ${perf.triangleEstimate}`);

    // 1. Chaque porte ouverte est librement franchissable de bout en bout (de -4 à +4 perpendiculairement)
    for (const door of hub.getDoors()) {
      if (door.state === 'sealed') {
        // L'écoutille arrière scellée doit physiquement bloquer le passage
        const pos = new THREE.Vector3(door.position.x, 0, door.position.z);
        hub.constrainPlayer(pos, 1.8);
        assert.ok(Math.abs(pos.z - door.position.z) > 1.5, `${door.id} scellée ne bloque pas le joueur`);
        continue;
      }
      assert.ok(door.width >= 10, `${door.id}: largeur trop étroite (${door.width})`);
      for (const offset of [-3.5, -1.5, 0, 1.5, 3.5]) {
        const pt = new THREE.Vector3(
          door.position.x + (door.axis === 'z' ? offset : 0),
          0,
          door.position.z + (door.axis === 'x' ? offset : 0),
        );
        const before = pt.clone();
        hub.constrainPlayer(pt, 1.8);
        assert.ok(pt.distanceTo(before) < 1e-4, `${door.id}: passage bloqué à offset ${offset}`);
      }
    }

    // 2. Preuve topologique d'étanchéité : bloquer la/les porte(s) d'un compartiment le rend 100% inatteignable
    const assertWatertight = (doorIds, targetStationId) => {
      const blockers = doorIds.map((id) => {
        const d = hub.getDoors().find((entry) => entry.id === id);
        assert.ok(d, `porte inconnue: ${id}`);
        return {
          id: `seal-check-${id}`,
          type: 'box',
          x: d.position.x,
          z: d.position.z,
          halfWidth: d.axis === 'x' ? d.width / 2 + 0.5 : 0.8,
          halfDepth: d.axis === 'z' ? d.width / 2 + 0.5 : 0.8,
        };
      });
      const nav = new ShipNavigation(hub.getBounds(), [...hub.getColliders(), ...blockers], { radius: 1.8 });
      const station = hub.getStation(targetStationId);
      assert.ok(station, `station inconnue: ${targetStationId}`);
      const route = nav.findRoute(new THREE.Vector3(0, 0, 20), station.approachPosition);
      assert.equal(route, null, `Fuite latérale détectée : ${targetStationId} reste atteignable malgré fermeture de ${doorIds.join('+')}`);
    };

    assertWatertight(['bridge-spine-gate'], 'bridge-navigation');
    assertWatertight(['cryo-spine-gate'], 'cryo-control');
    assertWatertight(['pods-spine-gate'], 'escape-pod-control');
    assertWatertight(['cleaner-spine-gate'], 'cleaner-lab-control');
    assertWatertight(['forge-spine-gate'], 'armory-forge');
    assertWatertight(['vault-starboard-gate'], 'trophy-vault');
    assertWatertight(['mission-spine-gate'], 'rear-airlock-control');
    assertWatertight(['hangar-spine-gate', 'hangar-airlock-gate'], 'vehicle-hangar');
    assertWatertight(['core-spine-gate', 'core-airlock-gate'], 'engine-core-control');

    // L'arrière du sas scellé (Z > 82) est 100% inaccessible
    const normalNav = new ShipNavigation(hub.getBounds(), hub.getColliders(), { radius: 1.8 });
    assert.equal(normalNav.findRoute(new THREE.Vector3(0, 0, 73), new THREE.Vector3(0, 0, 84)), null);
    assert.equal(normalNav.findRoute(new THREE.Vector3(0, 0, 73), new THREE.Vector3(-10, 0, 84)), null);
    assert.equal(normalNav.findRoute(new THREE.Vector3(0, 0, 73), new THREE.Vector3(10, 0, 84)), null);
  } finally {
    hub.dispose();
  }
});

test('V27: 2 nouveaux lieux 3D jouables (USM Auriga & Sanctuaire des Trois Ères) + 4 landmarks + 3 nouveaux PNJ 3D (41 au total)', () => {
  assert.equal(Object.keys(BIOME_DEFINITIONS).length, 14);
  assert.equal(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length, 41);

  assert.equal(getMediaMapById('map_usm_auriga_1997').biomeId, 'usm_auriga');
  assert.equal(getMediaMapById('map_kok_historical_2025').biomeId, 'killer_eras_sanctuary');

  const env = new Environment(new THREE.Scene());
  const expectedLandmarks = {
    usm_auriga: ['auriga_cloning_vats', 'betty_cargo_bay'],
    killer_eras_sanctuary: ['feudal_torii_dojo', 'viking_longship_wreck'],
  };
  try {
    for (const biomeId of ['usm_auriga', 'killer_eras_sanctuary']) {
      assert.ok(BIOME_HUNT_LAYOUTS[biomeId]);
      assert.ok(BIOME_PROP_CATALOG[biomeId]);
      assert.ok(HUNT_LOCATIONS.some((loc) => loc.id === biomeId));
      assert.ok(indexHtml.includes(`value="${biomeId}"`));

      env.setBiome(biomeId);
      const metrics = env.getLevelDesignSnapshot();
      assert.ok(env.obstacleColliders.length >= 25);
      assert.ok(metrics.drawCallEstimate <= ENVIRONMENT_PERFORMANCE_BUDGETS.maxDrawCalls);
      assert.ok(metrics.triangleEstimate <= ENVIRONMENT_PERFORMANCE_BUDGETS.maxTriangles);

      const propTypes = new Set(BIOME_PROP_CATALOG[biomeId].props.map((p) => p.type));
      for (const landmark of expectedLandmarks[biomeId]) {
        assert.ok(propTypes.has(landmark), `${biomeId}: landmark ${landmark} absent`);
      }

      const mapSvg = getMapMiniatureSvg({ id: `map_${biomeId}`, biomeId, name: BIOME_DEFINITIONS[biomeId].name });
      assert.match(mapSvg, /<svg/);
      assert.doesNotMatch(mapSvg, /JUNGLE HUMIDE/);

      const director = new LevelEventDirector(new THREE.Scene(), { rng: () => 0.5 });
      director.start({ huntId: biomeId === 'usm_auriga' ? 'newborn_auriga' : 'falconer_predator', biomeId });
      const spawns = director
        .update(70, { player: { position: new THREE.Vector3() } })
        .filter((s) => s.type === 'spawn_enemy')
        .map((s) => s.enemyType);
      director.dispose();
      assert.ok(spawns.length >= 3);
    }
  } finally {
    env.dispose();
  }

  // 3 nouveaux PNJ 3D + récolte physique sur usm_cloned_xeno
  const salvage = new TrophySalvage({ capacity: 6 });
  for (const type of ['usm_cloned_xeno', 'betty_mercenary', 'yautja_falcon_drone']) {
    const npc = new HuntNPC(type);
    const bounds = getVisualBounds(npc.mesh);
    assert.ok(bounds.max.y - bounds.min.y > 0.5);
    npc.setVisionMode('thermal');
    npc.setVisionMode('normal');
    if (type === 'usm_cloned_xeno') {
      npc.isDead = true;
      npc.position.set(0, 0, 0);
      npc.mesh.position.set(0, 0, 0);
      assert.equal(salvage.register(npc), true);
      const col = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
      assert.equal(col?.sourceId, 'usm_cloned_xeno');
    } else {
      npc.dispose();
    }
  }
  salvage.clear();
});

test('V27: Boss 3D #17 NewbornBoss (USM Auriga) et Boss 3D #18 FalconerBoss (Drone Faucon + Lame unique) + 18 cartes HTML & trophées', () => {
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.equal(huntIds.length, 18);
  for (const id of huntIds) {
    assert.ok(indexHtml.includes(`data-hunt="${id}"`), `Carte contrat manquante pour ${id}`);
  }
  assert.match(getHuntCardLogo('newborn_auriga', 80), /logo-hunt-newborn-auriga/);
  assert.match(getHuntCardLogo('falconer_predator', 80), /logo-hunt-falconer-predator/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_yautja_falconer_drone, 'falconer_predator');

  // Boss #17: NewbornBoss
  const newborn = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.newborn_auriga);
  assert.ok(newborn instanceof NewbornBoss);
  newborn.position.set(10, 4, -18);
  newborn.mesh.position.copy(newborn.position);
  newborn.mesh.updateMatrixWorld(true);
  const nbBounds = getVisualBounds(newborn.mesh);
  assert.ok(Math.abs(nbBounds.min.y - newborn.position.y) < 0.05);
  newborn.takeDamage(newborn.skullHealth + 50, newborn.getSkullWorldPosition());
  assert.equal(newborn.skullIntact, false);
  newborn.takeDamage(newborn.ribcageHealth + 50, newborn.getRibcageWorldPosition());
  assert.equal(newborn.ribcageIntact, false);
  assert.equal(newborn.setVisionMode('thermal'), true);
  assert.equal(newborn.setVisionMode('normal'), true);
  newborn.dispose();

  // Boss #18: FalconerBoss
  const falconer = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.falconer_predator);
  assert.ok(falconer instanceof FalconerBoss);
  falconer.position.set(-12, 3, -24);
  falconer.mesh.position.copy(falconer.position);
  falconer.mesh.updateMatrixWorld(true);
  const fcBodyBounds = getVisualBounds(falconer.mesh.getObjectByName('falconerBody'));
  assert.ok(Math.abs(fcBodyBounds.min.y - falconer.position.y) < 0.05);
  assert.ok(falconer.mesh.getObjectByName('falconerLongSingleBlade'));
  falconer.takeDamage(falconer.falconDroneHealth + 50, falconer.getFalconDroneWorldPosition());
  assert.equal(falconer.falconDroneIntact, false);
  falconer.takeDamage(falconer.maskHealth + 50, falconer.getMaskWorldPosition());
  assert.equal(falconer.maskIntact, false);
  assert.equal(falconer.setVisionMode('thermal'), true);
  assert.equal(falconer.setVisionMode('normal'), true);
  falconer.dispose();

  // Trophées 3D & 18 piédestaux dans MothershipHub
  for (const bossType of ['newbornAuriga', 'falconerPredator']) {
    const geom = createShipTrophyGeometry(bossType);
    assert.ok(geom.attributes.position.count > 100);
    assert.ok(geom.userData.features.includes('orbital-cavity'));
    geom.dispose();
  }
  const hub = new MothershipHub(new THREE.Scene());
  try {
    assert.equal(hub.trophyDisplays.size, 18);
    assert.ok(hub.trophyDisplays.has('newborn_auriga'));
    assert.ok(hub.trophyDisplays.has('falconer_predator'));
  } finally {
    hub.dispose();
  }
});

test('V27: Armes 3D visibles en main lors de la sélection + profils variantes propagés sur 100% des projectiles', () => {
  const player = new YautjaPlayer(new THREE.Scene());
  try {
    // Au départ (slot 1 = wristblades), aucune arme longue en main n'est visible
    assert.equal(player.syncSelectedWeaponVisuals(), null);
    for (const slot of [3, 4, 8, 9, 0, 10, 13]) {
      player.selectedWeapon = slot;
      assert.equal(player.syncSelectedWeaponVisuals(), slot);
      assert.equal(player.heldWeaponMeshes[slot].visible, true, `Arme 3D slot ${slot} devrait être visible`);
      for (const other of [3, 4, 8, 9, 0, 10, 13]) {
        if (other !== slot) assert.equal(player.heldWeaponMeshes[other].visible, false);
      }
    }

    // Variantes actives sur Arc (dek_badlands -> variant_dek_kinetic_bow)
    player.setSkin('dek_badlands');
    player.stamina = 100;
    player.selectedWeapon = 9;
    player.attack(new THREE.Vector3(0, 4, 40));
    const arrowProj = player.projectiles.at(-1);
    assert.equal(arrowProj.variantId, 'variant_dek_kinetic_bow');
    assert.ok(arrowProj.damage > 72);
    assert.ok(arrowProj.speed > 88);
  } finally {
    player.projectiles.forEach((p) => disposeObject3D(p.mesh));
    disposeObject3D(player.mesh);
  }
});
