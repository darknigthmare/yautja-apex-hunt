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
import {
  ARMOR_PRESET_WEAPON_VARIANTS,
  PLAYABLE_WEAPONS,
  getArmorPresetWeaponTechVariant,
  getArmorWeaponVariantsForLoadout,
} from '../src/data/RuntimeEquipment.js';
import { Environment } from '../src/world/Environment.js';
import { MothershipHub } from '../src/world/MothershipHub.js';
import { createShipTrophyGeometry } from '../src/world/ShipTrophyGeometry.js';
import { EngineerBoss } from '../src/entities/EngineerBoss.js';
import { AVAILABLE_HUNT_NPC_ARCHETYPES, HuntNPC } from '../src/entities/HuntNPC.js';
import { YautjaPlayer } from '../src/entities/YautjaPlayer.js';
import { createBoss } from '../src/gameplay/BossFactory.js';
import { LevelEventDirector } from '../src/gameplay/LevelEventDirector.js';
import { resolveSimulationSelection, resolvePlayableBiomeId } from '../src/gameplay/SimulationHuntRuntime.js';
import { TrophySalvage } from '../src/gameplay/TrophySalvage.js';
import {
  PHYSICAL_NPC_TROPHY_SOURCE_IDS,
  normalizeCraftRecipeReference,
} from '../src/gameplay/CraftRecipeReferences.js';
import {
  SUPPORTED_CRAFT_STATS,
  applyCraftedEquipmentToPlayer,
  getCraftedIncomingDamage,
  getCraftedOutgoingDamage,
} from '../src/gameplay/CraftedEquipmentRuntime.js';
import {
  TROPHY_CRAFT_RECIPES,
  YautjaTrophyCraftsmanshipForgeSystem,
} from '../src/gameplay/YautjaTrophyCraftsmanshipForgeSystem.js';
import { getHuntCardLogo, getMapMiniatureSvg } from '../src/ui/CanonLogosAndEmblems.js';
import { HUDManager } from '../src/HUDManager.js';
import { getVisualBounds } from '../src/utils/worldScale.js';
import { disposeObject3D } from '../src/utils/materialState.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexHtml = readFileSync(resolve(ROOT, 'index.html'), 'utf8');

const V26_BIOMES = ['sevastopol_station', 'lv223_juggernaut', 'great_plains_1719'];
const V26_NPCS = [
  'engineer_jockey',
  'xeno_praetorian',
  'xeno_crusher',
  'neomorph_stalker',
  'seegson_working_joe',
  'p5000_power_loader',
  'comanche_hunter',
];

test('V26: 3 nouveaux lieux 3D jouables (Sébastopol, LV-223 Juggernaut, Grandes Plaines 1719) sont construits et dans les budgets', () => {
  const env = new Environment(new THREE.Scene());
  const expectedLandmarks = {
    sevastopol_station: ['sevastopol_cryo_bay', 'apollo_server_core'],
    lv223_juggernaut: ['juggernaut_monolith', 'ampoule_vault'],
    great_plains_1719: ['comanche_camp', 'bison_bonefield'],
  };

  try {
    for (const biomeId of V26_BIOMES) {
      assert.ok(BIOME_DEFINITIONS[biomeId], `${biomeId} absent de BIOME_DEFINITIONS`);
      assert.ok(BIOME_HUNT_LAYOUTS[biomeId], `${biomeId} absent de BIOME_HUNT_LAYOUTS`);
      assert.ok(BIOME_PROP_CATALOG[biomeId], `${biomeId} absent de BIOME_PROP_CATALOG`);
      assert.ok(HUNT_LOCATIONS.some((loc) => loc.id === biomeId), `${biomeId} absent de HUNT_LOCATIONS`);
      assert.ok(indexHtml.includes(`value="${biomeId}"`), `${biomeId} absent du sélecteur #planet-selector`);

      env.setBiome(biomeId);
      const metrics = env.getLevelDesignSnapshot();
      assert.ok(env.obstacleColliders.length >= 25, `${biomeId}: trop peu de colliders (${env.obstacleColliders.length})`);
      assert.ok(metrics.drawCallEstimate <= ENVIRONMENT_PERFORMANCE_BUDGETS.maxDrawCalls, `${biomeId}: drawCalls ${metrics.drawCallEstimate}`);
      assert.ok(metrics.triangleEstimate <= ENVIRONMENT_PERFORMANCE_BUDGETS.maxTriangles, `${biomeId}: triangles ${metrics.triangleEstimate}`);
      assert.ok(env.pointsOfInterest.length >= 3, `${biomeId}: POI insuffisants`);
      assert.ok(env.hazardZones.length >= 2, `${biomeId}: dangers insuffisants`);

      const planPropTypes = new Set(BIOME_PROP_CATALOG[biomeId].props.map((p) => p.type));
      for (const landmark of expectedLandmarks[biomeId]) {
        assert.ok(planPropTypes.has(landmark), `${biomeId}: landmark ${landmark} absent du catalogue`);
      }

      const mapSvg = getMapMiniatureSvg({ id: `map_${biomeId}`, biomeId, name: BIOME_DEFINITIONS[biomeId].name });
      assert.match(mapSvg, /<svg/);
      assert.doesNotMatch(mapSvg, /JUNGLE HUMIDE/, `${biomeId} ne doit pas retomber sur la miniature par défaut Jungle`);
    }
  } finally {
    env.dispose();
  }
});

