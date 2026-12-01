import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SQUAD_ENCOUNTERS,
  SQUAD_CATEGORIES,
  getSquadById,
  getSquadsByBiome,
  filterSquadsByCategory,
} from '../src/data/SquadEncountersCatalog.js';
import { CANON_PREY_CATALOG } from '../src/data/PreyTaxonomyAndCrossoverCatalog.js';
import { HUNT_DIRECTIVES, getHuntDirective } from '../src/gameplay/HuntDirectiveSystem.js';
import { getSquadLogo } from '../src/ui/CanonLogosAndEmblems.js';
import { resolveSimulationSelection, resolvePlayableBiomeId } from '../src/gameplay/SimulationHuntRuntime.js';
import { NPC_ARSENAL_CATALOG } from '../src/data/MediaMapsAndArsenalCatalog.js';
import { HUNT_LOCATIONS } from '../src/data/LoreCodex.js';

test('le catalogue des escouades contient les 40 groupes légendaires canoniques (héros & antagonistes)', () => {
  assert.equal(SQUAD_ENCOUNTERS.length, 186);
  assert.ok(Object.isFrozen(SQUAD_ENCOUNTERS));

  const expectedSquadIds = [
    'squad_dutch_val_verde_1987',
    'squad_uscm_hadleys_hope_1986',
    'squad_nostromo_crew_1979',
    'squad_betty_mercenaries_1997',
    'squad_seegson_working_joes_pack',
    'squad_comanche_war_party_1719',
    'squad_bouvetoya_expedition_2004',
    'squad_weyland_blackops_containment',
    'squad_p2_lapd_harrigan_1997',
    'squad_p2_cartel_king_willie_posse',
    'squad_predators_royce_survivors_2010',
    'squad_predators_super_clan_berserkers',
    'squad_the_predator_loonies_2018',
    'squad_the_predator_stargazer_strike',
    'squad_avpr_gunnison_citizens_2007',
    'squad_avpr_predalien_infestation_swarm',
    'squad_badlands_twin_outcasts',
    'squad_badlands_weyland_scavenger_brigade',
    'squad_killers_of_killers_trio',
    'squad_concrete_jungle_borgia_syndicate',
    'squad_avp_young_bloods_trio',
    'squad_prey_french_voyageurs_1719',
    'squad_alien3_fiorina_inmates_1992',
    'squad_alien3_weyland_dog_catchers',
    'squad_prometheus_expedition_2093',
    'squad_prometheus_engineer_awakening',
    'squad_covenant_colonists_2104',
    'squad_covenant_neomorph_david_pack',
    'squad_romulus_corbelan_scavengers_2142',
    'squad_romulus_renaissance_offspring_hive',
    'squad_phg_fireteam_voodoo_2025',
    'squad_phg_yautja_legends_circle',
    'squad_afe_endeavor_marines_2202',
    'squad_afe_katanga_pathogen_swarm',
    'squad_cold_war_spetsnaz_1991',
    'squad_enforcers_council_arbiters',
    'squad_dark_descent_cerberus_marines',
    'squad_charon_kleist_rogue_swarm',
    'squad_ryushi_chian_am_ranchers',
    'squad_yautja_prime_proving_circle',
    'squad_predator_hunters_veterans_2017',
    'squad_bad_blood_renegade_pack',
    'squad_colonial_marines_uss_sephora_2013',
    'squad_labyrinth_innominata_research_1993',
    'squad_avp2010_bg386_elite_claw',
    'squad_fire_and_stone_perses_crew_2014',
    'squad_lost_tribe_1997_greyback_elders',
    'squad_pine_barrens_cia_hunters_1993',
    'squad_alien_earth_prodigy_tactical_2120',
    'squad_usm_auriga_perez_science_2381',
    'squad_capcom_avp_sanjose_alliance_1994',
    'squad_lv742_kainde_amedha_shrine_2003',
    'squad_ny_detective_john_schaefer_1989',
    'squad_killer_clan_bad_blood_pack',
    'squad_out_of_shadows_marion_miners_2159',
    'squad_upp_space_commandos_2184',
    'squad_life_and_death_hasdrubal_marines_2219',
    'squad_avp_eternal_suwa_syndicate_1998',
    'squad_london_1896_edward_soames',
    'squad_south_china_sea_pirates_1998',
    'squad_genocide_grant_xeno_zip_2190',
    'squad_cold_forge_rb323_science_2179',
    'squad_bunda_war_machiko_clan_2194',
    'squad_primal_hunt_ancient_lv1201_2002',
    'squad_pirates_raphael_andolini_1718',
    'squad_alaska_primal_rangers_1997',
    'squad_defiance_zula_hendricks_fireteam',
    'squad_nightmare_asylum_spears_command',
    'squad_deadliest_caryn_big_mama_clan',
    'squad_three_world_war_machiko_uscm',
    'squad_xenogenesis_spearhead_mercenaries_1999',
    'squad_blood_feud_samurai_clan_1993',
    'squad_berserker_max_exosuit_team_1995',
    'squad_stronghold_ernst_jeri_syndicate',
    'squad_ryushi_vault_archaeologists_mercs',
    'squad_extinction_council_veterans_lv742',
    'squad_dark_river_amazon_patrol',
    'squad_whitechapel_constabulary_guard',
    'squad_pala_station_security_detail',
    'squad_hadleys_hope_colonial_militia',
    'squad_ataegina_spear_phalanx',
    'squad_iron_bear_uscm_battalion',
    'squad_kseries_cloned_xeno_pack',
    'squad_machiko_ryushi_retinue',
    'squad_pred_captive_preserve_guards',
    'squad_pred_yellowstone_rangers',
    'squad_alien_charon_rogue_marines',
    'squad_alien_harvest_cyber_ants',
    'squad_avp_eternal_tokyo_mercs',
    'squad_avp_perses_fire_stone_crew',
    'squad_pred_nakai_corpse_creek_scouts',
    'squad_pred_adolini_guinea_pirates',
    'squad_alien_renaissance_salvagers',
    'squad_alien_genocide_red_drones',
    'squad_avp_killer_clan_wardogs',
    'squad_avp_ryushi_chigusa_settlers',
    'squad_pred_spratly_pirates',
    'squad_pred_bolderji_mercs',
    'squad_alien_stronghold_sec_drones',
    'squad_alien_lv178_miners',
    'squad_avp_uss_ryushi_marines',
    'squad_avp_web_shipyard_riggers',
    'squad_pred_hunters_ii_afghan',
    'squad_pred_hunters_iii_guatemala',
    'squad_alien_nemesis_berserkers',
    'squad_alien_shan_shen_guards',
    'squad_avp_delacroix_samara',
    'squad_avp_three_world_killer_clan',
    'squad_pred_turnabout_rangers',
    'squad_pred_western_front_infantry',
    'squad_alien_mendel_tech_sec',
    'squad_alien_leto_darwin_cultists',
    'squad_avp_lv742_ravager_hive',
    'squad_avp_bunda_top_knot_clan',
    'squad_pred_south_china_sea_pirates',
    'squad_pred_civil_war_platoon',
    'squad_alien_sevastopol_working_joes',
    'squad_alien_defiance_strike_team',
    'squad_avp_pirate_booty_raiders',
    'squad_avp_tokyo_yakuza_clan',
    'squad_pred_fleener_creek_posse',
    'squad_pred_demons_gold_expedition',
    'squad_alien_female_war_strike_team',
    'squad_alien_nightmare_asylum_battalion',
    'squad_avp_requiem_wolf_cleanup',
    'squad_avp_xenogenesis_strike_cadre',
    'squad_pred_dark_ages_knights',
    'squad_pred_siberia_spetsnaz_alpha',
    'squad_alien_earth_war_salvage',
    'squad_alien_thaw_drilling_crew',
    'squad_avp_lv1201_weyland_iron_guard',
    'squad_avp_chokehold_containment_unit',
    'squad_pred_norwegian_deep_divers',
    'squad_pred_louisiana_bayou_trappers',
    'squad_alien_synsound_security_forces',
    'squad_alien_fast_track_maintenance_rig',
    'squad_avp_pantha_stalker_unit',
    'squad_avp_three_world_war_vanguard',
    'squad_pred_inca_warrior_guard',
    'squad_pred_yautja_prime_initiates',
    'squad_alien_pala_security_detail',
    'squad_alien_sacrifice_zealots',
    'squad_avp_endeavor_strike_platoon',
    'squad_avp_gunnison_swat_survivors',
    'squad_pred_dark_river_military_trackers',
    'squad_pred_fleener_creek_deputies',
    'squad_alien_genocide_xeno_zip_raiders',
    'squad_alien_harvest_mayakovsky_androids',
    'squad_avp_himalaya_templar_guards',
    'squad_avp_chokehold_containment_hazmat',
    'squad_pred_no_safari_poacher_posse',
    'squad_pred_primal_alaska_outfitters',
    'squad_alien_survival_geology_crew',
    'squad_alien_glass_corridor_freighter_security',
    'squad_avp_bunda_militia_defenders',
        'squad_avp_three_world_war_combined_strike',
    'squad_pred_dark_ages_norman_knights',
    'squad_pred_congo_river_ivory_poachers',
    'squad_alien_taste_agri_security_sentry',
    'squad_alien_border_lines_frontier_miners',
    'squad_avp_old_secrets_aztec_priests',
        'squad_avp_mothership_elder_honor_guard',
    'squad_pred_demons_gold_conquistadors',
    'squad_pred_borneo_rubber_expedition',
    'squad_alien_sacrifice_lv178_cultists',
    'squad_alien_defiance_weyland_security_detail',
    'squad_avp_tethys_deep_dive_harpooners',
    'squad_avp_elder_council_honor_arbiters',
    'squad_pred_strange_roux_bayou_trappers',
    'squad_pred_pellucidar_primal_warriors',
    'squad_alien_pig_livestock_handlers',
    'squad_alien_dust_to_dust_evac_defenders',
    'squad_avp_sand_trap_desert_patrol',
    'squad_avp_chokehold_orbital_station_crew',
    'squad_pred_hell_hot_water_loch_ness_crew',
    'squad_pred_invictus_arena_gladiators',
    'squad_alien_charybdis_shanhai_upp_unit',
    'squad_alien_bloodlines_epsilon_security',
    'squad_avp_hunters_planet_livermore_hunters',
    'squad_avp_thicker_than_blood_cruiser_guard',
    'squad_pred_hell_come_a_walkin_scouts',
    'squad_pred_day_of_the_hunter_theta_crew',
    'squad_alien_apocalypse_keitel_expedition',
    'squad_alien_icarus_steel_team_synthetics',
    'squad_avp_jaguar_1994_golgotha_marines',
    'squad_avp_armageddon_rage_vanguard',
  ];

  assert.deepEqual(SQUAD_ENCOUNTERS.map((s) => s.id), expectedSquadIds);

  for (const squad of SQUAD_ENCOUNTERS) {
    assert.ok(squad.name, `Nom manquant pour ${squad.id}`);
    assert.ok(squad.shortName, `Nom court manquant pour ${squad.id}`);
    assert.ok(squad.originMedia, `Média d'origine manquant pour ${squad.id}`);
    assert.ok(squad.description, `Description manquante pour ${squad.id}`);
    assert.ok(squad.tactics, `Tactiques manquantes pour ${squad.id}`);
    assert.equal(squad.scale, 'MOYEN', `Le palier de gabarit d'un groupe humain doit être MOYEN (${squad.id})`);
    assert.ok(squad.totalMembers > 0, `Nombre de membres invalide pour ${squad.id}`);
    assert.equal(squad.members.length, squad.totalMembers, `Incohérence membres/totalMembers pour ${squad.id}`);
    assert.ok(squad.totalHonorReward > 0, `Récompense d'honneur invalide pour ${squad.id}`);
    assert.ok(squad.soloVariantId, `Variante solo manquante pour ${squad.id}`);
    assert.ok(HUNT_LOCATIONS.some((l) => l.id === squad.biomeId), `Biome 3D non canonique pour l'escouade ${squad.id}: ${squad.biomeId}`);
    assert.ok(['PREDATOR', 'ALIEN', 'AVP'].includes(squad.universe), `Univers canonique manquant pour l'escouade ${squad.id}`);
    assert.ok(squad.primaryMapId, `primaryMapId manquant pour l'escouade ${squad.id}`);
    assert.ok(Array.isArray(squad.weaponLoadout) && squad.weaponLoadout.length > 0, `weaponLoadout manquant pour l'escouade ${squad.id}`);
  }
});

