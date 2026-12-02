import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { EnforcerPredatorBoss } from '../src/entities/EnforcerPredatorBoss.js';
import { BigMamaBoss } from '../src/entities/BigMamaBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V36_BIOMES = ['charon_station_1993', 'innominata_labyrinth_1993'];
const V36_BOSS_CONTRACTS = [
  { id: 'enforcer_predator_council', bossType: 'enforcerPredator', cls: EnforcerPredatorBoss, part1: 'enforcerMaskIntact', part2: 'enforcerCasterIntact', part1Pos: 'getEnforcerMaskWorldPosition', part2Pos: 'getEnforcerCasterWorldPosition' },
  { id: 'big_mama_matriarch', bossType: 'bigMamaPredator', cls: BigMamaBoss, part1: 'matriarchMaskIntact', part2: 'matriarchCasterIntact', part1Pos: 'getMatriarchMaskWorldPosition', part2Pos: 'getMatriarchCasterWorldPosition' },
];
const V36_NPCS = [
  'jenette_vasquez_smartgunner',
  'william_hudson_marine',
  'amanda_ripley_engineer',
  'rain_carradine_rebel',
];

test('V36 : les 2 nouveaux biomes (Station Charon 1993 et Station Innominata Labyrinthe) montent en 3D jusqu’à 32 biomes', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 32);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V36_BIOMES) {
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

test('V36 : les Boss #35 Exécuteur du Grand Conseil et #36 Big Mama Matriarche sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 36);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 36);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_yautja_enforcer_council, 'enforcer_predator_council');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_yautja_big_mama, 'big_mama_matriarch');
  const scene = new THREE.Scene();

  for (const spec of V36_BOSS_CONTRACTS) {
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

test('V36 : les 4 héros Alien_base (75 PNJ / 111 archétypes runtime) sont sculptés en 3D et récoltables', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 75);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V36_NPCS) {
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

test('V36 : le Vaisseau-Mère Hub supporte les 36 boss (46 stations), 36 cartes HTML et reste sous budget WebGL strict', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="charon_station_1993"'));
  assert.ok(html.includes('value="innominata_labyrinth_1993"'));
  assert.ok(html.includes('data-hunt="enforcer_predator_council"'));
  assert.ok(html.includes('data-hunt="big_mama_matriarch"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 36, 'Le Hub doit exposer au moins 36 stations de contrats de chasse');
    const metrics = hub.getPerformanceSnapshot();
    assert.ok(metrics.drawCallEstimate <= 300, `Hub V36 dépasse 300 draw calls (${metrics.drawCallEstimate})`);
    assert.ok(metrics.meshCount <= 300, `Hub V36 dépasse 300 meshes (${metrics.meshCount})`);
    assert.ok(metrics.triangleEstimate <= 500000, `Hub V36 dépasse 500 000 triangles (${metrics.triangleEstimate})`);
  } finally {
    hub.dispose();
  }
});
