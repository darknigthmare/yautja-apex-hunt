/** Data-only snapshots of the registered f3e375b renderers.
 * Cross-checked against live registries by fidelity-coverage.test.js.
 * These establish implementation bindings, never cinematic fidelity. */
const freezeRows = value => {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freezeRows(child);
    Object.freeze(value);
  }
  return value;
};

export const NPC_FIDELITY_BINDINGS = freezeRows([
  {
    "id": "xeno_drone",
    "name": "Drone xénomorphe",
    "builder": "makeXenoDrone",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "melee"
  },
  {
    "id": "hunting_hound",
    "name": "Molosse de chasse",
    "builder": "makeHuntingHound",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "quadruped",
    "damageType": "laceration",
    "behavior": "melee"
  },
  {
    "id": "human_fireteam",
    "name": "Éclaireur de l'escouade humaine",
    "builder": "makeHumanFireteam",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "combat_synthetic",
    "name": "Synthétique de combat",
    "builder": "makeCombatSynthetic",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "energy",
    "behavior": "projectile"
  },
  {
    "id": "grizzly_territorial",
    "name": "Grizzly territorial",
    "builder": "makeGrizzlyTerritorial",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "quadruped",
    "damageType": "impact",
    "behavior": "charge"
  },
  {
    "id": "thermal_trapper",
    "name": "Traqueur thermique de confinement",
    "builder": "makeThermalTrapper",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "disruption",
    "behavior": "projectile"
  },
  {
    "id": "genna_stalker",
    "name": "Traqueur organique de Genna",
    "builder": "makeGennaStalker",
    "texture": "/assets/textures/deathworld-alien-flora.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "melee"
  },
  {
    "id": "xeno_warrior",
    "name": "Guerrier xénomorphe",
    "builder": "makeXenoWarrior",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "melee"
  },
  {
    "id": "xeno_runner",
    "name": "Coureur xénomorphe",
    "builder": "makeXenoRunner",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "quadruped",
    "damageType": "corrosion",
    "behavior": "melee"
  },
  {
    "id": "clan_sentry_drone",
    "name": "Drone sentinelle de clan",
    "builder": "makeClanSentryDrone",
    "texture": "/assets/textures/yautja-energy-lattice.webp",
    "family": "drone",
    "damageType": "energy",
    "behavior": "projectile"
  },
  {
    "id": "genna_grazer",
    "name": "Brouteur de Genna",
    "builder": "makeGennaGrazer",
    "texture": "/assets/textures/deathworld-alien-flora.webp",
    "family": "quadruped",
    "damageType": "impact",
    "behavior": "melee"
  },
  {
    "id": "jungle_scout",
    "name": "Éclaireur de jungle",
    "builder": "makeJungleScout",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "jungle_gunner",
    "name": "Mitrailleur de jungle",
    "builder": "makeJungleGunner",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "jungle_trapper",
    "name": "Piégeur de jungle",
    "builder": "makeJungleTrapper",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "disruption",
    "behavior": "projectile"
  },
  {
    "id": "era_viking_raider",
    "name": "Pillard de l’ère viking",
    "builder": "makeEraVikingRaider",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "humanoid",
    "damageType": "impact",
    "behavior": "charge"
  },
  {
    "id": "era_feudal_duelist",
    "name": "Duelliste de l’ère féodale",
    "builder": "makeEraFeudalDuelist",
    "texture": "/assets/textures/yautja-leather-net.webp",
    "family": "humanoid",
    "damageType": "laceration",
    "behavior": "melee"
  },
  {
    "id": "era_wartime_pilot",
    "name": "Pilote de l’ère industrielle",
    "builder": "makeEraWartimePilot",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "genna_sporeback",
    "name": "Dos-à-spores de Genna",
    "builder": "makeGennaSporeback",
    "texture": "/assets/textures/genna-sporeback-carapace.webp",
    "family": "quadruped",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "hell_hound_alpha",
    "name": "Alpha Hell-Hound",
    "builder": "makeHellHoundAlpha",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "quadruped",
    "damageType": "laceration",
    "behavior": "pack_leader"
  },
  {
    "id": "river_ghost",
    "name": "River Ghost évadé",
    "builder": "makeRiverGhost",
    "texture": "/assets/textures/deathworld-alien-flora.webp",
    "family": "xeno",
    "damageType": "laceration",
    "behavior": "evasive_prey"
  },
  {
    "id": "colonial_marine_smartgunner",
    "name": "Smartgunner colonial",
    "builder": "makeColonialMarineSmartgunner",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "suppressor"
  },
  {
    "id": "weyland_field_synthetic",
    "name": "Synthétique médical Weyland",
    "builder": "makeWeylandFieldSynthetic",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "energy",
    "behavior": "combat_support"
  },
  {
    "id": "xeno_facehugger",
    "name": "Facehugger embusqué",
    "builder": "makeXenoFacehugger",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "facehugger",
    "damageType": "corrosion",
    "behavior": "ambush_pounce"
  },
  {
    "id": "stargazer_rifleman",
    "name": "Fusilier Stargazer",
    "builder": "makeStargazerRifleman",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "stargazer_net_trapper",
    "name": "Piégeur au filet Stargazer",
    "builder": "makeStargazerNetTrapper",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "disruption",
    "behavior": "net_reposition"
  },
  {
    "id": "modified_predator_hound",
    "name": "Molosse Predator modifié",
    "builder": "makeModifiedPredatorHound",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "quadruped",
    "damageType": "laceration",
    "behavior": "pack_charger"
  },
  {
    "id": "urban_cartel_enforcer",
    "name": "Lieutenant armé du cartel",
    "builder": "makeUrbanCartelEnforcer",
    "texture": "/assets/textures/los-angeles-heatwave-urban.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "subway_armed_hunter",
    "name": "Chasseur armé du métro",
    "builder": "makeSubwayArmedHunter",
    "texture": "/assets/textures/los-angeles-heatwave-urban.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "suppressor"
  },
  {
    "id": "owlf_cryo_commando",
    "name": "Spécialiste cryogénique OWLF",
    "builder": "makeOwlfCryoCommando",
    "texture": "/assets/textures/los-angeles-heatwave-urban.webp",
    "family": "humanoid",
    "damageType": "disruption",
    "behavior": "net_reposition"
  },
  {
    "id": "weyland_expedition_guard",
    "name": "Garde de l’expédition Weyland",
    "builder": "makeWeylandExpeditionGuard",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "gunnison_national_guard",
    "name": "Fusilier de la Garde nationale",
    "builder": "makeGunnisonNationalGuard",
    "texture": "/assets/textures/gunnison-rain-urban.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "engineer_jockey",
    "name": "Ingénieur Mala'kak de LV-223",
    "builder": "makeEngineerJockey",
    "texture": "/assets/textures/yautja-stone.webp",
    "family": "colossus",
    "damageType": "energy",
    "behavior": "projectile"
  },
  {
    "id": "xeno_praetorian",
    "name": "Prétorien de Ruche Royal",
    "builder": "makeXenoPraetorian",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xeno_crusher",
    "name": "Concasseur Xénomorphe (Crusher)",
    "builder": "makeXenoCrusher",
    "texture": "/assets/textures/goliath-armored-hide.webp",
    "family": "xeno",
    "damageType": "impact",
    "behavior": "charge"
  },
  {
    "id": "neomorph_stalker",
    "name": "Néomorphe Pâle de Planète 4",
    "builder": "makeNeomorphStalker",
    "texture": "/assets/textures/trophy-bone.webp",
    "family": "xeno",
    "damageType": "laceration",
    "behavior": "melee"
  },
  {
    "id": "seegson_working_joe",
    "name": "Androïde Working Joe — Seegson",
    "builder": "makeSeegsonWorkingJoe",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "disruption",
    "behavior": "melee"
  },
  {
    "id": "p5000_power_loader",
    "name": "Exosquelette Caterpillar P-5000",
    "builder": "makeP5000PowerLoader",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "colossus",
    "damageType": "impact",
    "behavior": "charge"
  },
  {
    "id": "comanche_hunter",
    "name": "Éclaireur Comanche (1719)",
    "builder": "makeComancheHunter",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "humanoid",
    "damageType": "laceration",
    "behavior": "cover_burst"
  },
  {
    "id": "usm_cloned_xeno",
    "name": "Xénomorphe Cloné USM Auriga",
    "builder": "makeUsmClonedXeno",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "betty_mercenary",
    "name": "Mercenaire du Cargo Betty (2381)",
    "builder": "makeBettyMercenary",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "yautja_falcon_drone",
    "name": "Drone Faucon de Traque Yautja",
    "builder": "makeYautjaFalconDrone",
    "texture": "/assets/textures/yautja-alloy.webp",
    "family": "drone",
    "damageType": "energy",
    "behavior": "projectile"
  },
  {
    "id": "hell_hound_predators",
    "name": "Molosse Hell-Hound du Tracker (2010)",
    "builder": "makeHellHoundPredators",
    "texture": "/assets/textures/hunting-hound-hide.webp",
    "family": "quadruped",
    "damageType": "laceration",
    "behavior": "charge"
  },
  {
    "id": "fiorina_inmate",
    "name": "Détenu de la Fonderie Fiorina 161",
    "builder": "makeFiorinaInmate",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "impact",
    "behavior": "melee"
  },
  {
    "id": "weyland_biohazard_commando",
    "name": "Commando Bio-Confinement Weyland-Yutani",
    "builder": "makeWeylandBiohazardCommando",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "nostromo_crew_survivor",
    "name": "Survivant USCSS Nostromo (2122)",
    "builder": "makeNostromoCrewSurvivor",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "thermal",
    "behavior": "cover_burst"
  },
  {
    "id": "covenant_colonist_trooper",
    "name": "Soldat de Sécurité USCSS Covenant (2104)",
    "builder": "makeCovenantColonistTrooper",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "protomorph_covenant",
    "name": "Protomorphe de Planète 4 (2104)",
    "builder": "makeProtomorphCovenant",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "renaissance_android_nd5",
    "name": "Synthétique Weyland-Yutani ND-5 (Module Romulus)",
    "builder": "makeRenaissanceAndroidNd5",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "engineer_biomorph_guardian",
    "name": "Sentinelle Biomorphe Ingénieur Altérée",
    "builder": "makeEngineerBiomorphGuardian",
    "texture": "/assets/textures/yautja-stone.webp",
    "family": "colossus",
    "damageType": "energy",
    "behavior": "projectile"
  },
  {
    "id": "weyland_combat_mech_t4",
    "name": "Exosquelette de Choc Weyland Heavy Mech MK IV",
    "builder": "makeWeylandCombatMechT4",
    "texture": "/assets/textures/yautja-alloy.webp",
    "family": "colossus",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "hadleys_colonial_marine",
    "name": "Colonial Marine USCM — 2e Bataillon Sulaco",
    "builder": "makeHadleysColonialMarine",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "prodigy_hybrid_synthetic",
    "name": "Hybride Méta-Synthétique Prodigy (Neverland 2120)",
    "builder": "makeProdigyHybridSynthetic",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "energy",
    "behavior": "cover_burst"
  },
  {
    "id": "dutch_cyborg_hunter",
    "name": "Major Dutch Schaefer — Cyborg de Chasse (AVP 1994)",
    "builder": "makeDutchCyborgHunter",
    "texture": "/assets/textures/yautja-alloy.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "zula_hendricks_marine",
    "name": "Sergent Zula Hendricks — Harnais Neural Davis 01",
    "builder": "makeZulaHendricksMarine",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "cover_burst"
  },
  {
    "id": "royal_guard_carrier",
    "name": "Porteur Royal Xénomorphe — Garde de la Reine-Mère",
    "builder": "makeRoyalGuardCarrier",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xeno_spitter",
    "name": "Xénomorphe Cracheur Acide (Spitter)",
    "builder": "makeXenoSpitter",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "projectile"
  },
  {
    "id": "xeno_ravager",
    "name": "Xénomorphe Ravageur à Faux Antérieures (Ravager)",
    "builder": "makeXenoRavager",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xeno_boiler",
    "name": "Xénomorphe Boiler Bioluminescent",
    "builder": "makeXenoBoiler",
    "texture": "/assets/textures/hive-resin.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xenoborg_cyborg",
    "name": "Xenoborg — Xénomorphe Cybernétique Armé",
    "builder": "makeXenoborgCyborg",
    "texture": "/assets/textures/yautja-alloy.webp",
    "family": "xeno",
    "damageType": "energy",
    "behavior": "projectile"
  },
  {
    "id": "xeno_lurker",
    "name": "Xénomorphe Traqueur (Lurker — Embûche)",
    "builder": "makeXenoLurker",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xeno_prowler",
    "name": "Xénomorphe Rôdeur Carmin (Prowler)",
    "builder": "makeXenoProwler",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xeno_exploder",
    "name": "Xénomorphe Burster Acide (Exploder)",
    "builder": "makeXenoExploder",
    "texture": "/assets/textures/hive-resin.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "xeno_k_series_yellow",
    "name": "Xénomorphe K-Series Jaune (Guerrier Souche K)",
    "builder": "makeXenoKSeriesYellow",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "alexa_lex_woods_hunter",
    "name": "Alexa « Lex » Woods — Guide Polaire Marquée par Scar",
    "builder": "makeAlexaLexWoodsHunter",
    "texture": "/assets/textures/xeno-carapace.webp",
    "family": "humanoid",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "borgia_cyber_samurai",
    "name": "Mercenaire Cybernétique Borgia Katana-Rig",
    "builder": "makeBorgiaCyberSamurai",
    "texture": "/assets/textures/yautja-alloy.webp",
    "family": "humanoid",
    "damageType": "energy",
    "behavior": "charge"
  },
  {
    "id": "galgo_helder_mercenary",
    "name": "Galgo Helder — Mercenaire & Contrebandier de Tartarus",
    "builder": "makeGalgoHelderMercenary",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "corrigan_lethe_miner",
    "name": "Corrigan — Mineur HAZMAT Orange de Lethe",
    "builder": "makeCorriganLetheMiner",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "thermal",
    "behavior": "projectile"
  },
  {
    "id": "dwayne_hicks_corporal",
    "name": "Caporal Dwayne Hicks — USCM M41A & Ithaca 37",
    "builder": "makeDwayneHicksCorporal",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "olivia_herrera_marine",
    "name": "Sergent-Major Olivia Herrera — UAS Endeavor Fireteam",
    "builder": "makeOliviaHerreraMarine",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "xeno_rhino_crusher",
    "name": "Xénomorphe Rhinocéros Cuirassé (Bélier LV-742)",
    "builder": "makeXenoRhinoCrusher",
    "texture": "/assets/textures/goliath-armored-hide.webp",
    "family": "xeno",
    "damageType": "corrosion",
    "behavior": "charge"
  },
  {
    "id": "celtic_young_blood",
    "name": "Chasseur Initié Celtic — Clan de Bouvetøya (AVP 2004)",
    "builder": "makeCelticYoungBlood",
    "texture": "/assets/textures/yautja-alloy.webp",
    "family": "humanoid",
    "damageType": "energy",
    "behavior": "charge"
  },
  {
    "id": "jenette_vasquez_smartgunner",
    "name": "Soldat Jenette Vasquez — Artilleuse d'Assaut M56 Smartgun",
    "builder": "makeJenetteVasquezSmartgunner",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "william_hudson_marine",
    "name": "Première Classe William Hudson — Détecteur M314 & M41A",
    "builder": "makeWilliamHudsonMarine",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "amanda_ripley_engineer",
    "name": "Amanda Ripley — Ingénieure de Sauvetage de Sébastopol",
    "builder": "makeAmandaRipleyEngineer",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "thermal",
    "behavior": "projectile"
  },
  {
    "id": "rain_carradine_rebel",
    "name": "Rain Carradine — Tireuse de Jackson's Star au Fusil F44AA",
    "builder": "makeRainCarradineRebel",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "mike_harrigan_lapd",
    "name": "Lieutenant Mike Harrigan — Détective de Choc LAPD (1997)",
    "builder": "makeMikeHarriganLapd",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "royce_mercenary_2010",
    "name": "Royce — Mercenaire d'Élite & Fusil Automatique AA-12",
    "builder": "makeRoyceMercenary2010",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "quinn_mckenna_ranger",
    "name": "Quinn McKenna — Tireur d’Élite US Army Ranger & Gantelet Yautja",
    "builder": "makeQuinnMckennaRanger",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "thia_badlands_scout",
    "name": "Thia — Éclaireuse Synthétique Nomade des Terres Dévastées (2025)",
    "builder": "makeThiaBadlandsScout",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "plasma",
    "behavior": "projectile"
  },
  {
    "id": "dutch_schaefer_2025",
    "name": "Major Alan 'Dutch' Schaefer — Vétéran OWLF & Fusil QR5 Hammerhead (2025)",
    "builder": "makeDutchSchaefer2025",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "plasma",
    "behavior": "projectile"
  },
  {
    "id": "king_willie_voodoo",
    "name": "King Willie — Patriarche Occulte du Cartel Vaudou (Predator 2)",
    "builder": "makeKingWillieVoodoo",
    "texture": "/assets/textures/los-angeles-heatwave-urban.webp",
    "family": "humanoid",
    "damageType": "melee",
    "behavior": "melee"
  },
  {
    "id": "dillon_fiorina_161",
    "name": "Dillon — Prédicateur & Meneur des Détenus de la Fonderie Fiorina 161",
    "builder": "makeDillonFiorina161",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "melee",
    "behavior": "melee"
  },
  {
    "id": "rook_romulus_android",
    "name": "Officier Scientifique Rook — Synthétique Renaissance ND-5 (2142)",
    "builder": "makeRookRomulusAndroid",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "plasma",
    "behavior": "projectile"
  },
  {
    "id": "al_apone_sergeant",
    "name": "Sergent-Artilleur Al Apone — Chef de Section USCM (Sulaco 2179)",
    "builder": "makeAlAponeSergeant",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "mark_drake_smartgunner",
    "name": "Soldat Mark Drake — Artilleur Lourd M56 Smartgun USCM",
    "builder": "makeMarkDrakeSmartgunner",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "linn_kurosawa_ninja",
    "name": "Lieutenant Linn Kurosawa — Experte Ninjutsu Cybernétique (AVP 1994)",
    "builder": "makeLinnKurosawaNinja",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "plasma",
    "behavior": "melee"
  },
  {
    "id": "ellen_ripley_eva",
    "name": "Ellen Ripley — Survivante du Nostromo en Scaphandre EVA (1979)",
    "builder": "makeEllenRipleyEva",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "annalee_call_auton",
    "name": "Annalee Call — Synthétique Auton du Betty (Resurrection 1997)",
    "builder": "makeAnnaleeCallAuton",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "plasma",
    "behavior": "projectile"
  },
  {
    "id": "walter_one_covenant",
    "name": "Walter One — Synthétique de Protection USCSS Covenant (2017)",
    "builder": "makeWalterOneCovenant",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "plasma",
    "behavior": "projectile"
  },
  {
    "id": "elizabeth_shaw_scientist",
    "name": "Dr. Elizabeth Shaw — Archéologue LV-223 (Prometheus 2012)",
    "builder": "makeElizabethShawScientist",
    "texture": "/assets/textures/ryushi-frontier-panels.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  },
  {
    "id": "daniels_branson_colonist",
    "name": "Daniels Branson — Spécialiste Terraformation d'Origae-6 (2017)",
    "builder": "makeDanielsBransonColonist",
    "texture": "/assets/textures/stargazer-tactical-composite.webp",
    "family": "humanoid",
    "damageType": "ballistic",
    "behavior": "projectile"
  }
]);

export const BOSS_FIDELITY_BINDINGS = freezeRows([
  {
    "id": "goliath",
    "bossType": "megafauna",
    "file": "src/MegafaunaBoss.js",
    "className": "MegafaunaBoss",
    "textures": [
      "/assets/textures/goliath-armored-hide.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "xeno_queen",
    "bossType": "xenoQueen",
    "file": "src/entities/XenomorphQueen.js",
    "className": "XenomorphQueen",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "bad_blood",
    "bossType": "badBlood",
    "file": "src/entities/BadBloodRival.js",
    "className": "BadBloodRival",
    "textures": [
      "/assets/textures/yautja-skin-mottled.webp",
      "/assets/textures/biomask-etched-alloy.webp"
    ]
  },
  {
    "id": "predalien",
    "bossType": "predalien",
    "file": "src/entities/PredalienBoss.js",
    "className": "PredalienBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/yautja-skin-mottled.webp"
    ]
  },
  {
    "id": "super_predator",
    "bossType": "superPredator",
    "file": "src/entities/SuperPredatorBoss.js",
    "className": "SuperPredatorBoss",
    "textures": [
      "/assets/textures/yautja-skin-mottled.webp",
      "/assets/textures/biomask-etched-alloy.webp"
    ]
  },
  {
    "id": "feral_predator",
    "bossType": "feralPredator",
    "file": "src/entities/FeralPredatorBoss.js",
    "className": "FeralPredatorBoss",
    "textures": [
      "/assets/textures/feral-bone-composite.webp",
      "/assets/textures/yautja-skin-mottled.webp"
    ]
  },
  {
    "id": "wolf_cleaner",
    "bossType": "wolfCleaner",
    "file": "src/entities/WolfCleanerBoss.js",
    "className": "WolfCleanerBoss",
    "textures": [
      "/assets/textures/wolf-cleaner-alloy.webp",
      "/assets/textures/yautja-skin-mottled.webp"
    ]
  },
  {
    "id": "kalisk",
    "bossType": "kalisk",
    "file": "src/entities/KaliskBoss.js",
    "className": "KaliskBoss",
    "textures": [
      "/assets/textures/kalisk-adaptive-hide.webp",
      "/assets/textures/yautja-energy-lattice.webp"
    ]
  },
  {
    "id": "upgrade_predator",
    "bossType": "upgradePredator",
    "file": "src/entities/UpgradePredatorBoss.js",
    "className": "UpgradePredatorBoss",
    "textures": []
  },
  {
    "id": "city_hunter",
    "bossType": "cityHunter",
    "file": "src/entities/CityHunterBoss.js",
    "className": "CityHunterBoss",
    "textures": [
      "/assets/textures/los-angeles-heatwave-urban.webp",
      "/assets/textures/biomask-etched-alloy.webp",
      "/assets/textures/yautja-skin-mottled.webp"
    ]
  },
  {
    "id": "grid_alien",
    "bossType": "gridAlien",
    "file": "src/entities/GridAlienBoss.js",
    "className": "GridAlienBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "jungle_hunter_1987",
    "bossType": "jungleHunter",
    "file": "src/entities/JungleHunterBoss.js",
    "className": "JungleHunterBoss",
    "textures": []
  },
  {
    "id": "vydrach_prime",
    "bossType": "vydrach",
    "file": "src/entities/VydrachBoss.js",
    "className": "VydrachBoss",
    "textures": []
  },
  {
    "id": "rhynth_titan",
    "bossType": "rhynth",
    "file": "src/entities/RhynthBoss.js",
    "className": "RhynthBoss",
    "textures": []
  },
  {
    "id": "xeno_king",
    "bossType": "xenoKing",
    "file": "src/entities/XenomorphKingBoss.js",
    "className": "XenomorphKingBoss",
    "textures": []
  },
  {
    "id": "engineer_juggernaut",
    "bossType": "engineerJuggernaut",
    "file": "src/entities/EngineerBoss.js",
    "className": "EngineerBoss",
    "textures": [
      "/assets/textures/yautja-stone.webp",
      "/assets/textures/bouvetoya-pyramid-stone.webp",
      "/assets/textures/yautja-energy-lattice.webp"
    ]
  },
  {
    "id": "newborn_auriga",
    "bossType": "newbornAuriga",
    "file": "src/entities/NewbornBoss.js",
    "className": "NewbornBoss",
    "textures": [
      "/assets/textures/trophy-bone.webp",
      "/assets/textures/xeno-carapace.webp"
    ]
  },
  {
    "id": "falconer_predator",
    "bossType": "falconerPredator",
    "file": "src/entities/FalconerBoss.js",
    "className": "FalconerBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/yautja-leather-net.webp"
    ]
  },
  {
    "id": "runner_dragon_fiorina",
    "bossType": "runnerDragon",
    "file": "src/entities/RunnerDragonBoss.js",
    "className": "RunnerDragonBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "tracker_predator",
    "bossType": "trackerPredator",
    "file": "src/entities/TrackerBoss.js",
    "className": "TrackerBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/hunting-hound-hide.webp"
    ]
  },
  {
    "id": "big_chap_nostromo",
    "bossType": "bigChap",
    "file": "src/entities/BigChapBoss.js",
    "className": "BigChapBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "deacon_necropolis",
    "bossType": "deaconApex",
    "file": "src/entities/DeaconBoss.js",
    "className": "DeaconBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "offspring_romulus",
    "bossType": "offspringRomulus",
    "file": "src/entities/OffspringBoss.js",
    "className": "OffspringBoss",
    "textures": [
      "/assets/textures/trophy-bone.webp",
      "/assets/textures/xeno-carapace.webp"
    ]
  },
  {
    "id": "red_queen_genocide",
    "bossType": "redQueenGenocide",
    "file": "src/entities/RedQueenBoss.js",
    "className": "RedQueenBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "queen_mother_supreme",
    "bossType": "queenMotherSupreme",
    "file": "src/entities/QueenMotherBoss.js",
    "className": "QueenMotherBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "dachande_broken_tusk",
    "bossType": "dachandeBrokenTusk",
    "file": "src/entities/DachandeBoss.js",
    "className": "DachandeBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "specimen_6_bg386",
    "bossType": "specimenSix",
    "file": "src/entities/Specimen6Boss.js",
    "className": "Specimen6Boss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "scarface_neonopolis",
    "bossType": "scarfacePredator",
    "file": "src/entities/ScarfaceBoss.js",
    "className": "ScarfaceBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "warlord_grendel_kok",
    "bossType": "warlordGrendel",
    "file": "src/entities/WarlordGrendelBoss.js",
    "className": "WarlordGrendelBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "ahab_elder_lv223",
    "bossType": "ahabElder",
    "file": "src/entities/AhabElderBoss.js",
    "className": "AhabElderBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "kaail_alpha_predator",
    "bossType": "kaailAlpha",
    "file": "src/entities/KaailAlphaBoss.js",
    "className": "KaailAlphaBoss",
    "textures": [
      "/assets/textures/feral-bone-composite.webp",
      "/assets/textures/trophy-bone.webp",
      "/assets/textures/yautja-leather-net.webp"
    ]
  },
  {
    "id": "cleopatra_predator",
    "bossType": "cleopatraPredator",
    "file": "src/entities/CleopatraBoss.js",
    "className": "CleopatraBoss",
    "textures": [
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "scar_young_blood",
    "bossType": "scarPredator",
    "file": "src/entities/ScarPredatorBoss.js",
    "className": "ScarPredatorBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/yautja-leather-net.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "palatine_royal_guard",
    "bossType": "palatineGuard",
    "file": "src/entities/PalatineGuardBoss.js",
    "className": "PalatineGuardBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/goliath-armored-hide.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "enforcer_predator_council",
    "bossType": "enforcerPredator",
    "file": "src/entities/EnforcerPredatorBoss.js",
    "className": "EnforcerPredatorBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "big_mama_matriarch",
    "bossType": "bigMamaPredator",
    "file": "src/entities/BigMamaBoss.js",
    "className": "BigMamaBoss",
    "textures": [
      "/assets/textures/trophy-bone.webp",
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/yautja-alloy.webp"
    ]
  },
  {
    "id": "ravager_elite_blade",
    "bossType": "xenoRavager",
    "file": "src/entities/RavagerXenomorphBoss.js",
    "className": "RavagerXenomorphBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/goliath-armored-hide.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "monica_red_queen_895",
    "bossType": "monicaRedQueen",
    "file": "src/entities/MonicaQueenBoss.js",
    "className": "MonicaQueenBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/goliath-armored-hide.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "praetorian_royal_guard",
    "bossType": "xenoPraetorian",
    "file": "src/entities/PraetorianRoyalBoss.js",
    "className": "PraetorianRoyalBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/goliath-armored-hide.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "gargantua_titan_warlord",
    "bossType": "gargantuaWarlord",
    "file": "src/entities/GargantuaWarlordBoss.js",
    "className": "GargantuaWarlordBoss",
    "textures": [
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "trilobite_behemoth",
    "bossType": "trilobiteBehemoth",
    "file": "src/entities/TrilobiteBehemothBoss.js",
    "className": "TrilobiteBehemothBoss",
    "textures": [
      "/assets/textures/trophy-bone.webp",
      "/assets/textures/hive-biomechanical-membrane.webp",
      "/assets/textures/xeno-carapace.webp"
    ]
  },
  {
    "id": "hish_qu_ten_ancient",
    "bossType": "hishAncient",
    "file": "src/entities/HishAncientBoss.js",
    "className": "HishAncientBoss",
    "textures": [
      "/assets/textures/yautja-ceremonial-bronze.webp",
      "/assets/textures/yautja-alloy.webp",
      "/assets/textures/trophy-bone.webp"
    ]
  },
  {
    "id": "xeno_red_king_charon",
    "bossType": "xenoRedKing",
    "file": "src/entities/RedKingBoss.js",
    "className": "RedKingBoss",
    "textures": [
      "/assets/textures/xeno-carapace.webp",
      "/assets/textures/goliath-armored-hide.webp",
      "/assets/textures/hive-biomechanical-membrane.webp"
    ]
  },
  {
    "id": "neomorph_alpha_stalker",
    "bossType": "neomorphAlpha",
    "file": "src/entities/NeomorphAlphaBoss.js",
    "className": "NeomorphAlphaBoss",
    "textures": [
      "/assets/textures/trophy-bone.webp",
      "/assets/textures/hive-biomechanical-membrane.webp",
      "/assets/textures/xeno-carapace.webp"
    ]
  }
]);

export const DEFAULT_SHIP_FIDELITY_ZONES = freezeRows([
  {
    "id": "bridge-cockpit",
    "label": "Pont de commandement et cockpit stellaire",
    "bounds": {
      "minX": -25,
      "maxX": 25,
      "minZ": -84,
      "maxZ": -56
    }
  },
  {
    "id": "apex-contract-wing",
    "label": "Aile tactique des contrats d’élite",
    "bounds": {
      "minX": -66,
      "maxX": -25,
      "minZ": -84,
      "maxZ": -52
    }
  },
  {
    "id": "trophy-sanctuary-wing",
    "label": "Sanctuaire des trophées d’élite",
    "bounds": {
      "minX": 25,
      "maxX": 66,
      "minZ": -84,
      "maxZ": -52
    }
  },
  {
    "id": "trophy-vault",
    "label": "Galerie cérémonielle des trophées",
    "bounds": {
      "minX": -33,
      "maxX": 33,
      "minZ": -38,
      "maxZ": -26
    }
  },
  {
    "id": "mission-nexus",
    "label": "Nexus des contrats de chasse",
    "bounds": {
      "minX": -32,
      "maxX": 32,
      "minZ": -24,
      "maxZ": 14
    }
  },
  {
    "id": "armory-forge",
    "label": "Armurerie et forge moléculaire",
    "bounds": {
      "minX": 36,
      "maxX": 64,
      "minZ": -4,
      "maxZ": 30
    }
  },
  {
    "id": "cryo-gallery",
    "label": "Galerie de cryostase des chasseurs",
    "bounds": {
      "minX": -64,
      "maxX": -36,
      "minZ": -40,
      "maxZ": -10
    }
  },
  {
    "id": "escape-pod-bay",
    "label": "Baie des pods d’évacuation et de traque",
    "bounds": {
      "minX": -64,
      "maxX": -36,
      "minZ": -4,
      "maxZ": 30
    }
  },
  {
    "id": "cleaner-medbay",
    "label": "Medbay et laboratoire Cleaner",
    "bounds": {
      "minX": 36,
      "maxX": 64,
      "minZ": -40,
      "maxZ": -10
    }
  },
  {
    "id": "vehicle-hangar",
    "label": "Grand hangar des appareils de chasse",
    "bounds": {
      "minX": -64,
      "maxX": -16,
      "minZ": 40,
      "maxZ": 80
    }
  },
  {
    "id": "engine-core",
    "label": "Noyau énergétique et moteurs",
    "bounds": {
      "minX": 16,
      "maxX": 64,
      "minZ": 40,
      "maxZ": 80
    }
  },
  {
    "id": "rear-airlock",
    "label": "Sas arrière pressurisé",
    "bounds": {
      "minX": -14,
      "maxX": 14,
      "minZ": 58,
      "maxZ": 86
    }
  },
  {
    "id": "spine-corridor",
    "label": "Épine dorsale et coursives de circulation",
    "bounds": {
      "minX": -9,
      "maxX": 9,
      "minZ": -82,
      "maxZ": 82
    }
  }
]);

export const DEFAULT_SHIP_FIDELITY_STATIONS = freezeRows([
  {
    "id": "mission-nexus",
    "label": "Nexus des contrats",
    "interactionType": "contracts"
  },
  {
    "id": "armory-forge",
    "label": "Forge et armurerie",
    "interactionType": "forge"
  },
  {
    "id": "trophy-vault",
    "label": "Galerie des trophées",
    "interactionType": "trophies"
  },
  {
    "id": "vehicle-hangar",
    "label": "Hangar des véhicules",
    "interactionType": "hangar"
  },
  {
    "id": "bridge-navigation",
    "label": "Navigation stellaire",
    "interactionType": "navigation"
  },
  {
    "id": "apex-wing-control",
    "label": "Aile des contrats d’élite",
    "interactionType": "contracts"
  },
  {
    "id": "sanctuary-archive-control",
    "label": "Sanctuaire des trophées d’élite",
    "interactionType": "trophies"
  },
  {
    "id": "cryo-control",
    "label": "Contrôle de la cryostase",
    "interactionType": "cryo"
  },
  {
    "id": "escape-pod-control",
    "label": "Contrôle des pods de traque",
    "interactionType": "escape_pods"
  },
  {
    "id": "cleaner-lab-control",
    "label": "Baie médicale et laboratoire Cleaner",
    "interactionType": "cleaner_lab"
  },
  {
    "id": "engine-core-control",
    "label": "Noyau énergétique",
    "interactionType": "core"
  },
  {
    "id": "rear-airlock-control",
    "label": "Sas arrière",
    "interactionType": "airlock"
  },
  {
    "id": "contract-console-goliath",
    "label": "Goliath Xeno-Akumo",
    "interactionType": "mission_contract",
    "huntId": "goliath"
  },
  {
    "id": "contract-console-xeno_queen",
    "label": "Reine xénomorphe",
    "interactionType": "mission_contract",
    "huntId": "xeno_queen"
  },
  {
    "id": "contract-console-bad_blood",
    "label": "Bad Blood — prédateur renégat",
    "interactionType": "mission_contract",
    "huntId": "bad_blood"
  },
  {
    "id": "contract-console-predalien",
    "label": "Predalien — toit de Gunnison",
    "interactionType": "mission_contract",
    "huntId": "predalien"
  },
  {
    "id": "contract-console-super_predator",
    "label": "Berserker — Super Predator",
    "interactionType": "mission_contract",
    "huntId": "super_predator"
  },
  {
    "id": "contract-console-feral_predator",
    "label": "Feral Predator — Grande Plaine",
    "interactionType": "mission_contract",
    "huntId": "feral_predator"
  },
  {
    "id": "contract-console-wolf_cleaner",
    "label": "Wolf — opération Cleaner",
    "interactionType": "mission_contract",
    "huntId": "wolf_cleaner"
  },
  {
    "id": "contract-console-kalisk",
    "label": "Kalisk — apex de Genna",
    "interactionType": "mission_contract",
    "huntId": "kalisk"
  },
  {
    "id": "contract-console-upgrade_predator",
    "label": "Assassin Predator — brèche Stargazer",
    "interactionType": "mission_contract",
    "huntId": "upgrade_predator"
  },
  {
    "id": "contract-console-city_hunter",
    "label": "City Hunter — épreuve urbaine 1997",
    "interactionType": "mission_contract",
    "huntId": "city_hunter"
  },
  {
    "id": "contract-console-grid_alien",
    "label": "Grid Alien — épreuve de Bouvetøya",
    "interactionType": "mission_contract",
    "huntId": "grid_alien"
  },
  {
    "id": "contract-console-jungle_hunter_1987",
    "label": "Jungle Hunter — Val Verde 1987",
    "interactionType": "mission_contract",
    "huntId": "jungle_hunter_1987"
  },
  {
    "id": "contract-console-vydrach_prime",
    "label": "Vy'drach — Léviathan Céleste de Yautja Prime",
    "interactionType": "mission_contract",
    "huntId": "vydrach_prime"
  },
  {
    "id": "contract-console-rhynth_titan",
    "label": "Rhynth — Béhémoth Titanesque de Ryushi",
    "interactionType": "mission_contract",
    "huntId": "rhynth_titan"
  },
  {
    "id": "contract-console-xeno_king",
    "label": "Roi Xénomorphe — Rogue Titan Colossal",
    "interactionType": "mission_contract",
    "huntId": "xeno_king"
  }
]);
