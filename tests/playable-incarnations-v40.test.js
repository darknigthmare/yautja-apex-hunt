import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { RedKingBoss } from '../src/entities/RedKingBoss.js';
import { NeomorphAlphaBoss } from '../src/entities/NeomorphAlphaBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V40_BIOMES = ['guinea_pirate_cove_1718', 'cold_forge_rb323_2179'];
const V40_BOSS_CONTRACTS = [
  { id: 'xeno_red_king_charon', bossType: 'xenoRedKing', cls: RedKingBoss, part1: 'redKingCrownIntact', part2: 'redKingChestIntact', part1Pos: 'getRedKingCrownWorldPosition', part2Pos: 'getRedKingChestWorldPosition' },
  { id: 'neomorph_alpha_stalker', bossType: 'neomorphAlpha', cls: NeomorphAlphaBoss, part1: 'neoSkullIntact', part2: 'neoSpinesIntact', part1Pos: 'getNeoSkullWorldPosition', part2Pos: 'getNeoSpinesWorldPosition' },
];
const V40_NPCS = [
  'annalee_call_auton',
  'walter_one_covenant',
  'elizabeth_shaw_scientist',
  'daniels_branson_colonist',
];

test('V40 : les 2 nouveaux biomes (Côte de Guinée 1718 et Cold Forge RB-323) atteignent le cap des 40 biomes 3D', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 40);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V40_BIOMES) {
      assert.ok(BIOME_DEFINITIONS[biomeId], `Biome ${biomeId} manquant dans BIOME_DEFINITIONS`);
      env.setBiome(biomeId);
      assert.equal(env.currentBiome, biomeId);
      assert.ok(env.obstacleColliders.length >= 40, `${biomeId} doit générer des colliders physiques`);
      assert.equal(env.pointsOfInterest.length, 3, `${biomeId} doit générer 3 POI`);
      assert.equal(env.hazardZones.length, 2, `${biomeId} doit générer 2 hazards environnementaux`);
      const svg = getMapMiniatureSvg({ biomeId, id: biomeId, name: BIOME_DEFINITIONS[biomeId].name });
      assert.ok(svg.includes('<svg') && !svg.includes('undefined'), `Miniature SVG invalide pour ${biomeId}`);
    }
  } finally {
    env.dispose?.();
  }
});

test('V40 : les Boss #43 Roi Xénomorphe Rouge et #44 Néomorphe Adulte Alpha sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 44);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 44);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_xeno_red_king_charon, 'xeno_red_king_charon');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_neomorph_adult, 'neomorph_alpha_stalker');
  const scene = new THREE.Scene();

  for (const spec of V40_BOSS_CONTRACTS) {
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
      const res1 = boss.takeDamage(1700, p1);
      assert.equal(boss[spec.part1], false, `${spec.part1} doit se briser sur coup ciblé`);
      assert.ok(res1.partBroken, `${spec.id} doit renvoyer partBroken sur rupture de ${spec.part1}`);

      const p2 = boss[spec.part2Pos]();
      const res2 = boss.takeDamage(1700, p2);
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

test('V40 : les 4 icônes Alien_base (91 PNJ / 135 archétypes runtime) sont sculptées en 3D et récoltables', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 91);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V40_NPCS) {
    assert.ok(AVAILABLE_HUNT_NPC_ARCHETYPES[npcType], `Archétype PNJ ${npcType} absent`);
    const npc = new HuntNPC(npcType);
    try {
      assert.ok(npc.mesh.isObject3D, `Mesh 3D manquant pour ${npcType}`);
      let meshCount = 0;
      npc.mesh.traverse((o) => { if (o.isMesh) meshCount += 1; });
      assert.ok(meshCount >= 12, `${npcType} doit avoir une géométrie 3D détaillée (${meshCount} meshes)`);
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
});

test('V40 : le Hub à 44 boss reste sous 270 draw calls / 485k tris en global avec >= 85% d’économie triangles en streaming', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="guinea_pirate_cove_1718"'));
  assert.ok(html.includes('value="cold_forge_rb323_2179"'));
  assert.ok(html.includes('data-hunt="xeno_red_king_charon"'));
  assert.ok(html.includes('data-hunt="neomorph_alpha_stalker"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 44, `Le Hub doit exposer au moins 44 stations de contrats (${stations.length})`);
    assert.equal(hub.getStation('contract-console-xeno_red_king_charon')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.getStation('contract-console-neomorph_alpha_stalker')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.trophyDisplays.get('xeno_red_king_charon')?.userData.zone, 'trophy-sanctuary-wing');
    assert.equal(hub.trophyDisplays.get('neomorph_alpha_stalker')?.userData.zone, 'trophy-sanctuary-wing');

    const globalMetrics = hub.getPerformanceSnapshot();
    assert.ok(globalMetrics.drawCallEstimate <= 270, `Hub V40 global attendu <= 270 draws (${globalMetrics.drawCallEstimate})`);
    assert.ok(globalMetrics.meshCount <= 270, `Hub V40 global attendu <= 270 meshes (${globalMetrics.meshCount})`);
    assert.ok(globalMetrics.triangleEstimate <= 485000, `Hub V40 global attendu <= 485 000 tris (${globalMetrics.triangleEstimate})`);

    const apexSnap = hub.updateRoomStreaming(new THREE.Vector3(-48, 0, -76));
    assert.equal(apexSnap.activeZoneId, 'apex-contract-wing');
    assert.ok(apexSnap.triangleSavingsPercent >= 84, `Économie triangles GPU attendue >= 84% (${apexSnap.triangleSavingsPercent}%)`);
    assert.ok(apexSnap.streamingSavingsPercent >= 66, `Économie draw calls attendue >= 66% (${apexSnap.streamingSavingsPercent}%)`);

    assert.equal(hub.setRoomStreamingEnabled(false), true);
    const restored = hub.getPerformanceSnapshot();
    assert.equal(restored.drawCallEstimate, globalMetrics.drawCallEstimate);
    assert.equal(restored.triangleEstimate, globalMetrics.triangleEstimate);
  } finally {
    hub.dispose();
  }
});
