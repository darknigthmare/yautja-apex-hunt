import * as THREE from 'three';
import { HUNT_DEFINITIONS } from '../data/GameConfig.js';
import { CANON_PREY_CATALOG, MULTIVERSE_CROSSOVER_PREY, PREY_FACTIONS } from '../data/PreyTaxonomyAndCrossoverCatalog.js';
import { CROSSOVER_UNIVERSE_ENCOUNTERS } from '../data/CrossoverUniverseEncounters.js';
import { getSquadById } from '../data/SquadEncountersCatalog.js';
import { getVisualBounds, metersToWorldUnits } from '../utils/worldScale.js';
import { getPreySimulationModelReference, getDocumentedPreySubjectModelId } from '../data/PreyReferenceMetadata.js';

const PLAYABLE_BIOME_ALIASES = Object.freeze({
  colony: 'hive_lv426',
  mothership: 'sevastopol_station',
  space_hulk: 'sevastopol_station',
  orbital: 'sevastopol_station',
  juggernaut: 'lv223_juggernaut',
  prometheus: 'lv223_juggernaut',
  great_plains: 'great_plains_1719',
  auriga: 'usm_auriga',
  killer_eras: 'killer_eras_sanctuary',
  fiorina: 'fiorina_fury_161',
  fury161: 'fiorina_fury_161',
  game_preserve: 'game_preserve_planet',
  nostromo: 'nostromo_derelict_lv426',
  derelict: 'nostromo_derelict_lv426',
  planet4: 'planet4_necropolis',
  necropolis: 'planet4_necropolis',
  renaissance: 'renaissance_station_2142',
  romulus: 'renaissance_station_2142',
  hadleys_hope: 'hadleys_hope_colony',
  hadley: 'hadleys_hope_colony',
  xenomorph_prime: 'xenomorph_prime_g435',
  g435: 'xenomorph_prime_g435',
  prodigy: 'prodigy_new_siam_2120',
  neverland: 'prodigy_new_siam_2120',
  bg386: 'bg386_freyas_prospect',
  freya: 'bg386_freyas_prospect',
  neonopolis: 'neonopolis_2030',
  concrete_jungle: 'neonopolis_2030',
  katanga: 'katanga_refinery_lv895',
  lv895: 'katanga_refinery_lv895',
  siberia: 'siberia_cold_war_1991',
  kola: 'siberia_cold_war_1991',
  lv1201: 'lv1201_forward_pods',
  forward_pods: 'lv1201_forward_pods',
  lethe: 'lethe_port_hills',
  port_hills: 'lethe_port_hills',
  otago: 'lethe_port_hills',
  gateway: 'gateway_station_2179',
  sulaco: 'gateway_station_2179',
  lv742: 'lv742_ancients_shrine',
  extinction: 'lv742_ancients_shrine',
  charon: 'charon_station_1993',
  rogue: 'charon_station_1993',
  innominata: 'innominata_labyrinth_1993',
  labyrinth: 'innominata_labyrinth_1993',
  pine_ridge: 'pine_ridge_desert_1991',
  big_game: 'pine_ridge_desert_1991',
  pine_barrens: 'pine_barrens_1993',
  bad_blood_woods: 'pine_barrens_1993',
  fuji: 'mount_fuji_1993',
  mount_fuji: 'mount_fuji_1993',
  blood_feud: 'mount_fuji_1993',
  yellowstone: 'yellowstone_geysers_1999',
  homeworld: 'yellowstone_geysers_1999',
  whitechapel: 'whitechapel_london_1896',
  london: 'whitechapel_london_1896',
  nemesis: 'whitechapel_london_1896',
  alaska: 'alaska_primal_1997',
  primal: 'alaska_primal_1997',
  guinea: 'guinea_pirate_cove_1718',
  pirate_cove: 'guinea_pirate_cove_1718',
  cold_forge: 'cold_forge_rb323_2179',
  rb323: 'cold_forge_rb323_2179',
  antarctic: 'bouvetoya_pyramid',
  tethys: 'bouvetoya_pyramid',
  temple: 'yautja_prime',
  desert: 'ryushi_desert',
});