test('chaque escouade possède une cible solo équivalente vérifiée dans le catalogue canonique', () => {
  for (const squad of SQUAD_ENCOUNTERS) {
    const solo = CANON_PREY_CATALOG.find((p) => p.id === squad.soloVariantId);
    assert.ok(
      solo,
      `La cible solo ${squad.soloVariantId} de l'escouade ${squad.id} n'a pas été trouvée dans CANON_PREY_CATALOG`,
    );
    assert.ok(solo.name, `Nom manquant pour la cible solo ${squad.soloVariantId}`);
    assert.ok(
      ['PETITE', 'MOYEN', 'GRANDE'].includes(solo.scale),
      `Le gabarit physique de ${solo.id} doit être valide (trouvé: ${solo.scale})`,
    );
    assert.ok(
      ['PETITE', 'MOYEN', 'GRANDE'].includes(solo.encounterTier ?? solo.declaredScale),
      `Le palier d'affrontement tactique de ${solo.id} doit être valide`,
    );
  }
});

test('chaque escouade correspond à une directive de chasse tactique structurée', () => {
  const squadsWithDirectives = SQUAD_ENCOUNTERS.map(s => s.id);

  for (const squadId of squadsWithDirectives) {
    const directive = getHuntDirective(squadId);
    assert.notEqual(directive, HUNT_DIRECTIVES.standard_hunt, `Directive orpheline pour ${squadId}`);
    assert.equal(directive.id, squadId);
    assert.ok(directive.objectives.length > 0, `Objectifs manquants pour ${squadId}`);
    assert.ok(directive.schedule.length > 0, `Planning manquant pour ${squadId}`);
    assert.ok(directive.rewardMultiplier >= 1.5, `Multiplicateur de récompense trop faible pour l'escouade ${squadId}`);
  }
});

