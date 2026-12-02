import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { WarlordGrendelBoss } from '../src/entities/WarlordGrendelBoss.js';
import { AhabElderBoss } from '../src/entities/AhabElderBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TROPHY_CRAFT_RECIPES } from '../src/gameplay/YautjaTrophyCraftsmanshipForgeSystem.js';
import { normalizeCraftRecipeReference } from '../src/gameplay/CraftRecipeReferences.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V33_BIOMES = ['katanga_refinery_lv895', 'siberia_cold_war_1991'];
const V33_BOSS_CONTRACTS = [
  { id: 'warlord_grendel_kok', bossType: 'warlordGrendel', cls: WarlordGrendelBoss, part1: 'warCrownIntact', part2: 'heavyCannonIntact', part1Pos: 'getWarCrownWorldPosition', part2Pos: 'getHeavyCannonWorldPosition' },
  { id: 'ahab_elder_lv223', bossType: 'ahabElder', cls: AhabElderBoss, part1: 'scarredMaskIntact', part2: 'engineerRifleIntact', part1Pos: 'getScarredMaskWorldPosition', part2Pos: 'getEngineerRifleWorldPosition' },
];
const V33_NPCS = [
  'xeno_lurker',
  'xeno_prowler',
  'xeno_exploder',
  'xeno_k_series_yellow',
];

test('V33 : les 2 nouveaux biomes (Katanga/LV-895 et Sibérie 1991) montent en 3D jusqu’à 26 biomes', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 26);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V33_BIOMES) {
      assert.ok(BIOME_DEFINITIONS[biomeId], `Biome ${biomeId} manquant dans BIOME_DEFINITIONS`);
      env.setBiome(biomeId);
      assert.equal(env.currentBiome, biomeId);
      assert.ok(env.obstacleColliders.length >= 40, `${biomeId} doit générer des colliders physiques`);
      assert.equal(env.pointsOfInterest.length, 3, `${biomeId} doit générer 3 POI`);
      assert.equal(env.hazardZones.length, 2, `${biomeId} doit générer 2 hazards environnementaux`);
      const svg = getMapMiniatureSvg({ biomeId, id: biomeId, name: BIOME_DEFINITIONS[biomeId].label });
      assert.ok(svg.includes('<svg') && !svg.includes('undefined'), `Miniature SVG invalide pour ${biomeId}`);
    }
  } finally {
    env.dispose?.();
  }
});

test('V33 : les Boss #29 Warlord Grendel et #30 Ahab Elder sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 30);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 30);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_ahab_elder_persée, 'ahab_elder_lv223');
  const scene = new THREE.Scene();

  for (const spec of V33_BOSS_CONTRACTS) {
    const def = HUNT_DEFINITIONS[spec.id];
    assert.ok(def, `Contrat ${spec.id} introuvable`);
    assert.equal(def.bossType, spec.bossType);
    const boss = createBoss(scene, def);
    try {
      assert.ok(boss instanceof spec.cls, `${spec.id} doit instancier ${spec.cls.name}`);
      assert.equal(boss.nativeHighDetail, true, `${spec.id} doit être un boss HD natif`);
      assert.equal(boss.mesh.userData.nativeHighDetail, true);
      boss.mesh.updateMatrixWorld(true);
      const bounds = getVisualBounds(boss.mesh);
      assert.ok(Math.abs(bounds.min.y - boss.position.y) < 0.05, `${spec.id} doit être ancré au sol (min.y=${bounds.min.y})`);
      assert.equal(boss[spec.part1], true);
      assert.equal(boss[spec.part2], true);

      const p1 = boss[spec.part1Pos]();
      const res1 = boss.takeDamage(1200, p1);
      assert.equal(boss[spec.part1], false, `${spec.part1} doit se briser sur coup ciblé`);
      assert.ok(res1.partBroken, `${spec.id} doit renvoyer partBroken sur rupture de ${spec.part1}`);

      const p2 = boss[spec.part2Pos]();
      const res2 = boss.takeDamage(1200, p2);
      assert.equal(boss[spec.part2], false, `${spec.part2} doit se briser sur coup ciblé`);
      assert.ok(res2.partBroken, `${spec.id} doit renvoyer partBroken sur rupture de ${spec.part2}`);

      assert.equal(boss.setVisionMode('thermal'), true);
      assert.equal(boss.setVisionMode('normal'), true);

      const trophy = createShipTrophyGeometry(spec.bossType);
      assert.ok(trophy.userData.features.includes('orbital-cavity'), `Trophée ${spec.bossType} doit inclure orbital-cavity`);
      trophy.dispose();

      const logo = getHuntCardLogo(spec.id);
      assert.ok(logo.includes('<svg') && !logo.includes('logo-yautja'), `Logo SVG dédié requis pour ${spec.id}`);
    } finally {
      boss.dispose();
    }
  }
});

