import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { KaailAlphaBoss } from '../src/entities/KaailAlphaBoss.js';
import { CleopatraBoss } from '../src/entities/CleopatraBoss.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { SHIP_TROPHY_BOSS_TYPES, createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { DOCUMENTED_PREY_SUBJECT_MODELS } from '../src/data/PreyReferenceMetadata.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import { getVisualBounds } from '../src/utils/worldScale.js';

const V34_BIOMES = ['lv1201_forward_pods', 'lethe_port_hills'];
const V34_BOSS_CONTRACTS = [
  { id: 'kaail_alpha_predator', bossType: 'kaailAlpha', cls: KaailAlphaBoss, part1: 'amengiHelmIntact', part2: 'boneSickleIntact', part1Pos: 'getAmengiHelmWorldPosition', part2Pos: 'getBoneSickleWorldPosition' },
  { id: 'cleopatra_predator', bossType: 'cleopatraPredator', cls: CleopatraBoss, part1: 'pharaohMaskIntact', part2: 'solarCasterIntact', part1Pos: 'getPharaohMaskWorldPosition', part2Pos: 'getSolarCasterWorldPosition' },
];
const V34_NPCS = [
  'alexa_lex_woods_hunter',
  'borgia_cyber_samurai',
  'galgo_helder_mercenary',
  'corrigan_lethe_miner',
];

test('V34 : les 2 nouveaux biomes (LV-1201 Forward Pods et Lethe Port Hills) montent en 3D jusqu’à 28 biomes', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 28);
  const scene = new THREE.Scene();
  const env = new Environment(scene);
  try {
    for (const biomeId of V34_BIOMES) {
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

test('V34 : les Boss #31 Kaail Alpha et #32 Cleopatra sont natifs HD, ancrés au sol et destructibles', () => {
  assert.ok(Object.keys(HUNT_DEFINITIONS).length >= 32);
  assert.ok(SHIP_TROPHY_BOSS_TYPES.length >= 32);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.alien_base_alpha_predator_kaail, 'kaail_alpha_predator');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.alien_base_cleopatra_predator, 'cleopatra_predator');
  const scene = new THREE.Scene();

  for (const spec of V34_BOSS_CONTRACTS) {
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

test('V34 : les 4 nouveaux PNJ Alien_base (67 PNJ) sont sculptés en 3D et récoltables au TrophySalvage', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 67);
  const salvage = new TrophySalvage({ capacity: 8 });

  for (const npcType of V34_NPCS) {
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

test('V34 : le Vaisseau-Mère Hub supporte les 32 boss (balises instanciées), 32 cartes HTML et reste sous budget WebGL strict', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('value="lv1201_forward_pods"'));
  assert.ok(html.includes('value="lethe_port_hills"'));
  assert.ok(html.includes('data-hunt="kaail_alpha_predator"'));
  assert.ok(html.includes('data-hunt="cleopatra_predator"'));

  const hub = new MothershipHub(new THREE.Scene());
  try {
    const stations = hub.getStations().filter((s) => s.interactionType === 'mission_contract');
    assert.ok(stations.length >= 32, 'Le Hub doit exposer au moins 32 stations de contrats de chasse');
    const metrics = hub.getPerformanceSnapshot();
    assert.ok(metrics.drawCallEstimate <= 300, `Hub V34 dépasse 300 draw calls (${metrics.drawCallEstimate})`);
    assert.ok(metrics.meshCount <= 300, `Hub V34 dépasse 300 meshes (${metrics.meshCount})`);
    assert.ok(metrics.triangleEstimate <= 500000, `Hub V34 dépasse 500 000 triangles (${metrics.triangleEstimate})`);
  } finally {
    hub.dispose();
  }
});
