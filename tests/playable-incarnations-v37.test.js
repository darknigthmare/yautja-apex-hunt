import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { RavagerXenomorphBoss } from '../src/entities/RavagerXenomorphBoss.js';
import { MonicaQueenBoss } from '../src/entities/MonicaQueenBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V37_BIOMES = ['pine_ridge_desert_1991', 'pine_barrens_1993'];
const V37_BOSS_CONTRACTS = [
  { id: 'ravager_elite_blade', bossType: 'xenoRavager', cls: RavagerXenomorphBoss, part1: 'ravagerCrestIntact', part2: 'ravagerBladesIntact', part1Pos: 'getRavagerCrestWorldPosition', part2Pos: 'getRavagerBladesWorldPosition' },
  { id: 'monica_red_queen_895', bossType: 'monicaRedQueen', cls: MonicaQueenBoss, part1: 'monicaCrownIntact', part2: 'monicaMutagenSacIntact', part1Pos: 'getMonicaCrownWorldPosition', part2Pos: 'getMonicaMutagenSacWorldPosition' },
];
const V37_NPCS = [
  'mike_harrigan_lapd',
  'royce_mercenary_2010',
  'quinn_mckenna_ranger',
  'thia_badlands_scout',
];

test('V37 : les 2 nouveaux biomes (Pine Ridge 1991 et Pine Barrens 1993) montent en 3D jusqu’à 34 biomes', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 34);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V37_BIOMES) {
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

test('V37 : les Boss #37 Xénomorphe Ravager et #38 Monica Reine Rouge sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 38);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 38);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_xeno_ravager_blades, 'ravager_elite_blade');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.alien_base_monica_leon_895, 'monica_red_queen_895');
  const scene = new THREE.Scene();

  for (const spec of V37_BOSS_CONTRACTS) {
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
      const res1 = boss.takeDamage(1400, p1);
      assert.equal(boss[spec.part1], false, `${spec.part1} doit se briser sur coup ciblé`);
      assert.ok(res1.partBroken, `${spec.id} doit renvoyer partBroken sur rupture de ${spec.part1}`);

      const p2 = boss[spec.part2Pos]();
      const res2 = boss.takeDamage(1400, p2);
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

test('V37 : les 4 héros Alien_base (79 PNJ / 117 archétypes runtime) sont sculptés en 3D et récoltables', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 79);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V37_NPCS) {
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

test('V37 : le Hub possède 2 pièces dédiées (Aile Contrats d’Élite & Sanctuaire d’Élite) avec Level Streaming dynamique', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="pine_ridge_desert_1991"'));
  assert.ok(html.includes('value="pine_barrens_1993"'));
  assert.ok(html.includes('data-hunt="ravager_elite_blade"'));
  assert.ok(html.includes('data-hunt="monica_red_queen_895"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const zoneIds = new Set(hub.getZones().map((z) => z.id));
    assert.ok(zoneIds.has('apex-contract-wing'), 'La pièce dédiée apex-contract-wing doit exister');
    assert.ok(zoneIds.has('trophy-sanctuary-wing'), 'La pièce dédiée trophy-sanctuary-wing doit exister');

    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 38, 'Le Hub doit exposer au moins 38 stations de contrats');
    assert.ok(stations.some((s) => s.zoneId === 'apex-contract-wing'), 'Les contrats d’élite (#33+) doivent être hébergés dans apex-contract-wing');
    assert.equal(hub.getStation('contract-console-ravager_elite_blade')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.getStation('contract-console-monica_red_queen_895')?.zoneId, 'apex-contract-wing');
    assert.equal(hub.trophyDisplays.get('ravager_elite_blade')?.userData.zone, 'trophy-sanctuary-wing');
    assert.equal(hub.trophyDisplays.get('monica_red_queen_895')?.userData.zone, 'trophy-sanctuary-wing');

    // Budget global (toutes pièces chargées) toujours strictement <= 300 draws & 500k tris
    const globalMetrics = hub.getPerformanceSnapshot();
    assert.ok(globalMetrics.drawCallEstimate <= 300, `Hub V37 dépasse 300 draw calls (${globalMetrics.drawCallEstimate})`);
    assert.ok(globalMetrics.meshCount <= 300, `Hub V37 dépasse 300 meshes (${globalMetrics.meshCount})`);
    assert.ok(globalMetrics.triangleEstimate <= 500000, `Hub V37 dépasse 500 000 triangles (${globalMetrics.triangleEstimate})`);

    // Level Streaming : dans apex-contract-wing (loin des portes), les 11 autres pièces se déchargent
    const deepWing = hub.updateRoomStreaming(new THREE.Vector3(-48, 0, -76));
    assert.equal(deepWing.activeZoneId, 'apex-contract-wing');
    assert.deepEqual(deepWing.loadedRooms, ['apex-contract-wing']);
    assert.equal(deepWing.unloadedRooms.length, deepWing.totalRooms - 1);
    assert.equal(hub.landmarks.get('mission-nexus').visible, false);
    assert.equal(hub.landmarks.get('trophy-vault').visible, false);
    assert.equal(hub.compartmentLandmarks.get('trophy-sanctuary-wing').visible, false);
    assert.equal(hub.compartmentLandmarks.get('apex-contract-wing').visible, true);
    assert.ok(deepWing.streamingSavingsPercent >= 65, `Économie streaming attendue >= 65% (${deepWing.streamingSavingsPercent}%)`);
    assert.ok(deepWing.activeDrawCallEstimate < 100, `Draws actifs attendus < 100 dans apex-contract-wing (${deepWing.activeDrawCallEstimate})`);

    // Préchargement fluide à l'approche de la porte vers bridge-cockpit
    const nearBridgeDoor = hub.updateRoomStreaming(new THREE.Vector3(-32, 0, -66));
    assert.ok(nearBridgeDoor.loadedRooms.includes('apex-contract-wing'));
    assert.ok(nearBridgeDoor.loadedRooms.includes('bridge-cockpit'));
    assert.equal(hub.compartmentLandmarks.get('bridge-cockpit').visible, true);

    // Dans trophy-sanctuary-wing, seul le sanctuaire reste chargé & les animations des autres pièces sont suspendues
    const sanctuarySnap = hub.updateRoomStreaming(new THREE.Vector3(46, 0, -76));
    assert.equal(sanctuarySnap.activeZoneId, 'trophy-sanctuary-wing');
    assert.deepEqual(sanctuarySnap.loadedRooms, ['trophy-sanctuary-wing']);
    const nexusHolo = hub.group.getObjectByName('hologram-goliath');
    const rotBefore = nexusHolo.rotation.y;
    hub.update(0.25, false, new THREE.Vector3(46, 0, -76));
    assert.equal(nexusHolo.rotation.y, rotBefore, 'Les hologrammes des pièces déchargées ne doivent pas consommer de CPU');

    // Désactivation du streaming recharge toutes les pièces proprement
    assert.equal(hub.setRoomStreamingEnabled(false), true);
    assert.equal(hub.landmarks.get('mission-nexus').visible, true);
    assert.equal(hub.landmarks.get('trophy-vault').visible, true);
  } finally {
    hub.dispose();
  }
});