test('V33 : les 4 dernières castes Xénomorphes Alien_base (63 PNJ) sont sculptées en 3D et débloquent la forge acide', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 63);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V33_NPCS) {
    assert.ok(AVAILABLE_HUNT_NPC_ARCHETYPES[npcType], `Archétype PNJ ${npcType} absent`);
    const npc = new HuntNPC(npcType);
    try {
      assert.ok(npc.mesh.isObject3D, `Mesh 3D manquant pour ${npcType}`);
      let meshCount = 0;
      npc.mesh.traverse((o) => { if (o.isMesh) meshCount += 1; });
      assert.ok(meshCount >= 6, `${npcType} doit avoir une géométrie 3D sculptée (${meshCount} meshes)`);
      npc.setVisionMode('thermal');
      npc.setVisionMode('normal');
      npc.isDead = true;
      npc.position.set(0, 0, 0);
      npc.mesh.position.set(0, 0, 0);
      assert.equal(salvage.register(npc), true, `${npcType} doit être récoltable au TrophySalvage`);
      const collected = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
      assert.equal(collected?.sourceId, npcType);
    } finally {
      npc.dispose();
    }
  }
  salvage.clear();

  const acidFlail = TROPHY_CRAFT_RECIPES.find((r) => r.id === 'craft_weapon_acid_flail_vertebrae');
  const acidRef = normalizeCraftRecipeReference(acidFlail);
  assert.equal(acidRef.materialAvailability, 'physical_hunt');
  assert.ok(acidRef.trophySourceIds.includes('xeno_exploder'));
  assert.ok(acidRef.trophySourceIds.includes('xeno_spitter'));

  const physicalCount = TROPHY_CRAFT_RECIPES.filter((r) => normalizeCraftRecipeReference(r).materialAvailability === 'physical_hunt').length;
  assert.ok(physicalCount >= 41, `Attendu >= 41 recettes physiques, trouvé ${physicalCount}`);
});

test('V33 : le Vaisseau-Mère Hub supporte les 30 boss, 30 cartes HTML et reste sous budget WebGL strict', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="katanga_refinery_lv895"'));
  assert.ok(html.includes('value="siberia_cold_war_1991"'));
  assert.ok(html.includes('data-hunt="warlord_grendel_kok"'));
  assert.ok(html.includes('data-hunt="ahab_elder_lv223"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 30, 'Le Hub doit exposer au moins 30 stations de contrats de chasse');
    const metrics = hub.getPerformanceSnapshot();
    assert.ok(metrics.drawCallEstimate <= 300, `Hub V33 dépasse 300 draw calls (${metrics.drawCallEstimate})`);
    assert.ok(metrics.meshCount <= 300, `Hub V33 dépasse 300 meshes (${metrics.meshCount})`);
    assert.ok(metrics.triangleEstimate <= 500000, `Hub V33 dépasse 500 000 triangles (${metrics.triangleEstimate})`);
  } finally {
    hub.dispose();
  }
});
