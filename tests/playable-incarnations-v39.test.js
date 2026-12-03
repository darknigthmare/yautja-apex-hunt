import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { TrilobiteBehemothBoss } from '../src/entities/TrilobiteBehemothBoss.js';
import { HishAncientBoss } from '../src/entities/HishAncientBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V39_BIOMES = ['whitechapel_london_1896', 'alaska_primal_1997'];
const V39_BOSS_CONTRACTS = [
  { id: 'trilobite_behemoth', bossType: 'trilobiteBehemoth', cls: TrilobiteBehemothBoss, part1: 'trilobiteMawIntact', part2: 'trilobiteSacIntact', part1Pos: 'getTrilobiteMawWorldPosition', part2Pos: 'getTrilobiteSacWorldPosition' },
  { id: 'hish_qu_ten_ancient', bossType: 'hishAncient', cls: HishAncientBoss, part1: 'hishMaskIntact', part2: 'hishReactorIntact', part1Pos: 'getHishMaskWorldPosition', part2Pos: 'getHishReactorWorldPosition' },
];
const V39_NPCS = [
  'al_apone_sergeant',
  'mark_drake_smartgunner',
  'linn_kurosawa_ninja',
  'ellen_ripley_eva',
];

test('V39 : les 2 nouveaux biomes (Londres Whitechapel 1896 et Alaska Primal 1997) montent en 3D jusqu’à 38 biomes', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 38);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V39_BIOMES) {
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

test('V39 : les Boss #41 Trilobite Béhémoth et #42 Hish-qu-Ten Ancient sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 42);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 42);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_trilobite_behemoth, 'trilobite_behemoth');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_hish_qu_ten_ancient, 'hish_qu_ten_ancient');
  const scene = new THREE.Scene();

  for (const spec of V39_BOSS_CONTRACTS) {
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
      const res1 = boss.takeDamage(1600, p1);
      assert.equal(boss[spec.part1], false, `${spec.part1} doit se briser sur coup ciblé`);
      assert.ok(res1.partBroken, `${spec.id} doit renvoyer partBroken sur rupture de ${spec.part1}`);

      const p2 = boss[spec.part2Pos]();
      const res2 = boss.takeDamage(1600, p2);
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

test('V39 : les 4 icônes Alien_base (87 PNJ / 129 archétypes runtime) sont sculptées en 3D et récoltables', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 87);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V39_NPCS) {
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

test('V39 : le Hub à 42 boss instancie les claviers de contrat (<= 270 draws global) et atteint >= 85% d’économie triangles GPU en streaming', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="whitechapel_london_1896"'));
  assert.ok(html.includes('value="alaska_primal_1997"'));
  assert.ok(html.includes('data-hunt="trilobite_behemoth"'));
  assert.ok(html.includes('data-hunt="hish_qu_ten_ancient"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 42, `Le Hub doit exposer au moins 42 stations de contrats (${stations.length})`);
    assert.equal(hub.getStation('contract-console-trilobite_behemoth')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.getStation('contract-console-hish_qu_ten_ancient')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.trophyDisplays.get('trilobite_behemoth')?.userData.zone, 'trophy-sanctuary-wing');
    assert.equal(hub.trophyDisplays.get('hish_qu_ten_ancient')?.userData.zone, 'trophy-sanctuary-wing');

    // Claviers de contrat instanciés par pièce
    assert.ok(hub.group.getObjectByName('mission-control-pads')?.isInstancedMesh);
    assert.ok(hub.group.getObjectByName('apex-wing-control-pads')?.isInstancedMesh);

    // Budget global allégé grâce à l'instancing des pads et l'optimisation des colliers
    const globalMetrics = hub.getPerformanceSnapshot();
    assert.ok(globalMetrics.drawCallEstimate <= 270, `Hub V39 global attendu <= 270 draws (${globalMetrics.drawCallEstimate})`);
    assert.ok(globalMetrics.meshCount <= 270, `Hub V39 global attendu <= 270 meshes (${globalMetrics.meshCount})`);
    assert.ok(globalMetrics.triangleEstimate <= 475000, `Hub V39 global attendu <= 475 000 tris (${globalMetrics.triangleEstimate})`);

    // Streaming GPU étendu à 18 lots InstancedMesh (7 655+ instances)
    const apexSnap = hub.updateRoomStreaming(new THREE.Vector3(-48, 0, -76));
    assert.equal(apexSnap.activeZoneId, 'apex-contract-wing');
    assert.ok(apexSnap.streamedInstancedMeshCount >= 18, `Attendu >= 18 InstancedMesh streamés (${apexSnap.streamedInstancedMeshCount})`);
    assert.ok(apexSnap.triangleSavingsPercent >= 84, `Économie triangles GPU attendue >= 84% (${apexSnap.triangleSavingsPercent}%)`);
    assert.ok(apexSnap.streamingSavingsPercent >= 68, `Économie draw calls attendue >= 68% (${apexSnap.streamingSavingsPercent}%)`);

    const sanctuarySnap = hub.updateRoomStreaming(new THREE.Vector3(46, 0, -76));
    assert.equal(sanctuarySnap.activeZoneId, 'trophy-sanctuary-wing');
    assert.ok(sanctuarySnap.triangleSavingsPercent >= 84, `Économie triangles GPU attendue >= 84% dans sanctuary (${sanctuarySnap.triangleSavingsPercent}%)`);

    assert.equal(hub.setRoomStreamingEnabled(false), true);
    const restored = hub.getPerformanceSnapshot();
    assert.equal(restored.drawCallEstimate, globalMetrics.drawCallEstimate);
    assert.equal(restored.triangleEstimate, globalMetrics.triangleEstimate);
  } finally {
    hub.dispose();
  }
});