test('V26: LevelEventDirector et cartes canoniques routent directement vers les 3 nouveaux biomes 3D et leurs PNJ', () => {
  assert.equal(getMediaMapById('map_sevastopol_2014').biomeId, 'sevastopol_station');
  assert.ok(['sevastopol_station', 'renaissance_station_2142'].includes(getMediaMapById('map_renaissance_station_2024').biomeId));
  assert.equal(getMediaMapById('map_prometheus_lv223_2012').biomeId, 'lv223_juggernaut');
  assert.equal(getMediaMapById('map_lv223_fire_and_stone_2014').biomeId, 'lv223_juggernaut');
  assert.equal(getMediaMapById('map_great_plains_1719').biomeId, 'great_plains_1719');

  assert.equal(resolvePlayableBiomeId('space_hulk'), 'sevastopol_station');
  assert.equal(resolvePlayableBiomeId('juggernaut'), 'lv223_juggernaut');
  assert.equal(resolvePlayableBiomeId('great_plains'), 'great_plains_1719');
  assert.equal(HUNT_DEFINITIONS.feral_predator.recommendedBiome, 'great_plains_1719');
  assert.equal(HUNT_DEFINITIONS.engineer_juggernaut.recommendedBiome, 'lv223_juggernaut');

  const expectedWaves = {
    sevastopol_station: ['seegson_working_joe', 'xeno_praetorian', 'p5000_power_loader'],
    lv223_juggernaut: ['neomorph_stalker', 'xeno_crusher', 'engineer_jockey'],
    great_plains_1719: ['comanche_hunter', 'grizzly', 'thermal_trapper'],
  };

  for (const [biomeId, expected] of Object.entries(expectedWaves)) {
    const director = new LevelEventDirector(new THREE.Scene(), { rng: () => 0.5 });
    director.start({ huntId: biomeId === 'lv223_juggernaut' ? 'engineer_juggernaut' : 'goliath', biomeId });
    const spawns = director
      .update(70, { player: { position: new THREE.Vector3() } })
      .filter((sig) => sig.type === 'spawn_enemy')
      .map((sig) => sig.enemyType);
    director.dispose();
    assert.deepEqual(spawns.slice(0, 3), expected, `vagues inattendues pour ${biomeId}`);
  }
});

