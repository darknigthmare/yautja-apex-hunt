import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { PraetorianRoyalBoss } from '../src/entities/PraetorianRoyalBoss.js';
import { GargantuaWarlordBoss } from '../src/entities/GargantuaWarlordBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V38_BIOMES = ['mount_fuji_1993', 'yellowstone_geysers_1999'];
const V38_BOSS_CONTRACTS = [
  { id: 'praetorian_royal_guard', bossType: 'xenoPraetorian', cls: PraetorianRoyalBoss, part1: 'praetorianCrestIntact', part2: 'praetorianCarapaceIntact', part1Pos: 'getPraetorianCrestWorldPosition', part2Pos: 'getPraetorianCarapaceWorldPosition' },
  { id: 'gargantua_titan_warlord', bossType: 'gargantuaWarlord', cls: GargantuaWarlordBoss, part1: 'warlordMaskIntact', part2: 'warlordBatteryIntact', part1Pos: 'getWarlordMaskWorldPosition', part2Pos: 'getWarlordBatteryWorldPosition' },
];
const V38_NPCS = [
  'dutch_schaefer_2025',
  'king_willie_voodoo',
  'dillon_fiorina_161',
  'rook_romulus_android',
];

test('V38 : les 2 nouveaux biomes (Mont Fuji 1993 et Yellowstone 1999) montent en 3D jusqu’à 36 biomes', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 36);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V38_BIOMES) {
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

test('V38 : les Boss #39 Prétorien Garde Royale et #40 Gargantua Seigneur de Guerre Titan sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 40);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 40);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_xeno_praetorian_royal, 'praetorian_royal_guard');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_yautja_gargantua_warlord, 'gargantua_titan_warlord');
  const scene = new THREE.Scene();

  for (const spec of V38_BOSS_CONTRACTS) {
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
      const res1 = boss.takeDamage(1500, p1);
      assert.equal(boss[spec.part1], false, `${spec.part1} doit se briser sur coup ciblé`);
      assert.ok(res1.partBroken, `${spec.id} doit renvoyer partBroken sur rupture de ${spec.part1}`);

      const p2 = boss[spec.part2Pos]();
      const res2 = boss.takeDamage(1500, p2);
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

test('V38 : les 4 icônes Alien_base (83 PNJ / 123 archétypes runtime) sont sculptées en 3D et récoltables', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 83);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V38_NPCS) {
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

test('V38 : le Hub accueille 40 contrats/trophées dans le budget WebGL strict et compacte les InstancedMesh par pièce en GPU streaming', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="mount_fuji_1993"'));
  assert.ok(html.includes('value="yellowstone_geysers_1999"'));
  assert.ok(html.includes('data-hunt="praetorian_royal_guard"'));
  assert.ok(html.includes('data-hunt="gargantua_titan_warlord"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 40, `Le Hub doit exposer au moins 40 stations de contrats (${stations.length})`);
    assert.equal(hub.getStation('contract-console-praetorian_royal_guard')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.getStation('contract-console-gargantua_titan_warlord')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.trophyDisplays.get('praetorian_royal_guard')?.userData.zone, 'trophy-sanctuary-wing');
    assert.equal(hub.trophyDisplays.get('gargantua_titan_warlord')?.userData.zone, 'trophy-sanctuary-wing');

    // Budget global (40 boss, toutes pièces chargées) strictement <= 300 draws, <= 300 meshes, <= 500 000 tris
    const globalMetrics = hub.getPerformanceSnapshot();
    assert.ok(globalMetrics.drawCallEstimate <= 300, `Hub V38 dépasse 300 draw calls (${globalMetrics.drawCallEstimate})`);
    assert.ok(globalMetrics.meshCount <= 300, `Hub V38 dépasse 300 meshes (${globalMetrics.meshCount})`);
    assert.ok(globalMetrics.triangleEstimate <= 500000, `Hub V38 dépasse 500 000 triangles (${globalMetrics.triangleEstimate})`);

    // Streaming GPU par pièce + compaction des micro-décors InstancedMesh
    const apexSnap = hub.updateRoomStreaming(new THREE.Vector3(-48, 0, -76));
    assert.equal(apexSnap.activeZoneId, 'apex-contract-wing');
    assert.ok(apexSnap.streamedInstancedMeshCount >= 10, `Attendu >= 10 InstancedMesh streamés (${apexSnap.streamedInstancedMeshCount})`);
    assert.ok(apexSnap.totalInstanceCount >= 5000, `Attendu >= 5000 instances totales indexées (${apexSnap.totalInstanceCount})`);
    assert.ok(apexSnap.activeInstanceCount < apexSnap.totalInstanceCount * 0.2, `Les instances actives doivent chuter sous 20% dans apex-contract-wing (${apexSnap.activeInstanceCount}/${apexSnap.totalInstanceCount})`);
    assert.ok(apexSnap.streamingSavingsPercent >= 70, `Économie draw calls attendue >= 70% (${apexSnap.streamingSavingsPercent}%)`);
    assert.ok(apexSnap.triangleSavingsPercent >= 65, `Économie triangles GPU attendue >= 65% (${apexSnap.triangleSavingsPercent}%)`);

    const sanctuarySnap = hub.updateRoomStreaming(new THREE.Vector3(46, 0, -76));
    assert.equal(sanctuarySnap.activeZoneId, 'trophy-sanctuary-wing');
    assert.ok(sanctuarySnap.streamingSavingsPercent >= 70, `Économie draw calls attendue >= 70% dans sanctuary (${sanctuarySnap.streamingSavingsPercent}%)`);
    assert.ok(sanctuarySnap.triangleSavingsPercent >= 65, `Économie triangles GPU attendue >= 65% dans sanctuary (${sanctuarySnap.triangleSavingsPercent}%)`);

    // Désactivation du streaming restaure exactement toutes les instances et les métriques globales
    assert.equal(hub.setRoomStreamingEnabled(false), true);
    const restored = hub.getPerformanceSnapshot();
    assert.equal(restored.drawCallEstimate, globalMetrics.drawCallEstimate);
    assert.equal(restored.triangleEstimate, globalMetrics.triangleEstimate);
  } finally {
    hub.dispose();
  }
});
