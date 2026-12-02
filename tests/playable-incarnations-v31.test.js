import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from '../src/data/GameConfig.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { HuntNPC, AVAILABLE_HUNT_NPC_ARCHETYPES } from '../src/entities/HuntNPC.js';
import { YautjaPlayer, CANON_SKIN_PBR_FINISHES } from '../src/entities/YautjaPlayer.js';
import { YautjaSkinsDatabase } from '../src/data/YautjaLoreDatabase.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { QueenMotherBoss } from '../src/entities/QueenMotherBoss.js';
import { DachandeBoss } from '../src/entities/DachandeBoss.js';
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

test('V31 Hub & Skins: 26 boss dans le Hub sous budget WebGL + 50/50 skins PBR canoniques sur YautjaPlayer', () => {
  const hub = new MothershipHub(new THREE.Scene());
  try {
    const snapshot = hub.getPerformanceSnapshot();
    assert.ok(snapshot.drawCallEstimate <= 300, `drawCallEstimate dépassé: ${snapshot.drawCallEstimate}`);
    assert.ok(snapshot.meshCount <= 300, `meshCount dépassé: ${snapshot.meshCount}`);
    assert.ok(snapshot.triangleEstimate <= 500000, `triangleEstimate dépassé: ${snapshot.triangleEstimate}`);
    assert.ok(hub.trophyDisplays.size >= 26);
    assert.ok(hub.getStations().length >= 36);
  } finally {
    hub.dispose();
  }

  assert.equal(Object.keys(CANON_SKIN_PBR_FINISHES).length, YautjaSkinsDatabase.length);
  for (const skin of YautjaSkinsDatabase) {
    assert.ok(CANON_SKIN_PBR_FINISHES[skin.id]?.style, `Finition PBR manquante pour le skin ${skin.id}`);
  }
  const player = new YautjaPlayer(new THREE.Scene());
  player.setSkin('samurai_yautja');
  player.setSkin('bionic_hg');
  player.setSkin('feral_2022');
  player.setSkin('jungle_1987');
  assert.ok(player.mesh.isObject3D);
});

