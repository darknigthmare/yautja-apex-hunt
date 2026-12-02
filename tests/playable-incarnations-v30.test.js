import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { OffspringBoss } from '../src/entities/OffspringBoss.js';
import { RedQueenBoss } from '../src/entities/RedQueenBoss.js';
import { createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import {
  PHYSICAL_NPC_TROPHY_SOURCE_IDS,
  normalizeCraftRecipeReference,
} from '../src/gameplay/CraftRecipeReferences.js';
import { TROPHY_CRAFT_RECIPES } from '../src/gameplay/YautjaTrophyCraftsmanshipForgeSystem.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const indexHtml = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('V30 Hub: 4 nouveaux modèles 1:1 (Consoles, Caisses, Cuves Cleaner, Collimateurs Forge), instancing piédestaux & budget WebGL 24 boss', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    const consoleChassis = hub.group.getObjectByName('forge-control-console-chassis');
    assert.equal(consoleChassis.geometry.userData.canonModel, 'yautja_tactical_console');

    const crateHull = hub.group.getObjectByName('forge-alloy-crate-hull');
    assert.equal(crateHull.geometry.userData.canonModel, 'yautja_munition_crate');

    const canisters = hub.group.getObjectByName('cleaner-containment-canisters');
    assert.equal(canisters.geometry.userData.canonModel, 'yautja_cleaner_bio_canister');

    const collimator = hub.group.getObjectByName('forge-manipulator-frame-fore');
    assert.equal(collimator.geometry.userData.canonModel, 'yautja_forge_collimator_arm');

    const beams = hub.group.getObjectByName('mission-pedestal-beams');
    assert.ok(beams?.isInstancedMesh && beams.count >= 24);

    const snapshot = hub.getPerformanceSnapshot();
    assert.ok(snapshot.drawCallEstimate <= 300, `drawCallEstimate dépassé: ${snapshot.drawCallEstimate}`);
    assert.ok(snapshot.meshCount <= 300, `meshCount dépassé: ${snapshot.meshCount}`);
    assert.ok(snapshot.triangleEstimate <= 500000, `triangleEstimate dépassé: ${snapshot.triangleEstimate}`);
    assert.ok(hub.trophyDisplays.size >= 24);
    assert.ok(hub.getStations().length >= 34);
  } finally {
    hub.dispose();
  }
});

test('V30: 2 nouveaux lieux 3D (Station Renaissance 2142 & Hadley\'s Hope LV-426 = 20 biomes) + 4 nouveaux PNJ 3D (51 au total)', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 20);
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 51);
  for (const id of ['renaissance_android_nd5', 'engineer_biomorph_guardian', 'weyland_combat_mech_t4']) {
    assert.ok(PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes(id), `${id} doit être récoltable`);
  }

  const env = new Environment(new THREE.Scene());
  try {
    for (const biomeId of ['renaissance_station_2142', 'hadleys_hope_colony']) {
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
  for (const type of ['renaissance_android_nd5', 'engineer_biomorph_guardian', 'weyland_combat_mech_t4', 'hadleys_colonial_marine']) {
    const npc = new HuntNPC(type);
    try {
      assert.ok(npc.mesh.isObject3D);
      npc.setVisionMode('thermal');
      npc.setVisionMode('normal');
      if (PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes(type)) {
        npc.isDead = true;
        npc.position.set(0, 0, 0);
        npc.mesh.position.set(0, 0, 0);
        assert.equal(salvage.register(npc), true);
        const col = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
        assert.equal(col?.sourceId, type);
      }
    } finally {
      if (!PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes(type)) npc.dispose();
    }
  }
  salvage.clear();
});