test('chaque membre d’escouade possède un profil de combat complet', () => {
  for (const squad of SQUAD_ENCOUNTERS) {
    for (const member of squad.members) {
      assert.ok(member.id, `ID membre manquant dans ${squad.id}`);
      assert.ok(member.name, `Nom membre manquant dans ${squad.id}`);
      assert.ok(member.role, `Rôle membre manquant dans ${squad.id}`);
      assert.ok(member.weapon, `Arme membre manquante dans ${squad.id}`);
      assert.ok(member.hp > 0, `PV membre invalides (${member.name}) dans ${squad.id}`);
      assert.ok(member.armor >= 0, `Armure membre invalide (${member.name}) dans ${squad.id}`);
      assert.ok(member.trophy, `Trophée membre manquant (${member.name}) dans ${squad.id}`);
      assert.ok(member.weaponId && NPC_ARSENAL_CATALOG.some((w) => w.id === member.weaponId), `weaponId manquant ou inconnu (${member.weaponId}) sur ${member.id} dans ${squad.id}`);
    }
  }
});

test('les fonctions d’interrogation et de filtrage d’escouade sont fonctionnelles', () => {
  const dutchSquad = getSquadById('squad_dutch_val_verde_1987');
  assert.ok(dutchSquad);
  assert.equal(dutchSquad.totalMembers, 7);

  const unknownSquad = getSquadById('squad_inexistant');
  assert.equal(unknownSquad, null);

  const jungleSquads = getSquadsByBiome('jungle');
  assert.ok(jungleSquads.length >= 2);
  assert.ok(jungleSquads.some((s) => s.id === 'squad_dutch_val_verde_1987'));
  assert.ok(jungleSquads.some((s) => s.id === 'squad_comanche_war_party_1719'));

  const commandos = filterSquadsByCategory(SQUAD_CATEGORIES.MILITARY_COMMANDO.id);
  assert.ok(commandos.length >= 1);
  assert.equal(commandos[0].id, 'squad_dutch_val_verde_1987');

  const allSquads = filterSquadsByCategory('all');
  assert.equal(allSquads.length, 186);
});