test('V31: 2 nouveaux lieux 3D (Xenomorph Prime G-435 & Prodigy New Siam 2120 = 22 biomes) + 4 nouveaux PNJ 3D (55 au total)', () => {
  assert.ok(Object.keys(BIOME_DEFINITIONS).length >= 22);
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 55);
  for (const id of ['prodigy_hybrid_synthetic', 'dutch_cyborg_hunter', 'zula_hendricks_marine', 'royal_guard_carrier']) {
    assert.ok(PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes(id), `${id} doit être récoltable`);
  }

  const env = new Environment(new THREE.Scene());
  try {
    for (const biomeId of ['xenomorph_prime_g435', 'prodigy_new_siam_2120']) {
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
  for (const type of ['prodigy_hybrid_synthetic', 'dutch_cyborg_hunter', 'zula_hendricks_marine', 'royal_guard_carrier']) {
    const npc = new HuntNPC(type);
    assert.ok(npc.mesh.isObject3D);
    npc.setVisionMode('thermal');
    npc.setVisionMode('normal');
    npc.isDead = true;
    npc.position.set(0, 0, 0);
    npc.mesh.position.set(0, 0, 0);
    assert.equal(salvage.register(npc), true);
    const col = salvage.collect(new THREE.Vector3(1, 0, 1), () => true);
    assert.equal(col?.sourceId, type);
  }
  salvage.clear();
});

test('V31: Boss 3D #25 QueenMotherBoss & #26 DachandeBoss + 26 cartes HTML, trophées et +7 recettes de forge (40/50 physiques)', () => {
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.ok(huntIds.length >= 26);
  for (const id of huntIds) {
    assert.ok(indexHtml.includes(`data-hunt="${id}"`), `Carte contrat manquante pour ${id}`);
  }
  assert.match(getHuntCardLogo('queen_mother_supreme', 80), /logo-hunt-queen-mother/);
  assert.match(getHuntCardLogo('dachande_broken_tusk', 80), /logo-hunt-dachande/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_queen_mother_supreme, 'queen_mother_supreme');
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_broken_tusk_dachande, 'dachande_broken_tusk');

  // Boss #25: QueenMotherBoss
  const qm = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.queen_mother_supreme);
  assert.ok(qm instanceof QueenMotherBoss);
  qm.position.set(14, 4, -24);
  qm.mesh.position.copy(qm.position);
  qm.mesh.updateMatrixWorld(true);
  const qmBounds = getVisualBounds(qm.mesh);
  assert.ok(Math.abs(qmBounds.min.y - qm.position.y) < 0.05);
  qm.takeDamage(qm.goldenCrestHealth + 50, qm.getGoldenCrestWorldPosition());
  assert.equal(qm.goldenCrestIntact, false);
  qm.takeDamage(qm.matriarchSpineHealth + 50, qm.getMatriarchSpineWorldPosition());
  assert.equal(qm.matriarchSpineIntact, false);
  assert.equal(qm.setVisionMode('thermal'), true);
  assert.equal(qm.setVisionMode('normal'), true);
  qm.dispose();

  // Boss #26: DachandeBoss
  const dachande = createBoss(new THREE.Scene(), HUNT_DEFINITIONS.dachande_broken_tusk);
  assert.ok(dachande instanceof DachandeBoss);
  dachande.position.set(-12, 3, -18);
  dachande.mesh.position.copy(dachande.position);
  dachande.mesh.updateMatrixWorld(true);
  const dBounds = getVisualBounds(dachande.mesh);
  assert.ok(Math.abs(dBounds.min.y - dachande.position.y) < 0.05);
  dachande.takeDamage(dachande.markedMaskHealth + 50, dachande.getMarkedMaskWorldPosition());
  assert.equal(dachande.markedMaskIntact, false);
  dachande.takeDamage(dachande.plasmaCasterHealth + 50, dachande.getPlasmaCasterWorldPosition());
  assert.equal(dachande.plasmaCasterIntact, false);
  assert.equal(dachande.setVisionMode('thermal'), true);
  assert.equal(dachande.setVisionMode('normal'), true);
  dachande.dispose();

  for (const bt of ['queenMotherSupreme', 'dachandeBrokenTusk']) {
    const geom = createShipTrophyGeometry(bt);
    assert.ok(geom.attributes.position.count > 100);
    geom.dispose();
  }

  // Vérification des 7 nouvelles recettes physiques (40/50 physiques)
  const expectedUnlocked = [
    ['craft_shield_xeno_queen', 'queen_mother_supreme'],
    ['craft_armor_queen_carapace_cuirass', 'queen_mother_supreme'],
    ['craft_totem_matriarch_throne', 'queen_mother_supreme'],
    ['craft_banner_broken_tusk_machiko', 'dachande_broken_tusk'],
    ['craft_weapon_dutch_cyborg_blade', 'dutch_cyborg_hunter'],
    ['craft_mask_alien_earth_prodigy', 'prodigy_hybrid_synthetic'],
    ['craft_armor_davis01_tactical_rig', 'zula_hendricks_marine'],
  ];
  for (const [recipeId, expectedSource] of expectedUnlocked) {
    const recipe = TROPHY_CRAFT_RECIPES.find((r) => r.id === recipeId);
    const ref = normalizeCraftRecipeReference(recipe);
    assert.equal(ref.materialAvailability, 'physical_hunt', `${recipeId} doit être craftable physiquement`);
    assert.ok(ref.trophySourceIds.includes(expectedSource), `${recipeId} doit référencer ${expectedSource}`);
  }
  const physicalCount = TROPHY_CRAFT_RECIPES.filter((r) => normalizeCraftRecipeReference(r).materialAvailability === 'physical_hunt').length;
  assert.ok(physicalCount >= 40, `Attendu >= 40 recettes physiques, trouvé ${physicalCount}`);
});
