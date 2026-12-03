import { HUNT_DEFINITIONS } from '../data/GameConfig.js';

// Only these physically rendered species have a matching material definition.
// Runtime must harvest an actual defeated body before recording its source ID.
export const PHYSICAL_NPC_TROPHY_SOURCE_IDS = Object.freeze([
  'xeno_drone',
  'xeno_warrior',
  'xeno_runner',
  'engineer_jockey',
  'xeno_praetorian',
  'xeno_crusher',
  'neomorph_stalker',
  'seegson_working_joe',
  'p5000_power_loader',
  'usm_cloned_xeno',
  'hell_hound_predators',
  'protomorph_covenant',
  'renaissance_android_nd5',
  'engineer_biomorph_guardian',
  'weyland_combat_mech_t4',
  'prodigy_hybrid_synthetic',
  'dutch_cyborg_hunter',
  'zula_hendricks_marine',
  'royal_guard_carrier',
  'xeno_spitter',
  'xeno_ravager',
  'xeno_boiler',
  'xenoborg_cyborg',
  'xeno_lurker',
  'xeno_prowler',
  'xeno_exploder',
  'xeno_k_series_yellow',
  'alexa_lex_woods_hunter',
  'borgia_cyber_samurai',
  'galgo_helder_mercenary',
  'corrigan_lethe_miner',
  'dwayne_hicks_corporal',
  'olivia_herrera_marine',
  'xeno_rhino_crusher',
  'celtic_young_blood',
  'jenette_vasquez_smartgunner',
  'william_hudson_marine',
  'amanda_ripley_engineer',
  'rain_carradine_rebel',
  'mike_harrigan_lapd',
  'royce_mercenary_2010',
  'quinn_mckenna_ranger',
  'thia_badlands_scout',
  'dutch_schaefer_2025',
  'king_willie_voodoo',
  'dillon_fiorina_161',
  'rook_romulus_android',
  'al_apone_sergeant',
  'mark_drake_smartgunner',
  'linn_kurosawa_ninja',
  'ellen_ripley_eva',
  'annalee_call_auton',
  'walter_one_covenant',
  'elizabeth_shaw_scientist',
  'daniels_branson_colonist',
]);
const physicalNpcSourceIds = new Set(PHYSICAL_NPC_TROPHY_SOURCE_IDS);

/**
 * Physical specimen sources are explicit IDs, never a fuzzy trophy-name match.
 * A collected specimen supplies one usable material unit. Quantities such as ten
 * skulls, five tails or twelve vertebrae require that many collected units.
 * Archive/holographic simulations only advance records, never material stocks.
 */
