import * as THREE from 'three';
import { refineNpcVisual } from '../utils/characterDetail.js';
import { applyNpcWorldScale, getVisualBounds } from '../utils/worldScale.js';

export const HUNT_NPC_FSM_STATES = Object.freeze([
  'patrol',
  'alert',
  'investigate',
  'stalk',
  'engage',
  'flank',
  'wounded_retreat',
  'cover',
]);

export const HUNT_NPC_TEXTURES = Object.freeze({
  xeno_drone: '/assets/textures/xeno-carapace.webp',
  hunting_hound: '/assets/textures/hunting-hound-hide.webp',
  human_fireteam: '/assets/textures/stargazer-tactical-composite.webp',
  combat_synthetic: '/assets/textures/stargazer-tactical-composite.webp',
  grizzly_territorial: '/assets/textures/hunting-hound-hide.webp',
  thermal_trapper: '/assets/textures/stargazer-tactical-composite.webp',
  genna_stalker: '/assets/textures/deathworld-alien-flora.webp',
  xeno_warrior: '/assets/textures/xeno-carapace.webp',
  xeno_runner: '/assets/textures/xeno-carapace.webp',
  clan_sentry_drone: '/assets/textures/yautja-energy-lattice.webp',
  genna_grazer: '/assets/textures/deathworld-alien-flora.webp',
  jungle_scout: '/assets/textures/stargazer-tactical-composite.webp',
  jungle_gunner: '/assets/textures/stargazer-tactical-composite.webp',
  jungle_trapper: '/assets/textures/stargazer-tactical-composite.webp',
  era_viking_raider: '/assets/textures/hunting-hound-hide.webp',
  era_feudal_duelist: '/assets/textures/yautja-leather-net.webp',
  era_wartime_pilot: '/assets/textures/ryushi-frontier-panels.webp',
  genna_sporeback: '/assets/textures/genna-sporeback-carapace.webp',
  hell_hound_alpha: '/assets/textures/hunting-hound-hide.webp',
  river_ghost: '/assets/textures/deathworld-alien-flora.webp',
  colonial_marine_smartgunner: '/assets/textures/stargazer-tactical-composite.webp',
  weyland_field_synthetic: '/assets/textures/stargazer-tactical-composite.webp',
  xeno_facehugger: '/assets/textures/xeno-carapace.webp',
  stargazer_rifleman: '/assets/textures/stargazer-tactical-composite.webp',
  stargazer_net_trapper: '/assets/textures/stargazer-tactical-composite.webp',
  modified_predator_hound: '/assets/textures/hunting-hound-hide.webp',
  urban_cartel_enforcer: '/assets/textures/los-angeles-heatwave-urban.webp',
  subway_armed_hunter: '/assets/textures/los-angeles-heatwave-urban.webp',
  owlf_cryo_commando: '/assets/textures/los-angeles-heatwave-urban.webp',
  weyland_expedition_guard: '/assets/textures/stargazer-tactical-composite.webp',
  gunnison_national_guard: '/assets/textures/gunnison-rain-urban.webp',
  engineer_jockey: '/assets/textures/yautja-stone.webp',
  xeno_praetorian: '/assets/textures/xeno-carapace.webp',
  xeno_crusher: '/assets/textures/goliath-armored-hide.webp',
  neomorph_stalker: '/assets/textures/trophy-bone.webp',
  seegson_working_joe: '/assets/textures/ryushi-frontier-panels.webp',
  p5000_power_loader: '/assets/textures/ryushi-frontier-panels.webp',
  comanche_hunter: '/assets/textures/hunting-hound-hide.webp',
  usm_cloned_xeno: '/assets/textures/xeno-carapace.webp',
  betty_mercenary: '/assets/textures/stargazer-tactical-composite.webp',
  yautja_falcon_drone: '/assets/textures/yautja-alloy.webp',
  hell_hound_predators: '/assets/textures/hunting-hound-hide.webp',
  fiorina_inmate: '/assets/textures/ryushi-frontier-panels.webp',
  weyland_biohazard_commando: '/assets/textures/stargazer-tactical-composite.webp',
  nostromo_crew_survivor: '/assets/textures/ryushi-frontier-panels.webp',
  covenant_colonist_trooper: '/assets/textures/stargazer-tactical-composite.webp',
  protomorph_covenant: '/assets/textures/xeno-carapace.webp',
  renaissance_android_nd5: '/assets/textures/stargazer-tactical-composite.webp',
  engineer_biomorph_guardian: '/assets/textures/yautja-stone.webp',
  weyland_combat_mech_t4: '/assets/textures/yautja-alloy.webp',
  hadleys_colonial_marine: '/assets/textures/stargazer-tactical-composite.webp',
  prodigy_hybrid_synthetic: '/assets/textures/stargazer-tactical-composite.webp',
  dutch_cyborg_hunter: '/assets/textures/yautja-alloy.webp',
  zula_hendricks_marine: '/assets/textures/stargazer-tactical-composite.webp',
  royal_guard_carrier: '/assets/textures/xeno-carapace.webp',
  xeno_spitter: '/assets/textures/xeno-carapace.webp',
  xeno_ravager: '/assets/textures/xeno-carapace.webp',
  xeno_boiler: '/assets/textures/hive-resin.webp',
  xenoborg_cyborg: '/assets/textures/yautja-alloy.webp',
  xeno_lurker: '/assets/textures/xeno-carapace.webp',
  xeno_prowler: '/assets/textures/xeno-carapace.webp',
  xeno_exploder: '/assets/textures/hive-resin.webp',
  xeno_k_series_yellow: '/assets/textures/xeno-carapace.webp',
  alexa_lex_woods_hunter: '/assets/textures/xeno-carapace.webp',
  borgia_cyber_samurai: '/assets/textures/yautja-alloy.webp',
  galgo_helder_mercenary: '/assets/textures/stargazer-tactical-composite.webp',
  corrigan_lethe_miner: '/assets/textures/ryushi-frontier-panels.webp',
  dwayne_hicks_corporal: '/assets/textures/stargazer-tactical-composite.webp',
  olivia_herrera_marine: '/assets/textures/stargazer-tactical-composite.webp',
  xeno_rhino_crusher: '/assets/textures/goliath-armored-hide.webp',
  celtic_young_blood: '/assets/textures/yautja-alloy.webp',
  jenette_vasquez_smartgunner: '/assets/textures/stargazer-tactical-composite.webp',
  william_hudson_marine: '/assets/textures/stargazer-tactical-composite.webp',
  amanda_ripley_engineer: '/assets/textures/ryushi-frontier-panels.webp',
  rain_carradine_rebel: '/assets/textures/stargazer-tactical-composite.webp',
  mike_harrigan_lapd: '/assets/textures/stargazer-tactical-composite.webp',
  royce_mercenary_2010: '/assets/textures/stargazer-tactical-composite.webp',
  quinn_mckenna_ranger: '/assets/textures/stargazer-tactical-composite.webp',
  thia_badlands_scout: '/assets/textures/ryushi-frontier-panels.webp',
  dutch_schaefer_2025: '/assets/textures/stargazer-tactical-composite.webp',
  king_willie_voodoo: '/assets/textures/los-angeles-heatwave-urban.webp',
  dillon_fiorina_161: '/assets/textures/ryushi-frontier-panels.webp',
  rook_romulus_android: '/assets/textures/stargazer-tactical-composite.webp',
  al_apone_sergeant: '/assets/textures/stargazer-tactical-composite.webp',
  mark_drake_smartgunner: '/assets/textures/stargazer-tactical-composite.webp',
  linn_kurosawa_ninja: '/assets/textures/stargazer-tactical-composite.webp',
  ellen_ripley_eva: '/assets/textures/ryushi-frontier-panels.webp',
  annalee_call_auton: '/assets/textures/stargazer-tactical-composite.webp',
  walter_one_covenant: '/assets/textures/stargazer-tactical-composite.webp',
  elizabeth_shaw_scientist: '/assets/textures/ryushi-frontier-panels.webp',
  daniels_branson_colonist: '/assets/textures/stargazer-tactical-composite.webp',
});

export const HUNT_NPC_ARCHETYPES = Object.freeze({
  xeno_drone: Object.freeze({
    type: 'xeno_drone',
    name: 'Drone xénomorphe',
    health: 120,
    damage: 18,
    speed: 4.4,
    attackRange: 2.8, // Collider joueur 1,8 + drone 0,72 + allonge de morsure.
    colliderRadius: 0.72,
    attackInterval: 1.1,
    damageType: 'corrosion',
    attackKind: 'melee',
  }),
  hunting_hound: Object.freeze({
    type: 'hunting_hound',
    name: 'Molosse de chasse',
    health: 90,
    damage: 14,
    speed: 6.2,
    attackRange: 2.65, // Collider joueur 1,8 + molosse 0,68 + allonge de morsure.
    colliderRadius: 0.68,
    attackInterval: 0.85,
    detectionRange: 11,
    damageType: 'laceration',
    attackKind: 'melee',
  }),
  human_fireteam: Object.freeze({
    type: 'human_fireteam',
    name: "Éclaireur de l'escouade humaine",
    health: 100,
    damage: 9,
    speed: 2.8,
    attackRange: 16,
    colliderRadius: 0.52,
    attackInterval: 1.35,
    damageType: 'ballistic',
    attackKind: 'projectile',
  }),
  combat_synthetic: Object.freeze({
    type: 'combat_synthetic',
    name: 'Synthétique de combat',
    health: 145,
    damage: 12,
    speed: 2.45,
    attackRange: 18,
    colliderRadius: 0.55,
    attackInterval: 1.15,
    damageType: 'energy',
    attackKind: 'projectile',
  }),
});

// Les archétypes historiques restent exportés séparément pour ne pas casser les
// consommateurs qui traitent cette liste comme le contrat de base de la v1.3.
// Le constructeur accepte l'ensemble fusionné ci-dessous.
export const EXPANDED_HUNT_NPC_ARCHETYPES = Object.freeze({
  grizzly_territorial: Object.freeze({
    type: 'grizzly_territorial',
    name: 'Grizzly territorial',
    health: 300,
    damage: 38,
    speed: 3.1,
    attackRange: 3.35,
    colliderRadius: 1.2,
    attackInterval: 2.4,
    damageType: 'impact',
    attackKind: 'charge',
    chargeRange: 13.5,
    chargeMultiplier: 2.75,
    knockback: 10,
  }),
  thermal_trapper: Object.freeze({
    type: 'thermal_trapper',
    name: 'Traqueur thermique de confinement',
    health: 135,
    damage: 10,
    speed: 2.6,
    attackRange: 19,
    colliderRadius: 0.58,
    attackInterval: 1.8,
    damageType: 'disruption',
    attackKind: 'projectile',
    projectileSpeed: 28,
    energyDrain: 18,
    status: 'energy_jam',
    statusDuration: 4,
  }),
  genna_stalker: Object.freeze({
    type: 'genna_stalker',
    name: 'Traqueur organique de Genna',
    health: 170,
    damage: 22,
    speed: 4.1,
    attackRange: 3,
    colliderRadius: 0.88,
    attackInterval: 1.3,
    damageType: 'corrosion',
    attackKind: 'melee',
    status: 'corrosion',
    secondaryStatus: 'venom',
    statusDuration: 5,
  }),
  xeno_warrior: Object.freeze({
    type: 'xeno_warrior',
    name: 'Guerrier xénomorphe',
    health: 230,
    damage: 27,
    speed: 4.2,
    attackRange: 3.15,
    colliderRadius: 0.9,
    attackInterval: 1.15,
    damageType: 'corrosion',
    attackKind: 'melee',
    status: 'corrosion',
    statusDuration: 4,
  }),
});

export const AMBIENT_HUNT_NPC_ARCHETYPES = Object.freeze({
  xeno_runner: Object.freeze({
    type: 'xeno_runner',
    name: 'Coureur xénomorphe',
    health: 82,
    damage: 14,
    speed: 7.2,
    attackRange: 2.55,
    colliderRadius: 0.58,
    attackInterval: 0.78,
    damageType: 'corrosion',
    attackKind: 'melee',
    status: 'corrosion',
    statusDuration: 3,
  }),
  clan_sentry_drone: Object.freeze({
    type: 'clan_sentry_drone',
    name: 'Drone sentinelle de clan',
    health: 115,
    damage: 12,
    speed: 3.4,
    attackRange: 18,
    colliderRadius: 0.72,
    attackInterval: 1.25,
    damageType: 'energy',
    attackKind: 'projectile',
    projectileSpeed: 30,
  }),
  genna_grazer: Object.freeze({
    type: 'genna_grazer',
    name: 'Brouteur de Genna',
    health: 155,
    damage: 17,
    speed: 3.5,
    attackRange: 3.15,
    colliderRadius: 1.04,
    attackInterval: 1.65,
    damageType: 'impact',
    attackKind: 'melee',
  }),
});

// Vague de contenu v1.8. Ce registre séparé préserve les contrats historiques
// HUNT_NPC_ARCHETYPES et ALL_HUNT_NPC_ARCHETYPES consommés par les anciennes
// sauvegardes et par les tests de compatibilité.
export const V18_HUNT_NPC_ARCHETYPES = Object.freeze({
  jungle_scout: Object.freeze({
    type: 'jungle_scout', name: 'Éclaireur de jungle', health: 88, damage: 9,
    speed: 3.75, attackRange: 17, colliderRadius: 0.5, attackInterval: 1.15,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 36,
  }),
  jungle_gunner: Object.freeze({
    type: 'jungle_gunner', name: 'Mitrailleur de jungle', health: 168, damage: 17,
    speed: 2.05, attackRange: 22, colliderRadius: 0.68, attackInterval: 1.95,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 27,
    knockback: 3,
  }),
  jungle_trapper: Object.freeze({
    type: 'jungle_trapper', name: 'Piégeur de jungle', health: 112, damage: 8,
    speed: 2.7, attackRange: 16, colliderRadius: 0.56, attackInterval: 1.7,
    damageType: 'disruption', attackKind: 'projectile', projectileSpeed: 24,
    energyDrain: 12, status: 'snare', statusDuration: 3.5,
  }),
  era_viking_raider: Object.freeze({
    type: 'era_viking_raider', name: 'Pillard de l’ère viking', health: 225, damage: 32,
    speed: 3.05, attackRange: 3.3, colliderRadius: 0.94, attackInterval: 2.15,
    damageType: 'impact', attackKind: 'charge', chargeRange: 12.5,
    chargeMultiplier: 2.25, knockback: 8,
  }),
  era_feudal_duelist: Object.freeze({
    type: 'era_feudal_duelist', name: 'Duelliste de l’ère féodale', health: 142, damage: 24,
    speed: 4.85, attackRange: 3.05, colliderRadius: 0.52, attackInterval: 0.78,
    damageType: 'laceration', attackKind: 'melee',
  }),
  era_wartime_pilot: Object.freeze({
    type: 'era_wartime_pilot', name: 'Pilote de l’ère industrielle', health: 104, damage: 11,
    speed: 3.2, attackRange: 23, colliderRadius: 0.5, attackInterval: 1.02,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 40,
  }),
  genna_sporeback: Object.freeze({
    type: 'genna_sporeback', name: 'Dos-à-spores de Genna', health: 278, damage: 27,
    speed: 2.75, attackRange: 3.55, colliderRadius: 1.18, attackInterval: 2.3,
    damageType: 'corrosion', attackKind: 'charge', chargeRange: 10.5,
    chargeMultiplier: 1.9, knockback: 6, status: 'venom', statusDuration: 4.5,
  }),
});

// Vague comportementale v1.9. Ces rôles sont des adaptations originales de
// créatures et factions vues dans les médias Predator / Alien vs. Predator.
// Chaque entrée déclare un comportement runtime explicite consommé par HuntNPC.
export const V19_HUNT_NPC_ARCHETYPES = Object.freeze({
  hell_hound_alpha: Object.freeze({
    type: 'hell_hound_alpha', name: 'Alpha Hell-Hound', health: 165, damage: 19,
    speed: 6.4, attackRange: 2.8, colliderRadius: 0.82, attackInterval: 0.92,
    detectionRange: 16, damageType: 'laceration', attackKind: 'melee',
    behaviorKind: 'pack_leader', packRadius: 13, packDamagePerAlly: 0.14,
    packDamageCap: 0.42, rallyDuration: 3.2, behaviorInterval: 5,
  }),
  river_ghost: Object.freeze({
    type: 'river_ghost', name: 'River Ghost évadé', health: 128, damage: 12,
    speed: 6.7, attackRange: 2.7, colliderRadius: 0.64, attackInterval: 1.22,
    damageType: 'laceration', attackKind: 'melee', behaviorKind: 'evasive_prey',
    evadeRange: 10, evadeSpeedMultiplier: 2.15, behaviorInterval: 2.4,
    fleeHealthRatio: 0.34, fleeRange: 15,
  }),
  colonial_marine_smartgunner: Object.freeze({
    type: 'colonial_marine_smartgunner', name: 'Smartgunner colonial', health: 176, damage: 18,
    speed: 2.35, attackRange: 25, colliderRadius: 0.68, attackInterval: 1.65,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 42,
    behaviorKind: 'suppressor', minimumRange: 9, burstCount: 4,
    suppressionDuration: 2.6, behaviorInterval: 1.4, knockback: 2,
  }),
  weyland_field_synthetic: Object.freeze({
    type: 'weyland_field_synthetic', name: 'Synthétique médical Weyland', health: 158, damage: 10,
    speed: 2.7, attackRange: 18, colliderRadius: 0.56, attackInterval: 1.35,
    damageType: 'energy', attackKind: 'projectile', projectileSpeed: 30,
    behaviorKind: 'combat_support', supportRange: 11, supportAmount: 28,
    selfRepairRatio: 0.46, behaviorInterval: 4.5,
  }),
  xeno_facehugger: Object.freeze({
    type: 'xeno_facehugger', name: 'Facehugger embusqué', health: 42, damage: 13,
    speed: 8.4, attackRange: 2.45, colliderRadius: 0.42, attackInterval: 2.5,
    damageType: 'corrosion', attackKind: 'melee', status: 'disorientation',
    statusDuration: 3.2, behaviorKind: 'ambush_pounce', ambushTriggerRange: 7.5,
    ambushWindup: 0.32, ambushSpeedMultiplier: 2.35,
  }),
  stargazer_rifleman: Object.freeze({
    type: 'stargazer_rifleman', name: 'Fusilier Stargazer', health: 148, damage: 15,
    speed: 2.8, attackRange: 23, colliderRadius: 0.58, attackInterval: 1.48,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 39,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 17,
    burstCount: 3, behaviorInterval: 3.2,
  }),
  stargazer_net_trapper: Object.freeze({
    type: 'stargazer_net_trapper', name: 'Piégeur au filet Stargazer', health: 132, damage: 8,
    speed: 3.15, attackRange: 19, colliderRadius: 0.57, attackInterval: 3.4,
    damageType: 'disruption', attackKind: 'projectile', projectileSpeed: 25,
    status: 'snare', statusDuration: 4.2, energyDrain: 10,
    behaviorKind: 'net_reposition', minimumRange: 8, netRepositionDuration: 1.25,
    behaviorInterval: 2.2,
  }),
  modified_predator_hound: Object.freeze({
    type: 'modified_predator_hound', name: 'Molosse Predator modifié', health: 205, damage: 25,
    speed: 6.1, attackRange: 3, colliderRadius: 0.88, attackInterval: 1.28,
    detectionRange: 18, damageType: 'laceration', attackKind: 'charge',
    chargeRange: 13.5, chargeMultiplier: 2.6, knockback: 5,
    behaviorKind: 'pack_charger', packRadius: 14, packDamagePerAlly: 0.12,
    packDamageCap: 0.36, rallyDuration: 3, behaviorInterval: 5.5,
  }),
});

// Vague v1.10 : proies urbaines originales inspirées des factions de Predator 2.
// Ces rôles servent une directive de clan autonome et réemploient les contrats
// tactiques réellement simulés par le moteur PNJ.
export const V110_HUNT_NPC_ARCHETYPES = Object.freeze({
  urban_cartel_enforcer: Object.freeze({
    type: 'urban_cartel_enforcer', name: 'Lieutenant armé du cartel', health: 136, damage: 14,
    speed: 3.05, attackRange: 20, colliderRadius: 0.57, attackInterval: 1.42,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 38,
    behaviorKind: 'cover_burst', coverSearchRange: 15, preferredRange: 15,
    burstCount: 3, behaviorInterval: 2.8,
  }),
  subway_armed_hunter: Object.freeze({
    type: 'subway_armed_hunter', name: 'Chasseur armé du métro', health: 162, damage: 17,
    speed: 2.75, attackRange: 23, colliderRadius: 0.61, attackInterval: 1.65,
    damageType: 'ballistic', attackKind: 'projectile', projectileSpeed: 41,
    behaviorKind: 'suppressor', minimumRange: 8, burstCount: 4,
    suppressionDuration: 2.4, behaviorInterval: 1.5, knockback: 1.5,
  }),
  owlf_cryo_commando: Object.freeze({
    type: 'owlf_cryo_commando', name: 'Spécialiste cryogénique OWLF', health: 196, damage: 11,
    speed: 2.65, attackRange: 21, colliderRadius: 0.65, attackInterval: 3.1,
    detectionRange: 24, damageType: 'disruption', attackKind: 'projectile', projectileSpeed: 27,
    status: 'energy_jam', statusDuration: 4.8, energyDrain: 20,
    behaviorKind: 'net_reposition', minimumRange: 9, netRepositionDuration: 1.5,
    behaviorInterval: 2.1,
  }),
});

// Vague v1.11 : garde humain original de l'expédition antarctique de 2004.
// Sa silhouette, ses statistiques et sa tactique sont une adaptation Apex Hunt ;
// elles ne prétendent pas reproduire un personnage individuel du film.
export const V111_HUNT_NPC_ARCHETYPES = Object.freeze({
  weyland_expedition_guard: Object.freeze({
    type: 'weyland_expedition_guard', name: 'Garde de l’expédition Weyland',
    health: 148, damage: 13, speed: 2.9, attackRange: 21,
    colliderRadius: 0.59, attackInterval: 1.5, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 38,
    behaviorKind: 'cover_burst', coverSearchRange: 18, preferredRange: 16,
    burstCount: 3, behaviorInterval: 2.7, coverHoldDuration: 2.4,
  }),
});

// Vague v1.12 : unité de la Garde nationale prise dans l'effondrement de
// Gunnison. Il s'agit d'un combattant de gameplay original, sans identité de
// personnage ni uniforme officiel reproduit.
export const V112_HUNT_NPC_ARCHETYPES = Object.freeze({
  gunnison_national_guard: Object.freeze({
    type: 'gunnison_national_guard', name: 'Fusilier de la Garde nationale',
    health: 172, damage: 14, speed: 2.82, attackRange: 22,
    colliderRadius: 0.62, attackInterval: 1.42, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 40,
    behaviorKind: 'cover_burst', coverSearchRange: 20, preferredRange: 17,
    burstCount: 4, behaviorInterval: 2.55, coverHoldDuration: 2.7,
    suppressionDuration: 1.1,
  }),
});

export const V26_HUNT_NPC_ARCHETYPES = Object.freeze({
  engineer_jockey: Object.freeze({
    type: 'engineer_jockey', name: "Ingénieur Mala'kak de LV-223",
    health: 360, damage: 34, speed: 3.15, attackRange: 21,
    colliderRadius: 0.92, attackInterval: 1.65, damageType: 'energy',
    attackKind: 'projectile', projectileSpeed: 32,
    knockback: 8, status: 'energy_jam', statusDuration: 3.5,
  }),
  xeno_praetorian: Object.freeze({
    type: 'xeno_praetorian', name: 'Prétorien de Ruche Royal',
    health: 390, damage: 36, speed: 4.35, attackRange: 3.6,
    colliderRadius: 1.05, attackInterval: 1.2, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 14, chargeMultiplier: 2.35,
    knockback: 9, status: 'corrosion', statusDuration: 5,
  }),
  xeno_crusher: Object.freeze({
    type: 'xeno_crusher', name: 'Concasseur Xénomorphe (Crusher)',
    health: 440, damage: 42, speed: 3.65, attackRange: 3.8,
    colliderRadius: 1.15, attackInterval: 1.75, damageType: 'impact',
    attackKind: 'charge', chargeRange: 16, chargeMultiplier: 2.9,
    knockback: 14, status: 'corrosion', statusDuration: 4,
  }),
  neomorph_stalker: Object.freeze({
    type: 'neomorph_stalker', name: 'Néomorphe Pâle de Planète 4',
    health: 195, damage: 26, speed: 6.1, attackRange: 3.1,
    colliderRadius: 0.72, attackInterval: 0.88, damageType: 'laceration',
    attackKind: 'melee', status: 'venom', statusDuration: 4,
  }),
  seegson_working_joe: Object.freeze({
    type: 'seegson_working_joe', name: 'Androïde Working Joe — Seegson',
    health: 185, damage: 19, speed: 2.35, attackRange: 2.8,
    colliderRadius: 0.56, attackInterval: 1.35, damageType: 'disruption',
    attackKind: 'melee', energyDrain: 20, status: 'energy_jam', statusDuration: 3.5,
  }),
  p5000_power_loader: Object.freeze({
    type: 'p5000_power_loader', name: 'Exosquelette Caterpillar P-5000',
    health: 410, damage: 40, speed: 2.55, attackRange: 3.9,
    colliderRadius: 1.18, attackInterval: 1.85, damageType: 'impact',
    attackKind: 'charge', chargeRange: 11, chargeMultiplier: 2.1,
    knockback: 15,
  }),
  comanche_hunter: Object.freeze({
    type: 'comanche_hunter', name: 'Éclaireur Comanche (1719)',
    health: 128, damage: 15, speed: 3.95, attackRange: 20,
    colliderRadius: 0.52, attackInterval: 1.25, damageType: 'laceration',
    attackKind: 'projectile', projectileSpeed: 38,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 14,
    burstCount: 2, behaviorInterval: 2.3, coverHoldDuration: 1.8,
  }),
  usm_cloned_xeno: Object.freeze({
    type: 'usm_cloned_xeno', name: 'Xénomorphe Cloné USM Auriga',
    health: 220, damage: 24, speed: 5.1, attackRange: 3.1,
    colliderRadius: 0.72, attackInterval: 1.05, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 13, chargeMultiplier: 2.25,
    status: 'corrosion', statusDuration: 3.5,
  }),
  betty_mercenary: Object.freeze({
    type: 'betty_mercenary', name: 'Mercenaire du Cargo Betty (2381)',
    health: 145, damage: 17, speed: 3.7, attackRange: 21,
    colliderRadius: 0.54, attackInterval: 1.2, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 39,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 14,
    burstCount: 3, behaviorInterval: 2.2, coverHoldDuration: 1.7,
  }),
  yautja_falcon_drone: Object.freeze({
    type: 'yautja_falcon_drone', name: 'Drone Faucon de Traque Yautja',
    health: 135, damage: 18, speed: 5.8, attackRange: 22,
    colliderRadius: 0.65, attackInterval: 1.4, damageType: 'energy',
    attackKind: 'projectile', projectileSpeed: 42,
    status: 'energy_jam', statusDuration: 2.6,
  }),
  hell_hound_predators: Object.freeze({
    type: 'hell_hound_predators', name: 'Molosse Hell-Hound du Tracker (2010)',
    health: 215, damage: 23, speed: 5.45, attackRange: 3.1,
    colliderRadius: 0.78, attackInterval: 1.0, damageType: 'laceration',
    attackKind: 'charge', chargeRange: 14, chargeMultiplier: 2.35,
    status: 'bleed', statusDuration: 3.4,
  }),
  fiorina_inmate: Object.freeze({
    type: 'fiorina_inmate', name: 'Détenu de la Fonderie Fiorina 161',
    health: 120, damage: 14, speed: 3.55, attackRange: 2.8,
    colliderRadius: 0.5, attackInterval: 1.15, damageType: 'impact',
    attackKind: 'melee',
  }),
  weyland_biohazard_commando: Object.freeze({
    type: 'weyland_biohazard_commando', name: 'Commando Bio-Confinement Weyland-Yutani',
    health: 155, damage: 18, speed: 3.65, attackRange: 21,
    colliderRadius: 0.54, attackInterval: 1.18, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 40,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 15,
    burstCount: 3, behaviorInterval: 2.1, coverHoldDuration: 1.6,
  }),
  nostromo_crew_survivor: Object.freeze({
    type: 'nostromo_crew_survivor', name: 'Survivant USCSS Nostromo (2122)',
    health: 138, damage: 16, speed: 3.6, attackRange: 18,
    colliderRadius: 0.52, attackInterval: 1.24, damageType: 'thermal',
    attackKind: 'projectile', projectileSpeed: 34,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 13,
    burstCount: 2, behaviorInterval: 2.2, coverHoldDuration: 1.7,
  }),
  covenant_colonist_trooper: Object.freeze({
    type: 'covenant_colonist_trooper', name: 'Soldat de Sécurité USCSS Covenant (2104)',
    health: 158, damage: 18, speed: 3.72, attackRange: 22,
    colliderRadius: 0.54, attackInterval: 1.15, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 41,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 15,
    burstCount: 3, behaviorInterval: 2.0, coverHoldDuration: 1.6,
  }),
  protomorph_covenant: Object.freeze({
    type: 'protomorph_covenant', name: 'Protomorphe de Planète 4 (2104)',
    health: 235, damage: 26, speed: 5.35, attackRange: 3.2,
    colliderRadius: 0.74, attackInterval: 1.0, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 14, chargeMultiplier: 2.3,
    status: 'corrosion', statusDuration: 3.6,
  }),
  renaissance_android_nd5: Object.freeze({
    type: 'renaissance_android_nd5', name: 'Synthétique Weyland-Yutani ND-5 (Module Romulus)',
    health: 175, damage: 20, speed: 3.7, attackRange: 23,
    colliderRadius: 0.54, attackInterval: 1.08, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 44,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 16,
    burstCount: 3, behaviorInterval: 1.9, coverHoldDuration: 1.5,
  }),
  engineer_biomorph_guardian: Object.freeze({
    type: 'engineer_biomorph_guardian', name: 'Sentinelle Biomorphe Ingénieur Altérée',
    health: 360, damage: 34, speed: 3.9, attackRange: 16,
    colliderRadius: 0.96, attackInterval: 1.45, damageType: 'energy',
    attackKind: 'projectile', projectileSpeed: 38,
    status: 'corrosion', statusDuration: 3.2,
  }),
  weyland_combat_mech_t4: Object.freeze({
    type: 'weyland_combat_mech_t4', name: 'Exosquelette de Choc Weyland Heavy Mech MK IV',
    health: 390, damage: 32, speed: 3.3, attackRange: 24,
    colliderRadius: 1.02, attackInterval: 1.25, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 46,
    behaviorKind: 'cover_burst', coverSearchRange: 14, preferredRange: 17,
    burstCount: 4, behaviorInterval: 2.0, coverHoldDuration: 1.4,
  }),
  hadleys_colonial_marine: Object.freeze({
    type: 'hadleys_colonial_marine', name: 'Colonial Marine USCM — 2e Bataillon Sulaco',
    health: 162, damage: 19, speed: 3.8, attackRange: 23,
    colliderRadius: 0.54, attackInterval: 1.1, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 43,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 16,
    burstCount: 3, behaviorInterval: 1.95, coverHoldDuration: 1.5,
  }),
  prodigy_hybrid_synthetic: Object.freeze({
    type: 'prodigy_hybrid_synthetic', name: 'Hybride Méta-Synthétique Prodigy (Neverland 2120)',
    health: 210, damage: 22, speed: 4.2, attackRange: 24,
    colliderRadius: 0.52, attackInterval: 1.0, damageType: 'energy',
    attackKind: 'projectile', projectileSpeed: 46,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 16,
    burstCount: 3, behaviorInterval: 1.85, coverHoldDuration: 1.4,
  }),
  dutch_cyborg_hunter: Object.freeze({
    type: 'dutch_cyborg_hunter', name: 'Major Dutch Schaefer — Cyborg de Chasse (AVP 1994)',
    health: 265, damage: 28, speed: 3.85, attackRange: 22,
    colliderRadius: 0.62, attackInterval: 1.12, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 45,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 14,
    burstCount: 4, behaviorInterval: 1.9, coverHoldDuration: 1.4,
  }),
  zula_hendricks_marine: Object.freeze({
    type: 'zula_hendricks_marine', name: 'Sergent Zula Hendricks — Harnais Neural Davis 01',
    health: 195, damage: 21, speed: 4.0, attackRange: 23,
    colliderRadius: 0.54, attackInterval: 1.04, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 44,
    behaviorKind: 'cover_burst', coverSearchRange: 16, preferredRange: 15,
    burstCount: 3, behaviorInterval: 1.9, coverHoldDuration: 1.45,
  }),
  royal_guard_carrier: Object.freeze({
    type: 'royal_guard_carrier', name: 'Porteur Royal Xénomorphe — Garde de la Reine-Mère',
    health: 320, damage: 30, speed: 4.65, attackRange: 3.6,
    colliderRadius: 0.88, attackInterval: 1.12, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 14, chargeMultiplier: 2.15,
    status: 'corrosion', statusDuration: 3.8,
  }),
  xeno_spitter: Object.freeze({
    type: 'xeno_spitter', name: 'Xénomorphe Cracheur Acide (Spitter)',
    health: 195, damage: 22, speed: 4.9, attackRange: 24,
    colliderRadius: 0.68, attackInterval: 1.25, damageType: 'corrosion',
    attackKind: 'projectile', projectileSpeed: 38,
    status: 'corrosion', statusDuration: 3.6,
  }),
  xeno_ravager: Object.freeze({
    type: 'xeno_ravager', name: 'Xénomorphe Ravageur à Faux Antérieures (Ravager)',
    health: 350, damage: 36, speed: 5.1, attackRange: 3.9,
    colliderRadius: 0.94, attackInterval: 0.98, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 15, chargeMultiplier: 2.35,
    status: 'bleed', statusDuration: 3.8,
  }),
  xeno_boiler: Object.freeze({
    type: 'xeno_boiler', name: 'Xénomorphe Boiler Bioluminescent',
    health: 220, damage: 32, speed: 4.1, attackRange: 4.2,
    colliderRadius: 0.76, attackInterval: 1.35, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 12, chargeMultiplier: 2.0,
    status: 'corrosion', statusDuration: 4.2,
  }),
  xenoborg_cyborg: Object.freeze({
    type: 'xenoborg_cyborg', name: 'Xenoborg — Xénomorphe Cybernétique Armé',
    health: 340, damage: 28, speed: 4.2, attackRange: 25,
    colliderRadius: 0.84, attackInterval: 1.12, damageType: 'energy',
    attackKind: 'projectile', projectileSpeed: 46,
    status: 'energy_jam', statusDuration: 3.0,
  }),
  xeno_lurker: Object.freeze({
    type: 'xeno_lurker', name: 'Xénomorphe Traqueur (Lurker — Embûche)',
    health: 185, damage: 24, speed: 5.9, attackRange: 3.3,
    colliderRadius: 0.66, attackInterval: 0.88, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 14, chargeMultiplier: 2.15,
    status: 'bleed', statusDuration: 3.2,
  }),
  xeno_prowler: Object.freeze({
    type: 'xeno_prowler', name: 'Xénomorphe Rôdeur Carmin (Prowler)',
    health: 225, damage: 27, speed: 5.6, attackRange: 3.5,
    colliderRadius: 0.72, attackInterval: 0.94, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 15, chargeMultiplier: 2.25,
    status: 'bleed', statusDuration: 3.6,
  }),
  xeno_exploder: Object.freeze({
    type: 'xeno_exploder', name: 'Xénomorphe Burster Acide (Exploder)',
    health: 165, damage: 34, speed: 4.7, attackRange: 4.4,
    colliderRadius: 0.74, attackInterval: 1.25, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 13, chargeMultiplier: 2.05,
    status: 'corrosion', statusDuration: 4.4,
  }),
  xeno_k_series_yellow: Object.freeze({
    type: 'xeno_k_series_yellow', name: 'Xénomorphe K-Series Jaune (Guerrier Souche K)',
    health: 275, damage: 29, speed: 4.9, attackRange: 3.6,
    colliderRadius: 0.78, attackInterval: 1.0, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 13.5, chargeMultiplier: 2.1,
    status: 'corrosion', statusDuration: 3.8,
  }),
  alexa_lex_woods_hunter: Object.freeze({
    type: 'alexa_lex_woods_hunter', name: 'Alexa « Lex » Woods — Guide Polaire Marquée par Scar',
    health: 245, damage: 24, speed: 4.5, attackRange: 3.8,
    colliderRadius: 0.54, attackInterval: 0.96, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 11.5, chargeMultiplier: 1.85,
    status: 'bleed', statusDuration: 3.0,
  }),
  borgia_cyber_samurai: Object.freeze({
    type: 'borgia_cyber_samurai', name: 'Mercenaire Cybernétique Borgia Katana-Rig',
    health: 280, damage: 27, speed: 5.2, attackRange: 3.6,
    colliderRadius: 0.58, attackInterval: 0.9, damageType: 'energy',
    attackKind: 'charge', chargeRange: 13.0, chargeMultiplier: 2.0,
    status: 'bleed', statusDuration: 3.2,
  }),
  galgo_helder_mercenary: Object.freeze({
    type: 'galgo_helder_mercenary', name: 'Galgo Helder — Mercenaire & Contrebandier de Tartarus',
    health: 215, damage: 18, speed: 3.7, attackRange: 23,
    colliderRadius: 0.54, attackInterval: 1.12, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 42,
  }),
  corrigan_lethe_miner: Object.freeze({
    type: 'corrigan_lethe_miner', name: 'Corrigan — Mineur HAZMAT Orange de Lethe',
    health: 205, damage: 17, speed: 3.3, attackRange: 20,
    colliderRadius: 0.56, attackInterval: 1.24, damageType: 'thermal',
    attackKind: 'projectile', projectileSpeed: 36,
    status: 'burn', statusDuration: 2.6,
  }),
  dwayne_hicks_corporal: Object.freeze({
    type: 'dwayne_hicks_corporal', name: 'Caporal Dwayne Hicks — USCM M41A & Ithaca 37',
    health: 240, damage: 22, speed: 3.8, attackRange: 24,
    colliderRadius: 0.54, attackInterval: 1.05, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 45,
  }),
  olivia_herrera_marine: Object.freeze({
    type: 'olivia_herrera_marine', name: 'Sergent-Major Olivia Herrera — UAS Endeavor Fireteam',
    health: 245, damage: 23, speed: 3.9, attackRange: 25,
    colliderRadius: 0.54, attackInterval: 1.02, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 46,
  }),
  xeno_rhino_crusher: Object.freeze({
    type: 'xeno_rhino_crusher', name: 'Xénomorphe Rhinocéros Cuirassé (Bélier LV-742)',
    health: 430, damage: 38, speed: 4.8, attackRange: 4.2,
    colliderRadius: 1.05, attackInterval: 1.08, damageType: 'corrosion',
    attackKind: 'charge', chargeRange: 16.5, chargeMultiplier: 2.4,
    status: 'stagger', statusDuration: 3.4,
  }),
  celtic_young_blood: Object.freeze({
    type: 'celtic_young_blood', name: 'Chasseur Initié Celtic — Clan de Bouvetøya (AVP 2004)',
    health: 340, damage: 31, speed: 4.9, attackRange: 3.9,
    colliderRadius: 0.72, attackInterval: 0.96, damageType: 'energy',
    attackKind: 'charge', chargeRange: 13.5, chargeMultiplier: 2.1,
    status: 'snare', statusDuration: 3.2,
  }),
  jenette_vasquez_smartgunner: Object.freeze({
    type: 'jenette_vasquez_smartgunner', name: "Soldat Jenette Vasquez — Artilleuse d'Assaut M56 Smartgun",
    health: 240, damage: 25, speed: 3.8, attackRange: 26,
    colliderRadius: 0.54, attackInterval: 0.92, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 48,
  }),
  william_hudson_marine: Object.freeze({
    type: 'william_hudson_marine', name: 'Première Classe William Hudson — Détecteur M314 & M41A',
    health: 215, damage: 20, speed: 3.9, attackRange: 24,
    colliderRadius: 0.54, attackInterval: 1.06, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 44,
  }),
  amanda_ripley_engineer: Object.freeze({
    type: 'amanda_ripley_engineer', name: 'Amanda Ripley — Ingénieure de Sauvetage de Sébastopol',
    health: 230, damage: 22, speed: 3.9, attackRange: 20,
    colliderRadius: 0.52, attackInterval: 1.1, damageType: 'thermal',
    attackKind: 'projectile', projectileSpeed: 38,
    status: 'burn', statusDuration: 3.0,
  }),
  rain_carradine_rebel: Object.freeze({
    type: 'rain_carradine_rebel', name: "Rain Carradine — Tireuse de Jackson's Star au Fusil F44AA",
    health: 225, damage: 23, speed: 4.1, attackRange: 26,
    colliderRadius: 0.52, attackInterval: 0.98, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 48,
  }),
  mike_harrigan_lapd: Object.freeze({
    type: 'mike_harrigan_lapd', name: 'Lieutenant Mike Harrigan — Détective de Choc LAPD (1997)',
    health: 245, damage: 24, speed: 3.9, attackRange: 24,
    colliderRadius: 0.54, attackInterval: 1.0, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 46,
  }),
  royce_mercenary_2010: Object.freeze({
    type: 'royce_mercenary_2010', name: "Royce — Mercenaire d'Élite & Fusil Automatique AA-12",
    health: 260, damage: 27, speed: 4.0, attackRange: 25,
    colliderRadius: 0.55, attackInterval: 0.94, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 48,
  }),
  quinn_mckenna_ranger: Object.freeze({
    type: 'quinn_mckenna_ranger', name: 'Quinn McKenna — Tireur d’Élite US Army Ranger & Gantelet Yautja',
    health: 250, damage: 26, speed: 4.1, attackRange: 30,
    colliderRadius: 0.54, attackInterval: 1.04, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 54,
  }),
  thia_badlands_scout: Object.freeze({
    type: 'thia_badlands_scout', name: 'Thia — Éclaireuse Synthétique Nomade des Terres Dévastées (2025)',
    health: 235, damage: 22, speed: 4.3, attackRange: 24,
    colliderRadius: 0.52, attackInterval: 0.96, damageType: 'plasma',
    attackKind: 'projectile', projectileSpeed: 48,
  }),
  dutch_schaefer_2025: Object.freeze({
    type: 'dutch_schaefer_2025', name: "Major Alan 'Dutch' Schaefer — Vétéran OWLF & Fusil QR5 Hammerhead (2025)",
    health: 280, damage: 28, speed: 4.1, attackRange: 28,
    colliderRadius: 0.56, attackInterval: 0.92, damageType: 'plasma',
    attackKind: 'projectile', projectileSpeed: 52,
  }),
  king_willie_voodoo: Object.freeze({
    type: 'king_willie_voodoo', name: 'King Willie — Patriarche Occulte du Cartel Vaudou (Predator 2)',
    health: 240, damage: 26, speed: 4.0, attackRange: 4.2,
    colliderRadius: 0.54, attackInterval: 0.88, damageType: 'melee',
    attackKind: 'melee',
  }),
  dillon_fiorina_161: Object.freeze({
    type: 'dillon_fiorina_161', name: 'Dillon — Prédicateur & Meneur des Détenus de la Fonderie Fiorina 161',
    health: 270, damage: 25, speed: 3.9, attackRange: 3.8,
    colliderRadius: 0.58, attackInterval: 0.95, damageType: 'melee',
    attackKind: 'melee',
  }),
  rook_romulus_android: Object.freeze({
    type: 'rook_romulus_android', name: 'Officier Scientifique Rook — Synthétique Renaissance ND-5 (2142)',
    health: 230, damage: 22, speed: 3.8, attackRange: 24,
    colliderRadius: 0.52, attackInterval: 1.02, damageType: 'plasma',
    attackKind: 'projectile', projectileSpeed: 46,
  }),
  al_apone_sergeant: Object.freeze({
    type: 'al_apone_sergeant', name: 'Sergent-Artilleur Al Apone — Chef de Section USCM (Sulaco 2179)',
    health: 265, damage: 25, speed: 4.0, attackRange: 26,
    colliderRadius: 0.55, attackInterval: 0.94, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 48,
  }),
  mark_drake_smartgunner: Object.freeze({
    type: 'mark_drake_smartgunner', name: 'Soldat Mark Drake — Artilleur Lourd M56 Smartgun USCM',
    health: 275, damage: 28, speed: 3.85, attackRange: 28,
    colliderRadius: 0.56, attackInterval: 0.86, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 50,
  }),
  linn_kurosawa_ninja: Object.freeze({
    type: 'linn_kurosawa_ninja', name: 'Lieutenant Linn Kurosawa — Experte Ninjutsu Cybernétique (AVP 1994)',
    health: 255, damage: 29, speed: 4.75, attackRange: 4.4,
    colliderRadius: 0.5, attackInterval: 0.78, damageType: 'plasma',
    attackKind: 'melee',
  }),
  ellen_ripley_eva: Object.freeze({
    type: 'ellen_ripley_eva', name: 'Ellen Ripley — Survivante du Nostromo en Scaphandre EVA (1979)',
    health: 250, damage: 26, speed: 4.0, attackRange: 24,
    colliderRadius: 0.54, attackInterval: 1.04, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 46,
  }),
  annalee_call_auton: Object.freeze({
    type: 'annalee_call_auton', name: 'Annalee Call — Synthétique Auton du Betty (Resurrection 1997)',
    health: 245, damage: 24, speed: 4.35, attackRange: 25,
    colliderRadius: 0.5, attackInterval: 0.92, damageType: 'plasma',
    attackKind: 'projectile', projectileSpeed: 48,
  }),
  walter_one_covenant: Object.freeze({
    type: 'walter_one_covenant', name: 'Walter One — Synthétique de Protection USCSS Covenant (2017)',
    health: 270, damage: 25, speed: 4.1, attackRange: 26,
    colliderRadius: 0.54, attackInterval: 0.96, damageType: 'plasma',
    attackKind: 'projectile', projectileSpeed: 50,
  }),
  elizabeth_shaw_scientist: Object.freeze({
    type: 'elizabeth_shaw_scientist', name: 'Dr. Elizabeth Shaw — Archéologue LV-223 (Prometheus 2012)',
    health: 235, damage: 23, speed: 4.15, attackRange: 24,
    colliderRadius: 0.51, attackInterval: 0.98, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 46,
  }),
  daniels_branson_colonist: Object.freeze({
    type: 'daniels_branson_colonist', name: "Daniels Branson — Spécialiste Terraformation d'Origae-6 (2017)",
    health: 250, damage: 26, speed: 4.2, attackRange: 27,
    colliderRadius: 0.52, attackInterval: 0.94, damageType: 'ballistic',
    attackKind: 'projectile', projectileSpeed: 50,
  }),
});

export const ALL_HUNT_NPC_ARCHETYPES = Object.freeze({
  ...HUNT_NPC_ARCHETYPES,
  ...EXPANDED_HUNT_NPC_ARCHETYPES,
});

export const AVAILABLE_HUNT_NPC_ARCHETYPES = Object.freeze({
  ...ALL_HUNT_NPC_ARCHETYPES,
  ...AMBIENT_HUNT_NPC_ARCHETYPES,
  ...V18_HUNT_NPC_ARCHETYPES,
  ...V19_HUNT_NPC_ARCHETYPES,
  ...V110_HUNT_NPC_ARCHETYPES,
  ...V111_HUNT_NPC_ARCHETYPES,
  ...V112_HUNT_NPC_ARCHETYPES,
  ...V26_HUNT_NPC_ARCHETYPES,
});

// Les noms courts émis par les événements sont résolus ici, en un seul point.
// Un identifiant canonique présent dans AVAILABLE_HUNT_NPC_ARCHETYPES est aussi
// accepté directement. Toute autre valeur renvoie explicitement null.
export const HUNT_NPC_TYPE_ALIASES = Object.freeze({
  xeno: 'xeno_drone',
  hound: 'hunting_hound',
  human: 'human_fireteam',
  synthetic: 'combat_synthetic',
  grizzly: 'grizzly_territorial',
  scout: 'jungle_scout',
  jungle_commando: 'jungle_scout',
  gunner: 'jungle_gunner',
  jungle_heavy: 'jungle_gunner',
  trapper: 'jungle_trapper',
  jungle_trap_team: 'jungle_trapper',
  viking: 'era_viking_raider',
  viking_raider: 'era_viking_raider',
  feudal: 'era_feudal_duelist',
  feudal_duelist: 'era_feudal_duelist',
  wartime: 'era_wartime_pilot',
  wartime_pilot: 'era_wartime_pilot',
  sporeback: 'genna_sporeback',
  hell_hound: 'hell_hound_alpha',
  hound_alpha: 'hell_hound_alpha',
  riverghost: 'river_ghost',
  smartgunner: 'colonial_marine_smartgunner',
  colonial_gunner: 'colonial_marine_smartgunner',
  field_synthetic: 'weyland_field_synthetic',
  medic_synthetic: 'weyland_field_synthetic',
  facehugger: 'xeno_facehugger',
  stargazer_soldier: 'stargazer_rifleman',
  sg_rifleman: 'stargazer_rifleman',
  stargazer_trapper: 'stargazer_net_trapper',
  sg_net_trapper: 'stargazer_net_trapper',
  modified_hound: 'modified_predator_hound',
  stargazer_hound: 'modified_predator_hound',
  city_enforcer: 'urban_cartel_enforcer',
  cartel_enforcer: 'urban_cartel_enforcer',
  subway_hunter: 'subway_armed_hunter',
  owlf_commando: 'owlf_cryo_commando',
  owlf_cryo_agent: 'owlf_cryo_commando',
  cryo_commando: 'owlf_cryo_commando',
  expedition_guard: 'weyland_expedition_guard',
  weyland_guard: 'weyland_expedition_guard',
  national_guard: 'gunnison_national_guard',
  gunnison_guard: 'gunnison_national_guard',
  engineer: 'engineer_jockey',
  space_jockey: 'engineer_jockey',
  praetorian: 'xeno_praetorian',
  crusher: 'xeno_crusher',
  neomorph: 'neomorph_stalker',
  working_joe: 'seegson_working_joe',
  power_loader: 'p5000_power_loader',
  comanche: 'comanche_hunter',
});

export function resolveHuntNpcType(type) {
  if (typeof type !== 'string') return null;
  const normalized = type.trim().toLowerCase();
  if (!normalized) return null;
  if (AVAILABLE_HUNT_NPC_ARCHETYPES[normalized]) return normalized;
  const resolved = HUNT_NPC_TYPE_ALIASES[normalized];
  return resolved && AVAILABLE_HUNT_NPC_ARCHETYPES[resolved] ? resolved : null;
}

const sharedTextureCache = new Map();
const direction = new THREE.Vector3();

const HUMANOID_LOD_TYPES = new Set([
  'human_fireteam',
  'combat_synthetic',
  'thermal_trapper',
  'jungle_scout',
  'jungle_gunner',
  'jungle_trapper',
  'era_viking_raider',
  'era_feudal_duelist',
  'era_wartime_pilot',
  'colonial_marine_smartgunner',
  'weyland_field_synthetic',
  'stargazer_rifleman',
  'stargazer_net_trapper',
  'urban_cartel_enforcer',
  'subway_armed_hunter',
  'owlf_cryo_commando',
  'weyland_expedition_guard',
  'gunnison_national_guard',
  'seegson_working_joe',
  'comanche_hunter',
  'betty_mercenary',
]);
const QUADRUPED_LOD_TYPES = new Set([
  'hunting_hound',
  'grizzly_territorial',
  'genna_grazer',
  'genna_sporeback',
  'hell_hound_alpha',
  'modified_predator_hound',
  'xeno_runner',
  'hell_hound_predators',
]);
const XENO_LOD_TYPES = new Set([
  'xeno_drone',
  'genna_stalker',
  'xeno_warrior',
  'river_ghost',
  'xeno_praetorian',
  'xeno_crusher',
  'neomorph_stalker',
  'usm_cloned_xeno',
  'protomorph_covenant',
  'royal_guard_carrier',
  'xeno_spitter',
  'xeno_ravager',
  'xeno_boiler',
  'xenoborg_cyborg',
  'xeno_lurker',
  'xeno_prowler',
  'xeno_exploder',
  'xeno_k_series_yellow',
  'xeno_rhino_crusher',
]);
const COLOSSUS_LOD_TYPES = new Set(['engineer_jockey', 'p5000_power_loader', 'engineer_biomorph_guardian', 'weyland_combat_mech_t4']);

const NPC_LOD_FAMILIES = Object.freeze({
  humanoid: Object.freeze({ primary: 0x39433c, secondary: 0x171c1c, accent: 0x69766a }),
  quadruped: Object.freeze({ primary: 0x3c2f27, secondary: 0x171513, accent: 0x665044 }),
  xeno: Object.freeze({ primary: 0x101817, secondary: 0x202b28, accent: 0x657069 }),
  facehugger: Object.freeze({ primary: 0x322d25, secondary: 0x171613, accent: 0x655e4f }),
  drone: Object.freeze({ primary: 0x28383d, secondary: 0x11191c, accent: 0x72ddc4 }),
  colossus: Object.freeze({ primary: 0x5c646d, secondary: 0x222930, accent: 0xd9a838 }),
});

function resolveNpcLodFamily(type) {
  if (HUMANOID_LOD_TYPES.has(type)) return 'humanoid';
  if (QUADRUPED_LOD_TYPES.has(type)) return 'quadruped';
  if (XENO_LOD_TYPES.has(type)) return 'xeno';
  if (COLOSSUS_LOD_TYPES.has(type)) return 'colossus';
  if (type === 'xeno_facehugger') return 'facehugger';
  if (type === 'clan_sentry_drone' || type === 'yautja_falcon_drone') return 'drone';
  return 'xeno';
}

// Contrat data-driven unique pour tous les PNJ. La distance de retour plus
// courte forme une bande d'hystérésis : le rendu ne peut donc pas osciller
// quand le joueur reste à la frontière du LOD.
export const HUNT_NPC_LOD_PROFILES = Object.freeze(Object.fromEntries(
  Object.keys(AVAILABLE_HUNT_NPC_ARCHETYPES).map((type) => {
    const family = resolveNpcLodFamily(type);
    const switchDistance = family === 'facehugger' ? 185 : family === 'quadruped' ? 200 : 210;
    const hysteresis = family === 'facehugger' ? 20 : 24;
    return [type, Object.freeze({
      family,
      switchDistance,
      hysteresis,
      returnDistance: switchDistance - hysteresis,
      palette: NPC_LOD_FAMILIES[family],
    })];
  }),
));

function countRenderableMeshes(root) {
  let count = 0;
  root?.traverse?.((node) => {
    if (node.isMesh) count += 1;
  });
  return count;
}

function getNpcLocalBounds(group) {
  group.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().setFromObject(group);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = group.scale;
  size.set(
    size.x / Math.max(0.0001, Math.abs(scale.x)),
    size.y / Math.max(0.0001, Math.abs(scale.y)),
    size.z / Math.max(0.0001, Math.abs(scale.z)),
  );
  center.set(
    center.x / Math.max(0.0001, Math.abs(scale.x)),
    center.y / Math.max(0.0001, Math.abs(scale.y)),
    center.z / Math.max(0.0001, Math.abs(scale.z)),
  );
  return { size, center };
}

function makeNpcLodMaterial(color, options = {}) {
  return makeMaterial(color, null, {
    roughness: options.roughness ?? 0.82,
    metalness: options.metalness ?? 0.08,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
  });
}

function makeLowPolyNpcSilhouette(type, detailedGroup, profile) {
  const lod = new THREE.Group();
  lod.name = `hunt-npc-lod:${type}`;
  lod.userData.isHuntNpcLod = true;
  lod.userData.lodFamily = profile.family;

  const { size, center } = getNpcLocalBounds(detailedGroup);
  // Les silhouettes les plus légères restent à deux meshes lorsque le modèle
  // détaillé compte dix draws ou moins. Cela garantit une économie d'au moins
  // 75 % jusque sur les archétypes historiquement les plus simples.
  const originalDraws = detailedGroup.userData.nearSurfaceDetail?.baseDraws ?? countRenderableMeshes(detailedGroup);
  const meshBudget = originalDraws <= 10 ? 2 : 3;
  const height = THREE.MathUtils.clamp(size.y || 2, 0.55, 4.8);
  const width = THREE.MathUtils.clamp(size.x || 1, height * 0.18, height * 0.72);
  const depth = THREE.MathUtils.clamp(size.z || 1, height * 0.2, height * 1.15);
  const primary = makeNpcLodMaterial(profile.palette.primary);
  const secondary = makeNpcLodMaterial(profile.palette.secondary, { roughness: 0.68, metalness: 0.2 });
  const accent = makeNpcLodMaterial(profile.palette.accent, {
    roughness: profile.family === 'drone' ? 0.32 : 0.74,
    metalness: profile.family === 'drone' ? 0.72 : 0.1,
    emissive: profile.family === 'drone' ? 0x174c42 : 0x000000,
    emissiveIntensity: profile.family === 'drone' ? 0.5 : 0,
  });
  const addLodPart = (name, geometry, material, position, rotation) => {
    const mesh = addPart(lod, geometry, material, position, null, rotation);
    mesh.name = `lod:${type}:${name}`;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
  };

  if (profile.family === 'humanoid') {
    const bodyHeight = height * 0.66;
    addLodPart('body', new THREE.CapsuleGeometry(width * 0.31, bodyHeight * 0.78, 2, 5), primary,
      [center.x, center.y + (height * 0.01), center.z]);
    addLodPart('weapon', new THREE.BoxGeometry(width * 0.11, height * 0.075, Math.min(depth, height * 0.7)), accent,
      [center.x + (width * 0.23), center.y + (height * 0.03), center.z + (depth * 0.2)], [0.08, 0, -0.12]);
    if (meshBudget >= 3) {
      addLodPart('head', new THREE.IcosahedronGeometry(height * 0.105, 0), secondary,
        [center.x, center.y + (height * 0.39), center.z + (depth * 0.035)]);
    }
  } else if (profile.family === 'quadruped') {
    addLodPart('body', new THREE.CapsuleGeometry(height * 0.2, Math.max(0.12, depth * 0.62), 2, 5), primary,
      [center.x, center.y + (height * 0.08), center.z], [Math.PI / 2, 0, 0]);
    addLodPart('head', new THREE.IcosahedronGeometry(height * 0.2, 0), secondary,
      [center.x, center.y + (height * 0.13), center.z + (depth * 0.42)]);
    if (meshBudget >= 3) {
      addLodPart('legs', new THREE.BoxGeometry(Math.min(width, height * 0.65), height * 0.43, height * 0.11), accent,
        [center.x, center.y - (height * 0.25), center.z - (depth * 0.05)]);
    }
  } else if (profile.family === 'facehugger') {
    addLodPart('carapace', new THREE.IcosahedronGeometry(height * 0.28, 0), primary,
      [center.x, center.y, center.z]);
    addLodPart('limbs', new THREE.TorusGeometry(height * 0.35, height * 0.07, 3, 8), secondary,
      [center.x, center.y - (height * 0.05), center.z], [Math.PI / 2, 0, 0]);
  } else if (profile.family === 'drone') {
    addLodPart('core', new THREE.OctahedronGeometry(height * 0.3, 0), primary,
      [center.x, center.y, center.z]);
    addLodPart('wings', new THREE.BoxGeometry(Math.min(width, height * 0.95), height * 0.07, height * 0.22), secondary,
      [center.x, center.y, center.z - (depth * 0.04)]);
    if (meshBudget >= 3) {
      addLodPart('sensor', new THREE.IcosahedronGeometry(height * 0.11, 0), accent,
        [center.x, center.y + (height * 0.08), center.z + (depth * 0.3)]);
    }
  } else if (profile.family === 'colossus') {
    addLodPart('chassis', new THREE.CapsuleGeometry(width * 0.34, height * 0.56, 2, 5), primary,
      [center.x, center.y - (height * 0.02), center.z]);
    addLodPart('shoulders', new THREE.BoxGeometry(Math.min(width, height * 0.68), height * 0.22, depth * 0.45), secondary,
      [center.x, center.y + (height * 0.24), center.z]);
    if (meshBudget >= 3) {
      addLodPart('crest', new THREE.IcosahedronGeometry(height * 0.12, 0), accent,
        [center.x, center.y + (height * 0.4), center.z + (depth * 0.05)]);
    }
  } else {
    addLodPart('torso', new THREE.CapsuleGeometry(width * 0.28, height * 0.5, 2, 5), primary,
      [center.x, center.y - (height * 0.05), center.z]);
    addLodPart('dome', new THREE.SphereGeometry(height * 0.18, 6, 4), secondary,
      [center.x, center.y + (height * 0.3), center.z + (depth * 0.12)], [Math.PI / 2, 0, 0]);
    if (meshBudget >= 3) {
      addLodPart('tail', new THREE.ConeGeometry(height * 0.07, Math.min(depth, height * 0.9), 5), accent,
        [center.x, center.y - (height * 0.06), center.z - (depth * 0.36)], [Math.PI / 2, 0, 0]);
    }
  }

  // Match the ground/contact height of the detailed model. Formerly the two-
  // mesh humanoid LOD had no legs and floated a full scaled metre above its feet.
  const silhouette = getVisualBounds(lod, { local: true });
  const reference = detailedGroup.userData.worldScale;
  const source = getNpcLocalBounds(detailedGroup);
  const minimumY = reference?.localBounds.min[1] ?? source.center.y - source.size.y / 2;
  const maximumY = profile.family === 'humanoid' && reference?.localHeadTop
    ? reference.localHeadTop : source.center.y + source.size.y / 2;
  const verticalScale = (maximumY - minimumY) / Math.max(0.001, silhouette.max.y - silhouette.min.y);
  lod.scale.y = verticalScale;
  lod.position.y = minimumY - silhouette.min.y * verticalScale;
  lod.visible = false;
  return lod;
}

function loadSharedTexture(path) {
  if (!path || typeof document === 'undefined') return null;
  if (sharedTextureCache.has(path)) return sharedTextureCache.get(path);

  try {
    const texture = new THREE.TextureLoader().load(path);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    sharedTextureCache.set(path, texture);
    return texture;
  } catch {
    // A procedural material remains available when texture loading is blocked.
    sharedTextureCache.set(path, null);
    return null;
  }
}

function makeMaterial(color, texture, options = {}) {
  const material = new THREE.MeshStandardMaterial({
    color,
    map: texture || null,
    roughness: options.roughness ?? 0.7,
    metalness: options.metalness ?? 0.15,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
  });
  material.userData.baseColor = material.color.getHex();
  material.userData.baseEmissive = material.emissive.getHex();
  material.userData.baseEmissiveIntensity = material.emissiveIntensity;
  return material;
}

function addPart(group, geometry, material, position, scale, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  if (position) mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function makeXenoDrone(texture) {
  const group = new THREE.Group();
  const carapace = makeMaterial(0x111817, texture, { roughness: 0.34, metalness: 0.35 });
  const teeth = makeMaterial(0xc5bfa8, null, { roughness: 0.45, metalness: 0.7 });

  const thorax = addPart(group, new THREE.SphereGeometry(0.55, 14, 9), carapace, [0, 1.15, 0], [0.6, 1.2, 0.7]);
  thorax.name = 'anatomy:xeno_drone:thorax';
  // Use the existing Grid model's longitudinal capsule construction and narrow
  // cranial/thoracic ratio. This remains original procedural geometry, not a
  // certified reconstruction of the Alien (1979) filming model.
  const dome = addPart(group, new THREE.CapsuleGeometry(0.22, 0.7, 6, 20), carapace,
    [0, 1.72, 0.12], [1, 1, 0.78], [Math.PI / 2, 0, 0]);
  dome.name = 'anatomy:xeno_drone:dome';
  const jaw = addPart(group, new THREE.CapsuleGeometry(0.11, 0.18, 4, 12), carapace,
    [0, 1.49, 0.65], [1.25, 1, 0.65], [Math.PI / 2, 0, 0]);
  jaw.name = 'anatomy:xeno_drone:outer_jaw';
  const innerJaw = addPart(group, new THREE.CylinderGeometry(0.032, 0.038, 0.2, 10), carapace,
    [0, 1.49, 0.87], null, [Math.PI / 2, 0, 0]);
  innerJaw.name = 'anatomy:xeno_drone:inner_jaw';
  const dentition = new THREE.InstancedMesh(new THREE.ConeGeometry(0.014, 0.05, 6), teeth, 6);
  dentition.name = 'anatomy:xeno_drone:teeth';
  const tooth = new THREE.Object3D();
  for (let index = 0; index < 6; index++) {
    const upper = index < 3;
    tooth.position.set(((index % 3) - 1) * 0.09, 1.49 + (upper ? 0.045 : -0.045), 0.85);
    tooth.rotation.z = upper ? Math.PI : 0;
    tooth.updateMatrix();
    dentition.setMatrixAt(index, tooth.matrix);
  }
  dentition.castShadow = dentition.receiveShadow = true;
  group.add(dentition);

  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.1, 0.13, 1.08, 7), carapace,
      [side * 0.25, 0.6, 0.02], null, [0, 0, side * 0.1]);
    addPart(group, new THREE.CylinderGeometry(0.07, 0.1, 0.92, 7), carapace,
      [side * 0.37, 1.13, 0], null, [-0.12, 0, side * 0.12]);
  }

  const tail = addPart(group, new THREE.CylinderGeometry(0.035, 0.14, 2.4, 8), carapace, [0, 0.96, -1.08]);
  tail.rotation.x = Math.PI / 2.5;
  group.userData.silhouette = 'xeno_drone';
  return group;
}

function makeHuntingHound(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x4c3929, texture, { roughness: 0.92, metalness: 0.02 });
  const spine = makeMaterial(0x211b16, texture, { roughness: 0.75 });

  addPart(group, new THREE.SphereGeometry(0.62, 12, 8), hide, [0, 0.82, 0], [0.8, 0.62, 1.35]);
  addPart(group, new THREE.ConeGeometry(0.4, 0.85, 7), hide, [0, 0.93, 0.92], null, [Math.PI / 2, 0, 0]);

  for (const x of [-0.38, 0.38]) {
    for (const z of [-0.58, 0.58]) {
      addPart(group, new THREE.CylinderGeometry(0.075, 0.11, 0.8, 7), hide, [x, 0.38, z], null, [0, 0, x * 0.22]);
    }
  }
  for (let i = 0; i < 6; i += 1) {
    addPart(group, new THREE.ConeGeometry(0.08, 0.46, 6), spine, [0, 1.22, -0.55 + i * 0.23], null, [0, 0, Math.PI]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.035, 0.1, 1.25, 7), hide, [0, 0.8, -1.06]);
  tail.rotation.x = Math.PI / 2.15;
  group.userData.silhouette = 'hunting_hound';
  return group;
}

function makeHumanFireteam(texture) {
  const group = new THREE.Group();
  const fatigues = makeMaterial(0x4c5547, texture, { roughness: 0.95 });
  const armor = makeMaterial(0x222a29, texture, { roughness: 0.62, metalness: 0.25 });
  const weapon = makeMaterial(0x171a1c, null, { roughness: 0.4, metalness: 0.7 });

  addPart(group, new THREE.BoxGeometry(0.72, 0.92, 0.4), armor, [0, 1.35, 0]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), armor, [0, 2.04, 0], [1, 0.9, 1]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.09, 0.12, 0.96, 7), fatigues, [side * 0.22, 0.48, 0]);
    addPart(group, new THREE.CylinderGeometry(0.07, 0.1, 0.88, 7), fatigues, [side * 0.52, 1.43, 0.04], null, [0, 0, side * 0.32]);
  }
  addPart(group, new THREE.BoxGeometry(0.5, 0.62, 0.24), armor, [0, 1.42, -0.34]);
  addPart(group, new THREE.BoxGeometry(0.16, 0.18, 1.22), weapon, [0.38, 1.45, 0.43], null, [0.08, 0, -0.18]);
  group.userData.silhouette = 'human_fireteam';
  return group;
}

function makeCombatSynthetic(texture) {
  const group = new THREE.Group();
  const shell = makeMaterial(0xd4d8d2, texture, { roughness: 0.38, metalness: 0.58 });
  const chassis = makeMaterial(0x252d34, texture, { roughness: 0.3, metalness: 0.78 });
  const energy = makeMaterial(0x65e8ff, null, {
    roughness: 0.2,
    metalness: 0.25,
    emissive: 0x1b9ab8,
    emissiveIntensity: 1.45,
  });

  addPart(group, new THREE.CylinderGeometry(0.42, 0.5, 0.88, 8), chassis, [0, 1.36, 0]);
  addPart(group, new THREE.BoxGeometry(0.54, 0.34, 0.42), shell, [0, 2.03, 0]);
  addPart(group, new THREE.SphereGeometry(0.16, 10, 7), energy, [0, 1.43, 0.43]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.09, 0.11, 1.02, 8), chassis, [side * 0.25, 0.5, 0]);
    addPart(group, new THREE.CylinderGeometry(0.07, 0.1, 1.02, 8), shell, [side * 0.55, 1.42, 0], null, [0, 0, side * 0.2]);
    addPart(group, new THREE.SphereGeometry(0.16, 10, 7), shell, [side * 0.47, 1.84, 0]);
  }
  addPart(group, new THREE.BoxGeometry(0.13, 0.16, 1.38), chassis, [-0.43, 1.4, 0.48], null, [0, 0, 0.12]);
  group.userData.silhouette = 'combat_synthetic';
  return group;
}

function makeGrizzlyTerritorial(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x4b2d1e, texture, { roughness: 0.98, metalness: 0 });
  const muzzle = makeMaterial(0x281b16, texture, { roughness: 1, metalness: 0 });
  const claws = makeMaterial(0x171310, null, { roughness: 0.45, metalness: 0.32 });

  addPart(group, new THREE.SphereGeometry(0.9, 16, 11), hide, [0, 1.12, 0], [1.05, 0.88, 1.45]);
  addPart(group, new THREE.SphereGeometry(0.74, 14, 10), hide, [0, 1.62, 0.35], [1.15, 1.08, 0.92]);
  addPart(group, new THREE.SphereGeometry(0.55, 14, 9), hide, [0, 1.58, 1.05], [0.92, 0.82, 1.08]);
  addPart(group, new THREE.SphereGeometry(0.33, 12, 8), muzzle, [0, 1.43, 1.49], [1.18, 0.72, 0.82]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.SphereGeometry(0.18, 9, 7), hide, [side * 0.42, 1.98, 0.94], [0.9, 1, 0.55]);
    for (const z of [-0.55, 0.55]) {
      const fore = z > 0;
      addPart(
        group,
        new THREE.CylinderGeometry(fore ? 0.18 : 0.15, fore ? 0.24 : 0.2, fore ? 1.12 : 0.94, 8),
        hide,
        [side * 0.56, fore ? 0.54 : 0.48, z],
        null,
        [0.06, 0, side * 0.08],
      );
      for (let claw = -1; claw <= 1; claw += 1) {
        addPart(
          group,
          new THREE.ConeGeometry(0.045, 0.32, 6),
          claws,
          [side * 0.56 + claw * 0.07, 0.08, z + 0.18],
          null,
          [Math.PI / 2, 0, 0],
        );
      }
    }
  }
  group.scale.setScalar(1.08);
  group.userData.silhouette = 'grizzly_territorial';
  group.userData.combatRead = 'heavy_charge';
  return group;
}

function makeThermalTrapper(texture) {
  const group = new THREE.Group();
  const tactical = makeMaterial(0x34433e, texture, { roughness: 0.82, metalness: 0.18 });
  const plates = makeMaterial(0x151e22, texture, { roughness: 0.48, metalness: 0.54 });
  const jammer = makeMaterial(0xf38f32, null, {
    roughness: 0.28,
    metalness: 0.45,
    emissive: 0x8a2606,
    emissiveIntensity: 1.35,
  });
  const lens = makeMaterial(0xffca55, null, {
    roughness: 0.15,
    metalness: 0.2,
    emissive: 0xf05a0a,
    emissiveIntensity: 1.8,
  });

  addPart(group, new THREE.BoxGeometry(0.76, 0.98, 0.44), tactical, [0, 1.38, 0]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.52, 0.22), plates, [0, 1.55, 0.28]);
  addPart(group, new THREE.SphereGeometry(0.29, 12, 8), tactical, [0, 2.12, 0]);
  addPart(group, new THREE.BoxGeometry(0.42, 0.11, 0.12), lens, [0, 2.13, 0.27]);
  addPart(group, new THREE.BoxGeometry(0.58, 0.72, 0.28), plates, [0, 1.46, -0.34]);
  addPart(group, new THREE.CylinderGeometry(0.025, 0.035, 0.82, 6), jammer, [0.23, 2.05, -0.39], null, [0, 0, -0.12]);
  addPart(group, new THREE.SphereGeometry(0.065, 8, 6), jammer, [0.28, 2.46, -0.39]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.1, 0.13, 1.06, 7), tactical, [side * 0.23, 0.5, 0]);
    addPart(group, new THREE.CylinderGeometry(0.075, 0.105, 0.92, 7), tactical, [side * 0.54, 1.43, 0.02], null, [0, 0, side * 0.28]);
    addPart(group, new THREE.SphereGeometry(0.18, 9, 7), plates, [side * 0.43, 1.78, 0]);
  }
  addPart(group, new THREE.BoxGeometry(0.15, 0.18, 1.36), plates, [0.43, 1.42, 0.5], null, [0.05, 0, -0.08]);
  addPart(group, new THREE.TorusGeometry(0.22, 0.035, 7, 16), jammer, [0.43, 1.5, 1.08], null, [0, Math.PI / 2, 0]);
  group.userData.silhouette = 'thermal_trapper';
  group.userData.combatRead = 'energy_jammer';
  return group;
}

function makeGennaStalker(texture) {
  const group = new THREE.Group();
  const bark = makeMaterial(0x27382b, texture, { roughness: 0.96, metalness: 0 });
  const thorn = makeMaterial(0x17221a, texture, { roughness: 0.78, metalness: 0.08 });
  const sap = makeMaterial(0x80d33f, null, {
    roughness: 0.32,
    metalness: 0.05,
    emissive: 0x245d0e,
    emissiveIntensity: 1.4,
  });

  addPart(group, new THREE.SphereGeometry(0.72, 13, 9), bark, [0, 0.92, 0], [0.92, 0.72, 1.38]);
  addPart(group, new THREE.SphereGeometry(0.48, 12, 8), bark, [0, 1.12, 0.86], [0.9, 0.78, 1.08]);
  addPart(group, new THREE.SphereGeometry(0.2, 10, 7), sap, [0, 1.08, 1.28], [1.18, 0.82, 0.58]);
  for (let petal = 0; petal < 6; petal += 1) {
    const angle = (petal / 6) * Math.PI * 2;
    addPart(
      group,
      new THREE.ConeGeometry(0.15, 0.54, 6),
      thorn,
      [Math.sin(angle) * 0.3, 1.12 + Math.cos(angle) * 0.23, 1.34],
      [1, 1, 0.58],
      [Math.PI / 2 + Math.cos(angle) * 0.28, 0, -Math.sin(angle) * 0.45],
    );
  }
  for (const side of [-1, 1]) {
    for (const z of [-0.52, 0.48]) {
      addPart(
        group,
        new THREE.CylinderGeometry(0.055, 0.14, 1.22, 7),
        bark,
        [side * 0.55, 0.43, z],
        null,
        [z * 0.3, 0, side * 0.55],
      );
      addPart(group, new THREE.ConeGeometry(0.075, 0.34, 6), thorn, [side * 0.92, 0.08, z + 0.14], null, [Math.PI / 2, 0, 0]);
    }
  }
  for (let spine = 0; spine < 5; spine += 1) {
    addPart(group, new THREE.ConeGeometry(0.095, 0.52, 6), thorn, [0, 1.42, -0.55 + spine * 0.27], null, [0, 0, Math.PI]);
  }
  const tendril = addPart(group, new THREE.CylinderGeometry(0.025, 0.11, 1.82, 7), bark, [0, 0.8, -1.18]);
  tendril.rotation.x = Math.PI / 2.35;
  group.userData.silhouette = 'genna_stalker';
  group.userData.combatRead = 'venom_corrosion';
  return group;
}

function makeXenoWarrior(texture) {
  const group = new THREE.Group();
  const carapace = makeMaterial(0x0b1112, texture, { roughness: 0.26, metalness: 0.48 });
  const ridge = makeMaterial(0x1e2c2b, texture, { roughness: 0.42, metalness: 0.38 });
  const teeth = makeMaterial(0xd3ceba, null, { roughness: 0.34, metalness: 0.76 });

  addPart(group, new THREE.SphereGeometry(0.65, 15, 10), carapace, [0, 1.32, 0], [0.9, 1.34, 0.78]);
  addPart(group, new THREE.SphereGeometry(0.58, 16, 9), ridge, [0, 2.02, 0.43], [0.9, 0.62, 1.58]);
  addPart(group, new THREE.ConeGeometry(0.2, 0.66, 8), teeth, [0, 1.72, 1.05], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.12, 0.16, 1.3, 8), carapace, [side * 0.42, 0.64, 0], null, [0, 0, side * 0.22]);
    addPart(group, new THREE.CylinderGeometry(0.08, 0.13, 1.38, 8), carapace, [side * 0.7, 1.38, 0.18], null, [0.22, 0, side * 0.62]);
    for (const z of [-0.34, 0.32]) {
      addPart(group, new THREE.CylinderGeometry(0.045, 0.1, 1.06, 7), ridge, [side * 0.34, 1.82, z - 0.4], null, [0.62, 0, side * 0.22]);
    }
    for (let claw = -1; claw <= 1; claw += 1) {
      addPart(group, new THREE.ConeGeometry(0.045, 0.34, 6), teeth, [side * 0.92 + claw * 0.04, 0.96, 0.57], null, [Math.PI / 2, 0, 0]);
    }
  }
  for (let rib = 0; rib < 5; rib += 1) {
    addPart(group, new THREE.TorusGeometry(0.36 + rib * 0.018, 0.035, 6, 12, Math.PI), ridge, [0, 1.26 + rib * 0.14, -0.36], null, [0, 0, Math.PI / 2]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.035, 0.17, 3.05, 9), carapace, [0, 1.03, -1.38]);
  tail.rotation.x = Math.PI / 2.45;
  group.scale.setScalar(1.06);
  group.userData.silhouette = 'xeno_warrior';
  group.userData.combatRead = 'armored_melee';
  return group;
}

function makeXenoRunner(texture) {
  const group = new THREE.Group();
  const carapace = makeMaterial(0x101918, texture, { roughness: 0.3, metalness: 0.42 });
  const teeth = makeMaterial(0xc9c2aa, null, { roughness: 0.4, metalness: 0.68 });

  addPart(group, new THREE.SphereGeometry(0.5, 13, 8), carapace, [0, 0.78, 0], [0.68, 0.54, 1.48]);
  addPart(group, new THREE.SphereGeometry(0.38, 13, 8), carapace, [0, 1.02, 0.9], [0.72, 0.46, 1.2]);
  addPart(group, new THREE.ConeGeometry(0.14, 0.48, 7), teeth, [0, 0.86, 1.36], null, [Math.PI / 2, 0, 0]);

  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.055, 0.11, 1.08, 7), carapace, [side * 0.38, 0.32, -0.5], null, [0.36, 0, side * 0.48]);
    addPart(group, new THREE.CylinderGeometry(0.045, 0.09, 1.2, 7), carapace, [side * 0.48, 0.4, 0.58], null, [-0.44, 0, side * 0.62]);
  }

  const tail = addPart(group, new THREE.CylinderGeometry(0.022, 0.1, 2.65, 8), carapace, [0, 0.7, -1.45]);
  tail.rotation.x = Math.PI / 2.25;
  group.scale.setScalar(0.92);
  group.userData.silhouette = 'xeno_runner';
  group.userData.combatRead = 'fast_flanker';
  return group;
}

function makeClanSentryDrone(texture) {
  const group = new THREE.Group();
  const hull = makeMaterial(0x303a3f, texture, { roughness: 0.32, metalness: 0.86 });
  const energy = makeMaterial(0x75edff, texture, { roughness: 0.16, metalness: 0.3, emissive: 0x087d94, emissiveIntensity: 1.8 });

  addPart(group, new THREE.SphereGeometry(0.62, 16, 10), hull, [0, 1.45, 0], [1, 0.68, 1]);
  addPart(group, new THREE.SphereGeometry(0.2, 12, 8), energy, [0, 1.43, 0.58], [1.35, 0.65, 0.55]);
  const ring = addPart(group, new THREE.TorusGeometry(0.82, 0.07, 8, 22), energy, [0, 1.45, 0]);
  ring.rotation.x = Math.PI / 2;

  for (const side of [-1, 1]) {
    addPart(group, new THREE.BoxGeometry(0.72, 0.09, 0.42), hull, [side * 0.75, 1.42, 0], null, [0, 0, side * 0.18]);
    addPart(group, new THREE.SphereGeometry(0.1, 9, 7), energy, [side * 1.08, 1.4, 0]);
  }
  for (let arm = 0; arm < 3; arm += 1) {
    const angle = (arm / 3) * Math.PI * 2;
    addPart(group, new THREE.CylinderGeometry(0.07, 0.13, 0.38, 8), energy, [Math.sin(angle) * 0.48, 1.05, Math.cos(angle) * 0.48]);
  }

  group.userData.hoverHeight = 1.45;
  group.userData.silhouette = 'clan_sentry_drone';
  group.userData.combatRead = 'hovering_sentry';
  return group;
}

function makeGennaGrazer(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x44583a, texture, { roughness: 0.94, metalness: 0.02 });
  const frond = makeMaterial(0x8ac653, texture, { roughness: 0.74, metalness: 0.04, emissive: 0x173f12, emissiveIntensity: 0.32 });
  const horn = makeMaterial(0x262b1d, null, { roughness: 0.56, metalness: 0.18 });

  addPart(group, new THREE.SphereGeometry(0.82, 14, 10), hide, [0, 1.03, 0], [1.12, 0.72, 1.58]);
  addPart(group, new THREE.SphereGeometry(0.5, 12, 8), hide, [0, 1.28, 0.98], [0.8, 0.72, 1.1]);
  addPart(group, new THREE.SphereGeometry(0.36, 11, 8), hide, [0, 1.12, 1.52], [0.92, 0.65, 0.82]);

  for (const side of [-1, 1]) {
    for (const z of [-0.72, 0, 0.72]) {
      addPart(group, new THREE.CylinderGeometry(0.07, 0.14, 0.92, 7), hide, [side * 0.52, 0.42, z], null, [0, 0, side * 0.15]);
    }
  }

  for (let frondIndex = 0; frondIndex < 5; frondIndex += 1) {
    const angle = ((frondIndex - 2) / 5) * 1.45;
    addPart(group, new THREE.ConeGeometry(0.16, 0.82, 7), frond, [Math.sin(angle) * 0.5, 1.72, -0.25 + Math.cos(angle) * 0.2], [0.72, 1, 0.36], [0, 0, angle]);
  }
  for (const side of [-1, 1]) {
    const browHorn = addPart(group, new THREE.ConeGeometry(0.08, 0.58, 7), horn, [side * 0.24, 1.36, 1.72]);
    browHorn.rotation.x = Math.PI / 2.8;
  }
  group.scale.setScalar(1.04);
  group.userData.silhouette = 'genna_grazer';
  group.userData.combatRead = 'herd_defender';
  return group;
}

function makeJungleOperative(texture, role) {
  const group = new THREE.Group();
  const rolePalette = {
    scout: { fabric: 0x344a2f, armor: 0x202b24, read: 'fast_recon_marksman' },
    gunner: { fabric: 0x273329, armor: 0x303a32, read: 'armored_suppression' },
    trapper: { fabric: 0x3c4230, armor: 0x252b22, read: 'snare_disruptor' },
  }[role];
  const fabric = makeMaterial(rolePalette.fabric, texture, { roughness: 0.92, metalness: 0.02 });
  const armor = makeMaterial(rolePalette.armor, texture, { roughness: 0.48, metalness: 0.58 });
  const skin = makeMaterial(0x8b5b3c, null, { roughness: 0.92, metalness: 0 });
  const lens = makeMaterial(0x6eeaff, null, {
    roughness: 0.12,
    metalness: 0.42,
    emissive: 0x083f4e,
    emissiveIntensity: 1.1,
  });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.74, 5, 8), fabric, [0, 1.25, 0]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), skin, [0, 1.96, 0.03]);
  addPart(group, new THREE.CylinderGeometry(0.31, 0.34, 0.2, 10), armor, [0, 2.14, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.68, 4, 7), fabric, [side * 0.18, 0.48, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.58, 4, 7), fabric, [side * 0.48, 1.27, 0.04], null, [0, 0, side * 0.22]);
    addPart(group, new THREE.BoxGeometry(0.25, 0.18, 0.32), armor, [side * 0.42, 1.67, 0]);
  }
  addPart(group, new THREE.BoxGeometry(0.55, 0.68, 0.24), armor, [0, 1.34, -0.25]);

  if (role === 'scout') {
    addPart(group, new THREE.BoxGeometry(0.18, 0.45, 0.13), armor, [0.31, 1.52, -0.31]);
    addPart(group, new THREE.CylinderGeometry(0.012, 0.012, 0.72, 5), lens, [0.34, 2.05, -0.25], null, [0, 0, -0.12]);
    addPart(group, new THREE.BoxGeometry(0.42, 0.1, 1.2), armor, [-0.18, 1.35, 0.48], null, [0.1, -0.15, -0.08]);
    addPart(group, new THREE.CylinderGeometry(0.055, 0.055, 0.45, 8), lens, [-0.04, 1.62, 0.46], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.SphereGeometry(0.055, 8, 6), lens, [0.09, 1.98, 0.25]);
  } else if (role === 'gunner') {
    addPart(group, new THREE.BoxGeometry(0.78, 0.22, 0.38), armor, [0, 1.64, 0]);
    addPart(group, new THREE.BoxGeometry(0.58, 0.65, 0.32), armor, [0, 1.33, -0.34]);
    addPart(group, new THREE.CylinderGeometry(0.13, 0.18, 0.62, 10), armor, [0.5, 1.22, 0.28], null, [Math.PI / 2, 0, 0]);
    for (let barrel = -1; barrel <= 1; barrel += 1) {
      addPart(group, new THREE.CylinderGeometry(0.025, 0.025, 1.05, 7), armor, [0.5 + barrel * 0.06, 1.19, 0.86], null, [Math.PI / 2, 0, 0]);
    }
    addPart(group, new THREE.BoxGeometry(0.26, 0.45, 0.2), armor, [-0.43, 1.16, 0.18]);
  } else {
    addPart(group, new THREE.TorusGeometry(0.24, 0.035, 7, 16), armor, [0, 1.52, -0.43], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.CylinderGeometry(0.075, 0.1, 0.82, 8), armor, [0.39, 1.23, 0.38], null, [Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) {
      addPart(group, new THREE.CylinderGeometry(0.11, 0.11, 0.18, 10), lens, [side * 0.26, 0.76, -0.13], null, [Math.PI / 2, 0, 0]);
    }
  }

  group.userData.silhouette = `jungle_${role}`;
  group.userData.combatRead = rolePalette.read;
  return group;
}

function makeJungleScout(texture) { return makeJungleOperative(texture, 'scout'); }
function makeJungleGunner(texture) { return makeJungleOperative(texture, 'gunner'); }
function makeJungleTrapper(texture) { return makeJungleOperative(texture, 'trapper'); }

function makeEraVikingRaider(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x493426, texture, { roughness: 0.9, metalness: 0.03 });
  const mail = makeMaterial(0x586064, texture, { roughness: 0.42, metalness: 0.76 });
  const wood = makeMaterial(0x4a2c19, null, { roughness: 0.82, metalness: 0.04 });
  addPart(group, new THREE.CapsuleGeometry(0.48, 0.9, 5, 9), hide, [0, 1.28, 0]);
  addPart(group, new THREE.SphereGeometry(0.32, 12, 8), hide, [0, 2.08, 0.04]);
  addPart(group, new THREE.CylinderGeometry(0.36, 0.32, 0.28, 10), mail, [0, 2.22, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.13, 0.76, 4, 7), hide, [side * 0.22, 0.45, 0], null, [0, 0, side * 0.08]);
    addPart(group, new THREE.CapsuleGeometry(0.12, 0.7, 4, 7), hide, [side * 0.56, 1.3, 0], null, [0, 0, side * 0.24]);
    addPart(group, new THREE.SphereGeometry(0.18, 9, 6), mail, [side * 0.47, 1.68, 0]);
  }
  addPart(group, new THREE.CylinderGeometry(0.58, 0.58, 0.1, 18), wood, [-0.67, 1.24, 0.18], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.TorusGeometry(0.48, 0.055, 8, 20), mail, [-0.67, 1.24, 0.24], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.CylinderGeometry(0.035, 0.045, 1.45, 7), wood, [0.68, 1.3, 0.2], null, [0, 0, -0.18]);
  addPart(group, new THREE.BoxGeometry(0.12, 0.42, 0.5), mail, [0.79, 1.91, 0.2], null, [0, 0, -0.18]);
  group.scale.setScalar(1.08);
  group.userData.silhouette = 'era_viking_raider';
  group.userData.combatRead = 'shield_charge';
  return group;
}

function makeEraFeudalDuelist(texture) {
  const group = new THREE.Group();
  const cloth = makeMaterial(0x302a22, texture, { roughness: 0.86, metalness: 0.05 });
  const lacquer = makeMaterial(0x501b18, texture, { roughness: 0.38, metalness: 0.55 });
  const blade = makeMaterial(0xc5d0ce, null, { roughness: 0.2, metalness: 0.9 });
  addPart(group, new THREE.CapsuleGeometry(0.32, 0.82, 5, 8), cloth, [0, 1.25, 0]);
  addPart(group, new THREE.SphereGeometry(0.25, 11, 8), cloth, [0, 1.98, 0.03]);
  addPart(group, new THREE.CylinderGeometry(0.32, 0.27, 0.26, 10), lacquer, [0, 2.13, 0]);
  addPart(group, new THREE.BoxGeometry(0.86, 0.16, 0.35), lacquer, [0, 1.62, 0]);
  for (const y of [1.08, 1.28, 1.48]) {
    addPart(group, new THREE.BoxGeometry(0.72, 0.13, 0.38), lacquer, [0, y, 0]);
  }
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.72, 4, 7), cloth, [side * 0.16, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.075, 0.66, 4, 7), cloth, [side * 0.46, 1.27, 0.04], null, [0, 0, side * 0.2]);
  }
  addPart(group, new THREE.BoxGeometry(0.055, 0.12, 1.52), blade, [0.48, 1.14, 0.48], null, [0.16, -0.28, -0.16]);
  addPart(group, new THREE.BoxGeometry(0.45, 0.055, 0.12), lacquer, [0.45, 1.08, -0.18], null, [0, 0.25, 0]);
  group.userData.silhouette = 'era_feudal_duelist';
  group.userData.combatRead = 'counter_duelist';
  return group;
}

function makeEraWartimePilot(texture) {
  const group = new THREE.Group();
  const suit = makeMaterial(0x4a4b38, texture, { roughness: 0.88, metalness: 0.04 });
  const harness = makeMaterial(0x5a3823, texture, { roughness: 0.72, metalness: 0.12 });
  const metal = makeMaterial(0x30383b, null, { roughness: 0.38, metalness: 0.72 });
  const lens = makeMaterial(0x6fb5ca, null, { roughness: 0.14, metalness: 0.5, emissive: 0x06222b, emissiveIntensity: 0.55 });
  addPart(group, new THREE.CapsuleGeometry(0.33, 0.76, 5, 8), suit, [0, 1.22, 0]);
  addPart(group, new THREE.SphereGeometry(0.26, 12, 8), suit, [0, 1.94, 0.03]);
  addPart(group, new THREE.SphereGeometry(0.07, 8, 6), lens, [-0.1, 2, 0.23]);
  addPart(group, new THREE.SphereGeometry(0.07, 8, 6), lens, [0.1, 2, 0.23]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.09, 0.68, 4, 7), suit, [side * 0.17, 0.45, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.08, 0.62, 4, 7), suit, [side * 0.45, 1.24, 0.04], null, [0, 0, side * 0.2]);
    addPart(group, new THREE.BoxGeometry(0.09, 0.72, 0.08), harness, [side * 0.17, 1.33, 0.25], null, [0, 0, side * 0.18]);
  }
  addPart(group, new THREE.BoxGeometry(0.66, 0.1, 0.08), harness, [0, 1.28, 0.28]);
  addPart(group, new THREE.CylinderGeometry(0.12, 0.12, 0.5, 9), metal, [0, 1.4, -0.3]);
  addPart(group, new THREE.BoxGeometry(0.32, 0.12, 1.25), metal, [0.25, 1.28, 0.48], null, [0.12, -0.12, -0.1]);
  addPart(group, new THREE.BoxGeometry(1.18, 0.08, 0.28), metal, [0, 1.76, -0.2], null, [0, 0, 0.06]);
  group.userData.silhouette = 'era_wartime_pilot';
  group.userData.combatRead = 'mobile_marksman';
  return group;
}

function makeGennaSporeback(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x334a35, texture, { roughness: 0.82, metalness: 0.08 });
  const shell = makeMaterial(0x172e25, texture, { roughness: 0.42, metalness: 0.36 });
  const spore = makeMaterial(0xb6f25a, texture, { roughness: 0.3, metalness: 0.08, emissive: 0x275c12, emissiveIntensity: 1.35 });
  addPart(group, new THREE.SphereGeometry(0.9, 16, 10), hide, [0, 0.92, 0], [1.18, 0.74, 1.55]);
  addPart(group, new THREE.SphereGeometry(0.84, 16, 9), shell, [0, 1.32, -0.2], [1.2, 0.5, 1.32]);
  addPart(group, new THREE.SphereGeometry(0.48, 13, 8), shell, [0, 0.96, 1.22], [0.86, 0.68, 1]);
  for (const side of [-1, 1]) {
    for (const z of [-0.72, 0, 0.72]) {
      addPart(group, new THREE.CylinderGeometry(0.07, 0.15, 1.05, 7), hide, [side * 0.67, 0.4, z], null, [0, 0, side * 0.34]);
    }
    addPart(group, new THREE.ConeGeometry(0.1, 0.68, 7), shell, [side * 0.28, 1.17, 1.7], null, [Math.PI / 2.5, 0, side * 0.12]);
  }
  for (let pod = 0; pod < 7; pod += 1) {
    const angle = ((pod - 3) / 6) * Math.PI;
    addPart(group, new THREE.SphereGeometry(0.2, 10, 7), spore, [Math.sin(angle) * 0.72, 1.72 + Math.cos(angle) * 0.14, -0.25 + Math.cos(angle) * 0.5]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.04, 0.17, 1.75, 8), shell, [0, 0.75, -1.42]);
  tail.rotation.x = Math.PI / 2.3;
  group.scale.setScalar(1.12);
  group.userData.silhouette = 'genna_sporeback';
  group.userData.combatRead = 'venom_spore_charge';
  group.userData.sporePodCount = 7;
  return group;
}

function makeHellHoundAlpha(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x39291f, texture, { roughness: 0.88, metalness: 0.03 });
  const quill = makeMaterial(0x151311, texture, { roughness: 0.68, metalness: 0.18 });
  const collar = makeMaterial(0x506066, null, { roughness: 0.34, metalness: 0.78 });
  const signal = makeMaterial(0xf06d2f, null, {
    roughness: 0.2, metalness: 0.32, emissive: 0x8a1d05, emissiveIntensity: 1.65,
  });

  addPart(group, new THREE.SphereGeometry(0.76, 15, 10), hide, [0, 0.94, 0], [0.92, 0.72, 1.52]);
  addPart(group, new THREE.SphereGeometry(0.54, 13, 9), hide, [0, 1.14, 1.05], [0.94, 0.8, 1.15]);
  addPart(group, new THREE.ConeGeometry(0.38, 0.8, 8), hide, [0, 1.02, 1.63], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    for (const z of [-0.58, 0.58]) {
      addPart(group, new THREE.CylinderGeometry(0.075, 0.14, 1.02, 8), hide, [side * 0.48, 0.4, z], null, [0, 0, side * 0.24]);
    }
    addPart(group, new THREE.ConeGeometry(0.055, 0.33, 6), quill, [side * 0.15, 0.93, 2.02], null, [Math.PI / 2, 0, 0]);
  }
  for (let spine = 0; spine < 9; spine += 1) {
    addPart(group, new THREE.ConeGeometry(0.095, 0.64, 7), quill, [0, 1.37, -0.76 + (spine * 0.2)], null, [0, 0, Math.PI]);
  }
  const collarRing = addPart(group, new THREE.TorusGeometry(0.43, 0.065, 8, 20), collar, [0, 1.1, 0.73]);
  collarRing.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    addPart(group, new THREE.SphereGeometry(0.075, 8, 6), signal, [side * 0.4, 1.1, 0.76]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.035, 0.14, 1.55, 8), hide, [0, 0.88, -1.35]);
  tail.rotation.x = Math.PI / 2.18;
  group.scale.setScalar(1.04);
  group.userData.silhouette = 'hell_hound_alpha';
  group.userData.combatRead = 'pack_rally_predator_hound';
  group.userData.rallyEmitters = 2;
  return group;
}

function makeRiverGhost(texture) {
  const group = new THREE.Group();
  const membrane = makeMaterial(0x809b78, texture, { roughness: 0.46, metalness: 0.04 });
  membrane.transparent = true;
  membrane.opacity = 0.78;
  const bone = makeMaterial(0x3a4f3b, texture, { roughness: 0.74, metalness: 0.08 });
  const eye = makeMaterial(0xa8f6d4, null, {
    roughness: 0.12, metalness: 0.15, emissive: 0x235f4d, emissiveIntensity: 1.2,
  });

  addPart(group, new THREE.SphereGeometry(0.47, 14, 9), membrane, [0, 1.36, 0], [0.74, 1.34, 0.65]);
  addPart(group, new THREE.SphereGeometry(0.31, 12, 8), bone, [0, 2.18, 0.08], [0.8, 1.22, 0.9]);
  addPart(group, new THREE.SphereGeometry(0.12, 9, 6), eye, [0, 2.23, 0.34], [1.45, 0.48, 0.42]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.075, 0.9, 4, 7), bone, [side * 0.2, 0.5, 0], null, [0, 0, side * 0.13]);
    addPart(group, new THREE.CapsuleGeometry(0.06, 1.04, 4, 7), bone, [side * 0.52, 1.35, 0.05], null, [0.1, 0, side * 0.36]);
    addPart(group, new THREE.ConeGeometry(0.055, 0.38, 6), bone, [side * 0.75, 0.93, 0.15], null, [0, 0, side * 1.2]);
  }
  for (let tendril = 0; tendril < 6; tendril += 1) {
    const angle = ((tendril - 2.5) / 5) * 1.2;
    const feeler = addPart(
      group,
      new THREE.CylinderGeometry(0.012, 0.04, 0.92, 6),
      membrane,
      [Math.sin(angle) * 0.2, 2.29 + Math.cos(angle) * 0.06, -0.43],
    );
    feeler.rotation.x = 0.32 + Math.abs(angle) * 0.2;
    feeler.rotation.z = angle;
  }
  group.scale.setScalar(1.03);
  group.userData.silhouette = 'river_ghost';
  group.userData.combatRead = 'evasive_translucent_prey';
  group.userData.translucentHide = true;
  return group;
}

function makeColonialMarineSmartgunner(texture) {
  const group = new THREE.Group();
  const fatigues = makeMaterial(0x485342, texture, { roughness: 0.9, metalness: 0.03 });
  const armor = makeMaterial(0x2b3534, texture, { roughness: 0.52, metalness: 0.42 });
  const weapon = makeMaterial(0x151a1d, null, { roughness: 0.3, metalness: 0.8 });
  const tracker = makeMaterial(0xe74928, null, {
    roughness: 0.16, metalness: 0.35, emissive: 0x731407, emissiveIntensity: 1.25,
  });

  addPart(group, new THREE.CapsuleGeometry(0.38, 0.78, 5, 8), fatigues, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.82, 0.68, 0.34), armor, [0, 1.45, 0]);
  addPart(group, new THREE.SphereGeometry(0.28, 12, 8), fatigues, [0, 2.08, 0.03]);
  addPart(group, new THREE.CylinderGeometry(0.31, 0.34, 0.22, 10), armor, [0, 2.23, 0]);
  addPart(group, new THREE.BoxGeometry(0.34, 0.08, 0.09), tracker, [0, 2.13, 0.27]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.7, 4, 7), fatigues, [side * 0.2, 0.46, 0], null, [0, 0, side * 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.09, 0.64, 4, 7), fatigues, [side * 0.5, 1.3, 0.06], null, [0, 0, side * 0.24]);
    addPart(group, new THREE.BoxGeometry(0.27, 0.2, 0.35), armor, [side * 0.45, 1.72, 0]);
  }
  addPart(group, new THREE.CylinderGeometry(0.16, 0.2, 0.62, 10), weapon, [0.58, 1.15, 0.38], null, [Math.PI / 2, 0, 0]);
  for (let barrel = -1; barrel <= 1; barrel += 1) {
    addPart(group, new THREE.CylinderGeometry(0.028, 0.028, 1.34, 8), weapon, [0.58 + (barrel * 0.07), 1.16, 1.12], null, [Math.PI / 2, 0, 0]);
  }
  addPart(group, new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), armor, [-0.48, 1.17, -0.12], null, [0, 0, Math.PI / 2]);
  addPart(group, new THREE.CylinderGeometry(0.035, 0.035, 0.88, 7), weapon, [0.2, 1.43, 0.08], null, [0, 0, -0.72]);
  group.userData.silhouette = 'colonial_marine_smartgunner';
  group.userData.combatRead = 'tracking_burst_suppression';
  group.userData.weaponBarrels = 3;
  return group;
}

function makeWeylandFieldSynthetic(texture) {
  const group = new THREE.Group();
  const shell = makeMaterial(0xd8ddd7, texture, { roughness: 0.42, metalness: 0.44 });
  const frame = makeMaterial(0x29333a, texture, { roughness: 0.32, metalness: 0.76 });
  const medical = makeMaterial(0x62ebd2, null, {
    roughness: 0.14, metalness: 0.32, emissive: 0x08735f, emissiveIntensity: 1.5,
  });

  addPart(group, new THREE.CylinderGeometry(0.4, 0.48, 0.9, 10), frame, [0, 1.36, 0]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.76, 0.34), shell, [0, 1.48, 0.04]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), shell, [0, 2.08, 0]);
  addPart(group, new THREE.BoxGeometry(0.38, 0.08, 0.1), medical, [0, 2.1, 0.26]);
  addPart(group, new THREE.TorusGeometry(0.22, 0.035, 7, 18), medical, [0, 1.5, 0.25]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.72, 4, 7), frame, [side * 0.2, 0.48, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.075, 0.66, 4, 7), shell, [side * 0.5, 1.4, 0], null, [0, 0, side * 0.22]);
    addPart(group, new THREE.SphereGeometry(0.16, 9, 7), shell, [side * 0.45, 1.8, 0]);
    addPart(group, new THREE.SphereGeometry(0.06, 8, 6), medical, [side * 0.57, 1.08, 0.08]);
  }
  addPart(group, new THREE.BoxGeometry(0.56, 0.74, 0.26), frame, [0, 1.42, -0.35]);
  for (let vial = -1; vial <= 1; vial += 1) {
    addPart(group, new THREE.CylinderGeometry(0.045, 0.045, 0.42, 8), medical, [vial * 0.13, 1.48, -0.5]);
  }
  addPart(group, new THREE.BoxGeometry(0.12, 0.14, 1.18), frame, [0.45, 1.35, 0.45], null, [0.05, 0, -0.08]);
  group.userData.silhouette = 'weyland_field_synthetic';
  group.userData.combatRead = 'ally_repair_support';
  group.userData.repairVials = 3;
  return group;
}

function makeXenoFacehugger(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x6e6654, texture, { roughness: 0.58, metalness: 0.12 });
  const joint = makeMaterial(0x342f29, texture, { roughness: 0.7, metalness: 0.08 });
  const core = makeMaterial(0xc2b99b, null, { roughness: 0.5, metalness: 0.04 });

  addPart(group, new THREE.SphereGeometry(0.38, 13, 8), hide, [0, 0.3, 0], [1.25, 0.46, 1]);
  addPart(group, new THREE.SphereGeometry(0.17, 10, 7), core, [0, 0.2, 0.18], [1.1, 0.5, 0.82]);
  for (let leg = 0; leg < 8; leg += 1) {
    const angle = (leg / 8) * Math.PI * 2;
    const side = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));
    const upper = addPart(
      group,
      new THREE.CylinderGeometry(0.025, 0.06, 0.72, 6),
      hide,
      [side.x * 0.45, 0.27, side.z * 0.36],
    );
    upper.rotation.x = side.z * 0.92;
    upper.rotation.z = -side.x * 0.92;
    const lower = addPart(
      group,
      new THREE.CylinderGeometry(0.012, 0.035, 0.68, 6),
      joint,
      [side.x * 0.86, 0.12, side.z * 0.72],
    );
    lower.rotation.x = side.z * 1.18;
    lower.rotation.z = -side.x * 1.18;
  }
  const tail = addPart(group, new THREE.TorusGeometry(0.7, 0.035, 7, 22, Math.PI * 1.45), hide, [0, 0.34, -0.72]);
  tail.rotation.x = Math.PI / 2;
  group.scale.setScalar(0.9);
  group.userData.silhouette = 'xeno_facehugger';
  group.userData.combatRead = 'concealed_face_pounce';
  group.userData.legCount = 8;
  return group;
}

function makeStargazerOperative(texture, role) {
  const group = new THREE.Group();
  const roleProfile = role === 'rifleman'
    ? { fabric: 0x273738, plate: 0x36494c, light: 0x56d9ff, read: 'cover_tracking_burst' }
    : { fabric: 0x34372f, plate: 0x454b3d, light: 0xffb44b, read: 'net_launcher_reposition' };
  const fabric = makeMaterial(roleProfile.fabric, texture, { roughness: 0.88, metalness: 0.05 });
  const plate = makeMaterial(roleProfile.plate, texture, { roughness: 0.42, metalness: 0.62 });
  const weapon = makeMaterial(0x161d20, null, { roughness: 0.3, metalness: 0.82 });
  const light = makeMaterial(roleProfile.light, null, {
    roughness: 0.14,
    metalness: 0.34,
    emissive: role === 'rifleman' ? 0x0b6680 : 0x8f3b05,
    emissiveIntensity: 1.45,
  });

  addPart(group, new THREE.CapsuleGeometry(0.36, 0.76, 5, 8), fabric, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.76, 0.72, 0.35), plate, [0, 1.43, 0]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), fabric, [0, 2.06, 0]);
  addPart(group, new THREE.BoxGeometry(0.61, 0.29, 0.33), plate, [0, 2.16, 0]);
  addPart(group, new THREE.BoxGeometry(0.4, 0.075, 0.08), light, [0, 2.11, 0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), fabric, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.62, 4, 7), fabric, [side * 0.5, 1.32, 0.04], null, [0, 0, side * 0.23]);
    addPart(group, new THREE.BoxGeometry(0.27, 0.2, 0.35), plate, [side * 0.44, 1.7, 0]);
  }
  addPart(group, new THREE.BoxGeometry(0.58, 0.72, 0.28), plate, [0, 1.4, -0.35]);

  if (role === 'rifleman') {
    addPart(group, new THREE.BoxGeometry(0.14, 0.17, 1.42), weapon, [0.42, 1.36, 0.52], null, [0.06, 0, -0.1]);
    addPart(group, new THREE.CylinderGeometry(0.028, 0.035, 0.72, 7), weapon, [0.42, 1.38, 1.55], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.CylinderGeometry(0.07, 0.07, 0.34, 8), light, [0.42, 1.61, 0.63], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.BoxGeometry(0.48, 0.62, 0.08), plate, [-0.48, 1.24, 0.2], null, [0, 0.26, 0]);
    addPart(group, new THREE.BoxGeometry(0.1, 0.3, 0.2), light, [-0.49, 1.54, 0.19]);
  } else {
    addPart(group, new THREE.CylinderGeometry(0.12, 0.16, 1.08, 10), weapon, [0.44, 1.35, 0.55], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.TorusGeometry(0.17, 0.028, 7, 16), light, [0.44, 1.35, 1.11], null, [0, Math.PI / 2, 0]);
    for (const side of [-1, 1]) {
      addPart(group, new THREE.CylinderGeometry(0.11, 0.11, 0.34, 9), plate, [side * 0.2, 1.45, -0.55]);
      addPart(group, new THREE.TorusGeometry(0.1, 0.02, 6, 14), light, [side * 0.2, 1.45, -0.73]);
    }
  }

  group.userData.silhouette = `stargazer_${role === 'rifleman' ? 'rifleman' : 'net_trapper'}`;
  group.userData.combatRead = roleProfile.read;
  group.userData.stargazerRole = role;
  return group;
}

function makeStargazerRifleman(texture) { return makeStargazerOperative(texture, 'rifleman'); }
function makeStargazerNetTrapper(texture) { return makeStargazerOperative(texture, 'net_trapper'); }

function makeUrbanCombatant(texture, role) {
  const group = new THREE.Group();
  const profiles = {
    cartel: { fabric: 0x682b25, plate: 0x3d3024, accent: 0xd9a24b, read: 'cartel_cover_burst' },
    subway: { fabric: 0x27292d, plate: 0x4b4d50, accent: 0xffcf61, read: 'subway_suppression' },
    owlf: { fabric: 0xc5cbc9, plate: 0x69777c, accent: 0x73dcff, read: 'owlf_cryo_capture' },
  };
  const profile = profiles[role];
  const fabric = makeMaterial(profile.fabric, texture, { roughness: 0.9, metalness: 0.04 });
  const plate = makeMaterial(profile.plate, texture, { roughness: 0.45, metalness: role === 'owlf' ? 0.72 : 0.28 });
  const weapon = makeMaterial(0x17191b, null, { roughness: 0.3, metalness: 0.84 });
  const accent = makeMaterial(profile.accent, null, {
    roughness: 0.18, metalness: 0.38,
    emissive: role === 'owlf' ? 0x0b7291 : 0x301700,
    emissiveIntensity: role === 'owlf' ? 1.55 : 0.28,
  });

  addPart(group, new THREE.CapsuleGeometry(0.37, 0.8, 5, 8), fabric, [0, 1.25, 0]);
  addPart(group, new THREE.BoxGeometry(0.75, 0.72, 0.34), plate, [0, 1.43, -0.02]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), fabric, [0, 2.08, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.72, 4, 7), fabric, [side * 0.2, 0.47, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.09, 0.66, 4, 7), fabric, [side * 0.5, 1.34, 0.04], null, [0, 0, side * 0.2]);
    addPart(group, new THREE.BoxGeometry(0.25, 0.2, 0.32), plate, [side * 0.43, 1.72, 0]);
  }

  if (role === 'cartel') {
    addPart(group, new THREE.BoxGeometry(0.62, 0.13, 0.1), accent, [0, 2.18, 0.23]);
    addPart(group, new THREE.TorusGeometry(0.22, 0.025, 7, 18, Math.PI), accent, [0, 1.73, 0.31], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.BoxGeometry(0.16, 0.18, 1.28), weapon, [0.42, 1.38, 0.56], null, [0.08, 0, -0.08]);
    addPart(group, new THREE.CylinderGeometry(0.03, 0.04, 0.64, 7), weapon, [0.42, 1.38, 1.48], null, [Math.PI / 2, 0, 0]);
  } else if (role === 'subway') {
    addPart(group, new THREE.CylinderGeometry(0.3, 0.31, 0.28, 12), plate, [0, 2.2, 0]);
    addPart(group, new THREE.BoxGeometry(0.18, 0.19, 1.48), weapon, [0.43, 1.37, 0.55], null, [0.06, 0, -0.06]);
    addPart(group, new THREE.CylinderGeometry(0.045, 0.055, 0.82, 8), weapon, [0.43, 1.38, 1.65], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.CylinderGeometry(0.07, 0.07, 0.18, 8), accent, [0.43, 1.51, 1.25], null, [Math.PI / 2, 0, 0]);
  } else {
    addPart(group, new THREE.BoxGeometry(0.64, 0.34, 0.32), plate, [0, 2.18, 0]);
    addPart(group, new THREE.BoxGeometry(0.42, 0.09, 0.07), accent, [0, 2.17, 0.22]);
    addPart(group, new THREE.CylinderGeometry(0.14, 0.18, 1.12, 10), weapon, [0.43, 1.36, 0.57], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.TorusGeometry(0.18, 0.032, 8, 18), accent, [0.43, 1.36, 1.15], null, [0, Math.PI / 2, 0]);
    for (const side of [-1, 1]) {
      addPart(group, new THREE.CylinderGeometry(0.12, 0.12, 0.55, 9), plate, [side * 0.2, 1.39, -0.47]);
      addPart(group, new THREE.TorusGeometry(0.1, 0.025, 7, 14), accent, [side * 0.2, 1.39, -0.76]);
    }
  }

  group.userData.silhouette = role === 'cartel'
    ? 'urban_cartel_enforcer'
    : role === 'subway' ? 'subway_armed_hunter' : 'owlf_cryo_commando';
  group.userData.combatRead = profile.read;
  group.userData.urbanRole = role;
  return group;
}

function makeUrbanCartelEnforcer(texture) { return makeUrbanCombatant(texture, 'cartel'); }
function makeSubwayArmedHunter(texture) { return makeUrbanCombatant(texture, 'subway'); }
function makeOwlfCryoCommando(texture) { return makeUrbanCombatant(texture, 'owlf'); }

function makeWeylandExpeditionGuard(texture) {
  const group = new THREE.Group();
  const parka = makeMaterial(0xc8c5b9, texture, { roughness: 0.96, metalness: 0.01 });
  const armor = makeMaterial(0x3b474c, texture, { roughness: 0.56, metalness: 0.34 });
  const weapon = makeMaterial(0x14191c, null, { roughness: 0.32, metalness: 0.82 });
  const lens = makeMaterial(0x92dcea, null, {
    roughness: 0.12, metalness: 0.28, emissive: 0x134d5b, emissiveIntensity: 0.82,
  });

  addPart(group, new THREE.CapsuleGeometry(0.4, 0.86, 6, 10), parka, [0, 1.28, 0]);
  addPart(group, new THREE.BoxGeometry(0.78, 0.7, 0.32), armor, [0, 1.47, 0.02]);
  addPart(group, new THREE.CylinderGeometry(0.47, 0.38, 0.35, 12), parka, [0, 0.84, 0]);
  addPart(group, new THREE.SphereGeometry(0.28, 14, 9), parka, [0, 2.12, 0]);
  const hood = addPart(group, new THREE.TorusGeometry(0.34, 0.1, 9, 20), parka, [0, 2.1, -0.02]);
  hood.rotation.x = Math.PI / 2;
  addPart(group, new THREE.BoxGeometry(0.4, 0.09, 0.08), lens, [0, 2.14, 0.28]);

  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.72, 5, 8), parka, [side * 0.21, 0.47, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.67, 5, 8), parka, [side * 0.51, 1.35, 0.03], null, [0, 0, side * 0.2]);
    addPart(group, new THREE.BoxGeometry(0.28, 0.2, 0.35), armor, [side * 0.44, 1.73, 0]);
  }

  addPart(group, new THREE.BoxGeometry(0.62, 0.78, 0.3), armor, [0, 1.43, -0.38]);
  addPart(group, new THREE.CylinderGeometry(0.025, 0.03, 0.72, 7), weapon, [0.24, 2.02, -0.46], null, [0, 0, -0.1]);
  addPart(group, new THREE.SphereGeometry(0.05, 8, 6), lens, [0.28, 2.38, -0.46]);
  addPart(group, new THREE.BoxGeometry(0.16, 0.18, 1.46), weapon, [0.42, 1.38, 0.57], null, [0.06, 0, -0.08]);
  addPart(group, new THREE.CylinderGeometry(0.03, 0.04, 0.72, 8), weapon, [0.42, 1.38, 1.62], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.CylinderGeometry(0.065, 0.065, 0.3, 8), lens, [0.42, 1.57, 0.82], null, [Math.PI / 2, 0, 0]);

  for (const side of [-1, 1]) {
    addPart(group, new THREE.BoxGeometry(0.26, 0.1, 0.48), weapon, [side * 0.22, 0.08, 0.08]);
  }

  group.userData.silhouette = 'weyland_expedition_guard';
  group.userData.combatRead = 'polar_cover_burst_reposition';
  group.userData.sourceAdaptation = 'avp2004_expedition_original';
  return group;
}

function makeGunnisonNationalGuard(texture) {
  const group = new THREE.Group();
  const fatigues = makeMaterial(0x455044, texture, { roughness: 0.94, metalness: 0.02 });
  const vest = makeMaterial(0x252d29, texture, { roughness: 0.66, metalness: 0.24 });
  const webbing = makeMaterial(0x68705d, texture, { roughness: 0.82, metalness: 0.08 });
  const weapon = makeMaterial(0x14181a, null, { roughness: 0.34, metalness: 0.78 });
  const lens = makeMaterial(0x9fd7bd, null, {
    roughness: 0.14, metalness: 0.28, emissive: 0x183f30, emissiveIntensity: 0.62,
  });

  addPart(group, new THREE.CapsuleGeometry(0.36, 0.84, 6, 10), fatigues, [0, 1.28, 0]);
  addPart(group, new THREE.BoxGeometry(0.78, 0.72, 0.34), vest, [0, 1.46, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.28, 14, 9), fatigues, [0, 2.08, 0]);
  addPart(group, new THREE.SphereGeometry(0.31, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), vest, [0, 2.17, 0]);
  addPart(group, new THREE.BoxGeometry(0.42, 0.08, 0.08), lens, [0, 2.1, 0.28]);

  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.105, 0.76, 5, 8), fatigues, [side * 0.22, 0.48, 0]);
    addPart(group, new THREE.BoxGeometry(0.25, 0.16, 0.3), vest, [side * 0.22, 0.3, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.68, 5, 8), fatigues, [side * 0.5, 1.34, 0.04], null, [0, 0, side * 0.2]);
    addPart(group, new THREE.BoxGeometry(0.28, 0.2, 0.34), vest, [side * 0.43, 1.73, 0]);
    addPart(group, new THREE.BoxGeometry(0.23, 0.09, 0.42), weapon, [side * 0.22, 0.08, 0.08]);
  }

  for (let pouch = -1; pouch <= 1; pouch += 1) {
    addPart(group, new THREE.BoxGeometry(0.18, 0.28, 0.13), webbing, [pouch * 0.23, 1.15, 0.25]);
  }
  addPart(group, new THREE.BoxGeometry(0.58, 0.72, 0.28), webbing, [0, 1.43, -0.36]);
  addPart(group, new THREE.BoxGeometry(0.16, 0.2, 1.5), weapon, [0.42, 1.39, 0.56], null, [0.05, 0, -0.08]);
  addPart(group, new THREE.CylinderGeometry(0.032, 0.04, 0.82, 9), weapon, [0.42, 1.39, 1.71], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.12, 0.16, 0.32), lens, [0.42, 1.57, 0.78]);
  addPart(group, new THREE.CylinderGeometry(0.018, 0.02, 0.7, 7), weapon, [0.23, 2.28, -0.2], null, [0, 0, -0.18]);

  group.userData.silhouette = 'gunnison_national_guard';
  group.userData.combatRead = 'four_round_cover_suppression';
  group.userData.sourceAdaptation = 'avpr_gunnison_original';
  return group;
}

function makeModifiedPredatorHound(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x443126, texture, { roughness: 0.84, metalness: 0.04 });
  const implant = makeMaterial(0x56636a, texture, { roughness: 0.3, metalness: 0.82 });
  const quill = makeMaterial(0x191512, texture, { roughness: 0.63, metalness: 0.2 });
  const serum = makeMaterial(0x73f2c7, null, {
    roughness: 0.16, metalness: 0.28, emissive: 0x0d7057, emissiveIntensity: 1.5,
  });

  addPart(group, new THREE.SphereGeometry(0.82, 16, 10), hide, [0, 0.98, 0], [1, 0.75, 1.58]);
  addPart(group, new THREE.SphereGeometry(0.58, 14, 9), hide, [0, 1.18, 1.08], [1, 0.82, 1.18]);
  addPart(group, new THREE.ConeGeometry(0.42, 0.9, 8), hide, [0, 1.05, 1.7], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    for (const z of [-0.62, 0.62]) {
      addPart(group, new THREE.CylinderGeometry(0.08, 0.15, 1.08, 8), hide, [side * 0.52, 0.41, z], null, [0, 0, side * 0.25]);
      addPart(group, new THREE.BoxGeometry(0.18, 0.32, 0.24), implant, [side * 0.53, 0.7, z]);
    }
    addPart(group, new THREE.ConeGeometry(0.06, 0.36, 6), quill, [side * 0.16, 0.96, 2.13], null, [Math.PI / 2, 0, 0]);
  }
  for (let spine = 0; spine < 8; spine += 1) {
    addPart(group, new THREE.ConeGeometry(0.1, 0.67, 7), quill, [0, 1.43, -0.72 + (spine * 0.22)], null, [0, 0, Math.PI]);
  }
  addPart(group, new THREE.BoxGeometry(0.72, 0.24, 0.74), implant, [0, 1.25, -0.3]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.065, 0.065, 0.48, 8), serum, [side * 0.22, 1.43, -0.43], null, [Math.PI / 2, 0, 0]);
  }
  const collar = addPart(group, new THREE.TorusGeometry(0.47, 0.075, 8, 20), implant, [0, 1.14, 0.72]);
  collar.rotation.x = Math.PI / 2;
  const tail = addPart(group, new THREE.CylinderGeometry(0.04, 0.15, 1.72, 8), hide, [0, 0.88, -1.48]);
  tail.rotation.x = Math.PI / 2.2;
  group.scale.setScalar(1.08);
  group.userData.silhouette = 'modified_predator_hound';
  group.userData.combatRead = 'augmented_pack_charge';
  group.userData.serumCanisters = 2;
  return group;
}


function makeEngineerJockey(texture) {
  const group = new THREE.Group();
  const bioSuit = makeMaterial(0x4b5563, texture, { roughness: 0.46, metalness: 0.44 });
  const boneHelm = makeMaterial(0x8a95a5, texture, { roughness: 0.4, metalness: 0.32 });
  const darkRib = makeMaterial(0x1f2733, texture, { roughness: 0.35, metalness: 0.62 });
  const arcaneGlow = makeMaterial(0x7c4dff, null, {
    roughness: 0.16, metalness: 0.3, emissive: 0x512da8, emissiveIntensity: 1.65,
  });

  // Torse massif biomécanique & épaulières Space Jockey
  addPart(group, new THREE.SphereGeometry(0.68, 14, 10), bioSuit, [0, 1.72, 0], [1.05, 1.38, 0.84]);
  addPart(group, new THREE.BoxGeometry(1.18, 0.42, 0.62), darkRib, [0, 2.22, -0.02]);
  // Heaume Space Jockey à trompe ossifiée
  addPart(group, new THREE.SphereGeometry(0.38, 12, 10), boneHelm, [0, 2.74, 0.05], [0.95, 1.15, 1.18]);
  addPart(group, new THREE.CylinderGeometry(0.11, 0.19, 0.72, 9), boneHelm, [0, 2.38, 0.36], null, [0.58, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.08, 8, 6), arcaneGlow, [-0.14, 2.76, 0.38]);
  addPart(group, new THREE.SphereGeometry(0.08, 8, 6), arcaneGlow, [0.14, 2.76, 0.38]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.18, 0.22, 1.32, 9), bioSuit, [side * 0.34, 0.66, 0], null, [0, 0, side * 0.06]);
    addPart(group, new THREE.CylinderGeometry(0.14, 0.17, 1.24, 9), bioSuit, [side * 0.72, 1.72, 0.12], null, [0.22, 0, side * 0.24]);
    addPart(group, new THREE.SphereGeometry(0.32, 10, 8), darkRib, [side * 0.72, 2.28, 0], [1.15, 0.82, 1.1]);
  }
  // Côtes biomécaniques & canon à énergie Mala'kak
  for (let rib = 0; rib < 3; rib += 1) {
    addPart(group, new THREE.TorusGeometry(0.52 - rib * 0.04, 0.045, 6, 14, Math.PI), darkRib, [0, 1.56 + rib * 0.22, 0.26], null, [0, 0, 0]);
  }
  addPart(group, new THREE.CylinderGeometry(0.1, 0.14, 1.48, 10), darkRib, [0.76, 1.62, 0.68], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.14, 10, 8), arcaneGlow, [0.76, 1.62, 1.42]);
  group.userData.silhouette = 'engineer_jockey';
  group.userData.combatRead = 'juggernaut_energy_colossus';
  return group;
}

function makeXenoPraetorian(texture) {
  const group = new THREE.Group();
  const carapace = makeMaterial(0x090f11, texture, { roughness: 0.24, metalness: 0.56 });
  const crestMat = makeMaterial(0x1b2b29, texture, { roughness: 0.36, metalness: 0.45 });
  const teeth = makeMaterial(0xdad4be, null, { roughness: 0.32, metalness: 0.78 });

  // Torse lourd blindé + crête royale de Prétorien
  addPart(group, new THREE.SphereGeometry(0.72, 15, 10), carapace, [0, 1.48, 0], [0.96, 1.42, 0.86]);
  addPart(group, new THREE.SphereGeometry(0.62, 14, 9), crestMat, [0, 2.28, 0.34], [1.05, 0.66, 1.72]);
  addPart(group, new THREE.BoxGeometry(1.12, 0.24, 1.18), crestMat, [0, 2.62, -0.18], null, [-0.28, 0, 0]);
  addPart(group, new THREE.ConeGeometry(0.22, 0.72, 8), teeth, [0, 1.98, 1.08], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.14, 0.19, 1.48, 8), carapace, [side * 0.46, 0.74, 0], null, [0, 0, side * 0.2]);
    addPart(group, new THREE.CylinderGeometry(0.1, 0.15, 1.5, 8), carapace, [side * 0.78, 1.54, 0.22], null, [0.24, 0, side * 0.55]);
    addPart(group, new THREE.ConeGeometry(0.12, 0.68, 7), crestMat, [side * 0.54, 2.74, -0.45], null, [-0.36, 0, side * -0.25]);
    for (const z of [-0.35, 0.25]) {
      addPart(group, new THREE.CylinderGeometry(0.055, 0.11, 1.24, 7), crestMat, [side * 0.38, 2.02, z - 0.45], null, [0.64, 0, side * 0.2]);
    }
  }
  for (let rib = 0; rib < 4; rib += 1) {
    addPart(group, new THREE.TorusGeometry(0.44 + rib * 0.02, 0.042, 6, 12, Math.PI), crestMat, [0, 1.38 + rib * 0.16, -0.4], null, [0, 0, Math.PI / 2]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.045, 0.2, 3.45, 9), carapace, [0, 1.15, -1.62]);
  tail.rotation.x = Math.PI / 2.4;
  addPart(group, new THREE.ConeGeometry(0.16, 0.78, 5), teeth, [0, 0.92, -3.28], null, [-Math.PI / 2.4, 0, 0]);
  group.userData.silhouette = 'xeno_praetorian';
  group.userData.combatRead = 'royal_armored_charge';
  return group;
}

function makeXenoCrusher(texture) {
  const group = new THREE.Group();
  const armorShell = makeMaterial(0x1b1a19, texture, { roughness: 0.44, metalness: 0.46 });
  const shieldPlate = makeMaterial(0x3a342c, texture, { roughness: 0.52, metalness: 0.35 });
  const teeth = makeMaterial(0xcfc8b2, null, { roughness: 0.38, metalness: 0.72 });

  // Corps massif blindé de Concasseur + bouclier céphalique éperonneur
  addPart(group, new THREE.SphereGeometry(0.84, 14, 10), armorShell, [0, 1.42, -0.05], [1.18, 1.24, 1.18]);
  addPart(group, new THREE.BoxGeometry(1.56, 0.96, 0.56), shieldPlate, [0, 2.08, 0.88], null, [0.22, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.68, 14, 9), armorShell, [0, 2.04, 0.42], [1.15, 0.76, 1.38]);
  addPart(group, new THREE.ConeGeometry(0.24, 0.64, 8), teeth, [0, 1.66, 1.16], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.19, 0.25, 1.44, 8), armorShell, [side * 0.58, 0.72, -0.08], null, [0, 0, side * 0.16]);
    addPart(group, new THREE.CylinderGeometry(0.16, 0.21, 1.46, 8), armorShell, [side * 0.86, 1.38, 0.42], null, [0.32, 0, side * 0.35]);
    addPart(group, new THREE.BoxGeometry(0.46, 0.56, 0.72), shieldPlate, [side * 0.76, 1.92, 0.48], null, [0, side * 0.28, 0]);
    addPart(group, new THREE.ConeGeometry(0.14, 0.62, 6), shieldPlate, [side * 0.74, 2.46, 0.92], null, [0.65, 0, side * -0.2]);
  }
  for (let spine = 0; spine < 4; spine += 1) {
    addPart(group, new THREE.ConeGeometry(0.14, 0.72, 6), shieldPlate, [0, 2.28 - spine * 0.08, -0.15 - spine * 0.34], null, [-0.35, 0, 0]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.06, 0.24, 3.1, 8), armorShell, [0, 1.1, -1.68]);
  tail.rotation.x = Math.PI / 2.35;
  group.userData.silhouette = 'xeno_crusher';
  group.userData.combatRead = 'armored_battering_ram';
  return group;
}

function makeNeomorphStalker(texture) {
  const group = new THREE.Group();
  const paleSkin = makeMaterial(0xd8dcd6, texture, { roughness: 0.32, metalness: 0.08 });
  const boneSpine = makeMaterial(0x9ca6a0, texture, { roughness: 0.48, metalness: 0.12 });
  const bloodMaw = makeMaterial(0x7f1d1d, null, { roughness: 0.3, metalness: 0.18 });

  // Silhouette fine albinos & crâne échancré de Néomorphe
  addPart(group, new THREE.SphereGeometry(0.48, 14, 9), paleSkin, [0, 1.24, 0], [0.68, 1.28, 0.7]);
  addPart(group, new THREE.SphereGeometry(0.42, 14, 9), paleSkin, [0, 1.94, 0.44], [0.68, 0.58, 1.38]);
  addPart(group, new THREE.ConeGeometry(0.16, 0.48, 7), bloodMaw, [0, 1.74, 0.92], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.09, 0.13, 1.26, 8), paleSkin, [side * 0.34, 0.62, 0], null, [0, 0, side * 0.18]);
    addPart(group, new THREE.CylinderGeometry(0.07, 0.11, 1.32, 8), paleSkin, [side * 0.58, 1.32, 0.22], null, [0.28, 0, side * 0.52]);
    for (let claw = -1; claw <= 1; claw += 1) {
      addPart(group, new THREE.ConeGeometry(0.032, 0.34, 5), boneSpine, [side * 0.78 + claw * 0.035, 0.92, 0.56], null, [Math.PI / 2, 0, 0]);
    }
  }
  for (let spine = 0; spine < 5; spine += 1) {
    addPart(group, new THREE.ConeGeometry(0.065, 0.46, 6), boneSpine, [0, 1.56 + spine * 0.07, -0.36 + spine * 0.12], null, [-0.5, 0, 0]);
  }
  const tail = addPart(group, new THREE.CylinderGeometry(0.025, 0.12, 2.75, 8), paleSkin, [0, 0.96, -1.25]);
  tail.rotation.x = Math.PI / 2.4;
  group.userData.silhouette = 'neomorph_stalker';
  group.userData.combatRead = 'pale_feral_ambush';
  return group;
}

function makeSeegsonWorkingJoe(texture) {
  const group = new THREE.Group();
  const hazmatSuit = makeMaterial(0x3a4652, texture, { roughness: 0.72, metalness: 0.16 });
  const rubberHead = makeMaterial(0xe5e0d4, null, { roughness: 0.52, metalness: 0.06 });
  const orangeEyes = makeMaterial(0xff6d00, null, {
    roughness: 0.14, metalness: 0.25, emissive: 0xff3d00, emissiveIntensity: 1.85,
  });
  const batonMetal = makeMaterial(0x263238, null, { roughness: 0.32, metalness: 0.78 });
  const arcTip = makeMaterial(0x00e5ff, null, {
    roughness: 0.12, metalness: 0.3, emissive: 0x00b0ff, emissiveIntensity: 1.9,
  });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.76, 5, 8), hazmatSuit, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.64, 0.3), hazmatSuit, [0, 1.44, 0]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), rubberHead, [0, 2.08, 0.03]);
  // Yeux orangés caractéristiques des Working Joes de Sébastopol
  addPart(group, new THREE.SphereGeometry(0.045, 7, 6), orangeEyes, [-0.09, 2.1, 0.26]);
  addPart(group, new THREE.SphereGeometry(0.045, 7, 6), orangeEyes, [0.09, 2.1, 0.26]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), hazmatSuit, [side * 0.2, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.62, 4, 7), hazmatSuit, [side * 0.48, 1.3, 0.06], null, [0, 0, side * 0.22]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.26), batonMetal, [side * 0.42, 1.72, 0]);
  }
  // Matraque haute tension 10kV Seegson
  addPart(group, new THREE.CylinderGeometry(0.04, 0.045, 1.05, 8), batonMetal, [0.54, 1.24, 0.48], null, [Math.PI / 2.2, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.075, 8, 6), arcTip, [0.54, 1.32, 0.98]);
  addPart(group, new THREE.BoxGeometry(0.4, 0.48, 0.18), batonMetal, [0, 1.46, -0.24]);
  group.userData.silhouette = 'seegson_working_joe';
  group.userData.combatRead = 'industrial_shock_grapple';
  return group;
}

function makeP5000PowerLoader(texture) {
  const group = new THREE.Group();
  const safetyYellow = makeMaterial(0xeab308, texture, { roughness: 0.44, metalness: 0.52 });
  const hydraulics = makeMaterial(0x1f2937, null, { roughness: 0.3, metalness: 0.82 });
  const beacon = makeMaterial(0xff9100, null, {
    roughness: 0.14, metalness: 0.2, emissive: 0xff6d00, emissiveIntensity: 1.9,
  });

  // Châssis industriel jaune Caterpillar P-5000 + arceau de sécurité
  addPart(group, new THREE.BoxGeometry(1.15, 1.08, 0.86), safetyYellow, [0, 1.56, -0.06]);
  addPart(group, new THREE.BoxGeometry(0.92, 0.86, 0.68), hydraulics, [0, 1.52, -0.58]);
  addPart(group, new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10), beacon, [0, 2.74, -0.14]);
  // Arceau tubulaire de cabine
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.055, 0.055, 1.38, 8), safetyYellow, [side * 0.56, 2.1, 0.28], null, [-0.15, 0, 0]);
    addPart(group, new THREE.BoxGeometry(0.32, 1.24, 0.42), safetyYellow, [side * 0.44, 0.62, 0]);
    addPart(group, new THREE.BoxGeometry(0.42, 0.22, 0.72), hydraulics, [side * 0.44, 0.11, 0.12]);
    // Bras hydrauliques articulés + doubles pinces industrielles
    addPart(group, new THREE.BoxGeometry(0.26, 0.28, 1.22), safetyYellow, [side * 0.84, 1.66, 0.52]);
    addPart(group, new THREE.BoxGeometry(0.09, 0.44, 0.58), hydraulics, [side * 0.94, 1.72, 1.28], null, [0, side * -0.22, 0]);
    addPart(group, new THREE.BoxGeometry(0.09, 0.44, 0.58), hydraulics, [side * 0.72, 1.72, 1.28], null, [0, side * 0.22, 0]);
  }
  addPart(group, new THREE.BoxGeometry(1.24, 0.1, 0.88), safetyYellow, [0, 2.62, -0.02]);
  group.userData.silhouette = 'p5000_power_loader';
  group.userData.combatRead = 'hydraulic_clamp_slam';
  return group;
}

function makeComancheHunter(texture) {
  const group = new THREE.Group();
  const buckskin = makeMaterial(0x8d6748, texture, { roughness: 0.92, metalness: 0.02 });
  const warpaint = makeMaterial(0xb91c1c, null, { roughness: 0.65, metalness: 0.08 });
  const wood = makeMaterial(0x5c3a21, null, { roughness: 0.76, metalness: 0.06 });
  const flint = makeMaterial(0xd6d3d1, null, { roughness: 0.35, metalness: 0.42 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.76, 5, 8), buckskin, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.54, 0.28), warpaint, [0, 1.46, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.26, 12, 8), buckskin, [0, 2.08, 0.03]);
  // Plumes & bandeau de traqueur Comanche 1719
  addPart(group, new THREE.ConeGeometry(0.045, 0.38, 6), flint, [-0.12, 2.38, -0.1], null, [-0.3, 0, 0.2]);
  addPart(group, new THREE.ConeGeometry(0.045, 0.34, 6), warpaint, [0.1, 2.36, -0.12], null, [-0.35, 0, -0.22]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), buckskin, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.62, 4, 7), buckskin, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Arc de guerre Comanche tendu + flèche + carquois dorsal
  addPart(group, new THREE.TorusGeometry(0.56, 0.032, 6, 16, Math.PI), wood, [0.46, 1.42, 0.52], null, [0, Math.PI / 2, 0]);
  addPart(group, new THREE.CylinderGeometry(0.015, 0.015, 0.96, 6), wood, [0.46, 1.42, 0.68], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.ConeGeometry(0.04, 0.16, 4), flint, [0.46, 1.42, 1.18], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.CylinderGeometry(0.09, 0.07, 0.62, 8), wood, [-0.18, 1.54, -0.24], null, [0.12, 0, -0.24]);
  group.userData.silhouette = 'comanche_hunter';
  group.userData.combatRead = 'agile_bow_skirmisher';
  return group;
}


function makeUsmClonedXeno(texture) {
  const group = new THREE.Group();
  const chitin = makeMaterial(0x141d1c, texture, { roughness: 0.22, metalness: 0.55 });
  const domeMat = makeMaterial(0x1b2926, texture, { roughness: 0.12, metalness: 0.72 });
  const boneMat = makeMaterial(0x52635a, null, { roughness: 0.48, metalness: 0.16 });
  const acidGlow = makeMaterial(0xa3e635, null, { emissive: 0x65a30d, emissiveIntensity: 0.85, roughness: 0.3 });

  addPart(group, new THREE.CapsuleGeometry(0.42, 1.15, 6, 10), chitin, [0, 1.48, 0.04], null, [0.22, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.32, 0.92, 6, 12), domeMat, [0, 2.28, 0.42], null, [1.24, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.28, 0.18, 0.48), boneMat, [0, 2.02, 0.72]);
  addPart(group, new THREE.BoxGeometry(0.12, 0.08, 0.34), acidGlow, [0, 2.02, 0.96]);
  // Crête & tubes dorsaux hydrodynamiques (Auriga nageur)
  for (let i = 0; i < 4; i += 1) {
    addPart(group, new THREE.CylinderGeometry(0.065, 0.09, 0.62 - i * 0.05, 7), chitin, [i % 2 === 0 ? -0.18 : 0.18, 1.85 - i * 0.18, -0.34 - i * 0.04], null, [-0.65, 0, 0]);
  }
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.82, 5, 8), chitin, [side * 0.48, 1.44, 0.18], null, [0.42, 0, side * 0.2]);
    addPart(group, new THREE.ConeGeometry(0.06, 0.36, 5), boneMat, [side * 0.54, 0.96, 0.42], null, [0.85, 0, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.13, 0.88, 5, 8), chitin, [side * 0.26, 0.56, -0.04], null, [-0.12, 0, 0]);
  }
  // Queue nageoire segmentée
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.09 - seg * 0.015, 0.11 - seg * 0.015, 0.58, 7), chitin, [0, 0.95 - seg * 0.06, -0.45 - seg * 0.48], null, [Math.PI / 2.2, 0, 0]);
  }
  addPart(group, new THREE.ConeGeometry(0.14, 0.65, 4), boneMat, [0, 0.82, -2.42], null, [-Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'usm_cloned_xeno';
  group.userData.combatRead = 'aquatic_cloned_hunter';
  return group;
}

function makeBettyMercenary(texture) {
  const group = new THREE.Group();
  const coat = makeMaterial(0x3b2f2a, texture, { roughness: 0.78, metalness: 0.14 });
  const vest = makeMaterial(0x28353d, texture, { roughness: 0.52, metalness: 0.46 });
  const skin = makeMaterial(0x9a7558, null, { roughness: 0.82, metalness: 0.04 });
  const steel = makeMaterial(0x64748b, null, { roughness: 0.32, metalness: 0.84 });
  const visor = makeMaterial(0xf59e0b, null, { emissive: 0xd97706, emissiveIntensity: 0.9, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), coat, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.62, 0.36), vest, [0, 1.44, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.25, 12, 8), skin, [0, 2.08, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.34, 0.1, 0.14), visor, [0, 2.12, 0.22]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.52, 0.22), vest, [0, 1.5, -0.26]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), coat, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.18, 0.28), steel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.62, 4, 7), coat, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Fusil de contrebandier du Betty (style Lacrima 99 / double pistolet)
  addPart(group, new THREE.BoxGeometry(0.12, 0.16, 1.02), steel, [0.46, 1.32, 0.68]);
  addPart(group, new THREE.CylinderGeometry(0.035, 0.04, 0.54, 7), steel, [0.46, 1.35, 1.24], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.08, 0.14, 0.46), steel, [-0.46, 1.28, 0.46]);
  group.userData.silhouette = 'betty_mercenary';
  group.userData.combatRead = 'smuggler_gunfighter';
  return group;
}

function makeYautjaFalconDrone(texture) {
  const group = new THREE.Group();
  const hull = makeMaterial(0x3a434c, texture, { roughness: 0.34, metalness: 0.84 });
  const bronze = makeMaterial(0x7c5a3a, texture, { roughness: 0.4, metalness: 0.74 });
  const optic = makeMaterial(0xff2a1f, null, { emissive: 0xff1100, emissiveIntensity: 1.9, roughness: 0.18 });

  // Fuselage rapace aérodynamique suspendu en vol
  addPart(group, new THREE.ConeGeometry(0.32, 1.35, 7), hull, [0, 2.35, 0.25], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.56, 0.22, 0.92), bronze, [0, 2.34, -0.05]);
  addPart(group, new THREE.SphereGeometry(0.16, 10, 8), optic, [0, 2.32, 0.76]);
  addPart(group, new THREE.CylinderGeometry(0.24, 0.32, 0.18, 10), bronze, [0, 2.16, -0.08]);
  // Ailes delta articulées + rémiges métalliques
  for (const side of [-1, 1]) {
    addPart(group, new THREE.BoxGeometry(1.15, 0.08, 0.48), hull, [side * 0.78, 2.36, -0.06], null, [0, side * -0.28, side * 0.1]);
    addPart(group, new THREE.BoxGeometry(0.75, 0.06, 0.26), bronze, [side * 1.48, 2.42, -0.28], null, [0, side * -0.45, side * 0.22]);
    addPart(group, new THREE.ConeGeometry(0.05, 0.42, 5), hull, [side * 1.25, 2.38, -0.52], null, [-Math.PI / 2, 0, side * 0.2]);
    addPart(group, new THREE.CylinderGeometry(0.06, 0.08, 0.36, 7), bronze, [side * 0.32, 2.26, -0.62], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.SphereGeometry(0.065, 8, 6), optic, [side * 0.18, 2.28, 0.62]);
  }
  // Empannage bifide + serres de scan ventrales
  addPart(group, new THREE.BoxGeometry(0.54, 0.06, 0.56), hull, [0, 2.38, -0.86], null, [0.16, 0, 0]);
  addPart(group, new THREE.ConeGeometry(0.08, 0.34, 5), bronze, [0, 2.02, 0.12], null, [Math.PI, 0, 0]);
  group.userData.silhouette = 'yautja_falcon_drone';
  group.userData.combatRead = 'aerial_recon_striker';
  return group;
}

function makeHellHoundPredators(texture) {
  const group = new THREE.Group();
  const hide = makeMaterial(0x3a261f, texture, { roughness: 0.78, metalness: 0.14 });
  const boneSpike = makeMaterial(0xcab999, null, { roughness: 0.56, metalness: 0.08 });
  const harness = makeMaterial(0x4c3f35, texture, { roughness: 0.42, metalness: 0.65 });
  const eyeGlow = makeMaterial(0xff5522, null, { emissive: 0xd93800, emissiveIntensity: 1.5, roughness: 0.2 });

  // Torse massif quadrupède + collier/harnais de contrôle du Tracker
  addPart(group, new THREE.CapsuleGeometry(0.46, 1.05, 6, 10), hide, [0, 0.92, -0.05], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.TorusGeometry(0.48, 0.085, 6, 12), harness, [0, 0.98, 0.42]);
  // Tête prognathe + double mâchoire + défenses latérales
  addPart(group, new THREE.BoxGeometry(0.56, 0.44, 0.72), hide, [0, 1.12, 0.92], null, [0.15, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.18, 0.58), hide, [0, 0.88, 1.04], null, [0.22, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.ConeGeometry(0.075, 0.42, 5), boneSpike, [side * 0.28, 1.04, 1.24], null, [1.1, 0, side * -0.35]);
    addPart(group, new THREE.SphereGeometry(0.065, 7, 6), eyeGlow, [side * 0.2, 1.22, 1.18]);
    // 4 pattes musclées + griffes
    for (const z of [-0.58, 0.54]) {
      addPart(group, new THREE.CapsuleGeometry(0.11, 0.66, 5, 7), hide, [side * 0.4, 0.44, z], null, [z > 0 ? 0.14 : -0.18, 0, 0]);
      addPart(group, new THREE.ConeGeometry(0.05, 0.24, 5), boneSpike, [side * 0.4, 0.08, z + 0.16], null, [Math.PI / 2, 0, 0]);
    }
  }
  // Hérissement iconique d'épines osseuses dorsales (Predators 2010)
  for (let row = 0; row < 5; row += 1) {
    const z = 0.48 - row * 0.28;
    addPart(group, new THREE.ConeGeometry(0.085, 0.78 - row * 0.06, 5), boneSpike, [0, 1.56 - row * 0.04, z], null, [-0.36, 0, 0]);
    for (const side of [-1, 1]) {
      addPart(group, new THREE.ConeGeometry(0.06, 0.58 - row * 0.04, 5), boneSpike, [side * 0.24, 1.38 - row * 0.03, z - 0.05], null, [-0.28, 0, side * -0.58]);
    }
  }
  addPart(group, new THREE.ConeGeometry(0.1, 0.92, 6), hide, [0, 0.88, -1.16], null, [-1.25, 0, 0]);
  group.userData.silhouette = 'hell_hound_predators';
  group.userData.combatRead = 'spined_tracker_hound';
  return group;
}

function makeFiorinaInmate(texture) {
  const group = new THREE.Group();
  const jumpsuit = makeMaterial(0x524638, texture, { roughness: 0.88, metalness: 0.06 });
  const vest = makeMaterial(0x36312d, texture, { roughness: 0.74, metalness: 0.18 });
  const skin = makeMaterial(0xa47d62, null, { roughness: 0.84, metalness: 0.04 });
  const steel = makeMaterial(0x64748b, null, { roughness: 0.36, metalness: 0.82 });
  const flame = makeMaterial(0xff7b22, null, { emissive: 0xff4800, emissiveIntensity: 1.6, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.78, 5, 8), jumpsuit, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.58, 0.34), vest, [0, 1.44, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.08, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), jumpsuit, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.18, 0.28), vest, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.62, 4, 7), jumpsuit, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Barre de fonderie + torche incendiaire Fiorina 161
  addPart(group, new THREE.CylinderGeometry(0.04, 0.045, 1.42, 7), steel, [0.46, 1.48, 0.62], null, [0.68, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.13, 8, 6), flame, [0.46, 1.98, 1.04]);
  group.userData.silhouette = 'fiorina_inmate';
  group.userData.combatRead = 'foundry_torch_brawler';
  return group;
}

function makeWeylandBiohazardCommando(texture) {
  const group = new THREE.Group();
  const suit = makeMaterial(0xd6d3c8, texture, { roughness: 0.52, metalness: 0.24 });
  const trim = makeMaterial(0xcab028, null, { roughness: 0.48, metalness: 0.2 });
  const visor = makeMaterial(0x1e293b, null, { roughness: 0.12, metalness: 0.85, emissive: 0x0f3b4c, emissiveIntensity: 0.75 });
  const steel = makeMaterial(0x334155, null, { roughness: 0.34, metalness: 0.84 });

  addPart(group, new THREE.CapsuleGeometry(0.36, 0.78, 5, 8), suit, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.74, 0.58, 0.38), trim, [0, 1.44, 0.02]);
  // Casque pressurisé scaphandre "Dog-Catcher" Weyland-Yutani (Alien³)
  addPart(group, new THREE.SphereGeometry(0.28, 12, 8), suit, [0, 2.09, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.34, 0.2, 0.16), visor, [0, 2.1, 0.24]);
  addPart(group, new THREE.BoxGeometry(0.52, 0.68, 0.28), suit, [0, 1.5, -0.3]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.105, 0.7, 4, 7), suit, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.23, 0.19, 0.28), steel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.62, 4, 7), suit, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Fusil de capture / impulsions Weyland Dog-Catcher
  addPart(group, new THREE.BoxGeometry(0.13, 0.17, 1.08), steel, [0.46, 1.32, 0.72]);
  addPart(group, new THREE.CylinderGeometry(0.04, 0.045, 0.58, 7), trim, [0.46, 1.36, 1.32], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'weyland_biohazard_commando';
  group.userData.combatRead = 'biohazard_containment_rifle';
  return group;
}

function makeNostromoCrewSurvivor(texture) {
  const group = new THREE.Group();
  const suit = makeMaterial(0xcbd5c8, texture, { roughness: 0.62, metalness: 0.16 });
  const vest = makeMaterial(0x6b5c48, texture, { roughness: 0.74, metalness: 0.22 });
  const skin = makeMaterial(0xa47d62, null, { roughness: 0.84, metalness: 0.04 });
  const steel = makeMaterial(0x475569, null, { roughness: 0.36, metalness: 0.82 });
  const flame = makeMaterial(0xf97316, null, { emissive: 0xea580c, emissiveIntensity: 1.4, roughness: 0.22 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), suit, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.36), vest, [0, 1.44, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.25, 12, 8), skin, [0, 2.08, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.58, 0.24), vest, [0, 1.48, -0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), suit, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.18, 0.28), steel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.62, 4, 7), suit, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Incinérateur artisanal Nostromo (1979) avec bouteille de carburant & flamme pilote
  addPart(group, new THREE.BoxGeometry(0.14, 0.18, 1.05), steel, [0.46, 1.32, 0.7]);
  addPart(group, new THREE.CylinderGeometry(0.08, 0.08, 0.44, 8), flame, [0.46, 1.15, 0.78]);
  addPart(group, new THREE.SphereGeometry(0.09, 8, 6), flame, [0.46, 1.34, 1.28]);
  group.userData.silhouette = 'nostromo_crew_survivor';
  group.userData.combatRead = 'nostromo_incinerator_unit';
  return group;
}

function makeCovenantColonistTrooper(texture) {
  const group = new THREE.Group();
  const fatigues = makeMaterial(0x3a4236, texture, { roughness: 0.76, metalness: 0.18 });
  const armor = makeMaterial(0x232924, texture, { roughness: 0.48, metalness: 0.52 });
  const visor = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.16 });
  const steel = makeMaterial(0x334155, null, { roughness: 0.32, metalness: 0.85 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), fatigues, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.74, 0.62, 0.38), armor, [0, 1.44, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.27, 12, 8), armor, [0, 2.09, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.34, 0.14, 0.14), visor, [0, 2.11, 0.24]);
  addPart(group, new THREE.BoxGeometry(0.5, 0.64, 0.26), armor, [0, 1.5, -0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.105, 0.7, 4, 7), fatigues, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.23, 0.18, 0.28), steel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.084, 0.62, 4, 7), fatigues, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Fusil bullpup Thales F90 USCSS Covenant
  addPart(group, new THREE.BoxGeometry(0.12, 0.17, 1.06), steel, [0.46, 1.32, 0.72]);
  addPart(group, new THREE.CylinderGeometry(0.036, 0.04, 0.56, 7), steel, [0.46, 1.36, 1.3], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'covenant_colonist_trooper';
  group.userData.combatRead = 'covenant_f90_bullpup_trooper';
  return group;
}

function makeProtomorphCovenant(texture) {
  const group = new THREE.Group();
  const fleshChitin = makeMaterial(0x161a17, texture, { roughness: 0.26, metalness: 0.44 });
  const sinew = makeMaterial(0x282d26, texture, { roughness: 0.38, metalness: 0.34 });
  const boneMat = makeMaterial(0xb4b8a8, null, { roughness: 0.42, metalness: 0.22 });
  const acidGlow = makeMaterial(0xa3e635, null, { emissive: 0x65a30d, emissiveIntensity: 0.85, roughness: 0.3 });

  addPart(group, new THREE.CapsuleGeometry(0.41, 1.18, 6, 10), fleshChitin, [0, 1.5, 0.04], null, [0.24, 0, 0]);
  // Crâne organique strié du Protomorphe (Covenant 2017) sans dôme lisse
  addPart(group, new THREE.CapsuleGeometry(0.3, 0.96, 6, 12), sinew, [0, 2.3, 0.44], null, [1.26, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.28, 0.18, 0.52), boneMat, [0, 2.02, 0.74]);
  addPart(group, new THREE.BoxGeometry(0.12, 0.08, 0.36), acidGlow, [0, 2.02, 0.98]);
  // Côtes dorsales tendues & vertèbres saillantes
  for (let i = 0; i < 4; i += 1) {
    addPart(group, new THREE.ConeGeometry(0.075, 0.56 - i * 0.04, 6), sinew, [i % 2 === 0 ? -0.16 : 0.16, 1.9 - i * 0.18, -0.32 - i * 0.04], null, [-0.72, 0, 0]);
  }
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.84, 5, 8), fleshChitin, [side * 0.48, 1.46, 0.18], null, [0.42, 0, side * 0.22]);
    addPart(group, new THREE.ConeGeometry(0.06, 0.38, 5), boneMat, [side * 0.54, 0.96, 0.44], null, [0.85, 0, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.13, 0.9, 5, 8), fleshChitin, [side * 0.26, 0.56, -0.04], null, [-0.14, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.085 - seg * 0.015, 0.105 - seg * 0.015, 0.58, 7), fleshChitin, [0, 0.96 - seg * 0.06, -0.46 - seg * 0.48], null, [Math.PI / 2.2, 0, 0]);
  }
  addPart(group, new THREE.ConeGeometry(0.14, 0.68, 4), boneMat, [0, 0.82, -2.44], null, [-Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'protomorph_covenant';
  group.userData.combatRead = 'hyper_aggressive_protomorph';
  return group;
}

function makeRenaissanceAndroidNd5(texture) {
  const group = new THREE.Group();
  const jumpsuit = makeMaterial(0x3b4d5e, texture, { roughness: 0.62, metalness: 0.24 });
  const vest = makeMaterial(0x202934, texture, { roughness: 0.48, metalness: 0.48 });
  const synthSkin = makeMaterial(0x9a7b66, null, { roughness: 0.72, metalness: 0.08 });
  const romulusChip = makeMaterial(0x38bdf8, null, { emissive: 0x0ea5e9, emissiveIntensity: 1.45, roughness: 0.16 });
  const steel = makeMaterial(0x475569, null, { roughness: 0.34, metalness: 0.82 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.78, 5, 8), jumpsuit, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.36), vest, [0, 1.44, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), synthSkin, [0, 2.08, 0.03]);
  // Puce Directrice Weyland-Yutani Romulus implantée dans la nuque
  addPart(group, new THREE.BoxGeometry(0.14, 0.12, 0.14), romulusChip, [0, 1.98, -0.2]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), jumpsuit, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.18, 0.28), steel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.62, 4, 7), jumpsuit, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // Fusil F44AA Pulse Rifle à viseur auto-track (Alien: Romulus 2024)
  addPart(group, new THREE.BoxGeometry(0.13, 0.2, 1.12), steel, [0.46, 1.32, 0.74]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.07, 0.36), romulusChip, [0.46, 1.46, 0.92]);
  group.userData.silhouette = 'renaissance_android_nd5';
  group.userData.combatRead = 'romulus_nd5_f44aa_synthetic';
  return group;
}

function makeEngineerBiomorphGuardian(texture) {
  const group = new THREE.Group();
  const obsidian = makeMaterial(0x161c24, texture, { roughness: 0.24, metalness: 0.72 });
  const ribArmor = makeMaterial(0x2d3744, texture, { roughness: 0.36, metalness: 0.56 });
  const pathogenVein = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.35, roughness: 0.18 });
  const helmMat = makeMaterial(0x64748b, null, { roughness: 0.32, metalness: 0.64 });

  // Torse massif d'Ingénieur en obsidienne vivante fracturée de veines mutagènes
  addPart(group, new THREE.CapsuleGeometry(0.62, 1.35, 6, 10), obsidian, [0, 2.05, 0]);
  addPart(group, new THREE.BoxGeometry(1.36, 1.05, 0.66), ribArmor, [0, 2.26, 0.04]);
  addPart(group, new THREE.BoxGeometry(0.95, 0.22, 0.72), pathogenVein, [0, 2.34, 0.08]);
  addPart(group, new THREE.SphereGeometry(0.36, 12, 8), helmMat, [0, 3.24, 0.06]);
  // Trompe biomécanique d'exosquelette Mala'kak
  addPart(group, new THREE.CylinderGeometry(0.1, 0.16, 0.68, 7), obsidian, [0, 2.94, 0.38], null, [0.58, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.2, 1.15, 5, 8), obsidian, [side * 0.38, 0.76, 0]);
    addPart(group, new THREE.BoxGeometry(0.42, 0.28, 0.52), ribArmor, [side * 0.38, 0.16, 0.1]);
    addPart(group, new THREE.CapsuleGeometry(0.17, 1.08, 5, 8), obsidian, [side * 0.86, 2.05, 0.12], null, [0.2, 0, side * 0.22]);
  }
  // Lance énergétique biomorphe d'obsidienne
  addPart(group, new THREE.CylinderGeometry(0.08, 0.11, 2.4, 8), obsidian, [0.88, 2.0, 0.72], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.ConeGeometry(0.16, 0.56, 6), pathogenVein, [0.88, 2.0, 2.08], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'engineer_biomorph_guardian';
  group.userData.combatRead = 'obsidian_biomorph_sentinel';
  return group;
}

function makeWeylandCombatMechT4(texture) {
  const group = new THREE.Group();
  const titanium = makeMaterial(0x4b5563, texture, { roughness: 0.36, metalness: 0.78 });
  const cautionYellow = makeMaterial(0xd97706, texture, { roughness: 0.44, metalness: 0.42 });
  const darkFrame = makeMaterial(0x1f2937, null, { roughness: 0.52, metalness: 0.72 });
  const tacticalCore = makeMaterial(0xf97316, null, { emissive: 0xea580c, emissiveIntensity: 1.35, roughness: 0.18 });

  // Châssis lourd Weyland Heavy Mech MK IV avec arceau blindé & module tactique dorsal
  addPart(group, new THREE.BoxGeometry(1.42, 1.38, 0.94), titanium, [0, 2.1, 0]);
  addPart(group, new THREE.BoxGeometry(1.52, 0.44, 1.02), cautionYellow, [0, 2.75, 0.04]);
  addPart(group, new THREE.BoxGeometry(0.76, 0.62, 0.46), tacticalCore, [0, 2.38, -0.58]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.48, 0.52), darkFrame, [0, 3.16, 0.08]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.16, 0.12), tacticalCore, [0, 3.18, 0.36]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.BoxGeometry(0.42, 1.28, 0.46), darkFrame, [side * 0.46, 0.8, 0]);
    addPart(group, new THREE.BoxGeometry(0.56, 0.28, 0.76), titanium, [side * 0.46, 0.16, 0.14]);
    addPart(group, new THREE.BoxGeometry(0.34, 1.1, 0.36), cautionYellow, [side * 0.98, 2.08, 0.12]);
  }
  // Canon rotatif d'assaut sur bras droit + pince hydraulique gauche
  addPart(group, new THREE.CylinderGeometry(0.14, 0.16, 1.55, 8), darkFrame, [0.98, 1.88, 0.92], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.32, 0.36, 0.92), titanium, [-0.98, 1.88, 0.68]);
  group.userData.silhouette = 'weyland_combat_mech_t4';
  group.userData.combatRead = 'weyland_heavy_mech_mk4';
  return group;
}

function makeHadleysColonialMarine(texture) {
  const group = new THREE.Group();
  const armorM3 = makeMaterial(0x3f4e38, texture, { roughness: 0.56, metalness: 0.34 });
  const camo = makeMaterial(0x525d46, texture, { roughness: 0.78, metalness: 0.12 });
  const skin = makeMaterial(0xa87c60, null, { roughness: 0.84, metalness: 0.04 });
  const steel = makeMaterial(0x334155, null, { roughness: 0.32, metalness: 0.85 });
  const lamp = makeMaterial(0xfef08a, null, { emissive: 0xfacc15, emissiveIntensity: 1.2, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), camo, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.76, 0.64, 0.4), armorM3, [0, 1.44, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.25, 12, 8), skin, [0, 2.08, 0.03]);
  // Casque M10 USCM avec caméra tactique latérale + lampe d'épaule
  addPart(group, new THREE.SphereGeometry(0.29, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), armorM3, [0, 2.13, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.14, 0.14, 0.24), lamp, [-0.42, 1.78, 0.16]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.105, 0.7, 4, 7), camo, [side * 0.19, 0.46, 0], null, [0, 0, side * 0.05]);
    addPart(group, new THREE.BoxGeometry(0.23, 0.18, 0.28), steel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.084, 0.62, 4, 7), camo, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.22]);
  }
  // M41A Pulse Rifle avec lance-grenades sous-canon 30mm
  addPart(group, new THREE.BoxGeometry(0.14, 0.22, 1.08), armorM3, [0.46, 1.32, 0.72]);
  addPart(group, new THREE.CylinderGeometry(0.045, 0.045, 0.56, 7), steel, [0.46, 1.24, 1.24], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'hadleys_colonial_marine';
  group.userData.combatRead = 'uscm_m41a_pulse_rifle_marine';
  return group;
}

function makeProdigyHybridSynthetic(texture) {
  const group = new THREE.Group();
  const ceramicWhite = makeMaterial(0xdbe7e5, texture, { roughness: 0.34, metalness: 0.32 });
  const prodigyTeal = makeMaterial(0x0f766e, texture, { roughness: 0.44, metalness: 0.42 });
  const synthSkin = makeMaterial(0xd6b5a0, null, { roughness: 0.68, metalness: 0.06 });
  const neuralHalo = makeMaterial(0x10b981, null, { emissive: 0x059669, emissiveIntensity: 1.5, roughness: 0.16 });
  const steel = makeMaterial(0x334155, null, { roughness: 0.32, metalness: 0.8 });

  addPart(group, new THREE.CapsuleGeometry(0.32, 0.74, 5, 8), ceramicWhite, [0, 1.24, 0]);
  addPart(group, new THREE.BoxGeometry(0.66, 0.54, 0.34), prodigyTeal, [0, 1.38, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), synthSkin, [0, 2.0, 0.03]);
  // Module de conscience émancipée Prodigy à la base du crâne
  addPart(group, new THREE.TorusGeometry(0.18, 0.035, 6, 12), neuralHalo, [0, 1.9, -0.14], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.092, 0.66, 4, 7), ceramicWhite, [side * 0.18, 0.44, 0], null, [0, 0, side * 0.04]);
    addPart(group, new THREE.BoxGeometry(0.2, 0.16, 0.26), steel, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.078, 0.58, 4, 7), ceramicWhite, [side * 0.42, 1.26, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil à arc hybride Prodigy Corp
  addPart(group, new THREE.BoxGeometry(0.12, 0.18, 1.06), ceramicWhite, [0.42, 1.26, 0.72]);
  addPart(group, new THREE.BoxGeometry(0.05, 0.07, 0.52), neuralHalo, [0.42, 1.38, 0.92]);
  group.userData.silhouette = 'prodigy_hybrid_synthetic';
  group.userData.combatRead = 'prodigy_neverland_hybrid_arc_rifle';
  return group;
}

function makeDutchCyborgHunter(texture) {
  const group = new THREE.Group();
  const fatigues = makeMaterial(0x3a4a38, texture, { roughness: 0.72, metalness: 0.18 });
  const chestPlate = makeMaterial(0x475569, texture, { roughness: 0.42, metalness: 0.72 });
  const skin = makeMaterial(0xb48466, null, { roughness: 0.8, metalness: 0.04 });
  const chromeArm = makeMaterial(0x94a3b8, null, { roughness: 0.24, metalness: 0.9 });
  const pistonGlow = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.35, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.39, 0.86, 5, 8), fatigues, [0, 1.38, 0]);
  addPart(group, new THREE.BoxGeometry(0.84, 0.68, 0.44), chestPlate, [0, 1.54, 0.04]);
  addPart(group, new THREE.SphereGeometry(0.26, 12, 8), skin, [0, 2.22, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.115, 0.76, 4, 7), fatigues, [side * 0.22, 0.5, 0]);
    addPart(group, new THREE.BoxGeometry(0.25, 0.2, 0.32), chestPlate, [side * 0.22, 0.12, 0.08]);
  }
  // Bras gauche organique
  addPart(group, new THREE.CapsuleGeometry(0.096, 0.66, 4, 7), skin, [-0.52, 1.4, 0.08], null, [0.16, 0, -0.22]);
  // Bras droit cybernétique surdimensionné à piston haute pression & canon-lame AVP 1994
  addPart(group, new THREE.CylinderGeometry(0.18, 0.16, 0.92, 8), chromeArm, [0.56, 1.4, 0.24], null, [0.48, 0, 0.18]);
  addPart(group, new THREE.BoxGeometry(0.24, 0.26, 1.15), chromeArm, [0.58, 1.32, 0.88]);
  addPart(group, new THREE.CylinderGeometry(0.06, 0.06, 0.66, 7), pistonGlow, [0.58, 1.48, 0.82], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'dutch_cyborg_hunter';
  group.userData.combatRead = 'dutch_avp94_cybernetic_piston_arm';
  return group;
}

function makeZulaHendricksMarine(texture) {
  const group = new THREE.Group();
  const rigArmor = makeMaterial(0x2d3a3c, texture, { roughness: 0.46, metalness: 0.56 });
  const fiberSuit = makeMaterial(0x1e252a, texture, { roughness: 0.68, metalness: 0.22 });
  const skin = makeMaterial(0x7c533c, null, { roughness: 0.82, metalness: 0.04 });
  const neuralSpine = makeMaterial(0xf59e0b, null, { emissive: 0xd97706, emissiveIntensity: 1.35, roughness: 0.2 });
  const steel = makeMaterial(0x475569, null, { roughness: 0.34, metalness: 0.82 });

  addPart(group, new THREE.CapsuleGeometry(0.33, 0.74, 5, 8), fiberSuit, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.36), rigArmor, [0, 1.4, 0.02]);
  // Harnais neural exosquelettique dorsal Davis 01
  addPart(group, new THREE.BoxGeometry(0.24, 0.88, 0.22), neuralSpine, [0, 1.48, -0.28]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 2.02, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.68, 4, 7), fiberSuit, [side * 0.18, 0.45, 0]);
    addPart(group, new THREE.BoxGeometry(0.21, 0.16, 0.26), steel, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.08, 0.6, 4, 7), rigArmor, [side * 0.44, 1.28, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Carabine à impulsions Davis 01
  addPart(group, new THREE.BoxGeometry(0.12, 0.18, 1.06), steel, [0.44, 1.28, 0.72]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.06, 0.4), neuralSpine, [0.44, 1.4, 0.9]);
  group.userData.silhouette = 'zula_hendricks_marine';
  group.userData.combatRead = 'zula_davis01_neural_harness';
  return group;
}

function makeRoyalGuardCarrier(texture) {
  const group = new THREE.Group();
  const royalChitin = makeMaterial(0x1a1922, texture, { roughness: 0.22, metalness: 0.58 });
  const goldRidge = makeMaterial(0x8c6d28, texture, { roughness: 0.32, metalness: 0.62 });
  const podGlow = makeMaterial(0xeab308, null, { emissive: 0xca8a04, emissiveIntensity: 1.15, roughness: 0.24 });

  addPart(group, new THREE.CapsuleGeometry(0.5, 1.38, 6, 10), royalChitin, [0, 1.72, 0.04], null, [0.22, 0, 0]);
  // Crête couronnée lourde de Porteur Royal
  addPart(group, new THREE.BoxGeometry(0.56, 0.22, 1.28), goldRidge, [0, 2.75, 0.22], null, [0.45, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.32, 0.92, 6, 10), royalChitin, [0, 2.48, 0.48], null, [1.22, 0, 0]);
  // 4 cocons-facehuggers dorsaux transportés par le Carrier
  for (let i = 0; i < 4; i += 1) {
    const sx = i % 2 === 0 ? -0.34 : 0.34;
    const sy = 2.08 - Math.floor(i / 2) * 0.44;
    addPart(group, new THREE.SphereGeometry(0.22, 8, 6), podGlow, [sx, sy, -0.42]);
  }
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.14, 0.96, 5, 8), royalChitin, [side * 0.58, 1.66, 0.2], null, [0.42, 0, side * 0.24]);
    addPart(group, new THREE.CapsuleGeometry(0.16, 1.04, 5, 8), royalChitin, [side * 0.32, 0.64, -0.04], null, [-0.14, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.11 - seg * 0.016, 0.13 - seg * 0.016, 0.66, 7), royalChitin, [0, 1.12 - seg * 0.08, -0.52 - seg * 0.54], null, [Math.PI / 2.2, 0, 0]);
  }
  addPart(group, new THREE.ConeGeometry(0.18, 0.78, 4), goldRidge, [0, 0.92, -2.74], null, [-Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'royal_guard_carrier';
  group.userData.combatRead = 'queen_mother_royal_carrier';
  return group;
}

function makeXenoSpitter(texture) {
  const group = new THREE.Group();
  const darkChitin = makeMaterial(0x141d17, texture, { roughness: 0.24, metalness: 0.5 });
  const acidSac = makeMaterial(0x84cc16, null, { emissive: 0x65a30d, emissiveIntensity: 1.5, roughness: 0.22 });

  addPart(group, new THREE.CapsuleGeometry(0.38, 1.12, 6, 10), darkChitin, [0, 1.48, 0.04], null, [0.28, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.28, 0.92, 6, 10), darkChitin, [0, 2.26, 0.44], null, [1.26, 0, 0]);
  // Poches d'acide bioluminescentes sur les joues & le cou (Spitter)
  for (const side of [-1, 1]) {
    addPart(group, new THREE.SphereGeometry(0.2, 8, 6), acidSac, [side * 0.26, 2.08, 0.56]);
    addPart(group, new THREE.SphereGeometry(0.18, 8, 6), acidSac, [side * 0.24, 1.82, -0.28]);
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.82, 5, 8), darkChitin, [side * 0.46, 1.44, 0.16], null, [0.42, 0, side * 0.22]);
    addPart(group, new THREE.CapsuleGeometry(0.12, 0.88, 5, 8), darkChitin, [side * 0.24, 0.54, -0.04], null, [-0.14, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.08 - seg * 0.014, 0.1 - seg * 0.014, 0.56, 7), darkChitin, [0, 0.94 - seg * 0.06, -0.44 - seg * 0.46], null, [Math.PI / 2.2, 0, 0]);
  }
  addPart(group, new THREE.ConeGeometry(0.13, 0.62, 4), acidSac, [0, 0.8, -2.35], null, [-Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'xeno_spitter';
  group.userData.combatRead = 'acid_spitter_xenomorph';
  return group;
}

function makeXenoRavager(texture) {
  const group = new THREE.Group();
  const heavyChitin = makeMaterial(0x181720, texture, { roughness: 0.22, metalness: 0.6 });
  const bladeBone = makeMaterial(0xc8c2b0, null, { roughness: 0.34, metalness: 0.48 });

  addPart(group, new THREE.CapsuleGeometry(0.56, 1.48, 6, 10), heavyChitin, [0, 1.95, 0.06], null, [0.22, 0, 0]);
  // Crête élargie blindée de Ravageur
  addPart(group, new THREE.BoxGeometry(0.68, 0.24, 1.42), heavyChitin, [0, 3.02, 0.24], null, [0.44, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.36, 0.98, 6, 10), heavyChitin, [0, 2.74, 0.54], null, [1.22, 0, 0]);
  // Grandes faux chitiniques antérieures de 1,2 m remplaçant les avant-bras
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.18, 0.92, 5, 8), heavyChitin, [side * 0.68, 2.0, 0.24], null, [0.36, 0, side * 0.2]);
    addPart(group, new THREE.BoxGeometry(0.12, 0.34, 1.65), bladeBone, [side * 0.78, 1.48, 1.15], null, [0.22, 0, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.2, 1.18, 5, 8), heavyChitin, [side * 0.36, 0.74, -0.04], null, [-0.12, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.13 - seg * 0.02, 0.16 - seg * 0.02, 0.74, 7), heavyChitin, [0, 1.24 - seg * 0.08, -0.58 - seg * 0.62], null, [Math.PI / 2.2, 0, 0]);
  }
  addPart(group, new THREE.ConeGeometry(0.22, 0.92, 4), bladeBone, [0, 1.0, -3.1], null, [-Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'xeno_ravager';
  group.userData.combatRead = 'ravager_anterior_scythe_blades';
  return group;
}

function makeXenoBoiler(texture) {
  const group = new THREE.Group();
  const charredFlesh = makeMaterial(0x28211b, texture, { roughness: 0.48, metalness: 0.22 });
  const pustuleGlow = makeMaterial(0xfacc15, null, { emissive: 0xeab308, emissiveIntensity: 1.55, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.45, 1.18, 6, 10), charredFlesh, [0, 1.56, 0.06], null, [0.32, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.32, 0.88, 6, 10), charredFlesh, [0, 2.32, 0.48], null, [1.2, 0, 0]);
  // Pustules acides bioluminescentes sur le crâne et le thorax (Boiler)
  for (const [x, y, z, r] of [[0, 2.48, 0.62, 0.26], [-0.26, 2.26, 0.42, 0.19], [0.26, 2.26, 0.42, 0.19], [0, 1.72, 0.44, 0.28], [-0.28, 1.66, -0.26, 0.22], [0.28, 1.66, -0.26, 0.22]]) {
    addPart(group, new THREE.SphereGeometry(r, 8, 6), pustuleGlow, [x, y, z]);
  }
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.84, 5, 8), charredFlesh, [side * 0.5, 1.48, 0.18], null, [0.44, 0, side * 0.24]);
    addPart(group, new THREE.CapsuleGeometry(0.13, 0.9, 5, 8), charredFlesh, [side * 0.26, 0.56, -0.04], null, [-0.14, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.085 - seg * 0.015, 0.105 - seg * 0.015, 0.56, 7), charredFlesh, [0, 0.98 - seg * 0.06, -0.46 - seg * 0.46], null, [Math.PI / 2.2, 0, 0]);
  }
  group.userData.silhouette = 'xeno_boiler';
  group.userData.combatRead = 'volatile_bioluminescent_boiler';
  return group;
}

function makeXenoborgCyborg(texture) {
  const group = new THREE.Group();
  const chromePlating = makeMaterial(0x64748b, texture, { roughness: 0.26, metalness: 0.88 });
  const darkChitin = makeMaterial(0x161b22, null, { roughness: 0.28, metalness: 0.54 });
  const laserRed = makeMaterial(0xef4444, null, { emissive: 0xdc2626, emissiveIntensity: 1.6, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.46, 1.24, 6, 10), darkChitin, [0, 1.62, 0.04], null, [0.22, 0, 0]);
  // Plaques de blindage cybernétique sur le thorax et le dôme crânien
  addPart(group, new THREE.BoxGeometry(0.96, 0.86, 0.66), chromePlating, [0, 1.82, 0.08]);
  addPart(group, new THREE.CapsuleGeometry(0.32, 0.96, 6, 10), chromePlating, [0, 2.48, 0.44], null, [1.22, 0, 0]);
  // Œil-laser rouge cybernétique intégré & double canon plasma dorsal (AVP Xenoborg)
  addPart(group, new THREE.SphereGeometry(0.14, 8, 6), laserRed, [0, 2.44, 0.96]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.11, 0.13, 1.25, 8), chromePlating, [side * 0.56, 2.38, 0.22], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.SphereGeometry(0.1, 8, 6), laserRed, [side * 0.56, 2.38, 0.88]);
    addPart(group, new THREE.CapsuleGeometry(0.13, 0.88, 5, 8), chromePlating, [side * 0.54, 1.56, 0.18], null, [0.38, 0, side * 0.22]);
    addPart(group, new THREE.CapsuleGeometry(0.15, 0.96, 5, 8), darkChitin, [side * 0.28, 0.6, -0.04], null, [-0.12, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.1 - seg * 0.015, 0.12 - seg * 0.015, 0.6, 7), chromePlating, [0, 1.04 - seg * 0.06, -0.48 - seg * 0.5], null, [Math.PI / 2.2, 0, 0]);
  }
  group.userData.silhouette = 'xenoborg_cyborg';
  group.userData.combatRead = 'cybernetic_laser_xenoborg';
  return group;
}

function makeXenoLurker(texture) {
  const group = new THREE.Group();
  const stealthChitin = makeMaterial(0x13171d, texture, { roughness: 0.24, metalness: 0.56 });
  const domeTranslucent = makeMaterial(0x1f2a33, null, { roughness: 0.14, metalness: 0.65 });
  const claws = makeMaterial(0xcbd5e1, null, { roughness: 0.3, metalness: 0.78 });

  // Posture basse d'embuscade de Traqueur Lurker (Aliens: Colonial Marines / Fireteam Elite)
  addPart(group, new THREE.CapsuleGeometry(0.36, 1.18, 6, 10), stealthChitin, [0, 1.24, 0.1], null, [0.68, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.24, 0.92, 6, 10), domeTranslucent, [0, 1.72, 0.72], null, [1.34, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.038, 0.075, 0.74, 6), stealthChitin, [side * 0.22, 1.68, -0.18], null, [0.76, 0, side * 0.28]);
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.96, 5, 8), stealthChitin, [side * 0.42, 0.94, 0.44], null, [0.62, 0, side * 0.24]);
    addPart(group, new THREE.ConeGeometry(0.055, 0.42, 6), claws, [side * 0.48, 0.46, 0.88], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.92, 5, 8), stealthChitin, [side * 0.28, 0.52, -0.34], null, [-0.28, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.07 - seg * 0.014, 0.09 - seg * 0.014, 0.58, 7), stealthChitin, [0, 1.02 - seg * 0.05, -0.52 - seg * 0.48], null, [Math.PI / 2.15, 0, 0]);
  }
  group.userData.silhouette = 'xeno_lurker';
  group.userData.combatRead = 'ambush_stalker_lurker';
  return group;
}

function makeXenoProwler(texture) {
  const group = new THREE.Group();
  const crimsonChitin = makeMaterial(0x5f1821, texture, { roughness: 0.28, metalness: 0.5 });
  const ridgeBone = makeMaterial(0x991b1b, null, { roughness: 0.34, metalness: 0.44 });
  const claws = makeMaterial(0xd6d3d1, null, { roughness: 0.3, metalness: 0.76 });

  // Carapace striée rouge-carmin et crête frontale nervurée du Prowler (Fireteam Elite)
  addPart(group, new THREE.CapsuleGeometry(0.4, 1.16, 6, 10), crimsonChitin, [0, 1.36, 0.08], null, [0.54, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.28, 0.96, 6, 10), ridgeBone, [0, 1.9, 0.64], null, [1.28, 0, 0]);
  for (let crest = 0; crest < 4; crest += 1) {
    addPart(group, new THREE.BoxGeometry(0.09, 0.22, 0.22), ridgeBone, [0, 2.08 - crest * 0.06, 0.44 - crest * 0.22], null, [0.4, 0, 0]);
  }
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.045, 0.085, 0.88, 6), ridgeBone, [side * 0.26, 1.82, -0.18], null, [0.7, 0, side * 0.26]);
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.96, 5, 8), crimsonChitin, [side * 0.48, 1.1, 0.38], null, [0.58, 0, side * 0.26]);
    addPart(group, new THREE.ConeGeometry(0.065, 0.48, 6), claws, [side * 0.56, 0.62, 0.82], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.12, 0.96, 5, 8), crimsonChitin, [side * 0.3, 0.56, -0.26], null, [-0.22, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.08 - seg * 0.014, 0.1 - seg * 0.014, 0.58, 7), crimsonChitin, [0, 1.04 - seg * 0.06, -0.48 - seg * 0.48], null, [Math.PI / 2.2, 0, 0]);
  }
  group.userData.silhouette = 'xeno_prowler';
  group.userData.combatRead = 'crimson_pounce_prowler';
  return group;
}

function makeXenoExploder(texture) {
  const group = new THREE.Group();
  const darkChitin = makeMaterial(0x1f2720, texture, { roughness: 0.42, metalness: 0.34 });
  const acidSac = makeMaterial(0xa3e635, null, { emissive: 0x65a30d, emissiveIntensity: 1.55, roughness: 0.22 });

  // Sacs acides vert-citron gonflés sous pression du Burster / Exploder
  addPart(group, new THREE.CapsuleGeometry(0.42, 1.1, 6, 10), darkChitin, [0, 1.4, 0.06], null, [0.36, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.56, 10, 8), acidSac, [0, 1.72, -0.24], [1.08, 0.94, 1.18]);
  addPart(group, new THREE.SphereGeometry(0.36, 8, 6), acidSac, [0, 1.32, 0.32], [1.0, 0.85, 0.95]);
  addPart(group, new THREE.CapsuleGeometry(0.24, 0.86, 6, 10), darkChitin, [0, 2.02, 0.56], null, [1.26, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.SphereGeometry(0.28, 8, 6), acidSac, [side * 0.44, 1.78, -0.14]);
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.84, 5, 8), darkChitin, [side * 0.46, 1.24, 0.22], null, [0.42, 0, side * 0.22]);
    addPart(group, new THREE.CapsuleGeometry(0.12, 0.92, 5, 8), darkChitin, [side * 0.28, 0.54, -0.06], null, [-0.14, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.08 - seg * 0.015, 0.1 - seg * 0.015, 0.54, 7), darkChitin, [0, 0.96 - seg * 0.05, -0.48 - seg * 0.44], null, [Math.PI / 2.2, 0, 0]);
  }
  group.userData.silhouette = 'xeno_exploder';
  group.userData.combatRead = 'volatile_acid_exploder';
  return group;
}

function makeXenoKSeriesYellow(texture) {
  const group = new THREE.Group();
  const yellowChitin = makeMaterial(0xca8a04, texture, { roughness: 0.3, metalness: 0.48 });
  const ochreRidge = makeMaterial(0x854d0e, null, { roughness: 0.38, metalness: 0.42 });
  const fangs = makeMaterial(0xe5e7eb, null, { roughness: 0.26, metalness: 0.82 });

  // Souche K-Series jaune-ocre blindée (Alien_base — K-Series Yellow Xenomorph)
  addPart(group, new THREE.CapsuleGeometry(0.45, 1.26, 6, 10), yellowChitin, [0, 1.56, 0.04], null, [0.24, 0, 0]);
  addPart(group, new THREE.CapsuleGeometry(0.31, 1.02, 6, 10), ochreRidge, [0, 2.24, 0.48], null, [1.18, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.86, 0.72, 0.58), ochreRidge, [0, 1.72, 0.08]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CylinderGeometry(0.055, 0.105, 1.02, 6), yellowChitin, [side * 0.3, 2.1, -0.2], null, [0.64, 0, side * 0.24]);
    addPart(group, new THREE.CapsuleGeometry(0.125, 0.96, 5, 8), yellowChitin, [side * 0.54, 1.48, 0.24], null, [0.42, 0, side * 0.24]);
    addPart(group, new THREE.ConeGeometry(0.06, 0.42, 6), fangs, [side * 0.62, 1.0, 0.64], null, [Math.PI / 2, 0, 0]);
    addPart(group, new THREE.CapsuleGeometry(0.145, 0.98, 5, 8), yellowChitin, [side * 0.3, 0.58, -0.06], null, [-0.14, 0, 0]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.095 - seg * 0.016, 0.115 - seg * 0.016, 0.6, 7), yellowChitin, [0, 1.06 - seg * 0.06, -0.48 - seg * 0.48], null, [Math.PI / 2.2, 0, 0]);
  }
  group.userData.silhouette = 'xeno_k_series_yellow';
  group.userData.combatRead = 'k_series_yellow_warrior';
  return group;
}

function makeAlexaLexWoodsHunter(texture) {
  const group = new THREE.Group();
  const parka = makeMaterial(0x7c2d12, null, { roughness: 0.86, metalness: 0.05 });
  const polarPants = makeMaterial(0x272e35, null, { roughness: 0.82, metalness: 0.08 });
  const skin = makeMaterial(0x704834, null, { roughness: 0.78, metalness: 0.04 });
  const xenoShell = makeMaterial(0x1b2422, texture, { roughness: 0.24, metalness: 0.56 });
  const acidMark = makeMaterial(0xa3e635, null, { emissive: 0x65a30d, emissiveIntensity: 1.1, roughness: 0.28 });

  addPart(group, new THREE.CapsuleGeometry(0.32, 0.72, 5, 8), parka, [0, 1.24, 0]);
  addPart(group, new THREE.BoxGeometry(0.66, 0.52, 0.38), parka, [0, 1.38, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 1.98, 0.03]);
  // Marque clanique de Scar sur la joue
  addPart(group, new THREE.BoxGeometry(0.06, 0.14, 0.05), acidMark, [0.11, 1.96, 0.23]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.092, 0.66, 4, 7), polarPants, [side * 0.18, 0.44, 0]);
    addPart(group, new THREE.BoxGeometry(0.2, 0.16, 0.26), polarPants, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.078, 0.58, 4, 7), parka, [side * 0.42, 1.26, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Bouclier en crâne Xénomorphe (bras gauche) & lance caudale barbelée (bras droit) — AVP 2004
  addPart(group, new THREE.SphereGeometry(0.34, 10, 8), xenoShell, [-0.56, 1.26, 0.44], [0.55, 1.15, 0.7]);
  addPart(group, new THREE.CylinderGeometry(0.045, 0.055, 2.35, 7), xenoShell, [0.46, 1.28, 0.66], null, [Math.PI / 2.2, 0, 0]);
  addPart(group, new THREE.ConeGeometry(0.11, 0.48, 6), xenoShell, [0.46, 1.48, 1.84], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'alexa_lex_woods_hunter';
  group.userData.combatRead = 'lex_woods_xeno_spear_and_shield';
  return group;
}

function makeBorgiaCyberSamurai(texture) {
  const group = new THREE.Group();
  const cyberPlate = makeMaterial(0x1e2430, texture, { roughness: 0.28, metalness: 0.86 });
  const crimsonTrim = makeMaterial(0x881337, null, { roughness: 0.44, metalness: 0.5 });
  const neonPlasma = makeMaterial(0xe879f9, null, { emissive: 0xd946ef, emissiveIntensity: 1.55, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), cyberPlate, [0, 1.28, 0]);
  addPart(group, new THREE.BoxGeometry(0.76, 0.64, 0.42), cyberPlate, [0, 1.44, 0.04]);
  addPart(group, new THREE.BoxGeometry(0.84, 0.16, 0.46), crimsonTrim, [0, 1.12, 0.04]);
  addPart(group, new THREE.SphereGeometry(0.25, 12, 8), cyberPlate, [0, 2.04, 0.03]);
  // Casque Oni cybernétique à cornes & visière néon Borgia
  addPart(group, new THREE.BoxGeometry(0.34, 0.08, 0.08), neonPlasma, [0, 2.06, 0.25]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.ConeGeometry(0.05, 0.34, 5), crimsonTrim, [side * 0.2, 2.28, 0.12], null, [0.15, 0, side * -0.45]);
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.7, 4, 7), cyberPlate, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), crimsonTrim, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.62, 4, 7), cyberPlate, [side * 0.46, 1.3, 0.08], null, [0.22, 0, side * 0.22]);
  }
  // Katana plasma Borgia Industries
  addPart(group, new THREE.BoxGeometry(0.05, 0.12, 1.58), neonPlasma, [0.5, 1.24, 0.88], null, [0.12, -0.14, 0]);
  group.userData.silhouette = 'borgia_cyber_samurai';
  group.userData.combatRead = 'borgia_plasma_katana_samurai';
  return group;
}

function makeGalgoHelderMercenary(texture) {
  const group = new THREE.Group();
  const smugglerCoat = makeMaterial(0x3b444b, texture, { roughness: 0.7, metalness: 0.22 });
  const armorVest = makeMaterial(0x273038, texture, { roughness: 0.44, metalness: 0.64 });
  const skin = makeMaterial(0xb48668, null, { roughness: 0.78, metalness: 0.04 });
  const visorOrange = makeMaterial(0xf59e0b, null, { emissive: 0xb45309, emissiveIntensity: 1.1, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.76, 5, 8), smugglerCoat, [0, 1.28, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.38), armorVest, [0, 1.42, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.52, 0.24), armorVest, [0, 1.44, -0.28]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.04, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.28, 0.09, 0.08), visorOrange, [0, 2.06, 0.23]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.098, 0.7, 4, 7), smugglerCoat, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), armorVest, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.6, 4, 7), smugglerCoat, [side * 0.44, 1.3, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Carabine à impulsions de contrebandier de Tartarus
  addPart(group, new THREE.BoxGeometry(0.13, 0.18, 1.12), armorVest, [0.44, 1.28, 0.72]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.06, 0.36), visorOrange, [0.44, 1.4, 0.94]);
  group.userData.silhouette = 'galgo_helder_mercenary';
  group.userData.combatRead = 'tartarus_smuggler_pulse_carbine';
  return group;
}

function makeCorriganLetheMiner(texture) {
  const group = new THREE.Group();
  const hazmatOrange = makeMaterial(0xea580c, texture, { roughness: 0.62, metalness: 0.18 });
  const darkHarness = makeMaterial(0x272e36, null, { roughness: 0.48, metalness: 0.66 });
  const lampGlow = makeMaterial(0xfef08a, null, { emissive: 0xeab308, emissiveIntensity: 1.5, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.74, 5, 8), hazmatOrange, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.56, 0.42), darkHarness, [0, 1.4, 0.02]);
  addPart(group, new THREE.CylinderGeometry(0.18, 0.2, 0.66, 8), darkHarness, [0, 1.42, -0.32]);
  addPart(group, new THREE.SphereGeometry(0.26, 12, 8), hazmatOrange, [0, 2.02, 0.03]);
  addPart(group, new THREE.SphereGeometry(0.09, 8, 6), lampGlow, [0, 2.16, 0.24]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.68, 4, 7), hazmatOrange, [side * 0.19, 0.45, 0]);
    addPart(group, new THREE.BoxGeometry(0.23, 0.18, 0.28), darkHarness, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.085, 0.6, 4, 7), hazmatOrange, [side * 0.45, 1.28, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Chalumeau / Riveteuse lourde industrielle de Dead Hills (Lethe)
  addPart(group, new THREE.BoxGeometry(0.16, 0.22, 1.04), darkHarness, [0.46, 1.26, 0.7]);
  addPart(group, new THREE.SphereGeometry(0.09, 8, 6), lampGlow, [0.46, 1.26, 1.24]);
  group.userData.silhouette = 'corrigan_lethe_miner';
  group.userData.combatRead = 'lethe_hazmat_miner_welder';
  return group;
}

function makeDwayneHicksCorporal(texture) {
  const group = new THREE.Group();
  const oliveArmor = makeMaterial(0x3f4e37, texture, { roughness: 0.54, metalness: 0.36 });
  const camoFatigues = makeMaterial(0x303b2a, null, { roughness: 0.84, metalness: 0.06 });
  const skin = makeMaterial(0xb48668, null, { roughness: 0.78, metalness: 0.04 });
  const gunSteel = makeMaterial(0x272f38, null, { roughness: 0.34, metalness: 0.82 });
  const heartLock = makeMaterial(0xef4444, null, { emissive: 0x991b1b, emissiveIntensity: 0.8, roughness: 0.32 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.76, 5, 8), camoFatigues, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.58, 0.38), oliveArmor, [0, 1.42, 0.02]);
  // Fusil à pompe Ithaca 37 rangé en bandoulière dans le dos ("for close encounters")
  addPart(group, new THREE.CylinderGeometry(0.045, 0.055, 0.92, 7), gunSteel, [-0.14, 1.48, -0.26], null, [0, 0, -0.52]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.04, 0.03]);
  // Casque USCM M10 avec emblème cœur/cadenas de Hicks
  addPart(group, new THREE.CylinderGeometry(0.29, 0.31, 0.22, 10), oliveArmor, [0, 2.18, 0]);
  addPart(group, new THREE.BoxGeometry(0.09, 0.09, 0.04), heartLock, [0.12, 2.18, 0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.098, 0.7, 4, 7), camoFatigues, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), gunSteel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.6, 4, 7), oliveArmor, [side * 0.44, 1.3, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil à impulsions M41A USCM
  addPart(group, new THREE.BoxGeometry(0.13, 0.19, 1.1), oliveArmor, [0.44, 1.28, 0.72]);
  addPart(group, new THREE.CylinderGeometry(0.035, 0.035, 0.45, 7), gunSteel, [0.44, 1.24, 1.36], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'dwayne_hicks_corporal';
  group.userData.combatRead = 'uscm_hicks_m41a_and_ithaca37';
  return group;
}

function makeOliviaHerreraMarine(texture) {
  const group = new THREE.Group();
  const tacticalSlate = makeMaterial(0x334155, texture, { roughness: 0.46, metalness: 0.56 });
  const underSuit = makeMaterial(0x1e293b, null, { roughness: 0.74, metalness: 0.18 });
  const skin = makeMaterial(0x9c6e52, null, { roughness: 0.8, metalness: 0.04 });
  const hudCyan = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.4, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.33, 0.74, 5, 8), underSuit, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.38), tacticalSlate, [0, 1.42, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.44, 0.5, 0.22), tacticalSlate, [0, 1.44, -0.28]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 2.02, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.28, 0.09, 0.08), hudCyan, [0, 2.05, 0.22]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.68, 4, 7), underSuit, [side * 0.18, 0.45, 0]);
    addPart(group, new THREE.BoxGeometry(0.21, 0.16, 0.26), tacticalSlate, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.08, 0.6, 4, 7), tacticalSlate, [side * 0.43, 1.28, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil à impulsions lourd UAS Endeavor (2202)
  addPart(group, new THREE.BoxGeometry(0.14, 0.2, 1.14), tacticalSlate, [0.44, 1.28, 0.74]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.07, 0.42), hudCyan, [0.44, 1.42, 0.94]);
  group.userData.silhouette = 'olivia_herrera_marine';
  group.userData.combatRead = 'endeavor_fireteam_leader_pulse_rifle';
  return group;
}

function makeXenoRhinoCrusher(texture) {
  const group = new THREE.Group();
  const rhinoArmor = makeMaterial(0x282321, texture, { roughness: 0.38, metalness: 0.44 });
  const darkChitin = makeMaterial(0x14171a, null, { roughness: 0.26, metalness: 0.58 });
  const hornBone = makeMaterial(0xb8ad97, null, { roughness: 0.42, metalness: 0.24 });

  // Corps massif de Concasseur Rhinocéros blindé + bouclier crânien bélier en V
  addPart(group, new THREE.CapsuleGeometry(0.64, 1.56, 6, 10), rhinoArmor, [0, 1.52, 0], null, [1.22, 0, 0]);
  addPart(group, new THREE.BoxGeometry(1.52, 0.88, 1.24), rhinoArmor, [0, 1.88, 1.18], null, [0.35, 0, 0]);
  // Corne-bélier frontale de Xénomorphe Rhinocéros
  addPart(group, new THREE.ConeGeometry(0.24, 1.15, 6), hornBone, [0, 2.22, 1.88], null, [0.85, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.ConeGeometry(0.18, 0.92, 6), hornBone, [side * 0.56, 2.1, 1.58], null, [0.7, 0, side * -0.35]);
    addPart(group, new THREE.CylinderGeometry(0.09, 0.14, 1.18, 6), darkChitin, [side * 0.44, 2.18, -0.35], null, [0.64, 0, side * 0.26]);
    addPart(group, new THREE.CapsuleGeometry(0.19, 1.05, 5, 8), darkChitin, [side * 0.68, 0.72, 0.62], null, [-0.12, 0, side * 0.14]);
    addPart(group, new THREE.CapsuleGeometry(0.2, 1.08, 5, 8), darkChitin, [side * 0.62, 0.74, -0.68], null, [0.16, 0, side * 0.12]);
  }
  for (let seg = 0; seg < 4; seg += 1) {
    addPart(group, new THREE.CylinderGeometry(0.14 - seg * 0.022, 0.18 - seg * 0.022, 0.72, 7), rhinoArmor, [0, 1.38 - seg * 0.08, -1.06 - seg * 0.62], null, [Math.PI / 2.15, 0, 0]);
  }
  group.userData.silhouette = 'xeno_rhino_crusher';
  group.userData.combatRead = 'armored_rhino_crusher_ram';
  return group;
}

function makeCelticYoungBlood(texture) {
  const group = new THREE.Group();
  const celticSteel = makeMaterial(0x646e78, texture, { roughness: 0.3, metalness: 0.84 });
  const darkNet = makeMaterial(0x232830, null, { roughness: 0.56, metalness: 0.42 });
  const skin = makeMaterial(0x8a7d60, null, { roughness: 0.64, metalness: 0.08 });
  const visorRed = makeMaterial(0xef4444, null, { emissive: 0xdc2626, emissiveIntensity: 1.35, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.38, 0.84, 5, 8), skin, [0, 1.32, 0]);
  addPart(group, new THREE.BoxGeometry(0.82, 0.66, 0.44), celticSteel, [0, 1.48, 0.04]);
  addPart(group, new THREE.SphereGeometry(0.28, 12, 8), celticSteel, [0, 2.12, 0.04]);
  // Bio-masque anguleux Celtic à crête centrale & viseur rouge (AVP 2004)
  addPart(group, new THREE.BoxGeometry(0.08, 0.32, 0.24), darkNet, [0, 2.24, 0.2]);
  addPart(group, new THREE.BoxGeometry(0.3, 0.08, 0.08), visorRed, [0, 2.14, 0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.11, 0.74, 4, 7), skin, [side * 0.21, 0.48, 0]);
    addPart(group, new THREE.BoxGeometry(0.24, 0.22, 0.3), celticSteel, [side * 0.21, 0.14, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.64, 4, 7), celticSteel, [side * 0.5, 1.34, 0.08], null, [0.22, 0, side * 0.22]);
  }
  // Doubles lames de poignet longues Celtic (droit) & Lance-Filet (gauche)
  addPart(group, new THREE.BoxGeometry(0.05, 0.12, 1.24), celticSteel, [0.54, 1.24, 0.78]);
  addPart(group, new THREE.CylinderGeometry(0.09, 0.11, 0.68, 8), darkNet, [-0.52, 1.28, 0.58], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'celtic_young_blood';
  group.userData.combatRead = 'celtic_avp2004_wristblades_and_netgun';
  return group;
}

function makeJenetteVasquezSmartgunner(texture) {
  const group = new THREE.Group();
  const armorGreen = makeMaterial(0x3a4a36, texture, { roughness: 0.52, metalness: 0.42 });
  const gunMetal = makeMaterial(0x252c34, null, { roughness: 0.3, metalness: 0.86 });
  const skin = makeMaterial(0xa47456, null, { roughness: 0.78, metalness: 0.04 });
  const redBandana = makeMaterial(0xdc2626, null, { roughness: 0.72, metalness: 0.06 });
  const targetHud = makeMaterial(0xfbbf24, null, { emissive: 0xd97706, emissiveIntensity: 1.35, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.32, 0.72, 5, 8), armorGreen, [0, 1.24, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.4), armorGreen, [0, 1.4, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.56, 0.28), gunMetal, [0, 1.42, -0.3]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 1.98, 0.03]);
  // Bandana rouge & oculaire de visée Smartgun (Aliens 1986)
  addPart(group, new THREE.TorusGeometry(0.22, 0.045, 6, 12), redBandana, [0, 2.08, 0.02], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.11, 0.08, 0.08), targetHud, [0.1, 2.0, 0.24]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.092, 0.66, 4, 7), armorGreen, [side * 0.18, 0.44, 0]);
    addPart(group, new THREE.BoxGeometry(0.2, 0.16, 0.26), gunMetal, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.078, 0.58, 4, 7), skin, [side * 0.42, 1.26, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Bras articulé stabilisé + mitrailleuse lourde M56 Smartgun
  addPart(group, new THREE.BoxGeometry(0.2, 0.26, 1.52), gunMetal, [0.46, 1.18, 0.88]);
  addPart(group, new THREE.CylinderGeometry(0.04, 0.04, 0.64, 7), targetHud, [0.46, 1.24, 1.72], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'jenette_vasquez_smartgunner';
  group.userData.combatRead = 'vasquez_m56_smartgun_heavy_suppression';
  return group;
}

function makeWilliamHudsonMarine(texture) {
  const group = new THREE.Group();
  const oliveArmor = makeMaterial(0x3f4e37, texture, { roughness: 0.54, metalness: 0.36 });
  const camoFatigues = makeMaterial(0x2f3a2a, null, { roughness: 0.84, metalness: 0.06 });
  const skin = makeMaterial(0xba8d70, null, { roughness: 0.78, metalness: 0.04 });
  const gunSteel = makeMaterial(0x272f38, null, { roughness: 0.34, metalness: 0.82 });
  const trackerCyan = makeMaterial(0x22d3ee, null, { emissive: 0x0891b2, emissiveIntensity: 1.5, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.76, 5, 8), camoFatigues, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.58, 0.38), oliveArmor, [0, 1.42, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.04, 0.03]);
  addPart(group, new THREE.CylinderGeometry(0.29, 0.31, 0.22, 10), oliveArmor, [0, 2.18, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.098, 0.7, 4, 7), camoFatigues, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), gunSteel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.6, 4, 7), oliveArmor, [side * 0.44, 1.3, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Détecteur de mouvements M314 lumineux (bras gauche) & Fusil M41A (bras droit)
  addPart(group, new THREE.BoxGeometry(0.2, 0.24, 0.16), gunSteel, [-0.46, 1.32, 0.52]);
  addPart(group, new THREE.BoxGeometry(0.14, 0.16, 0.04), trackerCyan, [-0.46, 1.34, 0.61]);
  addPart(group, new THREE.BoxGeometry(0.13, 0.19, 1.1), oliveArmor, [0.44, 1.28, 0.72]);
  group.userData.silhouette = 'william_hudson_marine';
  group.userData.combatRead = 'hudson_m314_motion_tracker_and_m41a';
  return group;
}

function makeAmandaRipleyEngineer(texture) {
  const group = new THREE.Group();
  const engineerJacket = makeMaterial(0x4b5952, texture, { roughness: 0.76, metalness: 0.16 });
  const cargoPants = makeMaterial(0x283138, null, { roughness: 0.82, metalness: 0.08 });
  const skin = makeMaterial(0xc0957a, null, { roughness: 0.76, metalness: 0.04 });
  const steel = makeMaterial(0x3a444e, null, { roughness: 0.34, metalness: 0.8 });
  const pilotFlame = makeMaterial(0xf97316, null, { emissive: 0xea580c, emissiveIntensity: 1.6, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.32, 0.72, 5, 8), engineerJacket, [0, 1.24, 0]);
  addPart(group, new THREE.BoxGeometry(0.66, 0.52, 0.36), engineerJacket, [0, 1.38, 0.02]);
  // Clé de maintenance lourde & réservoir de carburant dorsal (Alien: Isolation)
  addPart(group, new THREE.CylinderGeometry(0.16, 0.16, 0.64, 8), steel, [0, 1.42, -0.3]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 1.98, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.092, 0.66, 4, 7), cargoPants, [side * 0.18, 0.44, 0]);
    addPart(group, new THREE.BoxGeometry(0.2, 0.16, 0.26), steel, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.078, 0.58, 4, 7), engineerJacket, [side * 0.42, 1.26, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Lance-flammes M240 à flamme pilote de Sébastopol
  addPart(group, new THREE.BoxGeometry(0.15, 0.2, 1.18), steel, [0.44, 1.26, 0.74]);
  addPart(group, new THREE.SphereGeometry(0.1, 8, 6), pilotFlame, [0.44, 1.28, 1.38]);
  group.userData.silhouette = 'amanda_ripley_engineer';
  group.userData.combatRead = 'amanda_ripley_sevastopol_flamethrower';
  return group;
}

function makeRainCarradineRebel(texture) {
  const group = new THREE.Group();
  const colonyJacket = makeMaterial(0x52483c, texture, { roughness: 0.78, metalness: 0.14 });
  const darkPants = makeMaterial(0x1f252c, null, { roughness: 0.82, metalness: 0.1 });
  const skin = makeMaterial(0xc49a80, null, { roughness: 0.76, metalness: 0.04 });
  const f44White = makeMaterial(0xd6dce2, null, { roughness: 0.34, metalness: 0.68 });
  const autoAimCyan = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.5, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.31, 0.7, 5, 8), colonyJacket, [0, 1.22, 0]);
  addPart(group, new THREE.BoxGeometry(0.64, 0.5, 0.34), colonyJacket, [0, 1.36, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.4, 0.48, 0.2), darkPants, [0, 1.38, -0.26]);
  addPart(group, new THREE.SphereGeometry(0.22, 12, 8), skin, [0, 1.96, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.09, 0.64, 4, 7), darkPants, [side * 0.17, 0.43, 0]);
    addPart(group, new THREE.BoxGeometry(0.19, 0.15, 0.25), darkPants, [side * 0.17, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.075, 0.56, 4, 7), colonyJacket, [side * 0.4, 1.24, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil à impulsions F44AA à visée assistée (Alien: Romulus 2024)
  addPart(group, new THREE.BoxGeometry(0.13, 0.2, 1.12), f44White, [0.42, 1.26, 0.74]);
  addPart(group, new THREE.BoxGeometry(0.07, 0.08, 0.38), autoAimCyan, [0.42, 1.4, 0.92]);
  group.userData.silhouette = 'rain_carradine_rebel';
  group.userData.combatRead = 'rain_carradine_f44aa_autoaim_rifle';
  return group;
}

function makeMikeHarriganLapd(texture) {
  const group = new THREE.Group();
  const kevlarVest = makeMaterial(0x1f2937, texture, { roughness: 0.62, metalness: 0.32 });
  const shirtBlue = makeMaterial(0x334155, null, { roughness: 0.8, metalness: 0.08 });
  const skin = makeMaterial(0x5a3b2c, null, { roughness: 0.76, metalness: 0.04 });
  const steel = makeMaterial(0x94a3b8, null, { roughness: 0.28, metalness: 0.88 });
  const badgeGold = makeMaterial(0xf59e0b, null, { emissive: 0xb45309, emissiveIntensity: 0.8, roughness: 0.24 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.74, 5, 8), shirtBlue, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.6, 0.42), kevlarVest, [0, 1.42, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.12, 0.14, 0.04), badgeGold, [-0.18, 1.54, 0.24]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.48, 0.22), kevlarVest, [0, 1.42, -0.28]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.02, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.096, 0.68, 4, 7), kevlarVest, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.21, 0.16, 0.28), kevlarVest, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.6, 4, 7), shirtBlue, [side * 0.44, 1.28, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil tactique LAPD + Smart-Disc Yautja récupéré à la ceinture (Predator 2 1990)
  addPart(group, new THREE.BoxGeometry(0.14, 0.2, 1.18), steel, [0.46, 1.28, 0.76]);
  addPart(group, new THREE.TorusGeometry(0.22, 0.045, 6, 12), steel, [-0.42, 1.02, 0.16], null, [0, Math.PI / 2, 0]);
  group.userData.silhouette = 'mike_harrigan_lapd';
  group.userData.combatRead = 'mike_harrigan_lapd_shotgun_and_disc';
  return group;
}

function makeRoyceMercenary2010(texture) {
  const group = new THREE.Group();
  const tacticalVest = makeMaterial(0x2d322c, texture, { roughness: 0.68, metalness: 0.28 });
  const darkCamo = makeMaterial(0x262925, null, { roughness: 0.84, metalness: 0.06 });
  const skin = makeMaterial(0xb88b6e, null, { roughness: 0.76, metalness: 0.04 });
  const gunSteel = makeMaterial(0x374151, null, { roughness: 0.32, metalness: 0.86 });
  const opticRed = makeMaterial(0xef4444, null, { emissive: 0xb91c1c, emissiveIntensity: 1.4, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.76, 5, 8), darkCamo, [0, 1.28, 0]);
  addPart(group, new THREE.BoxGeometry(0.72, 0.6, 0.42), tacticalVest, [0, 1.44, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.48, 0.56, 0.26), tacticalVest, [0, 1.44, -0.3]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.04, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.096, 0.68, 4, 7), darkCamo, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.21, 0.16, 0.28), gunSteel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.6, 4, 7), darkCamo, [side * 0.44, 1.3, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil à pompe automatique AA-12 avec tambour + machette dorsale (Predators 2010)
  addPart(group, new THREE.BoxGeometry(0.16, 0.24, 1.24), gunSteel, [0.46, 1.28, 0.78]);
  addPart(group, new THREE.CylinderGeometry(0.12, 0.12, 0.22, 8), gunSteel, [0.46, 1.12, 0.72], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.06, 0.18), opticRed, [0.46, 1.44, 0.96]);
  group.userData.silhouette = 'royce_mercenary_2010';
  group.userData.combatRead = 'royce_aa12_autoshotgun_mercenary';
  return group;
}

function makeQuinnMckennaRanger(texture) {
  const group = new THREE.Group();
  const rangerCamo = makeMaterial(0x4b533b, texture, { roughness: 0.72, metalness: 0.24 });
  const plateCarrier = makeMaterial(0x3a3f30, null, { roughness: 0.66, metalness: 0.34 });
  const skin = makeMaterial(0xc09576, null, { roughness: 0.76, metalness: 0.04 });
  const sniperSteel = makeMaterial(0x1e293b, null, { roughness: 0.3, metalness: 0.88 });
  const yautjaGauntlet = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.5, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.33, 0.75, 5, 8), rangerCamo, [0, 1.27, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.58, 0.4), plateCarrier, [0, 1.43, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.54, 0.24), plateCarrier, [0, 1.43, -0.28]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.02, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.68, 4, 7), rangerCamo, [side * 0.19, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.21, 0.16, 0.28), sniperSteel, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.08, 0.6, 4, 7), rangerCamo, [side * 0.44, 1.29, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil de sniper long US Army + gantelet Yautja récupéré au poignet gauche (The Predator 2018)
  addPart(group, new THREE.BoxGeometry(0.12, 0.18, 1.52), sniperSteel, [0.46, 1.29, 0.86]);
  addPart(group, new THREE.BoxGeometry(0.16, 0.18, 0.42), yautjaGauntlet, [-0.46, 1.18, 0.34]);
  group.userData.silhouette = 'quinn_mckenna_ranger';
  group.userData.combatRead = 'quinn_mckenna_sniper_and_yautja_gauntlet';
  return group;
}

function makeThiaBadlandsScout(texture) {
  const group = new THREE.Group();
  const nomadCloak = makeMaterial(0x7c5a40, texture, { roughness: 0.78, metalness: 0.16 });
  const synthSuit = makeMaterial(0xd4d4d8, null, { roughness: 0.36, metalness: 0.58 });
  const skin = makeMaterial(0xd8c3b4, null, { roughness: 0.62, metalness: 0.12 });
  const darkMetal = makeMaterial(0x27272a, null, { roughness: 0.3, metalness: 0.86 });
  const opticCyan = makeMaterial(0x22d3ee, null, { emissive: 0x0891b2, emissiveIntensity: 1.55, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.3, 0.7, 5, 8), synthSuit, [0, 1.22, 0]);
  addPart(group, new THREE.BoxGeometry(0.66, 0.54, 0.36), nomadCloak, [0, 1.38, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.58, 0.92, 0.14), nomadCloak, [0, 1.18, -0.26]);
  addPart(group, new THREE.SphereGeometry(0.22, 12, 8), skin, [0, 1.96, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.18, 0.07, 0.08), opticCyan, [0, 1.98, 0.23]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.088, 0.64, 4, 7), darkMetal, [side * 0.17, 0.43, 0]);
    addPart(group, new THREE.BoxGeometry(0.19, 0.15, 0.25), darkMetal, [side * 0.17, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.074, 0.56, 4, 7), synthSuit, [side * 0.4, 1.24, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Carabine à impulsions nomade de Genna (Predator: Badlands 2025)
  addPart(group, new THREE.BoxGeometry(0.13, 0.18, 1.14), darkMetal, [0.42, 1.26, 0.74]);
  addPart(group, new THREE.CylinderGeometry(0.04, 0.04, 0.45, 7), opticCyan, [0.42, 1.32, 1.38], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'thia_badlands_scout';
  group.userData.combatRead = 'thia_badlands_synthetic_nomad_scout';
  return group;
}

function makeDutchSchaefer2025(texture) {
  const group = new THREE.Group();
  const owlfArmor = makeMaterial(0x36413b, texture, { roughness: 0.62, metalness: 0.36 });
  const fatiguedOlive = makeMaterial(0x2c362f, null, { roughness: 0.82, metalness: 0.08 });
  const skin = makeMaterial(0xbe9072, null, { roughness: 0.74, metalness: 0.04 });
  const silverHair = makeMaterial(0xcbd5e1, null, { roughness: 0.65, metalness: 0.1 });
  const gunSteel = makeMaterial(0x1f2937, null, { roughness: 0.28, metalness: 0.88 });
  const plasmaRail = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.55, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), fatiguedOlive, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.76, 0.64, 0.44), owlfArmor, [0, 1.46, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.48, 0.56, 0.28), owlfArmor, [0, 1.46, -0.32]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.06, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.38, 0.12, 0.36), silverHair, [0, 2.24, 0.01]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.1, 0.68, 4, 7), fatiguedOlive, [side * 0.2, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), gunSteel, [side * 0.2, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.086, 0.62, 4, 7), fatiguedOlive, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil QR5 Hammerhead OWLF à rail plasma + couteau de combat tactique (Predator: Hunting Grounds 2025)
  addPart(group, new THREE.BoxGeometry(0.15, 0.22, 1.36), gunSteel, [0.48, 1.3, 0.82]);
  addPart(group, new THREE.BoxGeometry(0.07, 0.08, 0.88), plasmaRail, [0.48, 1.44, 0.94]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.36, 0.1), gunSteel, [-0.48, 1.14, 0.32]);
  group.userData.silhouette = 'dutch_schaefer_2025';
  group.userData.combatRead = 'dutch_schaefer_2025_owlf_hammerhead_veteran';
  return group;
}

function makeKingWillieVoodoo(texture) {
  const group = new THREE.Group();
  const ritualCoat = makeMaterial(0x1f1924, texture, { roughness: 0.78, metalness: 0.18 });
  const crimsonTrim = makeMaterial(0x6b1d2f, null, { roughness: 0.72, metalness: 0.12 });
  const skin = makeMaterial(0x5a3b2c, null, { roughness: 0.74, metalness: 0.04 });
  const dreadBlack = makeMaterial(0x141214, null, { roughness: 0.88, metalness: 0.04 });
  const bladeSteel = makeMaterial(0x94a3b8, null, { roughness: 0.22, metalness: 0.92 });
  const talismanGold = makeMaterial(0xf59e0b, null, { emissive: 0xb45309, emissiveIntensity: 1.45, roughness: 0.24 });

  addPart(group, new THREE.CapsuleGeometry(0.32, 0.74, 5, 8), ritualCoat, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.94, 0.42), ritualCoat, [0, 1.18, 0.01]);
  addPart(group, new THREE.BoxGeometry(0.64, 0.86, 0.14), crimsonTrim, [0, 1.22, -0.26]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 2.02, 0.03]);
  // Dreadlocks longues & collier de talismans occultes (Predator 2)
  addPart(group, new THREE.BoxGeometry(0.14, 0.56, 0.24), dreadBlack, [-0.22, 1.9, -0.04]);
  addPart(group, new THREE.BoxGeometry(0.14, 0.56, 0.24), dreadBlack, [0.22, 1.9, -0.04]);
  addPart(group, new THREE.BoxGeometry(0.36, 0.62, 0.16), dreadBlack, [0, 1.88, -0.2]);
  addPart(group, new THREE.TorusGeometry(0.22, 0.045, 6, 12), talismanGold, [0, 1.72, 0.12], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.09, 0.66, 4, 7), ritualCoat, [side * 0.18, 0.45, 0]);
    addPart(group, new THREE.BoxGeometry(0.2, 0.15, 0.26), dreadBlack, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.078, 0.58, 4, 7), ritualCoat, [side * 0.43, 1.28, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Sabre rituel vaudou + sceptre ambre
  addPart(group, new THREE.BoxGeometry(0.06, 0.1, 1.22), bladeSteel, [0.46, 1.28, 0.78]);
  addPart(group, new THREE.OctahedronGeometry(0.14, 0), talismanGold, [-0.46, 1.24, 0.48]);
  group.userData.silhouette = 'king_willie_voodoo';
  group.userData.combatRead = 'king_willie_voodoo_cane_sword_patriarch';
  return group;
}

function makeDillonFiorina161(texture) {
  const group = new THREE.Group();
  const foundryJacket = makeMaterial(0x4b443b, texture, { roughness: 0.84, metalness: 0.12 });
  const workTunic = makeMaterial(0x36312c, null, { roughness: 0.86, metalness: 0.08 });
  const skin = makeMaterial(0x634131, null, { roughness: 0.76, metalness: 0.04 });
  const ironSteel = makeMaterial(0x475569, null, { roughness: 0.36, metalness: 0.84 });
  const forgeEmber = makeMaterial(0xf97316, null, { emissive: 0xc2410c, emissiveIntensity: 1.5, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.37, 0.82, 5, 8), workTunic, [0, 1.34, 0]);
  addPart(group, new THREE.BoxGeometry(0.8, 0.74, 0.46), foundryJacket, [0, 1.48, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.18, 0.48), foundryJacket, [0, 1.84, 0.02]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.1, 0.03]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.105, 0.7, 4, 7), workTunic, [side * 0.21, 0.48, 0]);
    addPart(group, new THREE.BoxGeometry(0.23, 0.17, 0.3), ironSteel, [side * 0.21, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.09, 0.64, 4, 7), foundryJacket, [side * 0.49, 1.36, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Barre de coulée en fer de la fonderie Fiorina 161 à pointe incandescente + lanterne d'aciérie (Alien³ 1992)
  addPart(group, new THREE.CylinderGeometry(0.055, 0.055, 1.55, 8), ironSteel, [0.52, 1.34, 0.86], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.ConeGeometry(0.08, 0.28, 6), forgeEmber, [0.52, 1.34, 1.7], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.CylinderGeometry(0.09, 0.09, 0.24, 8), forgeEmber, [-0.46, 1.12, 0.26]);
  group.userData.silhouette = 'dillon_fiorina_161';
  group.userData.combatRead = 'dillon_fiorina_161_foundry_iron_bar_preacher';
  return group;
}

function makeRookRomulusAndroid(texture) {
  const group = new THREE.Group();
  const labCoat = makeMaterial(0xdbe2e8, texture, { roughness: 0.56, metalness: 0.22 });
  const synthCore = makeMaterial(0x94a3b8, null, { roughness: 0.34, metalness: 0.78 });
  const paleSkin = makeMaterial(0xe2d5cb, null, { roughness: 0.52, metalness: 0.14 });
  const whiteBlood = makeMaterial(0xf8fafc, null, { emissive: 0xbae6fd, emissiveIntensity: 0.85, roughness: 0.18 });
  const logicCyan = makeMaterial(0x22d3ee, null, { emissive: 0x0891b2, emissiveIntensity: 1.65, roughness: 0.14 });

  addPart(group, new THREE.CapsuleGeometry(0.31, 0.72, 5, 8), synthCore, [0, 1.24, 0]);
  addPart(group, new THREE.BoxGeometry(0.68, 0.82, 0.38), labCoat, [0, 1.3, 0.01]);
  addPart(group, new THREE.BoxGeometry(0.34, 0.26, 0.12), whiteBlood, [0, 1.38, 0.21]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), paleSkin, [0, 2.0, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.08, 0.08, 0.14), logicCyan, [0.22, 2.04, 0.08]);
  addPart(group, new THREE.BoxGeometry(0.28, 0.08, 0.12), logicCyan, [0, 1.68, 0.21]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.088, 0.65, 4, 7), synthCore, [side * 0.18, 0.44, 0]);
    addPart(group, new THREE.BoxGeometry(0.19, 0.15, 0.26), synthCore, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.075, 0.58, 4, 7), labCoat, [side * 0.41, 1.26, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Injecteur de composé noir Z-01 & balise télémétrique Weyland-Yutani (Alien: Romulus 2024)
  addPart(group, new THREE.BoxGeometry(0.12, 0.16, 0.96), synthCore, [0.43, 1.28, 0.68]);
  addPart(group, new THREE.CylinderGeometry(0.05, 0.05, 0.36, 8), logicCyan, [0.43, 1.38, 1.18], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'rook_romulus_android';
  group.userData.combatRead = 'rook_romulus_weyland_science_android';
  return group;
}

function makeAlAponeSergeant(texture) {
  const group = new THREE.Group();
  const uscmArmor = makeMaterial(0x3b4d38, texture, { roughness: 0.64, metalness: 0.34 });
  const camoFatigues = makeMaterial(0x323b2d, null, { roughness: 0.84, metalness: 0.06 });
  const skin = makeMaterial(0x5e3c2c, null, { roughness: 0.74, metalness: 0.04 });
  const rifleSteel = makeMaterial(0x1f2937, null, { roughness: 0.3, metalness: 0.86 });
  const cigarEmber = makeMaterial(0xf97316, null, { emissive: 0xea580c, emissiveIntensity: 1.6, roughness: 0.2 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.78, 5, 8), camoFatigues, [0, 1.3, 0]);
  addPart(group, new THREE.BoxGeometry(0.76, 0.66, 0.44), uscmArmor, [0, 1.46, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.56, 0.28), uscmArmor, [0, 1.46, -0.3]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.06, 0.03]);
  addPart(group, new THREE.SphereGeometry(0.27, 10, 7), uscmArmor, [0, 2.18, -0.01]);
  // Cigare rougeoyant & radio tactique de chef de section (Aliens 1986)
  addPart(group, new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), cigarEmber, [0.06, 1.98, 0.28], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.098, 0.68, 4, 7), camoFatigues, [side * 0.2, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.21, 0.16, 0.28), rifleSteel, [side * 0.2, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.084, 0.6, 4, 7), camoFatigues, [side * 0.46, 1.32, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil d'impulsion M41A Pulse Rifle
  addPart(group, new THREE.BoxGeometry(0.15, 0.22, 1.18), rifleSteel, [0.46, 1.3, 0.74]);
  addPart(group, new THREE.BoxGeometry(0.1, 0.1, 0.58), uscmArmor, [0.46, 1.38, 0.72]);
  group.userData.silhouette = 'al_apone_sergeant';
  group.userData.combatRead = 'al_apone_uscm_sergeant_m41a_pulse_rifle';
  return group;
}

function makeMarkDrakeSmartgunner(texture) {
  const group = new THREE.Group();
  const harnessArmor = makeMaterial(0x364234, texture, { roughness: 0.62, metalness: 0.38 });
  const camoOlive = makeMaterial(0x2a3327, null, { roughness: 0.82, metalness: 0.08 });
  const skin = makeMaterial(0xbd9072, null, { roughness: 0.74, metalness: 0.04 });
  const gunMetal = makeMaterial(0x1e293b, null, { roughness: 0.28, metalness: 0.9 });
  const redBandana = makeMaterial(0xdc2626, null, { roughness: 0.7, metalness: 0.06 });
  const targetHud = makeMaterial(0x22c55e, null, { emissive: 0x16a34a, emissiveIntensity: 1.55, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.35, 0.76, 5, 8), camoOlive, [0, 1.29, 0]);
  addPart(group, new THREE.BoxGeometry(0.78, 0.66, 0.46), harnessArmor, [0, 1.45, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.5, 0.6, 0.3), gunMetal, [0, 1.46, -0.32]);
  addPart(group, new THREE.SphereGeometry(0.24, 12, 8), skin, [0, 2.05, 0.03]);
  addPart(group, new THREE.TorusGeometry(0.24, 0.045, 6, 12), redBandana, [0, 2.14, 0.02], null, [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.098, 0.68, 4, 7), camoOlive, [side * 0.2, 0.46, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), gunMetal, [side * 0.2, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.084, 0.6, 4, 7), camoOlive, [side * 0.46, 1.3, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Mitrailleuse lourde M56 Smartgun sur bras articulé + viseur infrarouge (Aliens 1986)
  addPart(group, new THREE.BoxGeometry(0.18, 0.24, 1.58), gunMetal, [0.48, 1.24, 0.88]);
  addPart(group, new THREE.CylinderGeometry(0.07, 0.07, 0.62, 8), gunMetal, [0.48, 1.24, 1.72], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.BoxGeometry(0.1, 0.08, 0.12), targetHud, [0.18, 2.08, 0.26]);
  group.userData.silhouette = 'mark_drake_smartgunner';
  group.userData.combatRead = 'mark_drake_m56_smartgun_uscm';
  return group;
}

function makeLinnKurosawaNinja(texture) {
  const group = new THREE.Group();
  const cyberSuit = makeMaterial(0x1d4ed8, texture, { roughness: 0.44, metalness: 0.48 });
  const whiteTrim = makeMaterial(0xe2e8f0, null, { roughness: 0.4, metalness: 0.36 });
  const skin = makeMaterial(0xd4ad92, null, { roughness: 0.72, metalness: 0.04 });
  const darkHair = makeMaterial(0x111827, null, { roughness: 0.78, metalness: 0.1 });
  const katanaPlasma = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.65, roughness: 0.14 });
  const gunSteel = makeMaterial(0x334155, null, { roughness: 0.3, metalness: 0.86 });

  addPart(group, new THREE.CapsuleGeometry(0.29, 0.68, 5, 8), cyberSuit, [0, 1.2, 0]);
  addPart(group, new THREE.BoxGeometry(0.64, 0.56, 0.36), whiteTrim, [0, 1.38, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.42, 0.46, 0.22), cyberSuit, [0, 1.38, -0.26]);
  addPart(group, new THREE.SphereGeometry(0.22, 12, 8), skin, [0, 1.94, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.38, 0.24, 0.32), darkHair, [0, 2.02, -0.08]);
  addPart(group, new THREE.BoxGeometry(0.42, 0.07, 0.1), whiteTrim, [0, 2.08, 0.16]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.084, 0.64, 4, 7), cyberSuit, [side * 0.17, 0.42, 0]);
    addPart(group, new THREE.BoxGeometry(0.18, 0.14, 0.24), whiteTrim, [side * 0.17, 0.09, 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.072, 0.54, 4, 7), cyberSuit, [side * 0.39, 1.24, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Katana cyber-ninjutsu lumineux + pistolet tactique (AVP Capcom 1994)
  addPart(group, new THREE.BoxGeometry(0.05, 0.09, 1.34), katanaPlasma, [0.43, 1.28, 0.84]);
  addPart(group, new THREE.BoxGeometry(0.09, 0.14, 0.38), gunSteel, [-0.42, 1.18, 0.34]);
  group.userData.silhouette = 'linn_kurosawa_ninja';
  group.userData.combatRead = 'linn_kurosawa_cyber_ninja_katana';
  return group;
}

function makeEllenRipleyEva(texture) {
  const group = new THREE.Group();
  const evaSuit = makeMaterial(0xdbe4ec, texture, { roughness: 0.52, metalness: 0.24 });
  const suitRibs = makeMaterial(0x64748b, null, { roughness: 0.48, metalness: 0.56 });
  const visorAmber = makeMaterial(0xf59e0b, null, { emissive: 0xd97706, emissiveIntensity: 1.25, roughness: 0.16 });
  const harpoonSteel = makeMaterial(0x334155, null, { roughness: 0.3, metalness: 0.88 });
  const oxygenLight = makeMaterial(0x22d3ee, null, { emissive: 0x0891b2, emissiveIntensity: 1.5, roughness: 0.18 });

  addPart(group, new THREE.CapsuleGeometry(0.34, 0.72, 5, 8), evaSuit, [0, 1.24, 0]);
  addPart(group, new THREE.BoxGeometry(0.74, 0.62, 0.46), evaSuit, [0, 1.4, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.56, 0.66, 0.34), suitRibs, [0, 1.44, -0.34]);
  addPart(group, new THREE.SphereGeometry(0.28, 12, 8), evaSuit, [0, 2.0, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.34, 0.22, 0.14), visorAmber, [0, 2.02, 0.24]);
  addPart(group, new THREE.BoxGeometry(0.24, 0.12, 0.12), oxygenLight, [0, 1.46, 0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.095, 0.65, 4, 7), evaSuit, [side * 0.19, 0.44, 0]);
    addPart(group, new THREE.BoxGeometry(0.22, 0.16, 0.28), suitRibs, [side * 0.19, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.56, 4, 7), evaSuit, [side * 0.44, 1.26, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Harpon pneumatique d'éjection du Narcissus (Alien 1979)
  addPart(group, new THREE.BoxGeometry(0.14, 0.2, 1.18), harpoonSteel, [0.46, 1.26, 0.74]);
  addPart(group, new THREE.ConeGeometry(0.07, 0.42, 5), suitRibs, [0.46, 1.28, 1.48], null, [Math.PI / 2, 0, 0]);
  group.userData.silhouette = 'ellen_ripley_eva';
  group.userData.combatRead = 'ellen_ripley_nostromo_eva_harpoon_gun';
  return group;
}

function makeAnnaleeCallAuton(texture) {
  const group = new THREE.Group();
  const bettyJacket = makeMaterial(0x2a2428, texture, { roughness: 0.72, metalness: 0.22 });
  const darkTunic = makeMaterial(0x1f2229, null, { roughness: 0.78, metalness: 0.1 });
  const skin = makeMaterial(0xd8b8a6, null, { roughness: 0.66, metalness: 0.06 });
  const shortHair = makeMaterial(0x181518, null, { roughness: 0.82, metalness: 0.06 });
  const gunSteel = makeMaterial(0x334155, null, { roughness: 0.28, metalness: 0.88 });
  const autonLink = makeMaterial(0x22d3ee, null, { emissive: 0x0891b2, emissiveIntensity: 1.6, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.28, 0.66, 5, 8), darkTunic, [0, 1.16, 0]);
  addPart(group, new THREE.BoxGeometry(0.62, 0.56, 0.36), bettyJacket, [0, 1.32, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.42, 0.44, 0.2), bettyJacket, [0, 1.32, -0.24]);
  addPart(group, new THREE.SphereGeometry(0.21, 12, 8), skin, [0, 1.88, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.36, 0.22, 0.32), shortHair, [0, 1.98, -0.04]);
  addPart(group, new THREE.BoxGeometry(0.14, 0.08, 0.12), autonLink, [-0.36, 1.12, 0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.082, 0.62, 4, 7), darkTunic, [side * 0.16, 0.4, 0]);
    addPart(group, new THREE.BoxGeometry(0.18, 0.14, 0.24), gunSteel, [side * 0.16, 0.09, 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.07, 0.52, 4, 7), bettyJacket, [side * 0.38, 1.18, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Pistolet compact du Betty & lame tactique Auton (Alien: Resurrection 1997)
  addPart(group, new THREE.BoxGeometry(0.11, 0.16, 0.86), gunSteel, [0.4, 1.2, 0.62]);
  addPart(group, new THREE.BoxGeometry(0.05, 0.06, 0.32), autonLink, [0.4, 1.28, 1.04]);
  group.userData.silhouette = 'annalee_call_auton';
  group.userData.combatRead = 'annalee_call_auton_betty_pistol';
  return group;
}

function makeWalterOneCovenant(texture) {
  const group = new THREE.Group();
  const covenantCoat = makeMaterial(0x334155, texture, { roughness: 0.6, metalness: 0.3 });
  const darkSlacks = makeMaterial(0x1e293b, null, { roughness: 0.76, metalness: 0.12 });
  const skin = makeMaterial(0xd0b09a, null, { roughness: 0.62, metalness: 0.08 });
  const rifleSteel = makeMaterial(0x1f2937, null, { roughness: 0.3, metalness: 0.88 });
  const synthGlow = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.55, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.32, 0.74, 5, 8), darkSlacks, [0, 1.26, 0]);
  addPart(group, new THREE.BoxGeometry(0.7, 0.72, 0.4), covenantCoat, [0, 1.38, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.52, 0.24), covenantCoat, [0, 1.4, -0.26]);
  addPart(group, new THREE.SphereGeometry(0.23, 12, 8), skin, [0, 2.02, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.24, 0.08, 0.12), synthGlow, [0, 1.72, 0.22]);
  addPart(group, new THREE.SphereGeometry(0.09, 8, 6), synthGlow, [-0.43, 1.12, 0.34]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.092, 0.66, 4, 7), darkSlacks, [side * 0.18, 0.44, 0]);
    addPart(group, new THREE.BoxGeometry(0.2, 0.15, 0.26), rifleSteel, [side * 0.18, 0.1, 0.06]);
    addPart(group, new THREE.CapsuleGeometry(0.078, 0.58, 4, 7), covenantCoat, [side * 0.42, 1.28, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Carabine de sécurité USCSS Covenant (Alien: Covenant 2017)
  addPart(group, new THREE.BoxGeometry(0.13, 0.2, 1.22), rifleSteel, [0.44, 1.28, 0.76]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.07, 0.36), synthGlow, [0.44, 1.4, 0.92]);
  group.userData.silhouette = 'walter_one_covenant';
  group.userData.combatRead = 'walter_one_covenant_synthetic_protector';
  return group;
}

function makeElizabethShawScientist(texture) {
  const group = new THREE.Group();
  const promSuit = makeMaterial(0x3b5978, texture, { roughness: 0.48, metalness: 0.38 });
  const collarRing = makeMaterial(0x94a3b8, null, { roughness: 0.36, metalness: 0.72 });
  const skin = makeMaterial(0xd4b29e, null, { roughness: 0.68, metalness: 0.04 });
  const toolSteel = makeMaterial(0x334155, null, { roughness: 0.3, metalness: 0.86 });
  const helmetLight = makeMaterial(0x38bdf8, null, { emissive: 0x0284c7, emissiveIntensity: 1.55, roughness: 0.14 });

  addPart(group, new THREE.CapsuleGeometry(0.29, 0.68, 5, 8), promSuit, [0, 1.18, 0]);
  addPart(group, new THREE.BoxGeometry(0.64, 0.56, 0.38), promSuit, [0, 1.34, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.54, 0.26), collarRing, [0, 1.36, -0.28]);
  addPart(group, new THREE.TorusGeometry(0.26, 0.055, 6, 12), collarRing, [0, 1.66, 0.02], null, [Math.PI / 2, 0, 0]);
  addPart(group, new THREE.SphereGeometry(0.22, 12, 8), skin, [0, 1.9, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.26, 0.07, 0.1), helmetLight, [0, 1.68, 0.28]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.084, 0.62, 4, 7), promSuit, [side * 0.17, 0.41, 0]);
    addPart(group, new THREE.BoxGeometry(0.19, 0.15, 0.25), collarRing, [side * 0.17, 0.09, 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.072, 0.54, 4, 7), promSuit, [side * 0.39, 1.2, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Carabine d'expédition Prometheus & lampe scanner LV-223 (Prometheus 2012)
  addPart(group, new THREE.BoxGeometry(0.12, 0.18, 1.08), toolSteel, [0.41, 1.22, 0.68]);
  addPart(group, new THREE.BoxGeometry(0.08, 0.08, 0.22), helmetLight, [0.41, 1.34, 1.12]);
  group.userData.silhouette = 'elizabeth_shaw_scientist';
  group.userData.combatRead = 'elizabeth_shaw_prometheus_explorer';
  return group;
}

function makeDanielsBransonColonist(texture) {
  const group = new THREE.Group();
  const terraJacket = makeMaterial(0x4b5344, texture, { roughness: 0.72, metalness: 0.24 });
  const rigHarness = makeMaterial(0x272a2e, null, { roughness: 0.66, metalness: 0.38 });
  const skin = makeMaterial(0xd2ae98, null, { roughness: 0.72, metalness: 0.04 });
  const darkHair = makeMaterial(0x271d18, null, { roughness: 0.8, metalness: 0.06 });
  const rifleSteel = makeMaterial(0x1f2937, null, { roughness: 0.28, metalness: 0.88 });
  const laserSight = makeMaterial(0xef4444, null, { emissive: 0xb91c1c, emissiveIntensity: 1.5, roughness: 0.16 });

  addPart(group, new THREE.CapsuleGeometry(0.3, 0.69, 5, 8), rigHarness, [0, 1.2, 0]);
  addPart(group, new THREE.BoxGeometry(0.66, 0.58, 0.38), terraJacket, [0, 1.36, 0.02]);
  addPart(group, new THREE.BoxGeometry(0.46, 0.52, 0.26), rigHarness, [0, 1.38, -0.28]);
  addPart(group, new THREE.SphereGeometry(0.22, 12, 8), skin, [0, 1.94, 0.03]);
  addPart(group, new THREE.BoxGeometry(0.36, 0.22, 0.32), darkHair, [0, 2.04, -0.05]);
  for (const side of [-1, 1]) {
    addPart(group, new THREE.CapsuleGeometry(0.086, 0.63, 4, 7), rigHarness, [side * 0.17, 0.42, 0]);
    addPart(group, new THREE.BoxGeometry(0.19, 0.15, 0.25), rifleSteel, [side * 0.17, 0.09, 0.05]);
    addPart(group, new THREE.CapsuleGeometry(0.074, 0.55, 4, 7), terraJacket, [side * 0.4, 1.22, 0.08], null, [0.18, 0, side * 0.2]);
  }
  // Fusil d'assaut Steyr AUG Covenant + pistolet à clous lourd (Alien: Covenant 2017)
  addPart(group, new THREE.BoxGeometry(0.13, 0.2, 1.24), rifleSteel, [0.42, 1.24, 0.76]);
  addPart(group, new THREE.BoxGeometry(0.06, 0.06, 0.24), laserSight, [0.42, 1.38, 0.94]);
  addPart(group, new THREE.BoxGeometry(0.1, 0.16, 0.34), rigHarness, [-0.42, 1.16, 0.32]);
  group.userData.silhouette = 'daniels_branson_colonist';
  group.userData.combatRead = 'daniels_branson_covenant_aug_rifle';
  return group;
}

const meshFactories = Object.freeze({
  xeno_drone: makeXenoDrone,
  hunting_hound: makeHuntingHound,
  human_fireteam: makeHumanFireteam,
  combat_synthetic: makeCombatSynthetic,
  grizzly_territorial: makeGrizzlyTerritorial,
  thermal_trapper: makeThermalTrapper,
  genna_stalker: makeGennaStalker,
  xeno_warrior: makeXenoWarrior,
  xeno_runner: makeXenoRunner,
  clan_sentry_drone: makeClanSentryDrone,
  genna_grazer: makeGennaGrazer,
  jungle_scout: makeJungleScout,
  jungle_gunner: makeJungleGunner,
  jungle_trapper: makeJungleTrapper,
  era_viking_raider: makeEraVikingRaider,
  era_feudal_duelist: makeEraFeudalDuelist,
  era_wartime_pilot: makeEraWartimePilot,
  genna_sporeback: makeGennaSporeback,
  hell_hound_alpha: makeHellHoundAlpha,
  river_ghost: makeRiverGhost,
  colonial_marine_smartgunner: makeColonialMarineSmartgunner,
  weyland_field_synthetic: makeWeylandFieldSynthetic,
  xeno_facehugger: makeXenoFacehugger,
  stargazer_rifleman: makeStargazerRifleman,
  stargazer_net_trapper: makeStargazerNetTrapper,
  modified_predator_hound: makeModifiedPredatorHound,
  urban_cartel_enforcer: makeUrbanCartelEnforcer,
  subway_armed_hunter: makeSubwayArmedHunter,
  owlf_cryo_commando: makeOwlfCryoCommando,
  weyland_expedition_guard: makeWeylandExpeditionGuard,
  gunnison_national_guard: makeGunnisonNationalGuard,
  engineer_jockey: makeEngineerJockey,
  xeno_praetorian: makeXenoPraetorian,
  xeno_crusher: makeXenoCrusher,
  neomorph_stalker: makeNeomorphStalker,
  seegson_working_joe: makeSeegsonWorkingJoe,
  p5000_power_loader: makeP5000PowerLoader,
  comanche_hunter: makeComancheHunter,
  usm_cloned_xeno: makeUsmClonedXeno,
  betty_mercenary: makeBettyMercenary,
  yautja_falcon_drone: makeYautjaFalconDrone,
  hell_hound_predators: makeHellHoundPredators,
  fiorina_inmate: makeFiorinaInmate,
  weyland_biohazard_commando: makeWeylandBiohazardCommando,
  nostromo_crew_survivor: makeNostromoCrewSurvivor,
  covenant_colonist_trooper: makeCovenantColonistTrooper,
  protomorph_covenant: makeProtomorphCovenant,
  renaissance_android_nd5: makeRenaissanceAndroidNd5,
  engineer_biomorph_guardian: makeEngineerBiomorphGuardian,
  weyland_combat_mech_t4: makeWeylandCombatMechT4,
  hadleys_colonial_marine: makeHadleysColonialMarine,
  prodigy_hybrid_synthetic: makeProdigyHybridSynthetic,
  dutch_cyborg_hunter: makeDutchCyborgHunter,
  zula_hendricks_marine: makeZulaHendricksMarine,
  royal_guard_carrier: makeRoyalGuardCarrier,
  xeno_spitter: makeXenoSpitter,
  xeno_ravager: makeXenoRavager,
  xeno_boiler: makeXenoBoiler,
  xenoborg_cyborg: makeXenoborgCyborg,
  xeno_lurker: makeXenoLurker,
  xeno_prowler: makeXenoProwler,
  xeno_exploder: makeXenoExploder,
  xeno_k_series_yellow: makeXenoKSeriesYellow,
  alexa_lex_woods_hunter: makeAlexaLexWoodsHunter,
  borgia_cyber_samurai: makeBorgiaCyberSamurai,
  galgo_helder_mercenary: makeGalgoHelderMercenary,
  corrigan_lethe_miner: makeCorriganLetheMiner,
  dwayne_hicks_corporal: makeDwayneHicksCorporal,
  olivia_herrera_marine: makeOliviaHerreraMarine,
  xeno_rhino_crusher: makeXenoRhinoCrusher,
  celtic_young_blood: makeCelticYoungBlood,
  jenette_vasquez_smartgunner: makeJenetteVasquezSmartgunner,
  william_hudson_marine: makeWilliamHudsonMarine,
  amanda_ripley_engineer: makeAmandaRipleyEngineer,
  rain_carradine_rebel: makeRainCarradineRebel,
  mike_harrigan_lapd: makeMikeHarriganLapd,
  royce_mercenary_2010: makeRoyceMercenary2010,
  quinn_mckenna_ranger: makeQuinnMckennaRanger,
  thia_badlands_scout: makeThiaBadlandsScout,
  dutch_schaefer_2025: makeDutchSchaefer2025,
  king_willie_voodoo: makeKingWillieVoodoo,
  dillon_fiorina_161: makeDillonFiorina161,
  rook_romulus_android: makeRookRomulusAndroid,
  al_apone_sergeant: makeAlAponeSergeant,
  mark_drake_smartgunner: makeMarkDrakeSmartgunner,
  linn_kurosawa_ninja: makeLinnKurosawaNinja,
  ellen_ripley_eva: makeEllenRipleyEva,
  annalee_call_auton: makeAnnaleeCallAuton,
  walter_one_covenant: makeWalterOneCovenant,
  elizabeth_shaw_scientist: makeElizabethShawScientist,
  daniels_branson_colonist: makeDanielsBransonColonist,
});

function setPosition(target, value) {
  if (!value) return;
  if (value.isVector3) {
    target.copy(value);
  } else if (Array.isArray(value)) {
    target.set(value[0] ?? 0, value[1] ?? 0, value[2] ?? 0);
  } else {
    target.set(value.x ?? 0, value.y ?? 0, value.z ?? 0);
  }
}

function getPlayerPosition(player) {
  return player?.position || player?.mesh?.position || null;
}

function isPlayerCloaked(player) {
  return Boolean(player?.isCloaked || player?.cloaked || player?.cloakActive);
}

const PACK_HOUND_TYPES = new Set(['hunting_hound', 'hell_hound_alpha', 'modified_predator_hound']);
const SYNTHETIC_SUPPORT_TYPES = new Set([
  'human_fireteam',
  'combat_synthetic',
  'thermal_trapper',
  'jungle_scout',
  'jungle_gunner',
  'jungle_trapper',
  'era_wartime_pilot',
  'colonial_marine_smartgunner',
  'weyland_field_synthetic',
  'weyland_expedition_guard',
  'gunnison_national_guard',
]);

let nextNpcId = 1;

export class HuntNPC {
  constructor(typeOrOptions = 'xeno_drone', options = {}) {
    const config = typeof typeOrOptions === 'string'
      ? { ...options, type: typeOrOptions }
      : { ...(typeOrOptions || {}) };
    const requestedType = config.type;
    const resolvedType = resolveHuntNpcType(requestedType);
    const archetype = resolvedType ? AVAILABLE_HUNT_NPC_ARCHETYPES[resolvedType] : null;

    if (!archetype) {
      throw new Error(`Unknown hunt NPC archetype: ${requestedType}`);
    }

    this.type = archetype.type;
    this.id = config.id || `${this.type}-${nextNpcId++}`;
    this.name = config.name || archetype.name;
    this.maxHealth = config.maxHealth ?? config.health ?? archetype.health;
    this.health = Math.min(config.health ?? this.maxHealth, this.maxHealth);
    this.damage = config.damage ?? archetype.damage;
    this.speed = config.speed ?? archetype.speed;
    this.attackRange = config.attackRange ?? archetype.attackRange;
    this.colliderRadius = config.colliderRadius ?? archetype.colliderRadius;
    this.attackInterval = config.attackInterval ?? archetype.attackInterval;
    this.detectionRange = config.detectionRange ?? archetype.detectionRange ?? 0;
    this.damageType = config.damageType || archetype.damageType;
    this.attackKind = config.attackKind || archetype.attackKind;
    this.projectileSpeed = config.projectileSpeed ?? archetype.projectileSpeed ?? null;
    this.energyDrain = Math.max(0, config.energyDrain ?? archetype.energyDrain ?? 0);
    this.status = config.status ?? archetype.status ?? null;
    this.secondaryStatus = config.secondaryStatus ?? archetype.secondaryStatus ?? null;
    this.statusDuration = Math.max(0, config.statusDuration ?? archetype.statusDuration ?? 0);
    this.chargeRange = Math.max(this.attackRange, config.chargeRange ?? archetype.chargeRange ?? this.attackRange);
    this.chargeMultiplier = Math.max(1, config.chargeMultiplier ?? archetype.chargeMultiplier ?? 1);
    this.knockback = Math.max(0, config.knockback ?? archetype.knockback ?? 0);
    this.behaviorKind = config.behaviorKind || archetype.behaviorKind || 'pursuit';
    this.behaviorInterval = Math.max(0, config.behaviorInterval ?? archetype.behaviorInterval ?? 0);
    this.behaviorCooldown = Math.max(0, config.behaviorCooldown ?? 0);
    this.packRadius = Math.max(0, config.packRadius ?? archetype.packRadius ?? 0);
    this.packDamagePerAlly = Math.max(0, config.packDamagePerAlly ?? archetype.packDamagePerAlly ?? 0);
    this.packDamageCap = Math.max(0, config.packDamageCap ?? archetype.packDamageCap ?? 0);
    this.rallyDuration = Math.max(0, config.rallyDuration ?? archetype.rallyDuration ?? 0);
    this.evadeRange = Math.max(0, config.evadeRange ?? archetype.evadeRange ?? 0);
    this.evadeSpeedMultiplier = Math.max(1, config.evadeSpeedMultiplier ?? archetype.evadeSpeedMultiplier ?? 1);
    this.fleeHealthRatio = THREE.MathUtils.clamp(config.fleeHealthRatio ?? archetype.fleeHealthRatio ?? 0, 0, 1);
    this.fleeRange = Math.max(0, config.fleeRange ?? archetype.fleeRange ?? 0);
    this.minimumRange = Math.max(0, config.minimumRange ?? archetype.minimumRange ?? 0);
    this.burstCount = Math.max(1, Math.round(config.burstCount ?? archetype.burstCount ?? 1));
    this.suppressionDuration = Math.max(0, config.suppressionDuration ?? archetype.suppressionDuration ?? 0);
    this.supportRange = Math.max(0, config.supportRange ?? archetype.supportRange ?? 0);
    this.supportAmount = Math.max(0, config.supportAmount ?? archetype.supportAmount ?? 0);
    this.selfRepairRatio = THREE.MathUtils.clamp(config.selfRepairRatio ?? archetype.selfRepairRatio ?? 0, 0, 1);
    this.ambushTriggerRange = Math.max(this.attackRange, config.ambushTriggerRange ?? archetype.ambushTriggerRange ?? this.attackRange);
    this.ambushWindup = Math.max(0, config.ambushWindup ?? archetype.ambushWindup ?? 0);
    this.ambushSpeedMultiplier = Math.max(1, config.ambushSpeedMultiplier ?? archetype.ambushSpeedMultiplier ?? 1);
    this.coverSearchRange = Math.max(0, config.coverSearchRange ?? archetype.coverSearchRange ?? 0);
    this.preferredRange = Math.max(1, config.preferredRange ?? archetype.preferredRange ?? this.attackRange);
    this.netRepositionDuration = Math.max(0, config.netRepositionDuration ?? archetype.netRepositionDuration ?? 0);
    this.coverHoldDuration = Math.max(0, config.coverHoldDuration ?? archetype.coverHoldDuration ?? 0);
    this._coverTarget = null;
    this._inCover = false;
    this._coverHoldTimer = 0;
    this._coverSide = [...this.id].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 2 === 0 ? 1 : -1;
    this._netRepositionTimer = 0;
    this._netRepositionAnnounced = false;
    this._packRallyTimer = 0;
    this._activePackSize = 1;
    this._packRallyBonus = 0;
    this._evadeSide = [...this.id].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 2 === 0 ? 1 : -1;
    this._ambushState = this.behaviorKind === 'ambush_pounce' ? 'concealed' : 'inactive';
    this._ambushTimer = 0;
    this.attackCooldown = Math.max(0, config.attackCooldown ?? 0);
    this.isDead = this.health <= 0;
    this.isNetted = false;
    this.netTimer = 0;
    this.projectiles = [];
    this._disposed = false;
    this._visionMode = 'normal';
    this.lurePosition = null;
    this.lureTimer = 0;
    this._isCharging = false;
    this.chargeWindupTimer = 0;
    this._painFlinchTimer = 0;
    this._recoilFlinchTimer = 0;
    this._suppressionTimer = 0;
    this._closePlasmaTimer = 0;
    this._pounceTelegraphTimer = 0;
    this._isPouncing = false;
    this.lastDiegeticCue = null;
    this._animPhase = 0;

    const texture = loadSharedTexture(HUNT_NPC_TEXTURES[this.type]);
    this.mesh = meshFactories[this.type](texture);
    refineNpcVisual(this.mesh, this.type, HUNT_NPC_LOD_PROFILES[this.type].family);
    this.physicalScale = applyNpcWorldScale(this.mesh, this.type, HUNT_NPC_LOD_PROFILES[this.type].family);
    const previousRadius = this.colliderRadius;
    if (config.colliderRadius == null) {
      this.colliderRadius *= this.physicalScale.factor;
      if (HUNT_NPC_LOD_PROFILES[this.type].family === 'xeno') {
        const torso = this.mesh.children.find((child) => child.isMesh && !child.isInstancedMesh);
        const body = getVisualBounds(torso).getSize(new THREE.Vector3());
        // A wider warrior's torso must not get a smaller collider merely
        // because its old factory was taller than the original drone factory.
        const bodyRadius = Math.hypot(body.x, body.z) * 0.625;
        this.colliderRadius = this.type === 'xeno_drone' ? bodyRadius : Math.max(this.colliderRadius, bodyRadius);
      }
    }
    if (this.attackKind !== 'projectile') {
      // Preserve the authored extra reach beyond the actor's own body rather
      // than stopping a newly full-sized creature outside collision distance.
      this.attackRange += this.colliderRadius - previousRadius;
      this.chargeRange = Math.max(this.chargeRange, this.attackRange);
      this.ambushTriggerRange = Math.max(this.ambushTriggerRange, this.attackRange);
    }
    this.detailedGroup = this.mesh;
    this.detailedGroup.userData.isHuntNpcDetailed = true;
    this.lodProfile = HUNT_NPC_LOD_PROFILES[this.type];
    this.lodGroup = makeLowPolyNpcSilhouette(this.type, this.detailedGroup, this.lodProfile);
    this.lodGroup.name = `hunt-npc-lod:${this.id}`;
    this.detailedVisuals = [...this.detailedGroup.children];
    this._rigParts = this._bindRigParts();
    this.weaponId = config.weaponId || getNpcWeaponProfile(this.type);
    this.weaponProfile = getNpcWeaponProfile(this.weaponId, { detailed: true });
    const detailedDrawCalls = countRenderableMeshes(this.detailedGroup);
    const distantDrawCalls = countRenderableMeshes(this.lodGroup);
    this.mesh.add(this.lodGroup);
    this.mesh.name = `hunt-npc:${this.id}`;
    this.mesh.userData.huntNpc = this;
    this.mesh.userData.npcId = this.id;
    this.mesh.userData.npcType = this.type;
    this.mesh.userData.colliderRadius = this.colliderRadius;
    this.mesh.userData.behaviorKind = this.behaviorKind;
    this.mesh.userData.tacticalState = this._ambushState === 'concealed' ? 'concealed' : 'engage';
    this.mesh.userData.ambushState = this._ambushState;
    this.mesh.userData.packSize = this._activePackSize;
    this.lodLevel = 'detailed';
    this.lodMetrics = {
      family: this.lodProfile.family,
      activeLevel: this.lodLevel,
      switchDistance: this.lodProfile.switchDistance,
      returnDistance: this.lodProfile.returnDistance,
      hysteresis: this.lodProfile.hysteresis,
      detailedDrawCalls,
      distantDrawCalls,
      drawCallReduction: 1 - (distantDrawCalls / Math.max(1, detailedDrawCalls)),
      lastDistance: 0,
    };
    this.mesh.userData.lod = this.lodMetrics;
    this.mesh.userData.activeLod = this.lodLevel;
    this.mesh.userData.detailedVisible = true;
    setPosition(this.mesh.position, config.position);
    this.position = this.mesh.position;
    if (config.coverPosition) {
      this._coverTarget = new THREE.Vector3();
      setPosition(this._coverTarget, config.coverPosition);
      this._coverTarget.y = this.position.y;
    }

    this.ambient = Boolean(config.ambient);
    this.territoryCenter = new THREE.Vector3();
    setPosition(this.territoryCenter, config.territoryCenter ?? this.position);
    this.territoryCenter.y = this.position.y;

    const configuredPatrolRadius = Number(config.patrolRadius);
    this.patrolRadius = Number.isFinite(configuredPatrolRadius) ? Math.max(0, configuredPatrolRadius) : 14;
    const configuredAggressionRange = Number(config.aggressionRange);
    const defaultAggressionRange = archetype.aggressionRange ?? Math.max(12, this.attackRange + 6);
    this.aggressionRange = Number.isFinite(configuredAggressionRange) ? Math.max(this.attackRange, configuredAggressionRange) : defaultAggressionRange;
    const configuredLeashRadius = Number(config.leashRadius);
    const defaultLeashRadius = Math.max(this.patrolRadius + 8, this.aggressionRange * 1.5);
    this.leashRadius = Number.isFinite(configuredLeashRadius) ? Math.max(this.patrolRadius, configuredLeashRadius) : defaultLeashRadius;

    this.patrolTarget = this.territoryCenter.clone();
    this.patrolTimer = 0;
    this._patrolCycle = 0;
    this.ambientState = this.ambient ? 'patrol' : 'hostile';
    this.fsmState = this.ambient ? 'patrol' : (this._ambushState === 'concealed' ? 'stalk' : 'engage');
    this.mesh.userData.ambient = this.ambient;
    this.mesh.userData.ambientState = this.ambientState;
    this.mesh.userData.fsmState = this.fsmState;
    this.mesh.userData.territoryCenter = this.territoryCenter.clone();
    this.mesh.userData.patrolRadius = this.patrolRadius;
    this.mesh.userData.leashRadius = this.leashRadius;
    this.mesh.userData.lastDiegeticCue = this.lastDiegeticCue;
  }

  _bindRigParts() {
    const visuals = Array.isArray(this.detailedVisuals) ? this.detailedVisuals : this.mesh.children;
    const torso = visuals.find(
      (child) => child.isMesh && !child.isInstancedMesh && child.userData.physicalPart !== 'head',
    ) || visuals[0] || new THREE.Object3D();
    const head = visuals.find(
      (child) => child.userData.physicalPart === 'head'
        || child.name?.includes('dome')
        || child.name?.includes('head'),
    ) || visuals.find(
      (child) => child !== torso && child.isMesh && !child.isInstancedMesh,
    ) || new THREE.Object3D();
    const tail = visuals.find(
      (child) => child.name?.includes('tail') || child.userData?.physicalPart === 'tail',
    ) || null;

    torso.userData.basePositionY = torso.position.y;
    torso.userData.baseRotationX = torso.rotation.x;
    torso.userData.baseRotationZ = torso.rotation.z;
    head.userData.basePositionY = head.position.y;
    head.userData.baseRotationY = head.rotation.y;
    head.userData.baseRotationX = head.rotation.x;

    return { torso, head, tail };
  }

  _recordDiegeticCue(cue) {
    if (!cue) return;
    this.lastDiegeticCue = cue;
    if (this.mesh?.userData) {
      this.mesh.userData.lastDiegeticCue = cue;
    }
  }

  _applyProceduralPosture(dt = 0, applyMeshTransforms = true) {
    const isFlank = (this.fsmState || '') === 'flank';
    const isUnderSuppression = Boolean(
      this._suppressionTimer > 0 ||
      this.isSuppressed ||
      this._underSuppression ||
      this.mesh?.userData?.isSuppressed ||
      this.lastDiegeticCue === 'cover_suppression_crouch' ||
      this.mesh?.userData?.tacticalState === 'evade'
    );
    const isClosePlasma = Boolean(
      this._closePlasmaTimer > 0 ||
      this.isClosePlasma ||
      this._underClosePlasma ||
      this.mesh?.userData?.isUnderPlasmaFire
    );
    const suppressionMultiplier = (isUnderSuppression || isClosePlasma) ? 1.25 : 1.0;
    const flankStrideRatio = isFlank
      ? Number(((1.0 + Math.sin((this._animPhase > 0 ? this._animPhase : 0.45) * 4.8) * 0.22) * suppressionMultiplier).toFixed(3))
      : 1.0;
    this.flankStrideRatio = flankStrideRatio;

    if (dt > 0) {
      this._animPhase += dt * (isFlank ? flankStrideRatio : 1.0);
    }
    const telemetry = this.getProceduralPostureTelemetry();
    telemetry.flankStrideRatio = flankStrideRatio;
    if (!applyMeshTransforms || !this._rigParts) return telemetry;

    const { torso, head } = this._rigParts;
    const isHeavyRecoil = Boolean(telemetry.isHeavyRecoil || this.lastDiegeticCue === 'heavy_recoil_flinch');

    if (head) {
      head.rotation.y = (head.userData.baseRotationY ?? 0) + telemetry.headScanYawRad;
      if (telemetry.isCrouchedInCover) {
        head.position.y = (head.userData.basePositionY ?? head.position.y) - 0.12;
        head.rotation.x = (head.userData.baseRotationX ?? 0) + 0.12;
      } else if (isHeavyRecoil) {
        head.rotation.x = (head.userData.baseRotationX ?? 0) - 0.16;
        head.position.y = head.userData.basePositionY ?? head.position.y;
      } else {
        head.position.y = head.userData.basePositionY ?? head.position.y;
        head.rotation.x = head.userData.baseRotationX ?? 0;
      }
    }
    if (torso) {
      const pitchOffset = (telemetry.state === 'stalk'
        || telemetry.state === 'flank'
        || telemetry.state === 'cover'
        || telemetry.state === 'wounded_retreat'
        || telemetry.state === 'investigate')
        ? telemetry.torsoPitchRad
        : 0;
      const baseY = torso.userData.basePositionY ?? torso.position.y;
      if (telemetry.isCrouchedInCover) {
        torso.position.y = baseY - 0.22;
        torso.rotation.x = (torso.userData.baseRotationX ?? 0) + pitchOffset + 0.08;
      } else if (isHeavyRecoil) {
        torso.position.y = baseY - 0.04;
        torso.rotation.x = (torso.userData.baseRotationX ?? 0) - 0.18;
      } else {
        torso.position.y = (isUnderSuppression || isClosePlasma) ? baseY - 0.06 : baseY;
        torso.rotation.x = (torso.userData.baseRotationX ?? 0) + pitchOffset;
      }
      if (telemetry.isLimping) {
        const phase = this._animPhase > 0 ? this._animPhase : 0.45;
        torso.rotation.z = (torso.userData.baseRotationZ ?? 0) + Math.sin(phase * 5.0) * 0.14;
      } else if (telemetry.state === 'flank') {
        const phase = this._animPhase > 0 ? this._animPhase : 0.45;
        torso.rotation.z = (torso.userData.baseRotationZ ?? 0) + Math.sin(phase * 4.8) * 0.06 * flankStrideRatio + (telemetry.lateralEvasionAngleRad ?? 0);
      } else if (telemetry.lateralEvasionAngleRad) {
        torso.rotation.z = (torso.userData.baseRotationZ ?? 0) + telemetry.lateralEvasionAngleRad;
      } else {
        torso.rotation.z = torso.userData.baseRotationZ ?? 0;
      }
    }
    return telemetry;
  }

  getProceduralPostureTelemetry() {
    const state = this.fsmState || 'patrol';
    const phase = this._animPhase > 0 ? this._animPhase : 0.45;
    const isLimping = state === 'wounded_retreat' || (this.maxHealth > 0 && (this.health / this.maxHealth) <= 0.35);
    const isCrouchedInCover = state === 'cover' || Boolean(this._inCover);
    const isHeavyRecoil = Boolean(this._recoilFlinchTimer > 0 || this.lastDiegeticCue === 'heavy_recoil_flinch');
    const isUnderSuppression = Boolean(
      this._suppressionTimer > 0 ||
      this.isSuppressed ||
      this._underSuppression ||
      this.mesh?.userData?.isSuppressed ||
      this.lastDiegeticCue === 'cover_suppression_crouch' ||
      this.mesh?.userData?.tacticalState === 'evade'
    );
    const isClosePlasma = Boolean(
      this._closePlasmaTimer > 0 ||
      this.isClosePlasma ||
      this._underClosePlasma ||
      this.mesh?.userData?.isUnderPlasmaFire
    );

    const strideMap = {
      patrol: 1.2,
      alert: 1.5,
      investigate: 1.35,
      stalk: 1.85,
      engage: 2.6,
      flank: 2.85,
      wounded_retreat: 1.45,
      cover: 0.85,
    };
    const baseStride = strideMap[state] ?? 1.5;
    const strideFrequencyHz = (isUnderSuppression || isClosePlasma) ? Number((baseStride * 1.2).toFixed(2)) : baseStride;

    let torsoPitchRad = 0.04;
    if (state === 'stalk') torsoPitchRad = 0.34;
    else if (state === 'flank') torsoPitchRad = 0.28;
    else if (isCrouchedInCover) torsoPitchRad = 0.24;
    else if (isLimping) torsoPitchRad = 0.22;
    else if (state === 'engage') torsoPitchRad = 0.14;
    else if (state === 'investigate') torsoPitchRad = 0.1;
    else if (state === 'alert') torsoPitchRad = 0.06;

    let headScanYawRad = 0;
    if (state === 'investigate') {
      const rawScan = Math.sin(phase * 4.2) * 0.52;
      headScanYawRad = Math.abs(rawScan) < 0.08 ? 0.38 : Number(rawScan.toFixed(4));
    } else if (state === 'alert') {
      const rawScan = Math.sin(phase * 3.1) * 0.28;
      headScanYawRad = Math.abs(rawScan) < 0.05 ? 0.22 : Number(rawScan.toFixed(4));
    }

    const baseFlankRatio = state === 'flank'
      ? (1.0 + Math.sin(phase * 4.8) * 0.22)
      : 1.0;
    const suppressionMultiplier = (isUnderSuppression || isClosePlasma) ? 1.25 : 1.0;
    const flankStrideRatio = state === 'flank'
      ? Number((baseFlankRatio * suppressionMultiplier).toFixed(3))
      : 1.0;

    const lateralEvasionAngleRad = (isUnderSuppression || isClosePlasma || this.mesh?.userData?.tacticalState === 'evade')
      ? Number((Math.sin(phase * 5.4) * 0.16 * (this._evadeSide || 1)).toFixed(4))
      : 0;

    return {
      state,
      strideFrequencyHz,
      torsoPitchRad,
      headScanYawRad,
      flankStrideRatio,
      isLimping,
      isCrouchedInCover,
      isHeavyRecoil,
      isUnderSuppression,
      isClosePlasma,
      lateralEvasionAngleRad,
      lastDiegeticCue: this.lastDiegeticCue,
    };
  }

  triggerHeavyRecoilFlinch(duration = 0.35) {
    this._recoilFlinchTimer = Math.max(0.1, Number(duration) || 0.35);
    this.mesh.userData.isRecoilFlinching = true;
    this._recordDiegeticCue('heavy_recoil_flinch');
    this._applyProceduralPosture(0, true);
    return true;
  }

  triggerSuppression(duration = 2.5) {
    this._suppressionTimer = Math.max(this._suppressionTimer, Number(duration) || 2.5);
    this.mesh.userData.isSuppressed = true;
    this._recordDiegeticCue('cover_suppression_crouch');
    this._applyProceduralPosture(0, true);
    return true;
  }

  triggerClosePlasmaFire(duration = 2.5) {
    this._closePlasmaTimer = Math.max(this._closePlasmaTimer, Number(duration) || 2.5);
    this.mesh.userData.isUnderPlasmaFire = true;
    this._recordDiegeticCue('plasma_evasion_flinch');
    this._applyProceduralPosture(0, true);
    return true;
  }

  getWeaponProfile() {
    return this.weaponProfile;
  }

  transitionTo(nextState, reason = '') {
    if (!HUNT_NPC_FSM_STATES.includes(nextState)) {
      throw new Error(`Invalid HuntNPC FSM state: ${nextState}`);
    }
    this.fsmState = nextState;
    this.mesh.userData.fsmState = nextState;
    this.mesh.userData.fsmTransitionReason = reason;

    if (nextState === 'patrol') {
      if (this.ambient && this.ambientState !== 'return') {
        this.ambientState = 'patrol';
        this.mesh.userData.ambientState = 'patrol';
      }
    } else if (nextState === 'investigate') {
      this.ambientState = 'investigate';
      this.mesh.userData.ambientState = 'investigate';
      this._recordDiegeticCue('acoustic_investigate_turn');
    } else if (nextState === 'engage') {
      if (this.ambient) {
        this.ambientState = 'chase';
        this.mesh.userData.ambientState = 'chase';
      } else {
        this.ambientState = 'hostile';
        this.mesh.userData.ambientState = 'hostile';
      }
      this.mesh.userData.tacticalState = 'engage';
    } else if (nextState === 'cover') {
      this.mesh.userData.tacticalState = this._inCover ? 'in_cover' : 'seek_cover';
      this._recordDiegeticCue('cover_suppression_crouch');
    } else if (nextState === 'wounded_retreat') {
      this.mesh.userData.tacticalState = 'flee';
      this._recordDiegeticCue('wounded_retreat_limp');
    } else if (nextState === 'flank') {
      this.mesh.userData.tacticalState = 'flank';
      this._recordDiegeticCue('tactical_flank_maneuver');
    } else if (nextState === 'stalk') {
      this.mesh.userData.tacticalState = 'stalk';
    } else if (nextState === 'alert') {
      this.mesh.userData.tacticalState = 'alert';
    }
    if (this._animPhase === 0) this._animPhase = 0.45;
    this._applyProceduralPosture(0, true);
    return true;
  }

  hearSound(soundTypeOrOptions, positionArg, intensityArg = 1.0, durationArg = 4.0) {
    if (this._disposed || this.isDead) return false;
    let soundType = 'footsteps';
    let position = positionArg;
    let intensity = intensityArg;
    let duration = durationArg;

    if (typeof soundTypeOrOptions === 'string') {
      soundType = soundTypeOrOptions;
    } else if (typeof soundTypeOrOptions === 'object' && soundTypeOrOptions !== null) {
      soundType = soundTypeOrOptions.soundType ?? soundTypeOrOptions.type ?? 'footsteps';
      position = soundTypeOrOptions.position ?? positionArg;
      intensity = soundTypeOrOptions.intensity ?? soundTypeOrOptions.volume ?? 1.0;
      duration = soundTypeOrOptions.duration ?? durationArg;
    }

    if (!position) return false;
    const soundPos = position.isVector3 ? position : new THREE.Vector3(position.x ?? 0, position.y ?? 0, position.z ?? 0);
    const dist = this.position.distanceTo(soundPos);

    let hearingRadius = 25.0;
    const normType = String(soundType).toLowerCase();
    if (normType.includes('plasma') || normType.includes('caster')) {
      hearingRadius = 75.0;
    } else if (normType.includes('roar') || normType.includes('screech')) {
      hearingRadius = 85.0;
    } else if (normType.includes('explosion') || normType.includes('bomb')) {
      hearingRadius = 100.0;
    }
    hearingRadius *= Math.max(0.2, Number(intensity) || 1.0);

    if (dist > hearingRadius) return false;

    this.mesh.userData.lastHeardSound = {
      soundType: normType,
      position: soundPos.clone(),
      distance: dist,
      timestamp: Date.now(),
    };

    this.lurePosition ??= new THREE.Vector3();
    this.lurePosition.copy(soundPos);
    this.lurePosition.y = this.position.y;
    this.lureTimer = Math.max(this.lureTimer, duration);
    this.mesh.userData.investigatingLure = true;

    const isHumanoid = this.lodProfile?.family === 'humanoid';
    const isXeno = this.lodProfile?.family === 'xeno' || this.lodProfile?.family === 'facehugger';

    if (normType.includes('plasma') || normType.includes('roar')) {
      if (isHumanoid) {
        const healthRatio = this.maxHealth > 0 ? this.health / this.maxHealth : 1;
        if (healthRatio < 0.45) {
          this.transitionTo('wounded_retreat', 'sound_panic');
        } else if (this.behaviorKind === 'cover_burst' || this._coverTarget || this.coverSearchRange > 0) {
          this.transitionTo('cover', 'sound_incoming_fire');
          this._inCover = false;
        } else {
          this.transitionTo('alert', 'sound_detection');
        }
      } else if (isXeno) {
        this.transitionTo('stalk', 'sound_stalking');
      } else {
        this.transitionTo('alert', 'sound_detection');
      }
    } else {
      this.transitionTo('investigate', 'sound_investigation');
    }

    return true;
  }

  getAimPoint(target = new THREE.Vector3()) {
    const { localBounds, localHeadTop } = this.physicalScale;
    const top = localHeadTop || localBounds.max[1];
    target.set(0, localBounds.min[1] + (top - localBounds.min[1]) * 0.58, 0);
    return this.mesh.localToWorld(target);
  }

  getProjectileOrigin(target = new THREE.Vector3()) {
    const { localBounds, localHeadTop, groundOffset } = this.physicalScale;
    const humanoid = this.lodProfile.family === 'humanoid';
    const height = localBounds.max[1] - localBounds.min[1];
    const muzzle = this.mesh.userData.humanoidWeaponMuzzle;
    if (humanoid && Array.isArray(muzzle) && muzzle.length === 3 && muzzle.every(Number.isFinite)) {
      target.fromArray(muzzle);
      target.y += groundOffset;
      target.z += 0.025;
      return this.mesh.localToWorld(target);
    }
    target.set(humanoid ? 0.4 : 0,
      humanoid ? 1.4 + groundOffset : localBounds.min[1] + height * 0.65,
      localBounds.max[2] + 0.025);
    return this.mesh.localToWorld(target);
  }

  _updateVisualLod(player) {
    const playerPosition = getPlayerPosition(player);
    if (
      !playerPosition
      || !Number.isFinite(playerPosition.x)
      || !Number.isFinite(playerPosition.y)
      || !Number.isFinite(playerPosition.z)
      || !this.position?.isVector3
    ) return this.lodLevel;

    const distance = Math.hypot(
      playerPosition.x - this.position.x,
      playerPosition.y - this.position.y,
      playerPosition.z - this.position.z,
    );
    const nextLevel = this.lodLevel === 'distant'
      ? (distance <= this.lodProfile.returnDistance ? 'detailed' : 'distant')
      : (distance >= this.lodProfile.switchDistance ? 'distant' : 'detailed');

    this.lodLevel = nextLevel;
    for (const visual of this.detailedVisuals) visual.visible = nextLevel === 'detailed';
    this.detailedGroup.userData.detailedVisible = nextLevel === 'detailed';
    this.lodGroup.visible = nextLevel === 'distant';
    this.lodMetrics.activeLevel = nextLevel;
    this.lodMetrics.lastDistance = distance;
    this.mesh.userData.activeLod = nextLevel;
    return nextLevel;
  }

  _setAmbientState(state, signals) {
    const previousState = this.ambientState;
    this.ambientState = state;
    this.mesh.userData.ambientState = state;
    this.mesh.userData.ambientAlerted = state === 'chase';
    if (previousState !== state && state === 'chase') {
      signals.push({
        type: 'log',
        sourceId: this.id,
        sourceType: this.type,
        message: `${this.name} détecte une intrusion dans son territoire.`,
      });
    }
  }

  _choosePatrolTarget() {
    const seed = [...this.id].reduce((total, character) => total + character.charCodeAt(0), 0);
    this._patrolCycle += 1;
    const angle = (seed * 0.071) + (this._patrolCycle * 2.3999632297);
    const radiusScale = 0.55 + (((seed + this._patrolCycle) % 4) * 0.1);
    const radius = this.patrolRadius * radiusScale;
    this.patrolTarget.set(
      this.territoryCenter.x + (Math.sin(angle) * radius),
      this.territoryCenter.y,
      this.territoryCenter.z + (Math.cos(angle) * radius),
    );
    this.patrolTimer = 3.5 + ((seed + this._patrolCycle) % 4);
  }

  _moveAmbient(target, dt, stopDistance = 0.45, movementSpeed = this.speed) {
    direction.subVectors(target, this.position);
    direction.y = 0;
    const distance = direction.length();
    if (distance <= stopDistance || distance <= 0.0001) return false;
    direction.normalize();
    const travel = Math.min(distance - stopDistance, movementSpeed * dt);
    this.position.addScaledVector(direction, Math.max(0, travel));
    this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
    return true;
  }

  _updateAmbient(dt, playerPosition, signals) {
    const territoryDistance = Math.hypot(
      this.position.x - this.territoryCenter.x,
      this.position.z - this.territoryCenter.z,
    );
    let playerDistance = Infinity;
    let playerTerritoryDistance = Infinity;
    if (playerPosition) {
      playerDistance = Math.hypot(playerPosition.x - this.position.x, playerPosition.z - this.position.z);
      playerTerritoryDistance = Math.hypot(playerPosition.x - this.territoryCenter.x, playerPosition.z - this.territoryCenter.z);
    }
    const playerInsideTerritory = playerDistance <= this.aggressionRange && playerTerritoryDistance <= this.leashRadius;

    if (territoryDistance > this.leashRadius || (!playerInsideTerritory && territoryDistance > this.patrolRadius)) {
      this._setAmbientState('return', signals);
      const stillReturning = this._moveAmbient(this.territoryCenter, dt, 0.65, this.speed * 1.1);
      if (!stillReturning) this._setAmbientState('patrol', signals);
      return false;
    }

    if (playerInsideTerritory) {
      this._setAmbientState('chase', signals);
      return true;
    }

    this._setAmbientState('patrol', signals);
    this.patrolTimer = Math.max(0, this.patrolTimer - dt);
    const patrolDistance = Math.hypot(this.position.x - this.patrolTarget.x, this.position.z - this.patrolTarget.z);
    if (this.patrolTimer === 0 || patrolDistance < 0.65) this._choosePatrolTarget();
    this._moveAmbient(this.patrolTarget, dt, 0.55, this.speed * 0.62);
    return false;
  }

  _nearbyAllies(allies, radius, compatibleTypes = null) {
    if (!Array.isArray(allies) || radius <= 0) return [];
    const radiusSquared = radius * radius;
    return allies.filter((ally) => {
      if (!ally || ally === this || ally.isDead || ally._disposed || !ally.position?.isVector3) return false;
      if (compatibleTypes && !compatibleTypes.has(ally.type)) return false;
      return this.position.distanceToSquared(ally.position) <= radiusSquared;
    });
  }

  _moveAwayFrom(targetPosition, dt, speedMultiplier = 1) {
    direction.subVectors(this.position, targetPosition);
    direction.y = 0;
    if (direction.lengthSq() <= 0.0001 || dt <= 0) return false;
    direction.normalize();
    this.position.addScaledVector(direction, this.speed * speedMultiplier * dt);
    this.mesh.rotation.y = Math.atan2(-direction.x, -direction.z);
    return true;
  }

  _moveTowardTactical(targetPosition, dt, stopDistance = 0.55, speedMultiplier = 1) {
    direction.subVectors(targetPosition, this.position);
    direction.y = 0;
    const distance = direction.length();
    if (distance <= stopDistance || distance <= 0.0001 || dt <= 0) return false;
    direction.normalize();
    this.position.addScaledVector(direction, Math.min(distance - stopDistance, this.speed * speedMultiplier * dt));
    this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
    return true;
  }

  _resolveCoverTarget(targetPosition) {
    direction.subVectors(targetPosition, this.position);
    direction.y = 0;
    if (direction.lengthSq() <= 0.0001) direction.set(0, 0, 1);
    direction.normalize();
    const lateralX = -direction.z * this._coverSide;
    const lateralZ = direction.x * this._coverSide;
    return new THREE.Vector3(
      this.position.x + (lateralX * 3.4) - (direction.x * 1.2),
      this.position.y,
      this.position.z + (lateralZ * 3.4) - (direction.z * 1.2),
    );
  }

  _updateV19Behavior(dt, { targetPosition, distance, allies }, signals) {
    if (this.behaviorKind === 'pack_leader' || this.behaviorKind === 'pack_charger') {
      const packAllies = this._nearbyAllies(allies, this.packRadius, PACK_HOUND_TYPES);
      this._activePackSize = 1 + packAllies.length;
      this.mesh.userData.packSize = this._activePackSize;
      if (distance <= this.packRadius && this.behaviorCooldown === 0) {
        const damageMultiplier = 1 + Math.min(
          this.packDamageCap,
          packAllies.length * this.packDamagePerAlly,
        );
        const rallyBonus = damageMultiplier - 1;
        this._packRallyTimer = this.rallyDuration;
        this._packRallyBonus = rallyBonus;
        for (const ally of packAllies) {
          ally._packRallyTimer = Math.max(ally._packRallyTimer ?? 0, this.rallyDuration);
          ally._packRallyBonus = Math.max(ally._packRallyBonus ?? 0, rallyBonus);
          ally._activePackSize = this._activePackSize;
          if (ally.mesh?.userData) ally.mesh.userData.packSize = this._activePackSize;
        }
        this.behaviorCooldown = this.behaviorInterval;
        signals.push({
          type: 'pack_rally',
          sourceId: this.id,
          sourceType: this.type,
          allyIds: packAllies.map((ally) => ally.id),
          packSize: this._activePackSize,
          radius: this.packRadius,
          duration: this.rallyDuration,
          damageMultiplier,
        });
        signals.push({
          type: 'log',
          sourceId: this.id,
          sourceType: this.type,
          message: `${this.name} coordonne une attaque de meute.`,
        });
      }
      return false;
    }

    if (this.behaviorKind === 'evasive_prey') {
      const healthRatio = this.maxHealth > 0 ? this.health / this.maxHealth : 0;
      if (healthRatio <= this.fleeHealthRatio && distance <= this.fleeRange) {
        const moved = this._moveAwayFrom(targetPosition, dt, this.evadeSpeedMultiplier);
        this.mesh.userData.tacticalState = 'flee';
        if (moved && this.behaviorCooldown === 0) {
          this.behaviorCooldown = this.behaviorInterval;
          signals.push({
            type: 'tactical_move', sourceId: this.id, sourceType: this.type,
            mode: 'flee', speedMultiplier: this.evadeSpeedMultiplier,
          });
        }
        return true;
      }
      if (distance <= this.evadeRange && this.behaviorCooldown === 0 && dt > 0) {
        direction.subVectors(targetPosition, this.position);
        direction.y = 0;
        if (direction.lengthSq() > 0.0001) {
          direction.normalize();
          const forwardX = direction.x;
          direction.x = -direction.z * this._evadeSide;
          direction.z = forwardX * this._evadeSide;
          this.position.addScaledVector(direction, this.speed * this.evadeSpeedMultiplier * dt);
          this.mesh.rotation.y = Math.atan2(forwardX, direction.x * -this._evadeSide);
          this._evadeSide *= -1;
          this.behaviorCooldown = this.behaviorInterval;
          this.mesh.userData.tacticalState = 'evade';
          signals.push({
            type: 'tactical_move', sourceId: this.id, sourceType: this.type,
            mode: 'evade', speedMultiplier: this.evadeSpeedMultiplier,
          });
          return true;
        }
      }
      this.mesh.userData.tacticalState = 'engage';
      return false;
    }
    if (this.behaviorKind === 'cover_burst') {
      this._coverTarget ??= this._resolveCoverTarget(targetPosition);
      const coverDistance = this.position.distanceTo(this._coverTarget);
      if (coverDistance > 0.6) {
        const moved = this._moveTowardTactical(this._coverTarget, dt, 0.55, 1.15);
        this._inCover = false;
        this.mesh.userData.tacticalState = 'seek_cover';
        if (moved && this.behaviorCooldown === 0) {
          this.behaviorCooldown = this.behaviorInterval;
          signals.push({
            type: 'tactical_move', sourceId: this.id, sourceType: this.type,
            mode: 'seek_cover', coverPosition: this._coverTarget.clone(),
          });
        }
        return true;
      }
      const justEnteredCover = !this._inCover;
      this._inCover = true;
      if (this.coverHoldDuration > 0) {
        if (justEnteredCover) this._coverHoldTimer = this.coverHoldDuration;
        else this._coverHoldTimer = Math.max(0, this._coverHoldTimer - dt);
        if (this._coverHoldTimer === 0) {
          this._coverSide *= -1;
          this._coverTarget = this._resolveCoverTarget(targetPosition);
          this._inCover = false;
          this.mesh.userData.tacticalState = 'relocate_cover';
          signals.push({
            type: 'tactical_move', sourceId: this.id, sourceType: this.type,
            mode: 'relocate_cover', coverPosition: this._coverTarget.clone(),
          });
          return true;
        }
      }
      this.mesh.userData.tacticalState = 'in_cover';
      return false;
    }

    if (this.behaviorKind === 'net_reposition') {
      if (this._netRepositionTimer > 0) {
        this._netRepositionTimer = Math.max(0, this._netRepositionTimer - dt);
        const moved = this._moveAwayFrom(targetPosition, dt, 1.3);
        this.mesh.userData.tacticalState = 'net_reposition';
        if (moved && !this._netRepositionAnnounced) {
          this._netRepositionAnnounced = true;
          signals.push({
            type: 'tactical_move', sourceId: this.id, sourceType: this.type,
            mode: 'net_reposition', duration: this.netRepositionDuration,
          });
        }
        if (this._netRepositionTimer === 0) this._netRepositionAnnounced = false;
        return true;
      }
      if (distance < this.minimumRange) {
        const moved = this._moveAwayFrom(targetPosition, dt, 1.15);
        this.mesh.userData.tacticalState = 'create_net_range';
        if (moved && this.behaviorCooldown === 0) {
          this.behaviorCooldown = this.behaviorInterval;
          signals.push({
            type: 'tactical_move', sourceId: this.id, sourceType: this.type,
            mode: 'create_net_range', preferredRange: this.minimumRange,
          });
        }
        return true;
      }
      this.mesh.userData.tacticalState = 'aim_net';
      return false;
    }


    if (this.behaviorKind === 'suppressor' && distance < this.minimumRange) {
      const moved = this._moveAwayFrom(targetPosition, dt, 1.18);
      this.mesh.userData.tacticalState = 'reposition';
      if (moved && this.behaviorCooldown === 0) {
        this.behaviorCooldown = this.behaviorInterval;
        signals.push({
          type: 'tactical_move', sourceId: this.id, sourceType: this.type,
          mode: 'backpedal', preferredRange: this.minimumRange,
        });
      }
      return true;
    }

    if (this.behaviorKind === 'combat_support' && this.behaviorCooldown === 0) {
      const woundedAllies = this._nearbyAllies(allies, this.supportRange, SYNTHETIC_SUPPORT_TYPES)
        .filter((ally) => ally.health < ally.maxHealth)
        .sort((left, right) => (left.health / left.maxHealth) - (right.health / right.maxHealth));
      const supportTarget = woundedAllies[0];
      if (supportTarget) {
        const repair = supportTarget.restoreHealth(this.supportAmount);
        if (repair.restored > 0) {
          this.behaviorCooldown = this.behaviorInterval;
          this.mesh.userData.tacticalState = 'support';
          signals.push({
            type: 'support_ally', sourceId: this.id, sourceType: this.type,
            targetId: supportTarget.id, amount: repair.restored, radius: this.supportRange,
          });
          return true;
        }
      }
      if (this.maxHealth > 0 && this.health / this.maxHealth <= this.selfRepairRatio) {
        const repair = this.restoreHealth(this.supportAmount * 0.5);
        if (repair.restored > 0) {
          this.behaviorCooldown = this.behaviorInterval;
          this.mesh.userData.tacticalState = 'self_repair';
          signals.push({
            type: 'support_self', sourceId: this.id, sourceType: this.type, amount: repair.restored,
          });
          return true;
        }
      }
    }

    if (this.behaviorKind === 'ambush_pounce') {
      if (this._ambushState === 'concealed') {
        this.mesh.userData.tacticalState = 'concealed';
        if (distance > this.ambushTriggerRange) return true;
        this._ambushState = 'windup';
        this._ambushTimer = this.ambushWindup;
        this.mesh.userData.ambushState = this._ambushState;
        this.mesh.userData.tacticalState = 'ambush_windup';
        signals.push({
          type: 'telegraph', sourceId: this.id, sourceType: this.type,
          attackKind: 'ambush', duration: this.ambushWindup,
          message: `${this.name} jaillit de sa cache.`,
        });
        return true;
      }
      if (this._ambushState === 'windup') {
        this._ambushTimer = Math.max(0, this._ambushTimer - dt);
        if (this._ambushTimer > 0) return true;
        this._ambushState = 'pounce';
        this.mesh.userData.ambushState = this._ambushState;
        this.mesh.userData.tacticalState = 'pounce';
      }
    }

    return false;
  }

  update(delta, { player, allies = [] } = {}) {
    const signals = [];
    if (this._disposed || this.isDead) return signals;

    this._updateVisualLod(player);
    const dt = Math.max(0, Number(delta) || 0);
    if (dt > 0) {
      this._animPhase += dt;
    }
    if (this._painFlinchTimer > 0) {
      this._painFlinchTimer = Math.max(0, this._painFlinchTimer - dt);
      if (this._painFlinchTimer === 0) {
        this.mesh.userData.isFlinching = false;
      }
    }
    if (this._recoilFlinchTimer > 0) {
      this._recoilFlinchTimer = Math.max(0, this._recoilFlinchTimer - dt);
      if (this._recoilFlinchTimer === 0) {
        this.mesh.userData.isRecoilFlinching = false;
      }
    }
    if (this._suppressionTimer > 0) {
      this._suppressionTimer = Math.max(0, this._suppressionTimer - dt);
      if (this._suppressionTimer === 0) {
        this.mesh.userData.isSuppressed = false;
      }
    }
    if (this._closePlasmaTimer > 0) {
      this._closePlasmaTimer = Math.max(0, this._closePlasmaTimer - dt);
      if (this._closePlasmaTimer === 0) {
        this.mesh.userData.isUnderPlasmaFire = false;
      }
    }
    if (this.isNetted) {
      this._isCharging = false;
      this.chargeWindupTimer = 0;
      this.mesh.userData.isCharging = false;
      this.netTimer = Math.max(0, this.netTimer - dt);
      if (this.netTimer === 0) {
        this.isNetted = false;
        this.mesh.userData.isNetted = false;
        signals.push({ type: 'log', sourceId: this.id, message: `${this.name} se libère du filet.` });
      }
      return signals;
    }

    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.behaviorCooldown = Math.max(0, this.behaviorCooldown - dt);
    this._packRallyTimer = Math.max(0, this._packRallyTimer - dt);
    this.lureTimer = Math.max(0, this.lureTimer - dt);
    if (this.lureTimer === 0 && this.lurePosition) {
      this.lurePosition = null;
      this.mesh.userData.investigatingLure = false;
    }
    const lureActive = this.lureTimer > 0 && this.lurePosition?.isVector3;
    const playerPosition = getPlayerPosition(player);
    let targetPosition = lureActive ? this.lurePosition : playerPosition;
    let shouldEngagePlayer = false;
    if (!lureActive && this.ambient) {
      shouldEngagePlayer = this._updateAmbient(dt, playerPosition, signals);
      if (!shouldEngagePlayer) {
        this.transitionTo('patrol', 'ambient_patrol');
        return signals;
      }
      targetPosition = playerPosition;
    }
    if (!targetPosition) {
      this.transitionTo('patrol', 'no_target');
      return signals;
    }

    if (lureActive) {
      this.transitionTo('investigate', 'investigating_lure');
    } else if (this._inCover) {
      this.transitionTo('cover', 'in_cover');
    } else if (this.mesh.userData.tacticalState === 'seek_cover' || this.mesh.userData.tacticalState === 'relocate_cover') {
      this.transitionTo('cover', 'seeking_cover');
    } else if (this.mesh.userData.tacticalState === 'flee') {
      this.transitionTo('wounded_retreat', 'retreating');
    } else if (this.mesh.userData.tacticalState === 'evade' || this.mesh.userData.tacticalState === 'flank') {
      this.transitionTo('flank', 'flanking');
    } else if (this._ambushState === 'concealed') {
      this.transitionTo('stalk', 'ambush_concealed');
    } else if (this._isPouncing) {
      this.transitionTo('stalk', 'pounce_windup');
    } else {
      this.transitionTo('engage', 'combat');
    }

    direction.subVectors(targetPosition, this.position);
    direction.y = 0;
    const distance = direction.length();

    if (lureActive) {
      this._isCharging = false;
      this.chargeWindupTimer = 0;
      this.mesh.userData.isCharging = false;
      if (distance > 1.2 && distance > 0.0001) {
        direction.normalize();
        this.position.addScaledVector(direction, Math.min(distance - 1.2, this.speed * dt));
        this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      }
      return signals;
    }

    const behaviorHandled = this._updateV19Behavior(
      dt,
      { player, targetPosition, distance, allies },
      signals,
    );
    if (this._inCover || this.mesh.userData.tacticalState === 'seek_cover') {
      this.transitionTo('cover', 'tactical_cover');
    } else if (this.mesh.userData.tacticalState === 'evade') {
      this.transitionTo('flank', 'tactical_evade');
    } else if (this.mesh.userData.tacticalState === 'flee') {
      this.transitionTo('wounded_retreat', 'tactical_flee');
    } else if (this.mesh.userData.tacticalState === 'ambush_windup') {
      this._recordDiegeticCue('xeno_pounce_telegraph');
    }
    if (behaviorHandled) return signals;

    direction.subVectors(targetPosition, this.position);
    direction.y = 0;
    const tacticalDistance = direction.length();

    if (
      PACK_HOUND_TYPES.has(this.type)
      && isPlayerCloaked(player)
      && tacticalDistance <= this.detectionRange
      && this.attackCooldown === 0
    ) {
      signals.push({
        type: 'reveal_cloak',
        sourceId: this.id,
        target: player,
        radius: this.detectionRange,
        duration: 2.4,
      });
      signals.push({ type: 'log', sourceId: this.id, message: 'Le molosse évente la position camouflée.' });
      this.attackCooldown = this.attackInterval;
    }

    const isXenoHunter = (this.lodProfile?.family === 'xeno') && this.behaviorKind !== 'ambush_pounce';
    if (isXenoHunter && tacticalDistance > this.attackRange && tacticalDistance <= 8.5 && this.attackCooldown === 0) {
      if (!this._isPouncing) {
        this._isPouncing = true;
        this._pounceTelegraphTimer = 0.35;
        this.mesh.userData.isTelegraphingPounce = true;
        this.transitionTo('stalk', 'pounce_preparation');
        this._recordDiegeticCue('xeno_pounce_telegraph');
        signals.push({
          type: 'telegraph',
          sourceId: this.id,
          sourceType: this.type,
          attackKind: 'pounce',
          duration: 0.35,
          message: `${this.name} s'arc-boute et prépare son bond mortel.`,
        });
        return signals;
      }
    }
    if (this._isPouncing && this._pounceTelegraphTimer > 0) {
      this._pounceTelegraphTimer = Math.max(0, this._pounceTelegraphTimer - dt);
      if (tacticalDistance > 0.0001) this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      if (this._pounceTelegraphTimer > 0) return signals;
      this.mesh.userData.isTelegraphingPounce = false;
    }

    const shouldCharge = this.attackKind === 'charge'
      && tacticalDistance > this.attackRange
      && tacticalDistance <= this.chargeRange;
    if (this._isCharging && this.chargeWindupTimer > 0) {
      this.chargeWindupTimer = Math.max(0, this.chargeWindupTimer - dt);
      this.mesh.userData.isCharging = true;
      if (tacticalDistance > 0.0001) this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      return signals;
    }
    if (shouldCharge && !this._isCharging) {
      this._isCharging = true;
      this.chargeWindupTimer = 0.45;
      this.mesh.userData.isCharging = true;
      if (tacticalDistance > 0.0001) this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      signals.push({
        type: 'telegraph',
        sourceId: this.id,
        sourceType: this.type,
        attackKind: 'charge',
        duration: 0.45,
        message: `${this.name} amorce une charge lourde.`,
      });
      return signals;
    }
    this._isCharging = shouldCharge;
    this.mesh.userData.isCharging = shouldCharge;

    if (tacticalDistance > this.attackRange && tacticalDistance > 0.0001) {
      const ambushMultiplier = this.behaviorKind === 'ambush_pounce' && this._ambushState === 'pounce'
        ? this.ambushSpeedMultiplier : 1;
      const pounceSpeedMultiplier = this._isPouncing ? 2.2 : 1;
      const movementSpeed = this.speed * (shouldCharge ? this.chargeMultiplier : 1) * ambushMultiplier * pounceSpeedMultiplier;
      const travel = Math.min(tacticalDistance - this.attackRange, movementSpeed * dt);
      direction.normalize();
      this.position.addScaledVector(direction, Math.max(0, travel));
      this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      return signals;
    }

    if (this.attackCooldown > 0) return signals;

    const signal = {
      type: 'attack_player',
      sourceId: this.id,
      sourceType: this.type,
      target: player,
      damage: this.damage,
      damageType: this.damageType,
      attackKind: this.attackKind,
    };

    if (this._packRallyTimer > 0 && this._packRallyBonus > 0) {
      const packBonus = this._packRallyBonus;
      signal.damage = Math.round(this.damage * (1 + packBonus));
      signal.coordinatedPack = true;
      signal.packSize = this._activePackSize;
    }
    if (this.behaviorKind === 'suppressor') {
      signal.suppression = true;
      signal.suppressionDuration = this.suppressionDuration;
      signal.burstCount = this.burstCount;
    }
    if (this.behaviorKind === 'ambush_pounce' && this._ambushState === 'pounce') {
      signal.ambush = true;
      signal.pounceSpeedMultiplier = this.ambushSpeedMultiplier;
      this._ambushState = 'engaged';
      this.mesh.userData.ambushState = this._ambushState;
      this.mesh.userData.tacticalState = 'engage';
    }
    if (this._isPouncing) {
      signal.pounce = true;
      this._isPouncing = false;
    }

    if (this.status || this.damageType === 'corrosion') {
      signal.status = this.status || 'corrosion';
      signal.statusDuration = this.statusDuration || 3.5;
    }
    if (this.secondaryStatus) {
      signal.secondaryStatus = this.secondaryStatus;
    }
    if (this.energyDrain > 0) {
      signal.energyDrain = this.energyDrain;
    }
    if (this.knockback > 0) {
      signal.knockback = this.knockback;
    }
    if (this.behaviorKind === 'cover_burst') {
      signal.fromCover = this._inCover;
      signal.burstCount = this.burstCount;
      signal.preferredRange = this.preferredRange;
    }
    if (this.behaviorKind === 'net_reposition') {
      signal.netProjectile = true;
      signal.repositionAfterShot = true;
      signal.snareDuration = this.statusDuration;
      this._netRepositionTimer = this.netRepositionDuration;
      this._netRepositionAnnounced = false;
      this.mesh.userData.tacticalState = 'net_fired';
    }
    if (this.attackKind === 'charge') {
      signal.heavy = true;
    }
    if (this.attackKind === 'projectile') {
      if (direction.lengthSq() > 0) this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
      signal.projectile = {
        origin: this.getProjectileOrigin(),
        direction: direction.lengthSq() > 0 ? direction.normalize().clone() : new THREE.Vector3(0, 0, 1),
        speed: this.projectileSpeed ?? (this.type === 'combat_synthetic' ? 24 : 31),
      };
      if (this.behaviorKind === 'suppressor') {
        signal.projectile.burstCount = this.burstCount;
        signal.projectile.spread = 0.055;
      }
      if (this.behaviorKind === 'cover_burst') {
        signal.projectile.burstCount = this.burstCount;
        signal.projectile.spread = 0.035;
      }
    }

    signals.push(signal);
    this.attackCooldown = this.attackInterval;
    const isHeavyAttack = Boolean(signal.heavy
      || this.weaponProfile?.archetype?.includes('autocannon')
      || this.weaponProfile?.archetype?.includes('flintlock')
      || this.weaponProfile?.archetype?.includes('hunting_rifle')
      || this.weaponProfile?.archetype?.includes('gauss')
      || this.weaponProfile?.archetype?.includes('cannon')
      || this.weaponProfile?.id?.includes('autocannon')
      || this.weaponProfile?.id?.includes('flintlock')
      || this.weaponProfile?.id?.includes('hunting_rifle'));
    if (isHeavyAttack) {
      this.triggerHeavyRecoilFlinch(0.35);
    }
    return signals;
  }

  hearMimicry(position, duration = 6) {
    if (this._disposed || this.isDead || !position) return false;
    const seconds = Math.max(0, Number(duration) || 0);
    if (seconds === 0) return false;
    this.lurePosition ??= new THREE.Vector3();
    setPosition(this.lurePosition, position);
    this.lurePosition.y = this.position.y;
    this.lureTimer = Math.max(this.lureTimer, seconds);
    this.mesh.userData.investigatingLure = true;
    if (this.ambient) {
      this.ambientState = 'investigate';
      this.mesh.userData.ambientState = 'investigate';
    }
    this.transitionTo('investigate', 'mimicry_lure');
    this._isCharging = false;
    this.chargeWindupTimer = 0;
    this.mesh.userData.isCharging = false;
    this.attackCooldown = Math.max(this.attackCooldown, 0.2);
    return true;
  }

  restoreHealth(amount) {
    if (this._disposed || this.isDead) {
      return { restored: 0, health: this.health, maxHealth: this.maxHealth };
    }
    const requested = Math.max(0, Number(amount) || 0);
    const restored = Math.min(requested, this.maxHealth - this.health);
    this.health += restored;
    if (restored > 0) {
      this.mesh.userData.lastRepairAmount = restored;
      this.mesh.userData.healthRatio = this.maxHealth > 0 ? this.health / this.maxHealth : 0;
    }
    return { restored, health: this.health, maxHealth: this.maxHealth };
  }

  takeDamage(amount, hitPosition) {
    if (this._disposed || this.isDead) {
      return { damage: 0, killed: this.isDead, remainingHealth: this.health };
    }

    const damage = Math.max(0, Number(amount) || 0);
    this.health = Math.max(0, this.health - damage);
    this.mesh.userData.healthRatio = this.maxHealth > 0 ? this.health / this.maxHealth : 0;

    let painReaction = false;
    if (damage >= 22 || (this.maxHealth > 0 && damage >= this.maxHealth * 0.2)) {
      painReaction = true;
      this._painFlinchTimer = 0.35;
      this.mesh.userData.isFlinching = true;
      this.mesh.userData.painReaction = true;
      this._recordDiegeticCue('pain_flinch_stagger');
    }

    let dismembered = false;
    const isXeno = this.lodProfile?.family === 'xeno' || this.type.startsWith('xeno_');
    if (isXeno && this.health > 0 && this.health <= this.maxHealth * 0.4 && !this.mesh.userData.dismembered) {
      dismembered = true;
      this.mesh.userData.dismembered = true;
      this.mesh.userData.tailSevered = true;
      this.mesh.userData.acidSplash = true;
      this._recordDiegeticCue('xeno_acid_spray');
      this.mesh.traverse((child) => {
        if (child.name?.includes('tail') || child.userData?.physicalPart === 'tail') {
          child.visible = false;
        }
      });
    }

    if (damage > 0 && this.behaviorKind === 'ambush_pounce' && this._ambushState === 'concealed') {
      this._ambushState = 'pounce';
      this._ambushTimer = 0;
      this.mesh.userData.ambushState = this._ambushState;
      this.mesh.userData.tacticalState = 'pounce';
    }
    if (damage > 0 && this.behaviorKind === 'cover_burst') {
      this._coverTarget = null;
      this._inCover = false;
      this._coverHoldTimer = 0;
      this._coverSide *= -1;
      this.mesh.userData.tacticalState = 'relocate_cover';
    }

    const isHumanoid = this.lodProfile?.family === 'humanoid';
    if (this.health > 0 && this.health <= this.maxHealth * 0.35) {
      if (isHumanoid || this.behaviorKind === 'evasive_prey') {
        this.transitionTo('wounded_retreat', 'critical_damage');
      }
    }

    if (this.health === 0) {
      this.isDead = true;
      this.isNetted = false;
      this.netTimer = 0;
      this.mesh.userData.isDead = true;
      this.mesh.userData.isNetted = false;
      this._isCharging = false;
      this.chargeWindupTimer = 0;
      this.mesh.userData.isCharging = false;
    }

    return { damage, killed: this.isDead, remainingHealth: this.health };
  }

  applyNet(duration = 3) {
    if (this._disposed || this.isDead) return false;
    this.isNetted = true;
    this.netTimer = Math.max(this.netTimer, Math.max(0, Number(duration) || 0));
    this.mesh.userData.isNetted = true;
    this._isCharging = false;
    this.chargeWindupTimer = 0;
    this.mesh.userData.isCharging = false;
    return true;
  }

  setVisionMode(mode = 'normal') {
    if (this._disposed) return false;
    this._visionMode = mode;
    this.mesh.userData.visionMode = mode;
    this.detailedGroup.userData.visionMode = mode;
    this.lodGroup.userData.visionMode = mode;
    this.mesh.traverse((node) => {
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (!material?.color) continue;
        if (mode === 'thermal') {
          const thermalColor = this.type === 'combat_synthetic' || this.type === 'weyland_field_synthetic'
            || this.type === 'owlf_cryo_commando' || this.type === 'seegson_working_joe' || this.type === 'p5000_power_loader'
            ? 0x74baff
            : this.type === 'thermal_trapper' || this.type === 'jungle_trapper'
              ? 0xffc24d
              : this.type === 'river_ghost'
                ? 0x73e6bd
              : this.type === 'genna_stalker' || this.type === 'genna_sporeback'
                ? 0x7ee83c
                : 0xff6a1f;
          material.color.setHex(thermalColor);
          const thermalEmissive = this.type === 'genna_stalker' || this.type === 'genna_sporeback'
            ? 0x245d0e
            : 0x6b1600;
          if (material.emissive) material.emissive.setHex(thermalEmissive);
          material.emissiveIntensity = 0.8;
        } else if (mode === 'tech') {
          material.color.setHex(0x4de8ff);
          if (material.emissive) material.emissive.setHex(0x063c48);
          material.emissiveIntensity = 0.55;
        } else {
          material.color.setHex(material.userData.baseColor ?? 0xffffff);
          if (material.emissive) material.emissive.setHex(material.userData.baseEmissive ?? 0x000000);
          material.emissiveIntensity = material.userData.baseEmissiveIntensity ?? 0;
        }
      }
    });
    return true;
  }

  dispose() {
    if (this._disposed) return false;
    this._disposed = true;
    this._isCharging = false;
    this.chargeWindupTimer = 0;
    this.mesh.userData.isCharging = false;

    if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    const geometries = new Set();
    const materialsToDispose = new Set();
    this.mesh.traverse((node) => {
      if (node.geometry) geometries.add(node.geometry);
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (material) materialsToDispose.add(material);
      }
    });
    for (const geometry of geometries) geometry.dispose?.();
    // Shared bitmap textures are cached separately and deliberately remain alive.
    for (const material of materialsToDispose) material.dispose?.();

    for (const projectile of this.projectiles) {
      projectile?.dispose?.();
      if (projectile?.mesh?.parent) projectile.mesh.parent.remove(projectile.mesh);
    }
    this.projectiles.length = 0;
    this.mesh.userData.huntNpc = null;
    this.detailedGroup.userData.disposed = true;
    this.lodGroup.userData.disposed = true;
    this.lodMetrics.activeLevel = 'disposed';
    this.mesh.userData.activeLod = 'disposed';
    return true;
  }
}

export default HuntNPC;

const makeWeaponBallisticProfile = (
  id,
  {
    damage = 16,
    cooldown = 1.15,
    rangeM = 60,
    soundRadiusM = 65,
    projectileColor = 0xffa834,
    archetype = 'pulse_rifle',
    cadence = 'burst',
    damageType = 'ballistic',
  } = {},
) => Object.freeze({
  id,
  damage,
  cooldown,
  rangeM,
  soundRadiusM,
  projectileColor,
  archetype,
  cadence,
  damageType,
});

export const NPC_WEAPON_BALLISTIC_PROFILES = Object.freeze({
  // Base & Vague 1–7 Canonical Arsenal
  npc_wep_m41a_pulse_rifle: makeWeaponBallisticProfile('npc_wep_m41a_pulse_rifle', {
    damage: 18, cooldown: 0.95, rangeM: 60, soundRadiusM: 72, projectileColor: 0xffb347, archetype: 'pulse_rifle', cadence: 'burst_4', damageType: 'ballistic',
  }),
  npc_wep_m56_smartgun: makeWeaponBallisticProfile('npc_wep_m56_smartgun', {
    damage: 22, cooldown: 0.75, rangeM: 90, soundRadiusM: 88, projectileColor: 0xffd166, archetype: 'smartgun_heavy', cadence: 'auto_tracking', damageType: 'ballistic',
  }),
  npc_wep_minigun_ol_painless: makeWeaponBallisticProfile('npc_wep_minigun_ol_painless', {
    damage: 26, cooldown: 0.65, rangeM: 120, soundRadiusM: 110, projectileColor: 0xff9f1c, archetype: 'rotary_minigun', cadence: 'rotary_3000rpm', damageType: 'ballistic',
  }),
  npc_wep_m16a1_m203_dutch: makeWeaponBallisticProfile('npc_wep_m16a1_m203_dutch', {
    damage: 19, cooldown: 1.05, rangeM: 70, soundRadiusM: 82, projectileColor: 0xffbf69, archetype: 'assault_grenadier', cadence: 'burst_3_gl', damageType: 'ballistic',
  }),
  npc_wep_comanche_bow_naru: makeWeaponBallisticProfile('npc_wep_comanche_bow_naru', {
    damage: 21, cooldown: 1.45, rangeM: 40, soundRadiusM: 12, projectileColor: 0x80ed99, archetype: 'stealth_bow', cadence: 'single_drawn', damageType: 'toxin',
  }),
  npc_wep_owlf_cryo_blaster: makeWeaponBallisticProfile('npc_wep_owlf_cryo_blaster', {
    damage: 14, cooldown: 1.6, rangeM: 21, soundRadiusM: 38, projectileColor: 0x73dcff, archetype: 'cryo_projector', cadence: 'continuous_jet', damageType: 'cryo',
  }),
  npc_wep_desert_eagle_50ae: makeWeaponBallisticProfile('npc_wep_desert_eagle_50ae', {
    damage: 24, cooldown: 1.25, rangeM: 35, soundRadiusM: 78, projectileColor: 0xffca3a, archetype: 'heavy_handgun', cadence: 'semi_heavy', damageType: 'impact',
  }),
  npc_wep_spas12_shotgun: makeWeaponBallisticProfile('npc_wep_spas12_shotgun', {
    damage: 25, cooldown: 1.35, rangeM: 25, soundRadiusM: 80, projectileColor: 0xff924c, archetype: 'combat_shotgun', cadence: 'semi_scatter', damageType: 'impact',
  }),
  npc_wep_avp_anchor_shotgun: makeWeaponBallisticProfile('npc_wep_avp_anchor_shotgun', {
    damage: 23, cooldown: 1.4, rangeM: 30, soundRadiusM: 76, projectileColor: 0xffa652, archetype: 'expedition_shotgun', cadence: 'pump_slug', damageType: 'impact',
  }),
  npc_wep_avpr_m4a1_national_guard: makeWeaponBallisticProfile('npc_wep_avpr_m4a1_national_guard', {
    damage: 17, cooldown: 1.0, rangeM: 60, soundRadiusM: 74, projectileColor: 0xffc46b, archetype: 'tactical_carbine', cadence: 'burst_3', damageType: 'ballistic',
  }),
  npc_wep_seegson_stun_baton: makeWeaponBallisticProfile('npc_wep_seegson_stun_baton', {
    damage: 15, cooldown: 1.15, rangeM: 3, soundRadiusM: 22, projectileColor: 0x65e8ff, archetype: 'shock_melee', cadence: 'melee_surge', damageType: 'energy',
  }),
  npc_wep_blaser_r93_sniper: makeWeaponBallisticProfile('npc_wep_blaser_r93_sniper', {
    damage: 34, cooldown: 2.1, rangeM: 200, soundRadiusM: 95, projectileColor: 0xffee88, archetype: 'sniper_rifle', cadence: 'bolt_precision', damageType: 'ballistic',
  }),

  // Vague 8 Canonical Arsenal
  weapon_dark_river_machete_flint: makeWeaponBallisticProfile('weapon_dark_river_machete_flint', {
    damage: 24, cooldown: 0.9, rangeM: 4, soundRadiusM: 16, projectileColor: 0xc5d0ce, archetype: 'jungle_blade_trap', cadence: 'melee_slash', damageType: 'laceration',
  }),
  weapon_nemesis_webley_revolver: makeWeaponBallisticProfile('weapon_nemesis_webley_revolver', {
    damage: 22, cooldown: 1.3, rangeM: 35, soundRadiusM: 74, projectileColor: 0xffb703, archetype: 'service_revolver', cadence: 'double_action_6', damageType: 'ballistic',
  }),
  weapon_pala_tranq_dart_rifle: makeWeaponBallisticProfile('weapon_pala_tranq_dart_rifle', {
    damage: 14, cooldown: 1.2, rangeM: 45, soundRadiusM: 24, projectileColor: 0x56cfe1, archetype: 'neuro_tranq_rifle', cadence: 'semi_pneumatic', damageType: 'toxin',
  }),
  weapon_phalanx_obsidian_spear: makeWeaponBallisticProfile('weapon_phalanx_obsidian_spear', {
    damage: 26, cooldown: 1.05, rangeM: 6, soundRadiusM: 18, projectileColor: 0x9d4edd, archetype: 'acidproof_phalanx_spear', cadence: 'phalanx_thrust', damageType: 'laceration',
  }),
  weapon_extinction_iron_bear_gauss: makeWeaponBallisticProfile('weapon_extinction_iron_bear_gauss', {
    damage: 38, cooldown: 1.75, rangeM: 110, soundRadiusM: 96, projectileColor: 0x48bfe3, archetype: 'heavy_gauss_cannon', cadence: 'magnetic_burst', damageType: 'kinetic_piercing',
  }),
  weapon_kseries_acid_tail_spurt: makeWeaponBallisticProfile('weapon_kseries_acid_tail_spurt', {
    damage: 27, cooldown: 1.15, rangeM: 25, soundRadiusM: 42, projectileColor: 0xaacc00, archetype: 'bio_acid_projector', cadence: 'pressurized_spurt', damageType: 'corrosion',
  }),

  // Vague 8 & Vague 9 Canonical Expansion Weapons (wpn_*)
  wpn_tartarus_heavy_plasma: makeWeaponBallisticProfile('wpn_tartarus_heavy_plasma', {
    damage: 42, cooldown: 1.85, rangeM: 95, soundRadiusM: 88, projectileColor: 0x00f5d4, archetype: 'heavy_plasma_caster', cadence: 'charged_plasma_orb', damageType: 'energy',
  }),
  wpn_starseer_solar_staff: makeWeaponBallisticProfile('wpn_starseer_solar_staff', {
    damage: 36, cooldown: 1.45, rangeM: 75, soundRadiusM: 64, projectileColor: 0xffbe0b, archetype: 'solar_relic_staff', cadence: 'harmonic_solar_lance', damageType: 'energy',
  }),
  wpn_anacharsis_rivet_turret: makeWeaponBallisticProfile('wpn_anacharsis_rivet_turret', {
    damage: 24, cooldown: 0.7, rangeM: 55, soundRadiusM: 84, projectileColor: 0xff7b00, archetype: 'industrial_rivet_turret', cadence: 'auto_pneumatic_salvo', damageType: 'ballistic',
  }),
  wpn_moriah_pulse_carbine: makeWeaponBallisticProfile('wpn_moriah_pulse_carbine', {
    damage: 20, cooldown: 0.9, rangeM: 68, soundRadiusM: 74, projectileColor: 0xffa62b, archetype: 'colonial_pulse_carbine', cadence: 'burst_4_caseless', damageType: 'ballistic',
  }),
  wpn_anchorpoint_incinerator_mk2: makeWeaponBallisticProfile('wpn_anchorpoint_incinerator_mk2', {
    damage: 28, cooldown: 1.1, rangeM: 32, soundRadiusM: 58, projectileColor: 0xff4d00, archetype: 'pressurized_incinerator', cadence: 'continuous_napalm_stream', damageType: 'thermal',
  }),
  wpn_freya_mining_laser_drill: makeWeaponBallisticProfile('wpn_freya_mining_laser_drill', {
    damage: 31, cooldown: 1.25, rangeM: 42, soundRadiusM: 62, projectileColor: 0xff006e, archetype: 'industrial_mining_laser', cadence: 'continuous_thermal_beam', damageType: 'thermal',
  }),
  wpn_rage_war_boarding_cannon: makeWeaponBallisticProfile('wpn_rage_war_boarding_cannon', {
    damage: 40, cooldown: 1.9, rangeM: 85, soundRadiusM: 94, projectileColor: 0xfb5607, archetype: 'heavy_boarding_cannon', cadence: 'breach_shell_salvo', damageType: 'explosive',
  }),
  wpn_stern_biodome_tranq_lance: makeWeaponBallisticProfile('wpn_stern_biodome_tranq_lance', {
    damage: 16, cooldown: 1.3, rangeM: 48, soundRadiusM: 26, projectileColor: 0x72efdd, archetype: 'biodome_tranq_lance', cadence: 'pneumatic_neuro_dart', damageType: 'toxin',
  }),
  wpn_yellowstone_ranger_45_70_lever: makeWeaponBallisticProfile('wpn_yellowstone_ranger_45_70_lever', {
    damage: 33, cooldown: 1.5, rangeM: 90, soundRadiusM: 86, projectileColor: 0xffd166, archetype: 'lever_action_big_bore', cadence: 'lever_repeat_45_70', damageType: 'ballistic',
  }),
  wpn_kleist_charon_shock_baton: makeWeaponBallisticProfile('wpn_kleist_charon_shock_baton', {
    damage: 19, cooldown: 0.95, rangeM: 3.5, soundRadiusM: 28, projectileColor: 0x4cc9f0, archetype: 'charon_neural_baton', cadence: 'arc_discharge_strike', damageType: 'energy',
  }),
  wpn_mayakovsky_cyber_ant_laser: makeWeaponBallisticProfile('wpn_mayakovsky_cyber_ant_laser', {
    damage: 25, cooldown: 0.8, rangeM: 52, soundRadiusM: 34, projectileColor: 0x80ffdb, archetype: 'cyber_ant_micro_laser', cadence: 'precision_surgical_pulse', damageType: 'energy',
  }),
  wpn_gideon_lee_reverse_plasma_rifle: makeWeaponBallisticProfile('wpn_gideon_lee_reverse_plasma_rifle', {
    damage: 37, cooldown: 1.55, rangeM: 88, soundRadiusM: 79, projectileColor: 0x4895ef, archetype: 'reverse_engineered_plasma', cadence: 'overcharged_plasma_bolt', damageType: 'energy',
  }),
  wpn_perses_security_flechette_smg: makeWeaponBallisticProfile('wpn_perses_security_flechette_smg', {
    damage: 17, cooldown: 0.68, rangeM: 46, soundRadiusM: 54, projectileColor: 0x90e0ef, archetype: 'flechette_security_smg', cadence: 'high_rpm_flechette_burst', damageType: 'ballistic',
  }),

  // Vague 10 Canonical Expansion Weapons (wpn_*)
  wpn_nakai_desert_hunting_rifle: makeWeaponBallisticProfile('wpn_nakai_desert_hunting_rifle', {
    damage: 36, cooldown: 1.75, rangeM: 140, soundRadiusM: 92, projectileColor: 0xffe066, archetype: 'bolt_action_hunting_rifle', cadence: 'bolt_action_single', damageType: 'ballistic',
  }),
  wpn_adolini_flintlock_1715: makeWeaponBallisticProfile('wpn_adolini_flintlock_1715', {
    damage: 38, cooldown: 2.6, rangeM: 20, soundRadiusM: 85, projectileColor: 0xffaa44, archetype: 'black_powder_flintlock', cadence: 'single_shot_muzzleloader', damageType: 'impact',
  }),
  wpn_romulus_f44aa_pulse_rifle: makeWeaponBallisticProfile('wpn_romulus_f44aa_pulse_rifle', {
    damage: 22, cooldown: 0.85, rangeM: 75, soundRadiusM: 70, projectileColor: 0xff4d6d, archetype: 'smart_pulse_rifle', cadence: 'fast_burst_smart_assist', damageType: 'ballistic',
  }),
  wpn_berserker_max_autocannon: makeWeaponBallisticProfile('wpn_berserker_max_autocannon', {
    damage: 46, cooldown: 1.45, rangeM: 125, soundRadiusM: 115, projectileColor: 0xff3b00, archetype: 'heavy_motorized_autocannon', cadence: 'twin_autocannon_20mm', damageType: 'explosive',
  }),
  wpn_killer_clan_tusk_acid_spitter: makeWeaponBallisticProfile('wpn_killer_clan_tusk_acid_spitter', {
    damage: 29, cooldown: 1.2, rangeM: 28, soundRadiusM: 44, projectileColor: 0x70e000, archetype: 'bio_pressurized_acid_spitter', cadence: 'pressurized_acid_spray', damageType: 'corrosion',
  }),
  wpn_ryushi_ranch_harpoon_gun: makeWeaponBallisticProfile('wpn_ryushi_ranch_harpoon_gun', {
    damage: 32, cooldown: 1.55, rangeM: 38, soundRadiusM: 36, projectileColor: 0xc8d6e5, archetype: 'pneumatic_livestock_harpoon', cadence: 'pneumatic_tether_dart', damageType: 'kinetic_piercing',
  }),

  // Vague 11 Canonical Expansion Weapons (wpn_*)
  wpn_spratly_pirate_rpg7: makeWeaponBallisticProfile('wpn_spratly_pirate_rpg7', {
    damage: 52, cooldown: 3.2, rangeM: 100, soundRadiusM: 110, projectileColor: 0xff5500, archetype: 'shoulder_rpg7_rocket', cadence: 'single_rocket_reload', damageType: 'explosive',
  }),
  wpn_bolderji_mercenary_magnum: makeWeaponBallisticProfile('wpn_bolderji_mercenary_magnum', {
    damage: 42, cooldown: 1.35, rangeM: 42, soundRadiusM: 82, projectileColor: 0xffca3a, archetype: 'heavy_magnum_revolver', cadence: 'heavy_kinetic_punch', damageType: 'kinetic_piercing',
  }),
  wpn_stronghold_jeri_disruptor: makeWeaponBallisticProfile('wpn_stronghold_jeri_disruptor', {
    damage: 28, cooldown: 0.9, rangeM: 65, soundRadiusM: 55, projectileColor: 0x00f0ff, archetype: 'synthetic_pulse_disruptor', cadence: 'ion_stun_burst', damageType: 'energy',
  }),
  wpn_cold_forge_taser_drone_prod: makeWeaponBallisticProfile('wpn_cold_forge_taser_drone_prod', {
    damage: 24, cooldown: 1.1, rangeM: 12, soundRadiusM: 26, projectileColor: 0x48cae4, archetype: 'neuro_electric_shock_prod', cadence: 'stun_grapple_shock', damageType: 'energy',
  }),
  wpn_duel_uss_ryushi_flamethrower: makeWeaponBallisticProfile('wpn_duel_uss_ryushi_flamethrower', {
    damage: 38, cooldown: 1.1, rangeM: 35, soundRadiusM: 65, projectileColor: 0xff4d00, archetype: 'pressurized_napalm_flamethrower', cadence: 'continuous_flame_spray', damageType: 'thermal',
  }),
  wpn_web_magnetic_riveter: makeWeaponBallisticProfile('wpn_web_magnetic_riveter', {
    damage: 35, cooldown: 0.85, rangeM: 45, soundRadiusM: 60, projectileColor: 0x48bfe3, archetype: 'magnetic_coil_riveter', cadence: 'pneumatic_steel_bolt', damageType: 'kinetic_piercing',
  }),

  // Vague 12 Canonical Expansion Weapons (wpn_*)
  wpn_hunters_arctic_anti_materiel_50: makeWeaponBallisticProfile('wpn_hunters_arctic_anti_materiel_50', {
    damage: 55, cooldown: 2.5, rangeM: 140, soundRadiusM: 120, projectileColor: 0xffeeaa, archetype: 'anti_materiel_sniper', cadence: 'slow_semi_auto', damageType: 'kinetic_piercing',
  }),
  wpn_narco_quad_drum_mg: makeWeaponBallisticProfile('wpn_narco_quad_drum_mg', {
    damage: 26, cooldown: 0.6, rangeM: 65, soundRadiusM: 95, projectileColor: 0xffaa00, archetype: 'quad_drum_heavy_mg', cadence: 'continuous_burst', damageType: 'ballistic',
  }),
  wpn_berserker_max_plasma_repeater: makeWeaponBallisticProfile('wpn_berserker_max_plasma_repeater', {
    damage: 48, cooldown: 1.0, rangeM: 75, soundRadiusM: 90, projectileColor: 0x00d4ff, archetype: 'rotary_plasma_repeater', cadence: 'rotary_plasma_spinup', damageType: 'energy',
  }),
  wpn_upp_ak120_infantry_carbine: makeWeaponBallisticProfile('wpn_upp_ak120_infantry_carbine', {
    damage: 27, cooldown: 0.75, rangeM: 55, soundRadiusM: 70, projectileColor: 0xffdd55, archetype: 'caseless_assault_carbine', cadence: 'three_round_burst', damageType: 'ballistic',
  }),
  wpn_delacroix_harada_needle_pistol: makeWeaponBallisticProfile('wpn_delacroix_harada_needle_pistol', {
    damage: 30, cooldown: 0.8, rangeM: 30, soundRadiusM: 25, projectileColor: 0x9b5de5, archetype: 'monofilament_needle_pistol', cadence: 'high_precision_needle', damageType: 'neurotoxin',
  }),
  wpn_killer_clan_blaster_carbine: makeWeaponBallisticProfile('wpn_killer_clan_blaster_carbine', {
    damage: 44, cooldown: 1.25, rangeM: 60, soundRadiusM: 85, projectileColor: 0xff2244, archetype: 'salvaged_blaster_carbine', cadence: 'erratic_energy_burst', damageType: 'energy',
  }),
  wpn_turnabout_winchester_magnum_338: makeWeaponBallisticProfile('wpn_turnabout_winchester_magnum_338', {
    damage: 50, cooldown: 2.1, rangeM: 130, soundRadiusM: 110, projectileColor: 0xffddaa, archetype: 'heavy_hunting_rifle', cadence: 'bolt_action_heavy', damageType: 'ballistic',
  }),
  wpn_ww1_lee_enfield_trench_carbine: makeWeaponBallisticProfile('wpn_ww1_lee_enfield_trench_carbine', {
    damage: 38, cooldown: 1.4, rangeM: 85, soundRadiusM: 90, projectileColor: 0xffc482, archetype: 'service_bolt_carbine', cadence: 'rapid_bolt_fire', damageType: 'ballistic',
  }),
  wpn_mendel_security_shock_taser: makeWeaponBallisticProfile('wpn_mendel_security_shock_taser', {
    damage: 22, cooldown: 0.8, rangeM: 18, soundRadiusM: 20, projectileColor: 0x38bdf8, archetype: 'high_voltage_dart_taser', cadence: 'rapid_dart_discharge', damageType: 'ionic',
  }),
  wpn_dark_descent_sentry_slugger: makeWeaponBallisticProfile('wpn_dark_descent_sentry_slugger', {
    damage: 32, cooldown: 0.12, rangeM: 90, soundRadiusM: 100, projectileColor: 0xf59e0b, archetype: 'automated_sentry_multitube', cadence: 'high_rate_caseless_barrage', damageType: 'ballistic',
  }),
  wpn_lv742_sniper_railgun_lance: makeWeaponBallisticProfile('wpn_lv742_sniper_railgun_lance', {
    damage: 62, cooldown: 2.8, rangeM: 160, soundRadiusM: 125, projectileColor: 0x818cf8, archetype: 'magnetic_hypersonic_rail_lance', cadence: 'hypersonic_single_slug', damageType: 'ballistic',
  }),
  wpn_bunda_top_knot_heavy_caster: makeWeaponBallisticProfile('wpn_bunda_top_knot_heavy_caster', {
    damage: 52, cooldown: 1.6, rangeM: 100, soundRadiusM: 95, projectileColor: 0xec4899, archetype: 'dual_resonator_plasma_caster', cadence: 'synchronized_double_plasma', damageType: 'energy',
  }),
  wpn_south_china_sea_pirate_scattergun: makeWeaponBallisticProfile('wpn_south_china_sea_pirate_scattergun', {
    damage: 46, cooldown: 1.4, rangeM: 25, soundRadiusM: 80, projectileColor: 0xffaa00, archetype: 'heavy_10gauge_scattergun', cadence: 'buckshot_double_blast', damageType: 'ballistic',
  }),
  wpn_civil_war_springfield_1861_musket: makeWeaponBallisticProfile('wpn_civil_war_springfield_1861_musket', {
    damage: 44, cooldown: 2.2, rangeM: 140, soundRadiusM: 90, projectileColor: 0xd4a373, archetype: 'rifled_minie_musket', cadence: 'single_shot_black_powder', damageType: 'ballistic',
  }),
  wpn_sevastopol_working_joe_stun_prod: makeWeaponBallisticProfile('wpn_sevastopol_working_joe_stun_prod', {
    damage: 32, cooldown: 0.8, rangeM: 3.5, soundRadiusM: 20, projectileColor: 0x00f0ff, archetype: 'high_voltage_stun_prod', cadence: 'continuous_electro_arc', damageType: 'electric',
  }),
  wpn_defiance_zula_carbine_rig: makeWeaponBallisticProfile('wpn_defiance_zula_carbine_rig', {
    damage: 34, cooldown: 0.45, rangeM: 85, soundRadiusM: 70, projectileColor: 0x38bdf8, archetype: 'exoskeleton_compact_carbine', cadence: 'burst_3_explosive', damageType: 'ballistic',
  }),
  wpn_booty_pirate_pneumatic_nailer: makeWeaponBallisticProfile('wpn_booty_pirate_pneumatic_nailer', {
    damage: 36, cooldown: 0.6, rangeM: 35, soundRadiusM: 30, projectileColor: 0x94a3b8, archetype: 'pneumatic_spike_riveter', cadence: 'semi_auto_compressed_air', damageType: 'pneumatic',
  }),
  wpn_tokyo_cyber_yakuza_katana: makeWeaponBallisticProfile('wpn_tokyo_cyber_yakuza_katana', {
    damage: 48, cooldown: 0.75, rangeM: 3.0, soundRadiusM: 15, projectileColor: 0xec4899, archetype: 'monomolecular_hf_katana', cadence: 'high_frequency_blade_pass', damageType: 'slashing',
  }),
  wpn_fleener_creek_remington_1100: makeWeaponBallisticProfile('wpn_fleener_creek_remington_1100', {
    damage: 38, cooldown: 0.35, rangeM: 35, soundRadiusM: 80, projectileColor: 0xffaa44, archetype: 'semi_auto_shotgun', cadence: 'buckshot_rapid_cycle', damageType: 'ballistic',
  }),
  wpn_demons_gold_mp40_smg: makeWeaponBallisticProfile('wpn_demons_gold_mp40_smg', {
    damage: 24, cooldown: 0.12, rangeM: 55, soundRadiusM: 70, projectileColor: 0xffcc66, archetype: 'submachine_gun', cadence: 'full_auto_burst', damageType: 'ballistic',
  }),
  wpn_female_war_heavy_incinerator: makeWeaponBallisticProfile('wpn_female_war_heavy_incinerator', {
    damage: 65, cooldown: 0.1, rangeM: 30, soundRadiusM: 55, projectileColor: 0xff4500, archetype: 'heavy_napalm_incinerator', cadence: 'continuous_napalm_stream', damageType: 'thermal',
  }),
  wpn_nightmare_spears_tactical_carbine: makeWeaponBallisticProfile('wpn_nightmare_spears_tactical_carbine', {
    damage: 32, cooldown: 0.2, rangeM: 75, soundRadiusM: 25, projectileColor: 0x66aaff, archetype: 'subsonic_tactical_carbine', cadence: 'three_round_burst', damageType: 'ballistic',
  }),
  wpn_requiem_morales_benelli_m4: makeWeaponBallisticProfile('wpn_requiem_morales_benelli_m4', {
    damage: 52, cooldown: 0.3, rangeM: 45, soundRadiusM: 85, projectileColor: 0xff8833, archetype: 'combat_shotgun_slug', cadence: 'magnum_slug_blast', damageType: 'ballistic',
  }),
  wpn_xenogenesis_hyperbaric_harpoon_gun: makeWeaponBallisticProfile('wpn_xenogenesis_hyperbaric_harpoon_gun', {
    damage: 78, cooldown: 1.8, rangeM: 60, soundRadiusM: 40, projectileColor: 0x00e5ff, archetype: 'supercavitating_harpoon', cadence: 'pneumatic_single_launch', damageType: 'piercing',
  }),
  wpn_dark_ages_damascus_broadsword: makeWeaponBallisticProfile('wpn_dark_ages_damascus_broadsword', {
    damage: 85, cooldown: 1.4, rangeM: 4.5, soundRadiusM: 15, projectileColor: 0xe0e7ff, archetype: 'heavy_damascus_broadsword', cadence: 'two_handed_cleave', damageType: 'slashing',
  }),
  wpn_siberia_ak47_spetsnaz_carbine: makeWeaponBallisticProfile('wpn_siberia_ak47_spetsnaz_carbine', {
    damage: 34, cooldown: 0.18, rangeM: 70, soundRadiusM: 30, projectileColor: 0xffaa44, archetype: 'suppressed_cold_war_carbine', cadence: 'subsonic_burst', damageType: 'ballistic',
  }),
  wpn_earth_war_heavy_plasma_rifle: makeWeaponBallisticProfile('wpn_earth_war_heavy_plasma_rifle', {
    damage: 82, cooldown: 1.5, rangeM: 90, soundRadiusM: 100, projectileColor: 0x00ffcc, archetype: 'armat_heavy_plasma_rifle', cadence: 'charged_plasma_discharge', damageType: 'energy',
  }),
  wpn_thaw_cryo_thermal_lance: makeWeaponBallisticProfile('wpn_thaw_cryo_thermal_lance', {
    damage: 72, cooldown: 0.9, rangeM: 25, soundRadiusM: 65, projectileColor: 0xff6600, archetype: 'industrial_thermal_breach_lance', cadence: 'continuous_fusion_beam', damageType: 'thermal',
  }),
  wpn_lv1201_grenade_launcher_m79: makeWeaponBallisticProfile('wpn_lv1201_grenade_launcher_m79', {
    damage: 95, cooldown: 2.2, rangeM: 80, soundRadiusM: 120, projectileColor: 0xff3300, archetype: 'break_action_grenade_launcher', cadence: 'high_explosive_single_shot', damageType: 'explosive',
  }),
  wpn_chokehold_tactical_riot_shotgun: makeWeaponBallisticProfile('wpn_chokehold_tactical_riot_shotgun', {
    damage: 58, cooldown: 0.35, rangeM: 35, soundRadiusM: 90, projectileColor: 0xffbb22, archetype: 'gauge_10_containment_shotgun', cadence: 'heavy_buckshot_spread', damageType: 'ballistic',
  }),
  wpn_norwegian_deep_sub_diver_harpoon: makeWeaponBallisticProfile('wpn_norwegian_deep_sub_diver_harpoon', {
    damage: 84, cooldown: 1.9, rangeM: 45, soundRadiusM: 35, projectileColor: 0x38bdf8, archetype: 'heavy_hydro_pneumatic_harpoon', cadence: 'pneumatic_heavy_launch', damageType: 'piercing',
  }),
  wpn_louisiana_flintlock_double_shotgun: makeWeaponBallisticProfile('wpn_louisiana_flintlock_double_shotgun', {
    damage: 62, cooldown: 1.6, rangeM: 25, soundRadiusM: 85, projectileColor: 0xff9900, archetype: 'double_barrel_flintlock_shotgun', cadence: 'simultaneous_double_blast', damageType: 'ballistic',
  }),
  wpn_synsound_sonic_disruptor_cannon: makeWeaponBallisticProfile('wpn_synsound_sonic_disruptor_cannon', {
    damage: 68, cooldown: 1.1, rangeM: 50, soundRadiusM: 110, projectileColor: 0xd946ef, archetype: 'ultrasonic_acoustic_disruptor', cadence: 'focused_resonance_beam', damageType: 'acoustic',
  }),
  wpn_fast_track_pneumatic_riveter: makeWeaponBallisticProfile('wpn_fast_track_pneumatic_riveter', {
    damage: 48, cooldown: 0.28, rangeM: 30, soundRadiusM: 70, projectileColor: 0xe2e8f0, archetype: 'hydraulic_heavy_rivet_gun', cadence: 'rapid_percussion_rivet', damageType: 'piercing',
  }),
  wpn_pantha_arbor_net_caster: makeWeaponBallisticProfile('wpn_pantha_arbor_net_caster', {
    damage: 36, cooldown: 2.0, rangeM: 35, soundRadiusM: 40, projectileColor: 0x84cc16, archetype: 'arbor_weighted_net_launcher', cadence: 'pneumatic_entanglement_spread', damageType: 'constriction',
  }),
  wpn_three_world_war_dual_pulse_carbine: makeWeaponBallisticProfile('wpn_three_world_war_dual_pulse_carbine', {
    damage: 56, cooldown: 0.16, rangeM: 75, soundRadiusM: 95, projectileColor: 0x38bdf8, archetype: 'dual_synchronized_pulse_carbine', cadence: 'synchronized_double_burst', damageType: 'ballistic',
  }),
  wpn_inca_obsidian_macuahuitl_blade: makeWeaponBallisticProfile('wpn_inca_obsidian_macuahuitl_blade', {
    damage: 48, cooldown: 0.9, rangeM: 3.5, soundRadiusM: 14, projectileColor: 0x1c1917, archetype: 'obsidian_serrated_macuahuitl', cadence: 'cleaving_heavy_slash', damageType: 'laceration',
  }),
  wpn_yautja_prime_ceremonial_scythe: makeWeaponBallisticProfile('wpn_yautja_prime_ceremonial_scythe', {
    damage: 62, cooldown: 1.1, rangeM: 4.2, soundRadiusM: 18, projectileColor: 0xf59e0b, archetype: 'yautja_proving_ceremonial_scythe', cadence: 'rotary_kinetic_cleave', damageType: 'kinetic',
  }),
  wpn_pala_station_magpulse_carbine: makeWeaponBallisticProfile('wpn_pala_station_magpulse_carbine', {
    damage: 42, cooldown: 0.18, rangeM: 65, soundRadiusM: 70, projectileColor: 0x06b6d4, archetype: 'magpulse_ferromagnetic_carbine', cadence: 'accelerated_burst', damageType: 'ballistic',
  }),
  wpn_sacrifice_heavy_slugthrower: makeWeaponBallisticProfile('wpn_sacrifice_heavy_slugthrower', {
    damage: 68, cooldown: 1.35, rangeM: 25, soundRadiusM: 85, projectileColor: 0xd97706, archetype: 'salvaged_heavy_slugthrower', cadence: 'conical_scatter_blast', damageType: 'ballistic',
  }),
  wpn_endeavor_heavy_particle_rifle: makeWeaponBallisticProfile('wpn_endeavor_heavy_particle_rifle', {
    damage: 58, cooldown: 0.22, rangeM: 80, soundRadiusM: 90, projectileColor: 0xa855f7, archetype: 'endeavor_ionizing_particle_beamer', cadence: 'pulsed_stream_beam', damageType: 'energy',
  }),
  wpn_gunnison_swat_tactical_m4a1: makeWeaponBallisticProfile('wpn_gunnison_swat_tactical_m4a1', {
    damage: 38, cooldown: 0.15, rangeM: 55, soundRadiusM: 75, projectileColor: 0xfacc15, archetype: 'swat_tactical_m4a1_carbine', cadence: 'rapid_tactical_burst', damageType: 'ballistic',
  }),
  wpn_amazon_river_machete_carbine: makeWeaponBallisticProfile('wpn_amazon_river_machete_carbine', {
    damage: 42, cooldown: 0.18, rangeM: 50, soundRadiusM: 70, projectileColor: 0xeab308, archetype: 'amazon_river_machete_carbine', cadence: 'short_controlled_burst', damageType: 'ballistic',
  }),
  wpn_fleener_creek_hunting_shotgun: makeWeaponBallisticProfile('wpn_fleener_creek_hunting_shotgun', {
    damage: 65, cooldown: 1.25, rangeM: 28, soundRadiusM: 80, projectileColor: 0xf97316, archetype: 'fleener_creek_pump_shotgun', cadence: 'heavy_pellet_spread', damageType: 'ballistic',
  }),
  wpn_genocide_red_flamethrower: makeWeaponBallisticProfile('wpn_genocide_red_flamethrower', {
    damage: 52, cooldown: 0.12, rangeM: 32, soundRadiusM: 65, projectileColor: 0xef4444, archetype: 'charon_m27_pressurized_flamethrower', cadence: 'continuous_incendiary_stream', damageType: 'fire',
  }),
  wpn_harvest_cyborg_injection_probe: makeWeaponBallisticProfile('wpn_harvest_cyborg_injection_probe', {
    damage: 48, cooldown: 0.75, rangeM: 5, soundRadiusM: 20, projectileColor: 0x10b981, archetype: 'mayakovsky_neuro_injection_probe', cadence: 'pneumatic_rapid_thrust', damageType: 'melee',
  }),
  wpn_himalaya_highland_scout_rifle: makeWeaponBallisticProfile('wpn_himalaya_highland_scout_rifle', {
    damage: 72, cooldown: 1.8, rangeM: 85, soundRadiusM: 95, projectileColor: 0x38bdf8, archetype: 'himalayan_highland_scout_rifle', cadence: 'bolt_action_precision_shot', damageType: 'ballistic',
  }),
  wpn_chokehold_riot_foam_launcher: makeWeaponBallisticProfile('wpn_chokehold_riot_foam_launcher', {
    damage: 35, cooldown: 0.5, rangeM: 38, soundRadiusM: 45, projectileColor: 0xfbbf24, archetype: 'chokehold_chemical_foam_launcher', cadence: 'expansive_gel_burst', damageType: 'suppressive',
  }),
  wpn_no_safari_heavy_elephant_gun: makeWeaponBallisticProfile('wpn_no_safari_heavy_elephant_gun', {
    damage: 68, cooldown: 1.1, rangeM: 24, soundRadiusM: 85, projectileColor: 0xca8a04, archetype: 'safari_express_nitro_elephant_gun', cadence: 'double_barrel_spread', damageType: 'ballistic',
  }),
  wpn_primal_alaska_heavy_bear_rifle: makeWeaponBallisticProfile('wpn_primal_alaska_heavy_bear_rifle', {
    damage: 78, cooldown: 1.9, rangeM: 65, soundRadiusM: 95, projectileColor: 0x94a3b8, archetype: 'alaskan_heavy_bear_rifle', cadence: 'bolt_action_magnum_shot', damageType: 'ballistic',
  }),
  wpn_survival_deep_crust_plasma_cutter: makeWeaponBallisticProfile('wpn_survival_deep_crust_plasma_cutter', {
    damage: 55, cooldown: 0.1, rangeM: 18, soundRadiusM: 50, projectileColor: 0x06b6d4, archetype: 'deep_crust_mining_plasma_cutter', cadence: 'continuous_cutting_arc', damageType: 'fire',
  }),
  wpn_glass_corridor_flechette_subgun: makeWeaponBallisticProfile('wpn_glass_corridor_flechette_subgun', {
    damage: 32, cooldown: 0.08, rangeM: 40, soundRadiusM: 40, projectileColor: 0xa78bfa, archetype: 'glass_corridor_flechette_subgun', cadence: 'hyper_burst_flechette_stream', damageType: 'ballistic',
  }),
  wpn_bunda_ranch_heavy_harpoon_rifle: makeWeaponBallisticProfile('wpn_bunda_ranch_heavy_harpoon_rifle', {
    damage: 70, cooldown: 1.6, rangeM: 35, soundRadiusM: 60, projectileColor: 0xd97706, archetype: 'bunda_pneumatic_harpoon_rifle', cadence: 'pneumatic_impaling_shot', damageType: 'ballistic',
  }),
  wpn_bad_blood_killer_spikethrower: makeWeaponBallisticProfile('wpn_bad_blood_killer_spikethrower', {
    damage: 45, cooldown: 0.25, rangeM: 55, soundRadiusM: 70, projectileColor: 0xec4899, archetype: 'bad_blood_neurotoxic_spikethrower', cadence: 'corrosive_spike_salvo', damageType: 'acid',
  }),
  wpn_dark_ages_norman_heavy_crossbow: makeWeaponBallisticProfile('wpn_dark_ages_norman_heavy_crossbow', {
    damage: 55, cooldown: 1.8, rangeM: 65, soundRadiusM: 25, projectileColor: 0x94a3b8, archetype: 'norman_templar_heavy_crossbow', cadence: 'winch_cocked_bolt', damageType: 'ballistic',
  }),
  wpn_congo_river_ivory_hunter_rifle: makeWeaponBallisticProfile('wpn_congo_river_ivory_hunter_rifle', {
    damage: 85, cooldown: 1.2, rangeM: 75, soundRadiusM: 110, projectileColor: 0xf59e0b, archetype: 'congo_express_nitro_rifle', cadence: 'double_express_stagger', damageType: 'ballistic',
  }),
  wpn_taste_agri_combustion_torch: makeWeaponBallisticProfile('wpn_taste_agri_combustion_torch', {
    damage: 32, cooldown: 0.1, rangeM: 25, soundRadiusM: 35, projectileColor: 0xf97316, archetype: 'agri_combustion_sterilization_torch', cadence: 'continuous_flame_stream', damageType: 'fire',
  }),
  wpn_border_lines_subzero_pneumatic_pick: makeWeaponBallisticProfile('wpn_border_lines_subzero_pneumatic_pick', {
    damage: 48, cooldown: 0.22, rangeM: 4, soundRadiusM: 45, projectileColor: 0x38bdf8, archetype: 'subzero_pneumatic_rock_pick', cadence: 'percussive_jackhammer_slam', damageType: 'kinetic',
  }),
  wpn_old_secrets_obsidian_macana_blade: makeWeaponBallisticProfile('wpn_old_secrets_obsidian_macana_blade', {
    damage: 50, cooldown: 0.35, rangeM: 3, soundRadiusM: 15, projectileColor: 0x10b981, archetype: 'aztec_obsidian_macana', cadence: 'sacrificial_cleaving_slash', damageType: 'bleed',
  }),
  wpn_mothership_ceremonial_plasma_dagger: makeWeaponBallisticProfile('wpn_mothership_ceremonial_plasma_dagger', {
    damage: 62, cooldown: 0.3, rangeM: 4, soundRadiusM: 30, projectileColor: 0x67e8f9, archetype: 'elder_ceremonial_plasma_dagger', cadence: 'contained_plasma_lunge', damageType: 'plasma',
  }),
  wpn_demons_gold_spanish_matchlock_arquebus: makeWeaponBallisticProfile('wpn_demons_gold_spanish_matchlock_arquebus', {
    damage: 80, cooldown: 1.6, rangeM: 50, soundRadiusM: 100, projectileColor: 0xf59e0b, archetype: 'spanish_conquistador_matchlock_arquebus', cadence: 'black_powder_smoke_shot', damageType: 'ballistic',
  }),
  wpn_borneo_colonial_repeating_carbine: makeWeaponBallisticProfile('wpn_borneo_colonial_repeating_carbine', {
    damage: 52, cooldown: 0.45, rangeM: 70, soundRadiusM: 80, projectileColor: 0xca8a04, archetype: 'borneo_colonial_lever_action_carbine', cadence: 'rapid_lever_fire', damageType: 'ballistic',
  }),
  wpn_sacrifice_lv178_heavy_pneumatic_chisel: makeWeaponBallisticProfile('wpn_sacrifice_lv178_heavy_pneumatic_chisel', {
    damage: 60, cooldown: 0.2, rangeM: 3, soundRadiusM: 40, projectileColor: 0x94a3b8, archetype: 'lv178_basalt_pneumatic_chisel', cadence: 'diamond_jackhammer_percussion', damageType: 'kinetic',
  }),
  wpn_defiance_concussion_subcarbine_cr54: makeWeaponBallisticProfile('wpn_defiance_concussion_subcarbine_cr54', {
    damage: 28, cooldown: 0.08, rangeM: 45, soundRadiusM: 35, projectileColor: 0x38bdf8, archetype: 'armat_cr54_subsonic_subcarbine', cadence: 'concussion_frangible_burst', damageType: 'ballistic',
  }),
  wpn_tethys_abyssal_harpoon_lance: makeWeaponBallisticProfile('wpn_tethys_abyssal_harpoon_lance', {
    damage: 72, cooldown: 0.8, rangeM: 35, soundRadiusM: 50, projectileColor: 0x06b6d4, archetype: 'tethys_supercavitation_harpoon_lance', cadence: 'hydrodynamic_bubble_impale', damageType: 'kinetic',
  }),
  wpn_elder_council_ceremonial_halberd: makeWeaponBallisticProfile('wpn_elder_council_ceremonial_halberd', {
    damage: 75, cooldown: 0.35, rangeM: 5, soundRadiusM: 25, projectileColor: 0xeab308, archetype: 'supreme_council_golden_plasma_halberd', cadence: 'golden_plasma_verdict_slash', damageType: 'plasma',
  }),
  wpn_strange_roux_bayou_flintlock_punt_gun: makeWeaponBallisticProfile('wpn_strange_roux_bayou_flintlock_punt_gun', {
    damage: 95, cooldown: 1.8, rangeM: 40, soundRadiusM: 110, projectileColor: 0xd97706, archetype: 'bayou_cajun_punt_gun', cadence: 'massive_buckshot_spread', damageType: 'ballistic',
  }),
  wpn_pellucidar_obsidian_spear_primitive: makeWeaponBallisticProfile('wpn_pellucidar_obsidian_spear_primitive', {
    damage: 65, cooldown: 0.5, rangeM: 4.5, soundRadiusM: 15, projectileColor: 0x1e293b, archetype: 'pellucidar_primitive_obsidian_lance', cadence: 'primal_thrust_heavy', damageType: 'kinetic',
  }),
  wpn_pig_livestock_pneumatic_bolt_pistol: makeWeaponBallisticProfile('wpn_pig_livestock_pneumatic_bolt_pistol', {
    damage: 70, cooldown: 0.35, rangeM: 3.5, soundRadiusM: 35, projectileColor: 0xa855f7, archetype: 'industrial_pneumatic_bolt_gun', cadence: 'compressed_piston_slam', damageType: 'kinetic',
  }),
  wpn_dust_to_dust_emergency_flare_blaster: makeWeaponBallisticProfile('wpn_dust_to_dust_emergency_flare_blaster', {
    damage: 45, cooldown: 0.9, rangeM: 55, soundRadiusM: 70, projectileColor: 0xf97316, archetype: 'emergency_flare_incendiary_blaster', cadence: 'magnesium_pyrotechnic_arc', damageType: 'incendiary',
  }),
  wpn_sand_trap_desert_vickers_carbine: makeWeaponBallisticProfile('wpn_sand_trap_desert_vickers_carbine', {
    damage: 32, cooldown: 0.12, rangeM: 95, soundRadiusM: 90, projectileColor: 0xfacc15, archetype: 'desert_watercooled_vickers_mg', cadence: 'sustained_suppression_fire', damageType: 'ballistic',
  }),
  wpn_chokehold_zero_g_pneumatic_grapple_gun: makeWeaponBallisticProfile('wpn_chokehold_zero_g_pneumatic_grapple_gun', {
    damage: 38, cooldown: 0.6, rangeM: 45, soundRadiusM: 25, projectileColor: 0x38bdf8, archetype: 'vacuum_grapple_tether_gun', cadence: 'magnetic_tether_pull', damageType: 'kinetic',
  }),
  npc_wep_m240_incinerator: makeWeaponBallisticProfile('npc_wep_m240_incinerator', {
    damage: 34, cooldown: 0.22, rangeM: 22, soundRadiusM: 55, projectileColor: 0xff6b1a, archetype: 'uscm_m240_napalm_flamethrower', cadence: 'continuous_napalm_stream', damageType: 'thermal',
  }),
  npc_wep_ua_571c_sentry: makeWeaponBallisticProfile('npc_wep_ua_571c_sentry', {
    damage: 22, cooldown: 0.08, rangeM: 120, soundRadiusM: 105, projectileColor: 0xffd166, archetype: 'automated_sentry_turret_571c', cadence: 'radar_locked_high_rpm_burst', damageType: 'ballistic',
  }),
  npc_wep_ithaca_shotgun: makeWeaponBallisticProfile('npc_wep_ithaca_shotgun', {
    damage: 64, cooldown: 0.95, rangeM: 26, soundRadiusM: 88, projectileColor: 0xffaa33, archetype: 'hicks_ithaca37_pump_12ga', cadence: 'heavy_pump_buckshot_blast', damageType: 'ballistic',
  }),
  npc_wep_f44aa_pulse_rifle: makeWeaponBallisticProfile('npc_wep_f44aa_pulse_rifle', {
    damage: 26, cooldown: 0.14, rangeM: 95, soundRadiusM: 76, projectileColor: 0x38bdf8, archetype: 'romulus_f44aa_auto_aim_pulse', cadence: 'smart_assisted_pulse_burst', damageType: 'ballistic',
  }),
  npc_wep_cattle_prod_stun: makeWeaponBallisticProfile('npc_wep_cattle_prod_stun', {
    damage: 28, cooldown: 0.55, rangeM: 3.5, soundRadiusM: 22, projectileColor: 0x60a5fa, archetype: 'nostromo_high_voltage_prod', cadence: 'arc_discharge_jab', damageType: 'electric',
  }),
  npc_wep_vp70_biohazard: makeWeaponBallisticProfile('npc_wep_vp70_biohazard', {
    damage: 20, cooldown: 0.16, rangeM: 45, soundRadiusM: 64, projectileColor: 0xfef08a, archetype: 'weyland_vp70_three_round_burst', cadence: 'tri_burst_9mm_sidearm', damageType: 'ballistic',
  }),
  npc_wep_thales_f90_covenant: makeWeaponBallisticProfile('npc_wep_thales_f90_covenant', {
    damage: 28, cooldown: 0.15, rangeM: 110, soundRadiusM: 80, projectileColor: 0xfbbf24, archetype: 'covenant_thales_f90_bullpup', cadence: 'tactical_bullpup_burst', damageType: 'ballistic',
  }),
  npc_wep_krampus_m42a3: makeWeaponBallisticProfile('npc_wep_krampus_m42a3', {
    damage: 30, cooldown: 0.17, rangeM: 105, soundRadiusM: 82, projectileColor: 0xf59e0b, archetype: 'krampus_m42a3_assault_carbine', cadence: 'controlled_colonist_burst', damageType: 'ballistic',
  }),
  npc_wep_m60e3_lmg: makeWeaponBallisticProfile('npc_wep_m60e3_lmg', {
    damage: 32, cooldown: 0.11, rangeM: 115, soundRadiusM: 102, projectileColor: 0xfacc15, archetype: 'mac_val_verde_m60e3_lmg', cadence: 'belt_fed_762_suppression', damageType: 'ballistic',
  }),
  npc_wep_adolini_flintlock_1715: makeWeaponBallisticProfile('npc_wep_adolini_flintlock_1715', {
    damage: 78, cooldown: 2.1, rangeM: 32, soundRadiusM: 92, projectileColor: 0xf59e0b, archetype: 'adolini_1715_miquelet_flintlock', cadence: 'single_heavy_black_powder_ball', damageType: 'ballistic',
  }),
  npc_wep_aa12_frag12: makeWeaponBallisticProfile('npc_wep_aa12_frag12', {
    damage: 58, cooldown: 0.34, rangeM: 42, soundRadiusM: 112, projectileColor: 0xff4500, archetype: 'royce_aa12_explosive_frag12', cadence: 'full_auto_he_frag_slugs', damageType: 'explosive',
  }),
  npc_wep_dshk_heavy_mg: makeWeaponBallisticProfile('npc_wep_dshk_heavy_mg', {
    damage: 46, cooldown: 0.13, rangeM: 130, soundRadiusM: 118, projectileColor: 0xff8c00, archetype: 'nikolai_spetsnaz_dshk_127mm', cadence: 'heavy_anti_materiel_stream', damageType: 'ballistic',
  }),
  npc_wep_avp_ice_axe_spear: makeWeaponBallisticProfile('npc_wep_avp_ice_axe_spear', {
    damage: 54, cooldown: 0.48, rangeM: 4, soundRadiusM: 18, projectileColor: 0x22c55e, archetype: 'lex_xeno_tail_ice_spear', cadence: 'acid_tempered_piercing_thrust', damageType: 'kinetic',
  }),
  npc_wep_avpr_remington_hunting: makeWeaponBallisticProfile('npc_wep_avpr_remington_hunting', {
    damage: 66, cooldown: 1.15, rangeM: 145, soundRadiusM: 96, projectileColor: 0xfde047, archetype: 'gunnison_remington700_30_06', cadence: 'bolt_action_precision_hunting', damageType: 'ballistic',
  }),
  npc_wep_borgia_emp_rifle: makeWeaponBallisticProfile('npc_wep_borgia_emp_rifle', {
    damage: 40, cooldown: 0.62, rangeM: 80, soundRadiusM: 48, projectileColor: 0x6b6d4, archetype: 'borgia_emp_cloak_disruptor', cadence: 'electromagnetic_pulse_lance', damageType: 'electric',
  }),
  npc_wep_ryushi_frontier_rifle: makeWeaponBallisticProfile('npc_wep_ryushi_frontier_rifle', {
    damage: 52, cooldown: 0.72, rangeM: 115, soundRadiusM: 88, projectileColor: 0xd97706, archetype: 'ryushi_rancher_mark4_carbine', cadence: 'heavy_frontier_slug_shot', damageType: 'ballistic',
  }),
  npc_wep_uscm_m78_plasma: makeWeaponBallisticProfile('npc_wep_uscm_m78_plasma', {
    damage: 44, cooldown: 0.32, rangeM: 90, soundRadiusM: 72, projectileColor: 0x38bdf8, archetype: 'uscm_m78_pig_plasma_cannon', cadence: 'sustained_superheated_plasma', damageType: 'plasma',
  }),
  npc_wep_dogcatcher_stun_prod: makeWeaponBallisticProfile('npc_wep_dogcatcher_stun_prod', {
    damage: 30, cooldown: 0.52, rangeM: 3.5, soundRadiusM: 24, projectileColor: 0x3b82f6, archetype: 'fiorina_dogcatcher_shock_prod', cadence: 'high_voltage_containment_jab', damageType: 'electric',
  }),
  npc_wep_corbelan_rivet_gun: makeWeaponBallisticProfile('npc_wep_corbelan_rivet_gun', {
    damage: 42, cooldown: 0.55, rangeM: 28, soundRadiusM: 40, projectileColor: 0x94a3b8, archetype: 'corbelan_industrial_rivet_driver', cadence: 'pneumatic_steel_rivet_punch', damageType: 'kinetic',
  }),
  npc_wep_owlf_cryo_cannon: makeWeaponBallisticProfile('npc_wep_owlf_cryo_cannon', {
    damage: 38, cooldown: 0.42, rangeM: 36, soundRadiusM: 52, projectileColor: 0x7dd3fc, archetype: 'owlf_1997_liquid_nitrogen_cannon', cadence: 'pressurized_cryo_cone_blast', damageType: 'cryo',
  }),
  npc_wep_betty_concussion_gun: makeWeaponBallisticProfile('npc_wep_betty_concussion_gun', {
    damage: 48, cooldown: 0.65, rangeM: 45, soundRadiusM: 68, projectileColor: 0xa855f7, archetype: 'betty_christie_sonic_concussion', cadence: 'acoustic_shockwave_pulse', damageType: 'kinetic',
  }),
  npc_wep_machiko_hunting_bow: makeWeaponBallisticProfile('npc_wep_machiko_hunting_bow', {
    damage: 56, cooldown: 0.78, rangeM: 75, soundRadiusM: 14, projectileColor: 0x84cc16, archetype: 'machiko_ryushi_acid_compound_bow', cadence: 'silent_acid_tipped_arrow', damageType: 'acid',
  }),
  npc_wep_upp_ak4047_pulse: makeWeaponBallisticProfile('npc_wep_upp_ak4047_pulse', {
    damage: 28, cooldown: 0.14, rangeM: 95, soundRadiusM: 82, projectileColor: 0xef4444, archetype: 'upp_ak4047_caseless_pulse', cadence: 'rugged_soviet_space_burst', damageType: 'ballistic',
  }),
  npc_wep_uscm_m90_minigun: makeWeaponBallisticProfile('npc_wep_uscm_m90_minigun', {
    damage: 24, cooldown: 0.06, rangeM: 110, soundRadiusM: 115, projectileColor: 0xfbbf24, archetype: 'uscm_m90_rotary_minigun', cadence: 'rotary_3000rpm_hailstorm', damageType: 'ballistic',
  }),
  npc_wep_ahab_engineer_rifle: makeWeaponBallisticProfile('npc_wep_ahab_engineer_rifle', {
    damage: 88, cooldown: 1.25, rangeM: 135, soundRadiusM: 95, projectileColor: 0x22d3ee, archetype: 'malakak_engineer_particle_rifle', cadence: 'high_energy_particle_lance', damageType: 'plasma',
  }),
  npc_wep_weyland_railgun_sniper: makeWeaponBallisticProfile('npc_wep_weyland_railgun_sniper', {
    damage: 92, cooldown: 1.45, rangeM: 180, soundRadiusM: 108, projectileColor: 0x60a5fa, archetype: 'weyland_vp78r_hypersonic_railgun', cadence: 'armor_piercing_mach7_slug', damageType: 'kinetic',
  }),
  npc_wep_nakai_navajo_carbine: makeWeaponBallisticProfile('npc_wep_nakai_navajo_carbine', {
    damage: 74, cooldown: 1.05, rangeM: 165, soundRadiusM: 98, projectileColor: 0xf59e0b, archetype: 'enoch_nakai_338_lapua_carbine', cadence: 'long_range_desert_sniper_shot', damageType: 'ballistic',
  }),
  npc_wep_borgia_plasma_katana: makeWeaponBallisticProfile('npc_wep_borgia_plasma_katana', {
    damage: 64, cooldown: 0.36, rangeM: 3.5, soundRadiusM: 22, projectileColor: 0xec4899, archetype: 'borgia_cyber_hf_plasma_katana', cadence: 'high_frequency_thermal_slash', damageType: 'plasma',
  }),
  npc_wep_dutch_cyborg_arm_cannon: makeWeaponBallisticProfile('npc_wep_dutch_cyborg_arm_cannon', {
    damage: 54, cooldown: 0.24, rangeM: 85, soundRadiusM: 96, projectileColor: 0x38bdf8, archetype: 'capcom_dutch_cyber_vulcan_plasma', cadence: 'hybrid_vulcan_plasma_barrage', damageType: 'plasma',
  }),
  npc_wep_kurosawa_katana_pistol: makeWeaponBallisticProfile('npc_wep_kurosawa_katana_pistol', {
    damage: 58, cooldown: 0.3, rangeM: 40, soundRadiusM: 60, projectileColor: 0xf43f5e, archetype: 'linn_kurosawa_katana_sidearm', cadence: 'martial_combo_slash_and_burst', damageType: 'ballistic',
  }),
  npc_wep_usm_auriga_lacrima99: makeWeaponBallisticProfile('npc_wep_usm_auriga_lacrima99', {
    damage: 27, cooldown: 0.14, rangeM: 90, soundRadiusM: 76, projectileColor: 0x93c5fd, archetype: 'usm_auriga_lacrima99_pulse', cadence: 'military_station_pulse_burst', damageType: 'ballistic',
  }),
  npc_wep_prodigy_hybrid_arc_rifle: makeWeaponBallisticProfile('npc_wep_prodigy_hybrid_arc_rifle', {
    damage: 42, cooldown: 0.45, rangeM: 65, soundRadiusM: 50, projectileColor: 0x2dd4bf, archetype: 'prodigy_corp_bio_arc_rifle', cadence: 'chained_bio_electric_discharge', damageType: 'electric',
  }),
  npc_wep_cia_trent_heavy_revolver: makeWeaponBallisticProfile('npc_wep_cia_trent_heavy_revolver', {
    damage: 62, cooldown: 0.68, rangeM: 75, soundRadiusM: 94, projectileColor: 0xf59e0b, archetype: 'cia_john_trent_454_casull_m16', cadence: 'heavy_magnum_and_commando_burst', damageType: 'ballistic',
  }),
  npc_wep_schaefer_ny_magnum_shotgun: makeWeaponBallisticProfile('npc_wep_schaefer_ny_magnum_shotgun', {
    damage: 68, cooldown: 0.85, rangeM: 30, soundRadiusM: 95, projectileColor: 0xf97316, archetype: 'schaefer_concrete_jungle_shotgun', cadence: 'sawed_off_12ga_and_357_magnum', damageType: 'ballistic',
  }),
  npc_wep_killer_clan_xeno_shock_leash: makeWeaponBallisticProfile('npc_wep_killer_clan_xeno_shock_leash', {
    damage: 52, cooldown: 0.42, rangeM: 6, soundRadiusM: 28, projectileColor: 0xdc2626, archetype: 'killer_clan_serrated_shock_glaive', cadence: 'neural_lash_and_glaive_cleave', damageType: 'electric',
  }),
  npc_wep_marion_trimonite_plasma_cutter: makeWeaponBallisticProfile('npc_wep_marion_trimonite_plasma_cutter', {
    damage: 48, cooldown: 0.38, rangeM: 18, soundRadiusM: 44, projectileColor: 0xf97316, archetype: 'marion_trimonite_arc_cutter', cadence: 'industrial_plasma_beam_slice', damageType: 'thermal',
  }),
  npc_wep_upp_ak4047_pulse_assault: makeWeaponBallisticProfile('npc_wep_upp_ak4047_pulse_assault', {
    damage: 29, cooldown: 0.14, rangeM: 98, soundRadiusM: 84, projectileColor: 0xef4444, archetype: 'upp_ak4047_assault_variant', cadence: 'heavy_orbital_assault_burst', damageType: 'ballistic',
  }),
  npc_wep_hasdrubal_m41a_mk2_paget: makeWeaponBallisticProfile('npc_wep_hasdrubal_m41a_mk2_paget', {
    damage: 30, cooldown: 0.13, rangeM: 100, soundRadiusM: 80, projectileColor: 0xfde047, archetype: 'uss_hasdrubal_m41a_mk2_paget', cadence: 'veteran_marine_controlled_burst', damageType: 'ballistic',
  }),
  npc_wep_suwa_reverse_engineered_laser: makeWeaponBallisticProfile('npc_wep_suwa_reverse_engineered_laser', {
    damage: 64, cooldown: 0.58, rangeM: 110, soundRadiusM: 46, projectileColor: 0xef4444, archetype: 'suwa_syndicate_yautja_laser', cadence: 'reverse_engineered_photon_beam', damageType: 'plasma',
  }),
  npc_wep_ww2_thompson_m1a1_corsair: makeWeaponBallisticProfile('npc_wep_ww2_thompson_m1a1_corsair', {
    damage: 28, cooldown: 0.11, rangeM: 65, soundRadiusM: 86, projectileColor: 0xfbbf24, archetype: 'ww2_1942_m1a1_thompson_45acp', cadence: 'rapid_45acp_submachine_burst', damageType: 'ballistic',
  }),
  npc_wep_nemesis_webley_service_revolver: makeWeaponBallisticProfile('npc_wep_nemesis_webley_service_revolver', {
    damage: 54, cooldown: 0.72, rangeM: 45, soundRadiusM: 82, projectileColor: 0xd97706, archetype: 'victorian_1896_webley_455_saber', cadence: 'heavy_455_revolver_and_saber', damageType: 'ballistic',
  }),
  npc_wep_south_china_sea_dragunov_sniper: makeWeaponBallisticProfile('npc_wep_south_china_sea_dragunov_sniper', {
    damage: 76, cooldown: 0.92, rangeM: 165, soundRadiusM: 98, projectileColor: 0xfacc15, archetype: 'south_china_sea_svd_dragunov', cadence: 'semi_auto_762x54r_marksman', damageType: 'ballistic',
  }),
  npc_wep_genocide_m42b_rifle_xeno_zip: makeWeaponBallisticProfile('npc_wep_genocide_m42b_rifle_xeno_zip', {
    damage: 34, cooldown: 0.14, rangeM: 105, soundRadiusM: 84, projectileColor: 0xef4444, archetype: 'grant_cargo_m42b_xeno_zip', cadence: 'stim_boosted_hyper_burst', damageType: 'ballistic',
  }),
  npc_wep_cold_forge_neuro_dart_pistol: makeWeaponBallisticProfile('npc_wep_cold_forge_neuro_dart_pistol', {
    damage: 32, cooldown: 0.45, rangeM: 38, soundRadiusM: 22, projectileColor: 0xa855f7, archetype: 'cold_forge_rb323_neuro_dart', cadence: 'silent_paralytic_micro_needle', damageType: 'toxin',
  }),
  npc_wep_machiko_bunda_wristblades_bow: makeWeaponBallisticProfile('npc_wep_machiko_bunda_wristblades_bow', {
    damage: 64, cooldown: 0.44, rangeM: 65, soundRadiusM: 16, projectileColor: 0x10b981, archetype: 'machiko_bunda_yautja_blades_bow', cadence: 'ceremonial_slash_and_hunting_arrow', damageType: 'kinetic',
  }),
  npc_wep_lv1201_iron_bear_heavy_cannon: makeWeaponBallisticProfile('npc_wep_lv1201_iron_bear_heavy_cannon', {
    damage: 72, cooldown: 0.62, rangeM: 120, soundRadiusM: 112, projectileColor: 0xf97316, archetype: 'lv1201_iron_bear_anti_armor_cannon', cadence: 'depleted_uranium_autocannon_thump', damageType: 'explosive',
  }),
  npc_wep_andolini_1718_flintlock_cutlass: makeWeaponBallisticProfile('npc_wep_andolini_1718_flintlock_cutlass', {
    damage: 74, cooldown: 1.85, rangeM: 30, soundRadiusM: 90, projectileColor: 0xf59e0b, archetype: 'andolini_1718_golden_flintlock', cadence: 'corsair_flintlock_and_cutlass_lunge', damageType: 'ballistic',
  }),
  npc_wep_alaska_4570_marlin_bear_rifle: makeWeaponBallisticProfile('npc_wep_alaska_4570_marlin_bear_rifle', {
    damage: 70, cooldown: 0.88, rangeM: 110, soundRadiusM: 96, projectileColor: 0xca8a04, archetype: 'alaska_primal_marlin_4570_guide', cadence: 'heavy_lever_action_bear_stopper', damageType: 'ballistic',
  }),
  npc_wep_defiance_davis01_neural_pulse_carbine: makeWeaponBallisticProfile('npc_wep_defiance_davis01_neural_pulse_carbine', {
    damage: 31, cooldown: 0.13, rangeM: 95, soundRadiusM: 76, projectileColor: 0x38bdf8, archetype: 'davis01_m41a_mkv_tactical_carbine', cadence: 'android_stabilized_precision_burst', damageType: 'ballistic',
  }),
  npc_wep_spears_asylum_heavy_particle_rifle: makeWeaponBallisticProfile('npc_wep_spears_asylum_heavy_particle_rifle', {
    damage: 66, cooldown: 0.54, rangeM: 115, soundRadiusM: 74, projectileColor: 0x818cf8, archetype: 'spears_asylum_weyland_particle_rifle', cadence: 'experimental_particle_discharge', damageType: 'plasma',
  }),
  npc_wep_big_mama_trophy_combistick_spear: makeWeaponBallisticProfile('npc_wep_big_mama_trophy_combistick_spear', {
    damage: 70, cooldown: 0.4, rangeM: 6.5, soundRadiusM: 24, projectileColor: 0x38bdf8, archetype: 'big_mama_electro_plated_combistick', cadence: 'matriarch_sweeping_spear_combo', damageType: 'electric',
  }),
  npc_wep_three_world_war_plasma_pulse_combo: makeWeaponBallisticProfile('npc_wep_three_world_war_plasma_pulse_combo', {
    damage: 46, cooldown: 0.22, rangeM: 105, soundRadiusM: 84, projectileColor: 0x22d3ee, archetype: 'machiko_m41a2_micro_plasmacaster', cadence: 'synchronized_pulse_and_plasma_bolt', damageType: 'plasma',
  }),
  npc_wep_xenogenesis_subzero_cryo_rifle: makeWeaponBallisticProfile('npc_wep_xenogenesis_subzero_cryo_rifle', {
    damage: 44, cooldown: 0.46, rangeM: 55, soundRadiusM: 48, projectileColor: 0x67e8f9, archetype: 'spearhead_1999_subzero_cryo_rifle', cadence: 'cryogenic_beam_and_laser_snap', damageType: 'cryo',
  }),
  npc_wep_blood_feud_muramasa_katana: makeWeaponBallisticProfile('npc_wep_blood_feud_muramasa_katana', {
    damage: 72, cooldown: 0.34, rangeM: 3.5, soundRadiusM: 16, projectileColor: 0xdc2626, archetype: 'juta_cursed_muramasa_katana', cadence: 'iaijutsu_lightning_draw_slash', damageType: 'kinetic',
  }),
  npc_wep_berserker_max_plasma_cannon_gauntlet: makeWeaponBallisticProfile('npc_wep_berserker_max_plasma_cannon_gauntlet', {
    damage: 84, cooldown: 0.72, rangeM: 85, soundRadiusM: 100, projectileColor: 0x38bdf8, archetype: 'berserker_max_exosuit_plasma_cannon', cadence: 'heavy_exo_plasma_and_hydraulic_slam', damageType: 'plasma',
  }),
  npc_wep_jeri_synthetic_combat_shotgun: makeWeaponBallisticProfile('npc_wep_jeri_synthetic_combat_shotgun', {
    damage: 56, cooldown: 0.48, rangeM: 32, soundRadiusM: 86, projectileColor: 0xf59e0b, archetype: 'jeri_synth_xeno_auto_shotgun', cadence: 'cigar_chewing_auto_12ga_salvo', damageType: 'ballistic',
  }),
  npc_wep_ryushi_vault_subsurface_seismic_laser: makeWeaponBallisticProfile('npc_wep_ryushi_vault_subsurface_seismic_laser', {
    damage: 60, cooldown: 0.56, rangeM: 75, soundRadiusM: 62, projectileColor: 0xf97316, archetype: 'ryushi_mining_seismic_laser_drill', cadence: 'continuous_thermal_boring_beam', damageType: 'thermal',
  }),
  npc_wep_lv742_extinction_hydra_launcher: makeWeaponBallisticProfile('npc_wep_lv742_extinction_hydra_launcher', {
    damage: 76, cooldown: 0.85, rangeM: 115, soundRadiusM: 92, projectileColor: 0xc084fc, archetype: 'lv742_hydra_multi_plasma_launcher', cadence: 'triple_tracking_plasma_barrage', damageType: 'plasma',
  }),
  wpn_hell_hot_water_bathysphere_harpoon: makeWeaponBallisticProfile('wpn_hell_hot_water_bathysphere_harpoon', {
    damage: 74, cooldown: 1.15, rangeM: 42, soundRadiusM: 48, projectileColor: 0x06b6d4, archetype: 'loch_ness_bathysphere_harpoon', cadence: 'high_pressure_titanium_impale', damageType: 'kinetic',
  }),
  wpn_invictus_arena_shock_trident: makeWeaponBallisticProfile('wpn_invictus_arena_shock_trident', {
    damage: 68, cooldown: 0.42, rangeM: 5, soundRadiusM: 28, projectileColor: 0x38bdf8, archetype: 'invictus_arena_40kv_trident', cadence: 'gladiator_electric_thrust_parry', damageType: 'electric',
  }),
  wpn_charybdis_upp_plasma_carbine_ak50: makeWeaponBallisticProfile('wpn_charybdis_upp_plasma_carbine_ak50', {
    damage: 34, cooldown: 0.14, rangeM: 105, soundRadiusM: 84, projectileColor: 0xf97316, archetype: 'shanhai_upp_ak50_thermite_carbine', cadence: 'anti_chitin_thermal_burst', damageType: 'thermal',
  }),
  wpn_bloodlines_epsilon_security_pulse_smg: makeWeaponBallisticProfile('wpn_bloodlines_epsilon_security_pulse_smg', {
    damage: 22, cooldown: 0.09, rangeM: 58, soundRadiusM: 68, projectileColor: 0x93c5fd, archetype: 'epsilon_m39e_frangible_smg', cadence: 'corridor_950rpm_saturation', damageType: 'ballistic',
  }),
  wpn_hunters_planet_livermore_nitro_rifle: makeWeaponBallisticProfile('wpn_hunters_planet_livermore_nitro_rifle', {
    damage: 86, cooldown: 1.1, rangeM: 135, soundRadiusM: 104, projectileColor: 0xfbbf24, archetype: 'livermore_cyber_500_nitro_express', cadence: 'telemetry_locked_double_express', damageType: 'ballistic',
  }),
  wpn_thicker_than_blood_cruiser_plasma_cutter: makeWeaponBallisticProfile('wpn_thicker_than_blood_cruiser_plasma_cutter', {
    damage: 56, cooldown: 0.36, rangeM: 24, soundRadiusM: 46, projectileColor: 0x22d3ee, archetype: 'shining_star_3200c_plasma_cutter', cadence: 'bulkhead_arc_plasma_slice', damageType: 'plasma',
  }),
  wpn_hell_come_a_walkin_sharps_carbine: makeWeaponBallisticProfile('wpn_hell_come_a_walkin_sharps_carbine', {
    damage: 66, cooldown: 1.05, rangeM: 120, soundRadiusM: 94, projectileColor: 0xd97706, archetype: 'tennessee_1863_sharps_52_carbine', cadence: 'breech_loading_minie_shot', damageType: 'ballistic',
  }),
  wpn_day_of_the_hunter_theta_plasma_rifle: makeWeaponBallisticProfile('wpn_day_of_the_hunter_theta_plasma_rifle', {
    damage: 78, cooldown: 0.72, rangeM: 115, soundRadiusM: 72, projectileColor: 0x38bdf8, archetype: 'theta_berwick_repurposed_plasma_rifle', cadence: 'anti_yautja_plasma_bolt', damageType: 'plasma',
  }),
  wpn_apocalypse_keitel_seismic_pulse_carbine: makeWeaponBallisticProfile('wpn_apocalypse_keitel_seismic_pulse_carbine', {
    damage: 32, cooldown: 0.16, rangeM: 95, soundRadiusM: 80, projectileColor: 0xfbbf24, archetype: 'keitel_seismic_pulse_carbine', cadence: 'three_round_seismic_burst', damageType: 'ballistic',
  }),
  wpn_icarus_steel_team_heavy_pulse_lmg: makeWeaponBallisticProfile('wpn_icarus_steel_team_heavy_pulse_lmg', {
    damage: 28, cooldown: 0.08, rangeM: 125, soundRadiusM: 106, projectileColor: 0x60a5fa, archetype: 'steel_team_m56s_synthetic_lmg', cadence: 'cryo_cooled_1100rpm_stream', damageType: 'ballistic',
  }),
  wpn_jaguar_1994_golgotha_pulse_shotgun: makeWeaponBallisticProfile('wpn_jaguar_1994_golgotha_pulse_shotgun', {
    damage: 42, cooldown: 0.24, rangeM: 85, soundRadiusM: 88, projectileColor: 0x22c55e, archetype: 'golgotha_1994_pulse_and_shotgun', cadence: 'corridor_pulse_and_buckshot', damageType: 'ballistic',
  }),
  wpn_armageddon_rage_war_rail_rifle: makeWeaponBallisticProfile('wpn_armageddon_rage_war_rail_rifle', {
    damage: 94, cooldown: 1.3, rangeM: 175, soundRadiusM: 112, projectileColor: 0x818cf8, archetype: 'rage_war_mach6_rail_rifle', cadence: 'hypersonic_tungsten_flechette', damageType: 'kinetic',
  }),
});

function resolveNpcRoleWeaponId(npcType) {
  const type = String(npcType || '').toLowerCase();
  if (type.includes('smartgun')) return 'npc_wep_m56_smartgun';
  if (type.includes('pulse') || type.includes('marines') || type.includes('hicks')) return 'npc_wep_m41a_pulse_rifle';
  if (type.includes('gunner') && type.includes('jungle')) return 'npc_wep_minigun_ol_painless';
  if (type.includes('scout') && type.includes('jungle')) return 'npc_wep_m16a1_m203_dutch';
  if (type.includes('trapper') && type.includes('jungle')) return 'npc_wep_comanche_bow_naru';
  if (type.includes('cryo') || type.includes('owlf')) return 'npc_wep_owlf_cryo_blaster';
  if (type.includes('cartel')) return 'npc_wep_desert_eagle_50ae';
  if (type.includes('subway')) return 'npc_wep_spas12_shotgun';
  if (type.includes('weyland_expedition') || type.includes('bouvetoya')) return 'npc_wep_avp_anchor_shotgun';
  if (type.includes('national_guard')) return 'npc_wep_avpr_m4a1_national_guard';
  if (type.includes('combat_synthetic') || type.includes('working_joe')) return 'npc_wep_seegson_stun_baton';
  if (type.includes('stargazer')) return 'npc_wep_blaser_r93_sniper';
  if (type.includes('nakai')) return 'wpn_nakai_desert_hunting_rifle';
  if (type.includes('adolini')) return 'wpn_adolini_flintlock_1715';
  if (type.includes('romulus')) return 'wpn_romulus_f44aa_pulse_rifle';
  if (type.includes('berserker_max')) return 'wpn_berserker_max_autocannon';
  if (type.includes('tusk_acid') || type.includes('killer_clan')) return 'wpn_killer_clan_tusk_acid_spitter';
  if (type.includes('duel') || (type.includes('flamethrower') && type.includes('ryushi'))) return 'wpn_duel_uss_ryushi_flamethrower';
  if (type.includes('ryushi') || type.includes('harpoon')) return 'wpn_ryushi_ranch_harpoon_gun';
  if (type.includes('spratly') || type.includes('rpg7')) return 'wpn_spratly_pirate_rpg7';
  if (type.includes('bolderji') || type.includes('magnum')) return 'wpn_bolderji_mercenary_magnum';
  if (type.includes('jeri') || type.includes('disruptor')) return 'wpn_stronghold_jeri_disruptor';
  if (type.includes('cold_forge') || type.includes('taser_drone') || type.includes('drone_prod')) return 'wpn_cold_forge_taser_drone_prod';
  if (type.includes('riveter') || type.includes('magnetic_riveter')) return 'wpn_web_magnetic_riveter';
  if (type.includes('anti_materiel') || type.includes('arctic_sniper') || type.includes('m82')) return 'wpn_hunters_arctic_anti_materiel_50';
  if (type.includes('quad_drum') || (type.includes('narco') && type.includes('mg'))) return 'wpn_narco_quad_drum_mg';
  if (type.includes('plasma_repeater') || (type.includes('berserker') && type.includes('repeater'))) return 'wpn_berserker_max_plasma_repeater';
  if (type.includes('ak120') || type.includes('upp')) return 'wpn_upp_ak120_infantry_carbine';
  if (type.includes('needle') || type.includes('delacroix') || type.includes('harada')) return 'wpn_delacroix_harada_needle_pistol';
  if (type.includes('blaster_carbine') || (type.includes('killer_clan') && type.includes('blaster'))) return 'wpn_killer_clan_blaster_carbine';
  return 'npc_wep_m41a_pulse_rifle';
}

// Résolution du profil d'arme pour tout PNJ ou identifiant d'arme canonique
export function getNpcWeaponProfile(npcTypeOrWeaponId, options = {}) {
  const raw = String(npcTypeOrWeaponId || '').trim().toLowerCase();
  const isDirectWeaponId = raw.startsWith('wpn_')
    || raw.startsWith('npc_wep_')
    || raw.startsWith('weapon_')
    || Boolean(NPC_WEAPON_BALLISTIC_PROFILES[raw])
    || Boolean(NPC_WEAPON_BALLISTIC_PROFILES[`wpn_${raw}`]);

  if (!isDirectWeaponId && !options?.detailed) {
    return resolveNpcRoleWeaponId(raw);
  }

  if (NPC_WEAPON_BALLISTIC_PROFILES[raw]) {
    return NPC_WEAPON_BALLISTIC_PROFILES[raw];
  }
  if (NPC_WEAPON_BALLISTIC_PROFILES[`wpn_${raw}`]) {
    return NPC_WEAPON_BALLISTIC_PROFILES[`wpn_${raw}`];
  }
  const unaliased = raw.replace(/^npc_wep_/, 'wpn_');
  if (NPC_WEAPON_BALLISTIC_PROFILES[unaliased]) {
    return NPC_WEAPON_BALLISTIC_PROFILES[unaliased];
  }

  const mappedRoleId = resolveNpcRoleWeaponId(raw);
  if (options?.detailed && NPC_WEAPON_BALLISTIC_PROFILES[mappedRoleId] && !raw.startsWith('wpn_')) {
    return NPC_WEAPON_BALLISTIC_PROFILES[mappedRoleId];
  }

  // Fallback lore-accurate profile for any other canonical weapon identifier
  if (raw.includes('plasma') || raw.includes('solar')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_plasma', {
      damage: 35, cooldown: 1.5, rangeM: 85, soundRadiusM: 80, projectileColor: 0x00f5d4, archetype: 'plasma_directed', cadence: 'charged_bolt', damageType: 'energy',
    });
  }
  if (raw.includes('laser')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_laser', {
      damage: 28, cooldown: 1.1, rangeM: 55, soundRadiusM: 50, projectileColor: 0xff006e, archetype: 'laser_emitter', cadence: 'continuous_beam', damageType: 'thermal',
    });
  }
  if (raw.includes('incinerator') || raw.includes('flame')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_incinerator', {
      damage: 26, cooldown: 1.1, rangeM: 30, soundRadiusM: 58, projectileColor: 0xff4d00, archetype: 'thermal_incinerator', cadence: 'continuous_stream', damageType: 'thermal',
    });
  }
  if (raw.includes('tranq') || raw.includes('dart')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_tranq', {
      damage: 15, cooldown: 1.25, rangeM: 45, soundRadiusM: 25, projectileColor: 0x72efdd, archetype: 'tranq_projector', cadence: 'pneumatic_dart', damageType: 'toxin',
    });
  }
  if (raw.includes('baton') || raw.includes('shock') || raw.includes('stun')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_shock', {
      damage: 18, cooldown: 0.95, rangeM: 3.5, soundRadiusM: 26, projectileColor: 0x4cc9f0, archetype: 'shock_melee', cadence: 'contact_surge', damageType: 'energy',
    });
  }
  if (raw.includes('harpoon')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_harpoon', {
      damage: 32, cooldown: 1.55, rangeM: 38, soundRadiusM: 36, projectileColor: 0xc8d6e5, archetype: 'pneumatic_livestock_harpoon', cadence: 'pneumatic_tether_dart', damageType: 'kinetic_piercing',
    });
  }
  if (raw.includes('autocannon')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_autocannon', {
      damage: 46, cooldown: 1.45, rangeM: 125, soundRadiusM: 115, projectileColor: 0xff3b00, archetype: 'heavy_motorized_autocannon', cadence: 'twin_autocannon_20mm', damageType: 'explosive',
    });
  }
  if (raw.includes('flintlock')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_flintlock', {
      damage: 38, cooldown: 2.6, rangeM: 20, soundRadiusM: 85, projectileColor: 0xffaa44, archetype: 'black_powder_flintlock', cadence: 'single_shot_muzzleloader', damageType: 'impact',
    });
  }
  if (raw.includes('hunting_rifle')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_hunting_rifle', {
      damage: 36, cooldown: 1.75, rangeM: 140, soundRadiusM: 92, projectileColor: 0xffe066, archetype: 'bolt_action_hunting_rifle', cadence: 'bolt_action_single', damageType: 'ballistic',
    });
  }
  if (raw.includes('rpg') || raw.includes('rocket')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_rpg7', {
      damage: 52, cooldown: 3.2, rangeM: 100, soundRadiusM: 110, projectileColor: 0xff5500, archetype: 'shoulder_rpg7_rocket', cadence: 'single_rocket_reload', damageType: 'explosive',
    });
  }
  if (raw.includes('magnum')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_magnum', {
      damage: 42, cooldown: 1.35, rangeM: 42, soundRadiusM: 82, projectileColor: 0xffca3a, archetype: 'heavy_magnum_revolver', cadence: 'heavy_kinetic_punch', damageType: 'kinetic_piercing',
    });
  }
  if (raw.includes('disruptor')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_disruptor', {
      damage: 28, cooldown: 0.9, rangeM: 65, soundRadiusM: 55, projectileColor: 0x00f0ff, archetype: 'synthetic_pulse_disruptor', cadence: 'ion_stun_burst', damageType: 'energy',
    });
  }
  if (raw.includes('prod')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_shock_prod', {
      damage: 24, cooldown: 1.1, rangeM: 12, soundRadiusM: 26, projectileColor: 0x48cae4, archetype: 'neuro_electric_shock_prod', cadence: 'stun_grapple_shock', damageType: 'energy',
    });
  }
  if (raw.includes('riveter')) {
    return makeWeaponBallisticProfile(raw || 'wpn_generic_riveter', {
      damage: 35, cooldown: 0.85, rangeM: 45, soundRadiusM: 60, projectileColor: 0x48bfe3, archetype: 'magnetic_coil_riveter', cadence: 'pneumatic_steel_bolt', damageType: 'kinetic_piercing',
    });
  }
  if (raw.includes('anti_materiel') || raw.includes('m82')) {
    return makeWeaponBallisticProfile(raw || 'wpn_hunters_arctic_anti_materiel_50', {
      damage: 55, cooldown: 2.5, rangeM: 140, soundRadiusM: 120, projectileColor: 0xffeeaa, archetype: 'anti_materiel_sniper', cadence: 'slow_semi_auto', damageType: 'kinetic_piercing',
    });
  }
  if (raw.includes('quad_drum')) {
    return makeWeaponBallisticProfile(raw || 'wpn_narco_quad_drum_mg', {
      damage: 26, cooldown: 0.6, rangeM: 65, soundRadiusM: 95, projectileColor: 0xffaa00, archetype: 'quad_drum_heavy_mg', cadence: 'continuous_burst', damageType: 'ballistic',
    });
  }
  if (raw.includes('plasma_repeater')) {
    return makeWeaponBallisticProfile(raw || 'wpn_berserker_max_plasma_repeater', {
      damage: 48, cooldown: 1.0, rangeM: 75, soundRadiusM: 90, projectileColor: 0x00d4ff, archetype: 'rotary_plasma_repeater', cadence: 'rotary_plasma_spinup', damageType: 'energy',
    });
  }
  if (raw.includes('ak120') || raw.includes('upp')) {
    return makeWeaponBallisticProfile(raw || 'wpn_upp_ak120_infantry_carbine', {
      damage: 27, cooldown: 0.75, rangeM: 55, soundRadiusM: 70, projectileColor: 0xffdd55, archetype: 'caseless_assault_carbine', cadence: 'three_round_burst', damageType: 'ballistic',
    });
  }
  if (raw.includes('needle') || raw.includes('harada')) {
    return makeWeaponBallisticProfile(raw || 'wpn_delacroix_harada_needle_pistol', {
      damage: 30, cooldown: 0.8, rangeM: 30, soundRadiusM: 25, projectileColor: 0x9b5de5, archetype: 'monofilament_needle_pistol', cadence: 'high_precision_needle', damageType: 'neurotoxin',
    });
  }
  if (raw.includes('blaster_carbine')) {
    return makeWeaponBallisticProfile(raw || 'wpn_killer_clan_blaster_carbine', {
      damage: 44, cooldown: 1.25, rangeM: 60, soundRadiusM: 85, projectileColor: 0xff2244, archetype: 'salvaged_blaster_carbine', cadence: 'erratic_energy_burst', damageType: 'energy',
    });
  }
  if (raw.includes('winchester') || raw.includes('turnabout')) {
    return makeWeaponBallisticProfile(raw || 'wpn_turnabout_winchester_magnum_338', {
      damage: 50, cooldown: 2.1, rangeM: 130, soundRadiusM: 110, projectileColor: 0xffddaa, archetype: 'heavy_hunting_rifle', cadence: 'bolt_action_heavy', damageType: 'ballistic',
    });
  }
  if (raw.includes('lee_enfield') || raw.includes('ww1')) {
    return makeWeaponBallisticProfile(raw || 'wpn_ww1_lee_enfield_trench_carbine', {
      damage: 38, cooldown: 1.4, rangeM: 85, soundRadiusM: 90, projectileColor: 0xffc482, archetype: 'service_bolt_carbine', cadence: 'rapid_bolt_fire', damageType: 'ballistic',
    });
  }
  if (raw.includes('mendel') || raw.includes('shock_taser')) {
    return makeWeaponBallisticProfile(raw || 'wpn_mendel_security_shock_taser', {
      damage: 22, cooldown: 0.8, rangeM: 18, soundRadiusM: 20, projectileColor: 0x38bdf8, archetype: 'high_voltage_dart_taser', cadence: 'rapid_dart_discharge', damageType: 'ionic',
    });
  }
  if (raw.includes('sentry_slugger') || raw.includes('dark_descent')) {
    return makeWeaponBallisticProfile(raw || 'wpn_dark_descent_sentry_slugger', {
      damage: 32, cooldown: 0.12, rangeM: 90, soundRadiusM: 100, projectileColor: 0xf59e0b, archetype: 'automated_sentry_multitube', cadence: 'high_rate_caseless_barrage', damageType: 'ballistic',
    });
  }
  if (raw.includes('railgun_lance') || raw.includes('lv742')) {
    return makeWeaponBallisticProfile(raw || 'wpn_lv742_sniper_railgun_lance', {
      damage: 62, cooldown: 2.8, rangeM: 160, soundRadiusM: 125, projectileColor: 0x818cf8, archetype: 'magnetic_hypersonic_rail_lance', cadence: 'hypersonic_single_slug', damageType: 'ballistic',
    });
  }
  if (raw.includes('top_knot') || raw.includes('bunda')) {
    return makeWeaponBallisticProfile(raw || 'wpn_bunda_top_knot_heavy_caster', {
      damage: 52, cooldown: 1.6, rangeM: 100, soundRadiusM: 95, projectileColor: 0xec4899, archetype: 'dual_resonator_plasma_caster', cadence: 'synchronized_double_plasma', damageType: 'energy',
    });
  }
  return makeWeaponBallisticProfile(raw || 'npc_wep_m41a_pulse_rifle', {
    damage: 20, cooldown: 1.0, rangeM: 65, soundRadiusM: 72, projectileColor: 0xffb347, archetype: 'ballistic_firearm', cadence: 'burst', damageType: 'ballistic',
  });
}