test('V30: Boss 3D #23 OffspringBoss & Boss 3D #24 RedQueenBoss + 24 cartes HTML, trophées et +6 recettes de forge débloquées (33/50)', () => {
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.ok(huntIds.length >= 24);
  for (const id of huntIds) {
    assert.ok(indexHtml.includes(`data-hunt="${id}"`), `Carte contrat manquante pour ${id}`);
  }
  assert.match(getHuntCardLogo('offspring_romulus', 80), /logo-hunt-offspring/);
  assert.match(getHuntCardLogo('red_queen_genocide', 80), /logo-hunt-red-queen/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.alien_base_offspring_romulus_hybrid, 'offspring_romulus');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_red_queen_hive_matriarch, 'red_queen_genocide');

  // Boss #23: OffspringBoss
  const offspring = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.offspring_romulus);
  assert.ok(offspring instanceof OffspringBoss);
  offspring.position.set(12, 4, -22);
  offspring.mesh.position.copy(offspring.position);
  offspring.mesh.updateMatrixWorld(true);
  const offBounds = getVisualBounds(offspring.mesh);
  assert.ok(Math.abs(offBounds.min.y - offspring.position.y) < 0.05);
  offspring.takeDamage(offspring.hybridSkullHealth + 50, offspring.getHybridSkullWorldPosition());
  assert.equal(offspring.hybridSkullIntact, false);
  offspring.takeDamage(offspring.sternalSpineHealth + 50, offspring.getSternalSpineWorldPosition());
  assert.equal(offspring.sternalSpineIntact, false);
  assert.equal(offspring.setVisionMode('thermal'), true);
  assert.equal(offspring.setVisionMode('normal'), true);
  offspring.dispose();

  // Boss #24: RedQueenBoss
  const redQueen = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.red_queen_genocide);
  assert.ok(redQueen instanceof RedQueenBoss);
  redQueen.position.set(-14, 3, -24);
  redQueen.mesh.position.copy(redQueen.position);
  redQueen.mesh.updateMatrixWorld(true);
  const rqBounds = getVisualBounds(redQueen.mesh);
  assert.ok(Math.abs(rqBounds.min.y - redQueen.position.y) < 0.05);
  redQueen.takeDamage(redQueen.crimsonCrestHealth + 50, redQueen.getCrimsonCrestWorldPosition());
  assert.equal(redQueen.crimsonCrestIntact, false);
  redQueen.takeDamage(redQueen.pheromoneSacHealth + 50, redQueen.getPheromoneSacWorldPosition());
  assert.equal(redQueen.pheromoneSacIntact, false);
  assert.equal(redQueen.setVisionMode('thermal'), true);
  assert.equal(redQueen.setVisionMode('normal'), true);
  redQueen.dispose();

  for (const bt of ['offspringRomulus', 'redQueenGenocide']) {
    const geom = createShipTrophyGeometry(bt);
    assert.ok(geom.attributes.position.count > 100);
    geom.dispose();
  }

  // Vérification des 6 recettes nouvellement débloquées (33/50 physiques)
  const expectedUnlocked = [
    ['craft_mask_xeno_skull_dome', 'big_chap_nostromo'],
    ['craft_shield_offspring_chitin', 'offspring_romulus'],
    ['craft_weapon_queen_spine_harpoon', 'red_queen_genocide'],
    ['craft_totem_romulus_renaissance', 'renaissance_android_nd5'],
    ['craft_shield_engineer_obsidian', 'engineer_biomorph_guardian'],
    ['craft_armor_weyland_titanium_harness', 'weyland_combat_mech_t4'],
  ];
  for (const [recipeId, expectedSource] of expectedUnlocked) {
    const recipe = TROPHY_CRAFT_RECIPES.find((r) => r.id === recipeId);
    const ref = normalizeCraftRecipeReference(recipe);
    assert.equal(ref.materialAvailability, 'physical_hunt', `${recipeId} doit être craftable physiquement`);
    assert.ok(ref.trophySourceIds.includes(expectedSource), `${recipeId} doit référencer ${expectedSource}`);
  }
  const physicalCount = TROPHY_CRAFT_RECIPES.filter((r) => normalizeCraftRecipeReference(r).materialAvailability === 'physical_hunt').length;
  assert.ok(physicalCount >= 33, `Attendu >= 33 recettes physiques, trouvé ${physicalCount}`);
});