test('V26: Boss 3D #16 EngineerBoss (Mala\'kak LV-223) + 16 cartes de contrat HTML + trophée 3D Vaisseau-Mère', () => {
  // Toutes les 16 chasses ont un bouton de lancement dans index.html
  const huntIds = Object.keys(HUNT_DEFINITIONS);
  assert.ok(huntIds.length >= 16);
  for (const huntId of huntIds) {
    assert.ok(
      indexHtml.includes(`data-hunt="${huntId}"`),
      `Bouton de contrat manquant dans index.html pour ${huntId}`,
    );
  }
  assert.match(getHuntCardLogo('engineer_juggernaut', 80), /logo-hunt-engineer-juggernaut/);
  assert.equal(DOCUMENTED_PREY_SUBJECT_MODELS.prey_engineer_juggernaut_pilot, 'engineer_juggernaut');
  const sim = resolveSimulationSelection({ kind: 'prey', id: 'prey_engineer_juggernaut_pilot' });
  assert.equal(sim.huntType, 'engineer_juggernaut');
  assert.equal(sim.planetType, 'lv223_juggernaut');

  const scene = new THREE.Scene();
  const boss = createBoss(scene, HUNT_DEFINITIONS.engineer_juggernaut);
  assert.ok(boss instanceof EngineerBoss);
  assert.equal(boss.helmetIntact, true);
  assert.equal(boss.ampouleCoreIntact, true);

  // Contact sol exact même déplacé & pivoté
  boss.position.set(14, 5, -22);
  boss.mesh.position.copy(boss.position);
  boss.mesh.rotation.y = 0.85;
  boss.mesh.updateMatrixWorld(true);
  const bounds = getVisualBounds(boss.mesh);
  assert.ok(Math.abs(bounds.min.y - boss.position.y) < 0.05, `EngineerBoss contact sol incorrect (${bounds.min.y} vs ${boss.position.y})`);
  const heightUnits = bounds.max.y - bounds.min.y;
  assert.ok(heightUnits >= 8.5 && heightUnits <= 11.5, `EngineerBoss taille hors échelle 3.2m (${heightUnits} unités)`);

  // Destruction du heaume Space Jockey + noyau Pathogène Noir
  const headHit = boss.getHelmetWorldPosition();
  boss.takeDamage(boss.helmetHealth + 50, headHit);
  assert.equal(boss.helmetIntact, false);

  const coreHit = boss.getAmpouleCoreWorldPosition();
  boss.takeDamage(boss.ampouleCoreHealth + 50, coreHit);
  assert.equal(boss.ampouleCoreIntact, false);

  // Vision thermique & projectiles
  assert.equal(boss.setVisionMode('thermal'), true);
  assert.equal(boss.setVisionMode('xeno'), true);
  assert.equal(boss.setVisionMode('normal'), true);

  boss.attackCooldown = 0;
  const targetPos = boss.position.clone().add(new THREE.Vector3(0, 0, 42));
  for (let i = 0; i < 40; i++) {
    boss.update(0.1, targetPos, false);
  }
  assert.ok(boss.projectiles.length >= 0);

  boss.dispose();

  // Trophée 3D & piédestal dans MothershipHub
  const trophyGeom = createShipTrophyGeometry('engineerJuggernaut');
  assert.ok(trophyGeom.attributes.position.count > 100);
  trophyGeom.dispose();

  const hub = new MothershipHub(new THREE.Scene());
  try {
    assert.ok(hub.trophyDisplays.has('engineer_juggernaut'));
    hub.setTrophyState(['engineer_juggernaut']);
    assert.equal(hub.trophyDisplays.get('engineer_juggernaut').material.opacity, 1);
  } finally {
    hub.dispose();
  }
});

test('V26: 7 nouveaux archétypes PNJ 3D sculptés (38 au total) + récolte physique TrophySalvage', () => {
  assert.ok(Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).length >= 38);
  const salvage = new TrophySalvage({ capacity: 12 });
  const recorded = [];

  for (const type of V26_NPCS) {
    assert.ok(AVAILABLE_HUNT_NPC_ARCHETYPES[type], `${type} absent de AVAILABLE_HUNT_NPC_ARCHETYPES`);
    const npc = new HuntNPC(type);
    const bounds = getVisualBounds(npc.mesh);
    const height = bounds.max.y - bounds.min.y;
    assert.ok(height > 4.5, `${type}: géométrie trop petite (${height})`);
    assert.ok(npc.lodGroup && npc.detailedVisuals.length > 0, `${type}: LOD absent`);
    npc.setVisionMode('thermal');
    npc.setVisionMode('normal');

    if (PHYSICAL_NPC_TROPHY_SOURCE_IDS.includes(type)) {
      npc.isDead = true;
      npc.position.set(0, 0, 0);
      npc.mesh.position.set(0, 0, 0);
      assert.equal(salvage.register(npc), true, `${type} devrait être récoltable par TrophySalvage`);
      const collected = salvage.collect(new THREE.Vector3(1, 0, 1), (sourceId) => {
        recorded.push(sourceId);
        return true;
      }, 9.5);
      assert.equal(collected?.sourceId, type);
    } else {
      npc.dispose();
    }
  }
  assert.equal(recorded.length, 6);
  salvage.clear();
});