export function resolvePlayableBiomeId(biomeId) {
  if (!biomeId) return 'jungle';
  return PLAYABLE_BIOME_ALIASES[biomeId] ?? biomeId;
}

/** A dossier selects a training proxy, never impersonates the referenced model. */
export function resolveSimulationSelection(context) {
  if (!context || !['prey', 'crossover', 'squad'].includes(context.kind)) return null;
  if (context.kind === 'squad') {
    const squad = getSquadById(context.id);
    if (!squad) return null;
    const planetType = resolvePlayableBiomeId(squad.biomeId);
    const huntType = planetType === 'hive_lv426' ? 'grid_alien'
      : planetType === 'bouvetoya_pyramid' ? 'grid_alien'
      : planetType === 'stargazer_blacksite' ? 'upgrade_predator'
      : planetType === 'los_angeles_1997' ? 'city_hunter'
      : planetType === 'gunnison_outbreak' ? 'predalien'
      : planetType === 'genna_deathworld' ? 'kalisk'
      : planetType === 'sevastopol_station' ? 'xeno_queen'
      : planetType === 'lv223_juggernaut' ? 'engineer_juggernaut'
      : planetType === 'great_plains_1719' ? 'feral_predator'
      : planetType === 'usm_auriga' ? 'newborn_auriga'
      : planetType === 'killer_eras_sanctuary' ? 'falconer_predator'
      : planetType === 'fiorina_fury_161' ? 'runner_dragon_fiorina'
      : planetType === 'game_preserve_planet' ? 'tracker_predator'
      : planetType === 'nostromo_derelict_lv426' ? 'big_chap_nostromo'
      : planetType === 'planet4_necropolis' ? 'deacon_necropolis'
      : planetType === 'renaissance_station_2142' ? 'offspring_romulus'
      : planetType === 'hadleys_hope_colony' ? 'red_queen_genocide'
      : planetType === 'xenomorph_prime_g435' ? 'queen_mother_supreme'
      : planetType === 'prodigy_new_siam_2120' ? 'offspring_romulus'
      : planetType === 'bg386_freyas_prospect' ? 'specimen_6_bg386'
      : planetType === 'neonopolis_2030' ? 'scarface_neonopolis'
      : planetType === 'katanga_refinery_lv895' ? 'ahab_elder_lv223'
      : planetType === 'siberia_cold_war_1991' ? 'warlord_grendel_kok'
      : planetType === 'lv1201_forward_pods' ? 'kaail_alpha_predator'
      : planetType === 'lethe_port_hills' ? 'cleopatra_predator'
      : planetType === 'gateway_station_2179' ? 'scar_young_blood'
      : planetType === 'lv742_ancients_shrine' ? 'palatine_royal_guard'
      : planetType === 'charon_station_1993' ? 'enforcer_predator_council'
      : planetType === 'innominata_labyrinth_1993' ? 'big_mama_matriarch'
      : planetType === 'pine_ridge_desert_1991' ? 'ravager_elite_blade'
      : planetType === 'pine_barrens_1993' ? 'monica_red_queen_895'
      : planetType === 'mount_fuji_1993' ? 'praetorian_royal_guard'
      : planetType === 'yellowstone_geysers_1999' ? 'gargantua_titan_warlord'
      : planetType === 'whitechapel_london_1896' ? 'trilobite_behemoth'
      : planetType === 'alaska_primal_1997' ? 'hish_qu_ten_ancient'
      : planetType === 'guinea_pirate_cove_1718' ? 'xeno_red_king_charon'
      : planetType === 'cold_forge_rb323_2179' ? 'neomorph_alpha_stalker'
      : 'jungle_hunter_1987';
    return {
      kind: 'squad',
      target: {
        ...squad,
        sizeMeters: 1.88,
        encounterTier: 'MOYEN',
      },
      huntType,
      planetType,
      directiveId: squad.id,
    };
  }
  const entries = context.kind === 'prey' ? CANON_PREY_CATALOG
    : [...MULTIVERSE_CROSSOVER_PREY, ...CROSSOVER_UNIVERSE_ENCOUNTERS];
  const target = entries.find(entry => entry.id === context.id);
  if (!target) return null;
  const { huntType, planetType } = getPreySimulationModelReference(target, { kind: context.kind, factions: PREY_FACTIONS });
  if (!HUNT_DEFINITIONS[huntType]) return null;
  return { kind: context.kind, target, huntType, planetType };
}