const RECIPE_REFERENCES = Object.freeze({
  "craft_shield_xeno_warrior": {
    "trophySourceIds": [
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_warrior"
    ],
    "materialLabel": "Carapace Céphalique de Guerrier Xénomorphe",
    "availabilityReason": "Carapace de guerrier physique; collecte à raccorder."
  },
  "craft_shield_xeno_queen": {
    "trophySourceIds": ["queen_mother_supreme"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_queen_mother_supreme"
    ],
    "materialLabel": "Crête Dorée de la Reine-Mère Suprême",
    "availabilityReason": "Crête dorée prélevée sur la Reine-Mère Suprême physique de Xenomorph Prime."
  },
  "craft_shield_kalisk_bone": {
    "trophySourceIds": [
      "kalisk"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_kalisk_apex"
    ],
    "materialLabel": "Plastron Osseux Adaptatif de Kalisk",
    "availabilityReason": "Plastron/carapace du Kalisk réellement rendu."
  },
  "craft_shield_engineer_obsidian": {
    "trophySourceIds": ["engineer_biomorph_guardian"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_engineer_biomorph_guardian"
    ],
    "materialLabel": "Plastron en Obsidienne Vivante d'Ingénieur Altéré",
    "availabilityReason": "Plastron d'obsidienne vivante prélevé sur Sentinelle Biomorphe Ingénieur Altérée physique."
  },
  "craft_weapon_tail_blade_glaive": {
    "trophySourceIds": [
      "xeno_drone",
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_warrior",
      "prey_xeno_drone_1979"
    ],
    "materialLabel": "Pointe Caudale Barbelée de Xénomorphe",
    "availabilityReason": "Dard caudal de xénomorphe physique; vérifier queue prélevée utilisable."
  },
  "craft_weapon_cleaner_spinal_whip": {
    "trophySourceIds": ["xeno_crusher"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Vertèbres Caudales de Xénomorphe Concasseur",
    "availabilityReason": "Vertèbres caudales prélevées sur Concasseur Xénomorphe physique."
  },
  "craft_weapon_praetorian_wrist_scythe": {
    "trophySourceIds": ["xeno_praetorian", "xeno_ravager"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xenomorph_ravager_blades"
    ],
    "materialLabel": "Faux Chitinique Antérieure de Ravageur (1.2m)",
    "availabilityReason": "Faux chitinique prélevée sur Ravageur à Faux Antérieures ou Prétorien de Ruche physique."
  },
  "craft_weapon_queen_spine_harpoon": {
    "trophySourceIds": ["red_queen_genocide"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_red_queen_hive_matriarch"
    ],
    "materialLabel": "Plaque Céphalique Écarlate de la Reine Rouge",
    "availabilityReason": "Plaque céphalique écarlate prélevée sur la Reine Rouge physique (Aliens: Genocide)."
  },
  "craft_mask_xeno_jaw_berserker": {
    "trophySourceIds": [
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_warrior"
    ],
    "materialLabel": "Mandibule Inférieure de Xénomorphe Épineuse",
    "availabilityReason": "Mâchoire de guerrier physique; confection originale, sans prouver que la mâchoire de Berserker est xénomorphe."
  },
  "craft_mask_goliath_bone": {
    "trophySourceIds": [
      "goliath"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_goliath_akumo"
    ],
    "materialLabel": "Corne Frontale de Goliath Xeno-Akumo",
    "availabilityReason": "Corne de Goliath physique; ce boss ne fournit pas de matériau de Vy’drach/Rhynth/Ingénieur."
  },
  "craft_mask_broken_tusk_rhynth": {
    "trophySourceIds": [
      "rhynth_titan"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_rhynth_titan"
    ],
    "materialLabel": "Corne de Rhynth Hexapode de Ryushi",
    "availabilityReason": "Corne du Rhynth physique; attribution précise du masque à Dachande reste une adaptation."
  },
  "craft_mask_engineer_astrolabe": {
    "trophySourceIds": ["engineer_juggernaut","engineer_jockey"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_engineer_dreadnought_architect"
    ],
    "materialLabel": "Diadème Stellaire d'Architecte Suprême",
    "availabilityReason": "Diadème et optique prélevés sur Ingénieur Mala'kak physique de LV-223."
  },
  "craft_armor_queen_carapace_cuirass": {
    "trophySourceIds": ["queen_mother_supreme"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["prey_queen_mother_supreme"],
    "materialLabel": "Crête Chitinique Dorsale de Matriarche Primordiale",
    "availabilityReason": "Crête dorsale prélevée sur la Reine-Mère Suprême physique de Xenomorph Prime."
  },
  "craft_armor_drone_chitin_greaves": {
    "trophySourceIds": [
      "xeno_drone"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_drone_1979"
    ],
    "materialLabel": "Chitine Brute de Drone Xénomorphe",
    "availabilityReason": "Chitine du drone physique; collecte à raccorder."
  },
  "craft_armor_vydrach_sky_cloak": {
    "trophySourceIds": [
      "vydrach_prime"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_vydrach_prime"
    ],
    "materialLabel": "Membrane Alaire de Vy'drach Céleste (16m)",
    "availabilityReason": "Membrane du Vy’drach ailé physique; jamais substituer Goliath."
  },
  "craft_armor_weyland_titanium_harness": {
    "trophySourceIds": ["weyland_combat_mech_t4"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_synthetic_combat_mech_t4"
    ],
    "materialLabel": "Module de Commande Tactique Weyland MK IV",
    "availabilityReason": "Module de commande démonté sur Exosquelette de Choc Weyland Heavy Mech MK IV physique."
  },
  "craft_banner_xeno_queen_crest": {
    "trophySourceIds": [
      "xeno_queen"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_queen_matriarch"
    ],
    "materialLabel": "Crâne Osseux de Reine Xénomorphe",
    "availabilityReason": "Crâne de Reine générique réellement affrontée."
  },
  "craft_banner_broken_tusk_machiko": {
    "trophySourceIds": ["dachande_broken_tusk"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["prey_broken_tusk_dachande"],
    "materialLabel": "Bio-Masque Marqué du Sang Acide de Dachande",
    "availabilityReason": "Bio-masque marqué au sang acide obtenu sur Dachande « Broken Tusk » physique."
  },
  "craft_totem_multiverse_challenger": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Trophée d'Anomalie Multivers Majeure",
    "availabilityReason": "Anomalies seulement simulées: pas de trophées matériels de ces univers."
  },
  "craft_totem_ancestral_5_scales": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Ensemble des 5 Trophées Paliers (Géant à Minuscule)",
    "availabilityReason": "Exige cinq gabarits de trophées physiques qualifiés; aucun unique contrat/proxy ne satisfait cet ensemble."
  },
  "craft_shield_xeno_crusher": {
    "trophySourceIds": ["xeno_crusher"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Bouclier Céphalique Balistique en Corne de Crusher",
    "availabilityReason": "Bouclier céphalique prélevé sur Concasseur Xénomorphe physique."
  },
  "craft_shield_praetorian_crest": {
    "trophySourceIds": ["xeno_praetorian"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Crête Étoilée Épaisse de Prétorien de Ruche",
    "availabilityReason": "Crête étoilée prélevée sur Prétorien de Ruche physique."
  },
  "craft_shield_skynet_hk_alloy": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Châssis de Blindage HK-Tank Lourd de Skynet",
    "availabilityReason": "HK-Tank simulé; pas de blindage réel collectable."
  },
  "craft_shield_mgalekgolo_carapace": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Plaque de Bouclier d'Alliage Covenant de Chasseur",
    "availabilityReason": "Mgalekgolo simulé; pas de bouclier réel collectable."
  },
  "craft_weapon_xeno_mandible_tomahawk": {
    "trophySourceIds": [
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_warrior"
    ],
    "materialLabel": "Mandibule Inférieure Dentelée de Xénomorphe Épineuse",
    "availabilityReason": "Mâchoire de guerrier physique; assemblage original."
  },
  "craft_weapon_runner_tail_scythe": {
    "trophySourceIds": [
      "xeno_runner",
      "runner_dragon_fiorina"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_runner_dog_alien"
    ],
    "materialLabel": "Pointe Caudale Fuselée de Runner de Fiorina",
    "availabilityReason": "Queue de Runner physique générique; ne prouve pas un individu précis de Fiorina."
  },
  "craft_weapon_acid_flail_vertebrae": {
    "trophySourceIds": [
      "xeno_exploder",
      "xeno_spitter"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_spitter_acid"
    ],
    "materialLabel": "Glande Acide Dorsale et Vertèbres de Xénomorphe Exploder/Spitter",
    "availabilityReason": "Glande acide dorsale et vertèbres prélevées sur Xénomorphe Burster Exploder ou Cracheur Acide physique."
  },
  "craft_weapon_mgalekgolo_fuel_cannon": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Bobine de Canon à Combustible de Chasseur Covenant",
    "availabilityReason": "Aucun Chasseur Covenant physique ni canon collectable."
  },
  "craft_mask_xeno_crest_matriarch": {
    "trophySourceIds": [
      "xeno_queen"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_queen_matriarch"
    ],
    "materialLabel": "Fragment de Crête Dorée de Reine Xénomorphe",
    "availabilityReason": "Fragment de crête de Reine physique; dorure attribuable à la confection, sans inventer une espèce dorée."
  },
  "craft_mask_xeno_skull_dome": {
    "trophySourceIds": ["big_chap_nostromo"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["prey_xeno_drone_1979"],
    "materialLabel": "Calotte Lisse Translucide de Drone Big Chap",
    "availabilityReason": "Calotte translucide prélevée sur le spécimen Big Chap physique de l'USCSS Nostromo."
  },
  "craft_mask_crusher_bone_visor": {
    "trophySourceIds": ["xeno_crusher"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Plaque Frontale de Crusher de Sevastopol",
    "availabilityReason": "Plaque frontale blindée prélevée sur Concasseur Xénomorphe physique."
  },
  "craft_mask_cyber_ed209_optics": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Processeur Vocal et Optique OCP ED-209",
    "availabilityReason": "ED-209 simulé; aucune optique OCP réelle collectable."
  },
  "craft_armor_xeno_ribcage_vest": {
    "trophySourceIds": [
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 1,
    "referencePreyIds": [
      "prey_xeno_warrior"
    ],
    "materialLabel": "Cage Thoracique Complète de Guerrier Xénomorphe",
    "availabilityReason": "Cage thoracique du guerrier physique; assemblage original."
  },
  "craft_armor_praetorian_pauldrons": {
    "trophySourceIds": ["xeno_praetorian"],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Plaques d'Épaules en Chitine Cornée de Prétorien",
    "availabilityReason": "Plaques d'épaules en chitine prélevées sur Prétorien de Ruche physique."
  },
  "craft_armor_tail_vertebrae_belt": {
    "trophySourceIds": [
      "xeno_drone",
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 12,
    "referencePreyIds": [
      "prey_xeno_warrior",
      "prey_xeno_drone_1979"
    ],
    "materialLabel": "Série de 12 Vertèbres Caudales Articulées d'Alien",
    "availabilityReason": "Vertèbres physiques; stock de douze vertèbres requis, pas douze victoires sans qualification."
  },
  "craft_armor_cyberdemon_cuirass": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Plaque Thoracique d'Argent et de Métal du Cyberdemon",
    "availabilityReason": "Cyberdemon uniquement simulé; aucune carapace UAC réelle collectable."
  },
  "craft_banner_hive_conquest_spire": {
    "trophySourceIds": [
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 10,
    "referencePreyIds": [
      "prey_xeno_warrior"
    ],
    "materialLabel": "10 Crânes Céphaliques de Guerriers Xénomorphes",
    "availabilityReason": "Dix crânes physiques distincts à compter/consommer; une Reine ne donne pas dix guerriers."
  },
  "craft_banner_tail_trophy_flag": {
    "trophySourceIds": [
      "xeno_drone",
      "xeno_warrior",
      "grid_alien"
    ],
    "requiredTrophyCount": 5,
    "referencePreyIds": [
      "prey_xeno_warrior",
      "prey_xeno_drone_1979"
    ],
    "materialLabel": "5 Queues Complètes à Dard Épineux d'Aliens",
    "availabilityReason": "Cinq queues physiques utilisables distinctes à compter/consommer."
  },
  "craft_totem_matriarch_throne": {
    "trophySourceIds": ["queen_mother_supreme"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["prey_queen_mother_supreme"],
    "materialLabel": "Squelette Intact de Crête et Colonne de Reine Mère",
    "availabilityReason": "Squelette de crête et colonne prélevé sur la Reine-Mère Suprême physique de Xenomorph Prime."
  },
  "craft_totem_multiverse_titans": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": [],
    "materialLabel": "Trophées de Vainqueur d'Anomalie Géante (HK-Tank, Scarab, Cyberdemon)",
    "availabilityReason": "HK/Scarab/Cyberdemon simulés. HK4.5m et Cyberdemon5.5m ne sont pas GEANT au barème >=8m."
  },
  "craft_shield_offspring_chitin": {
    "trophySourceIds": ["offspring_romulus"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_offspring_romulus_hybrid"],
    "materialLabel": "Vertèbres Cervicales Hybrides de l'Offspring",
    "availabilityReason": "Plaque sternale et vertèbres prélevées sur The Offspring physique de la Station Renaissance."
  },
  "craft_shield_working_joe_hazard": {
    "trophySourceIds": ["seegson_working_joe"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_seegson_working_joe_electrified"],
    "materialLabel": "Condensateur Haute Tension 10kV de Working Joe Industriel",
    "availabilityReason": "Condensateur haute tension 10kV récupéré sur Working Joe Seegson physique."
  },
  "craft_weapon_neomorph_fang_daggers": {
    "trophySourceIds": ["neomorph_stalker"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_neomorph_adult_hunter"],
    "materialLabel": "Crâne Échancré Translucide de Néomorphe Pâle",
    "availabilityReason": "Crâne échancré et crocs prélevés sur Néomorphe Pâle physique."
  },
  "craft_weapon_dutch_cyborg_blade": {
    "trophySourceIds": ["dutch_cyborg_hunter"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_major_dutch_schaefer_cyborg"],
    "materialLabel": "Bras Cybernétique Haute-Pression à Piston de Dutch Schaefer",
    "availabilityReason": "Bras cybernétique haute-pression prélevé sur le Major Dutch Cyborg physique (AVP 1994)."
  },
  "craft_mask_alien_earth_prodigy": {
    "trophySourceIds": ["prodigy_hybrid_synthetic"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_wendy_prodigy_hybrid_synthetic"],
    "materialLabel": "Module de Conscience Émancipée Prodigy Corporation",
    "availabilityReason": "Module de conscience émancipée extrait d'un Hybride Méta-Synthétique Prodigy physique."
  },
  "craft_mask_working_joe_blank": {
    "trophySourceIds": ["seegson_working_joe"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_seegson_apollo_security_microchip"],
    "materialLabel": "Puce d'Instruction Meurtrière Apollo Décryptée",
    "availabilityReason": "Puce d'instruction Apollo extraite d'un Working Joe Seegson physique."
  },
  "craft_armor_power_loader_chassis": {
    "trophySourceIds": ["p5000_power_loader"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_ripley_p5000_power_loader"],
    "materialLabel": "Pince Pneumatique Sulaco P-5000 Caterpillar",
    "availabilityReason": "Pince hydraulique démontée sur Exosquelette Caterpillar P-5000 physique."
  },
  "craft_armor_davis01_tactical_rig": {
    "trophySourceIds": ["zula_hendricks_marine"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_zula_hendricks_defiance_marine"],
    "materialLabel": "Harnais Neural de Rééducation Martiale de Zula Hendricks",
    "availabilityReason": "Harnais neural récupéré sur le Sergent Zula Hendricks physique (Unité Defiance)."
  },
  "craft_banner_nostromo_sacrifice": {
    "trophySourceIds": [],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_ripley_narcissus_survivor"],
    "materialLabel": "Harpon d'Éjection Pneumatique de la Navette Narcissus",
    "availabilityReason": "Trophée commémoratif du remorqueur interstellaire Nostromo 1979."
  },
  "craft_totem_romulus_renaissance": {
    "trophySourceIds": ["renaissance_android_nd5"],
    "requiredTrophyCount": 1,
    "referencePreyIds": ["alien_base_andy_synthetic_nd5_upgraded"],
    "materialLabel": "Puce Directrice Weyland-Yutani Upgrade Romulus d'Andy",
    "availabilityReason": "Puce directrice Romulus extraite d'un Synthétique ND-5 physique sur la Station Renaissance."
  }
});

/** A source citation describes inspiration; recipes and effects are original. */
export function normalizeCraftRecipeReference(recipe) {
  const reference = RECIPE_REFERENCES[recipe?.id];
  // A listed species supplies stock only through a physical harvesting
  // interaction; archive records and unlisted NPC types are never alternatives.
  const candidates = reference?.trophySourceIds ?? [];
  const trophySourceIds = candidates.filter(id => Object.prototype.hasOwnProperty.call(HUNT_DEFINITIONS, id) || physicalNpcSourceIds.has(id));
  const materialLabel = reference?.materialLabel ?? recipe?.requiredTrophy ?? 'Matériau non documenté';
  return {
    trophySourceIds: [...trophySourceIds],
    requiredTrophyCount: reference?.requiredTrophyCount ?? 1,
    referencePreyIds: [...(reference?.referencePreyIds ?? [])],
    materialLabel,
    canonicalMaterialLabel: materialLabel,
    availabilityReason: !trophySourceIds.length && candidates.length
      ? 'Espèce présente dans le monde ; prélèvement physique de ce matériau non disponible.'
      : reference?.availabilityReason ?? 'Aucune source physique documentée pour ce matériau.',
    sourceStatus: 'original_adaptation',
    fidelityVerified: false,
    materialAvailability: trophySourceIds.length ? 'physical_hunt' : 'archive_only',
  };
}