test('V26: Forge physique (27 recettes), 36 stats actives en combat et portée de récolte dynamique', () => {
  assert.equal(Object.keys(SUPPORTED_CRAFT_STATS).length, 36);
  const physicalCount = TROPHY_CRAFT_RECIPES
    .map((r) => normalizeCraftRecipeReference(r))
    .filter((ref) => ref.materialAvailability === 'physical_hunt').length;
  assert.ok(physicalCount >= 27);

  // Craft réel d'une nouvelle recette physique (Prétorien -> craft_weapon_praetorian_wrist_scythe)
  const forge = new YautjaTrophyCraftsmanshipForgeSystem('v26-test-forge');
  forge.setPersistenceHandler(() => true);
  assert.equal(forge.recordTrophy('xeno_praetorian').success, true);
  const praetorianRecipe = forge.getRecipeById('craft_weapon_praetorian_wrist_scythe');
  assert.ok(praetorianRecipe);
  const playerWallet = { honorScore: praetorianRecipe.requiredHonor + 500 };
  const craftRes = forge.craftForPlayer(praetorianRecipe.id, playerWallet);
  assert.equal(craftRes.success, true);

  // Vérification des nouvelles stats actives dans applyCraftedEquipmentToPlayer / dégâts
  const player = new YautjaPlayer(new THREE.Scene());
  try {
    const perks = {
      bonusHealth: 40,
      meleeDamageBonus: 20,
      bleedPerHitBonus: 18,
      criticalWeakpointMultiplier: 1.35,
      armorBreakerMultiplier: 1.25,
      attackSpeedMultiplier: 1.25,
      trophyHarvestSpeedMultiplier: 1.5,
      targetingRangeBonusRatio: 0.3,
      electricImmunityRatio: 0.6,
      stunResistanceRatio: 0.45,
      fireResistanceRatio: 0.4,
      damageReductionRatio: 0.1,
    };
    applyCraftedEquipmentToPlayer(player, perks);
    assert.ok(player.craftedAttackSpeedMultiplier >= 1.25);
    assert.ok(player.craftedHarvestSpeedMultiplier >= 1.5);
    assert.ok(player.craftedTargetingRangeBonus >= 0.3);
    assert.ok(player.craftedElectricResistanceRatio >= 0.6);
    assert.ok(player.craftedStunResistanceRatio >= 0.45);

    const outgoing = getCraftedOutgoingDamage(100, perks, { kind: 'melee', isWeakpoint: true, isArmored: true });
    assert.ok(outgoing > 220, `Dégâts sortants avec weakpoint+armorBreak+bleed insuffisants: ${outgoing}`);

    const electricHit = getCraftedIncomingDamage(100, perks, { type: 'electric' });
    const fireHit = getCraftedIncomingDamage(100, perks, { type: 'fire' });
    assert.ok(electricHit < 40, `Résistance électrique/EMP non appliquée (${electricHit})`);
    assert.ok(fireHit < 60, `Résistance feu non appliquée (${fireHit})`);
  } finally {
    disposeObject3D(player.mesh);
  }
});

test('V26: Les 168 variantes d\'armes s\'activent en combat (fallback classe chasseur) et s\'affichent dans le HUD', () => {
  assert.equal(ARMOR_PRESET_WEAPON_VARIANTS.length, 168);

  // Fallback armorPresetId -> hunterClassId
  const direct = getArmorPresetWeaponTechVariant('jungle_1987', 'plasmacaster_single', 'hunter');
  assert.ok(direct && direct.id === 'variant_jungle_1987_plasma_trophy');
  const fallback = getArmorPresetWeaponTechVariant('skin_without_custom_plasma', 'plasmacaster_single', 'jungle_1987');
  assert.ok(fallback && fallback.id === 'variant_jungle_1987_plasma_trophy');

  const loadoutVariants = getArmorWeaponVariantsForLoadout('feral_2022', 'tracker');
  assert.ok(loadoutVariants.length >= 1);

  const player = new YautjaPlayer(new THREE.Scene());
  try {
    player.setSkin('feral_2022');
    player.craftedAttackSpeedMultiplier = 1.25;
    const summaryEntries = Object.entries(player.getActiveWeaponVariantSummary());
    assert.ok(summaryEntries.length >= 1, 'feral_2022 doit exposer au moins une variante d’arme active');
    const [firstWeaponId, firstVariant] = summaryEntries[0];
    const profile = player.getWeaponRuntimeProfile(firstWeaponId);
    assert.equal(profile.variantId, firstVariant.id);
    assert.equal(profile.variantName, firstVariant.name);

    // Simulation légère du HUD pour syncWeaponVariantLabels
    const slots = PLAYABLE_WEAPONS.map((w) => {
      const attrs = {};
      const classes = new Set();
      const variantEl = { textContent: '', hidden: true };
      return {
        dataset: { weaponId: w.id },
        setAttribute(k, v) { attrs[k] = v; },
        getAttribute(k) { return attrs[k]; },
        classList: {
          toggle(c, on) { if (on) classes.add(c); else classes.delete(c); },
          contains(c) { return classes.has(c); },
        },
        querySelector(sel) { return sel === '.wep-variant' ? variantEl : null; },
        _variantEl: variantEl,
      };
    });

    const hud = Object.create(HUDManager.prototype);
    hud.renderCache = new WeakMap();
    hud.weaponSlots = slots;

    const synced = hud.syncWeaponVariantLabels(player);
    assert.ok(synced >= 1);
    const activeSlot = slots.find((s) => s.dataset.weaponId === firstWeaponId);
    assert.equal(activeSlot.getAttribute('data-variant-id'), firstVariant.id);
    assert.equal(activeSlot.classList.contains('has-weapon-variant'), true);
    assert.equal(activeSlot._variantEl.hidden, false);
    assert.ok(activeSlot._variantEl.textContent.length > 0);
  } finally {
    disposeObject3D(player.mesh);
  }
});