/** Match the dossier's nominal dimension in the game's shared unit system. */
export function applySimulationReferenceScale(boss, target, { training = true } = {}) {
  if (!boss?.mesh || !Number.isFinite(target?.sizeMeters) || target.sizeMeters <= 0) return null;
  const mesh = boss.mesh;
  const before = getVisualBounds(mesh);
  if (before.isEmpty()) return null;
  const size = before.getSize(new THREE.Vector3());
  const axis = target.sizeDimension === 'length' ? 'z'
    : target.sizeDimension === 'width' ? 'x' : target.sizeDimension === 'height' ? 'y'
      : ['x', 'y', 'z'].reduce((largest, key) => size[key] > size[largest] ? key : largest, 'y');
  const expected = metersToWorldUnits(target.sizeMeters);
  const factor = expected / size[axis];
  if (!Number.isFinite(factor) || factor <= 0) return null;
  const baseCollider = Number.isFinite(boss.colliderRadius) ? boss.colliderRadius : 5;
  mesh.scale.multiplyScalar(factor);
  mesh.updateMatrixWorld(true);
  const scaled = getVisualBounds(mesh);
  // The logical ground position must stay the same when animation copies it.
  const localGroundOffset = (scaled.min.y - mesh.getWorldPosition(new THREE.Vector3()).y) / mesh.scale.y;
  const visual = new THREE.Group();
  visual.name = 'simulation:grounded_visual';
  const children = [...mesh.children];
  mesh.add(visual);
  children.forEach(child => visual.add(child));
  visual.position.y = -localGroundOffset;
  boss.baseSimulationColliderRadius = baseCollider;
  boss.colliderRadius = baseCollider * factor;
  boss.simulationScaleFactor = factor;
  const reference = {
    targetId: target.id, nominalMeters: target.sizeMeters, dimensionAxis: axis,
    dimensionStatus: target.dimensionStatus ?? 'catalogue_estimate', factor,
    modelStatus: training ? 'training_proxy' : 'original_specimen', fidelityVerified: false,
    matchedRuntimeSubjectId: training ? getDocumentedPreySubjectModelId(target) : null,
    subjectModelStatus: training && getDocumentedPreySubjectModelId(target)
      ? 'matching_subject_adaptation' : training ? 'generic_proxy' : 'original_specimen',
  };
  mesh.userData[training ? 'simulationReference' : 'specimenReference'] = reference;
  mesh.updateMatrixWorld(true);

  // Existing boss hit volumes use authored radii. For resized training proxies,
  // intersect the visible geometry over the actual travelled segment instead.
  boss.resolveProjectileImpact = (position, radius = 0.35, previousPosition = position) => {
    if (!position?.isVector3 || !previousPosition?.isVector3) return null;
    mesh.updateMatrixWorld(true);
    const bounds = getVisualBounds(mesh).expandByScalar(Math.max(0, radius));
    const direction = position.clone().sub(previousPosition);
    const length = direction.length();
    if (length < 1e-8) return bounds.containsPoint(position) ? position.clone() : null;
    direction.divideScalar(length);
    const ray = new THREE.Ray(previousPosition, direction);
    const entry = ray.intersectBox(bounds, new THREE.Vector3());
    if (!entry || entry.distanceTo(previousPosition) > length + Math.max(0, radius)) return null;
    const raycaster = new THREE.Raycaster(previousPosition, direction, 0, length + Math.max(0, radius));
    const hit = raycaster.intersectObject(mesh, true).find(({ object }) => {
      for (let parent = object; parent; parent = parent.parent) if (!parent.visible) return false;
      return true;
    });
    return hit?.point?.clone() ?? (bounds.containsPoint(previousPosition) ? position.clone() : null);
  };
  return reference;
}