test('chaque escouade génère un insigne vectoriel SVG valide', () => {
  for (const squad of SQUAD_ENCOUNTERS) {
    const svg = getSquadLogo(squad.id, 48);
    assert.ok(svg.includes('<svg'), `SVG d'insigne manquant pour ${squad.id}`);
    assert.ok(svg.includes('</svg>'), `Fermeture SVG manquante pour ${squad.id}`);
    assert.ok(svg.includes('width="48"'), `Dimension incorrecte pour l'insigne ${squad.id}`);
  }
});

test('le runtime de simulation résout correctement les contextes d’escouade', () => {
  const squadContext = { kind: 'squad', id: 'squad_dutch_val_verde_1987' };
  const simulation = resolveSimulationSelection(squadContext);

  assert.ok(simulation);
  assert.equal(simulation.kind, 'squad');
  assert.equal(simulation.target.id, 'squad_dutch_val_verde_1987');
  assert.equal(simulation.planetType, 'jungle');
  assert.equal(simulation.directiveId, 'squad_dutch_val_verde_1987');
  assert.equal(resolvePlayableBiomeId('colony'), 'hive_lv426');
  assert.equal(resolvePlayableBiomeId('antarctic'), 'bouvetoya_pyramid');
  assert.equal(resolvePlayableBiomeId('desert'), 'ryushi_desert');
  assert.equal(resolvePlayableBiomeId('space_hulk'), 'stargazer_blacksite');
  assert.equal(resolvePlayableBiomeId('temple'), 'yautja_prime');
});
