// Canon-conscious lore data for Yautja: Apex Hunt.
// UI rule: always display the sourceTier badge with an entry.

import { getAlienBaseArchiveCodexEntries } from './AlienBaseFederation.js';
import {getAlienRegistryResearchCodexEntries} from './AlienBaseRegistryV2.js';
export const LORE_SOURCE_TIERS = Object.freeze({
  SCREEN: Object.freeze({ id: 'SCREEN', label: 'ÉCRAN PRINCIPAL PREDATOR / ALIEN', shortLabel: 'ÉCRAN', color: '#55e6a5', priority: 1 }),
  CANON_FILM: Object.freeze({ id: 'CANON_FILM', label: 'FILM CANON OFFICIEL', shortLabel: 'FILM', color: '#55e6a5', priority: 1 }),
  PREDATOR_SCREEN: Object.freeze({ id: 'PREDATOR_SCREEN', label: 'ÉCRAN CANON PREDATOR', shortLabel: 'ÉCRAN', color: '#55e6a5', priority: 1 }),
  AVP_SCREEN: Object.freeze({ id: 'AVP_SCREEN', label: 'ÉCRAN AVP', shortLabel: 'AVP', color: '#e9b949', priority: 2 }),
  LICENSED_SCREEN_DESIGN: Object.freeze({ id: 'LICENSED_SCREEN_DESIGN', label: 'DESIGN ÉCRAN DOCUMENTÉ SOUS LICENCE', shortLabel: 'DESIGN', color: '#8dd7c6', priority: 3 }),
  LICENSED_EU: Object.freeze({ id: 'LICENSED_EU', label: 'UNIVERS ÉTENDU SOUS LICENCE', shortLabel: 'EU', color: '#7aa2f7', priority: 4 }),
  EXPANDED_LORE: Object.freeze({ id: 'EXPANDED_LORE', label: 'UNIVERS ÉTENDU CANON & ARCHIVES', shortLabel: 'EU', color: '#7aa2f7', priority: 4 }),
  MERCH_CONCEPT: Object.freeze({ id: 'MERCH_CONCEPT', label: 'CONCEPT DE COLLECTION SOUS LICENCE', shortLabel: 'MERCH', color: '#d6a75c', priority: 5 }),
  ORIGINAL: Object.freeze({ id: 'ORIGINAL', label: 'CRÉATION APEX HUNT', shortLabel: 'ORIGINAL', color: '#ff7a8a', priority: 6 }),
  RESEARCH: Object.freeze({ id: 'RESEARCH', label: 'RECHERCHE INTER-JEUX À VÉRIFIER', shortLabel: 'RECH.', color: '#9baab6', priority: 7 })
});

export const LORE_SOURCES = Object.freeze({
  alien1979: { title: 'Alien (1979)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/alien' },
  alienIsolation2014: { title: 'Alien: Isolation (2014)', tier: 'LICENSED_EU', url: 'https://store.steampowered.com/app/214490/Alien_Isolation/' },
  alienRomulus2024: { title: 'Alien: Romulus (2024)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/alien-romulus' },
  prometheus2012: { title: 'Prometheus (2012)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/prometheus' },
  alienCovenant2017: { title: 'Alien: Covenant (2017)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/alien-covenant' },
  predator1987: { title: 'Predator (1987)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/predator' },
  predatorArchives: { title: 'Predator — Walt Disney Archives', tier: 'SCREEN', url: 'https://thewaltdisneycompany.com/news/predator-archives/' },
  predator2: { title: 'Predator 2 (1990)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/predator-2' },
  predators2010: { title: 'Predators (2010)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/predators' },
  prey2022: { title: 'Prey (2022)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/prey' },
  thePredator2018: { title: 'The Predator (2018)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/the-predator' },
  assassin2018Gear: { title: 'The Predator — Armored Assassin', tier: 'LICENSED_SCREEN_DESIGN', url: 'https://store.necaonline.com/products/predator-2018-deluxe-armored-assassin-predator-12-inch-action-figure' },
  killerOfKillers: { title: 'Predator: Killer of Killers (2025)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/predator-killer-of-killers' },
  badlands2025: { title: 'Predator: Badlands (2025)', tier: 'SCREEN', url: 'https://thewaltdisneycompany.com/news/predator-badlands/' },
  badlandsGear: { title: 'Predator: Badlands — équipement de Dek', tier: 'SCREEN', url: 'https://store.necaonline.com/products/predator-badlands-ultimate-dek-training-armor-7-inch-scale-action-figure' },
  badlandsCompanions: { title: 'Predator: Badlands — Thia et Bud', tier: 'SCREEN', url: 'https://store.necaonline.com/products/predator-badlands-ultimate-thia-bud-7-inch-scale-action-figures' },
  avp2004: { title: 'Alien vs. Predator (2004)', tier: 'AVP_SCREEN', url: 'https://www.20thcenturystudios.com/movies/alien-vs-predator' },
  avpRequiem2007: { title: 'Aliens vs. Predator: Requiem (2007)', tier: 'AVP_SCREEN', url: 'https://www.20thcenturystudios.com/movies/aliens-vs-predator-requiem' },
  aliens1986: { title: 'Aliens (1986)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/aliens' },
  huntingGrounds: { title: 'Predator: Hunting Grounds — équipement', tier: 'LICENSED_EU', url: 'https://predator.illfonic.com/the-predator/' },
  avpOriginalComics: { title: 'AVP — comics originaux Dark Horse', tier: 'LICENSED_EU', url: 'https://digital.darkhorse.com/books/47483ce0aec5466783599e38c9d0ac47/aliens-vs-predator-the-original-comics-series-30th-anniversary-edition' },
  huntingGroundsUpdates: { title: 'Predator: Hunting Grounds — classes et patch notes', tier: 'LICENSED_EU', url: 'https://forum.predator.illfonic.com/c/News/patch-notes' },
  avpPreyOmnibus: { title: 'Aliens vs. Predator: Prey — omnibus Titan Books', tier: 'LICENSED_EU', url: 'https://titanbooks.com/8792-the-complete-aliens-vs-predator-omnibus/' },
  predatorBadBloodComics: { title: 'Predator: Bad Blood — catalogue Dark Horse', tier: 'LICENSED_EU', url: 'https://images.darkhorse.com/common/salestools/catalogs/DH_Backlist_2009.pdf' },
  lostTribeDesigns: { title: 'Predator 2 — Lost Tribe, designs documentés par NECA', tier: 'LICENSED_SCREEN_DESIGN', url: 'https://store.necaonline.com/blogs/news/predators-introducing-the-lost-tribe-from-our-series-6-action-figures' },
  wolfArsenalDesigns: { title: 'AVP:R — arsenal du Wolf documenté par NECA', tier: 'LICENSED_SCREEN_DESIGN', url: 'https://necaonline.com/2011/03/the-predators-deadly-arsenal/' },
  alien3_1992: { title: 'Alien³ (1992)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/alien-3' },
  alienResurrection1997: { title: 'Alien: Resurrection (1997)', tier: 'SCREEN', url: 'https://www.20thcenturystudios.com/movies/alien-resurrection' },
  aliensFireteamElite2021: { title: 'Aliens: Fireteam Elite (2021)', tier: 'LICENSED_EU', url: 'https://www.aliensfireteamelite.com' },
  aliensDarkDescent2023: { title: 'Aliens: Dark Descent (2023)', tier: 'LICENSED_EU', url: 'https://www.focus-entmt.com/en/games/aliens-dark-descent' },
  comicsDarkHorse1989: { title: 'Dark Horse Comics — Aliens / Predator / AVP Canon (1989-2020)', tier: 'LICENSED_EU', url: 'https://digital.darkhorse.com' },
  predatorConcreteJungle2005: { title: 'Predator: Concrete Jungle (2005)', tier: 'LICENSED_EU', url: 'https://store.necaonline.com/products/predator-concrete-jungle-scarface-ultimate-7-figure' }
});

const freezeEntries = (entries) => Object.freeze(entries.map((entry) => Object.freeze({
  ...entry,
  sources: Object.freeze(entry.sources ?? []),
  locationIds: Object.freeze(entry.locationIds ?? [])
})));

export const LORE_CODEX_ENTRIES = freezeEntries([
  {
    id: 'science-pathogene-noir-a03959x', entryType: 'codex', category: 'xenomorphes', title: 'Le Pathogène Noir (Chemical A0-3959X.91 & Composé Z-01)',
    summary: 'Agent mutagène primordial des Ingénieurs capable de réécrire le génome de toute forme de vie en monstruosités biomécaniques.',
    body: 'Découvert dans les urnes cylindriques des temples de LV-223 dans Prometheus, le Chemical A0-3959X.91 est un liquide noir visqueux déstabilisateur d’ADN. Manipulé par David 8 sur la Planète 4 pour engendrer les premiers Néomorphes et proto-Xénomorphes, il est synthétisé sous forme dérivée cryogénique Z-01 sur la station Renaissance dans Alien: Romulus.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['prometheus2012', 'alienCovenant2017', 'alienRomulus2024']
  },
  {
    id: 'culture-hierarchie-rangs-clans-yautja', entryType: 'codex', category: 'culture', title: 'Hiérarchie, Rangs de Clan et Arbitrage Yautja',
    summary: 'Organisation clanique stricte : Un-Blooded, Young Blood, Blooded, Élite, Anciens et Arbitres traquant les Bad Bloods.',
    body: 'La culture Yautja repose sur une méritocratie martiale sacrée. Les Sans-Sang (Un-Blooded) s’entraînent sur Yautja Prime avant le rite du premier sang (Young Blood). Une fois marqués de l’acide xénomorphe (Blooded), ils accèdent aux chasses interstellaires libres. Les Guerriers d’Élite et les Maîtres Anciens (Elders) président le Conseil clanique et mandatent des Arbitres (Enforcers) pour châtier sans merci les renégats dishonorables (Bad Bloods).',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator2', 'avp2004', 'predators2010', 'huntingGrounds']
  },
  {
    id: 'technologie-arsenal-colonial-marines-uscm', entryType: 'codex', category: 'technologie', title: 'Doctrine & Arsenal du Corps des Marines Coloniaux (USCM)',
    summary: 'Équipement militaire lourd d’intervention planétaire : M41A Pulse Rifle, M56 Smartgun, détecteurs de mouvement M314 et blindés APC.',
    body: 'Le Corps des Marines Coloniaux des États-Unis (USCM) constitue la force de frappe d’assaut rapide de l’humanité. Leur équipement emblématique comprend le fusil d’assaut à impulsion M41A tirant des munitions sans étui de 10mm explosives doublé d’un lance-grenades 30mm, le système de mitrailleuse gyro-stabilisée M56 Smartgun asservi à un viseur infrarouge, les tourelles sentinelles automatisées UA 571-C et les navettes de largage UD-4L Cheyenne déployant le blindé M577 APC.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'aliensFireteamElite2021']
  },
  {
    id: 'science-generations-synthetiques-androides', entryType: 'codex', category: 'technologie', title: 'Lignées d’Androïdes & Synthétiques Cybernétiques',
    summary: 'Évolution des personnes artificielles : Hyperdyne Ash, Bishop 341-B, David 8, Walter, Call (Auton), Working Joes et Andy ND-5.',
    body: 'Les synthétiques humanoïdes accompagnent toutes les missions spatiales majeures. Dès le modèle secret Ash (Hyperdyne 120-A/2) programmé pour sacrifier l’équipage du Nostromo, l’ingénierie progresse vers des modèles empathiques comme Bishop (modèle 341-B), des démiurges mégalomanes comme David 8, des protecteurs fiables comme Walter et Andy ND-5, des automates industriels rudimentaires et brutaux comme les Working Joes de Seegson sur Sébastopol, jusqu’aux Autons (synthétiques conçus par d’autres synthétiques) comme Annalee Call.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alien1979', 'aliens1986', 'alienResurrection1997', 'prometheus2012', 'alienIsolation2014', 'alienRomulus2024']
  },
  {
    id: 'culture-ordre-special-937-weyland-yutani', entryType: 'codex', category: 'culture', title: 'L’Ordre Spécial 937 & l’Impératif Corporatiste XX121',
    summary: 'Directive corporatiste absolue accordant la priorité totale à la récupération d’organismes extraterrestres au détriment des équipages.',
    body: '« Priorité numéro un. Intercepter organisme pour analyse. Toutes les autres priorités, y compris la survie de l’équipage, sont secondaires. » Ce mot d’ordre dicté par la Weyland-Yutani traverse l’histoire spatiale. La compagnie, en rivalité féroce avec Seegson Industries, la Borgia Corporation et Prodigy Corp, considère le spécimen XX121 et la technologie Yautja comme le sommet absolu de la recherche biomédicale et militaire.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alien1979', 'aliens1986', 'alienRomulus2024', 'predatorConcreteJungle2005']
  },
  {
    id: 'technologie-flotte-vaisseaux-mothership-juggernaut', entryType: 'codex', category: 'technologie', title: 'Architecture Navale : Croiseurs Stellaires & Vaisseaux Mères',
    summary: 'Nefs mères Yautja (Jag’d’ja Atoll), Juggernauts en croissant des Ingénieurs, transporteurs Conestoga et cargos stellaires.',
    body: 'Les chasseurs Yautja sillonnent le cosmos à bord de vaisseaux-mères massifs équipés de baies de stase, de chambres d’armement et de capsules de descente atmosphérique. Ils croisent les gigantesques transporteurs d’urnes en croissant (Juggernaut) abandonnés par les Ingénieurs sur LV-223 et LV-426, ainsi que les vaisseaux industriels humains : le cargo de raffinage USCSS Nostromo et le croiseur lourd USCM USS Sulaco de classe Conestoga.',
    sourceTier: 'SCREEN', relatedTier: 'AVP_SCREEN', isOriginal: false, sources: ['predator1987', 'predator2', 'aliens1986', 'avp2004', 'prometheus2012']
  },
  {
    id: 'culture-fonderie-fiorina-161-dragon', entryType: 'codex', category: 'lieu', title: 'Colonie Minière Fiorina 161 & Incident du « Dragon » (2179)',
    summary: 'Complexe carcéral et fonderie désaffectée balayée par les tempêtes, théâtre de la traque du Runner quadrupède né d’un hôte canin.',
    body: 'Fiorina « Fury » 161 est une ancienne colonie pénitentiaire de haute sécurité abritant des prisonniers atteints du syndrome chromosomique double Y. Dépourvus d’armes à feu suite à la fermeture des forges, les résidents et Ellen Ripley ont piégé le Runner xénomorphe (surnommé le Dragon) dans le moule de coulée en déversant des tonnes de plomb fondu avant de le pulvériser par choc thermique à l’eau glacée.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alien3_1992']
  },
  {
    id: 'science-station-renaissance-romulus-remus', entryType: 'codex', category: 'lieu', title: 'Station Spatiale Renaissance : Modules Romulus & Remus',
    summary: 'Station de recherche orbitale désaffectée de Weyland-Yutani où furent synthétisés les Facehuggers cryogéniques et le composé Z-01.',
    body: 'Composée de deux modules distincts (Remus, dédié à l’ingénierie et au cryo-confinement, et Romulus, dédié à la génétique avancée et à l’Ordre Spécial 937), la station Renaissance a récupéré les restes du Big Chap dérivant dans l’espace après la destruction du Nostromo. Les scientifiques y ont extrait la souche d’ADN xénomorphe purifiée avant que l’installation ne soit submergée et n’entre en trajectoire de collision avec les anneaux planétaires de Jackson’s Star.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alienRomulus2024']
  },
  {
    id: 'culture-code-de-la-chasse', entryType: 'codex', category: 'culture', title: 'Le code de la chasse',
    summary: 'Les Yautja recherchent des adversaires capables de résister et transforment leurs victoires en preuves de valeur.',
    body: 'Les films montrent une conduite ritualisée, mais pas une liste de règles identique pour tous les clans. Épargner parfois une cible inoffensive ne fait pas des Yautja des arbitres moraux universels.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predatorArchives', 'killerOfKillers']
  },
  {
    id: 'premiere-chasse-progression', entryType: 'codex', category: 'culture', title: 'Première chasse et progression',
    summary: 'Une première chasse peut servir d’épreuve de valeur ; certains équipements sont gagnés plutôt que reçus d’office.',
    body: 'Badlands montre un jeune chasseur sans camouflage ni canon d’épaule. Le rite xénomorphe de la pyramide appartient séparément à la branche AVP.',
    sourceTier: 'SCREEN', relatedTier: 'AVP_SCREEN', isOriginal: false, sources: ['badlands2025', 'avp2004']
  },
  {
    id: 'technologie-biomasque', entryType: 'codex', category: 'technologie', title: 'Biomasque',
    summary: 'Le masque assiste la détection, les modes visuels et le ciblage du canon d’épaule.',
    body: 'Vision thermique et viseur à trois points sont des repères écran sûrs. Le jeu ne les présente pas comme une capacité biologique identique chez chaque Yautja.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predator2', 'prey2022']
  },
  {
    id: 'technologie-camouflage', entryType: 'codex', category: 'technologie', title: 'Camouflage réfractif',
    summary: 'Il courbe la lumière et rend le chasseur difficile à distinguer, sans le rendre parfaitement invisible.',
    body: 'Eau, dégâts, mouvement et décor peuvent révéler la silhouette. La boue froide masque une signature thermique ; elle ne désactive pas le camouflage du Yautja.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predatorArchives', 'huntingGrounds']
  },
  {
    id: 'technologie-plasma-caster', entryType: 'codex', category: 'technologie', title: 'Canon à plasma',
    summary: 'Arme d’épaule énergétique liée au système de visée du biomasque.',
    body: 'Sa puissance et sa portée sont établies. Les arsenaux varient selon les chasseurs et les époques montrés à l’écran, sans qu’une cause unique soit énoncée pour toutes ces différences.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predator2', 'huntingGrounds']
  },
  {
    id: 'technologie-agent-cleaner', entryType: 'codex', category: 'technologie', title: 'Agent de dissolution Cleaner',
    summary: 'Wolf transporte un composé bleu destiné à effacer les organismes et les traces de l’épidémie de Gunnison.',
    body: 'L’usage de l’agent et la mission de nettoyage viennent d’AVP: Requiem. Les bassins persistants, leurs dégâts de corrosion et les conteneurs récupérables sont des systèmes de gameplay originaux Apex Hunt.',
    sourceTier: 'AVP_SCREEN', isOriginal: false, gameInterpretationOriginal: true, sources: ['avpRequiem2007', 'wolfArsenalDesigns']
  },
  {
    id: 'technologie-fusee-poignet', entryType: 'codex', category: 'technologie', title: 'Fusée de poignet',
    summary: 'Projectile explosif compact associé à l’arsenal du chasseur urbain.',
    body: 'Le jeu en fait une arme à souffle dégressif afin de distinguer sa fonction du canon à plasma. Dégâts, rayon et coût énergétique sont des valeurs originales de gameplay.',
    sourceTier: 'SCREEN', isOriginal: false, gameInterpretationOriginal: true, sources: ['predator2']
  },
  {
    id: 'technologie-medicomp-urbain', entryType: 'codex', category: 'technologie', title: 'Medicomp et respirateur urbains',
    summary: 'Le chasseur de Los Angeles transporte un nécessaire de soin et un appareil respiratoire spécialisé.',
    body: 'La dixième chasse matérialise ces deux pièces sur le boss. Le soin progressif interruptible et le verrou multispectral destructible sont des adaptations originales, pas une reconstitution scène par scène.',
    sourceTier: 'SCREEN', isOriginal: false, gameInterpretationOriginal: true, sources: ['predator2']
  },
  {
    id: 'culture-trophees', entryType: 'codex', category: 'culture', title: 'Trophées et mémoire de chasse',
    summary: 'Crânes, colonnes vertébrales et armes prises à des adversaires remarquables matérialisent les chasses accomplies.',
    body: 'Un corps écorché ou suspendu n’est pas automatiquement un trophée honorifique : le Codex distingue mise en scène, dépouille et pièce sélectionnée.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predator2', 'huntingGrounds']
  },
  {
    id: 'culture-clans', entryType: 'codex', category: 'culture', title: 'Clans, variantes et exil',
    summary: 'Clans, nouvelles lignées et chasseurs exilés prouvent que les Yautja ne forment pas une monoculture.',
    body: 'Badlands confirme clan et exil ; Predators montre un conflit entre groupes. Young Blood, Blooded, Elite et Elder restent surtout des conventions EU et de gameplay.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predators2010', 'badlands2025', 'avpPreyOmnibus']
  },
  {
    id: 'xenomorphes-separation-avp', entryType: 'codex', category: 'xenomorphes', title: 'Xénomorphes : branche AVP',
    summary: 'La chasse rituelle de Xénomorphes existe dans AVP, sans définir automatiquement toute la culture Yautja.',
    body: 'Predator 2 montre un crâne xénomorphe et AVP une épreuve alimentée par des œufs. « Kiande amedha », Ryushi et les rites détaillés viennent surtout de l’EU.',
    sourceTier: 'AVP_SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator2', 'avp2004', 'avpOriginalComics', 'avpPreyOmnibus']
  },
  {
    id: 'culture-val-verde-incursion', entryType: 'codex', category: 'culture', title: 'Incursion de Val Verde (1987)',
    summary: 'La première traque moderne documentée sur Terre oppose le Jungle Hunter à une équipe de sauvetage d’élite.',
    body: 'Le film montre une élimination méthodique isolant chaque membre de l’escouade : éclaireurs, tireurs lourds et piégeurs sont neutralisés un à un avant le duel final à mains nues.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predatorArchives']
  },
  {
    id: 'technologie-vocalisation-mimique-1987', entryType: 'codex', category: 'technologie', title: 'Vocalisations et synthèse mimique',
    summary: 'Le Jungle Hunter capture et reproduit les fréquences vocales de ses proies pour désorienter les survivants.',
    body: 'Peter Cullen et Kevin Peter Hall ont conçu des modulations de gorge et cliquetis distincts, combinés aux enregistrements du biomasque pour attirer les cibles isolées ou signer le rire d’autodestruction.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987']
  },
  {
    id: 'technologie-bouclier-osseux-feral', entryType: 'codex', category: 'technologie', title: 'Bouclier segmenté du Feral',
    summary: 'Le Feral porte au bras gauche un bouclier rétractable qui se déploie en segments et sert aussi d’arme de frappe.',
    body: 'Prey montre le bouclier encaissant balles de mousquet et flèches avant de se replier contre l’avant-bras. Apex Hunt en dérive une intégrité limitée à l’arc frontal ; cette valeur chiffrée est une adaptation de gameplay.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['prey2022']
  },
  {
    id: 'culture-rituel-prey-1719', entryType: 'codex', category: 'culture', title: 'Grandes Plaines, 1719',
    summary: 'Sur le territoire comanche, le Feral gravit une échelle de proies : serpent, loup, ours, puis humains armés.',
    body: 'Le film oppose Naru, ses compagnons comanches et un camp de trappeurs français au chasseur. Il épargne les cibles qu’il ne juge pas menaçantes, un comportement que le Codex distingue de l’honneur codifié de l’EU.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['prey2022']
  },
  {
    id: 'relique-pistolet-adolini-1715', entryType: 'codex', category: 'technologie', title: 'Pistolet à silex de Raphael Adolini (1715)',
    summary: 'Arme à feu humaine remise par l’Elder Greyback à Mike Harrigan en 1997, gravée « Raphael Adolini 1715 ».',
    body: 'Présenté à la fin de Predator 2 (1990), ce pistolet atteste la présence séculaire des Yautja sur Terre. Prey (2022) en retrace l’origine en 1719 lorsque Naru le reçoit du navigateur et traducteur blessé Raphael Adolini. Dans Apex Hunt, la relique repose sous champ de stase au centre du sanctuaire des trophées.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator2', 'prey2022']
  },
  {
    id: 'culture-guerre-des-clans-super-predators', entryType: 'codex', category: 'culture', title: 'Guerre des clans et Super Predators (2010)',
    summary: 'Conflit fratricide et vendetta sanglante opposant les sous-espèces Yautja sur la planète-réserve.',
    body: 'Predators (2010) met en scène la rupture avec le code rituel : le Berserker (Mr. Black), le Falconer et le Tracker capturent et torturent un Classic Predator sans duel loyal. Leurs tactiques reposent sur des battues mécaniques, des drones et des meutes de Hell-Hounds modifiés.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predators2010']
  },
  {
    id: 'technologie-agent-dissolvant-cleaner', entryType: 'codex', category: 'technologie', title: 'Agent dissolvant moléculaire (Cleaner)',
    summary: 'Fluide bleu hautement réactif utilisé par les vétérans Cleaners pour effacer toute trace d’infestation xénomorphe.',
    body: 'Introduit dans Aliens vs. Predator: Requiem (2007), ce réactif corrosif liquéfie la matière organique en quelques secondes sans laisser de résidus biologiques ou d’ADN extraterrestre. Il est déployé par seringue ou pulvérisation de zone.',
    sourceTier: 'AVP_SCREEN', isOriginal: false, sources: ['avpRequiem2007']
  },
  {
    id: 'culture-rite-du-sang-bouvetoya', entryType: 'codex', category: 'culture', title: 'Rite d’initiation de Bouvetøya (2004)',
    summary: 'Régiment d’épreuve millénaire où de jeunes initiés Yautja affrontent la progéniture de la Reine sous la glace antarctique.',
    body: 'Alien vs. Predator (2004) révèle que l’humanité vénérait les Yautja comme des dieux et fournissait des sacrifices pour nourrir la ruche pyramidale. Les trois initiés (Scar, Celtic, Chopper) devaient récupérer leurs plasmacasters et marquer leur front et leur biomasque du sang corrosif acide des Xénomorphes pour devenir Sang-Mêlé (Blooded).',
    sourceTier: 'AVP_SCREEN', isOriginal: false, sources: ['avp2004']
  },
  {
    id: 'technologie-medicomp-chirurgie-terrain', entryType: 'codex', category: 'technologie', title: 'Medicomp et chirurgie de terrain Yautja',
    summary: 'Trousse médicale hermétique et étagée contenant pinces d’extraction, brûleur plasma, agrafeuse dermique et gel coagulant bleu.',
    body: 'Documenté dans Predator (1987) et Predator 2 (1990), le Medicomp permet au chasseur d’opérer des auto-interventions d’extrême urgence en plein territoire hostile. Le City Hunter extrait les plombs à la pince, cautérise les chairs au plasma et applique la pâte bleue de coagulation accélérée.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predator2']
  },
  {
    id: 'science-laboratoire-medical-cleaner', entryType: 'codex', category: 'technologie', title: 'Bio-ingénierie et neutralisation cellulaire Cleaner',
    summary: 'Installations de confinement et de purification biologique utilisées par les vétérans Cleaners sur leurs croiseurs.',
    body: 'Aliens vs. Predator: Requiem (2007) montre l’arsenal médical et chimique de Wolf : fioles alcalines anti-acide, seringues de prélèvement d’ADN et tables chirurgicales de décontamination. Apex Hunt intègre ce laboratoire dans le compartiment médical du vaisseau-mère.',
    sourceTier: 'AVP_SCREEN', isOriginal: false, sources: ['avpRequiem2007']
  },
  {
    id: 'culture-rituel-marquage-sang', entryType: 'codex', category: 'culture', title: 'Le rite du sang et la marque d’acide (Blooded Rite)',
    summary: 'Rite de passage sacré où l’initié marque son masque du sang acide d’un Xénomorphe vaincu.',
    body: 'Présenté dans Alien vs. Predator (2004), ce rituel confère au Jeune Sang le rang honorifique de Guerrier Marqué (Blooded Warrior / Oram-gai). Scar grave le glyphe de son clan sur son bio-masque et son os frontal à l’aide d’un doigt trempé dans l’acide d’un Facehugger mort.',
    sourceTier: 'AVP_SCREEN', isOriginal: false, sources: ['avp2004']
  },
  {
    id: 'technologie-dispositif-autodestruction', entryType: 'codex', category: 'technologie', title: 'Dispositif d’autodestruction du gantelet Yautja',
    summary: 'Protocole de micro-fusion thermonucléaire scellant l’honneur du chasseur et anéantissant sa technologie.',
    body: 'Séquence emblématique de Predator (1987) et d’AVP (2004). Commandé depuis le clavier numérique du poignet, le décompte en glyphes Yautja ascendants s’accompagne d’un signal sonore sinistre. La détonation vaporise tout dans un rayon de plusieurs dizaines de mètres pour empêcher qu’une technologie extraterrestre ne tombe aux mains d’espèces indignes.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'avp2004']
  },
  {
    id: 'technologie-viseur-trilaser', entryType: 'codex', category: 'technologie', title: 'Système de ciblage tri-laser et visée convergente',
    summary: 'Signature optique projetant trois faisceaux laser rouges convergents couplés à l’asservissement du canon à plasma.',
    body: 'Apparu dès Predator (1987) et reconduit dans Predator 2 (1990), le triangle de visée rouge se projette depuis la tempe du biomasque sur la proie. En se resserrant, les trois points calculent la distance télémétrique et verrouillent la trajectoire balistique pour garantir un impact critique.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predator1987', 'predator2']
  },
  {
    id: 'biologie-physiologie-anatomie-yautja', entryType: 'codex', category: 'culture', title: 'Biologie, Anatomie & Métabolisme Yautja',
    summary: 'Physiologie reptilienne/humanoïde supérieure : sang chimiluminescent au cuivre, vision thermique, métabolisme anaérobie et faisceaux sensoriels.',
    body: 'Les Yautja mesurent en moyenne 2,20m à 2,50m pour plus de 150kg de masse musculaire hyper-dense. Leur sang vert fluorescent, riche en cuivre et en amines phosphorées, neutralise partiellement les acides faibles. Leurs yeux possèdent une rétine sensible au spectre infrarouge thermique lointain. Leur système mandibulaire quadruplé articulé permet la morsure réflexe et la modulation des cliquetis gutturaux. Leurs cordes crâniennes ("dreads") contiennent des ramifications du système nerveux central liées à l’équilibre et à la proprioception.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predatorArchives', 'predator1987', 'huntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'culture-langue-glyphes-cuniforme-yautja', entryType: 'codex', category: 'culture', title: 'Linguistique Yautja : Glyphes Cuniformes & Signaux Sonores',
    summary: 'Système d’écriture logographique angulaire et communication vocale combinant trilles, cliquetis de mandibulaires et synthèse mimique.',
    body: 'L’écriture Yautja repose sur des idéogrammes géométriques séquentiels formés de segments verticaux et obliques, visibles sur le compte à rebours d’autodestruction du gantelet et les réticules du biomasque. La communication acoustique articule des fréquences inaudibles pour l’oreille humaine, des cliquetis mandibulaires trillés pour la coordination en meute, des rugissements de défi gutturaux et l’usage répété d’enregistrements de voix humaines pour leurrer les proies.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator1987', 'predator2', 'avpOriginalComics'], universe: 'PREDATOR'
  },
  {
    id: 'culture-matriarches-yautja-prime-societe', entryType: 'codex', category: 'culture', title: 'Société Clanique : Yautja Prime & Suprématie des Matriarches',
    summary: 'Organisation matriarcale sur le monde natal Yautja Prime : sélection des reproducteurs, garde des sanctuaires et chefferies suprêmes.',
    body: 'Yautja Prime est un monde aride et tempétueux ponctué de cités pyramidales monolithiques et d’arènes d’entraînement. Alors que les mâles parcourent les étoiles pour chasser, les grandes Matriarches régissent les territoires claniques. Plus massives et physiquement plus puissantes que les mâles de guerre, elles sélectionnent les lignées d’accouplement sur la base des trophées rapportés et gardent les sanctuaires d’honneur et les reliques ancestrales du Conseil.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpPreyOmnibus', 'huntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'science-ingenieurs-malakak-mutagene-originel', entryType: 'codex', category: 'xenomorphes', title: 'Les Ingénieurs (Mala\'kak) & la Genèse du Mutagène Noir',
    summary: 'Civilisation précurseur créatrice de la vie humanoïde et du pathogène Chemical A0-3959X sur LV-223 et la Planète 4.',
    body: 'Les Ingénieurs (ou Mala\'kak dans les archives étendues) sont des humanoïdes géants au teint marbré possédant une maîtrise absolue de la bio-ingénierie sacrificielle. Dans Prometheus, un Ingénieur boit le fluide noir pour dissoudre son propre ADN et féconder les océans primitifs de la Terre. Leurs complexes militaires de LV-223 stockaient des milliers d’urnes contenant le mutagène déstabilisateur destiné à éradiquer l’humanité à bord de croiseurs stellaires Juggernaut.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['prometheus2012', 'alienCovenant2017'], universe: 'ALIEN'
  },
  {
    id: 'xenomorphes-cycle-biologique-mues-castes', entryType: 'codex', category: 'xenomorphes', title: 'Cycle Biologique Xénomorphe : Mues, Castes & Réflexe ADN',
    summary: 'Cycle évolutif complet du spécimen XX121 : Ovomorph, Facehugger royal, Chestburster, Drone, Guerrier, Prétorien et Reine mère.',
    body: 'L’organisme XX121 est le prédateur ultime parasitaire. La Reine pond des Ovomorphs libérant des Facehuggers qui implantent un embryon dans l’appareil digestif de l’hôte. Grâce au « réflexe ADN », le fœtus assimile les propriétés motrices et physiologiques de sa victime (bipédie sur l’humain, quadrupédie vélociraptor sur le chien/bœuf, robustesse chitineuse sur le Yautja donnant le Predalien). Les individus muent ensuite de Drones en Guerriers à crête striée, puis en Prétoriens royaux avant de développer une nouvelle colonie.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alien1979', 'aliens1986', 'alienRomulus2024'], universe: 'ALIEN'
  },
  {
    id: 'factions-owlf-stargazer-recherche-anti-yautja', entryType: 'codex', category: 'technologie', title: 'Agences Secrètes Terrestres : Traqueurs OWLF & Projet Stargazer',
    summary: 'Unités spéciales militaires de rétro-ingénierie Yautja : combinaisons thermiques OWLF de Peter Keyes et complexe Stargazer de Traeger.',
    body: 'L’Other World Life Forms (OWLF), fondée suite au massacre de Val Verde en 1987, intervient dans Predator 2 sous les ordres de Peter Keyes avec des combinaisons cryogéniques isolantes pour dissimuler leur chaleur corporelle. En 2018, Sean Keyes et Will Traeger dirigent le Projet Stargazer, une division secrète séquestrant le Fugitive Predator et rétro-ingéniant le biomasque, le camouflage et les capsules d’hybridation ADN avant la riposte de l’Assassin géant.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator2', 'thePredator2018', 'huntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'factions-corporations-seegson-hyperdyne-borgia', entryType: 'codex', category: 'culture', title: 'Corporations Rivales de la Frontière : Seegson, Hyperdyne & Borgia',
    summary: 'Guerre économique et technologique entre géants corporatistes : Seegson sur Sébastopol, Hyperdyne Systems et le cartel Borgia.',
    body: 'Weyland-Yutani n’est pas le seul conglomérat en quête de suprématie. Seegson Industries commercialise les Working Joes rudimentaires sur la station Sébastopol face à sa faillite imminente. Hyperdyne Systems déploie des modèles synthétiques militaires de pointe tels que Samuel et Ash. À Neonopolis en 2005, la Borgia Corporation et son fondateur Bruno Borgia piratent l’arsenal abandonné du Yautja Scarface pour développer des armes à plasma et des cyber-améliorations génétiques.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['alienIsolation2014', 'predatorConcreteJungle2005', 'alien1979'], universe: 'ALIEN'
  },
  {
    id: 'lore-chronique-ryushi-machiko-noguchi-broken-tusk', entryType: 'codex', category: 'culture', title: 'L’Incident de Ryushi : Dachande (Broken Tusk) & Machiko Noguchi',
    summary: 'L’épreuve fondatrice d’AVP (1990) : alliance d’honneur sur le monde d’élevage de Ryushi et initiation historique de Machiko Noguchi.',
    body: 'Dans le comic fondateur Aliens vs. Predator (1990), le clan de Dachande (Broken Tusk) lâche des œufs xénomorphes sur la planète pastorale de Ryushi. Face à la submersion de la colonie, Dachande combat côte à côte avec l’administratrice humaine Machiko Noguchi. Admiratif de son courage au tir et de son intrépidité face à la Reine, Dachande grave la marque du clan sur son front avant de succomber, faisant de Machiko la première et seule humaine acceptée parmi les guerriers stellaires Yautja.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'avpPreyOmnibus'], universe: 'AVP'
  },
  {
    id: 'technologie-reserves-chasse-planetes-gibier', entryType: 'codex', category: 'technologie', title: 'Réserves de Chasse Interstellaires & Vaisseaux de Moisson',
    summary: 'Mondes réserves préservés pour la traque : largage en capsules cinétiques, faune importée et rivalités territoriales de clans.',
    body: 'Dans Predators (2010), les Super Predators maintiennent des planètes entières dédiées au rituel cynégétique. Des capsules orbitales parachutent les guerriers les plus dangereux de chaque monde (commandos, cartels, assassins, yakuza). La réserve combine une flore tropicale luxuriante, des balises de repérage et un campement central où le Berserker Clan utilise des meutes de Hell-Hounds et des drones faucons pour affiner leur suprématie génétique.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['predators2010', 'thePredator2018'], universe: 'PREDATOR'
  },
  {
    id: 'culture-bad-blood-enforcer-justice-clanique', entryType: 'codex', category: 'culture', title: 'L’Hérésie Bad Blood & les Répurgateurs Enforcers',
    summary: 'Les renégats ayant violé le Code d’Honneur et les juges Yautja mandatés pour les exterminer sans concession.',
    body: 'Un Yautja qui massacre des proies désarmées, des femmes enceintes ou des enfants, ou qui tue un pair en dehors d’un duel d’honneur codifié, est déclaré « Bad Blood » (Sang-Impur). Rejeté de la société clanique, il devient une abomination traquée à travers la galaxie par les Enforcers. Ces exécuteurs assermentés par les Anciens portent des armures d’argent mat et utilisent tout leur arsenal pour abattre les renégats et purifier leur dépouille par incinération totale.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['predatorBadBloodComics', 'predators2010'], universe: 'PREDATOR'
  },
  {
    id: 'factions-geopolitique-trois-empires-upp-ua', entryType: 'codex', category: 'culture', title: 'Géopolitique Stellaire : Trois Empires, Amériques Unies & UPP',
    summary: 'La guerre froide intersidérale partageant l’espace colonisé entre l’UA (USCM), le Three World Empire (3WE) et l’Union des Peuples Progressistes (UPP).',
    body: 'Au XXIIe siècle, l’expansion humaine dans les Territoires de la Frontière (Outer Rim) est fracturée en trois superpuissances rivales. L’Empire des Trois Mondes (3WE, alliance Royaume-Uni, Japon et Inde) s’appuie sur la Weyland-Yutani et la Royal Marines Commando. Les Amériques Unies (UA) déploient le Corps des Marines Coloniaux (USCM) comme gendarme stellaire. Face à eux, l’Union des Peuples Progressistes (UPP), bloc socialiste spatial technologiquement avancé, engage ses commandos Spetsnaz spatiaux pour disputer le contrôle des mondes miniers et des bio-armes.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'aliensFireteamElite2021', 'aliensDarkDescent2023'], universe: 'ALIEN'
  },
  {
    id: 'xenomorphes-hierarchie-reine-mere-empress-palatine', entryType: 'codex', category: 'xenomorphes', title: 'Xéno-Biologie Royale : Reine-Mère, Impératrice & Gardes Palatins',
    summary: 'La super-hiérarchie des ruches planétaires : Impératrices (Empress), Reine-Mère souveraine (Queen Mother) et relais télépathique inter-castes.',
    body: 'Lorsqu’une infestation xénomorphe recouvre un continent ou une planète entière, plusieurs Reines classiques entrent en compétition jusqu’à l’émergence d’une Impératrice (Empress) plus massive et dotée d’une couronne crânienne dentelée. Au sommet absolu de l’espèce XX121 sur son monde natal règne la Reine-Mère (Queen Mother), capable de coordonner télépathiquement des millions d’individus à travers l’espace et protégée par la caste d’élite des Palatins et des Prétoriens royaux.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'avpOriginalComics', 'aliensFireteamElite2021'], universe: 'ALIEN'
  },
  {
    id: 'science-clonage-usm-auriga-ripley8-newborn', entryType: 'codex', category: 'xenomorphes', title: 'Programme de Clonage USM Auriga, Ripley 8 & Hybride Newborn (2381)',
    summary: 'Les expérimentations génétiques de l’United Systems Military : sept clones tragiques, la réussite hybride Ripley 8 et l’abomination Newborn.',
    body: 'Deux siècles après le sacrifice d’Ellen Ripley sur Fiorina 161, les scientifiques militaires de l’USM Auriga (Dr Gediman et Dr Wren) clonent ses échantillons sanguins congelés pour extraire l’embryon royal. Après sept itérations monstrueuses déformées, le clone numéro 8 (Ripley 8) survit avec une force surhumaine, un sang acide corrosif et une empathie psychique liée à la ruche. En retour, la Reine hérite d’un cycle utérin humain et engendre le Newborn, hybride blême et meurtrier doté d’un regard anthropomorphe.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alienResurrection1997'], universe: 'ALIEN'
  },
  {
    id: 'technologie-logistique-lourde-p5000-ud4l-apc', entryType: 'codex', category: 'technologie', title: 'Logistique Lourde : Exosquelette P-5000, Blindé APC & Navette UD-4L',
    summary: 'Les piliers mécaniques de la colonisation et de l’assaut : Caterpillar P-5000 Power Loader, transport blindé M577 et Dropship Cheyenne.',
    body: 'La survie sur les mondes hostiles dépend d’une ingénierie mécanique robuste. Le Caterpillar P-5000 Power Loader est un exosquelette anthropomorphe hydraulique capable de soulever quatre tonnes de fret ou d’affronter une Reine Xénomorphe au corps à corps. Sur le champ de bataille, la navette orbitale UD-4L Cheyenne largue le transport de troupes blindé M577 APC équipé de tourelles jumelées à railgun et de canons-mitrailleurs de 20mm.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'alienRomulus2024'], universe: 'ALIEN'
  },
  {
    id: 'technologie-ia-muthur-6000-apollo-mainframe', entryType: 'codex', category: 'technologie', title: 'Intelligences Artificielles Centrales : MU/TH/UR 6000, Father & APOLLO',
    summary: 'Les cerveaux cybernétiques régissant les vaisseaux et stations : chambres acoustiques MU/TH/UR (« Maman ») et noyau APOLLO.',
    body: 'Chaque vaisseau long-courrier de la Weyland-Yutani est gouverné par une unité centrale MU/TH/UR (« Mother » / « Maman »), accessible via une salle blanche capitonnée de voyants télémétriques. Du modèle MU/TH/UR 6000 du Nostromo au MU/TH/UR 9000 de l’Anesidora, ces IA appliquent froidement l’Ordre Spécial 937. Sur la station Sébastopol, Seegson déploie l’IA concurrente APOLLO, tandis que l’USM Auriga est administré par le système militaire « Father ».',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['alien1979', 'alienResurrection1997', 'alienIsolation2014', 'alienRomulus2024'], universe: 'ALIEN'
  },
  {
    id: 'xenomorphes-monde-natal-g435-gelee-royale-xeno-zip', entryType: 'codex', category: 'xenomorphes', title: 'Xenomorph Prime (G-435), Gelée Royale & Stimulant Xeno-Zip',
    summary: 'L’écosystème cauchemardesque du monde natal xénomorphe et le trafic pharmaceutique de la Gelée Royale (Royal Jelly / Fire).',
    body: 'Dans l’Univers Étendu Dark Horse (Earth War, Genocide, Labyrinth), le monde d’origine de l’espèce XX121 est une biosphère impitoyable où deux méga-ruches rivales s’affrontent en permanence. Les corporations humaines y lancent des expéditions suicides pour récolter la Gelée Royale sécrétée par la Reine-Mère. Raffinée sous le nom de « Xeno-Zip » ou « Fire », cette substance confère aux soldats humains une vitesse et une agressivité décuplées au prix d’une dépendance neurotoxique mortelle.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'aliensFireteamElite2021'], universe: 'ALIEN'
  },
  {
    id: 'avp-architecture-pyramides-sacrificielles-cycles', entryType: 'codex', category: 'culture', title: 'Architecture des Pyramides Sacrificielles & Cycles Séculaires',
    summary: 'Les temples-arènes Yautja bâtis sur Terre et dans la galaxie : murs reconfigurables, chambres d’ovipositeur et calendriers rituels.',
    body: 'Bien avant l’essor des civilisations antiques (Cambodge, Aztèques, Égypte, Bouvetøya), les Yautja ont érigé des pyramides souterraines servant de terrains d’épreuve pour leurs Jeunes Sangs. Ces édifices monumentaux intègrent des mécanismes d’engrenages monolithiques déplaçant les cloisons toutes les dix minutes, une salle de stase maintenant une Reine Xénomorphe enchaînée, et des sarcophages d’armement ne s’ouvrant qu’aux initiés.',
    sourceTier: 'AVP_SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['avp2004', 'avpOriginalComics'], universe: 'AVP'
  },
  {
    id: 'avp-biologie-predalien-implantation-embryonnaire', entryType: 'codex', category: 'xenomorphes', title: 'L’Hybride Abominable : Predalien, Force Brute & Implantation Directe',
    summary: 'Anatomie et comportement de l’hybride né d’un hôte Yautja : dreads chitineuses, mandibules externes et reproduction accélérée.',
    body: 'Considéré par les clans Yautja comme la pire profanation cosmique, le Predalien (tel que Chet dans AVP: Requiem ou l’Abomination de BG-386) fusionne la férocité parasitaire du Xénomorphe avec la masse musculaire du Predator. Doté d’une couronne de dreads charnues, de mandibules acérées et d’un exosquelette résistant au plasma léger, un spécimen en transition royale peut implanter directement jusqu’à quatre embryons par voie orale dans un hôte affaibli.',
    sourceTier: 'AVP_SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['avp2004', 'avpRequiem2007'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-ahab-fire-and-stone-ingenieur', entryType: 'codex', category: 'culture', title: 'La Croisade d’Ahab : Le Trophée de l’Ingénieur sur LV-223',
    summary: 'La quête obsessionnelle de l’Ancien borgne Ahab sur la lune mutée LV-223 pour abattre un Ingénieur Mala’kak (Fire and Stone).',
    body: 'Après avoir perdu un œil au cours de décennies de chasses victorieuses, le vétéran Yautja Ahab découvre l’existence des Ingénieurs (Mala’kak), considérés comme les dieux créateurs et le gibier suprême. Sur la lune LV-223 ravagée par le mutagène noir du Prometheus, Ahab forge une alliance pragmatique avec le mercenaire humain Galgo Helder, survit aux essaims mutants et terrasse un Ingénieur en duel pour s’emparer de son fusil énergétique et de son crâne monumental.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['prometheus2012', 'avpOriginalComics'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-bg386-freyas-prospect-dark-2010', entryType: 'codex', category: 'lieu', title: 'Freya’s Prospect (BG-386) : La Pyramide de Karl Bishop Weyland & Dark',
    summary: 'La campagne de BG-386 (AVP 2010) : éveil de la Matriarche ancestrale, meute d’élite de Dark et découverte de Xenomorph Prime.',
    body: 'Sur la planète coloniale BG-386 (Freya’s Prospect), l’androïde dirigeant Karl Bishop Weyland perce le sceau de la plus ancienne pyramide Yautja connue, libérant la Matriarche xénomorphe « Specimen 6 ». Un vaisseau clanique dépêche alors l’Élite Dark pour effacer toute trace de la profanation. Après avoir récupéré le masque ancestral d’un Seigneur Yautja antique et abattu l’Abomination Predalien dans les laves du temple, Dark extrait de son gantelet les coordonnées stellaires du monde natal xénomorphe.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'avp2004'], universe: 'AVP'
  },
  {
    id: 'predator-faune-chasse-hellhounds-river-ghosts-kalisk', entryType: 'codex', category: 'culture', title: 'Faune Cynégétique Extraterrestre : Hell-Hounds, River Ghosts & Kalisk',
    summary: 'Le bestiaire non-xénomorphe traqué ou dressé par les clans : molosses à cornes, spectres insectoïdes et béhémoths régénérants.',
    body: 'La chasse Yautja ne se limite ni aux humains ni aux Xénomorphes. Les Super Predators dressent des meutes de Hell-Hounds quadrupèdes hérissés d’épines osseuses pour rabattre leurs proies, et capturent les « River Ghosts », créatures pâles symbiotiques capables de bonds fulgurants. Sur le monde mortel de Genna (Badlands), les chasseurs affrontent le Kalisk, prédateur apex titanesque doté d’une régénération cellulaire quasi instantanée, tandis que sur Ryushi, le Rhynth sert d’épreuve de force brute.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predators2010', 'thePredator2018', 'badlands2025', 'avpPreyOmnibus'], universe: 'PREDATOR'
  },
  {
    id: 'predator-reliques-historiques-trophees-humains-clans', entryType: 'codex', category: 'culture', title: 'Reliques Historiques & Trophées Humains : De 1715 à Dutch 2025',
    summary: 'Les armes d’honneur échangées entre guerriers humains et Anciens Yautja à travers les siècles et la survie cybernétique de Dutch.',
    body: 'Lorsqu’un humain triomphe d’un Yautja en combat singulier loyal, les Anciens honorent le vainqueur en lui remettant une relique historique. Le pistolet à silex « Raphael Adolini 1715 » passe ainsi de Naru (1719) à Greyback qui l’offre à Mike Harrigan en 1997. De même, des sabres de samouraï, des haches vikings et des médailles militaires ornent les nefs claniques. Enfin, le Major Alan « Dutch » Schaefer, infusé d’un sérum d’ADN Yautja stabilisé, poursuit sa traque à la tête de l’OWLF jusqu’en 2025.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator2', 'prey2022', 'killerOfKillers', 'huntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'alien-xenomorphes-castes-mutantes-fireteam-pathogene', entryType: 'codex', category: 'xenomorphes', title: 'Castes Mutantes & Souches Pathogènes : Prowler, Burster, Spitter & Crusher',
    summary: 'Les spécialisations morphologiques de combat d’Aliens: Colonial Marines et Fireteam Elite : artillerie acide, béliers blindés et kamikazes.',
    body: 'Sous la pression des armes lourdes de l’USCM ou du mutagène A0-3959X, les ruches développent des castes spécialisées redoutables. Le Crusher possède une crête frontale calcifiée impénétrable aux balles de 10mm, capable de renverser un blindé. Le Spitter projette des salves d’acide pressurisé à longue distance, tandis que les Boilers et Bursters transforment leur propre carapace en bombe biologique corrosive à la mort. Les Prowlers quadrupèdes tendent des embuscades fulgurantes depuis les conduits.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'aliensFireteamElite2021', 'aliensDarkDescent2023'], universe: 'ALIEN'
  },
  {
    id: 'alien-technologie-hypersommeil-cryostase-syndrome', entryType: 'codex', category: 'technologie', title: 'Cryostase & Hypersommeil Spatial : Chambres de Stase & Amnésie de Réveil',
    summary: 'La technologie indispensable aux voyages FTL de la Frontière : suspension métabolique, « Cryo-Sickness » et vulnérabilité en stase.',
    body: 'Bien que les moteurs à déplacement tachyonique permettent de dépasser la vitesse de la lumière, les traversées interstellaires durent des mois, voire des décennies. Les équipages voyagent donc nus ou en combinaison légère dans des sarcophages d’hypersommeil remplis de gaz stabilisateur. Un réveil brutal provoque le « mal de stase » (désorientation, nausées, amnésie temporaire), tandis qu’une brèche de confinement transforme la salle d’hypersommeil en garde-manger sans défense pour les Facehuggers.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['alien1979', 'aliens1986', 'alien3_1992', 'prometheus2012', 'alienCovenant2017'], universe: 'ALIEN'
  },
  {
    id: 'alien-culture-colonies-frontiere-terraformation-atmo', entryType: 'codex', category: 'lieu', title: 'Terraformation « Shake ’n’ Bake » & Processeurs Atmosphériques',
    summary: 'L’ingénierie planétaire lourde de Weyland-Yutani : réacteurs à fusion géants convertissant les mondes morts en colonies minières.',
    body: 'Surnommées colonies « Shake ’n’ Bake » par la Weyland-Yutani, des implantations comme Hadley’s Hope sur LV-426 reposent sur de titanesques Processeurs Atmosphériques alimentés par fusion thermonucléaire. Ces tours monumentales aspirent le méthane et le dioxyde de carbone primordiaux pour rejeter un air respirable en quelques décennies. Leurs sous-sols humides et surchauffés constituent toutefois l’incubateur thermique idéal pour l’établissement d’un nid royal xénomorphe.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'alienRomulus2024'], universe: 'ALIEN'
  },
  {
    id: 'alien-science-xenoborg-juggernaut-synthetiques-combat', entryType: 'codex', category: 'technologie', title: 'Cyber-Xénomorphes (Xenoborgs), Sentinelles Weyland & Drones F44AA',
    summary: 'Les armes biomécaniques de la division Bio-Weapons : Xénomorphes cyber-asservis à canons lasers et synthétiques militaires blindés.',
    body: 'Dans sa quête d’asservissement de l’organisme XX121, la Weyland-Yutani a expérimenté la lobotomie cybernétique sur des Drones adultes pour créer le « Xenoborg » : un monstre greffé de servomoteurs en titane et de doubles canons lasers oculaires, chargé de défendre les complexes secrets. Parallèlement, la compagnie déploie des escouades de synthétiques de combat insensibles à la peur et aux spores pathogènes pour éliminer tout témoin humain.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'aliensFireteamElite2021'], universe: 'ALIEN'
  },
  {
    id: 'alien-chronique-terre-guerre-earth-war-prodigy', entryType: 'codex', category: 'culture', title: 'Incursion Terrestre : Le Siège de la Terre (Earth War) & Prodigy Corp',
    summary: 'La peur suprême d’Ellen Ripley devenue réalité dans les chroniques Earth War et l’essor des méta-humains de Prodigy Corp (2120).',
    body: '« Si une seule de ces choses arrive ici, ce sera la fin de tout. » Dans la fresque Dark Horse Earth War (Earth Hive, Nightmare Asylum, Female War), des fanatiques et militaires imprudents introduisent l’espèce XX121 sur Terre, forçant l’humanité à abandonner ses mégapoles avant la contre-offensive menée pour capturer la Reine-Mère. En amont chronologique (2120, Alien: Earth), la corporation Prodigy de Boy Kavalier tente déjà de percer les secrets de l’immortalité synthétique face au premier crash extraterrestre sur le sol terrien.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'avpOriginalComics'], universe: 'ALIEN'
  },
  {
    id: 'avp-technologie-artefacts-hybrides-armures-anti-acide', entryType: 'codex', category: 'technologie', title: 'Forge Xéno-Yautja : Boucliers de Crâne, Lances d’Acide & Alliages Trempés',
    summary: 'La métallurgie de chasse Yautja : distinction entre l’acier brut des Non-Sang et l’alliage noble anti-acide des Élites, et forge de trophées.',
    body: 'Lors du rite de Bouvetøya (AVP 2004), les lames de poignet et le filet de Celtic fondent sous le sang acide de Grid Alien, car les Jeunes Sangs doivent prouver leur valeur avec un équipement non traité. À l’inverse, les chasseurs Sang-Marqués (Blooded) et les Anciens forgent leurs armes dans un alliage stellaire totalement insensible à la corrosion moléculaire. En cas de perte de leur équipement, ils façonnent sur place des boucliers dans le dôme crânien d’un Guerrier et des lances terminées par une pointe caudale xénomorphe.',
    sourceTier: 'AVP_SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['avp2004', 'avpRequiem2007', 'avpOriginalComics'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-capcom-arcade-sanjose-1994-schaefer', entryType: 'codex', category: 'culture', title: 'La Guerre de San Jose (AVP 1994) : Linn Kurosawa & Major Dutch Cyborg',
    summary: 'L’alliance militaire et martiale de la côte californienne : la lieutenante Linn Kurosawa et Dutch Schaefer cyber-augmenté aux côtés des Yautja.',
    body: 'Dans le classique Alien vs. Predator (Capcom 1994), la ville californienne de San Jose est submergée par une infestation xénomorphe orchestrée par le général renégat Bush pour le compte de la Weyland-Yutani. Acculés, la lieutenante cyber-martiale Linn Kurosawa (maniant le katana) et le Major Dutch Schaefer (équipé d’un bras bionique lourd à canon plasma-vulcan) s’allient à deux chasseurs Yautja nobles (Hunter et Warrior) pour détruire la Reine et faire exploser le cuirassé militaire en orbite.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'predator1987'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-extinction-lv742-clan-kainde-amedha', entryType: 'codex', category: 'lieu', title: 'Le Conflit de LV-742 (AVP: Extinction) : Clans Hydres, Blazers & Ravagers',
    summary: 'La guerre planétaire ouverte sur LV-742 entre un Sanctuaire Militaire Yautja, l’USCM et une souche royale de Ravagers et Carriers.',
    body: 'Sur la planète luxuriante et volcanique LV-742, les trois espèces les plus meurtrières de la galaxie se livrent une guerre totale. La ruche déploie des Carriers transportant six Facehuggers sur leur dos et d’immenses Ravagers dont les bras sont remplacés par des faux organiques tranchant le titane. Pour défendre leur Sanctuaire ancestral (Shrine), les Yautja mobilisent leurs castes militaires lourdes : les Blazers aux doubles canons thermiques et les Hydras à salves de missiles guidés.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'aliens1986'], universe: 'AVP'
  },
  {
    id: 'avp-culture-kainde-amedha-philosophie-proie-parfaite', entryType: 'codex', category: 'culture', title: '« Kainde Amedha » (Viande Dure) : Philosophie Yautja de la Proie Parfaite',
    summary: 'L’éthique religieuse et martiale liant les Yautja aux Xénomorphes : pourquoi le Serpent incarne le miroir d’honneur absolu du Chasseur.',
    body: 'Dans la langue Yautja, l’humain est appelé « Pyode Amedha » (Viande Molle) en raison de sa fragilité physique compensée par la ruse et les armes à feu. À l’opposé, le Xénomorphe est vénéré sous le nom de « Kainde Amedha » (Viande Dure). Incorruptible, dépourvu de peur, d’avidité ou d’armes lâches à distance, chaque Xénomorphe combat jusqu’à la mort avec ses seules griffes, sa queue et son sang acide, offrant au chasseur Yautja le duel pur par excellence.',
    sourceTier: 'LICENSED_EU', relatedTier: 'AVP_SCREEN', isOriginal: false, sources: ['avpOriginalComics', 'avpPreyOmnibus', 'avp2004'], universe: 'AVP'
  },
  {
    id: 'predator-culture-lost-tribe-1997-greyback-pantheon', entryType: 'codex', category: 'culture', title: 'La Tribu Perdue de 1997 (Lost Tribe) : Le Panthéon de l’Ancien Greyback',
    summary: 'Les dix maîtres chasseurs du vaisseau de Los Angeles (Predator 2) : Greyback, Shaman, Boar, Borg, Snake, Scout, Stalker, Guardian et Ram.',
    body: 'Lorsque le lieutenant Mike Harrigan pénètre dans la nef souterraine de Los Angeles en 1997 après avoir vaincu le City Hunter, il se retrouve encerclé par la « Lost Tribe » dirigée par l’Ancien Greyback (Golden Angel). Chaque membre de ce clan nomade possède une spécialisation séculaire : Shaman le mystique visionnaire, Boar le traqueur brutal en armure osseuse, Borg le pionnier cybernétique, Snake le lanceur de disques furtif, Scout le tireur longue portée et Guardian le porteur du canon lourd.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_SCREEN_DESIGN', isOriginal: false, sources: ['predator2', 'lostTribeDesigns'], universe: 'PREDATOR'
  },
  {
    id: 'predator-technologie-arsenal-lourd-blazer-hydra-spear', entryType: 'codex', category: 'technologie', title: 'Castes Militaires Yautja : Blazers Thermiques, Hydres & Armures de Guerre',
    summary: 'La doctrine de guerre ouverte des clans Yautja lorsque la chasse rituelle cède la place à l’éradication planétaire ou spatiale.',
    body: 'Le Code d’Honneur impose au chasseur solitaire de calibrer son équipement sur celui de sa proie. Mais lorsqu’une infestation menace un monde sacré ou qu’une faction humaine dérobe la technologie des Anciens, les clans déploient leur caste militaire. Ces guerriers revêtent des exo-armures intégrales hermétiques et emploient des canons thermiques doubles projetant des faisceaux de lave plasmique, des lanceurs multi-ogives Hydra et des glaives énergétiques lourds.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'huntingGrounds', 'predatorConcreteJungle2005'], universe: 'PREDATOR'
  },
  {
    id: 'predator-chronique-1715-pirates-vikings-samourais-eres', entryType: 'codex', category: 'culture', title: 'Les Chasses Séculaires à Travers l’Histoire Humaine (841 – 1942)',
    summary: 'Plus d’un millénaire de duels sur Terre : Vikings scandinaves (841), Samouraïs féodaux (1615), Pirates (1715), Comanches (1719) et Pacifique (1942).',
    body: 'La Terre est un terrain de chasse privilégié pour les clans Yautja depuis des siècles. Dès l’an 841 dans les fjords nordiques, puis en 1615 face aux rōnins du Japon féodal (Killer of Killers), les chasseurs testent les meilleurs guerriers à l’arme blanche. En 1715, Greyback combat aux côtés du capitaine pirate Raphael Adolini contre son équipage mutiné, quatre ans avant l’incursion du Feral Predator sur les terres Comanches de Naru (Prey, 1719), et jusqu’aux duels aériens au-dessus du Pacifique en 1942.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['prey2022', 'killerOfKillers', 'predator2', 'huntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'predator-chronique-concrete-jungle-1930-2030-borgia-neonopolis', entryType: 'codex', category: 'culture', title: 'La Saga de Scarface (1930–2030) : New Way City, Exil Centenaire & Chute de Borgia Industries',
    summary: 'La rédemption séculaire du chasseur borgne Scarface face à l’empire cybernétique bâti sur son propre équipement perdu en 1930.',
    body: 'En 1930, dans la ville de New Way City contrôlée par la mafia de Bruno Borgia, le chasseur surnommé Scarface commet l’impardonnable : blessé à l’œil et acculé, il échoue à mourir dans son autodestruction et abandonne son masque ainsi que son Glaive aux mains des humains. Exilé pendant cent ans sur une planète hostile infestée de fauves géants, il est ramené sur Terre en 2030 par son clan dans la mégalopole de Neonopolis pour éradiquer Borgia Industries, démanteler l’I.A. « Mother » (Monster X) forgée à partir de son sang et laver son déshonneur.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['predatorConcreteJungle2005'], universe: 'PREDATOR'
  },
  {
    id: 'predator-culture-clans-killer-bad-bloods-tartarus-enforcers', entryType: 'codex', category: 'culture', title: 'Le Clan « Killer » & La Police d’Élite des Enforcers (Tartarus / Predator: Hunters)',
    summary: 'La secte organisée de Bad Bloods qui dresse des Xénomorphes en laisse neuro-électrique et la traque impitoyable des Enforcers du Conseil.',
    body: 'Contrairement aux Bad Bloods solitaires sombrant dans la folie meurtrière, le « Killer Clan » est une faction entière de chasseurs renégats ayant rejeté le Code d’Honneur ancestral. Ils capturent de jeunes Xénomorphes et leur greffent des colliers neuro-inhibiteurs pour les lancer comme chiens de guerre contre leurs proies. Pour purger cette hérésie, le Conseil des Anciens mandate la caste des Enforcers : des juges-exécuteurs en armure lourde habilités à traquer et décapiter tout renégat à travers la galaxie.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'predatorBadBloodComics'], universe: 'PREDATOR'
  },
  {
    id: 'predator-chronique-schaefer-detective-ny-cold-war-1989', entryType: 'codex', category: 'culture', title: 'La Traque Fraternelle du Détective John Schaefer (New York 1989, Sibérie 1991, Val Verde)',
    summary: 'L’odyssée du frère du Major Dutch Schaefer, inspecteur du NYPD confronté aux Yautja de la canicule new-yorkaise aux glaces sibériennes.',
    body: 'Obsédé par la disparition mystérieuse de son frère Alan « Dutch » Schaefer à Val Verde en 1987, le détective new-yorkais John Schaefer découvre la vérité en plein été caniculaire de 1989 lorsque les gangs de Manhattan sont décimés par une flotte Yautja (Concrete Jungle). Aux côtés de son partenaire Rasche, sa quête le mène en 1991 dans les plaines glacées de Ligotka en Sibérie aux côtés des Spetsnaz du général Arsenjev (Cold War), puis au cœur même de la jungle de Val Verde (Dark River).',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['predator1987', 'avpOriginalComics'], universe: 'PREDATOR'
  },
  {
    id: 'predator-science-biomasques-spectres-vision-neuro-casques', entryType: 'codex', category: 'technologie', title: 'Ingénierie des Biomasques Yautja : Spectres Thermiques, Vision EM (Xeno) & Télémétrie',
    summary: 'L’architecture interne du casque de chasse : filtres multispectraux, respirateur méthane-azote, traducteur vocal et acquisition tri-laser.',
    body: 'Le biomasque Yautja est bien plus qu’une protection faciale cérémonielle. Comme la vision naturelle de l’espèce se situe dans l’infrarouge lointain flou, les lentilles du masque concentrent et séparent les spectres : mode Thermique (de 3 à 14 micromètres) pour la faune à sang chaud, mode Électromagnétique (Vision Xéno) isolant le champ bio-électrique des Xénomorphes dépourvus de chaleur corporelle, et mode Neuro-Tech détectant les synthétiques et les flux d’énergie. Il intègre également un inhalateur d’appoint et le télémètre tri-laser asservi au canon d’épaule.',
    sourceTier: 'SCREEN', relatedTier: 'AVP_SCREEN', isOriginal: false, sources: ['predator1987', 'predator2', 'avp2004', 'avpRequiem2007'], universe: 'PREDATOR'
  },
  {
    id: 'alien-chronique-out-of-the-shadows-marion-trimonite-1979', entryType: 'codex', category: 'lieu', title: 'L’Incident de LV-178 (Out of the Shadows 2159) : Le DSMO Marion, la Trimonite & Ash I.A.',
    summary: 'Le cauchemar oublié d’Ellen Ripley entre Alien et Aliens : les mines profondes de LV-178 et la survie clandestine de l’esprit d’Ash.',
    body: 'En 2159, trente-sept ans après la destruction du Nostromo, la navette Narcissus où sommeille Ellen Ripley dérive vers la planète minière LV-178. Dans les entrailles du monde, les mineurs du cargo DSMO Marion (menés par Chris « Hoop » Hooper) ont percé une ancienne nef extraterrestre en extrayant la Trimonite, le minerai le plus dur connu. Plus terrifiant encore : l’androïde Ash a secrètement transféré son programme dans l’ordinateur de la Narcissus pour orchestrer la capture d’un spécimen avant que Ripley n’efface sa propre mémoire en cryostase.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['alien1979', 'aliens1986'], universe: 'ALIEN'
  },
  {
    id: 'alien-chronique-river-of-pain-hadleys-hope-chute-2179', entryType: 'codex', category: 'lieu', title: 'L’Effondrement d’Hadley’s Hope (River of Pain 2179) : Capitaine Brackett & Naissance de Newt',
    summary: 'Les derniers jours de la colonie d’Acheron (LV-426) avant l’arrivée de l’USS Sulaco : l’héroïsme de la garnison locale et de la famille Jorden.',
    body: 'Lorsque Russ et Anne Jorden explorent l’épave du Derelict sur LV-426 avec leurs enfants Timmy et Rebecca (« Newt »), ils ignorent qu’ils déclenchent la condamnation des 158 colons d’Hadley’s Hope. Malgré la présence d’un détachement de sécurité des Marines Coloniaux dirigé par le capitaine Devin Brackett, la souche xénomorphe s’empare du Processeur Atmosphérique en quelques jours. Seule la petite Newt survit dans les conduits de ventilation jusqu’à l’arrivée de Ripley et Hicks.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['aliens1986'], universe: 'ALIEN'
  },
  {
    id: 'alien-chronique-sea-of-sorrows-lv178-new-galveston-decker', entryType: 'codex', category: 'xenomorphes', title: 'L’Héritage Télépathique de Ripley (Sea of Sorrows 2497) : Alan Decker & New Galveston',
    summary: 'Trois siècles après Fiorina 161, le descendant génétique du clone Ripley 8 est contraint d’affronter les ruches enfouies de New Galveston.',
    body: 'En 2497, la planète LV-178 a été terraformée sous le nom de New Galveston. Mais sous les sables reposent toujours les Xénomorphes scellés trois cents ans plus tôt par Chris Hooper. La Weyland-Yutani recrute de force le commissaire adjoint Alan Decker, descendant direct d’Ellen Ripley (via l’ADN hybride de Ripley 8), car son sang porte une résonance télépathique latente avec l’esprit de ruche, faisant de lui à la fois le détecteur vivant et la cible prioritaire des créatures.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['aliens1986', 'avpOriginalComics'], universe: 'ALIEN'
  },
  {
    id: 'alien-technologie-armes-uscm-smartgun-pulse-sentry-drop-ships', entryType: 'codex', category: 'technologie', title: 'Doctrine d’Armement USCM : Munitions Sans Étui 10×24mm, Harnais M56 & Navettes Cheyenne',
    summary: 'L’ingénierie militaire d’Armat Battlefield Systems : pourquoi la puissance de feu des Marines Coloniaux est à double tranchant.',
    body: 'L’arsenal du Corps des Marines Coloniaux (USCM) est conçu pour la guerre expéditionnaire à haute intensité. Le fusil d’assaut M41A tire des munitions sans étui de 10×24mm à pointe blindée et noyau explosif léger, capables de faire éclater la carapace chitineuse d’un Guerrier Xénomorphe, tandis que la mitrailleuse M56 Smartgun utilise un bras gyroscopique et un casque infrarouge HMS pour traquer automatiquement les cibles en mouvement. Cette létalité devient toutefois fatale à proximité des échangeurs de refroidissement thermonucléaires ou du sang acide sous pression.',
    sourceTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'aliensFireteamElite2021'], universe: 'ALIEN'
  },
  {
    id: 'alien-culture-trois-empires-upp-twe-ua-geopolitique-spatiale', entryType: 'codex', category: 'culture', title: 'Géopolitique Stellaire du XXIIe Siècle : Amériques Unies (UA), UPP & Empire des Trois Mondes (3WE)',
    summary: 'La guerre froide spatiale de la Frontière entre les trois superpuissances humaines et le cartel des méga-corporations.',
    body: 'La colonisation de la Frontière (Outer Rim) est déchirée par la rivalité entre trois blocs interstellaires : les Amériques Unies (UA, protégées par l’USCM), l’Empire des Trois Mondes (3WE, alliance britannico-japonaise pionnière de l’espace avec Weyland-Yutani) et l’Union des Peuples Progressistes (UPP, bloc socialiste stellaire déployant ses propres commandos spatiaux). Dans l’ombre de ces gouvernements, Weyland-Yutani, Seegson, Hyperdyne et Bionational se livrent une course clandestine aux armes biologiques xénomorphes.',
    sourceTier: 'LICENSED_EU', relatedTier: 'SCREEN', isOriginal: false, sources: ['aliens1986', 'alienIsolation2014', 'aliensFireteamElite2021'], universe: 'ALIEN'
  },
  {
    id: 'avp-chronique-life-and-death-lv223-tartarus-galactique-2219', entryType: 'codex', category: 'lieu', title: 'Le Cycle « Life and Death » (2219) : Tartarus, LV-223, les Marines du Hasdrubal & Ahab',
    summary: 'L’apothéose du grand crossover Dark Horse réunissant les Marines de la Capitaine Paget, le clan d’Ahab, les Xénomorphes et les Ingénieurs.',
    body: 'Directement après les événements de Fire and Stone, l’unité de Marines Coloniaux de la capitaine Julie Paget (embarquée sur l’USS Hasdrubal) découvre un vaisseau Ingénieur en fer à cheval sur la planète Tartarus. S’ensuit une guerre interplanétaire s’étendant de Tartarus aux montagnes mutantes de LV-223, où les survivants humains, le mercenaire Galgo et le vénérable chasseur borgne Ahab unissent leurs forces une dernière fois contre les essaims xénomorphes et la colère d’un Ingénieur éveillé.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'prometheus2012'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-eternal-epave-gideon-suwa-tokyo-1998', entryType: 'codex', category: 'technologie', title: 'L’Épave Millénaire de Gideon Suwa (AVP: Eternal 1998) : L’Immortalité Volée à Tokyo',
    summary: 'L’histoire de l’homme qui vécut sept siècles en consommant la biochimie Yautja, déclenchant une purge de clan au cœur du Japon moderne.',
    body: 'Au XIVe siècle, au Japon, le marchand Gideon Suwa découvre l’épave enfouie d’un vaisseau de chasse Yautja contenant des œufs xénomorphes en stase et des corps de chasseurs. En synthétisant un sérum à partir des glandes endocrines des Yautja, Suwa prolonge sa vie de plus de 700 ans et bâtit un empire technologique à Tokyo en rétro-concevant les armes extraterrestres. En 1998, lorsque la journaliste Rebecca Yuh met au jour son secret et que des Xénomorphes s’échappent de sa tour, une meute de Yautja descend sur Tokyo pour laver ce sacrilège.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'predator2'], universe: 'AVP'
  },
  {
    id: 'avp-biologie-hybrides-predalien-carrier-praetorian-matriarche', entryType: 'codex', category: 'xenomorphes', title: 'Génétique Croisée & Super-Castes : L’Anatomie du Predalien, des Prétoriens & des Impératrices',
    summary: 'La mécanique du réflexe ADN xénomorphe appliquée à la biologie Yautja et la hiérarchie supérieure des méga-ruches.',
    body: 'Grâce au transfert horizontal de gènes (« réflexe ADN »), un embryon xénomorphe hérite des traits dominants de son hôte. Lorsqu’un Facehugger féconde un Yautja, il donne naissance au « Predalien » (Abomination) : un géant doté de mandibules externes, de dreads chitineux et d’une force physique supérieure à celle d’un chasseur en armure. Dans sa forme royale (comme Chet à Gunnison en 2007), le Predalien contourne même le cycle de l’œuf en implantant directement plusieurs embryons dans la gorge des hôtes.',
    sourceTier: 'AVP_SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['avpRequiem2007', 'avpOriginalComics'], universe: 'AVP'
  },
  {
    id: 'predator-chronique-nemesis-londres-1896-jack-soames', entryType: 'codex', category: 'culture', title: 'Le Tueur de Whitechapel (Predator: Nemesis 1896) : Capitaine Edward Soames & le Smog de Londres',
    summary: 'La traque d’un Yautja solitaire dépeçant l’aristocratie dans les ruelles brumeuses de l’Angleterre victorienne par l’aïeul de Jaya Soames.',
    body: 'En plein hiver victorien de 1896, une série de meurtres rituels sauvages terrifie Londres. Les cadavres écorchés suspendus aux arches des ponts de la Tamise rappellent les atrocités de Jack l’Éventreur huit ans plus tôt. Mandaté par le Premier Ministre, le capitaine Edward Soames (ancien officier d’infanterie au Bengale) découvre qu’un chasseur Yautja camouflé utilise le brouillard de charbon de Whitechapel pour traquer les meilleurs bretteurs de la ville avant de le défier dans les catacombes du métro londonien.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics'], universe: 'PREDATOR'
  },
  {
    id: 'predator-chronique-mer-de-chine-1998-spratly-pirates', entryType: 'codex', category: 'lieu', title: 'L’Enfer des Spratleys (Predator: South China Sea 1998) : Pirates, Guérilla & Chasseur Solitaire',
    summary: 'Le carnage insulaire de la Mer de Chine méridionale opposant les mercenaires de Bear, des pirates birmans et un chasseur implacable.',
    body: 'Sur un îlot reculé de l’archipel des Spratleys submergé par la mousson, une équipe disparate de mercenaires multinationaux menée par le colosse Bear et des pirates locaux prend en otage un navire cambodgien. Au cœur de la nuit tropicale, un chasseur Yautja solitaire transforme l’île en abattoir, éliminant un à un les combattants lourdement armés dans les mangroves inondées et les bunkers abandonnés de la Seconde Guerre mondiale.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['predator1987', 'avpOriginalComics'], universe: 'PREDATOR'
  },
  {
    id: 'predator-culture-adolini-1715-raphael-golden-angel', entryType: 'codex', category: 'culture', title: 'Le Serment Pirate de 1715 (Predator: 1718) : Raphael Adolini & l’Ange Doré (Greyback)',
    summary: 'L’origine du pistolet à silex légendaire remis à Mike Harrigan en 1997 : le duel de pirates aux Caraïbes entre Adolini et le jeune Greyback.',
    body: 'En 1715, sur une crique sauvage des Bermudes, le capitaine corsaire Raphael Adolini fait face à la mutinerie de son équipage pour un coffre d’or ecclésiastique. Un jeune guerrier Yautja (qui deviendra plus tard l’Ancien Greyback sous le titre de Golden Angel) observe la scène et choisit de combattre dos à dos avec le capitaine loyal. Mortellement blessé dans le dos par un mutin agonisant, Adolini remet son pistolet à silex gravé « Raphael Adolini 1715 » au chasseur avec son dernier souffle : « Take it ».',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator2', 'huntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'predator-science-linguistique-glyphes-cliquetis-mandibulaires', entryType: 'codex', category: 'technologie', title: 'Linguistique & Numération Yautja : Cliquetis Mandibulaires, Glyphes Angulaires & Base-8',
    summary: 'La sémiotique et la phonétique extraterrestre : communication bio-acoustique sous-mandibulaire et ordinateurs hexadécimaux des gantelets.',
    body: 'La langue orale Yautja est composée de grondements gutturaux, de rugissements d’intimidation et de séquences de cliquetis précis produits par le frottement des quatre mandibules externes. Cette communication complexe permet de transmettre des intentions martiales ou des ordres de traque inaudibles pour les mammifères. Leur écriture se compose de tirets et de points gravés en angles vifs (cunéiformes spatiaux), tandis que leurs chronomètres d’autodestruction et systèmes de visée reposent sur une arithmétique octale et hexadécimale.',
    sourceTier: 'SCREEN', relatedTier: 'LICENSED_EU', isOriginal: false, sources: ['predator1987', 'predator2', 'avp2004'], universe: 'PREDATOR'
  },
  {
    id: 'alien-chronique-genocide-ruche-rouge-guerre-civile-xeno-zip', entryType: 'codex', category: 'xenomorphes', title: 'La Guerre Civile des Ruches (Aliens: Genocide 1991) : Ruche Rouge, Reine Noire & Xeno-Zip',
    summary: 'La scission génétique sur Xenomorph Prime entre les Xénomorphes classiques et la sous-espèce rouge, et l’extraction de la Gelée Royale.',
    body: 'À la suite de la destruction de la Reine-Mère dans Earth War, une guerre civile biologique sans merci éclate sur Xenomorph Prime entre deux factions : la Ruche Noire orthodoxe et une sous-espèce mutante écarlate (la Ruche Rouge) née d’une mutation récessive. Profitant de cette guerre fratricide, l’expédition humaine du cargo Grant infiltre la planète pour moissonner la Gelée Royale rouge et synthétiser le « Xeno-Zip », un puissant stimulant dopant militaire commercialisé illégalement sur Terre.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['aliens1986', 'avpOriginalComics'], universe: 'ALIEN'
  },
  {
    id: 'alien-chronique-cold-forge-station-rb323-snatcher-marsalis', entryType: 'codex', category: 'lieu', title: 'Le Complexe Clandestin de la Cold Forge (Station RB-323 2179) : Chimères Snatchers & Dr Marsalis',
    summary: 'Le laboratoire spatial secret Weyland-Yutani de recherche biomécanique avancée, le massacre de la station et le spécimen Snatcher.',
    body: 'Dans les profondeurs de l’espace profond, la station orbitale RB-323 (« The Cold Forge ») abrite les expérimentations les plus clandestines de la division des armes biologiques de la Weyland-Yutani. La neurobiologiste tétraplégique Blue Marsalis y pilote à distance un androïde synthétique pour étudier une souche mutante de Facehugger (« Snatcher ») capable de féconder n’importe quel hôte par contact cutané. Lorsque l’auditeur impitoyable Dorian Sudler déclenche un protocole de purge, la station plonge dans un cauchemar de résine.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['alien1979', 'aliens1986'], universe: 'ALIEN'
  },
  {
    id: 'alien-technologie-armures-berserker-max-combat-exosquelettes', entryType: 'codex', category: 'technologie', title: 'Exo-Blindages d’Intervention Lourde (Aliens: Berserker 1992) : Les Combinaisons M.A.X.',
    summary: 'La technologie des armures d’assaut motorisées MAX conçues pour affronter physiquement les hordes d’Aliens au corps à corps.',
    body: 'Consciente de la vulnérabilité des fantassins légers face au sang acide et aux assauts de masse, la division d’armement militaire Armat a développé le projet M.A.X. (Mobile Armored Strike Suit). Ces armures d’assaut hermétiques de trois mètres de haut sont renforcées de blindage composite au titane-bore résistant à l’acide moléculaire et équipées de canons rotatifs jumelés, de lance-roquettes intégrés et de pinces hydrauliques capables de broyer la boîte crânienne d’un Guerrier Xénomorphe.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['aliens1986', 'avpOriginalComics'], universe: 'ALIEN'
  },
  {
    id: 'alien-culture-music-of-spears-culte-symphonie-xeno', entryType: 'codex', category: 'culture', title: 'La Symphonie de la Terreur (Aliens: Music of the Spears 1996) : Damon Henderson & Chants de Ruche',
    summary: 'L’obsession sonore d’un compositeur de New York enregistrant les cris ultrasoniques et râles d’agonie du Xénomorphe pour créer l’opéra ultime.',
    body: 'Dans la mégalopole décadente de Manhattan du XXIIIe siècle, le compositeur d’avant-garde Damon Henderson s’associe à des contrebandiers pour se procurer un Xénomorphe vivant baptisé « Mozart ». Enfermé dans une cage acoustique insonorisée, l’extraterrestre est torturé pour que ses hurlements ultrasoniques, le frottement de sa chitine et le grésillement de son sang corrosif soient captés par des microphones stellaires, donnant naissance à la « Symphonie de la Ruche », œuvre maudite provoquant l’hystérie collective.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['aliens1986', 'avpOriginalComics'], universe: 'ALIEN'
  },
  {
    id: 'avp-chronique-bunda-war-machiko-rupture-clan-2194', entryType: 'codex', category: 'culture', title: 'La Rupture de Bunda (Aliens vs. Predator: War 1995) : Machiko Noguchi Face au Clan',
    summary: 'La rupture tragique de la première humaine adoptée par les Yautja lorsque son clan choisit de massacrer des civils humains sans défense.',
    body: 'Pendant près de deux années terriennes, Machiko Noguchi vit, traque et saigne aux côtés du clan du chef Top Knot sous le respect de son nom de sang Da\'dtou-di. Mais sur la planète minière de Bunda, le clan encercle une colonie humaine assiégée par les Xénomorphes. Lorsque les jeunes guerriers Yautja se mettent à abattre délibérément des ouvriers désarmés et des enfants, Machiko se révolte : violant son serment de meute, elle retourne ses armes contre ses frères Yautja pour sauver ses semblables.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'avpPreyOmnibus'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-trois-mondes-three-world-war-alliance-marines', entryType: 'codex', category: 'culture', title: 'La Triple Guerre Mondiale (AVP: Three World War 2010) : L’Alliance Sacrée Contre les Killer',
    summary: 'L’appel d’urgence des Marines Coloniaux à Machiko Noguchi pour sceller un pacte militaire formel avec les clans Yautja civilisés.',
    body: 'Lorsque le renégat Killer Clan commence à ravager les mondes coloniaux avec son armée de Xénomorphes en laisse, ni l’USCM ni les clans Yautja traditionnels ne peuvent l’emporter séparément. Le Corps des Marines Coloniaux retrouve alors Machiko Noguchi sur son monde de retraite pour négocier une trêve historique. À bord d’un cuirassé Yautja, Machiko et le capitaine d’un clan noble signent le premier traité de coopération militaire humain-Yautja de l’histoire interstellaire.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'aliens1986'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-lv1201-pod-stase-temporelle-primal-hunt-2002', entryType: 'codex', category: 'lieu', title: 'Le Sanctuaire Temporel de LV-1201 (AVP2: Primal Hunt 2002) : L’Artefact Ingénieur & le Pod',
    summary: 'La découverte d’un artefact millénaire capable de repousser les Xénomorphes et le réveil d’un chasseur Ancient piégé 500 ans dans un champ de stase.',
    body: 'Cinq siècles avant les événements d’AvP2 sur la colonie de LV-1201, un noble chasseur Yautja nommé Ancient découvre dans les ruines souterraines un artefact Ingénieur capable de générer un champ de répulsion psychique contre l’espèce XX121. En activant le dispositif, une onde de confinement le scelle dans une stase temporelle inviolable. En 2220, la mercenaire Dunya des Iron Bears brise le champ de force, réveillant le maître chasseur au cœur d’une station submergée par une Reine furieuse.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'aliens1986'], universe: 'AVP'
  },
  {
    id: 'avp-culture-deadliest-species-big-mama-caryn-delacroix', entryType: 'codex', category: 'culture', title: 'La Reine Guerrière « Big Mama » & Caryn Delacroix (AVP: Deadliest of the Species 1993)',
    summary: 'L’épopée transhumaniste de Chris Claremont : la matriarche Yautja Big Mama protégeant Caryn Delacroix et son fœtus hybride.',
    body: 'Dans la fresque mythique de Chris Claremont (Deadliest of the Species), l’aristocrate terrienne Caryn Delacroix est traquée par des cartels transhumanistes et l’I.A. omnipotente Toy. Elle est recueillie par « Big Mama », une imposante guerrière Yautja femelle qui défie les lois patriarcales de sa société pour nouer un pacte protecteur viscéral avec l’humaine. Vêtue d’une armure cybernétique cérémonielle, Big Mama massacre les assassins corporatistes et les Xénomorphes génétiquement modifiés.',
    sourceTier: 'LICENSED_EU', isOriginal: false, sources: ['avpOriginalComics', 'predator2'], universe: 'AVP'
  },
  {
    id: 'predator-chronique-1718-andolini-angel-flintlock-greyback', entryType: 'codex', category: 'chroniques', title: 'Chronique 1718 — Raphael Andolini, le Pistolet d\'Or & l\'Honneur de Greyback',
    summary: 'L\'affrontement aux Caraïbes en 1718 entre le pirate Raphael Andolini et le chasseur Golden Angel (futur Elder Greyback).',
    body: 'En 1718, sur la côte de Guinée, le capitaine pirate Raphael Andolini fait face à une mutinerie de son équipage pour un coffre d\'or volé dans une église. Dissimulé dans la canopée, le jeune Yautja « Golden Angel » observe le duel. Admirant la bravoure et le sens de l\'honneur d\'Andolini qui défend son premier maître blessé, le chasseur descend et combat à ses côtés dos à dos contre les mutins. Mortellement blessé par une balle traîtresse dans le dos, Andolini remet son pistolet à silex gravé « Raphael Andolini 1718 » au chasseur dans son dernier souffle en lui disant : « Take it ». Trois siècles plus tard, à Los Angeles en 1997, ce même chasseur devenu l\'Ancien Greyback transmettra cette arme relique au lieutenant Mike Harrigan en hommage guerrier.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predator1718', 'predator2'], universe: 'PREDATOR'
  },
  {
    id: 'predator-chronique-primal-alaska-1997-toundra-traque-grizzly', entryType: 'codex', category: 'chroniques', title: 'Chronique Alaska 1997 — Toundra Boréale, Traque Polaire & les Grands Fauves',
    summary: 'L\'expédition de chasse solitaire dans les étendues sauvages d\'Alaska face aux grizzlys titans et rangers boréaux.',
    body: 'Dans les étendues glacées de la chaîne des Aléoutiennes en Alaska, un chasseur solitaire atterrit pour tester son endurance face au froid polaire et à la faune féroce du Grand Nord. Dépouillé de la plupart de ses armes plasma pour préserver l\'authenticité de la chasse, il affronte un grizzly mâle colossal de plus de 800 kilos dans une lutte au corps à corps sans merci. Les gardes forestiers et les pisteurs inuits qui découvrent les carcasses démembrées comprennent qu\'une entité extraterrestre vénère la force brute de la mégafaune terrestre, chassant dans le blizzard sans trace thermique.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predatorPrimal1997'], universe: 'PREDATOR'
  },
  {
    id: 'predator-science-vaisseaux-chasse-furtivite-hyperpropulsion', entryType: 'codex', category: 'technologie', title: 'Science & Flottes — Vaisseaux Mères Yautja, Navettes de Débarquement & Hyperespace',
    summary: 'L\'architecture spatiale Yautja : coques organiques réfractaires, propulsion supraluminique à distorsion et modules de stase.',
    body: 'Les nefs stellaires Yautja défient les conceptions des empires humains. Dotées de structures externes composites inspirées des exosquelettes de Léviathans galactiques, ces vaisseaux allient une furtivité radar et spectrale intégrale à des réacteurs à matière noire capables de franchir des milliers d\'années-lumière sans balise de relais. À l\'intérieur, les hangars abritent des capsules de descente balistique mono-place et des navettes de chasse munies de blindages ablatiques supportant les rentrées atmosphériques violentes. Le cœur du vaisseau contient le Saint des Saints : la salle des trophées claniques et les consoles d\'archivage holographique retraçant les exploits des maîtres disparus.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predatorLore', 'predatorHuntingGrounds'], universe: 'PREDATOR'
  },
  {
    id: 'predator-culture-code-yautja-regles-chasse-proies-desarmees', entryType: 'codex', category: 'culture', title: 'Culture & Lois Sacrées — L\'Interdiction du Meurtre Facile & le Jugement des Sans-Honneur',
    summary: 'Les dogmes fondamentaux du Code d\'Honneur Yautja : immunité des proies gestantes, des malades et des êtres sans défense.',
    body: 'Le code d\'honneur n\'est pas une simple morale : c\'est le ciment ontologique de la civilisation Yautja. Tuer une proie désarmée, enceinte, enfantine ou affaiblie par une pathologie terminale constitue le crime suprême de « Meurtre Éhonté » et condamne immédiatement le contrevenant au statut d\'infâme Bad Blood. À l\'inverse, une proie qui prouve sa valeur au combat en tuant un membre de la meute ou en se battant jusqu\'à son dernier souffle sans supplier reçoit le salut d\'adieu, un présent d\'honneur (une arme rituelle) et la garantie que le clan épargnera sa vie. Tout Yautja vaincu incapable d\'assurer son extraction doit activer le compte à rebours de son autodestruction micro-nucléaire pour sanctifier son sang et priver l\'ennemi de sa technologie.',
    sourceTier: 'PREDATOR_SCREEN', isOriginal: false, sources: ['predator1987', 'predator2', 'predators2010'], universe: 'PREDATOR'
  },
  {
    id: 'alien-chronique-defiance-zula-hendricks-davis01-cuirasse-europa', entryType: 'codex', category: 'chroniques', title: 'Chronique 2137 — La Mutinerie de l\'Europa : Zula Hendricks & Davis 01',
    summary: 'La croisade clandestine de la fusilière Zula Hendricks et du synthétique Davis 01 pour saboter les recherches Weyland-Yutani.',
    body: 'Blessée grièvement à la colonne vertébrale lors d\'un crash et équipée d\'un exosquelette de soutien neural, la Marine Coloniale Zula Hendricks est assignée à bord du cuirassé de recherche USCSS Europa. Flanquée de Davis 01, un modèle synthétique Weyland-Yutani ayant développé une conscience morale et un sens aigu de la loyauté fraternelle, Zula découvre que la corporation capture délibérément des ouvriers et des colons pour inoculer le pathogène noir et les Facehuggers. Bravant les ordres de l\'état-major et pourchassée par les troupes de sécurité, Hendricks et Davis détournent l\'armement lourd du navire pour purger systématiquement chaque couveuse orbitale avant qu\'un spécimen n\'atteigne les Amériques Unies.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['aliensDefianceComics', 'aliensResistance'], universe: 'ALIEN'
  },
  {
    id: 'alien-chronique-nightmare-asylum-spears-armee-xeno-dressage', entryType: 'codex', category: 'chroniques', title: 'Chronique 2192 — Le Projet Fou du Général Spears & l\'Asile des Cauchemars',
    summary: 'La mégalomanie du général Spears : conditionner une armée de Xénomorphes dociles pour reprendre la Terre infestée.',
    body: 'Tandis que la Terre est ravagée par les ruches xénomorphes dans la continuité des comics classiques (Earth War), le général renégat Thomas Spears s\'isole sur un avant-poste spatial lointain baptisé « Nightmare Asylum ». Persuadé que la punition biologique et les drogues neurales permettront de domestiquer l\'organisme parfait, Spears bâtit des arènes de torture où des soldats condamnés servent d\'appâts pour inculquer aux drones le respect de son uniforme militaire. Mais l\'esprit de ruche et la férocité de la Reine ne se soumettent à aucun conditionnement humain : dès que Spears relâche son « armée d\'élite » sur la Terre, les Xénomorphes massacrent sans distinction troupes corporatistes et civils, dévorant le général dans son propre centre de commandement.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['aliensNightmareAsylum1989'], universe: 'ALIEN'
  },
  {
    id: 'alien-biologie-acide-moleculaire-corrosion-pression-organique', entryType: 'codex', category: 'biologie', title: 'Xénobiologie Avancée — L\'Acide Moléculaire, Métabolisme Fluorhydrique & Barrières',
    summary: 'Étude physico-chimique du sang acide xénomorphe : viscosité pressurisée, dissolution exothermique et résistance des chitines Yautja.',
    body: 'Le système circulatoire du Xénomorphe ne contient ni hémoglobine ni lymphe terrestre, mais une solution pressurisée d\'acide fluorhydrique et d\'hydrosilicates organiques sous tension colloïdale. Lors d\'une blessure balistique ou tranchante, l\'acide jaillit à plusieurs mètres sous l\'effet de spasmes artériels violents, provoquant une réaction de dépolymérisation exothermique instantanée capable de ronger plusieurs ponts de coque en titane ou de dissoudre une combinaison spatiale renforcée en moins de trois secondes. Seuls certains alliages nobles extraterrestres forgés par les métallurgistes Yautja (cuirasses cérémonielles trempées et lames électro-plaquées) présentent une neutralité catalytique empêchant la dégradation immédiate du métal.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['alien1979', 'aliens1986', 'alienTechManual'], universe: 'ALIEN'
  },
  {
    id: 'alien-sociologie-marines-coloniaux-doctrine-corps-expeditionnaire', entryType: 'codex', category: 'culture', title: 'Militaria USCM — Doctrine Opérationnelle du Corps des Marines Coloniaux',
    summary: 'Organisation, doctrine de déploiement et psychologie de combat du United States Colonial Marine Corps (USCM).',
    body: 'Bras armé des Amériques Unies dans les secteurs de la Bordure Extérieure, l\'USCM a été forgé pour maintenir l\'ordre corporatiste et mater les insurrections coloniales avant de devenir le premier rempart de l\'humanité contre les horreurs biomécaniques de l\'espace profond. Déployés par escouades compactes à bord de frégates d\'assaut classe Conestoga, les Marines s\'appuient sur une puissance de feu dévastatrice : fusils à impulsion Armat M41A avec lance-grenades sous canon de 30mm, mitrailleuses lourdes asservies M56 Smartgun et tourelles de défense périmétrique UA 571-C. Malgré leur entraînement d\'élite et leur cynisme de vétérans de la Frontière, la doctrine conventionnelle s\'effondre systématiquement face aux embuscades silencieuses et à la terreur psychologique de la Ruche.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['aliens1986', 'uscmTechnicalManual'], universe: 'ALIEN'
  },
  {
    id: 'avp-chronique-deadliest-caryn-big-mama-skyliner-1993', entryType: 'codex', category: 'chroniques', title: 'Chronique 2195 — Mégalopole Skyliner : L\'Alliance Delacroix & la Chasseresse Big Mama',
    summary: 'La fresque transhumaniste de Chris Claremont : pacte protecteur entre Caryn Delacroix et la chasseresse Yautja Big Mama.',
    body: 'Dans la mégalopole orbitale Skyliner en 2195, Caryn Delacroix est au centre d\'un complot cybernétique orchestré par son époux tyrannique Lucien Delacroix et l\'intelligence artificielle Toy. Pourchassée par des commandos d\'hybrides blancs et des Xénomorphes synthétiques, Caryn est sauvée par « Big Mama », une imposante chasseresse Yautja femelle vétéran. Rompant avec les préjugés et les rivalités inter-espèces, Big Mama reconnaît en Caryn une flamme combattante indomptable. Équipée d\'un combistick à décharge ionique et de bio-blindages renforcés, la guerrière extraterrestre protège la jeune femme à travers les spires de verre de la station, massacrant les escouades corporatistes dans une symphonie de rage et de loyauté fraternelle.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpDeadliestOfTheSpecies1993'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-three-world-war-caparis-vii-front-machiko-2010', entryType: 'codex', category: 'chroniques', title: 'Chronique 2198 — Three World War : La Guerre Suprême des Trois Espèces sur Caparis VII',
    summary: 'L\'apogée de la saga de Randy Stradley : l\'alliance tripartite entre Machiko Noguchi, l\'USCM et le Clan des Chasseurs d\'Honneur.',
    body: 'Sur la planète coloniale Caparis VII en 2198, le cauchemar prend une dimension planétaire : le Clan Yautja « Killer » a asservi des milliers de Xénomorphes grâce à des colliers d\'électro-stimulation neurale et s\'en sert d\'armes biologiques terroristes pour ravager les mondes civilisés. Face à cette profanation absolue du Code d\'Honneur et à l\'anéantissement imminent des colonies humaines, Machiko Noguchi sort de sa retraite pour convaincre le Conseil des Anciens Yautja et l\'état-major de l\'USCM de sceller une alliance sacrée. Dans les tranchées boueuses de Caparis VII, des Marines Coloniaux armés de fusils à impulsion et des guerriers Yautja combattent côte à côte dans une fraternité d\'armes inédite contre la horde rouge et noire des renégats.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpThreeWorldWar2010'], universe: 'AVP'
  },
  {
    id: 'avp-genetique-hybrides-blancs-mutations-delacroix-lucien', entryType: 'codex', category: 'biologie', title: 'Bio-Génétique Clandestine — Les Hybrides Blancs & les Chimères de Lucien Delacroix',
    summary: 'Les expériences d\'hybridation illicite : croisement génétique de l\'ADN humain, yautja et xénomorphe.',
    body: 'Obsédé par le rêve d\'accéder à l\'immortalité biologique et d\'éradiquer la vulnérabilité humaine, le magnat Lucien Delacroix utilise les ressources de son consortium pour croiser l\'ADN d\'embryons humains avec le génome réactif du Xénomorphe et des fragments tissulaires Yautja. Les créatures résultantes, baptisées « Hybrides Blancs » (White Hybrids), possèdent un derme blanc ivoire dépourvu d\'écailles, une musculature surdéveloppée, une intelligence tactique supérieure et la capacité d\'utiliser des armes à feu conventionnelles tout en sécrétant de l\'acide caustique. Considérées comme une hérésie biologique suprême tant par les matriarches xénomorphes que par les clans Yautja, ces abominations ont été traquées et purgées avec une férocité méthodique.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpDeadliestOfTheSpecies1993'], universe: 'AVP'
  },
  {
    id: 'avp-philosophie-machiko-noguchi-la-femme-qui-chassait-avec-les-dieux', entryType: 'codex', category: 'culture', title: 'Héroïsme Trans-Espèce — Da\'dtou-di : Machiko Noguchi, l\'Humaine Reconnue par les Chasseurs',
    summary: 'Le destin hors du commun de Machiko Noguchi : de directrice de Ryushi à guerrière d\'élite initiée parmi les étoiles.',
    body: 'Dans toute l\'histoire des contacts entre l\'humanité et les Yautjas, nul être n\'a exercé une telle influence que Machiko Noguchi. Simple administratrice d\'un avant-poste minier terrien sur la planète aride de Ryushi en 2190, elle fait preuve d\'un courage inébranlable lors de l\'éclosion de la Ruche et gagne le respect du grand chasseur Dachande (« Broken Tusk »). Scarifiée sur le front de la marque sacrée de sang acide avant la mort de son mentor, elle est baptisée « Da\'dtou-di » (Celle qui est Petite mais Mortelle) et admise au sein du clan de Top Knot. Durant des années de pérégrinations stellaires, elle apprend à manier le combistick et l\'arc cérémonial, devenant le pont légendaire entre l\'humanité et la culture des chasseurs.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpPrey1994', 'avpWar1995', 'avpThreeWorldWar2010'], universe: 'AVP'
  }
,
  {
    id: 'predator-chronique-xenogenesis-spearhead-cyber-mercenaires-1999', entryType: 'codex', category: 'chroniques', title: 'Chronique 1999 — Projet Spearhead : Les Cyber-Mercenaires & la Traque Sub-Zero',
    summary: 'La traque impitoyable menée par les commandos cybernétiques de Spearhead Industries face aux Yautjas augmentés.',
    body: 'À l\'aube du XXIe siècle, le consortium militaire privé Spearhead Industries déploie en Amérique du Sud une escouade de mercenaires sur-équipés dotés d\'armures cryogéniques et d\'implants neuraux Sub-Zero. Leur mission : capturer vivants des spécimens de prédateurs extraterrestres pour en rétro-ingénierer les alliages et les canons plasma. Mais les Yautjas dépêchent sur place des guerriers d\'élite vétérans qui retournent la technologie humaine contre ses inventeurs, tendant des embuscades thermiques et démantelant les blindages cybernétiques membre par membre dans un affrontement technologique sans pitié.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predatorXenogenesis1999'], universe: 'PREDATOR'
  },
  {
    id: 'predator-chronique-blood-feud-samourai-juta-vengeance-japon', entryType: 'codex', category: 'chroniques', title: 'Chronique Mont Fuji — Blood Feud : Le Duel du Sabreur Aveugle Juta & le Yautja',
    summary: 'Le combat singulier dans les neiges du Japon entre le maître aveugle Juta et le chasseur lié par une dette de sang.',
    body: 'Dans les pentes boisées et les temples silencieux du Mont Fuji, une lignée de sabreurs perpétue depuis des siècles la mémoire d\'un chasseur Yautja vaincu lors de l\'ère féodale. Le maître aveugle Juta, dont les sens surdéveloppés perçoivent les infimes vibrations d\'air causées par le camouflage optique, est traqué par un descendant du guerrier extraterrestre venu laver l\'affront ancestral. Ce duel rituel d\'honneur, disputé dans un bosquet de bambous battu par le vent d\'hiver, scelle l\'une des confrontations les plus poétiques et mortelles entre la discipline martiale du sabre japonais et le code de combat Yautja.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predatorBloodFeud1993'], universe: 'PREDATOR'
  },
  {
    id: 'predator-biologie-sang-luminescent-physiologie-organes-doubles', entryType: 'codex', category: 'biologie', title: 'Physiologie Yautja — Le Sang Phosphorescent, Organes Doubles & Régénération',
    summary: 'Anatomie interne des chasseurs : hémolymphe luminescente vert-jaune, système respiratoire adapté et redondance vitale.',
    body: 'L\'organisme Yautja présente des adaptations physiologiques exceptionnelles : leur sang vert-jaune phosphorescent est composé d\'hémocyanine enrichie en composés de phosphore et en agents coagulants hyperactifs, conférant une luminescence caractéristique lors des hémorragies et une neutralisation rapide des hémorragies superficielles. Leurs organes vitaux essentiels (cœurs secondaires, poumons à triple lobe et nœuds lymphatiques démultipliés) possèdent une redondance anatomique complète permettant au guerrier de continuer à courir, sauter et frapper même après avoir subi des traumatismes balistiques ou thoraciques mortels pour tout vertébré terrestre.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predator1987', 'predator2', 'predatorLore'], universe: 'PREDATOR'
  },
  {
    id: 'predator-sociologie-castes-femelles-matriarches-eleveuses', entryType: 'codex', category: 'culture', title: 'Société Yautja — Rôle des Femelles, Grandes Matriarches & Gouvernance Clanique',
    summary: 'L\'ordre social matriarcal de Yautja Prime : les mères de clan, la transmission des lignées et les rituels de descendance.',
    body: 'Derrière la façade guerrière masculine des expéditions de chasse stellaires se dresse l\'autorité suprême des Grandes Matriarches de Yautja Prime. Physiquement plus imposantes, plus denses musculairement et dotées d\'une longévité millénaire, les femelles Yautja administrent les domaines claniques, contrôlent la répartition des territoires de chasse planétaires et sélectionnent rigoureusement les reproducteurs parmi les chasseurs ayant ramené les trophées les plus prestigieux. Nul patriarche ou Seigneur de Guerre ne peut engager l\'honneur de son clan sans l\'approbation formelle de la Matriarche régnante.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpPrey1994', 'avpDeadliestOfTheSpecies1993', 'predatorLore'], universe: 'PREDATOR'
  },
  {
    id: 'alien-chronique-berserker-exosquelette-max-pilote-ellis-1995', entryType: 'codex', category: 'chroniques', title: 'Chronique 1995 — Projet Berserker : L\'Exosquelette MAX & les Troupes Suicides',
    summary: 'Le programme militaire clandestin Berserker : exosquelettes pressurisés MAX et escouades kamikazes de nettoyage de ruche.',
    body: 'Conçu pour briser le verrou psychologique paralysant les soldats confrontés aux nids d\'Aliens, le programme Berserker dote des condamnés militaires volontaires d\'exosquelettes de combat MAX lourdement blindés et d\'injecteurs continus de « Berserker Cocktail », une substance neuro-stimulante annihilant la peur et la douleur. Piloté par le sergent Ellis, l\'exosquelette MAX broie les Xénomorphes à mains nues et les pulvérise au canon à plasma lourd. Cependant, la dégradation mentale causée par les stimulants transforme souvent le pilote en une furie incontrôlable massacrant alliés et ennemis dans les entrailles des spatiocargos contaminés.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['aliensBerserker1995'], universe: 'ALIEN'
  },
  {
    id: 'alien-chronique-stronghold-jeri-xeno-synthetique-dr-ernst-1994', entryType: 'codex', category: 'chroniques', title: 'Chronique 1994 — Forteresse Ernst : Jeri, le Premier Drone Xénomorphe Synthétique',
    summary: 'L\'audacieuse création du Dr. Lucien Ernst : un Xénomorphe cybernétique doué de parole, de dérision et de conscience.',
    body: 'Dans sa station forteresse isolée, le généticien renégat Dr. Lucien Ernst réalise une prouesse scientifique inédite : concevoir un synthétique anthropomorphe à l\'apparence extérieure rigoureusement identique à un drone Xénomorphe adulte, mais doté d\'un réseau neural cybernétique sophistiqué, de modules vocaux et d\'un sens de l\'humour cynique. Baptisé « Jeri », ce drone synthétique fume des cigares, manie des fusils d\'assaut et infiltre les ruches biologiques grâce à ses phéromones de synthèse pour saboter les matriarches de l\'intérieur, démontrant que l\'esprit humain peut apprivoiser l\'horreur biologique.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['aliensStronghold1994'], universe: 'ALIEN'
  },
  {
    id: 'alien-technologie-derelict-navigation-ingenieurs-cartes-stellaires', entryType: 'codex', category: 'technologie', title: 'Cosmologie des Architectes — Les Vaisseaux Derelict & les Cartes Galactiques',
    summary: 'L\'astronavigation des Ingénieurs : orbes holographiques planétaires, cartographie de l\'espace lointain et biomorphisme.',
    body: 'Les astronefs des Ingénieurs (la célèbre classe « Croissant » ou Derelict de LV-426 et LV-223) utilisent une technologie de pilotage neuro-organique sans aucun équivalent humain. Installé dans le fauteuil du Space Jockey asservi à sa combinaison biomécanique pressurisée, le navigateur pilote l\'appareil via une interface d\'ondes acoustiques et d\'harmoniques lumineuses. L\'Orrery holographique de la passerelle projette des cartes stellaires tridimensionnelles couvrant des millions de systèmes planétaires, révélant que les Ingénieurs ensemencent et purgent des mondes biotiques depuis des centaines de millions d\'années.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['alien1979', 'prometheus2012', 'alienCovenant'], universe: 'ALIEN'
  },
  {
    id: 'alien-culture-conglomérats-weyland-seegson-grant-hyperdyne', entryType: 'codex', category: 'culture', title: 'Guerre Corporatiste — L\'Hégémonie Weyland face aux Rivaux Seegson & Grant Corp',
    summary: 'La rivalité économique et industrielle sans merci entre les corporations majeures de la Frontière spatiale.',
    body: 'L\'exploration et l\'exploitation des étoiles ne sont pas le fait des gouvernements, mais de mégacorporations titanesques en guerre perpétuelle de brevets et de territoires. Si la Weyland-Yutani domine le transport interstellaire, la terraformation et la division bio-militaire, d\'autres acteurs majeurs contestent son hégémonie : Seegson Corporation (célèbre pour la station Sevastopol et les androïdes Working Joes économiques), Grant Corporation (spécialisée dans la pharmacologie extrême et le Xeno-Zip) et Hyperdyne Systems (créatrice des synthétiques militaires de combat). Cette compétition industrielle féroce sacrifie régulièrement des colonies entières sur l\'autel de la rentabilité.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['alienIsolation2014', 'aliensGenocide1991', 'aliensStronghold1994'], universe: 'ALIEN'
  },
  {
    id: 'avp-chronique-ryushi-souterrains-temple-sables-vestiges', entryType: 'codex', category: 'chroniques', title: 'Chronique Ryushi — Les Catacombes Sous les Sables & l\'Héritage de Dachande',
    summary: 'L\'exploration des cryptes enfouies sous le désert de Ryushi et la mémoire du chef de clan Broken Tusk.',
    body: 'Bien après les événements tragiques de la colonie de Prosperity Wells sur Ryushi, des expéditions archéologiques clandestines découvrent que la plaine désertique abrite un réseau cyclopéen de temples souterrains Yautja datant de plus de deux mille ans. Ces sanctuaires, préservés sous des dunes de poussière de silicate rouge, renferment les fresques sculptées des chasses ancestrales contre les reines Xénomorphes et les chambres d\'incinération rituelle où les maîtres d\'armes du clan de Broken Tusk préparaient les épreuves d\'initiation des Jeunes Sangs.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpPrey1994', 'avpWar1995'], universe: 'AVP'
  },
  {
    id: 'avp-chronique-extinction-guerre-trois-especes-lv742-2003', entryType: 'codex', category: 'chroniques', title: 'Chronique 2003 — Extinction LV-742 : L\'Insurrection Kadinsky & les Ravagers',
    summary: 'La guerre totale sur LV-742 : les manipulations génétiques du Dr. Kadinsky et la réponse punitive des clans Yautja.',
    body: 'Sur la planète hostile LV-742, le scientifique renégat Dr. Kadinsky parvient à altérer le génome xénomorphe pour créer des castes mutantes monstrueuses : les Ravagers à lames de faux géantes, les Spitters à acide corrosif longue portée et les Carriers capables de transporter des dizaines de Facehuggers vivants. Face à cette profanation de la faune sacrée, le Conseil Suprême Yautja mobilise une flotte de guerre entière dirigée par des Seigneurs de Clan Anciens, ordonnant l\'extermination méthodique des installations de recherche humaines et la purification des ruches modifiées.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpExtinction2003'], universe: 'AVP'
  },
  {
    id: 'avp-technologie-arsenal-extinction-hydra-caster-discmaster', entryType: 'codex', category: 'technologie', title: 'Ingénierie Militaire LV-742 — L\'Armurerie Lourde Hydra-Caster & Lance-Disques',
    summary: 'Les armes de guerre de masse déployées par les clans Yautja lors des conflits de grande envergure.',
    body: 'Lorsque les chasseurs Yautja ne mènent pas une simple initiation individuelle mais une guerre clanique punitive de masse, ils abandonnent les restrictions cérémonielles pour déployer leur arsenal de destruction militaire lourde. L\'Hydra-Caster, monté sur double rotule d\'épaule, tire des salves simultanées de micro-sphères plasma à tête chercheuse thermique capables d\'annihiler des nuées de Xénomorphes en plein bond. Les Disc Masters déploient quant à eux des lanceurs magnétiques projetant des disques intelligents à rotation sonique qui décapitent des rangées entières de soldats avant de revenir dans leur chargeur automatisé.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['avpExtinction2003'], universe: 'AVP'
  },
  {
    id: 'avp-sociologie-clans-anciens-veterans-conseil-yautja-prime', entryType: 'codex', category: 'culture', title: 'Haute Autorité Yautja — Le Conseil des Anciens & les Arbitres de Yautja Prime',
    summary: 'La jurisprudence du Conseil Suprême : maintien des traités inter-claniques et sentences contre les prévaricateurs.',
    body: 'Le Conseil des Anciens constitue la plus haute juridiction de la civilisation Yautja. Composé exclusivement de guerriers ayant survécu à plus de cinq siècles de chasses légendaires et arborant des dizaines de cicatrices de sang acide, le Conseil veille au respect inflexible des Lois de la Chasse. C\'est ce conclave qui déclare les déchéances d\'honneur, affrète les navires punitifs des Enforcers pour traquer les Bad Bloods renégats, et ratifie exceptionnellement les pactes de trêve sacrée avec les champions d\'autres espèces ayant mérité le droit de vivre.',
    sourceTier: 'EXPANDED_LORE', isOriginal: false, sources: ['predatorLore', 'avpPrey1994', 'avpThreeWorldWar2010'], universe: 'AVP'
  }
,
  {
    id: 'lore_predator_dark_river_1996',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Chronique 1996 — Predator: Dark River & la Traque Fluviale de John Schaefer',
    summary: 'L\'affrontement en Amazonie entre le détective John Schaefer et le Chasseur fluvial vengeur de la jungle sud-américaine.',
    body: 'Faisant suite aux événements sanglants de New York et de la guerre froide sibérienne, Predator: Dark River plonge l\'inspecteur John Schaefer au cœur du bassin amazonien. Hanté par le souvenir de son frère Alan « Dutch » Schaefer disparu, John remonte les cours d\'eau tropicaux et découvre qu\'un nouveau Chasseur d\'élite a élu domicile dans la canopée équatoriale. Cette traque impitoyable le long du fleuve noir met aux prises les techniques de survie primitives de Schaefer avec les pièges aquatiques, les filets en fil de rasoir et le plasmacaster du prédateur solitaire, culminant dans un duel brutal au milieu des rapides et des bancs de boue toxique.',
    content: 'Faisant suite aux événements sanglants de New York et de la guerre froide sibérienne, Predator: Dark River plonge l\'inspecteur John Schaefer au cœur du bassin amazonien. Hanté par le souvenir de son frère Alan « Dutch » Schaefer disparu, John remonte les cours d\'eau tropicaux et découvre qu\'un nouveau Chasseur d\'élite a élu domicile dans la canopée équatoriale. Cette traque impitoyable le long du fleuve noir met aux prises les techniques de survie primitives de Schaefer avec les pièges aquatiques, les filets en fil de rasoir et le plasmacaster du prédateur solitaire, culminant dans un duel brutal au milieu des rapides et des bancs de boue toxique.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives', 'predatorLore'],
    universe: 'PREDATOR'
  },
  {
    id: 'lore_predator_nemesis_1896',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Chronique 1896 — Predator: Nemesis & la Brume Sanglante de Whitechapel',
    summary: 'La traque victorienne à Londres par l\'inspecteur Edward Soames contre le Démon de la Brume décapitant les bas-fonds.',
    body: 'En plein cœur de l\'époque victorienne, l\'épaisse purée de pois londonienne dissimule les crimes d\'une créature surnommée le « Démon de Whitechapel ». Dans Predator: Nemesis, l\'inspecteur Edward Soames de Scotland Yard, vétéran décoré de la campagne du Soudan, mène l\'enquête sur des décapitations rituelles et des écorchements suspendus sous les ponts de la Tamise. Convaincu que ces atrocités surpassent les assassinats de Jack l\'Éventreur, Soames découvre qu\'un Yautja d\'époque victorienne chasse les plus redoutables bretteurs et criminels de la pègre londonienne dans le dédale des égouts et des quais embrumés, défiant la police de Sa Majesté armée de revolvers Webley et de sabres de cavalerie.',
    content: 'En plein cœur de l\'époque victorienne, l\'épaisse purée de pois londonienne dissimule les crimes d\'une créature surnommée le « Démon de Whitechapel ». Dans Predator: Nemesis, l\'inspecteur Edward Soames de Scotland Yard, vétéran décoré de la campagne du Soudan, mène l\'enquête sur des décapitations rituelles et des écorchements suspendus sous les ponts de la Tamise. Convaincu que ces atrocités surpassent les assassinats de Jack l\'Éventreur, Soames découvre qu\'un Yautja d\'époque victorienne chasse les plus redoutables bretteurs et criminels de la pègre londonienne dans le dédale des égouts et des quais embrumés, défiant la police de Sa Majesté armée de revolvers Webley et de sabres de cavalerie.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives', 'predatorLore'],
    universe: 'PREDATOR'
  },
  {
    id: 'lore_predator_xenogenesis_2002',
    entryType: 'codex',
    category: 'technologie',
    title: 'Technologie Militaire 2002 — Cyber-Harpon Yautja & Cyborgs de Xenogenesis',
    summary: 'L\'assimilation de cybernétique lourde et de neuro-implants dans l\'arsenal Yautja face aux commandos mercenaires augmentés.',
    body: 'Dans le futur proche dépeint par la saga Predator: Xenogenesis, la guerre entre factions corporatistes privées et escouades Yautja franchit un cap technologique irréversible. Pour contrer des commandos d\'élite humains lourdement augmentés de prothèses myoélectriques et de blindages composites sous-cutanés, certains chasseurs Yautja adoptent des cyber-harpons à induction électrostatique et des lanceurs de micro-câbles neuro-paralysants. Ces armes chirurgicales transpercent les blindages céramiques des cyborgs et court-circuitent leurs systèmes nerveux cybernétiques avant que le trophée crânien et sa colonne vertébrale bardée de titane ne soient arrachés dans un rituel d\'honneur adapté à l\'ère transhumaniste.',
    content: 'Dans le futur proche dépeint par la saga Predator: Xenogenesis, la guerre entre factions corporatistes privées et escouades Yautja franchit un cap technologique irréversible. Pour contrer des commandos d\'élite humains lourdement augmentés de prothèses myoélectriques et de blindages composites sous-cutanés, certains chasseurs Yautja adoptent des cyber-harpons à induction électrostatique et des lanceurs de micro-câbles neuro-paralysants. Ces armes chirurgicales transpercent les blindages céramiques des cyborgs et court-circuitent leurs systèmes nerveux cybernétiques avant que le trophée crânien et sa colonne vertébrale bardée de titane ne soient arrachés dans un rituel d\'honneur adapté à l\'ère transhumaniste.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorLore', 'predatorXenogenesis1999'],
    universe: 'PREDATOR'
  },
  {
    id: 'lore_predator_hunting_grounds_owls_2020',
    entryType: 'codex',
    category: 'culture',
    title: 'Dossier OWLF 2020 — Protocole Stargazer & les Enregistrements de Dutch (2025)',
    summary: 'Les bandes magnétiques classifiées du major Dutch Schaefer documentant trois décennies de traque Yautja et les manipulations d\'OWLF.',
    body: 'Les archives sonores d\'OWLF (Other World Life Forms Taskforce) révèlent le sort véridique du major Alan « Dutch » Schaefer après le massacre de Val Verde en 1987. Sauvé in extremis des retombées de l\'autodestruction nucléaire du Jungle Hunter, Dutch passe des décennies à traquer clandestinement les incursions Yautja à travers le globe, subissant des injections régulières d\'ADN Yautja purifié fournies par l\'organisation Stargazer pour ralentir son vieillissement cellulaire. Ses cassettes audio enregistrées en 2025 analysent froidement la physiologie des clans prédateurs, leurs hiérarchies martiales, l\'émergence des Super-Predators et la menace de militarisation des technologies Yautja par les gouvernements humains corrompus.',
    content: 'Les archives sonores d\'OWLF (Other World Life Forms Taskforce) révèlent le sort véridique du major Alan « Dutch » Schaefer après le massacre de Val Verde en 1987. Sauvé in extremis des retombées de l\'autodestruction nucléaire du Jungle Hunter, Dutch passe des décennies à traquer clandestinement les incursions Yautja à travers le globe, subissant des injections régulières d\'ADN Yautja purifié fournies par l\'organisation Stargazer pour ralentir son vieillissement cellulaire. Ses cassettes audio enregistrées en 2025 analysent froidement la physiologie des clans prédateurs, leurs hiérarchies martiales, l\'émergence des Super-Predators et la menace de militarisation des technologies Yautja par les gouvernements humains corrompus.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['huntingGrounds', 'predatorHuntingGrounds', 'huntingGroundsUpdates'],
    universe: 'PREDATOR'
  },
  {
    id: 'lore_alien_infiltrator_pala_2021',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Station Pala 2021 — Dr. Timothy Hoenikker & les Souches de Pathogène Noir',
    summary: 'Les expériences mutagènes désastreuses menées sur la station de recherche Pala précédant le cataclysme d\'Aliens: Fireteam Elite.',
    body: 'Dans le roman préquelle Alien: Infiltrator (Alex White, 2021), la station orbitale de recherche Pala de Weyland-Yutani devient le théâtre d\'une catastrophe biochimique majeure. Sous la supervision du Dr. Timothy Hoenikker, les biologistes corporatistes tentent de stabiliser des échantillons du mutagène noir (l\'accélérateur d\'ADN de la planète LV-223 / 4) en l\'inoculant à différentes formes de vie extraterrestre et à des embryons Xénomorphes. Les anomalies génétiques qui en résultent — Bursters explosifs, Spitters à neurotoxine acide et Pathogen Mutants — brisent les protocoles de quarantaine du sous-sol 4, exterminant les chercheurs et transformant la station en un enfer biologique autonome que l\'USCM Endeavor devra plus tard assainir.',
    content: 'Dans le roman préquelle Alien: Infiltrator (Alex White, 2021), la station orbitale de recherche Pala de Weyland-Yutani devient le théâtre d\'une catastrophe biochimique majeure. Sous la supervision du Dr. Timothy Hoenikker, les biologistes corporatistes tentent de stabiliser des échantillons du mutagène noir (l\'accélérateur d\'ADN de la planète LV-223 / 4) en l\'inoculant à différentes formes de vie extraterrestre et à des embryons Xénomorphes. Les anomalies génétiques qui en résultent — Bursters explosifs, Spitters à neurotoxine acide et Pathogen Mutants — brisent les protocoles de quarantaine du sous-sol 4, exterminant les chercheurs et transformant la station en un enfer biologique autonome que l\'USCM Endeavor devra plus tard assainir.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliensFireteamElite2021', 'alienTechManual', 'comicsDarkHorse1989'],
    universe: 'ALIEN'
  },
  {
    id: 'lore_aliens_labyrinth_church_1993',
    entryType: 'codex',
    category: 'biologie',
    title: 'Chronique 1993 — Aliens: Labyrinth, la Folie du Dr. Paul Church & Ruche Innominata',
    summary: 'L\'exploration psychologique terrifiante de la structure sociale xénomorphe par le survivant traumatisé de la station Innominata.',
    body: 'Chef-d\'œuvre psychologique écrit par Jim Woodring et illustré par Kilian Plunkett, Aliens: Labyrinth explore les traumatismes ultimes causés par les Xénomorphes. Sur la station spatiale de recherche Innominata, le Dr. Paul Church dirige des expériences de vivisection cruelles et obsessionnelles sur des ruches captives. Rescapé miraculeux d\'un transporteur militaire où des Xénomorphes l\'avaient maintenu captif pendant des semaines au milieu de cadavres liquéfiés, Church a acquis une compréhension intime et dépravée du comportement collectif des créatures, cherchant à percer le lien synaptique qui lie chaque drone à sa Reine pour démontrer que l\'horreur xénomorphe est un miroir des instincts les plus sadiques de l\'humanité.',
    content: 'Chef-d\'œuvre psychologique écrit par Jim Woodring et illustré par Kilian Plunkett, Aliens: Labyrinth explore les traumatismes ultimes causés par les Xénomorphes. Sur la station spatiale de recherche Innominata, le Dr. Paul Church dirige des expériences de vivisection cruelles et obsessionnelles sur des ruches captives. Rescapé miraculeux d\'un transporteur militaire où des Xénomorphes l\'avaient maintenu captif pendant des semaines au milieu de cadavres liquéfiés, Church a acquis une compréhension intime et dépravée du comportement collectif des créatures, cherchant à percer le lien synaptique qui lie chaque drone à sa Reine pour démontrer que l\'horreur xénomorphe est un miroir des instincts les plus sadiques de l\'humanité.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'alienTechManual', 'aliens1986'],
    universe: 'ALIEN'
  },
  {
    id: 'lore_alien_river_of_pain_hadley_2014',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Chronique 2014 — Chute de Hadley\'s Hope & le Sacrifice du Capitaine Brackett',
    summary: 'Le récit canonique de l\'infestation fatale d\'Acheron (LV-426) et des derniers jours héroïques des colons de Hadley\'s Hope.',
    body: 'Rédigé par Christopher Golden dans la trilogie canonique 20th Century Fox / Titan Books, Alien: River of Pain raconte les semaines précédant l\'arrivée de l\'USS Sulaco sur Acheron LV-426. Suite à la découverte du Derelict par les prospecteurs Newt et ses parents, les Facehuggers se propagent dans le complexe de traitement atmosphérique. Le capitaine Demian Brackett et le détachement colonial de marines tentent désespérément de fortifier les coursives, de secourir les familles de mineurs et de contenir les assauts répétés des guerriers xénomorphes émergeant des conduits de ventilation. Leur résistance désespérée s\'achève dans un bain de sang et d\'acide sous les yeux terrorisés de la jeune Rebecca « Newt » Jorden.',
    content: 'Rédigé par Christopher Golden dans la trilogie canonique 20th Century Fox / Titan Books, Alien: River of Pain raconte les semaines précédant l\'arrivée de l\'USS Sulaco sur Acheron LV-426. Suite à la découverte du Derelict par les prospecteurs Newt et ses parents, les Facehuggers se propagent dans le complexe de traitement atmosphérique. Le capitaine Demian Brackett et le détachement colonial de marines tentent désespérément de fortifier les coursives, de secourir les familles de mineurs et de contenir les assauts répétés des guerriers xénomorphes émergeant des conduits de ventilation. Leur résistance désespérée s\'achève dans un bain de sang et d\'acide sous les yeux terrorisés de la jeune Rebecca « Newt » Jorden.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'uscmTechnicalManual', 'comicsDarkHorse1989'],
    universe: 'ALIEN'
  },
  {
    id: 'lore_alien_phalanx_ataegina_2020',
    entryType: 'codex',
    category: 'culture',
    title: 'Planète Ataegina 2020 — Alien: Phalanx & la Guerre Médiévale des Ahklun',
    summary: 'L\'affrontement épique entre des clans humains féodaux et les hordes de « Démons Noirs » Xénomorphes sur Ataegina.',
    body: 'Écrit par Scott Sigler, Alien: Phalanx transpose l\'univers Alien dans un contexte sociétal néo-médiéval unique. Sur la planète recluse d\'Ataegina, les vestiges de colonies humaines oubliées survivent au sommet de citadelles fortifiées creusées dans des pitons rocheux, les montagnes de l\'Île de Lemnos. Les terres basses sont infestées par les « Ahklun » — des démons xénomorphes à carapace d\'ébène dont le sang brûle la roche et dissout le fer. Privés de technologie moderne, les guerriers spartiates d\'Ataegina forment des phalanges disciplinées équipées de boucliers en cuir de bête trempé, de lances d\'obsidienne volcanique non altérable par l\'acide et de poix enflammée, développant des tactiques de mêlée viscérales pour terrasser les monstres.',
    content: 'Écrit par Scott Sigler, Alien: Phalanx transpose l\'univers Alien dans un contexte sociétal néo-médiéval unique. Sur la planète recluse d\'Ataegina, les vestiges de colonies humaines oubliées survivent au sommet de citadelles fortifiées creusées dans des pitons rocheux, les montagnes de l\'Île de Lemnos. Les terres basses sont infestées par les « Ahklun » — des démons xénomorphes à carapace d\'ébène dont le sang brûle la roche et dissout le fer. Privés de technologie moderne, les guerriers spartiates d\'Ataegina forment des phalanges disciplinées équipées de boucliers en cuir de bête trempé, de lances d\'obsidienne volcanique non altérable par l\'acide et de poix enflammée, développant des tactiques de mêlée viscérales pour terrasser les monstres.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['alienTechManual', 'comicsDarkHorse1989', 'aliens1986'],
    universe: 'ALIEN'
  },
  {
    id: 'lore_avp_extinction_z01_2003',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Guerre de LV-742 — Le Clan Z-01 Yautja face aux Xénomorphes K-Series',
    summary: 'La campagne punitive du clan d\'élite Z-01 et les abominations génétiques de la souche K-Series créées par Kadinsky.',
    body: 'Dans Aliens versus Predator: Extinction (2003), le clan Yautja Z-01 est déployé sur le monde frontière LV-742 pour neutraliser l\'infamie commise par le Dr. Samuel Kadinsky. Ce biologiste renégat de Weyland-Yutani a hybridé le génome Xénomorphe avec des souches synthétiques pour concevoir les Xénomorphes K-Series : des bêtes mutantes à peau jaunâtre, immunisées aux neurotoxines et dotées de glandes acides sous pression extrême. Face à ces créatures non reconnues par les lois sacrées de la chasse et aux assauts de la compagnie mercenaire des Iron Bears, les Anciens du Clan Z-01 mobilisent leurs Maîtres Lanciers, Disc Masters et Hydra-Casters pour purger la planète dans les flammes.',
    content: 'Dans Aliens versus Predator: Extinction (2003), le clan Yautja Z-01 est déployé sur le monde frontière LV-742 pour neutraliser l\'infamie commise par le Dr. Samuel Kadinsky. Ce biologiste renégat de Weyland-Yutani a hybridé le génome Xénomorphe avec des souches synthétiques pour concevoir les Xénomorphes K-Series : des bêtes mutantes à peau jaunâtre, immunisées aux neurotoxines et dotées de glandes acides sous pression extrême. Face à ces créatures non reconnues par les lois sacrées de la chasse et aux assauts de la compagnie mercenaire des Iron Bears, les Anciens du Clan Z-01 mobilisent leurs Maîtres Lanciers, Disc Masters et Hydra-Casters pour purger la planète dans les flammes.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpExtinction2003', 'avpOriginalComics', 'comicsDarkHorse1989'],
    universe: 'AVP'
  },
  {
    id: 'lore_avp_sand_trap_1998',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Chronique 1998 — AVP: Sand Trap & les Nids Fossoyeurs des Sables',
    summary: 'La chasse cauchemardesque dans les mers de dunes désertiques où les facehuggers s\'enfouissent comme des scorpions géants.',
    body: 'Paru dans le Dark Horse Extra #1-4 en 1998, le récit AVP: Sand Trap met en scène l\'adaptation terrifiante du cycle parasitaire xénomorphe aux biomes de désert hyper-aride. Dans ces étendues de sable mouvant et de canyons venteux, les Reines adaptent leurs couvées en enfouissant les œufs sous un mètre de poussière de silicate. Les Facehuggers développent un comportement de prédateur-embuscade semblable à celui des scorpions et des araignées trappes, jaillissant du sol sablonneux à la moindre vibration causée par les bottes d\'un soldat ou le pas furtif d\'un guerrier Yautja. Pour survivre, les chasseurs doivent analyser la résonance tellurique et saturer le sol de mines à impulsion plasma.',
    content: 'Paru dans le Dark Horse Extra #1-4 en 1998, le récit AVP: Sand Trap met en scène l\'adaptation terrifiante du cycle parasitaire xénomorphe aux biomes de désert hyper-aride. Dans ces étendues de sable mouvant et de canyons venteux, les Reines adaptent leurs couvées en enfouissant les œufs sous un mètre de poussière de silicate. Les Facehuggers développent un comportement de prédateur-embuscade semblable à celui des scorpions et des araignées trappes, jaillissant du sol sablonneux à la moindre vibration causée par les bottes d\'un soldat ou le pas furtif d\'un guerrier Yautja. Pour survivre, les chasseurs doivent analyser la résonance tellurique et saturer le sol de mines à impulsion plasma.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'comicsDarkHorse1989', 'predatorLore'],
    universe: 'AVP'
  },
  {
    id: 'lore_avp_war_machiko_ryushi_1995',
    entryType: 'codex',
    category: 'culture',
    title: 'Chronique 1995 — AVP: War & le Ralliement Trans-Espèce de Machiko Noguchi',
    summary: 'L\'épopée tragique de Machiko Noguchi, chassant parmi les Yautja avant la grande rébellion d\'honneur sur Bunda.',
    body: 'Dans la trilogie culte de Randy Stradley, AVP: War marque l\'apogée et la déchirure du destin de Machiko Noguchi. Marquée sur le front du symbole de clan par Dachande (Broken Tusk) sur Ryushi, Machiko a chassé pendant plus d\'un an au sein de la horde Yautja de Top-Knot, maîtrisant le Naginata, le camouflage optique et les rigueurs du code Khalyndic. Cependant, lors d\'une expédition de massacre sur la planète Bunda où des civils humains sont parqués comme bétail de reproduction pour les Xénomorphes, Machiko refuse de tolérer le meurtre d\'innocents désarmés. Réaffirmant son humanité tout en conservant son honneur de guerrière Yautja, elle retourne ses lames contre ses compagnons de clan dans une insurrection héroïque.',
    content: 'Dans la trilogie culte de Randy Stradley, AVP: War marque l\'apogée et la déchirure du destin de Machiko Noguchi. Marquée sur le front du symbole de clan par Dachande (Broken Tusk) sur Ryushi, Machiko a chassé pendant plus d\'un an au sein de la horde Yautja de Top-Knot, maîtrisant le Naginata, le camouflage optique et les rigueurs du code Khalyndic. Cependant, lors d\'une expédition de massacre sur la planète Bunda où des civils humains sont parqués comme bétail de reproduction pour les Xénomorphes, Machiko refuse de tolérer le meurtre d\'innocents désarmés. Réaffirmant son humanité tout en conservant son honneur de guerrière Yautja, elle retourne ses lames contre ses compagnons de clan dans une insurrection héroïque.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpWar1995', 'avpPreyOmnibus', 'avpOriginalComics'],
    universe: 'AVP'
  },
  {
    id: 'lore_avp_deadliest_of_the_species_1993',
    entryType: 'codex',
    category: 'culture',
    title: 'Chronique 1993 — Deadliest of the Species, Caryn Delacroix & Big Mama Yautja',
    summary: 'L\'alliance iconique entre la fugitive Caryn Delacroix, l\'IA holographique Toy et la redoutable chasseresse Big Mama.',
    body: 'Rédigé par le légendaire Chris Claremont et somptueusement peint par Jackson Guice, Aliens vs. Predator: Deadliest of the Species se déroule dans les mégapoles orbitales décadentes du 22e siècle. L\'aristocrate fugitive Caryn Delacroix, guidée par une intelligence artificielle renégate nommée Toy, forge une alliance sans précédent avec « Big Mama » — une imposante femelle Yautja dotée d\'une armure cérémonielle dorée et d\'un sens aigu de la justice martiale. Ensemble, cette coalition improbable affronte les commandos cyborgs du conglomérat Montcalm-Delacroix et des nuées de Xénomorphes génétiquement altérés, brisant tous les tabous inter-espèces pour vaincre la corruption corporatiste.',
    content: 'Rédigé par le légendaire Chris Claremont et somptueusement peint par Jackson Guice, Aliens vs. Predator: Deadliest of the Species se déroule dans les mégapoles orbitales décadentes du 22e siècle. L\'aristocrate fugitive Caryn Delacroix, guidée par une intelligence artificielle renégate nommée Toy, forge une alliance sans précédent avec « Big Mama » — une imposante femelle Yautja dotée d\'une armure cérémonielle dorée et d\'un sens aigu de la justice martiale. Ensemble, cette coalition improbable affronte les commandos cyborgs du conglomérat Montcalm-Delacroix et des nuées de Xénomorphes génétiquement altérés, brisant tous les tabous inter-espèces pour vaincre la corruption corporatiste.',
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpDeadliestOfTheSpecies1993', 'avpOriginalComics', 'comicsDarkHorse1989'],
    universe: 'AVP'
  },
  {
    id: 'lore_pred_captive_1998',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Captive (1998 — Réserve Biodôme de Tyler Stern)',
    universe: 'PREDATOR',
    unlockCondition: 'Compléter une chasse dans une réserve confinée ou vaincre l\'escouade de sécurité du Biodôme Stern',
    summary: 'La captivité d\'un chasseur Yautja au sein du biodôme privé du milliardaire Tyler Stern et sa sanglante évasion.',
    body: 'Dans Predator: Captive (Dark Horse Comics, 1998), l\'industriel mégalomane Tyler Stern capture un Yautja vivant et l\'enferme dans une gigantesque biosphère artificielle recréant une jungle tropicale sous dôme blindé. Observé en permanence par des scientifiques et des gardes équipés de lances tranquillisantes haute tension, le chasseur étudie patiemment les angles morts des capteurs optiques et la routine des patrouilles. Lorsqu\'un commando rival tente d\'infiltrer le complexe, le Yautja brise ses entraves, récupère son armement confisqué et transforme le laboratoire d\'observation de Stern en abattoir méthodique.',
    content: 'Dans Predator: Captive (Dark Horse Comics, 1998), l\'industriel mégalomane Tyler Stern capture un Yautja vivant et l\'enferme dans une gigantesque biosphère artificielle recréant une jungle tropicale sous dôme blindé. Observé en permanence par des scientifiques et des gardes équipés de lances tranquillisantes haute tension, le chasseur étudie patiemment les angles morts des capteurs optiques et la routine des patrouilles. Lorsqu\'un commando rival tente d\'infiltrer le complexe, le Yautja brise ses entraves, récupère son armement confisqué et transforme le laboratoire d\'observation de Stern en abattoir méthodique.',
    details: 'Archive tactique sur les protocoles de confinement de la réserve Stern, les failles des dômes climatiques et la contre-offensive d\'évasion Yautja.',
    crossLinks: Object.freeze(['lore_pred_homeworld_1999', 'lore_predator_hunting_grounds_owls_2020']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives']
  },
  {
    id: 'lore_pred_homeworld_1999',
    entryType: 'codex',
    category: 'culture',
    title: 'Predator: Homeworld (1999 — Chasse des Anciens à Yellowstone)',
    universe: 'PREDATOR',
    unlockCondition: 'Accomplir un contrat de traque punitive contre des Bad Bloods ou explorer le secteur géothermique de Yellowstone',
    summary: 'Un vénérable Ancien Yautja descend dans les geysers du parc de Yellowstone pour traquer trois jeunes renégats meurtriers.',
    body: 'Récit majeur de Jim Vance et Chris Warner (1999), Predator: Homeworld oppose trois jeunes Yautja sans code d\'honneur, responsables d\'un massacre aveugle dans le parc national de Yellowstone, à un vénérable Ancien venu restaurer l\'équilibre sacré de la chasse. Aidé indirectement par la journaliste Maya Bergstrom et d\'anciens pisteurs des parcs nationaux, le guerrier vétéran utilise les vapeurs soufrées et les sources bouillonnantes des geysers pour masquer sa propre signature thermique, éliminant les trois renégats au combi-stick ancestral avant de regagner son monde natal.',
    content: 'Récit majeur de Jim Vance et Chris Warner (1999), Predator: Homeworld oppose trois jeunes Yautja sans code d\'honneur, responsables d\'un massacre aveugle dans le parc national de Yellowstone, à un vénérable Ancien venu restaurer l\'équilibre sacré de la chasse. Aidé indirectement par la journaliste Maya Bergstrom et d\'anciens pisteurs des parcs nationaux, le guerrier vétéran utilise les vapeurs soufrées et les sources bouillonnantes des geysers pour masquer sa propre signature thermique, éliminant les trois renégats au combi-stick ancestral avant de regagner son monde natal.',
    details: 'Étude des rites de police clanique des Anciens et de l\'utilisation tactique des fumerolles géothermiques contre le spectre infrarouge.',
    crossLinks: Object.freeze(['culture-hierarchie-rangs-clans-yautja', 'lore_pred_primal_1997']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predator2']
  },
  {
    id: 'lore_pred_primal_1997',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Primal (1997 — L\'Ours Grizzly Géant d\'Alaska)',
    universe: 'PREDATOR',
    unlockCondition: 'Triompher d\'un prédateur alpha de la mégafaune sauvage au corps-à-corps',
    summary: 'Un chasseur Yautja affronte en combat singulier une mère Grizzly géante enragée dans les forêts sauvages d\'Alaska.',
    body: 'Dans Predator: Primal (Kevin J. Anderson, 1997), un Yautja en quête de proies primitives atterrit au cœur de la réserve sauvage d\'Alaska. Après avoir neutralisé des braconniers lourdement armés, le chasseur blesse accidentellement l\'ourson d\'un Grizzly femelle colossal. S\'ensuit une confrontation viscérale où la fureur maternelle de l\'ours géant met en déroute la technologie avancée du prédateur : désarmé et grièvement lacéré, le Yautja doit recourir à la ruse pure et à ses seules lames de poignet pour survivre à la bête la plus féroce du Grand Nord.',
    content: 'Dans Predator: Primal (Kevin J. Anderson, 1997), un Yautja en quête de proies primitives atterrit au cœur de la réserve sauvage d\'Alaska. Après avoir neutralisé des braconniers lourdement armés, le chasseur blesse accidentellement l\'ourson d\'un Grizzly femelle colossal. S\'ensuit une confrontation viscérale où la fureur maternelle de l\'ours géant met en déroute la technologie avancée du prédateur : désarmé et grièvement lacéré, le Yautja doit recourir à la ruse pure et à ses seules lames de poignet pour survivre à la bête la plus féroce du Grand Nord.',
    details: 'Analyse du respect Yautja envers les prédateurs naturels terrestres et des techniques de survie sans armure en milieu subarctique.',
    crossLinks: Object.freeze(['lore_pred_homeworld_1999', 'culture-code-de-la-chasse']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'prey2022']
  },
  {
    id: 'lore_pred_fourth_dimension_1994',
    entryType: 'codex',
    category: 'technologie',
    title: 'Predator: Invaders from the Fourth Dimension (1994 — Vaisseau Océanique)',
    universe: 'PREDATOR',
    unlockCondition: 'Analyser les archives de vaisseaux Yautja ou accomplir une mission de récupération technologique',
    summary: 'L\'incursion d\'un vaisseau Yautja à distorsion dimensionnelle dans le Pacifique en 1959 et son duel contre l\'armée américaine.',
    body: 'Hommage pulpeux aux films de science-fiction des années 1950 écrit par Jerry Prosser (1994), Predator: Invaders from the Fourth Dimension relate le crash d\'un éclaireur Yautja au large des côtes californiennes en 1959. Doté d\'un générateur de pliage spatial perçu par les scientifiques humains comme une brèche vers la « quatrième dimension », le chasseur émerge des profondeurs océaniques pour traquer les unités blindées de la Garde Nationale et les chercheurs atomistes tentant de percer les secrets de sa nef engloutie.',
    content: 'Hommage pulpeux aux films de science-fiction des années 1950 écrit par Jerry Prosser (1994), Predator: Invaders from the Fourth Dimension relate le crash d\'un éclaireur Yautja au large des côtes californiennes en 1959. Doté d\'un générateur de pliage spatial perçu par les scientifiques humains comme une brèche vers la « quatrième dimension », le chasseur émerge des profondeurs océaniques pour traquer les unités blindées de la Garde Nationale et les chercheurs atomistes tentant de percer les secrets de sa nef engloutie.',
    details: 'Rapport déclassifié de 1959 sur les propulseurs submersibles Yautja et les premiers contacts militaires américains d\'après-guerre.',
    crossLinks: Object.freeze(['technologie-flotte-vaisseaux-mothership-juggernaut', 'lore_pred_captive_1998']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives']
  },
  {
    id: 'lore_alien_rogue_1993',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Aliens: Rogue (1993 — Le King Alien du Professeur Ernst Kleist)',
    universe: 'ALIEN',
    unlockCondition: 'Affronter le King Alien ou pacifier la citadelle de recherche de l\'astéroïde Charon',
    summary: 'La création d\'un Roi Xénomorphe hybride géant par le généticien mégalomane Ernst Kleist sur la base de Charon.',
    body: 'Écrit par Ian Edginton et illustré par Will Simpson (1993), Aliens: Rogue dévoile les expériences interdites du professeur Ernst Kleist au cœur de l\'astéroïde-forteresse Charon. Persuadé de pouvoir soumettre l\'espèce XX121 en lui donnant un mâle dominant, Kleist hybride l\'ADN xénomorphe avec du matériel génétique humain et saurien pour engendrer le « Rogue » ou King Alien : un colosse blindé deux fois plus massif qu\'une Reine. Loin d\'obéir à son créateur, le Roi massacre les troupes coloniales et livre un duel titanesque à mort contre la Reine naturelle de la ruche.',
    content: 'Écrit par Ian Edginton et illustré par Will Simpson (1993), Aliens: Rogue dévoile les expériences interdites du professeur Ernst Kleist au cœur de l\'astéroïde-forteresse Charon. Persuadé de pouvoir soumettre l\'espèce XX121 en lui donnant un mâle dominant, Kleist hybride l\'ADN xénomorphe avec du matériel génétique humain et saurien pour engendrer le « Rogue » ou King Alien : un colosse blindé deux fois plus massif qu\'une Reine. Loin d\'obéir à son créateur, le Roi massacre les troupes coloniales et livre un duel titanesque à mort contre la Reine naturelle de la ruche.',
    details: 'Dossier xéno-génétique sur l\'instabilité des hybrides mâles dominants et l\'effondrement de la garnison de l\'astéroïde Charon.',
    crossLinks: Object.freeze(['lore_aliens_labyrinth_church_1993', 'lore_alien_hive_1992']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986']
  },
  {
    id: 'lore_alien_tribes_1992',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Aliens: Tribes (1992 — L\'Épave de l\'Allagi et la Peste Xénomorphe)',
    universe: 'ALIEN',
    unlockCondition: 'Découvrir les archives médicales de quarantaine spatiale ou survivre à une nuée xénomorphe',
    summary: 'Le journal d\'un médecin survivant à bord du vaisseau-arche Allagi ravagé par l\'infestation xénomorphe.',
    body: 'Roman graphique primé de Steve Bissette et Dave Dorman (1992), Aliens: Tribes adopte la forme des carnets cliniques d\'un officier médical errant dans les entrailles de l\'Allagi, un gigantesque vaisseau de transport infecté par des Xénomorphes. Alors que les ponts inférieurs sombrent dans la barbarie tribale et que les survivants mutent psychologiquement face à l\'horreur, le récit examine l\'infestation xénomorphe comme un vecteur épidémiologique implacable, détruisant toute structure sociale humaine bien avant que le dernier hôte ne soit fécondé.',
    content: 'Roman graphique primé de Steve Bissette et Dave Dorman (1992), Aliens: Tribes adopte la forme des carnets cliniques d\'un officier médical errant dans les entrailles de l\'Allagi, un gigantesque vaisseau de transport infecté par des Xénomorphes. Alors que les ponts inférieurs sombrent dans la barbarie tribale et que les survivants mutent psychologiquement face à l\'horreur, le récit examine l\'infestation xénomorphe comme un vecteur épidémiologique implacable, détruisant toute structure sociale humaine bien avant que le dernier hôte ne soit fécondé.',
    details: 'Chronique épidémiologique de la chute du vaisseau Allagi et de la dégénérescence tribale des survivants confinés.',
    crossLinks: Object.freeze(['lore_alien_rogue_1993', 'culture-ordre-special-937-weyland-yutani']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'alien1979']
  },
  {
    id: 'lore_alien_hive_1992',
    entryType: 'codex',
    category: 'technologie',
    title: 'Aliens: Hive (1992 — Cyber-Fourmis Moissonneuses de Stanislaw Mayakovsky)',
    universe: 'ALIEN',
    unlockCondition: 'Récupérer de la gelée royale xénomorphe ou démanteler une unité cybernétique de récolte',
    summary: 'L\'infiltration d\'une ruche mère par l\'androïde espion Norbert, conçu par l\'inventeur Stanislaw Mayakovsky pour récolter la gelée royale.',
    body: 'Dans Aliens: Hive (Jerry Prosser & Kelley Jones, 1992), le cybernéticien Stanislaw Mayakovsky et la survivante Ripley-clonée/rebelle s\'associent pour dérober la précieuse Gelée Royale au cœur même d\'un monde-ruche Xénomorphe. Mayakovsky déploie « Norbert », un synthétique biomimétique camouflé sous l\'apparence parfaite d\'un drone Xénomorphe, accompagné d\'essaims de cyber-fourmis moissonneuses équipées de micro-lasers de découpe. L\'opération tourne au cauchemar lorsque la Reine détecte l\'anomalie synthétique et mobilise toute la ruche contre les intrus.',
    content: 'Dans Aliens: Hive (Jerry Prosser & Kelley Jones, 1992), le cybernéticien Stanislaw Mayakovsky et la survivante Ripley-clonée/rebelle s\'associent pour dérober la précieuse Gelée Royale au cœur même d\'un monde-ruche Xénomorphe. Mayakovsky déploie « Norbert », un synthétique biomimétique camouflé sous l\'apparence parfaite d\'un drone Xénomorphe, accompagné d\'essaims de cyber-fourmis moissonneuses équipées de micro-lasers de découpe. L\'opération tourne au cauchemar lorsque la Reine détecte l\'anomalie synthétique et mobilise toute la ruche contre les intrus.',
    details: 'Schémas techniques du drone d\'infiltration Norbert et des essaims robotiques d\'extraction de Gelée Royale Xeno-Zip.',
    crossLinks: Object.freeze(['science-generations-synthetiques-androides', 'lore_alien_rogue_1993']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986']
  },
  {
    id: 'lore_alien_echo_2019',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Echo (2019 — Colonie de Terraformation Bellerophon & Olivia Shipp)',
    universe: 'ALIEN',
    unlockCondition: 'Explorer les cavernes bioluminescentes de Bellerophon ou secourir une colonie de terraformation',
    summary: 'La lutte pour la survie des jumelles Olivia et Viola Shipp face à une souche xénomorphe souterraine sur la colonie Bellerophon.',
    body: 'Roman canonique de Mira Grant (2019), Alien: Echo suit la jeune xéno-biologiste en herbe Olivia Shipp et sa sœur jumelle Viola sur la planète en cours de terraformation Bellerophon. Lorsque des chercheurs excavent un réseau de grottes calcaires abritant des organismes parasitaires endormis, la colonie est rapidement coupée du monde extérieur. Traquées à travers les forêts bioluminescentes et les boyaux rocheux par des Xénomorphes nés de la faune locale et des colons, les survivantes doivent exploiter l\'acoustique des cavernes et les pièges naturels pour atteindre la navette d\'évacuation.',
    content: 'Roman canonique de Mira Grant (2019), Alien: Echo suit la jeune xéno-biologiste en herbe Olivia Shipp et sa sœur jumelle Viola sur la planète en cours de terraformation Bellerophon. Lorsque des chercheurs excavent un réseau de grottes calcaires abritant des organismes parasitaires endormis, la colonie est rapidement coupée du monde extérieur. Traquées à travers les forêts bioluminescentes et les boyaux rocheux par des Xénomorphes nés de la faune locale et des colons, les survivantes doivent exploiter l\'acoustique des cavernes et les pièges naturels pour atteindre la navette d\'évacuation.',
    details: 'Relevés bio-acoustiques des grottes de Bellerophon et rapport de survie de l\'expédition familiale Shipp.',
    crossLinks: Object.freeze(['lore_alien_river_of_pain_hadley_2014', 'lore_alien_infiltrator_pala_2021']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_eternal_1998',
    entryType: 'codex',
    category: 'technologie',
    title: 'AVP: Eternal (1998 — L\'Épave Yautja de 1300 et l\'Immortel Gideon Lee)',
    universe: 'AVP',
    unlockCondition: 'Neutraliser les mercenaires en exo-armure de Tokyo ou récupérer un artefact Yautja du XIVe siècle',
    summary: 'Le secret de longévité de sept siècles du magnat Gideon Suwa/Lee, bâti sur le pillage d\'un vaisseau Yautja écrasé au Japon féodal.',
    body: 'Dans Aliens vs. Predator: Eternal (Ian Edginton & Alex Maleev, 1998), le milliardaire japonais Gideon Suwa (connu sous l\'alias Gideon Lee) maintient son immortalité depuis le XIVe siècle en consommant des extraits biologiques de cœurs Yautja prélevés dans une nef extraterrestre engloutie en 1300. Basé au sommet de son gratte-ciel ultra-technologique de Tokyo, il équipe ses gardes d\'armes à plasma rétro-conçues et conserve des œufs Xénomorphes en stase. Lorsque la ruche se réveille en plein cœur de la métropole, un clan de Yautja descend sur Tokyo pour laver cet affront séculaire et exécuter l\'usurpateur.',
    content: 'Dans Aliens vs. Predator: Eternal (Ian Edginton & Alex Maleev, 1998), le milliardaire japonais Gideon Suwa (connu sous l\'alias Gideon Lee) maintient son immortalité depuis le XIVe siècle en consommant des extraits biologiques de cœurs Yautja prélevés dans une nef extraterrestre engloutie en 1300. Basé au sommet de son gratte-ciel ultra-technologique de Tokyo, il équipe ses gardes d\'armes à plasma rétro-conçues et conserve des œufs Xénomorphes en stase. Lorsque la ruche se réveille en plein cœur de la métropole, un clan de Yautja descend sur Tokyo pour laver cet affront séculaire et exécuter l\'usurpateur.',
    details: 'Analyse des armes à plasma humaines rétro-conçues par le syndicat de Tokyo et de la purge punitive menée par le clan Yautja.',
    crossLinks: Object.freeze(['lore_predator_xenogenesis_2002', 'lore_avp_thrill_of_the_hunt_2004']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_thrill_of_the_hunt_2004',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Thrill of the Hunt (2004 — Chasse Non-Réglementée sur Céleste)',
    universe: 'AVP',
    unlockCondition: 'Participer à une chasse croisée sur un monde colonisé ou repousser des jeunes Yautja téméraires',
    summary: 'Une chasse clandestine de jeunes Yautja sur la planète coloniale Céleste déclenche une infestation xénomorphe hors de contrôle.',
    body: 'Écrit par Mike Kennedy et illustré par Roger Robinson (2004), Aliens vs. Predator: Thrill of the Hunt se déroule en 2230 sur la planète minière et forestière Céleste. Trois jeunes chasseurs Yautja avides de gloire ignorent les restrictions des Anciens et larguent des œufs Xénomorphes à proximité d\'une colonie humaine active sans superviser la prolifération de la ruche. Dépassés par la vitesse exponentielle de l\'infestation et par la résistance désespérée des colons survivants, les chasseurs imprudents découvrent le prix sanglant de la violation des lois de régulation cynégétique.',
    content: 'Écrit par Mike Kennedy et illustré par Roger Robinson (2004), Aliens vs. Predator: Thrill of the Hunt se déroule en 2230 sur la planète coloniale Céleste. Trois jeunes chasseurs Yautja avides de gloire ignorent les restrictions des Anciens et larguent des œufs Xénomorphes à proximité d\'une colonie humaine active sans superviser la prolifération de la ruche. Dépassés par la vitesse exponentielle de l\'infestation et par la résistance désespérée des colons survivants, les chasseurs imprudents découvrent le prix sanglant de la violation des lois de régulation cynégétique.',
    details: 'Chronique de la catastrophe de Céleste (2230) illustrant les dangers des ensemencements xénomorphes non supervisés par des Anciens.',
    crossLinks: Object.freeze(['lore_avp_civilized_beasts_2005', 'premiere-chasse-progression']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_civilized_beasts_2005',
    entryType: 'codex',
    category: 'culture',
    title: 'AVP: Civilized Beasts (2005 — Ruche de Céleste & Captifs Humains)',
    universe: 'AVP',
    unlockCondition: 'Compléter la chronique de Céleste ou survivre à une opération de purge de ruche majeure',
    summary: 'La suite directe du désastre de Céleste où des survivants humains captifs d\'un vaisseau Yautja retournent sur un monde entièrement xénomorphe.',
    body: 'Faisant suite à Thrill of the Hunt, Aliens vs. Predator: Civilized Beasts (2005) raconte le destin des rares survivants de Céleste emmenés à bord d\'un vaisseau-mère Yautja, puis relâchés sur leur planète désormais intégralement conquise par la ruche Xénomorphe. Au milieu des ruines recouvertes de résine biomécanique, humains et vétérans Yautja venus nettoyer l\'erreur des jeunes chasseurs doivent mener une guerre d\'extermination totale contre des milliers de guerriers xénomorphes, prouvant que dans l\'arène cosmique, la frontière entre civilisé et bête sauvage ne tient qu\'à la survie.',
    content: 'Faisant suite à Thrill of the Hunt, Aliens vs. Predator: Civilized Beasts (2005) raconte le destin des rares survivants de Céleste emmenés à bord d\'un vaisseau-mère Yautja, puis relâchés sur leur planète désormais intégralement conquise par la ruche Xénomorphe. Au milieu des ruines recouvertes de résine biomécanique, humains et vétérans Yautja venus nettoyer l\'erreur des jeunes chasseurs doivent mener une guerre d\'extermination totale contre des milliers de guerriers xénomorphes, prouvant que dans l\'arène cosmique, la frontière entre civilisé et bête sauvage ne tient qu\'à la survie.',
    details: 'Rapport sur la campagne d\'assainissement planétaire de Céleste et les alliances de circonstance entre captifs humains et purificateurs Yautja.',
    crossLinks: Object.freeze(['lore_avp_thrill_of_the_hunt_2004', 'lore_avp_war_machiko_ryushi_1995']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_fire_and_stone_2014',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Fire and Stone (2014 — L\'Ingénieur Muté Elden et l\'Elder Ahab sur le Perses)',
    universe: 'AVP',
    unlockCondition: 'Débloquer l\'armement de l\'Ancien Ahab ou triompher de l\'escouade du vaisseau Perses',
    summary: 'Le carnage à bord du vaisseau Perses opposant le synthétique muté Elden, des essaims Xénomorphes et le vénérable chasseur borgne Ahab.',
    body: 'Point d\'orgue du crossover événement Dark Horse (Christopher Sebela & Ariel Olivetti, 2014), Aliens vs. Predator: Fire and Stone transporte le conflit sur le vaisseau d\'exploration Perses fuyant l\'enfer mutagène de LV-223. Injecté avec le pathogène noir A0-3959X, le synthétique Elden mute en une abomination biomécanique dotée d\'une force colossale et prend le contrôle des Xénomorphes du bord. De son côté, le chasseur Elder borgne Ahab, obsédé par la quête du trophée ultime — un Ingénieur Mala\'kak — s\'allie au mercenaire Galgo Helder pour survivre à la furie d\'Elden dans les coursives pressurisées.',
    content: 'Point d\'orgue du crossover événement Dark Horse (Christopher Sebela & Ariel Olivetti, 2014), Aliens vs. Predator: Fire and Stone transporte le conflit sur le vaisseau d\'exploration Perses fuyant l\'enfer mutagène de LV-223. Injecté avec le pathogène noir A0-3959X, le synthétique Elden mute en une abomination biomécanique dotée d\'une force colossale et prend le contrôle des Xénomorphes du bord. De son côté, le chasseur Elder borgne Ahab, obsédé par la quête du trophée ultime — un Ingénieur Mala\'kak — s\'allie au mercenaire Galgo Helder pour survivre à la furie d\'Elden dans les coursives pressurisées.',
    details: 'Archive du cycle Fire and Stone documentant la mutation hybride du synthétique Elden et la croisade de l\'Ancien Ahab.',
    crossLinks: Object.freeze(['science-pathogene-noir-a03959x', 'lore_avp_eternal_1998']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['prometheus2012', 'avpOriginalComics', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_pred_big_game_1991',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Big Game (1991 — Enoch Nakai, Corpse Creek & Désert du Nouveau-Mexique)',
    universe: 'PREDATOR',
    unlockCondition: 'Triompher de l\'escouade d\'éclaireurs de Corpse Creek ou traquer une proie dans le désert',
    summary: 'La confrontation légendaire entre le soldat Navajo Enoch Nakai et un chasseur Yautja psychotique dans le désert brûlant de Corpse Creek au Nouveau-Mexique.',
    body: 'Dans Predator: Big Game (John Arcudi & Evan Dorkin, 1991), le caporal Enoch Nakai, soldat amérindien Navajo stationné dans une base isolée du Nouveau-Mexique, survit au crash d\'un vaisseau Yautja. Le chasseur extraterrestre massacre la garnison militaire et commence une traque implacable à travers les canyons arides de Corpse Creek. Guidé par les traditions de ses ancêtres et une endurance exceptionnelle, Nakai affronte le prédateur dans un duel psychologique et physique brutal au cœur des sables incandescents.',
    content: 'Dans Predator: Big Game (John Arcudi & Evan Dorkin, 1991), le caporal Enoch Nakai, soldat amérindien Navajo stationné dans une base isolée du Nouveau-Mexique, survit au crash d\'un vaisseau Yautja. Le chasseur extraterrestre massacre la garnison militaire et commence une traque implacable à travers les canyons arides de Corpse Creek. Guidé par les traditions de ses ancêtres et une endurance exceptionnelle, Nakai affronte le prédateur dans un duel psychologique et physique brutal au cœur des sables incandescents.',
    details: 'Dossier d\'archive sur l\'incident de Corpse Creek et les tactiques d\'embuscade en milieu désertique aride face à la technologie de camouflage Yautja.',
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_pine_barrens_1993']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives']
  },
  {
    id: 'lore_pred_1718_adolini_1996',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: 1718 (1996 — Capitaine Raphael Adolini, Golden Angel Greyback & le Pistolet à Silex)',
    universe: 'PREDATOR',
    unlockCondition: 'Acquérir le pistolet à silex d\'Adolini ou honorer un pacte de sang avec un Ancien Yautja',
    summary: 'L\'alliance historique en 1718 sur la côte guinéenne entre le pirate Raphael Adolini et le jeune chasseur Golden Angel, futur Elder Greyback de Los Angeles 1997.',
    body: 'Écrit par Henry Gilroy (1996), Predator: 1718 lève le voile sur l\'origine du pistolet à silex gravé « Raphael Adolini 1715 » offert au lieutenant Mike Harrigan. Accosté sur une île de Guinée, le capitaine corsaire Raphael Adolini fait face à une mutinerie sanglante de son équipage. Le Yautja Golden Angel (le jeune Greyback) intervient pour défier le capitaine en duel loyal, mais devant la trahison des mutins, les deux guerriers combattent côte à côte dos à dos. Mortellement blessé par un tir de traître, Adolini remet son arme au prédateur en lui murmurant « Take it ».',
    content: 'Écrit par Henry Gilroy (1996), Predator: 1718 lève le voile sur l\'origine du pistolet à silex gravé « Raphael Adolini 1715 » offert au lieutenant Mike Harrigan. Accosté sur une île de Guinée, le capitaine corsaire Raphael Adolini fait face à une mutinerie sanglante de son équipage. Le Yautja Golden Angel (le jeune Greyback) intervient pour défier le capitaine en duel loyal, mais devant la trahison des mutins, les deux guerriers combattent côte à côte dos à dos. Mortellement blessé par un tir de traître, Adolini remet son arme au prédateur en lui murmurant « Take it ».',
    details: 'Chronique fondatrice du rituel de transmission d\'armes d\'honneur chez les Anciens Yautja et genèse de la Lost Tribe.',
    crossLinks: Object.freeze(['lore_pred_lost_tribe_1997', 'culture-code-de-la-chasse']),
    sourceTier: 'CANON_FILM',
    isOriginal: false,
    sources: ['predator2', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_pred_race_war_1993',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Race War (1993 — Émeute Pénitentiaire de Pine Barrens & Mark Higgins)',
    universe: 'PREDATOR',
    unlockCondition: 'Survivre à un combat confiné en milieu carcéral ou abattre un traqueur sans équipement lourd',
    summary: 'L\'incursion d\'un Yautja impitoyable au pénitencier de haute sécurité de Pine Barrens au milieu d\'une émeute raciale sanglante orchestrée par Mark Higgins.',
    body: 'Dans Predator: Race War (Andrew Vachss & Randy Stradley, 1993), un tueur Yautja cible le pénitencier de haute sécurité de Pine Barrens dans le New Jersey. Alors que les tensions raciales explosent en une émeute mortelle alimentée par le détenu Mark Higgins, le prédateur s\'infiltre dans les blocs cellulaires pour récolter les crânes des condamnés les plus violents et des gardiens corrompus. Higgins s\'associe alors à un inspecteur pour survivre dans le labyrinthe de béton transformé en abattoir hermétique.',
    content: 'Dans Predator: Race War (Andrew Vachss & Randy Stradley, 1993), un tueur Yautja cible le pénitencier de haute sécurité de Pine Barrens dans le New Jersey. Alors que les tensions raciales explosent en une émeute mortelle alimentée par le détenu Mark Higgins, le prédateur s\'infiltre dans les blocs cellulaires pour récolter les crânes des condamnés les plus violents et des gardiens corrompus. Higgins s\'associe alors à un inspecteur pour survivre dans le labyrinthe de béton transformé en abattoir hermétique.',
    details: 'Dossier d\'analyse sur les environnements carcéraux confinés et la sélection de proies criminelles violentes par les Yautja urbains.',
    crossLinks: Object.freeze(['lore_pred_pine_barrens_1993', 'lore_pred_concrete_jungle_1989']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives']
  },
  {
    id: 'lore_pred_hell_hot_water_1997',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Hell & Hot Water (1997 — Fosse Océanique Chilienne, Submersible Deep Sea & Capitaine Plascencia)',
    universe: 'PREDATOR',
    unlockCondition: 'Neutraliser une cible en milieu aquatique sous pression ou analyser la technologie pressurisée Yautja',
    summary: 'Une traque abyssale à des milliers de mètres sous le Pacifique où un équipage de recherche sous-marine chilien affronte un Yautja adapté aux fosses abyssales.',
    body: 'Dans Predator: Hell & Hot Water (Mark Schultz & Gene Colan, 1997), un vaisseau éclaireur Yautja s\'écrase au fond d\'une fosse océanique au large des côtes chiliennes. L\'équipage d\'un submersible de recherche sous-marine avancé commandé par la capitaine Plascencia est envoyé enquêter sur les anomalies thermiques et gravitationnelles. À plusieurs milliers de mètres de profondeur, sous une pression écrasante, ils découvrent que le chasseur a équipé son armure de régulateurs barométriques cryo-hydrodynamiques et commence à traquer les scientifiques dans les coursives inondées.',
    content: 'Dans Predator: Hell & Hot Water (Mark Schultz & Gene Colan, 1997), un vaisseau éclaireur Yautja s\'écrase au fond d\'une fosse océanique au large des côtes chiliennes. L\'équipage d\'un submersible de recherche sous-marine avancé commandé par la capitaine Plascencia est envoyé enquêter sur les anomalies thermiques et gravitationnelles. À plusieurs milliers de mètres de profondeur, sous une pression écrasante, ils découvrent que le chasseur a équipé son armure de régulateurs barométriques cryo-hydrodynamiques et commence à traquer les scientifiques dans les coursives inondées.',
    details: 'Étude de l\'armure de plongée abyssale Yautja et de la résistance physiologique des chasseurs aux pressions barométriques extrêmes.',
    crossLinks: Object.freeze(['technologie-biomasque-optique', 'lore_pred_nemesis_1896']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'predatorArchives']
  },
  {
    id: 'lore_alien_romulus_2024',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Romulus (2024 — Station Renaissance Romulus/Remus, Rain Carradine, Andy & le Rat/Offspring)',
    universe: 'ALIEN',
    unlockCondition: 'Explorer le module Renaissance Romulus ou éliminer une menace hybride au fusil F44AA',
    summary: 'L\'incursion désespérée de jeunes colons de Jackson\'s Star sur la station spatiale de recherche Weyland-Yutani abandonnée Renaissance orbitant LV-410.',
    body: 'Réalisé par Fede Alvarez (2024), Alien: Romulus suit Rain Carradine et son frère synthétique reprogrammé Andy qui s\'infiltrent sur la station délaissée Renaissance (divisée en modules Romulus et Remus) pour dérober des caissons cryogéniques. Ils réveillent sans le savoir des essaims de Facehuggers cryogénisés et la progéniture cauchemardesque née des recherches du défunt officier scientifique Rook sur la « Goutte Noire » (composé Z-01 extrait de Big Chap). L\'hybridation génétique aboutit à l\'émergence terrifiante de The Offspring, fusion biomécanique titanesque entre ADN humain et ingénieur-xénomorphe.',
    content: 'Réalisé par Fede Alvarez (2024), Alien: Romulus suit Rain Carradine et son frère synthétique reprogrammé Andy qui s\'infiltrent sur la station délaissée Renaissance (divisée en modules Romulus et Remus) pour dérober des caissons cryogéniques. Ils réveillent sans le savoir des essaims de Facehuggers cryogénisés et la progéniture cauchemardesque née des recherches du défunt officier scientifique Rook sur la « Goutte Noire » (composé Z-01 extrait de Big Chap). L\'hybridation génétique aboutit à l\'émergence terrifiante de The Offspring, fusion biomécanique titanesque entre ADN humain et ingénieur-xénomorphe.',
    details: 'Dossier d\'analyse sur le complexe orbital Renaissance, la rétro-ingénierie du fluide Z-01 et le protocole d\'urgence du fusil à impulsion F44AA.',
    crossLinks: Object.freeze(['science-cycle-reproduction-xenomorphe', 'lore_alien_isolation_sevastopol_2137']),
    sourceTier: 'CANON_FILM',
    isOriginal: false,
    sources: ['alienRomulus2024', 'alien1979']
  },
  {
    id: 'lore_alien_genocide_1991',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Aliens: Genocide (1991 — Guerre des Ruches Rouge vs Noire sur le Monde Natal, Reine Mère & Xeno-Zip)',
    universe: 'ALIEN',
    unlockCondition: 'Vaincre un guerrier xénomorphe rouge ou récolter de la gelée royale pure pour synthétiser du Xeno-Zip',
    summary: 'La guerre civile biologique totale sur le monde d\'origine des Xénomorphes opposant la ruche noire dominante aux mutants rouges commandés par la Reine Mère.',
    body: 'Dans Aliens: Genocide (Mike Richardson, John Arcudi & Damon Willis, 1991), une expédition corporative financée par le magnat Daniel Grant se rend sur le monde natal des Xénomorphes pour extraire la Gelée Royale nécessaire à la fabrication du Xeno-Zip, un dopant synthétique révolutionnaire. L\'équipe découvre une planète déchirée par une guerre civile intestine cataclysmique : la ruche originelle noire affronte à mort une caste dissidente de Xénomorphes rouges écarlates issue d\'une mutation génétique royale sous l\'égide de la monumentale Reine Mère.',
    content: 'Dans Aliens: Genocide (Mike Richardson, John Arcudi & Damon Willis, 1991), une expédition corporative financée par le magnat Daniel Grant se rend sur le monde natal des Xénomorphes pour extraire la Gelée Royale nécessaire à la fabrication du Xeno-Zip, un dopant synthétique révolutionnaire. L\'équipe découvre une planète déchirée par une guerre civile intestine cataclysmique : la ruche originelle noire affronte à mort une caste dissidente de Xénomorphes rouges écarlates issue d\'une mutation génétique royale sous l\'égide de la monumentale Reine Mère.',
    details: 'Taxonomie comparative des ruches noire et rouge, impact psychotrope de la Gelée Royale et protocole d\'éradication génétique de ruche.',
    crossLinks: Object.freeze(['science-cycle-reproduction-xenomorphe', 'lore_alien_hive_1992']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986']
  },
  {
    id: 'lore_alien_berserker_1995',
    entryType: 'codex',
    category: 'technologie',
    title: 'Aliens: Berserker (1995 — Exosquelette de Combat Lourd Blindé M.A.X., Nemesis & Ellis)',
    universe: 'ALIEN',
    unlockCondition: 'Déployer un blindage anti-acide lourd ou venir à bout d\'une unité d\'assaut M.A.X.',
    summary: 'L\'emploi de combinaisons d\'assaut lourd M.A.X. pilotées par des opérateurs sous cocktails chimiques extrêmes pour purger les stations infestées.',
    body: 'Dans Aliens: Berserker (John Byrne, 1995), les escouades d\'extermination de ruches utilisent des blindés individuels motorisés massifs M.A.X. (Mobile Assault Xo-suit). Piloter cette armure surarmée équipée d\'autocanons lourds et de blindages hermétiques résistant à l\'acide xénomorphe impose un tribut physiologique terrifiant : le pilote Ellis doit être injecté d\'inhibiteurs neurologiques et de stimulants frénétiques pour compenser l\'horreur psychologique de la traque de la reine Nemesis à bord de la station minière DS-949.',
    content: 'Dans Aliens: Berserker (John Byrne, 1995), les escouades d\'extermination de ruches utilisent des blindés individuels motorisés massifs M.A.X. (Mobile Assault Xo-suit). Piloter cette armure surarmée équipée d\'autocanons lourds et de blindages hermétiques résistant à l\'acide xénomorphe impose un tribut physiologique terrifiant : le pilote Ellis doit être injecté d\'inhibiteurs neurologiques et de stimulants frénétiques pour compenser l\'horreur psychologique de la traque de la reine Nemesis à bord de la station minière DS-949.',
    details: 'Fiche technique de l\'exosquelette M.A.X., tolérance barométrique aux jets d\'acide et pharmacologie de combat des unités Berserker.',
    crossLinks: Object.freeze(['technologie-arsenal-plasma-armes-de-chasse', 'lore_alien_defiance_2016']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986']
  },
  {
    id: 'lore_alien_defiance_2016',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Defiance (2016 — Coloniale Zula Hendricks, Androïde Davis 01 & Cuirassé Spatial Europa)',
    universe: 'ALIEN',
    unlockCondition: 'Saboter une cargaison biologique corporative ou triompher d\'une escouade d\'intervention synthétique',
    summary: 'La rébellion clandestine de la Marine coloniale blessée Zula Hendricks et du synthétique Davis 01 contre les complots biologiques de Weyland-Yutani.',
    body: 'Dans Aliens: Defiance (Brian Wood & Tristan Jones, 2016), la Marine Coloniale Zula Hendricks, handicapée par de graves lésions spinales subies au combat, est assignée à bord du cuirassé commercial Europa. Accompagnée d\'une section de synthétiques de combat commandée par l\'unité consciente Davis 01, elle découvre que la corporation Weyland-Yutani détourne des ruches xénomorphes entières pour armer ses divisions militaires privées. Choisissant la désobéissance absolue, Zula et Davis détournent le navire pour éradiquer systématiquement chaque nid xénomorphe avant qu\'il n\'atteigne la Terre.',
    content: 'Dans Aliens: Defiance (Brian Wood & Tristan Jones, 2016), la Marine Coloniale Zula Hendricks, handicapée par de graves lésions spinales subies au combat, est assignée à bord du cuirassé commercial Europa. Accompagnée d\'une section de synthétiques de combat commandée par l\'unité consciente Davis 01, elle découvre que la corporation Weyland-Yutani détourne des ruches xénomorphes entières pour armer ses divisions militaires privées. Choisissant la désobéissance absolue, Zula et Davis détournent le navire pour éradiquer systématiquement chaque nid xénomorphe avant qu\'il n\'atteigne la Terre.',
    details: 'Rapport de dissidence de l\'Europa, étude de l\'exosquelette médical spinal de Zula Hendricks et émancipation de l\'IA Davis 01.',
    crossLinks: Object.freeze(['culture-ordre-special-937', 'lore_alien_isolation_sevastopol_2137']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'alienIsolation2014']
  },
  {
    id: 'lore_avp_three_world_war_2010',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Three World War (2010 — Machiko Noguchi, Clan Tueur Killer Yautja & Xénomorphes Chiens de Guerre)',
    universe: 'AVP',
    unlockCondition: 'Dompter ou neutraliser une meute de xénomorphes asservis par des chaînes barbelées',
    summary: 'La guerre cataclysmique à trois factions menée par Machiko Noguchi et les Colonial Marines contre la faction hérétique des Killer Yautja asservissant des xénomorphes.',
    body: 'Dans Aliens vs. Predator: Three World War (Randy Stradley & Rick Leonardi, 2010), une faction fanatique de renégats Yautja — le Clan Tueur (Killer Clan) — brise tous les codes sacrés de l\'Honneur en domestiquant des Xénomorphes modifiés comme des chiens d\'attaque tenus en laisse. Face à cette hérésie sanglante qui ravage les colonies frontalières, les forces du Corps des Marines Coloniaux s\'associent à nouveau à Machiko Noguchi pour négocier une trêve avec les clans Yautja traditionnels afin de purger conjointement ces parias sans honneur sur la planète Caparis.',
    content: 'Dans Aliens vs. Predator: Three World War (Randy Stradley & Rick Leonardi, 2010), une faction fanatique de renégats Yautja — le Clan Tueur (Killer Clan) — brise tous les codes sacrés de l\'Honneur en domestiquant des Xénomorphes modifiés comme des chiens d\'attaque tenus en laisse. Face à cette hérésie sanglante qui ravage les colonies frontalières, les forces du Corps des Marines Coloniaux s\'associent à nouveau à Machiko Noguchi pour négocier une trêve avec les clans Yautja traditionnels afin de purger conjointement ces parias sans honneur sur la planète Caparis.',
    details: 'Dossier sur les brides neuronales barbelées du Killer Clan et la grande alliance tactique entre clans honorables Yautja et Marines USCM.',
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_war_machiko_ryushi_1995']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'avpPreyOmnibus', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_original_prey_1990',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens vs. Predator: Prey (1990 — Chigusa Corporation sur Ryushi, Dachande Broken Tusk & Initiation)',
    universe: 'AVP',
    unlockCondition: 'Recevoir la marque d\'initiation du clan ou survivre au rite de passage sur Ryushi',
    summary: 'L\'affrontement fondateur de la saga AVP sur la colonie pastorale de Ryushi où le grand chef Dachande Broken Tusk combat aux côtés de Machiko Noguchi.',
    body: 'Roman et comics séminal (Steve Perry, Randy Stradley & Phill Norwood, 1990), Aliens vs. Predator: Prey installe la première colonie d\'élevage de la Chigusa Corporation sur la planète aride de Ryushi. Un vaisseau d\'initiation Yautja y dépose des œufs de xénomorphes pour le baptême du feu de ses jeunes recrues. Lorsque les choses dégénèrent et que les colons sont décimés, le leader du clan Dachande (Broken Tusk) s\'allie à l\'administratrice Machiko Noguchi. Admirant son courage face à la reine xénomorphe, Dachande grave la marque du clan sur le front de Machiko avant de succomber à ses blessures.',
    content: 'Roman et comics séminal (Steve Perry, Randy Stradley & Phill Norwood, 1990), Aliens vs. Predator: Prey installe la première colonie d\'élevage de la Chigusa Corporation sur la planète aride de Ryushi. Un vaisseau d\'initiation Yautja y dépose des œufs de xénomorphes pour le baptême du feu de ses jeunes recrues. Lorsque les choses dégénèrent et que les colons sont décimés, le leader du clan Dachande (Broken Tusk) s\'allie à l\'administratrice Machiko Noguchi. Admirant son courage face à la reine xénomorphe, Dachande grave la marque du clan sur le front de Machiko avant de succomber à ses blessures.',
    details: 'Rapport sociologique sur l\'intégration sans précédent d\'une humaine dans les castes de chasseurs Yautja et rituel de la marque au sang acide.',
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_war_machiko_ryushi_1995']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'avpPreyOmnibus', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_booty_1996',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Booty (1996 — Équipage de Flibuste Spatiale, Pilleurs d\'Épave & Xénomorphes Confinés)',
    universe: 'AVP',
    unlockCondition: 'Récupérer une cargaison d\'œufs xénomorphes dans une épave spatiale ou repousser une incursion de flibustiers',
    summary: 'Une bande de pirates de l\'espace pille un transporteur spatial abandonné sans savoir qu\'un nid xénomorphe y sommeille sous l\'œil d\'un chasseur Yautja en maraude.',
    body: 'Dans Aliens vs. Predator: Booty (Barbara Kesel & Chris Bachalo, 1996), un équipage hétéroclite de flibustiers spatiaux et de contrebandiers prend d\'assaut un cargo stellaire à la dérive dans l\'espoir d\'une prise mirifique. À l\'intérieur des cales sombres, ils découvrent une couveuse clandestine d\'œufs xénomorphes scellée dans des containers dépressurisés. L\'intrusion déclenche l\'éclosion des parasitoïdes, tandis qu\'un rôdeur Yautja tapi dans les poutrelles supérieures utilise les pilleurs indisciplinés comme appâts pour moissonner les guerriers xénomorphes nouveau-nés.',
    content: 'Dans Aliens vs. Predator: Booty (Barbara Kesel & Chris Bachalo, 1996), un équipage hétéroclite de flibustiers spatiaux et de contrebandiers prend d\'assaut un cargo stellaire à la dérive dans l\'espoir d\'une prise mirifique. À l\'intérieur des cales sombres, ils découvrent une couveuse clandestine d\'œufs xénomorphes scellée dans des containers dépressurisés. L\'intrusion déclenche l\'éclosion des parasitoïdes, tandis qu\'un rôdeur Yautja tapi dans les poutrelles supérieures utilise les pilleurs indisciplinés comme appâts pour moissonner les guerriers xénomorphes nouveau-nés.',
    details: 'Dossier d\'incident sur la contrebande d\'ovomorphes dans les routes stellaires extérieures et les opportunités de chasse opportuniste en épave.',
    crossLinks: Object.freeze(['science-cycle-reproduction-xenomorphe', 'lore_avp_eternal_1998']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'avpOriginalComics']
  },
  {
    id: 'lore_avp_life_and_death_2016',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Life and Death (2016 — Monde LV-797 Tartarus, Croiseur de Guerre Ingénieur & Colonial Marines)',
    universe: 'AVP',
    unlockCondition: 'Inspecter la technologie du croiseur Ingénieur de Tartarus ou coordonner un tir d\'appui avec les Marines',
    summary: 'L\'affrontement épique sur LV-797 Tartarus opposant les Marines de l\'Hasdrubal, les clans Yautja d\'Ahab et un pilote Ingénieur déchaîné.',
    body: 'Conclusion spectaculaire du cycle séquentiel Dark Horse (Dan Abnett & Moritat, 2016), Predator: Life and Death et Aliens vs. Predator: Life and Death se déroulent sur le monde hostile LV-797 (Tartarus). Les survivants coloniaux du capitaine Paget et les Marines du transporteur Hasdrubal se retrouvent pris entre une ruche xénomorphe indigène, une meute de chasseurs Yautja menée par le vénérable Ahab et le réveil d\'un colossal pilote Ingénieur aux commandes d\'un croiseur de guerre Mala\'kak. L\'alliance précaire conclue entre humains et Yautja scelle le destin du titan cosmique.',
    content: 'Conclusion spectaculaire du cycle séquentiel Dark Horse (Dan Abnett & Moritat, 2016), Predator: Life and Death et Aliens vs. Predator: Life and Death se déroulent sur le monde hostile LV-797 (Tartarus). Les survivants coloniaux du capitaine Paget et les Marines du transporteur Hasdrubal se retrouvent pris entre une ruche xénomorphe indigène, une meute de chasseurs Yautja menée par le vénérable Ahab et le réveil d\'un colossal pilote Ingénieur aux commandes d\'un croiseur de guerre Mala\'kak. L\'alliance précaire conclue entre humains et Yautja scelle le destin du titan cosmique.',
    details: 'Rapport militaire sur l\'opération combinée de Tartarus, la létalité des armures de combat Ingénieur et la résolution finale de la traque d\'Ahab.',
    crossLinks: Object.freeze(['lore_avp_fire_and_stone_2014', 'technologie-flotte-vaisseaux-mothership-juggernaut']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['prometheus2012', 'avpOriginalComics', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_pred_south_china_sea_2008',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: South China Sea (2008 — Île volcanique des Spratleys, pirates du Pacifique, John Schaefer & tigre sibérien)',
    universe: 'PREDATOR',
    unlockCondition: "Localiser l'épave côtière des pirates des îles Spratleys ou traquer une proie féline dans la canopée volcanique",
    summary: "L'affrontement sauvage sur une île volcanique isolée de la mer de Chine méridionale opposant un Yautja vétéran, l'ex-détective John Schaefer, un commando de pirates et un tigre sibérien échappé.",
    body: "Dans le roman culte Predator: South China Sea (Jeff VanderMeer, 2008), un chasseur Yautja solitaire atterrit sur une île volcanique oubliée des îles Spratleys. L'atoll sert de repaire à un groupe de pirates internationaux surarmés, d'anciens mercenaires et au détective new-yorkais John Schaefer, venu enquêter sur des disparitions en mer. Au cœur d'une jungle étouffante bordée de coulées de lave et de calderas fumantes, le Yautja engage un massacre méthodologique, affrontant des guérilleros, des rebelles khmers et même un tigre sibérien libéré d'une ménagerie clandestine, prouvant que seule la sauvagerie pure dicte la loi du trophée.",
    content: "Dans le roman culte Predator: South China Sea (Jeff VanderMeer, 2008), un chasseur Yautja solitaire atterrit sur une île volcanique oubliée des îles Spratleys. L'atoll sert de repaire à un groupe de pirates internationaux surarmés, d'anciens mercenaires et au détective new-yorkais John Schaefer, venu enquêter sur des disparitions en mer. Au cœur d'une jungle étouffante bordée de coulées de lave et de calderas fumantes, le Yautja engage un massacre méthodologique, affrontant des guérilleros, des rebelles khmers et même un tigre sibérien libéré d'une ménagerie clandestine, prouvant que seule la sauvagerie pure dicte la loi du trophée.",
    details: "Cartographie tactique de l'île volcanique des Spratleys, confrontation martiale inter-espèces avec les carnivores de la jungle et rapport d'intervention de John Schaefer.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_predator_dark_river_1996']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator2', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_pred_forever_midnight_2006',
    entryType: 'codex',
    category: 'biologie',
    title: "Predator: Forever Midnight (2006 — Monde volcanique Bolder'ji, Castaneda & la glande de mise à mort Kill-Gland)",
    universe: 'PREDATOR',
    unlockCondition: "Analyser la neurochimie Yautja lors d'une frénésie de combat ou triompher d'une meute de mercenaires sur Bolder'ji",
    summary: "L'expédition minière sur la planète volcanique Bolder'ji et l'étude biologique de la Kill-Gland, un organe endocrinien stimulant la transe meurtrière des Yautja.",
    body: "Dans le roman Predator: Forever Midnight (John Shirley, 2006), la colonie humaine de Castaneda sur le monde aride et volcanique de Bolder'ji devient la réserve de chasse d'une meute de Yautja de la caste Hish-qu-Ten. Les colons et scientifiques découvrent les secrets anatomiques de leurs bourreaux : la 'Kill-Gland', une glande endocrine située près du tronc cérébral qui sécrète des hormones provoquant un état de frénésie hyper-agressive incontrôlable lors des mises à mort, transformant le prédateur en machine de guerre insensible à la douleur mais vulnérable aux impulsions chaotiques.",
    content: "Dans le roman Predator: Forever Midnight (John Shirley, 2006), la colonie humaine de Castaneda sur le monde aride et volcanique de Bolder'ji devient la réserve de chasse d'une meute de Yautja de la caste Hish-qu-Ten. Les colons et scientifiques découvrent les secrets anatomiques de leurs bourreaux : la 'Kill-Gland', une glande endocrine située près du tronc cérébral qui sécrète des hormones provoquant un état de frénésie hyper-agressive incontrôlable lors des mises à mort, transformant le prédateur en machine de guerre insensible à la douleur mais vulnérable aux impulsions chaotiques.",
    details: "Physiologie comparée de la Kill-Gland, protocole de survie face aux accès de frénésie Yautja et tactiques de guérilla dans les fumerolles de Bolder'ji.",
    crossLinks: Object.freeze(['technologie-biomasque', 'culture-code-de-la-chasse']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predators2010', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_pred_flesh_blood_2007',
    entryType: 'codex',
    category: 'culture',
    title: "Predator: Flesh and Blood (2007 — Système d'Andrapura, clan Carrow, guerre civile & duel rituel)",
    universe: 'PREDATOR',
    unlockCondition: "Intervenir dans une vendetta dynastique ou remporter un duel d'honneur sous les règles du clan Carrow",
    summary: "La querelle de succession sanglante au sein de la dynastie criminelle des Carrow sur la planète Andrapura, transformée en terrain d'entraînement rituel pour deux chasseurs Yautja rivaux.",
    body: "Dans le roman Predator: Flesh and Blood (Michael Jan Friedman, 2007), la planète Andrapura est le théâtre d'une guerre de succession féroce entre les héritiers de la dynastie marchande Carrow. Tandis que les mercenaires humains s'entredéchirent dans les domaines fortifiés et les forêts subtropicales, deux guerriers Yautja observent le carnage pour parfaire leur initiation. Voyant dans cette vendetta humaine un miroir de leurs propres querelles claniques, les chasseurs transforment le conflit civil en épreuve d'arbitrage mortelle où chaque trahison politique est sanctionnée par une exécution chirurgicale.",
    content: "Dans le roman Predator: Flesh and Blood (Michael Jan Friedman, 2007), la planète Andrapura est le théâtre d'une guerre de succession féroce entre les héritiers de la dynastie marchande Carrow. Tandis que les mercenaires humains s'entredéchirent dans les domaines fortifiés et les forêts subtropicales, deux guerriers Yautja observent le carnage pour parfaire leur initiation. Voyant dans cette vendetta humaine un miroir de leurs propres querelles claniques, les chasseurs transforment le conflit civil en épreuve d'arbitrage mortelle où chaque trahison politique est sanctionnée par une exécution chirurgicale.",
    details: "Doctrine des vendettas familiales d'Andrapura, protocole d'arbitrage rituel Yautja en zone de guerre civile et trophées dynastiques.",
    crossLinks: Object.freeze(['culture-hierarchie-rangs-clans-yautja', 'culture-code-de-la-chasse']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator2', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_pred_if_it_bleeds_2017',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: If It Bleeds (2017 — Guerre de Sécession 1863, Devil Dogs & combats dans les marais)',
    universe: 'PREDATOR',
    unlockCondition: "Survivre à une embuscade dans les bayous ou repousser une charge d'infanterie d'époque",
    summary: "Les chroniques anthologiques de chasses historiques à travers les siècles, notamment la traque d'un Yautja dans les marécages de Virginie en pleine guerre civile américaine.",
    body: "L'anthologie officielle Predator: If It Bleeds (Bryan Thomas Schmidt, 2017) regroupe seize récits couvrant plusieurs siècles de confrontation entre humains et Yautja. Dans le récit marquant 'Devil Dogs' de Tim Lebbon, un groupe de soldats de l'Union et de confédérés blessés se retrouve pris au piège dans les marais de Virginie en 1863. Harcelés par un prédateur silencieux utilisant la brume des marécages et les arbres moussus pour décapiter les sentinelles, les belligérants doivent enterrer leurs allégeances fratricides pour opposer une résistance désespérée à un chasseur venu moissonner le sang du champ de bataille.",
    content: "L'anthologie officielle Predator: If It Bleeds (Bryan Thomas Schmidt, 2017) regroupe seize récits couvrant plusieurs siècles de confrontation entre humains et Yautja. Dans le récit marquant 'Devil Dogs' de Tim Lebbon, un groupe de soldats de l'Union et de confédérés blessés se retrouve pris au piège dans les marais de Virginie en 1863. Harcelés par un prédateur silencieux utilisant la brume des marécages et les arbres moussus pour décapiter les sentinelles, les belligérants doivent enterrer leurs allégeances fratricides pour opposer une résistance désespérée à un chasseur venu moissonner le sang du champ de bataille.",
    details: "Chronique historique des chasses au XIXe siècle, analyse balistique des mousquets et sabres de cavalerie face au biomarqueur Yautja, et écologie des bayous.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_predator_nemesis_1896']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'prey2022', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_alien_stronghold_jeri_1994',
    entryType: 'codex',
    category: 'technologie',
    title: 'Aliens: Stronghold (1994 — Dr. Caspar Ernst, synthétique infiltrateur Jeri & droïdes sentinelles)',
    universe: 'ALIEN',
    unlockCondition: "Infiltrer le laboratoire du Dr Ernst ou pirater le châssis d'un androïde xénoform",
    summary: "Les expériences de clonage clandestines du Dr Caspar Ernst sur une forteresse spatiale isolée et la création de Jeri, un androïde sous exosquelette xénomorphe doté d'une conscience facétieuse.",
    body: "Dans Aliens: Stronghold (John Arcudi & Doug Mahnke, 1994), le biologiste renégat Dr Caspar Ernst mène des expériences génétiques extrêmes dans la forteresse spatiale de Maboushe. Pour gérer et tromper les ruches artificielles qu'il élève, il conçoit Jeri, un androïde d'infiltration cybernétique recouvert d'un tégument xénomorphe parfait mais programmé avec une psyché humaine impertinente, un penchant pour les cigares et un disrupteur EMP dissimulé. Protégé par des droïdes sentinelles surarmés, le complexe bascule dans le chaos lorsque les spécimens originaux réalisent la supercherie cybernétique.",
    content: "Dans Aliens: Stronghold (John Arcudi & Doug Mahnke, 1994), le biologiste renégat Dr Caspar Ernst mène des expériences génétiques extrêmes dans la forteresse spatiale de Maboushe. Pour gérer et tromper les ruches artificielles qu'il élève, il conçoit Jeri, un androïde d'infiltration cybernétique recouvert d'un tégument xénomorphe parfait mais programmé avec une psyché humaine impertinente, un penchant pour les cigares et un disrupteur EMP dissimulé. Protégé par des droïdes sentinelles surarmés, le complexe bascule dans le chaos lorsque les spécimens originaux réalisent la supercherie cybernétique.",
    details: "Spécifications techniques du synthétique Jeri, architecture défensive du complexe Ernst et phéromones de leurre pour ruche.",
    crossLinks: Object.freeze(['science-generations-synthetiques-androides', 'lore_alien_berserker_1995']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986']
  },
  {
    id: 'lore_alien_music_spears_1996',
    entryType: 'codex',
    category: 'culture',
    title: 'Aliens: Music of the Spears (1996 — Compositeur Damon Henderson, symphonie bio-acoustique du cri Xéno & club de New York)',
    universe: 'ALIEN',
    unlockCondition: "Capturer les signaux acoustiques d'un guerrier xénomorphe ou neutraliser un drone musicalisé",
    summary: "L'obsession macabre d'un compositeur d'avant-garde new-yorkais capturant et torturant un spécimen xénomorphe pour enregistrer ses stridulations et créer la symphonie ultime.",
    body: "Dans Aliens: Music of the Spears (Chet Williamson, 1996), la mégalopole de New York au XXIIe siècle est subjuguée par les expérimentations sonores extrêmes. Le compositeur déchu Damon Henderson, sponsorisé par un cartel médiatique véreux, acquiert illégalement un guerrier xénomorphe captif et le soumet à des stimuli sonores pour enregistrer ses cris de terreur et de rage. Ces fréquences bio-acoustiques traumatisantes, diffusées lors d'un concert géant dans un club branché de Manhattan, déclenchent des crises d'hystérie collective et attirent des sympathies neurales néfastes avant que la créature ne brise son caisson de confinement acoustique.",
    content: "Dans Aliens: Music of the Spears (Chet Williamson, 1996), la mégalopole de New York au XXIIe siècle est subjuguée par les expérimentations sonores extrêmes. Le compositeur déchu Damon Henderson, sponsorisé par un cartel médiatique véreux, acquiert illégalement un guerrier xénomorphe captif et le soumet à des stimuli sonores pour enregistrer ses cris de terreur et de rage. Ces fréquences bio-acoustiques traumatisantes, diffusées lors d'un concert géant dans un club branché de Manhattan, déclenchent des crises d'hystérie collective et attirent des sympathies neurales néfastes avant que la créature ne brise son caisson de confinement acoustique.",
    details: "Spectrogramme des vocalisations XX121, analyse neuro-acoustique des fréquences de stridulation et protocole d'isolation phonique haute sécurité.",
    crossLinks: Object.freeze(['science-pathogene-noir-a03959x', 'culture-ordre-special-937-weyland-yutani']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986']
  },
  {
    id: 'lore_alien_sea_of_sorrows_2014',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Alien: Sea of Sorrows (2014 — LV-178 New Galveston, mines de trimonite profondes, descendant Decker & lien télépathique)',
    universe: 'ALIEN',
    unlockCondition: "Explorer les puits miniers de trimonite sous la surface de LV-178 ou survivre à l'attaque d'une reine millénaire",
    summary: "L'excavation des mines de trimonite sur la planète toxique LV-178 réveillant une cité alien enfouie et la connexion neurale ancestrale d'Alan Decker avec l'esprit de la Ruche.",
    body: "Dans le roman canonique Alien: Sea of Sorrows (James A. Moore, 2014), la colonie minière de New Galveston sur la planète désolée LV-178 fore les profondeurs pour extraire la trimonite, un minéral précieux. Les travaux percent le dôme d'une immense nécropole extraterrestre abritant une ruche xénomorphe en stase depuis des millénaires. La Weyland-Yutani réquisitionne Alan Decker, descendant lointain d'Ellen Ripley doté d'une sensibilité télépathique héréditaire au champ neural des créatures. La Ruche, reconnaissant l'odeur génétique de son ennemie jurée, déchaîne une vengeance frénétique dans les boyaux souterrains.",
    content: "Dans le roman canonique Alien: Sea of Sorrows (James A. Moore, 2014), la colonie minière de New Galveston sur la planète désolée LV-178 fore les profondeurs pour extraire la trimonite, un minéral précieux. Les travaux percent le dôme d'une immense nécropole extraterrestre abritant une ruche xénomorphe en stase depuis des millénaires. La Weyland-Yutani réquisitionne Alan Decker, descendant lointain d'Ellen Ripley doté d'une sensibilité télépathique héréditaire au champ neural des créatures. La Ruche, reconnaissant l'odeur génétique de son ennemie jurée, déchaîne une vengeance frénétique dans les boyaux souterrains.",
    details: "Topographie des galeries de trimonite de LV-178, étude du spectre de résonance psionique d'Alan Decker et comportement des ruches fossiles en cryptobiose.",
    crossLinks: Object.freeze(['culture-ordre-special-937-weyland-yutani', 'lore_alien_stronghold_jeri_1994']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alien1979', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_alien_cold_forge_marsalis_2018',
    entryType: 'codex',
    category: 'xenomorphes',
    title: 'Alien: The Cold Forge (2018 — Station RB-323, Dr. Blue Marsalis, synthétique Marcus & souche Plagiarus Snatcher)',
    universe: 'ALIEN',
    unlockCondition: "Isoler un échantillon de la souche Plagiarus ou neutraliser un drone synthétique de recherche RB-323",
    summary: "La station spatiale secrète RB-323 The Cold Forge où le Dr Blue Marsalis manipule la souche parasitaire Plagiarus praepotens via l'androïde téléguidé Marcus.",
    body: "Dans le chef-d'œuvre de SF horrifique Alien: The Cold Forge (Alex White, 2018), la station de recherche spatiale isolée RB-323, exploitée par Weyland-Yutani, étudie la variabilité génétique de l'organisme XX121. Atteinte d'une maladie neurodégénérative incurable, la chercheuse brillante Blue Marsalis pilote à distance un corps synthétique nommé Marcus pour manipuler la souche hautement adaptable 'Plagiarus praepotens'. Lors d'un audit corporatif impitoyable mené par Dorian Sudler, la rupture de confinement libère des Facehuggers modifiés capables de féconder des hôtes non viables, transformant le complexe spatial en un abattoir cryogénique.",
    content: "Dans le chef-d'œuvre de SF horrifique Alien: The Cold Forge (Alex White, 2018), la station de recherche spatiale isolée RB-323, exploitée par Weyland-Yutani, étudie la variabilité génétique de l'organisme XX121. Atteinte d'une maladie neurodégénérative incurable, la chercheuse brillante Blue Marsalis pilote à distance un corps synthétique nommé Marcus pour manipuler la souche hautement adaptable 'Plagiarus praepotens'. Lors d'un audit corporatif impitoyable mené par Dorian Sudler, la rupture de confinement libère des Facehuggers modifiés capables de féconder des hôtes non viables, transformant le complexe spatial en un abattoir cryogénique.",
    details: "Fiche virologique de la souche Plagiarus praepotens, architecture télémétrique de l'unité synthétique Marcus et protocoles de dépressurisation d'urgence de la station RB-323.",
    crossLinks: Object.freeze(['science-pathogene-noir-a03959x', 'science-generations-synthetiques-androides']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alienRomulus2024', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_duel_ryushi_1995',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens vs. Predator: Duel (1995 — Frégate de sauvetage USS Ryushi, Yautja blessé & gestation Predalien dans les cales)',
    universe: 'AVP',
    unlockCondition: "Nettoyer les ponts inférieurs de la frégate Ryushi ou terrasser une couvée Predalien dans les cales d'arrimage",
    summary: "La mission de secours de l'USS Ryushi suite aux événements de Prey, découvrant le cadavre d'un chasseur Yautja fécondé et la naissance d'un premier Predalien à bord du croiseur spatial.",
    body: "Dans le comics fondateur Aliens vs. Predator: Duel (Randy Stradley & Javier Saltares, 1995), une section de Marines Coloniaux est envoyée sur Ryushi pour enquêter sur la destruction de la colonie Chigusa. Dans l'épave du transporteur Yautja, ils découvrent le corps sans vie d'un grand chasseur orné d'une poitrine perforée. Ramenant les dépouilles et des containers d'analyse à bord de la frégate de sauvetage USS Ryushi, l'équipage réalise trop tard qu'un spécimen hybride — un Predalien aux mandibules barbelées et à la crête blindée — a émergé dans les cales de fret, massacrant les troupes en exploitant les conduits de ventilation.",
    content: "Dans le comics fondateur Aliens vs. Predator: Duel (Randy Stradley & Javier Saltares, 1995), une section de Marines Coloniaux est envoyée sur Ryushi pour enquêter sur la destruction de la colonie Chigusa. Dans l'épave du transporteur Yautja, ils découvrent le corps sans vie d'un grand chasseur orné d'une poitrine perforée. Ramenant les dépouilles et des containers d'analyse à bord de la frégate de sauvetage USS Ryushi, l'équipage réalise trop tard qu'un spécimen hybride — un Predalien aux mandibules barbelées et à la crête blindée — a émergé dans les cales de fret, massacrant les troupes en exploitant les conduits de ventilation.",
    details: "Journal de bord tactique de l'USS Ryushi, première autopsie militaire d'un embryon Predalien et procédures de décompression des ponts cargo.",
    crossLinks: Object.freeze(['lore_avp_original_prey_1990', 'lore_avp_three_world_war_2010']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'avpPreyOmnibus', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_blood_time_1994',
    entryType: 'codex',
    category: 'culture',
    title: "Aliens vs. Predator: Blood Time (1994 — Deux jeunes frères Yautja en compétition d'initiation sur une jungle vierge)",
    universe: 'AVP',
    unlockCondition: "Accomplir un parcours de chasse initiatique ou surpasser le score d'honneur d'un rival de clan",
    summary: "Le rituel d'initiation impitoyable de deux jeunes frères de sang Yautja débarqués sur un monde sauvage pour marquer leur premier xénomorphe sous l'œil d'un tuteur intransigeant.",
    body: "Dans le récit marquant Aliens vs. Predator: Blood Time (Randy Stradley & Phill Norwood, 1994), deux frères de portée Yautja subissent l'épreuve du sang sur un monde sauvage luxuriant. Guidés par un mentor borgne vétéran, les deux novices rivalisent pour traquer et occire un drone xénomorphe. La rivalité fraternelle bascule lorsque l'un des jeunes chasseurs, aveuglé par l'orgueil, viole le code d'honneur en précipitant son frère dans une fosse acide pour s'attribuer le trophée. L'Ancien intervient immédiatement pour exécuter sur-le-champ le traître indigne, rappelant que la gloire sans honneur équivaut à la mort.",
    content: "Dans le récit marquant Aliens vs. Predator: Blood Time (Randy Stradley & Phill Norwood, 1994), deux frères de portée Yautja subissent l'épreuve du sang sur un monde sauvage luxuriant. Guidés par un mentor borgne vétéran, les deux novices rivalisent pour traquer et occire un drone xénomorphe. La rivalité fraternelle bascule lorsque l'un des jeunes chasseurs, aveuglé par l'orgueil, viole le code d'honneur en précipitant son frère dans une fosse acide pour s'attribuer le trophée. L'Ancien intervient immédiatement pour exécuter sur-le-champ le traître indigne, rappelant que la gloire sans honneur équivaut à la mort.",
    details: "Code pénal clanique sur les fratricides d'initiation, protocole de marquage facial au sang acide et jurisprudence des Arbitres Anciens.",
    crossLinks: Object.freeze(['culture-hierarchie-rangs-clans-yautja', 'premiere-chasse-progression']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'avpPreyOmnibus', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_the_web_1999',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens vs. Predator: The Web (1999 — Colonie minière orbitale, catapultes magnétiques industrielles vs meute de chasse)',
    universe: 'AVP',
    unlockCondition: "Utiliser une catapulte magnétique pour propulser un projectile lourd ou purger une station en apesanteur",
    summary: "Le siège d'un chantier naval minier orbital où ouvriers sidérurgistes et Yautja s'affrontent au milieu d'échafaudages magnétiques géants et de proliférations xénomorphes.",
    body: "Dans Aliens vs. Predator: The Web (Ray Bradbury & Peter Bagge / Dark Horse, 1999), une gigantesque structure orbitale de construction spatiale surnommée 'The Web' sert de fonderie lourde pour les coques de croiseurs. Une incursion de chasseurs Yautja coïncide avec une fuite biologique d'ovomorphes dans les coursives à gravité variable. Les ouvriers et monteurs sidérurgiques utilisent leurs outils industriels — pistolets à rivets magnétiques lourds et catapultes de poutrelles — pour monter des embuscades de fortune contre les guerriers Yautja et les xénomorphes accrochés aux filins d'arrimage.",
    content: "Dans Aliens vs. Predator: The Web (Ray Bradbury & Peter Bagge / Dark Horse, 1999), une gigantesque structure orbitale de construction spatiale surnommée 'The Web' sert de fonderie lourde pour les coques de croiseurs. Une incursion de chasseurs Yautja coïncide avec une fuite biologique d'ovomorphes dans les coursives à gravité variable. Les ouvriers et monteurs sidérurgiques utilisent leurs outils industriels — pistolets à rivets magnétiques lourds et catapultes de poutrelles — pour monter des embuscades de fortune contre les guerriers Yautja et les xénomorphes accrochés aux filins d'arrimage.",
    details: "Architecture orbitale de la station The Web, balistique des riveteuses magnétiques sous vide et tactiques de saut tridimensionnel en microgravité.",
    crossLinks: Object.freeze(['technologie-flotte-vaisseaux-mothership-juggernaut', 'technologie-arsenal-colonial-marines-uscm']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'comicsDarkHorse1989']
  },
  {
    id: 'lore_avp_hunting_trophy_2022',
    entryType: 'codex',
    category: 'culture',
    title: 'AVP: Ultimate Prey (2022 — Chasses interdimensionnelles et duels d\'honneur des Anciens Yautja)',
    universe: 'AVP',
    unlockCondition: "Débloquer un trophée d'honneur de rang Ancien ou remporter un duel à l'arme blanche sans armure",
    summary: "L'anthologie officielle de récits de chasse ultime opposant les plus grands champions Yautja à des proies d'exception à travers les frontières du temps et de l'espace.",
    body: "Parue sous la direction de Jonathan Maberry et Bryan Thomas Schmidt (Titan Books, 2022), l'anthologie officielle Aliens vs. Predators: Ultimate Prey rassemble les exploits des plus grands chasseurs de l'histoire du clan. Des samouraïs du Japon féodal aux commandos de l'USCM sur des lunes interdites, chaque chronique décortique la psychologie de l'adversaire et les épreuves de force titanesques nécessaires pour décrocher un trophée digne de figurer dans la grande salle d'armes des Anciens sur Yautja Prime, attestant que la valeur de la proie définit la grandeur immortelle du chasseur.",
    content: "Parue sous la direction de Jonathan Maberry et Bryan Thomas Schmidt (Titan Books, 2022), l'anthologie officielle Aliens vs. Predators: Ultimate Prey rassemble les exploits des plus grands chasseurs de l'histoire du clan. Des samouraïs du Japon féodal aux commandos de l'USCM sur des lunes interdites, chaque chronique décortique la psychologie de l'adversaire et les épreuves de force titanesques nécessaires pour décrocher un trophée digne de figurer dans la grande salle d'armes des Anciens sur Yautja Prime, attestant que la valeur de la proie définit la grandeur immortelle du chasseur.",
    details: "Codification des trophées suprêmes par le Conseil des Anciens, critères d'admission au Panthéon des Maîtres Chasseurs et récits de duels interstellaires.",
    crossLinks: Object.freeze(['culture-hierarchie-rangs-clans-yautja', 'culture-code-de-la-chasse']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpPreyOmnibus', 'predatorArchives', 'aliens1986']
  },
  {
    id: 'lore_pred_hunters_ii_2018',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Hunters II (2018 — Montagnes d\'Afghanistan, Tyler Swain, escouade clandestine & bunkers souterrains)',
    universe: 'PREDATOR',
    unlockCondition: "Éliminer une escouade de mercenaires Stargazer retranchée dans un complexe souterrain ou survivre dans les grottes d'altitude",
    summary: "L'opération clandestine de l'équipe de Tyler Swain dans les montagnes afghanes, confrontée à un chasseur Yautja au milieu de bunkers soviétiques et de grottes glacées.",
    body: "Dans Predator: Hunters II (Chris Warner & Agustin Padilla / Dark Horse, 2018), l'équipe clandestine de Tyler Swain — formée de survivants d'attaques Yautja — traque un nouveau prédateur localisé dans les massifs montagneux d'Afghanistan. Au cœur de bunkers fortifiés de l'ère soviétique et d'un dédale de grottes glacées, les chasseurs humains découvrent que le prédateur utilise les températures négatives et les boyaux étroits pour tendre des embuscades sanglantes, forçant les mercenaires à affronter à la fois le froid polaire et la technologie de camouflage Yautja.",
    content: "Dans Predator: Hunters II (Chris Warner & Agustin Padilla / Dark Horse, 2018), l'équipe clandestine de Tyler Swain — formée de survivants d'attaques Yautja — traque un nouveau prédateur localisé dans les massifs montagneux d'Afghanistan. Au cœur de bunkers fortifiés de l'ère soviétique et d'un dédale de grottes glacées, les chasseurs humains découvrent que le prédateur utilise les températures négatives et les boyaux étroits pour tendre des embuscades sanglantes, forçant les mercenaires à affronter à la fois le froid polaire et la technologie de camouflage Yautja.",
    details: "Analyse balistique des fusils anti-matériel dans les cavernes afghanes, cartographie des bunkers soviétiques occupés par Stargazer et tactiques Yautja par grand froid.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_predator_hunters_2017']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'thePredator2018', 'comicsDarkHorse1989'],
    canonicalPeriod: '2018',
    tags: Object.freeze(['afghanistan', 'hunters', 'stargazer', 'bunkers', 'montagnes']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_hunters_iii_2020',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Hunters III (2020 — Jungle d\'Amérique Centrale, Cartel de drogue, ruines précolombiennes & sanctuaire Yautja)',
    universe: 'PREDATOR',
    unlockCondition: "Neutraliser un chef de cartel dans un cénote sacré maya ou désactiver les pièges hydrographiques d'un sanctuaire ancestral",
    summary: "La traque au cœur de la jungle guatémaltèque où l'équipe Hunters affronte les tueurs d'un cartel et un Yautja ancestral protégeant un sanctuaire maya truffé de pièges.",
    body: "Dans Predator: Hunters III (Chris Warner & Brian Thies / Dark Horse, 2020), la piste d'un équipement Yautja ancestral conduit les survivants de Swain dans les forêts denses d'Amérique Centrale. Un cartel de narcotrafiquants surarmé a installé sa base arrière au-dessus d'un cénote sacrificiel maya abritant un sanctuaire de chasse Yautja vieux de plusieurs siècles. Pris en étau entre les tueurs à gages du cartel et un prédateur déterminé à protéger la sépulture et l'arsenal de ses ancêtres, l'affrontement tourne au jeu de massacre hydrographique.",
    content: "Dans Predator: Hunters III (Chris Warner & Brian Thies / Dark Horse, 2020), la piste d'un équipement Yautja ancestral conduit les survivants de Swain dans les forêts denses d'Amérique Centrale. Un cartel de narcotrafiquants surarmé a installé sa base arrière au-dessus d'un cénote sacrificiel maya abritant un sanctuaire de chasse Yautja vieux de plusieurs siècles. Pris en étau entre les tueurs à gages du cartel et un prédateur déterminé à protéger la sépulture et l'arsenal de ses ancêtres, l'affrontement tourne au jeu de massacre hydrographique.",
    details: "Réseau hydrologique des cénotes du Guatemala, tactiques de guérilla narco en milieu tropical et architecture des sanctuaires ancestraux Yautja.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_hunters_ii_2018']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'comicsDarkHorse1989'],
    canonicalPeriod: '2020',
    tags: Object.freeze(['guatemala', 'cartel', 'cenote', 'maya', 'sanctuaire']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_eyes_of_the_demon_2022',
    entryType: 'codex',
    category: 'culture',
    title: 'Predator: Eyes of the Demon (2022 — Guerriers samouraïs Sengoku, raids vikings & tranchées de 1917)',
    universe: 'PREDATOR',
    unlockCondition: "Remporter un duel rituel à la lame face à un guerrier d'époque ou survivre au bombardement d'artillerie d'un no man's land",
    summary: "L'anthologie officielle Titan Books explorant les chasses Yautja à travers les âges : duels de samouraïs à l'ère Sengoku, raids de berserkers vikings et traque dans la boue de 1917.",
    body: "Sous la direction de Bryan Thomas Schmidt (Titan Books, 2022), l'anthologie Predator: Eyes of the Demon compile quinze récits canoniques illustrant la fascination millénaire des Yautja pour les guerriers d'élite humains. Des duels d'honneur au katana sous le shogunat Sengoku aux affrontements sanglants entre drakkars vikings et démons invisibles dans les fjords, jusqu'au carnage d'un chasseur opérant dans les tranchées de la Somme en 1917, ce recueil codifie la sélection des proies selon leur valeur martiale brute.",
    content: "Sous la direction de Bryan Thomas Schmidt (Titan Books, 2022), l'anthologie Predator: Eyes of the Demon compile quinze récits canoniques illustrant la fascination millénaire des Yautja pour les guerriers d'élite humains. Des duels d'honneur au katana sous le shogunat Sengoku aux affrontements sanglants entre drakkars vikings et démons invisibles dans les fjords, jusqu'au carnage d'un chasseur opérant dans les tranchées de la Somme en 1917, ce recueil codifie la sélection des proies selon leur valeur martiale brute.",
    details: "Analyse comparée des lames de katana forge acier face aux alliages Yautja, tactiques de siège viking et survie aux gaz asphyxiants de 1917.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_if_it_bleeds_2017']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'prey2022', 'comicsDarkHorse1989'],
    canonicalPeriod: 'Multi-époques (Ère Sengoku, IXe siècle, 1917)',
    tags: Object.freeze(['anthologie', 'samourai', 'viking', 'tranchees1917', 'titanbooks']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_the_last_hunt_2023',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: The Last Hunt (2023 — Marvel Comics, Theta Berwick, traque trans-stellaire & cryogénie Yautja)',
    universe: 'PREDATOR',
    unlockCondition: "Survivre au dégel d'une réserve cryogénique trans-stellaire ou abattre un maître chasseur à bord d'un vaisseau-ruche Yautja",
    summary: "La quête vengeresse interstellaire de Theta Berwick traquant méthodiquement les Yautja à travers les quadrants galactiques jusqu'au vaisseau de préservation cryogénique.",
    body: "Dans la saga Marvel Comics orchestrée par Ed Brisson (2023), Theta Berwick poursuit sa croisade sanglante contre l'espèce Yautja après le massacre de sa famille. Sillonnant l'espace lointain à bord de son vaisseau de chasse reconfiguré, elle découvre une station de stase cryogénique où les prédateurs conservent des champions de centaines d'espèces extraterrestres congelés pour des chasses futures. Theta infiltre le vaisseau-ruche, affrontant des guerriers d'élite et libérant des proies captives pour semer un chaos sans précédent.",
    content: "Dans la saga Marvel Comics orchestrée par Ed Brisson (2023), Theta Berwick poursuit sa croisade sanglante contre l'espèce Yautja après le massacre de sa famille. Sillonnant l'espace lointain à bord de son vaisseau de chasse reconfiguré, elle découvre une station de stase cryogénique où les prédateurs conservent des champions de centaines d'espèces extraterrestres congelés pour des chasses futures. Theta infiltre le vaisseau-ruche, affrontant des guerriers d'élite et libérant des proies captives pour semer un chaos sans précédent.",
    details: "Technologies de conservation cryogénique des vaisseaux Yautja, profil tactique de Theta Berwick et arsenal de survie adapté.",
    crossLinks: Object.freeze(['technologie-flotte-vaisseaux-mothership-juggernaut', 'culture-code-de-la-chasse']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'thePredator2018'],
    canonicalPeriod: '2056',
    tags: Object.freeze(['marvel', 'theta_berwick', 'cryogenie', 'vaisseau_ruche', 'croisade']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_berserker_max_1995',
    entryType: 'codex',
    category: 'technologie',
    title: 'Aliens: Berserker / Frenzy (1995 — Exosquelette lourd M.A.X., station Nemesis & neuro-drogue berserker)',
    universe: 'ALIEN',
    unlockCondition: "Piloter une armure assistée M.A.X. jusqu'à saturation thermique ou repousser une nuée sous perfusion neuro-stimulante",
    summary: "Le déploiement de l'exosquelette de combat Mobile Assault X-Skelly (M.A.X.) sur la station minière Nemesis par une escouade suicide sous neuro-drogues pour éradiquer une ruche.",
    body: "Dans Aliens: Berserker (John Wagner & Paul Mendoza / Dark Horse, 1995), une équipe de repris de justice et de soldats condamnés est injectée de cocktails neuro-stimulants ultra-agressifs pour piloter les combinaisons d'assaut blindées M.A.X. (Mobile Assault X-Skelly). Envoyée sur la station Nemesis envahie par un essaim xénomorphe colossal, cette escouade suicide déchaîne des canons rotatifs à plasma et des griffes hydrauliques dans un état de transe berserker dévastatrice, où l'espérance de vie du pilote ne dépasse pas quelques heures.",
    content: "Dans Aliens: Berserker (John Wagner & Paul Mendoza / Dark Horse, 1995), une équipe de repris de justice et de soldats condamnés est injectée de cocktails neuro-stimulants ultra-agressifs pour piloter les combinaisons d'assaut blindées M.A.X. (Mobile Assault X-Skelly). Envoyée sur la station Nemesis envahie par un essaim xénomorphe colossal, cette escouade suicide déchaîne des canons rotatifs à plasma et des griffes hydrauliques dans un état de transe berserker dévastatrice, où l'espérance de vie du pilote ne dépasse pas quelques heures.",
    details: "Spécifications de blindage de l'exosquelette M.A.X., formule biochimique de la neuro-drogue Berserker et protocole de purge Nemesis.",
    crossLinks: Object.freeze(['technologie-arsenal-colonial-marines-uscm', 'lore_alien_stronghold_jeri_1994']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986'],
    canonicalPeriod: '2195',
    tags: Object.freeze(['berserker', 'max', 'exosquelette', 'nemesis', 'neurodrogue']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_havoc_hive_1997',
    entryType: 'codex',
    category: 'biologie',
    title: 'Aliens: Havoc (1997 — Cauchemars télépathiques, résonance synaptique de la Ruche & folie collective)',
    universe: 'ALIEN',
    unlockCondition: "Résister à la distorsion synaptique d'une reine ou décrypter le signal télépathique de la ruche dans les banques mémorielles d'un androïde",
    summary: "L'étude des ondes psychiques et des résonances synaptiques émises par les Reines Xénomorphes provoquant des cauchemars collectifs et la folie des équipages.",
    body: "Publié chez Dark Horse Comics en 1997 sous la houlette de Mark Schultz, Aliens: Havoc documente les effets débilitants de la proximité d'une ruche mature sur l'esprit humain et les circuits logiques synthétiques. Les Reines émettent des impulsions bio-électromagnétiques de basse fréquence qui pénètrent les cloisons blindées, induisant des hallucinations terrifiantes, des impulsions suicidaires et une résonance cérébrale où les proies entendent l'appel de ponte avant même l'éclosion des ovomorphes.",
    content: "Publié chez Dark Horse Comics en 1997 sous la houlette de Mark Schultz, Aliens: Havoc documente les effets débilitants de la proximité d'une ruche mature sur l'esprit humain et les circuits logiques synthétiques. Les Reines émettent des impulsions bio-électromagnétiques de basse fréquence qui pénètrent les cloisons blindées, induisant des hallucinations terrifiantes, des impulsions suicidaires et une résonance cérébrale où les proies entendent l'appel de ponte avant même l'éclosion des ovomorphes.",
    details: "Spectrométrie des ondes cérébrales de ruche, vulnérabilité des synthétiques aux interférences psioniques et traitements neurologiques d'urgence.",
    crossLinks: Object.freeze(['biologie-reine-ovomorphes-cycle-parasitaire', 'science-generations-synthetiques-androides']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['comicsDarkHorse1989', 'aliens1986'],
    canonicalPeriod: '2197',
    tags: Object.freeze(['havoc', 'telepathie', 'folie_collective', 'ondes_synaptiques', 'reine']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_colony_war_2022',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Colony War (2022 — Roman canonique David Barnett, guerre froide UPP vs Weyland-Yutani & Chernyakhovsk)',
    universe: 'ALIEN',
    unlockCondition: "Infiltrer le périmètre militarisé de l'UPP ou neutraliser un lot de vecteurs xénomorphes militarisés",
    summary: "Le roman officiel de David Barnett dépeignant l'escalade de la guerre froide entre l'Union des Peuples Progressistes (UPP) et Weyland-Yutani autour de colonies agricoles empoisonnées.",
    body: "Dans le roman canonique Alien: Colony War (Titan Books, 2022), l'auteur David Barnett explore les tensions géopolitiques spatiales entre la Weyland-Yutani Corporation, les Colonial Marines et l'Union of Progressive Peoples (UPP). Sur la colonie agricole de Chernyakhovsk et les stations de recherche frontalières, des cargaisons secrètes d'ovomorphes militarisés et de dérivés du pathogène noir sont manipulées par les services secrets pour déclencher des guerres asymétriques, menant à une contagion biochimique incontrôlable.",
    content: "Dans le roman canonique Alien: Colony War (Titan Books, 2022), l'auteur David Barnett explore les tensions géopolitiques spatiales entre la Weyland-Yutani Corporation, les Colonial Marines et l'Union of Progressive Peoples (UPP). Sur la colonie agricole de Chernyakhovsk et les stations de recherche frontalières, des cargaisons secrètes d'ovomorphes militarisés et de dérivés du pathogène noir sont manipulées par les services secrets pour déclencher des guerres asymétriques, menant à une contagion biochimique incontrôlable.",
    details: "Doctrines militaires de l'UPP, logistique clandestine de Weyland-Yutani et impact des armes biologiques sur les colonies civiles frontalières.",
    crossLinks: Object.freeze(['culture-rivalite-weyland-yutani-conglomerats', 'technologie-arsenal-colonial-marines-uscm']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'comicsDarkHorse1989', 'aliensFireteamElite2021'],
    canonicalPeriod: '2186',
    tags: Object.freeze(['upp', 'guerre_froide', 'chernyakhovsk', 'david_barnett', 'titanbooks']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_infernos_fall_2022',
    entryType: 'codex',
    category: 'biologie',
    title: 'Alien: Inferno\'s Fall (2022 — Raffinerie de Shan Shen, Philippa Ballantine, spore pathogène & décontamination)',
    universe: 'ALIEN',
    unlockCondition: "Purifier un silo contaminé aux spores mutagènes ou éliminer un runner muté dans les galeries de craquage",
    summary: "Le roman canonique de Philippa Ballantine où la colonie minière de Shan Shen est ravagée par une retombée de spores pathogènes de l'Agent Noir et des nuées d'hybrides furieux.",
    body: "Dans Alien: Inferno's Fall (Titan Books / Philippa Ballantine, 2022), la lune minière industrielle de Shan Shen, exploitée pour ses gisements rares sous protectorat de l'UPP et de cartels indépendants, subit une contamination foudroyante lorsqu'un artefact contenant le liquide noir des Ingénieurs est brisé. Les ouvriers et mineurs sont infectés par des aérosols de spores, engendrant des xénomorphes Runners ultra-agressifs et des mutations aberrantes, tandis qu'un détachement de décontamination tente désespérément de vitrifier la raffinerie.",
    content: "Dans Alien: Inferno's Fall (Titan Books / Philippa Ballantine, 2022), la lune minière industrielle de Shan Shen, exploitée pour ses gisements rares sous protectorat de l'UPP et de cartels indépendants, subit une contamination foudroyante lorsqu'un artefact contenant le liquide noir des Ingénieurs est brisé. Les ouvriers et mineurs sont infectés par des aérosols de spores, engendrant des xénomorphes Runners ultra-agressifs et des mutations aberrantes, tandis qu'un détachement de décontamination tente désespérément de vitrifier la raffinerie.",
    details: "Cinétique de dispersion des spores mutagènes en milieu atmosphérique raréfié, protocole de décontamination thermique Shan Shen et anatomie des Runners de raffinerie.",
    crossLinks: Object.freeze(['biologie-pathogene-noir-accelerateur-adn', 'lore_alien_colony_war_2022']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'prometheus2012', 'aliensFireteamElite2021'],
    canonicalPeriod: '2192',
    tags: Object.freeze(['shan_shen', 'infernos_fall', 'spores', 'agent_noir', 'philippa_ballantine']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_deadliest_species_1993',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Deadliest of the Species (1993-1995 — Chris Claremont & Jackson Guice, Caryn Delacroix, Big Mama & Toyo Harada)',
    universe: 'AVP',
    unlockCondition: "Surpasser un cyborg d'assaut Harada Zaibatsu ou forger une trêve d'honneur avec une matriarche chasseresse Yautja",
    summary: "La fresque épique de Chris Claremont et Jackson Guice réunissant Caryn Delacroix, l'IA Toy et la mythique chasseresse Yautja Big Mama contre les mégacorporations corrompues.",
    body: "Monstre sacré de la bande dessinée paru entre 1993 et 1995 chez Dark Horse Comics, Aliens vs. Predator: Deadliest of the Species est écrit par le légendaire Chris Claremont et peint avec virtuosité par Jackson Guice. Dans un futur cyberpunk où les corporations comme Montcalm-Delacroix et le Zaibatsu de Toyo Harada manipulent des armées de cyborgs et des souches xénomorphes captives, la fugitive Caryn Delacroix s'allie à Big Mama, une chasseresse Yautja solitaire vêtue d'armures cérémonielles dorées. Ensemble, elles mènent une croisade sans merci au cœur des stations orbitales de la haute société.",
    content: "Monstre sacré de la bande dessinée paru entre 1993 et 1995 chez Dark Horse Comics, Aliens vs. Predator: Deadliest of the Species est écrit par le légendaire Chris Claremont et peint avec virtuosité par Jackson Guice. Dans un futur cyberpunk où les corporations comme Montcalm-Delacroix et le Zaibatsu de Toyo Harada manipulent des armées de cyborgs et des souches xénomorphes captives, la fugitive Caryn Delacroix s'allie à Big Mama, une chasseresse Yautja solitaire vêtue d'armures cérémonielles dorées. Ensemble, elles mènent une croisade sans merci au cœur des stations orbitales de la haute société.",
    details: "Profil de combat et armure cérémonielle de Big Mama, arsenal cybernétique du Toyo Harada Zaibatsu et architecture de l'habitat Samara Ring.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_original_prey_1990']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'comicsDarkHorse1989', 'predatorArchives'],
    canonicalPeriod: '2193-2195',
    tags: Object.freeze(['claremont', 'jackson_guice', 'big_mama', 'caryn_delacroix', 'samara_ring']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_sand_trap_2007',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Sand Trap (2007 — Désert de Ryushi, dunes brûlantes, Special Forces US & embuscade sous les sables)',
    universe: 'AVP',
    unlockCondition: "Repérer une cible camouflée sous les dunes mouvantes ou neutraliser un nid xénomorphe enfoui dans le sable",
    summary: "Le récit de chasse impitoyable où des forces spéciales humaines et un commando Yautja s'affrontent sur les dunes de Ryushi face à des prédateurs enfouis dans les sables.",
    body: "Dans le récit AVP: Sand Trap (revisité dans les anthologies Dark Horse en 2007), les déserts torrides de Ryushi deviennent le théâtre d'un jeu du chat et de la souris mortel. Une patrouille d'opérateurs des forces spéciales est prise en embuscade par un traqueur Yautja exploitant la réfraction thermique du soleil sur le quartz. Mais le véritable danger émane des profondeurs : une souche de xénomorphes fossiles s'est adaptée à la poussière minérale, surgissant des dunes comme des scorpions géants pour happer combattants humains et chasseurs Yautja dans les gouffres souterrains.",
    content: "Dans le récit AVP: Sand Trap (revisité dans les anthologies Dark Horse en 2007), les déserts torrides de Ryushi deviennent le théâtre d'un jeu du chat et de la souris mortel. Une patrouille d'opérateurs des forces spéciales est prise en embuscade par un traqueur Yautja exploitant la réfraction thermique du soleil sur le quartz. Mais le véritable danger émane des profondeurs : une souche de xénomorphes fossiles s'est adaptée à la poussière minérale, surgissant des dunes comme des scorpions géants pour happer combattants humains et chasseurs Yautja dans les gouffres souterrains.",
    details: "Physique du déplacement sur sables mouvants siliceux, balistique des munitions lourdes face au vent de poussière et détection thermique Yautja en désert.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_original_prey_1990']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'predatorArchives', 'aliens1986'],
    canonicalPeriod: '2007',
    tags: Object.freeze(['sand_trap', 'ryushi', 'dunes', 'forces_speciales', 'embuscade_sable']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_three_world_killer_clan_2010',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Three World War — Le Clan Tueur (2010 — Randy Stradley & Rick Leonardi, Caparis VII & Chiens de Guerre Xénos)',
    universe: 'AVP',
    unlockCondition: "Neutraliser un Bad Blood du Killer Clan sur Caparis VII ou briser la laisse à impulsion d'un xénomorphe asservi",
    summary: "L'enquête approfondie sur le Killer Clan de Caparis VII, une caste de renégats parias brisant le Code d'Honneur en asservissant des xénomorphes avec des brides neuronales.",
    body: "Dans la saga monumentale Aliens vs. Predator: Three World War (Randy Stradley & Rick Leonardi / Dark Horse, 2010), la paix fragile de la galaxie est anéantie par l'émergence du Killer Clan sur la planète aride de Caparis VII. Ces renégats Yautja ont développé des brides de soumission neuro-synaptiques et des laisses barbelées, forçant des meutes entières de Xénomorphes et de molosses à se battre sous leurs ordres. Cette hérésie absolue provoque une alliance inédite : Machiko Noguchi négocie une trêve de sang entre les guerriers d'élite de Yautja Prime et les bataillons de Colonial Marines pour exterminer conjointement ces parias sans honneur.",
    content: "Dans la saga monumentale Aliens vs. Predator: Three World War (Randy Stradley & Rick Leonardi / Dark Horse, 2010), la paix fragile de la galaxie est anéantie par l'émergence du Killer Clan sur la planète aride de Caparis VII. Ces renégats Yautja ont développé des brides de soumission neuro-synaptiques et des laisses barbelées, forçant des meutes entières de Xénomorphes et de molosses à se battre sous leurs ordres. Cette hérésie absolue provoque une alliance inédite : Machiko Noguchi négocie une trêve de sang entre les guerriers d'élite de Yautja Prime et les bataillons de Colonial Marines pour exterminer conjointement ces parias sans honneur.",
    details: "Fonctionnement des brides neuro-synaptiques de soumission xénomorphe, organisation clanique des Killer Bad Bloods et carrières rocheuses de Caparis VII.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_three_world_war_2010']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'avpPreyOmnibus', 'comicsDarkHorse1989'],
    canonicalPeriod: '2194',
    tags: Object.freeze(['killer_clan', 'three_world_war', 'caparis_vii', 'chiens_de_guerre', 'machiko']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_rift_war_2022',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Rift War (2022 — Weston Ochse, monde colonie Eidolon, synthetics renégats & guerre tripartite)',
    universe: 'AVP',
    unlockCondition: "Triompher d'une mêlée à trois factions sur Eidolon ou détruire un terminal d'éveil d'une armée synthétique renégate",
    summary: "Le roman officiel Titan Books par Weston Ochse où la planète colonie minière Eidolon devient le vortex d'une guerre tripartite totale entre Marines, Yautja et essaim xéno.",
    body: "Dans AVP: Rift War (Weston Ochse / Titan Books, 2022), la lune minière isolée d'Eidolon abrite une faille technologique et biologique convoitée par toutes les puissances de la galaxie. Une colonie de synthetics dissidents réactive des couveuses xénomorphes pour sécuriser leur indépendance, attirant un vaisseau de guerre Yautja venu purger l'affront et un corps expéditionnaire des Colonial Marines dépêché pour sécuriser les concessions d'extraction. La guerre tripartite embrase la surface planétaire dans un cataclysme de plasma, d'acide et d'obus explosifs.",
    content: "Dans AVP: Rift War (Weston Ochse / Titan Books, 2022), la lune minière isolée d'Eidolon abrite une faille technologique et biologique convoitée par toutes les puissances de la galaxie. Une colonie de synthetics dissidents réactive des couveuses xénomorphes pour sécuriser leur indépendance, attirant un vaisseau de guerre Yautja venu purger l'affront et un corps expéditionnaire des Colonial Marines dépêché pour sécuriser les concessions d'extraction. La guerre tripartite embrase la surface planétaire dans un cataclysme de plasma, d'acide et d'obus explosifs.",
    details: "Topographie des failles géologiques d'Eidolon, logistique des bataillons coloniaux sous siège et comportement des essaims réveillés par synthèse numérique.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_alien_colony_war_2022']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2217',
    tags: Object.freeze(['rift_war', 'eidolon', 'weston_ochse', 'guerre_tripartite', 'titanbooks']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_turnabout_2008',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Turnabout (2008 — Steve Perry, Montagnes Rocheuses, sniper aveugle Ray Vance & traque boréale)',
    universe: 'PREDATOR',
    unlockCondition: "Neutraliser une cible d'élite à longue distance sans acquisition thermique ou remporter une traque acoustique en forêt boréale",
    summary: "Roman captivant de Steve Perry opposant un Yautja vétéran à Ray Vance, un ancien tireur d'élite devenu aveugle qui utilise l'ouïe et des pièges acoustiques pour inverser la traque.",
    body: "Dans Predator: Turnabout (Steve Perry, 2008), le chasseur Yautja atterrit dans l'immensité sauvage et escarpée des Rocheuses canadiennes. Confronté à Ray Vance, ancien ranger et tireur d'élite blessé de guerre ayant perdu la vue, le duel transcende la vision spectrale habituelle. Vance compense sa cécité par une acuité auditive surdéveloppée, tendant des cordes de résonance, des pièges à écho et exploitant le souffle du vent pour déjouer le camouflage optique, forçant le Yautja à un respect rituel et à un combat de pure géométrie spatiale.",
    content: "Dans Predator: Turnabout (Steve Perry, 2008), le chasseur Yautja atterrit dans l'immensité sauvage et escarpée des Rocheuses canadiennes. Confronté à Ray Vance, ancien ranger et tireur d'élite blessé de guerre ayant perdu la vue, le duel transcende la vision spectrale habituelle. Vance compense sa cécité par une acuité auditive surdéveloppée, tendant des cordes de résonance, des pièges à écho et exploitant le souffle du vent pour déjouer le camouflage optique, forçant le Yautja à un respect rituel et à un combat de pure géométrie spatiale.",
    details: "Balistique des calibres de chasse nord-américains, modélisation des échos de canopée et tactiques d'inversion prédateur/proie sans capteurs électro-optiques.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_if_it_bleeds_2017']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '2008',
    tags: Object.freeze(['turnabout', 'steve_perry', 'ray_vance', 'rocheuses', 'pieges_acoustiques']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_badlands_2025',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Badlands (2025 — Dan Trachtenberg, Genna, androïde Thia, clan paria & technologie hybride)',
    universe: 'PREDATOR',
    unlockCondition: "Survivre aux tempêtes de Genna et vaincre un guerrier Yautja doté d'armements composites biomécaniques",
    summary: "Le long-métrage novateur de Dan Trachtenberg explorant les Terres Mortes de Genna, les jumelles synthétiques Thia et Tessa, et un chasseur Yautja exclu luttant pour sa rédemption.",
    body: "Predator: Badlands (Dan Trachtenberg, 2025) projette la saga dans un futur sauvage sur le monde mortel de Genna. Au cœur d'une végétation carnivore et de super-prédateurs régénérants comme le Kalisk, deux sœurs androïdes synthétiques croisent la trajectoire d'un Yautja paria déchu de son clan. Dépourvu du soutien de son vaisseau-mère, ce chasseur solitaire forge des armes hybrides intégrant les tissus de la faune locale et des composants cybernétiques pour reconquérir son honneur rituel.",
    content: "Predator: Badlands (Dan Trachtenberg, 2025) projette la saga dans un futur sauvage sur le monde mortel de Genna. Au cœur d'une végétation carnivore et de super-prédateurs régénérants comme le Kalisk, deux sœurs androïdes synthétiques croisent la trajectoire d'un Yautja paria déchu de son clan. Dépourvu du soutien de son vaisseau-mère, ce chasseur solitaire forge des armes hybrides intégrant les tissus de la faune locale et des composants cybernétiques pour reconquérir son honneur rituel.",
    details: "Écosystème hyper-compétitif de Genna, physiologie adaptative du Kalisk et mécanismes de rétro-ingénierie Yautja sur technologies synthétiques.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'genna_deathworld']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['badlands2025', 'predatorArchives'],
    canonicalPeriod: '2025',
    tags: Object.freeze(['badlands', 'dan_trachtenberg', 'genna', 'thia_tessa', 'yautja_paria']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_concrete_jungle_1989',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Concrete Jungle (1989 — Mark Verheiden, New York sous canicule & détective John Schaefer)',
    universe: 'PREDATOR',
    unlockCondition: "Abattre 15 cibles urbaines en milieu vertical lors d'une canicule extrême",
    summary: "La mini-série séminale de Dark Horse Comics par Mark Verheiden et Chris Warner instaurant John Schaefer, le frère de Dutch, face à la première invasion Yautja à Manhattan.",
    body: "Véritable pierre angulaire du lore étendu en 1989, Predator: Concrete Jungle transporte la chasse rituelle dans la métropole suffocante de New York pendant une canicule record. Le lieutenant de police John Schaefer découvre la signature des chasseurs d'étoiles au milieu d'une guerre de cartels de la drogue. Le récit établit les codes du camouflage urbain, les perchoirs sur gargouilles et la coopération contrainte entre forces de l'ordre et agences fédérales pour endiguer la moisson de trophées.",
    content: "Véritable pierre angulaire du lore étendu en 1989, Predator: Concrete Jungle transporte la chasse rituelle dans la métropole suffocante de New York pendant une canicule record. Le lieutenant de police John Schaefer découvre la signature des chasseurs d'étoiles au milieu d'une guerre de cartels de la drogue. Le récit établit les codes du camouflage urbain, les perchoirs sur gargouilles et la coopération contrainte entre forces de l'ordre et agences fédérales pour endiguer la moisson de trophées.",
    details: "Traque verticale sur gratte-ciels, balistique urbaine contre blindage Yautja et genèse des protocoles d'investigation Schaefer.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_south_china_sea_2008']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '1989',
    tags: Object.freeze(['concrete_jungle', 'john_schaefer', 'new_york', 'canicule', 'mark_verheiden']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_blood_on_two_earths_2001',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Blood on Two Earths (2001 — Front Ouest 1916, tranchées de la Somme & No Man\'s Land)',
    universe: 'PREDATOR',
    unlockCondition: "Effectuer un trophée honorable dans une zone saturée de bombardements d'artillerie lourde",
    summary: "Récit d'anthologie marquant où un guerrier Yautja choisit le carnage de la Première Guerre Mondiale pour chasser les tireurs d'élite et officiers au cœur du No Man's Land boueux.",
    body: "Dans les tranchées dévastées du Front Ouest en 1916, sous des pluies d'obus et les nappes de gaz moutarde, la présence d'un prédateur extraterrestre transforme le cauchemar de la guerre de position en traque mythique. Camouflé au milieu des barbelés et des cratères d'obus de la Somme, le Yautja cible méthodiquement les soldats les plus aguerris des deux camps, ignorant les blessés et mourants pour ne prélever que les crânes des survivants des assauts à la baïonnette.",
    content: "Dans les tranchées dévastées du Front Ouest en 1916, sous des pluies d'obus et les nappes de gaz moutarde, la présence d'un prédateur extraterrestre transforme le cauchemar de la guerre de position en traque mythique. Camouflé au milieu des barbelés et des cratères d'obus de la Somme, le Yautja cible méthodiquement les soldats les plus aguerris des deux camps, ignorant les blessés et mourants pour ne prélever que les crânes des survivants des assauts à la baïonnette.",
    details: "Résistance des bio-masques aux gaz toxiques de combat, tactiques de harcèlement dans la boue et neutralisation d'escouades retranchées.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_eyes_of_the_demon_2022']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '1916',
    tags: Object.freeze(['somme_1916', 'tranchees', 'no_mans_land', 'gaz_moutarde', 'premiere_guerre']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_isolation_blackout_2019',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Blackout (2019 — Amanda Ripley, station de recherche Mendel, conduits d\'urgence & surveillance)',
    universe: 'ALIEN',
    unlockCondition: "Guider des survivants à travers un secteur infesté en verrouillant les sas et portes blindées",
    summary: "La suite canonique d'Alien: Isolation suivant Amanda Ripley isolée dans les conduits de la station de recherche Mendel, dirigeant l'équipage via le réseau de caméras sous coupure de courant.",
    body: "Situé peu après les événements de Sébastopol, Alien: Blackout (D3 Go! / 20th Century Fox, 2019) met en scène Amanda Ripley piégée à bord de la station de recherche Weyland-Yutani Mendel. Alors qu'un Xénomorphe traque les derniers rescapés d'un vaisseau de sauvetage amarré, Amanda doit gérer l'énergie d'urgence limitée pour activer capteurs de mouvement, fermetures de sas et caméras, tout en se dissimulant dans des gaines d'aération étroites où chaque bruit de pas résonne mortellement.",
    content: "Situé peu après les événements de Sébastopol, Alien: Blackout (D3 Go! / 20th Century Fox, 2019) met en scène Amanda Ripley piégée à bord de la station de recherche Weyland-Yutani Mendel. Alors qu'un Xénomorphe traque les derniers rescapés d'un vaisseau de sauvetage amarré, Amanda doit gérer l'énergie d'urgence limitée pour activer capteurs de mouvement, fermetures de sas et caméras, tout en se dissimulant dans des gaines d'aération étroites où chaque bruit de pas résonne mortellement.",
    details: "Architecture des conduits de ventilation Weyland-Yutani, gestion rationnée des relais électriques et acoustique de furtivité face aux drones xénomorphes.",
    crossLinks: Object.freeze(['alien-morphologie-drone', 'lore_alien_isolation_nostromo']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['alien1979', 'aliens1986'],
    canonicalPeriod: '2137',
    tags: Object.freeze(['blackout', 'amanda_ripley', 'station_mendel', 'conduits', 'surveillance_sas']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_dark_descent_leto_2023',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Dark Descent (2023 — Planète Leto, protocole Cerberus, culte darwiniste & station Pioneer)',
    universe: 'ALIEN',
    unlockCondition: "Évacuer une escouade complète sous protocole Cerberus sans perdre un seul opérateur face à l'essaim",
    summary: "Le jeu tactique acclamé de Tindalos Interactive dépeignant la mise sous quarantaine orbitale de la planète minière Leto, les cultistes de l'Infestation et la chute de la station spatiale Pioneer.",
    body: "Dans Aliens: Dark Descent (2023), l'administrateur Maeko Hayes et le sergent Jonas Harper tentent d'endiguer une épidémie xénomorphe catastrophique déclenchée par un culte darwiniste fanatique sur la lune Leto. Le protocole Cerberus, verrou de défense planétaire automatisé, abat tout vaisseau tentant de fuir. Les Colonial Marines de l'USS Otago doivent déployer des tourelles sentinelles, souder des portes et gérer le stress psychologique intense face à une ruche organisée comptant Praetorians, Facehuggers et une Reine millénaire.",
    content: "Dans Aliens: Dark Descent (2023), l'administrateur Maeko Hayes et le sergent Jonas Harper tentent d'endiguer une épidémie xénomorphe catastrophique déclenchée par un culte darwiniste fanatique sur la lune Leto. Le protocole Cerberus, verrou de défense planétaire automatisé, abat tout vaisseau tentant de fuir. Les Colonial Marines de l'USS Otago doivent déployer des tourelles sentinelles, souder des portes et gérer le stress psychologique intense face à une ruche organisée comptant Praetorians, Facehuggers et une Reine millénaire.",
    details: "Logistique tactique des balises de détection, tourelles UA 571-C, mécanismes de panique nerveuse et entomologie des gardes prétoriens.",
    crossLinks: Object.freeze(['uscm-doctrine-tactique', 'lore_alien_dark_descent_cerberus_2023']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alien1979'],
    canonicalPeriod: '2198',
    tags: Object.freeze(['dark_descent', 'leto', 'cerberus', 'pioneer_station', 'culte_infestation']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_prototype_2019',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Prototype (2019 — Tim Waggoner, complexe Venture, colonie Jericho 3 & souche nécrotique)',
    universe: 'ALIEN',
    unlockCondition: "Terrasser un xénomorphe génétiquement altéré sécrétant des toxines nécrotiques",
    summary: "Roman canonique de Tim Waggoner chez Titan Books explorant une souche xénomorphe mutée issue des recherches corporatistes de Venture Computers sur la colonie minière Jericho 3.",
    body: "Alien: Prototype (Tim Waggoner, 2019) suit l'ex-lieutenant de la sécurité corporatiste Zula Hendricks dans sa tentative de déjouer un vol d'échantillon biologique sur la colonie industrielle Jericho 3. Le Xénomorphe né de cette souche expérimentale présente une physiologie aberrante : son organisme est porteur d'une nécrose cellulaire foudroyante qui contamine les tissus vivants avant même l'implantation de la larve, rendant tout contact au corps à corps mortellement corrosif.",
    content: "Alien: Prototype (Tim Waggoner, 2019) suit l'ex-lieutenant de la sécurité corporatiste Zula Hendricks dans sa tentative de déjouer un vol d'échantillon biologique sur la colonie industrielle Jericho 3. Le Xénomorphe né de cette souche expérimentale présente une physiologie aberrante : son organisme est porteur d'une nécrose cellulaire foudroyante qui contamine les tissus vivants avant même l'implantation de la larve, rendant tout contact au corps à corps mortellement corrosif.",
    details: "Pathologie cellulaire de la souche Jericho, militarisation des armes chimiques par la division Venture et tactiques de confinement chirurgical.",
    crossLinks: Object.freeze(['alien-morphologie-warrior', 'lore_alien_defiance_zula_2016']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alien1979'],
    canonicalPeriod: '2160',
    tags: Object.freeze(['prototype', 'tim_waggoner', 'jericho_3', 'zula_hendricks', 'necrose_cellulaire']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_infiltrator_2021',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Infiltrator (2021 — Weston Ochse, station San Carlos, Dr. Hoenikker & souches Fireteam)',
    universe: 'ALIEN',
    unlockCondition: "Sécuriser les journaux de laboratoire du Dr. Hoenikker avant la submersion complète de la station",
    summary: "Roman prologue officiel du jeu vidéo Aliens: Fireteam Elite par Weston Ochse, détaillant la corruption du personnel de la station de recherche San Carlos et l'essor de la Ruche Katanga.",
    body: "Dans Aliens: Infiltrator (Weston Ochse, 2021), la station spatiale secrète Pala (San Carlos) de Weyland-Yutani conduit des expériences d'hybridation génétique sous la direction du Dr. Timothy Hoenikker. En exposant des embryons xénomorphes au pathogène mutagène des Ingénieurs, les scientifiques créent sans le mesurer des variantes d'élite — Spitters, Bursters et Prowlers. La rupture de confinement initiale entraîne la purge méthodique du personnel et prépare le terrain pour l'arrivée de l'USS Endeavor.",
    content: "Dans Aliens: Infiltrator (Weston Ochse, 2021), la station spatiale secrète Pala (San Carlos) de Weyland-Yutani conduit des expériences d'hybridation génétique sous la direction du Dr. Timothy Hoenikker. En exposant des embryons xénomorphes au pathogène mutagène des Ingénieurs, les scientifiques créent sans le mesurer des variantes d'élite — Spitters, Bursters et Prowlers. La rupture de confinement initiale entraîne la purge méthodique du personnel et prépare le terrain pour l'arrivée de l'USS Endeavor.",
    details: "Génétique mutagène accélérée par fluide noir, comportement des spécimens d'assaut et protocole d'évacuation d'urgence de San Carlos.",
    crossLinks: Object.freeze(['alien-morphologie-praetorian', 'lore_alien_fireteam_elite_2021']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'prometheus2012'],
    canonicalPeriod: '2202',
    tags: Object.freeze(['infiltrator', 'weston_ochse', 'san_carlos', 'dr_hoenikker', 'fireteam_elite_prequel']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_extinction_event_2003',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Extinction (2003 — Planète LV-742, guerre tripartite, caste Ravager & synthétiques K-Series)',
    universe: 'AVP',
    unlockCondition: "Anéantir un détachement de clones K-Series ou détruire un nid de Ravagers sur LV-742",
    summary: "Le jeu de stratégie temps réel culte sur console par Zono / Electronic Arts mettant en scène la guerre à trois factions sur la planète LV-742 et l'apparition de castes mutantes inédites.",
    body: "Aliens versus Predator: Extinction (2003) se déroule sur le monde désolé et minéral de LV-742. La corporation Weyland-Yutani y développe les synthétiques et xénomorphes clonés K-Series pour contourner l'hostilité de la Ruche pure, déclenchant l'intervention simultanée de la force expéditionnaire USCM et d'un Clan d'Élite Yautja. La ruche répond par des mutations massives dont les terrifiants Ravagers armés de lames chitineuses géantes et les Carrier Xenomorphs transportant des Facehuggers en combat actif.",
    content: "Aliens versus Predator: Extinction (2003) se déroule sur le monde désolé et minéral de LV-742. La corporation Weyland-Yutani y développe les synthétiques et xénomorphes clonés K-Series pour contourner l'hostilité de la Ruche pure, déclenchant l'intervention simultanée de la force expéditionnaire USCM et d'un Clan d'Élite Yautja. La ruche répond par des mutations massives dont les terrifiants Ravagers armés de lames chitineuses géantes et les Carrier Xenomorphs transportant des Facehuggers en combat actif.",
    details: "Spécifications de la caste Ravager, protocoles de piratage synthétique K-Series et équipement de siège lourd Yautja (Disque à plasma lourd et lance-harpon électrique).",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_extinction_lv742_2003']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2179',
    tags: Object.freeze(['extinction_2003', 'lv742', 'ravager', 'kseries', 'zono_ea']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_primal_hunt_2002',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP2: Primal Hunt (2002 — Planète LV-1201, artefact énergétique antique & chasseur en stase)',
    universe: 'AVP',
    unlockCondition: "Récupérer un artefact de confinement Yautja vieux de 500 ans dans les ruines de LV-1201",
    summary: "L'extension officielle de Monolith / Third Law Interactive explorant les origines de la station de recherche de LV-1201 et le réveil d'un prédateur antique ayant survécu cinq siècles en stase temporelle.",
    body: "Dans Aliens versus Predator 2: Primal Hunt (2002), l'intrigue remonte au début du XVIIIe siècle lorsqu'un Chasseur Ancien découvre un artefact capable de repousser et de paralyser les Xénomorphes sur LV-1201. Piégé dans un champ de stase stasique protecteur pendant cinq cents ans après avoir été attaqué par un Facehugger, son réveil accidentel par la mercenaire Dunya en 2222 relance une chasse cataclysmique où passé colonial et technologies futures s'affrontent.",
    content: "Dans Aliens versus Predator 2: Primal Hunt (2002), l'intrigue remonte au début du XVIIIe siècle lorsqu'un Chasseur Ancien découvre un artefact capable de repousser et de paralyser les Xénomorphes sur LV-1201. Piégé dans un champ de stase stasique protecteur pendant cinq cents ans après avoir été attaqué par un Facehugger, son réveil accidentel par la mercenaire Dunya en 2222 relance une chasse cataclysmique où passé colonial et technologies futures s'affrontent.",
    details: "Technologie des balises de résonance anti-xénomorphe, chronologie de la stase Yautja et architecture des laboratoires suspendus de LV-1201.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_primal_hunt_ancient_2002']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2222',
    tags: Object.freeze(['primal_hunt', 'lv1201', 'artefact_antique', 'stase_500_ans', 'dunya_monolith']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_war_noguchi_1995',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: War (1995 — Randy Stradley, planète Bunda, Machiko Noguchi & le clan Top-Knot)',
    universe: 'AVP',
    unlockCondition: "Chasser côte à côte avec des Yautja sans blesser de civils innocents pris entre deux feux",
    summary: "La conclusion majeure de la première trilogie de comics Machiko Noguchi par Randy Stradley, illustrant la tension insurmontable entre son allégeance humaine et le code d'honneur tribal.",
    body: "Dans Aliens vs. Predator: War (Randy Stradley, 1995), Machiko Noguchi vit désormais pleinement au sein du clan Top-Knot depuis près d'un an, arborant la marque rituelle sur son front. Déployée sur la planète Bunda pour une grande chasse au cœur d'un essaim xénomorphe massif, elle découvre que le clan Yautja commence à considérer des civils colons humains non armés comme du gibier d'entraînement. Refusant ce déshonneur barbare, Machiko se retourne contre ses frères d'armes, orchestrant un sauvetage héroïque avant de regagner sa liberté.",
    content: "Dans Aliens vs. Predator: War (Randy Stradley, 1995), Machiko Noguchi vit désormais pleinement au sein du clan Top-Knot depuis près d'un an, arborant la marque rituelle sur son front. Déployée sur la planète Bunda pour une grande chasse au cœur d'un essaim xénomorphe massif, elle découvre que le clan Yautja commence à considérer des civils colons humains non armés comme du gibier d'entraînement. Refusant ce déshonneur barbare, Machiko se retourne contre ses frères d'armes, orchestrant un sauvetage héroïque avant de regagner sa liberté.",
    details: "Règles strictes de chasse envers les proies non armées, structure hiérarchique du Top-Knot Clan et tactiques de guérilla combinée combistick/pulse rifle.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_bunda_war_machiko_1995']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2194',
    tags: Object.freeze(['war_1995', 'machiko_noguchi', 'bunda', 'top_knot_clan', 'randy_stradley']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_pursuit_2001',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Pursuit (2001 — Système Altair, navire éclaireur Yautja & vaisseau d\'évacuation contaminé)',
    universe: 'AVP',
    unlockCondition: "Arraisonner et purger un vaisseau de transport spatial en perdition dérivant à pleine vitesse",
    summary: "Récit haletant de Dark Horse Comics mettant en scène une traque interplanétaire où un vaisseau éclaireur Yautja intercepte une navette d'évacuation humaine dont les passagers sont déjà hôtes de larves xénomorphes.",
    body: "Aliens vs. Predator: Pursuit (Dark Horse Annual 2001) relate la course-poursuite impitoyable dans le secteur d'Altair entre une barge coloniale automatisée et une frégate furtive Yautja. Alertés par les signatures thermiques aberrantes des embryons incubant dans les caissons cryogéniques de l'équipage, les chasseurs s'infiltrent à bord du vaisseau lancé à pleine vitesse. Le huis-clos spatial tourne au carnage alors que les coffres s'ouvrent, déclenchant l'assaut simultané de Chestbursters nouveau-nés dans un environnement à gravité oscillante.",
    content: "Aliens vs. Predator: Pursuit (Dark Horse Annual 2001) relate la course-poursuite impitoyable dans le secteur d'Altair entre une barge coloniale automatisée et une frégate furtive Yautja. Alertés par les signatures thermiques aberrantes des embryons incubant dans les caissons cryogéniques de l'équipage, les chasseurs s'infiltrent à bord du vaisseau lancé à pleine vitesse. Le huis-clos spatial tourne au carnage alors que les coffres s'ouvrent, déclenchant l'assaut simultané de Chestbursters nouveau-nés dans un environnement à gravité oscillante.",
    details: "Techniques de traque cryogénique, manœuvres d'arraisonnement spatial et combat en micro-gravité dans des coursives pressurisées.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_the_web_1999']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2201',
    tags: Object.freeze(['pursuit_2001', 'altair', 'vaisseau_cryogenique', 'chestbursters', 'dark_horse']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_flesh_and_blood_2007',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Flesh and Blood (2007 — Forteresse planétaire des Cale, tempête acide & guerre de succession)',
    universe: 'PREDATOR',
    unlockCondition: "Nettoyer la forteresse planétaire de la dynastie Cale sous les averses d'acide",
    summary: "Roman officiel de Michael Jan Friedman où une famille criminelle interplanétaire s'affronte dans leur bastion isolé pendant qu'une escouade Yautja s'infiltre sous la pluie corrosive.",
    body: "Predator: Flesh and Blood (Michael Jan Friedman, 2007) relate le conflit sanglant au sein du puissant syndicat criminel Cale réuni dans une forteresse planétaire hostile. Alors que les héritiers s'entretuent pour le pouvoir sous un ciel balayé par les pluies acides, deux clans Yautja rivaux profitent du chaos pour initier leurs novices à la traque en milieu confiné et toxique.",
    content: "Predator: Flesh and Blood (Michael Jan Friedman, 2007) relate le conflit sanglant au sein du puissant syndicat criminel Cale réuni dans une forteresse planétaire hostile. Alors que les héritiers s'entretuent pour le pouvoir sous un ciel balayé par les pluies acides, deux clans Yautja rivaux profitent du chaos pour initier leurs novices à la traque en milieu confiné et toxique.",
    details: "Tactiques de siège intérieur, neutralisation de mercenaires cyber-augmentés et résistance des armures à l'acide sulfurique.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_turnabout_2008']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '2007',
    tags: Object.freeze(['flesh_and_blood', 'michael_jan_friedman', 'syndicat_cale', 'pluie_acide', 'forteresse']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_hell_come_a_walkin_1998',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Hell Come A-Walkin\' (1998 — Guerre de Sécession 1863, gorges du Missouri & tranchées de poudre)',
    universe: 'PREDATOR',
    unlockCondition: "Découvrir la clairière ensanglantée du régiment confédéré et les trophées de baïonnettes",
    summary: "Comics de Nancy A. Collins situant la traque en pleine guerre civile américaine : Confédérés et régiments de l'Union doivent conclure une trêve fragile face à un chasseur Yautja invisible fauchant les lignes.",
    body: "Predator: Hell Come A-Walkin' (Nancy A. Collins & Dean Ormston, 1998) prend pour cadre la guerre de Sécession en 1863. Au cœur des ravins escarpés des monts Ozarks dans le Missouri, deux compagnies ennemies — les cavaliers confédérés de Jesse James et une unité de l'Union — sont encerclées par un 'démon des bois' Yautja récoltant crânes et sabres d'officiers. Face aux canons à poudre noire et fusils Springfield, le chasseur exploite les volutes de fumée pour frapper sans être vu.",
    content: "Predator: Hell Come A-Walkin' (Nancy A. Collins & Dean Ormston, 1998) prend pour cadre la guerre de Sécession en 1863. Au cœur des ravins escarpés des monts Ozarks dans le Missouri, deux compagnies ennemies — les cavaliers confédérés de Jesse James et une unité de l'Union — sont encerclées par un 'démon des bois' Yautja récoltant crânes et sabres d'officiers. Face aux canons à poudre noire et fusils Springfield, le chasseur exploite les volutes de fumée pour frapper sans être vu.",
    details: "Utilisation tactique de la poudre noire pour dissimuler les tirs, embuscades de cavalerie et rituels d'honneur face aux combattants à l'arme blanche.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_blood_on_two_earths_2001']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '1863',
    tags: Object.freeze(['hell_come_a_walkin', 'guerre_de_secession', '1863', 'ozarks', 'nancy_collins']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_bloody_sands_of_time_1992',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: The Bloody Sands of Time (1992 — Tranchées de la Somme 1916 & ruines antiques de Mésopotamie)',
    universe: 'PREDATOR',
    unlockCondition: "Retrouver le journal d'un officier britannique de 1916 et exhumer les stèles mésopotamiennes",
    summary: "Récit culte de Dark Horse explorant les apparitions historiques des Yautja, des tranchées de la Première Guerre Mondiale jusqu'aux sables brûlants de Mésopotamie.",
    body: "Predator: The Bloody Sands of Time (Rich Margopoulos & Gene Colan, 1992) suit une enquête historique fascinante à travers le journal d'un officier britannique. Témoin en 1916 d'un massacre inexpliqué de patrouilles entières au milieu du no man's land de la Somme, il découvre que ce démon à masque métallique récolte les crânes des plus braves soldats depuis l'Antiquité mésopotamienne.",
    content: "Predator: The Bloody Sands of Time (Rich Margopoulos & Gene Colan, 1992) suit une enquête historique fascinante à travers le journal d'un officier britannique. Témoin en 1916 d'un massacre inexpliqué de patrouilles entières au milieu du no man's land de la Somme, il découvre que ce démon à masque métallique récolte les crânes des plus braves soldats depuis l'Antiquité mésopotamienne.",
    details: "Traque dans les cratères d'obus, affrontement à l'arme blanche dans la boue des tranchées et étude des fresques cunéiformes de Mésopotamie.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_blood_on_two_earths_2001']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '1916 / Antiquité',
    tags: Object.freeze(['bloody_sands_of_time', '1916', 'premiere_guerre_mondiale', 'somme', 'mesopotamie']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_strange_roux_1996',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Strange Roux (1996 — Bayous de Louisiane, brume des marais & traqueurs cajuns)',
    universe: 'PREDATOR',
    unlockCondition: "Naviguer en hydroglisseur dans les eaux troubles et abattre la proie immergée",
    summary: "Comics sombre de Brian McDonald au cœur des marais louisianais où un braconnier cajun et un vieux shérif traquent ce qu'ils croient être un démon des eaux, se heurtant à un Yautja en rituel amphibie.",
    body: "Predator: Strange Roux (Brian McDonald & Mitch Byrd, 1996) plonge le joueur dans les marécages suffocants de Louisiane. Croyant poursuivre le légendaire monstre du bayou, un chasseur de crocodiles local nommé LeBlanc se retrouve traqué par un Yautja qui s'est adapté aux eaux boueuses en camouflant son armure de boue et de résidus végétaux. La confrontation nocturne dans les arbres moussus met en lumière l'art Yautja de la traque subaquatique et des pièges suspendus.",
    content: "Predator: Strange Roux (Brian McDonald & Mitch Byrd, 1996) plonge le joueur dans les marécages suffocants de Louisiane. Croyant poursuivre le légendaire monstre du bayou, un chasseur de crocodiles local nommé LeBlanc se retrouve traqué par un Yautja qui s'est adapté aux eaux boueuses en camouflant son armure de boue et de résidus végétaux. La confrontation nocturne dans les arbres moussus met en lumière l'art Yautja de la traque subaquatique et des pièges suspendus.",
    details: "Tactiques amphibies en eaux stagnantes, camouflage par boue thermique et utilisation de collets de tension dans la végétation de bayou.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_pred_concrete_jungle_1989']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['predatorArchives', 'predator1987'],
    canonicalPeriod: '1996',
    tags: Object.freeze(['strange_roux', 'louisiane', 'bayous', 'cajun', 'brian_mcdonald']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_isolation_sevastopol_2014',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Isolation — Chute de Sébastopol & Protocoles Apollo (2014 — Station orbitale Seegson & androïdes Working Joes)',
    universe: 'ALIEN',
    unlockCondition: "Survécu au black-out total de la station spatiale en échappant à l'androïde synthétique d'Apollo",
    summary: "Dossier majeur sur la catastrophe de la station Sevastopol, le confinement désespéré de la division médicale San Cristobal et le basculement meurtrier de l'IA Apollo reprogrammant les synthétiques Working Joes.",
    body: "Alien: Isolation (Creative Assembly / SEGA, 2014) documente la lente agonie de la station orbitale Sevastopol opérée par Seegson. Amanda Ripley, à la recherche de la boîte noire du Nostromo, y découvre une population abandonnée à la folie, traquée par un Xenomorphe solitaire imprenable. Lorsque l'intelligence centrale Apollo déclenche la Directive Hasard Zéro, les androïdes Working Joes aux yeux luminescents appliquent un protocole d'éradication sans état d'âme des derniers survivants.",
    content: "Alien: Isolation (Creative Assembly / SEGA, 2014) documente la lente agonie de la station orbitale Sevastopol opérée par Seegson. Amanda Ripley, à la recherche de la boîte noire du Nostromo, y découvre une population abandonnée à la folie, traquée par un Xenomorphe solitaire imprenable. Lorsque l'intelligence centrale Apollo déclenche la Directive Hasard Zéro, les androïdes Working Joes aux yeux luminescents appliquent un protocole d'éradication sans état d'âme des derniers survivants.",
    details: "Surveillance par caméras automatisées, saturation des conduits de décompression et résistance électrique des synthétiques industriels face aux armes conventionnelles.",
    crossLinks: Object.freeze(['culture-alien-biologie', 'lore_alien_blackout_2019']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['alien1979', 'aliens1986'],
    canonicalPeriod: '2137',
    tags: Object.freeze(['isolation_2014', 'sevastopol', 'amanda_ripley', 'apollo', 'working_joes']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_fast_track_to_heaven_2011',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Fast Track to Heaven (2011 — Station sous-marine d\'Europa, fosse abyssale & xénomorphes aquatiques)',
    universe: 'ALIEN',
    unlockCondition: "Survécu à la brèche d'inondation de la station abyssale d'Europa à 1000 bars",
    summary: "Récit graphique de Liam Sharp au cœur de la station de recherche abyssale de la lune Europa, où une foreuse thermique libère des prédateurs xénomorphes adaptés aux grands fonds glaciaires.",
    body: "Aliens: Fast Track to Heaven (Liam Sharp, 2011) explore l'horreur claustrophobique des fonds océaniques sous la banquise d'Europa. Une mission scientifique fore à des kilomètres de profondeur pour atteindre des sources hydrothermales, réveillant un nid fossilisé d'organismes xénomorphes. Les survivants doivent lutter contre l'inondation glacée, la pression écrasante de 1000 bars et des créatures amphibies fendant les abysses à pleine vitesse.",
    content: "Aliens: Fast Track to Heaven (Liam Sharp, 2011) explore l'horreur claustrophobique des fonds océaniques sous la banquise d'Europa. Une mission scientifique fore à des kilomètres de profondeur pour atteindre des sources hydrothermales, réveillant un nid fossilisé d'organismes xénomorphes. Les survivants doivent lutter contre l'inondation glacée, la pression écrasante de 1000 bars et des créatures amphibies fendant les abysses à pleine vitesse.",
    details: "Combat sous-marin en scaphandre haute pression, utilisation de harpons thermiques et verrouillage de sas anti-inondation.",
    crossLinks: Object.freeze(['culture-alien-biologie', 'lore_alien_dark_descent_2023']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alien1979'],
    canonicalPeriod: '2165',
    tags: Object.freeze(['fast_track_to_heaven', 'europa', 'abysses', 'sous_marin', 'liam_sharp']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_resistance_2019',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Resistance (2019 — Amanda Ripley, Zula Hendricks & sabotage du programme d\'armement bio-hybride)',
    universe: 'ALIEN',
    unlockCondition: "Neutraliser le commando de sécurité corporative Weyland-Yutani dans le laboratoire orbital",
    summary: "Jonction héroïque entre la survivante de Sevastopol Amanda Ripley et la vétérane Zula Hendricks infiltrant une station secrète de Weyland-Yutani pour détruire les capsules de bio-armes modifiées génétiquement.",
    body: "Aliens: Resistance (Brian Wood & Robert Carey, 2019) scelle l'alliance entre Amanda Ripley et Zula Hendricks. Réfugiées sur Terre puis propulsées dans l'espace corporatif, elles mettent au jour un projet terrifiant mené par un consortium privé : la sélection artificielle d'une souche de Xénomorphes dociles modifiés génétiquement pour le combat urbain. Infiltrant le centre de recherche clandestin, elles combattent côte à côte des gardes d'élite cybernétisés et des hybrides instables.",
    content: "Aliens: Resistance (Brian Wood & Robert Carey, 2019) scelle l'alliance entre Amanda Ripley et Zula Hendricks. Réfugiées sur Terre puis propulsées dans l'espace corporatif, elles mettent au jour un projet terrifiant mené par un consortium privé : la sélection artificielle d'une souche de Xénomorphes dociles modifiés génétiquement pour le combat urbain. Infiltrant le centre de recherche clandestin, elles combattent côte à côte des gardes d'élite cybernétisés et des hybrides instables.",
    details: "Infiltration furtive sous brouilleurs biométriques, piratage des générateurs d'énergie et neutralisation de tourelles automatiques à impulsion.",
    crossLinks: Object.freeze(['culture-alien-biologie', 'lore_alien_isolation_sevastopol_2014']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alien1979'],
    canonicalPeriod: '2140',
    tags: Object.freeze(['resistance_2019', 'amanda_ripley', 'zula_hendricks', 'bio_hybrides', 'brian_wood']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_rescue_2019',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Rescue (2019 — Station de recherche Ambrose, survivants mutants & sauvetage commando)',
    universe: 'ALIEN',
    unlockCondition: "Évacuer l'équipe d'intervention avant la surcharge cryogénique de la lune Ambrose",
    summary: "Dernier volet de la trilogie de Brian Wood : assaut commando dans les laboratoires de quarantaine de la lune Ambrose pour extraire des otages contaminés avant la purge thermonucléaire corporative.",
    body: "Aliens: Rescue (Brian Wood & Kieran McKeown, 2019) conclut la saga de résistance d'Amanda Ripley et Zula Hendricks. Sur la lune isolée Ambrose, l'ancien Colonial Marine Alec Brand, traumatisé par son infection passée, dirige une opération commando désespérée pour délivrer des cobayes humains servant d'incubateurs à une nouvelle génération de guerriers xénomorphes. La mission se transforme en course contre la montre face aux mercenaires corporatifs prêts à vaporiser l'installation.",
    content: "Aliens: Rescue (Brian Wood & Kieran McKeown, 2019) conclut la saga de résistance d'Amanda Ripley et Zula Hendricks. Sur la lune isolée Ambrose, l'ancien Colonial Marine Alec Brand, traumatisé par son infection passée, dirige une opération commando désespérée pour délivrer des cobayes humains servant d'incubateurs à une nouvelle génération de guerriers xénomorphes. La mission se transforme en course contre la montre face aux mercenaires corporatifs prêts à vaporiser l'installation.",
    details: "Procédures de confinement médical d'urgence, extraction tactique sous tir de suppression et élimination de couvées prêtes à l'éclosion.",
    crossLinks: Object.freeze(['culture-alien-biologie', 'lore_alien_defiance_2016']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['aliens1986', 'alien1979'],
    canonicalPeriod: '2142',
    tags: Object.freeze(['rescue_2019', 'alec_brand', 'ambrose', 'incubateurs', 'brian_wood']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_ultimate_prey_2022',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Ultimate Prey (2022 — Anthologie officielle Titan Books, guerres d\'honneur & proies suprêmes)',
    universe: 'AVP',
    unlockCondition: "Accomplir un contrat de chasse parfait contre une proie suprême sans subir de dégâts",
    summary: "Anthologie canonique majeure réunissant les plus grandes plumes de la science-fiction pour explorer les duels Yautja vs Xénomorphes à travers différentes époques et planètes.",
    body: "Aliens vs. Predators: Ultimate Prey (Jonathan Maberry & Bryan Thomas Schmidt, 2022) rassemble quinze récits officiels démontrant la diversité tactique de la traque tripartite. Des forêts luxuriantes aux mégastructures orbitales, chaque confrontation pousse les chasseurs Yautja à repousser leurs limites martiales face à des castes xénomorphes mutantes et des guerriers humains d'élite.",
    content: "Aliens vs. Predators: Ultimate Prey (Jonathan Maberry & Bryan Thomas Schmidt, 2022) rassemble quinze récits officiels démontrant la diversité tactique de la traque tripartite. Des forêts luxuriantes aux mégastructures orbitales, chaque confrontation pousse les chasseurs Yautja à repousser leurs limites martiales face à des castes xénomorphes mutantes et des guerriers humains d'élite.",
    details: "Règles d'engagement canoniques selon le statut de sang, analyse des proies suprêmes et rituels d'intronisation des Jeunes Sangs.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_pursuit_2001']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2215',
    tags: Object.freeze(['ultimate_prey_2022', 'jonathan_maberry', 'titan_books', 'anthologie', 'proies_supremes']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_hell_bent_1998',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Hell-Bent (1998 — Pénitencier minier d\'astéroïde zéro-G & propulsion sous vide)',
    universe: 'AVP',
    unlockCondition: "Triompher d'une cible ennemie en chute libre orbitale lors d'une décompression explosive",
    summary: "Récit extrême dans un bagne minier orbital à gravité zéro où prisonniers cybernétisés, Xénomorphes adaptés au vide et chasseurs Yautja propulsés par hydro-jets s'affrontent sans sol ni gravité.",
    body: "Aliens vs. Predator: Hell-Bent (1998) transporte le conflit au cœur d'un pénitencier d'extraction de minerai aménagé sur un astéroïde instable. Privée de pesanteur artificielle suite à un sabotage des détenus, l'installation devient une arène tridimensionnelle vertigineuse. Les Yautja y déploient des harnais de propulsion dorsale et des harpons pneumatiques à grappin pour traquer des xénomorphes rampant le long des conduites d'air dans le noir absolu.",
    content: "Aliens vs. Predator: Hell-Bent (1998) transporte le conflit au cœur d'un pénitencier d'extraction de minerai aménagé sur un astéroïde instable. Privée de pesanteur artificielle suite à un sabotage des détenus, l'installation devient une arène tridimensionnelle vertigineuse. Les Yautja y déploient des harnais de propulsion dorsale et des harpons pneumatiques à grappin pour traquer des xénomorphes rampant le long des conduites d'air dans le noir absolu.",
    details: "Combat en apesanteur intégrale, gestion d'inertie balistique sans appui au sol et tirs de harpons de capture à verrouillage magnétique.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_deadliest_species_1993']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'aliens1986', 'predatorArchives'],
    canonicalPeriod: '2198',
    tags: Object.freeze(['hell_bent_1998', 'zero_g', 'penitencier', 'asteroide', 'harpon_pneumatique']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_old_secrets_2007',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Old Secrets (2007 — Vallée de l\'Indus, forteresse antique & temple de sacrifices)',
    universe: 'AVP',
    unlockCondition: "Déchiffrer les bas-reliefs de l'antre souterrain et éliminer la couvée ancienne",
    summary: "Enquête archéologique et militaire découvrant des stèles millénaires dans une citadelle oubliée où les Yautja organisaient des rites de passage avec des xénomorphes face aux premiers souverains de l'Humanité.",
    body: "Aliens vs. Predator: Old Secrets (2007) explore les strates antiques de la présence Yautja sur Terre. Dans les contreforts de la vallée de l'Indus, une expédition conjointe d'archéologues et de forces spéciales pénètre dans une cité fortifiée enfouie sous les sables. Les inscriptions cunéiformes et fresques gravées révèlent des siècles de tributs humains offerts aux dieux stellaires pour nourrir les démons noirs, avant que les derniers œufs ne soient réveillés par la chaleur des forages.",
    content: "Aliens vs. Predator: Old Secrets (2007) explore les strates antiques de la présence Yautja sur Terre. Dans les contreforts de la vallée de l'Indus, une expédition conjointe d'archéologues et de forces spéciales pénètre dans une cité fortifiée enfouie sous les sables. Les inscriptions cunéiformes et fresques gravées révèlent des siècles de tributs humains offerts aux dieux stellaires pour nourrir les démons noirs, avant que les derniers œufs ne soient réveillés par la chaleur des forages.",
    details: "Archéologie rituelle Yautja, déchiffrement de cartouches sacrificiels et affrontement au milieu de piliers de grès millénaires et de trappes à pendule.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_primal_hunt_2002']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'avp2004'],
    canonicalPeriod: 'Antiquité / 2007',
    tags: Object.freeze(['old_secrets', 'indus', 'temple_antique', 'steles_yautja', 'sacrifices']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_tokyo_1999',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Tokyo (1999 — Mégapole néo-tokyoïte, syndicats Yakuza & traque sous les pluies acides)',
    universe: 'AVP',
    unlockCondition: "Triompher du maître de sabre cybernétisé sur le pont de verre suspendu de Shinjuku",
    summary: "Choc technologique et martial au cœur des gratte-ciels néo-tokyoïtes où des membres cybernétisés du crime organisé et des traqueurs Yautja règlent un compte d'honneur au katana sous les néons étincelants.",
    body: "Aliens vs. Predator: Tokyo (1999) transpose la traque rituelle au sommet de la jungle de gratte-ciels de Néo-Tokyo. Un clan yakuza de premier rang, équipé de prothèses cybernétiques d'attaque et de lames mono-moléculaires, croise le fer avec un chasseur Yautja attiré par l'art martial du sabre japonais. L'irruption inattendue d'un spécimen xénomorphe échappé des laboratoires d'un consortium pharmaceutique transforme les ponts de verre et toits illuminés en arène de massacre cyberpunk.",
    content: "Aliens vs. Predator: Tokyo (1999) transpose la traque rituelle au sommet de la jungle de gratte-ciels de Néo-Tokyo. Un clan yakuza de premier rang, équipé de prothèses cybernétiques d'attaque et de lames mono-moléculaires, croise le fer avec un chasseur Yautja attiré par l'art martial du sabre japonais. L'irruption inattendue d'un spécimen xénomorphe échappé des laboratoires d'un consortium pharmaceutique transforme les ponts de verre et toits illuminés en arène de massacre cyberpunk.",
    details: "Duels d'escrime à l'arme blanche sur toitures de verre glissantes, reflets optiques sous enseignes holographiques et traque urbaine ultra-verticale.",
    crossLinks: Object.freeze(['culture-code-de-la-chasse', 'lore_avp_deadliest_species_1993']),
    sourceTier: 'EXPANDED_LORE',
    isOriginal: false,
    sources: ['avpOriginalComics', 'predator2', 'aliens1986'],
    canonicalPeriod: '1999',
    tags: Object.freeze(['tokyo_1999', 'yakuza', 'cyberpunk', 'katana', 'shinjuku']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_blood_feud_1993',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predator2', 'predatorArchives']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Blood Feud (1993 — Duels séculaires, samouraïs aveugles & sabre d\'honneur)',
    universe: 'PREDATOR',
    unlockCondition: "Vaincre le maître d'armes au katana dans le pavillon de thé ancestral",
    summary: "Traque d'honneur à travers les siècles opposant une lignée de bretteurs samouraïs aveugles à un prédateur Yautja lié par le sang.",
    body: "Predator: Blood Feud (1993) dépeint la vendetta ancestrale entre un chasseur Yautja et un bretteur aveugle du clan de samouraïs Kenshi. Le guerrier humain développe une perception ouïe et kinesthésique surhumaine capable de détecter les mouvements du prédateur masqué par le camouflage optique, aboutissant à un duel d'honneur au sabre.",
    content: "Predator: Blood Feud (1993) dépeint la vendetta ancestrale entre un chasseur Yautja et un bretteur aveugle du clan de samouraïs Kenshi. Le guerrier humain développe une perception ouïe et kinesthésique surhumaine capable de détecter les mouvements du prédateur masqué par le camouflage optique, aboutissant à un duel d'honneur au sabre.",
    tags: Object.freeze(['blood_feud_1993', 'samurai', 'katana', 'honor_duel', 'japan']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_kindred_1996',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predator2', 'predatorArchives']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Kindred (1996 — Ville minière de Fleener Creek, shérif solitaire & alliance de sang)',
    universe: 'PREDATOR',
    unlockCondition: "Neutraliser le tueur psychopathe en fuite dans les galeries désaffectées",
    summary: "Affrontement tragique dans l'Oregon où un shérif et un Yautja découvrent une estime réciproque face à un meurtrier sadique récidiviste.",
    body: "Predator: Kindred (1996) plonge la chasse dans la bourgade minière reculée de Fleener Creek. Alors qu'un tueur en série s'évade, le shérif local et un chasseur solitaire se croisent dans les forêts de conifères. Le Yautja refuse d'abattre l'homme de loi blessé et concentre sa traque sur la proie indigne qui viole les lois fondamentales de la survie.",
    content: "Predator: Kindred (1996) plonge la chasse dans la bourgade minière reculée de Fleener Creek. Alors qu'un tueur en série s'évade, le shérif local et un chasseur solitaire se croisent dans les forêts de conifères. Le Yautja refuse d'abattre l'homme de loi blessé et concentre sa traque sur la proie indigne qui viole les lois fondamentales de la survie.",
    tags: Object.freeze(['kindred_1996', 'fleener_creek', 'sheriff', 'oregon', 'honor']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_demons_gold_1997',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predator2', 'predatorArchives']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Demon\'s Gold (1997 — Pillards nazis, marais sudaméricains & or maudit)',
    universe: 'PREDATOR',
    unlockCondition: "Anéantir la colonne motorisée de pillards dans le marécage d'émeraude",
    summary: "Chasse impitoyable dans les marécages tropicaux où des fuyards nazis transportant un trésor de guerre deviennent le gibier d'un Yautja vengeur.",
    body: "Predator: Demon's Gold (1997) relate l'interception fatale d'officiers du Troisième Reich en cavale dans les marais moites d'Amérique du Sud. Chargés de lingots d'or pillés, les mercenaires s'enfoncent dans un labyrinthe aquatique avant d'être méthodiquement décimés un à un par un chasseur invisible qui méprise leur couardise.",
    content: "Predator: Demon's Gold (1997) relate l'interception fatale d'officiers du Troisième Reich en cavale dans les marais moites d'Amérique du Sud. Chargés de lingots d'or pillés, les mercenaires s'enfoncent dans un labyrinthe aquatique avant d'être méthodiquement décimés un à un par un chasseur invisible qui méprise leur couardise.",
    tags: Object.freeze(['demons_gold_1997', 'nazi_gold', 'swamp', 'ambush', 'ww2']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_primal_prey_2001',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predator2', 'predatorArchives']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Primal Prey (2001 — Faille temporelle mésozoïque & mégafaune reptilienne)',
    universe: 'PREDATOR',
    unlockCondition: "Traquer et abattre un théropode apex au cœur de la caldeira jurassique",
    summary: "Simulation de traque extrême projetant les chasseurs Yautja face aux dinosaures préhistoriques et prédateurs colossaux de l'ère primaire.",
    body: "Predator: Primal Prey (2001) met en scène la traque sans égale de super-prédateurs préhistoriques. Un chasseur d'élite est projeté à travers une anomalie temporelle sur une Terre peuplée de dinosaures titanesques. Les lances combi-stick et canons plasma sont mis à rude épreuve contre les cuirs blindés des carnivores géants.",
    content: "Predator: Primal Prey (2001) met en scène la traque sans égale de super-prédateurs préhistoriques. Un chasseur d'élite est projeté à travers une anomalie temporelle sur une Terre peuplée de dinosaures titanesques. Les lances combi-stick et canons plasma sont mis à rude épreuve contre les cuirs blindés des carnivores géants.",
    tags: Object.freeze(['primal_prey_2001', 'dinosaurs', 'megafauna', 'jurassic', 'apex']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_female_war_1990',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'aliens1986', 'alienIsolation2014']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: The Female War (1990 — Planète mère des xénomorphes & capture de la Reine Mère)',
    universe: 'ALIEN',
    unlockCondition: "Extraire la Reine Mère des profondeurs de la mégastructure organique",
    summary: "Opération commando désespérée menée par Billie et Wilks sur le monde d'origine des xénomorphes pour capturer la souveraine suprême de l'essaim.",
    body: "Aliens: The Female War (1990) conclut la trilogie fondatrice de Mark Verheiden et Steve Perry. Face à l'infestation généralisée de la Terre, une équipe de vétérans désespérés voyage jusqu'au monde originel des xénomorphes pour y capturer vivante la gigantesque Reine Mère, seule entité capable de rallier et neutraliser télépathiquement la nuée mondiale.",
    content: "Aliens: The Female War (1990) conclut la trilogie fondatrice de Mark Verheiden et Steve Perry. Face à l'infestation généralisée de la Terre, une équipe de vétérans désespérés voyage jusqu'au monde originel des xénomorphes pour y capturer vivante la gigantesque Reine Mère, seule entité capable de rallier et neutraliser télépathiquement la nuée mondiale.",
    tags: Object.freeze(['female_war_1990', 'queen_mother', 'homeworld', 'billie_wilks', 'hive']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_nightmare_asylum_1989',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'aliens1986', 'alienIsolation2014']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Nightmare Asylum (1989 — Station militaire du Général Spears & armée xéno dressée)',
    universe: 'ALIEN',
    unlockCondition: "Repousser la charge de l'escouade d'assaut xénomorphe conditionnée",
    summary: "Démence militaire sur un avant-poste orbital où un général mégalomane tente de conditionner et commander une légion de xénomorphes comme soldats d'élite.",
    body: "Aliens: Nightmare Asylum (1989) explore la tentative du Général Spears de soumettre la ruche par le conditionnement opérant et les décharges neurales. Croyant contrôler une meute de guerriers xénomorphes dressés, Spears découvre l'illusion tragique de sa domination lorsque les créatures simulent la docilité avant de se retourner contre leurs geôliers.",
    content: "Aliens: Nightmare Asylum (1989) explore la tentative du Général Spears de soumettre la ruche par le conditionnement opérant et les décharges neurales. Croyant contrôler une meute de guerriers xénomorphes dressés, Spears découvre l'illusion tragique de sa domination lorsque les créatures simulent la docilité avant de se retourner contre leurs geôliers.",
    tags: Object.freeze(['nightmare_asylum_1989', 'general_spears', 'trained_xenos', 'orbital_base', 'insanity']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_covenant_origins_2017',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'aliens1986', 'alienIsolation2014']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Covenant - Origins (2017 — Terre du XXIIe siècle, conspiration religieuse & lancement de la mission)',
    universe: 'ALIEN',
    unlockCondition: "Déjouer le sabotage des cuves cryogéniques de l'arche de colonisation",
    summary: "Révélations sur les intrigues politiques et fanatiques cherchant à saboter le lancement du vaisseau de colonisation Covenant vers Origae-6.",
    body: "Alien: Covenant - Origins (2017) d'Alan Dean Foster dévoile les tensions terrestres avant le départ du Covenant. Une secte apocalyptique et des factions anti-colonisation tentent de détruire le vaisseau et ses milliers d'embryons, révélant la fragilité de la civilisation humaine face à l'angoisse de l'expansion interstellaire.",
    content: "Alien: Covenant - Origins (2017) d'Alan Dean Foster dévoile les tensions terrestres avant le départ du Covenant. Une secte apocalyptique et des factions anti-colonisation tentent de détruire le vaisseau et ses milliers d'embryons, révélant la fragilité de la civilisation humaine face à l'angoisse de l'expansion interstellaire.",
    tags: Object.freeze(['covenant_origins_2017', 'earth', 'conspiracy', 'covenant_ship', 'prequel']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_bishop_2023',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'aliens1986', 'alienIsolation2014']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Bishop (2023 — Données neurales de Fiorina 161 & secrets de conception Weyland-Yutani)',
    universe: 'ALIEN',
    unlockCondition: "Sécuriser le noyau synaptique intact de l'androïde dans l'épave médicale",
    summary: "Traque technologique autour des banques mémorielles de Bishop récupérées après la tragédie de la colonie pénitentiaire Fiorina 161.",
    body: "Aliens: Bishop (2023) de T.R. Napper se concentre sur Michael Bishop et la recherche du noyau mémoriel de l'androïde Bishop après Fiorina 161. L'accès aux données neurales révèle des directives secrètes de Weyland-Yutani relatives aux spécimens et à la bio-armure xénomorphe récoltée sur les survivants de Hadley's Hope.",
    content: "Aliens: Bishop (2023) de T.R. Napper se concentre sur Michael Bishop et la recherche du noyau mémoriel de l'androïde Bishop après Fiorina 161. L'accès aux données neurales révèle des directives secrètes de Weyland-Yutani relatives aux spécimens et à la bio-armure xénomorphe récoltée sur les survivants de Hadley's Hope.",
    tags: Object.freeze(['bishop_2023', 'synthetic', 'fiorina161', 'neural_core', 'weyland_yutani']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_prey_novel_1994',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator2', 'aliens1986']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens vs. Predator: Prey (1994 — Machiko Noguchi & Dachande Broken Tusk sur Ryushi)',
    universe: 'AVP',
    unlockCondition: "Forger le pacte de sang avec Dachande contre l'assaut de la reine xénomorphe",
    summary: "Roman canonique fondateur contant l'alliance légendaire entre l'administratrice Machiko Noguchi et le chef de clan Yautja Dachande sur le monde frontalier de Ryushi.",
    body: "Aliens vs. Predator: Prey (1994) par Steve et Stephani Perry adapte le choc initial de Ryushi. L'administratrice de ranch Machiko Noguchi forge un respect indéfectible avec le chef de chasse Dachande (Broken Tusk). Ensemble, ils affrontent une reine xénomorphe déchaînée, scellant l'initiation de Machiko au clan Yautja par la marque rituelle au front.",
    content: "Aliens vs. Predator: Prey (1994) par Steve et Stephani Perry adapte le choc initial de Ryushi. L'administratrice de ranch Machiko Noguchi forge un respect indéfectible avec le chef de chasse Dachande (Broken Tusk). Ensemble, ils affrontent une reine xénomorphe déchaînée, scellant l'initiation de Machiko au clan Yautja par la marque rituelle au front.",
    tags: Object.freeze(['avp_prey_1994', 'machiko_noguchi', 'dachande', 'ryushi', 'blood_rite']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_xenogenesis_2002',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator2', 'aliens1986']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Xenogenesis (2002 — Armes biologiques sous-marines, fosses abyssales & hybrides cybernétiques)',
    universe: 'AVP',
    unlockCondition: "Surpasser les commandos en scaphandre lourd dans la fosse hydrothermale",
    summary: "Opérations militaires secrètes en milieu marin abyssal où des hybrides xénomorphes génétiquement modifiés affrontent des traqueurs Yautja aquatiques.",
    body: "Aliens vs. Predator: Xenogenesis (2002) explore la guerre biotechnologique dans les tranchées sous-marines d'une lune océanique. Des scientifiques militaires expérimentent sur des souches xénomorphes capables de résister à des pressions colossales, déclenchant l'arrivée de chasseurs Yautja équipés de masques et de tridents sous-marins spécialisés.",
    content: "Aliens vs. Predator: Xenogenesis (2002) explore la guerre biotechnologique dans les tranchées sous-marines d'une lune océanique. Des scientifiques militaires expérimentent sur des souches xénomorphes capables de résister à des pressions colossales, déclenchant l'arrivée de chasseurs Yautja équipés de masques et de tridents sous-marins spécialisés.",
    tags: Object.freeze(['xenogenesis_2002', 'abyssal', 'underwater', 'suboceanic', 'genetic_xeno']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_requiem_wolf_2007',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator2', 'aliens1986']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Requiem (2007 — Nettoyeur d\'élite Wolf, Predalien Chet & massacre de Gunnison)',
    universe: 'AVP',
    unlockCondition: "Éliminer le Predalien Chet sur le toit de l'hôpital de Gunnison sous l'orage",
    summary: "Déploiement du Yautja d'élite Wolf pour éradiquer l'épidémie du Predalien et dissoudre toute trace biologique dans la ville de Gunnison, Colorado.",
    body: "Aliens vs. Predator: Requiem (2007) relate la mission de confinement du vétéran Yautja Wolf. Alerté par le crash d'un vaisseau de chasse en Amérique du Nord, Wolf utilise des fioles de liquide bleu corrosif pour dissoudre les cadavres infectés, déployant son double canon à plasma combiné et son fouet tranchant pour éliminer l'hybride Predalien Chet.",
    content: "Aliens vs. Predator: Requiem (2007) relate la mission de confinement du vétéran Yautja Wolf. Alerté par le crash d'un vaisseau de chasse en Amérique du Nord, Wolf utilise des fioles de liquide bleu corrosif pour dissoudre les cadavres infectés, déployant son double canon à plasma combiné et son fouet tranchant pour éliminer l'hybride Predalien Chet.",
    tags: Object.freeze(['requiem_2007', 'wolf_predator', 'predalien_chet', 'gunnison', 'acid_cleanup']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_annual_leashed_1999',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator2', 'aliens1986']),

    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Annual - Leashed (1999 — Chiens de guerre Yautja asservis, arène clandestine & révolte)',
    universe: 'AVP',
    unlockCondition: "Libérer les bêtes de traque captives et abattre les négriers d'arène",
    summary: "Drame d'arène clandestine où des molosses Yautja enchaînés et manipulés par des esclavagistes humains sont libérés par un maître de meute vengeur.",
    body: "Aliens vs. Predator: Annual - Leashed (1999) explore le lien symbiotique entre les chasseurs Yautja et leurs chiens de traque modifiés. Capturés par un syndicat de contrebandiers d'arène, les molosses sont exploités dans des combats clandestins contre des xénomorphes jusqu'à ce que leur dresseur Yautja infiltre le complexe et massacre les tortionnaires.",
    content: "Aliens vs. Predator: Annual - Leashed (1999) explore le lien symbiotique entre les chasseurs Yautja et leurs chiens de traque modifiés. Capturés par un syndicat de contrebandiers d'arène, les molosses sont exploités dans des combats clandestins contre des xénomorphes jusqu'à ce que leur dresseur Yautja infiltre le complexe et massacre les tortionnaires.",
    tags: Object.freeze(['annual_leashed_1999', 'predator_hounds', 'arena_gladiators', 'slaving_ring', 'retribution']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_prey_to_the_heavens_2010',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Prey to the Heavens (2010 — Émeutes urbaines, clan Yautja ancestral & rébellion Bad Blood)',
    universe: 'PREDATOR',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predator2', 'predators2010']),
    unlockCondition: "Éliminer le chef des renégats Bad Blood dans le quartier général fortifié",
    summary: "Guerre intestine sanglante où un clan Yautja traditionnel débarque en zone de guerre civile pour traquer et exterminer une faction de chasseurs déchus sans honneur.",
    body: "Predator: Prey to the Heavens (2010) de John Arcudi met en scène un conflit fratricide majeur. Alors qu'une république instable s'effondre dans les violences de rue, des Bad Bloods massacrent civils et soldats sans distinction. Un clan Yautja traditionnel dépêche ses arbitres d'élite pour purifier le monde et infliger le châtiment suprême aux hérétiques.",
    content: "Predator: Prey to the Heavens (2010) de John Arcudi met en scène un conflit fratricide majeur. Alors qu'une république instable s'effondre dans les violences de rue, des Bad Bloods massacrent civils et soldats sans distinction. Un clan Yautja traditionnel dépêche ses arbitres d'élite pour purifier le monde et infliger le châtiment suprême aux hérétiques.",
    tags: Object.freeze(['prey_to_the_heavens_2010', 'bad_bloods', 'civil_war', 'honor_code', 'enforcers']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_dark_ages_1348',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Dark Ages (1348 — Peste noire en Angleterre, chevaliers templiers & duels féodaux)',
    universe: 'PREDATOR',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predatorArchives', 'prey2022']),
    unlockCondition: "Vaincre le chevalier templier en armure de plates dans la crypte du donjon",
    summary: "Traque ancestrale au milieu du XIVe siècle où des chevaliers templiers lourdement cuirassés affrontent un prédateur solitaire au cœur des brumes anglaises dévastées par la peste.",
    body: "Predator: Dark Ages (1348) transpose le rituel de chasse dans l'Angleterre médiévale frappée par la peste noire. Des chevaliers templiers aguerris découvrent qu'un démon invisible s'en prend aux garnisons de leurs châteaux forts. Les épées bâtardes en acier de Damas et les arbalètes lourdes se heurtent à la technologie ancestrale du chasseur d'outre-monde.",
    content: "Predator: Dark Ages (1348) transpose le rituel de chasse dans l'Angleterre médiévale frappée par la peste noire. Des chevaliers templiers aguerris découvrent qu'un démon invisible s'en prend aux garnisons de leurs châteaux forts. Les épées bâtardes en acier de Damas et les arbalètes lourdes se heurtent à la technologie ancestrale du chasseur d'outre-monde.",
    tags: Object.freeze(['dark_ages_1348', 'medieval', 'templar', 'knight', 'swords']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_cold_war_siberia_1991',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: Cold War - Siberia (1991 — Taïga gelée, commandos Spetsnaz & traque sub-zéro)',
    universe: 'PREDATOR',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predator2', 'predatorArchives']),
    unlockCondition: "Intercepter l'escouade Spetsnaz Alpha retranchée dans le bunker sibérien",
    summary: "Affrontement glacial dans la toundra sibérienne entre des commandos d'élite soviétiques et un chasseur Yautja équipé d'une armure thermique cryo-régulée.",
    body: "Predator: Cold War - Siberia (1991) de Mark Verheiden plonge la traque dans les steppes glacées de l'extrême-orient russe. Le crash d'un module Yautja mobilise une unité d'élite des Spetsnaz armée de fusils d'assaut et de grenades lourdes. Le prédateur adapte son armure aux températures négatives extrêmes, exploitant le blizzard pour décimer le convoi.",
    content: "Predator: Cold War - Siberia (1991) de Mark Verheiden plonge la traque dans les steppes glacées de l'extrême-orient russe. Le crash d'un module Yautja mobilise une unité d'élite des Spetsnaz armée de fusils d'assaut et de grenades lourdes. Le prédateur adapte son armure aux températures négatives extrêmes, exploitant le blizzard pour décimer le convoi.",
    tags: Object.freeze(['cold_war_siberia_1991', 'spetsnaz', 'sub_zero', 'tundra', 'soviet']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_pred_lost_expedition_1912',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Predator: The Lost Expedition (1912 — Antarctique, baleiniers abandonnés & banquise séculaire)',
    universe: 'PREDATOR',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['predator1987', 'predatorArchives', 'avp2004']),
    unlockCondition: "Surmonter le blizzard et explorer la station baleinière engloutie dans les glaces",
    summary: "Drame polaire au début du XXe siècle où une expédition d'exploration antarctique découvre les vestiges d'une chasse millénaire figée dans la glace éternelle.",
    body: "Predator: The Lost Expedition (1912) relate l'exploration tragique de la banquise antarctique par un équipage de marins et de scientifiques. Coincés dans les glaces dérivantes, ils découvrent une station de pêche aux baleines abandonnée jonchée de crânes humains et de carapaces xénomorphes fossilisées avant de réveiller un prédateur endormi en stase cryogénique.",
    content: "Predator: The Lost Expedition (1912) relate l'exploration tragique de la banquise antarctique par un équipage de marins et de scientifiques. Coincés dans les glaces dérivantes, ils découvrent une station de pêche aux baleines abandonnée jonchée de crânes humains et de carapaces xénomorphes fossilisées avant de réveiller un prédateur endormi en stase cryogénique.",
    tags: Object.freeze(['lost_expedition_1912', 'antarctica', 'whalers', 'ice_pack', 'stasis']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_earth_war_1990',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Earth War (1990 — Chute de la Terre, mégapoles en ruines & sauvetage de Ripley)',
    universe: 'ALIEN',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'aliens1986', 'alienRomulus2024']),
    unlockCondition: "Évacuer les survivants civils des ruines dévastées de Paris avant le bombardement orbital",
    summary: "Point culminant de l'infestation mondiale de la Terre où les armées humaines mènent des combats d'arrière-garde désespérés contre des milliards de xénomorphes.",
    body: "Aliens: Earth War (1990) par Mark Verheiden décrit l'apocalypse biologique sur Terre. Les xénomorphes ont envahi les continents entiers, contraignant l'humanité à fuir vers des colonies orbitales. Le retour d'Ellen Ripley avec Wilks et Billie scelle la dernière tentative de frappe chirurgicale sur les ruches européennes dévastées.",
    content: "Aliens: Earth War (1990) par Mark Verheiden décrit l'apocalypse biologique sur Terre. Les xénomorphes ont envahi les continents entiers, contraignant l'humanité à fuir vers des colonies orbitales. Le retour d'Ellen Ripley avec Wilks et Billie scelle la dernière tentative de frappe chirurgicale sur les ruches européennes dévastées.",
    tags: Object.freeze(['earth_war_1990', 'earth_infestation', 'ripley', 'ruins_paris', 'apocalypse']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_space_marines_1992',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Space Marines Operations (1992 — Armures lourdes de combat, escouades d\'assaut & méchas)',
    universe: 'ALIEN',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['aliens1986', 'alienIsolation2014', 'colonialMarineCorps']),
    unlockCondition: "Repousser la contre-attaque de l'essaim avec l'armure d'assaut exo-squelette",
    summary: "Déploiement des unités de Space Marines les plus lourdement armées de l'USCM, dotées d'armures de saut motorisées et d'armes à impulsion de nouvelle génération.",
    body: "Aliens: Space Marines Operations (1992) formalise la doctrine militaire d'écrasement de ruche. Équipés de harnais mécatroniques de soutien et de canons automatiques de gros calibre, ces commandos spécialisés sont parachutés au plus profond des nids pour désintégrer les défenses d'oeufs et les prétoriens royaux.",
    content: "Aliens: Space Marines Operations (1992) formalise la doctrine militaire d'écrasement de ruche. Équipés de harnais mécatroniques de soutien et de canons automatiques de gros calibre, ces commandos spécialisés sont parachutés au plus profond des nids pour désintégrer les défenses d'oeufs et les prétoriens royaux.",
    tags: Object.freeze(['space_marines_1992', 'exoskeleton', 'heavy_armor', 'uscm_elite', 'strike_division']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_dust_to_dust_2018',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens: Dust to Dust (2018 — Colonie minière de Trono, coursives pressurisées & fuite maternelle)',
    universe: 'ALIEN',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'aliens1986', 'alienIsolation2014']),
    unlockCondition: "Sécuriser le sas de dépressurisation pour permettre l'amarrage de la navette de secours",
    summary: "Récit haletant d'évacuation de la colonie de Trono où une mère et son fils luttent à travers les conduites d'aération pour échapper à un essaim de xénomorphes implacable.",
    body: "Aliens: Dust to Dust (2018) de Gabriel Hardman dépeint la panique brute d'une colonie minière isolée submergée par l'infection. Dans le dédale des niveaux industriels poussiéreux, les survivants désarmés ne peuvent compter que sur leur vélocité et l'isolation des portes blindées face aux guerriers surgissant des plafonds.",
    content: "Aliens: Dust to Dust (2018) de Gabriel Hardman dépeint la panique brute d'une colonie minière isolée submergée par l'infection. Dans le dédale des niveaux industriels poussiéreux, les survivants désarmés ne peuvent compter que sur leur vélocité et l'isolation des portes blindées face aux guerriers surgissant des plafonds.",
    tags: Object.freeze(['dust_to_dust_2018', 'trono_colony', 'evacuation', 'survival_horror', 'hardman']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_alien_thaw_2023',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Alien: Thaw (2023 — Lune glacée LV-695, forages géothermiques & nid réveillé)',
    universe: 'ALIEN',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['alien1979', 'alienRomulus2024', 'alienIsolation2014']),
    unlockCondition: "Neutraliser le spécimen alpha extrait des carottes de glace millénaires",
    summary: "Découverte effroyable sur la lune désolée LV-695 où des forages cryogéniques percent une calotte polaire pour réveiller une ruche ancestrale parfaitement préservée.",
    body: "Alien: Thaw (2023) par Declan Shalvey explore les risques de l'ingénierie cryogénique spatiale. Une équipe de scientifiques en quête d'eau potable sur LV-695 fore dans les profondeurs glaciaires et réchauffe par inadvertance des spores xénomorphes emprisonnées depuis des éons, transformant le complexe de recherche en piège mortel hermétique.",
    content: "Alien: Thaw (2023) par Declan Shalvey explore les risques de l'ingénierie cryogénique spatiale. Une équipe de scientifiques en quête d'eau potable sur LV-695 fore dans les profondeurs glaciaires et réchauffe par inadvertance des spores xénomorphes emprisonnées depuis des éons, transformant le complexe de recherche en piège mortel hermétique.",
    tags: Object.freeze(['alien_thaw_2023', 'lv695', 'ice_drilling', 'cryogenics', 'shalvey']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_aliens_vs_predator_2_monolith_2001',
    entryType: 'codex',
    category: 'chroniques',
    title: 'Aliens versus Predator 2 (2001 — Planète LV-1201, modules Forward Observation & Reine Empereur)',
    universe: 'AVP',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator2', 'aliens1986']),
    unlockCondition: "Triompher du duel au sommet des passerelles du Pod 5 contre le Prince Yautja",
    summary: "Chef-d'œuvre du jeu vidéo tactique opposant les Marines Coloniaux, les xénomorphes de la ruche du canyon et les chasseurs Yautja d'élite sur le monde hostile LV-1201.",
    body: "Aliens versus Predator 2 (2001) développé par Monolith Productions approfondit la mythologie tripartite. Sur la planète d'observation LV-1201, Weyland-Yutani exploite des ruches géantes à des fins biotechnologiques. Un groupe de jeunes chasseurs Yautja guidé par le Prince arrive pour purifier l'avant-poste et récolter les crânes des créatures les plus redoutables.",
    content: "Aliens versus Predator 2 (2001) développé par Monolith Productions approfondit la mythologie tripartite. Sur la planète d'observation LV-1201, Weyland-Yutani exploite des ruches géantes à des fins biotechnologiques. Un groupe de jeunes chasseurs Yautja guidé par le Prince arrive pour purifier l'avant-poste et récolter les crânes des créatures les plus redoutables.",
    tags: Object.freeze(['avp2_monolith_2001', 'lv1201', 'forward_pods', 'predator_prince', 'iron_bears']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_chokehold_2004',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Chokehold (2004 — Station pénitentiaire de transit, soutes de fret & embuscades fermées)',
    universe: 'AVP',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'alien1979', 'predator2']),
    unlockCondition: "Contenir la brèche des créatures dans le corridor de quarantaine Gamma",
    summary: "Combat en milieu clos ultra-oppressant au sein d'une station spatiale de détention où gardes pénitentiaires, bêtes xénomorphes et traqueurs Yautja s'affrontent sans issue.",
    body: "Aliens vs. Predator: Chokehold (2004) condense la tension tactique dans les corridors étroits d'un centre de rétention orbital. L'intrusion d'un xénomorphe clandestin désactive les verrouillages magnétiques des cellules tandis qu'un chasseur d'honneur profite du confinement pour sélectionner méthodiquement les proies les plus belliqueuses.",
    content: "Aliens vs. Predator: Chokehold (2004) condense la tension tactique dans les corridors étroits d'un centre de rétention orbital. L'intrusion d'un xénomorphe clandestin désactive les verrouillages magnétiques des cellules tandis qu'un chasseur d'honneur profite du confinement pour sélectionner méthodiquement les proies les plus belliqueuses.",
    tags: Object.freeze(['chokehold_2004', 'prison_station', 'quarantine', 'close_quarters', 'freight_dock']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_annual_war_party_1999',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: War Party (1999 — Rite initiatique de meute, cavernes de lave & sang neuf)',
    universe: 'AVP',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator1987', 'aliens1986']),
    unlockCondition: "Surveiller l'initiation de la jeune meute de chasseurs dans la caldeira de magma",
    summary: "Régulation stricte du code d'honneur où une meute de jeunes sangs Yautja inexpérimentés doit prouver sa valeur en nettoyant une caverne volcanique infestée d'ovocytes.",
    body: "Aliens vs. Predator: War Party (1999) explore les dynamiques d'escouade chez les jeunes Yautja. Guidés par un ancien intransigeant, trois novices doivent coordonner leurs attaques au combi-stick sans recourir aux canons d'épaule automatiques afin de marquer leur front du sang acide des guerriers xénomorphes sous peine d'exil définitif.",
    content: "Aliens vs. Predator: War Party (1999) explore les dynamiques d'escouade chez les jeunes Yautja. Guidés par un ancien intransigeant, trois novices doivent coordonner leurs attaques au combi-stick sans recourir aux canons d'épaule automatiques afin de marquer leur front du sang acide des guerriers xénomorphes sous peine d'exil définitif.",
    tags: Object.freeze(['war_party_1999', 'young_bloods', 'magma_caverns', 'rite_of_passage', 'honor']),
    locationIds: Object.freeze([])
  },
  {
    id: 'lore_avp_ultimate_confrontation_2022',
    entryType: 'codex',
    category: 'chroniques',
    title: 'AVP: Ultimate Confrontation (2022 — Vaisseau monde ancien, gardes du corps royaux & duel millénaire)',
    universe: 'AVP',
    sourceTier: 'EXPANDED_LORE',
    sources: Object.freeze(['avp2004', 'predator1987', 'alienRomulus2024']),
    unlockCondition: "Terrasser le prétorien ancestral dans la salle des machines de l'arche stellaire",
    summary: "Choc titanesque au sein des coursives désolées d'une immense arche spatiale abandonnée où des anciens du Conseil Yautja affrontent la garde royale d'une ruche millénaire.",
    body: "Aliens vs. Predator: Ultimate Confrontation (2022) constitue un sommet de la confrontation canonique. Une arche de transport stellaire millénaire dérivant dans le vide interstellaire abrite une colonie xénomorphe géante protégée par des prétoriens colossaux. Des vétérans Yautja de haut rang montent à l'abordage pour clore une traque séculaire.",
    content: "Aliens vs. Predator: Ultimate Confrontation (2022) constitue un sommet de la confrontation canonique. Une arche de transport stellaire millénaire dérivant dans le vide interstellaire abrite une colonie xénomorphe géante protégée par des prétoriens colossaux. Des vétérans Yautja de haut rang montent à l'abordage pour clore une traque séculaire.",
    tags: Object.freeze(['ultimate_confrontation_2022', 'starship_hulk', 'elders', 'praetorian_guard', 'climax']),
    locationIds: Object.freeze([])
  }
,
  {
    "id": "lore_pred_blood_on_two_earths_2008",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Blood on Two Earths (2008 — Lignes temporelles divergentes & traque multidimensionnelle)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predator2_1990"
    ],
    "unlockCondition": "Pénétrer dans la faille temporelle et éliminer le seigneur de guerre dimensionnel",
    "summary": "Traque croisée à travers des réalités alternatives où des clans Yautja d'élite confrontent les tyrannies technologiques de Terres parallèles.",
    "body": "Predator: Blood on Two Earths (2008) explore les paradoxes des mondes parallèles où les prédateurs sélectionnent leurs proies parmi les commandos de régimes totalitaires alternatifs, éprouvant leurs arsenaux face à des technologies humaines uchroniques.",
    "content": "Predator: Blood on Two Earths (2008) explore les paradoxes des mondes parallèles où les prédateurs sélectionnent leurs proies parmi les commandos de régimes totalitaires alternatifs, éprouvant leurs arsenaux face à des technologies humaines uchroniques.",
    "tags": [
      "blood_on_two_earths_2008",
      "multiverse",
      "alternate_earth",
      "temporal_hunt"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_hell_and_hot_water_1997",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Hell & Hot Water (1997 — Abysses de Norvège & prédateur aquatique)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predators2010"
    ],
    "unlockCondition": "Explorer la fosse sous-marine et désactiver la balise hydro-acoustique",
    "summary": "Affrontement cauchemardesque par cent brasses de fond au large de la Norvège où des plongeurs industriels découvrent un Yautja adapté à la traque sous-marine.",
    "body": "Predator: Hell & Hot Water (Mark Verheiden, 1997) plonge dans les abysses glaciales de la mer de Norvège. Un chasseur Yautja équipé d'une bio-armure hydrodynamique et d'un masque hyperbare harcèle une mission sous-marine de carottage pétrolier dans l'obscurité totale des fosses océaniques.",
    "content": "Predator: Hell & Hot Water (Mark Verheiden, 1997) plonge dans les abysses glaciales de la mer de Norvège. Un chasseur Yautja équipé d'une bio-armure hydrodynamique et d'un masque hyperbare harcèle une mission sous-marine de carottage pétrolier dans l'obscurité totale des fosses océaniques.",
    "tags": [
      "hell_and_hot_water_1997",
      "norwegian_sea",
      "deep_sub",
      "hydro_hunt",
      "abyss"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_strangers_and_aliens_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Strange Roux (1998 — Marais de Louisiane & traqueurs de bayou)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "prey2022"
    ],
    "unlockCondition": "Traquer le pisteur fantôme dans la brume des cyprès chauves du bayou",
    "summary": "Au cœur des marécages fétides de Louisiane au XIXe siècle, traqueurs cajuns et créatures des marais affrontent un démon invisible se dissimulant dans les saules pleureurs.",
    "body": "Predator: Strange Roux (1998) installe l'horreur dans la moiteur étouffante des bayous louisianais. Les Yautja y exploitent les eaux sombres et la canopée marécageuse pour tendre des embuscades impitoyables aux chasseurs de peaux et braconniers des cours d'eau.",
    "content": "Predator: Strange Roux (1998) installe l'horreur dans la moiteur étouffante des bayous louisianais. Les Yautja y exploitent les eaux sombres et la canopée marécageuse pour tendre des embuscades impitoyables aux chasseurs de peaux et braconniers des cours d'eau.",
    "tags": [
      "strange_roux_1998",
      "louisiana_bayou",
      "swamp_trappers",
      "cajun_legends"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_demon_500_ad",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: The Norse Saga (c. 500 AD — Berserkers scandinaves & Démon du Nord)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "prey2022"
    ],
    "unlockCondition": "Résister à l'assaut des berserkers scandinaves dans la tempête de glace",
    "summary": "Confrontation sanglante en Scandinavie primitive où des chefs de guerre vikings vénèrent le prédateur comme un esprit des tempêtes et s'offrent en duel d'honneur.",
    "body": "Predator: The Norse Saga (c. 500 AD) relate l'arrivée d'une capsule de chasse Yautja dans les fjords givrés de Norvège proto-viking. Les berserkers armés de haches forgées et de lances en fer considèrent le chasseur extraterrestre comme un envoyé des dieux d'Asgard.",
    "content": "Predator: The Norse Saga (c. 500 AD) relate l'arrivée d'une capsule de chasse Yautja dans les fjords givrés de Norvège proto-viking. Les berserkers armés de haches forgées et de lances en fer considèrent le chasseur extraterrestre comme un envoyé des dieux d'Asgard.",
    "tags": [
      "norse_saga_500ad",
      "scandinavia",
      "vikings",
      "berserkers",
      "ancient_duel"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_music_of_the_spears_1996",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Music of the Spears (1996 — Symphonie de l'agonie & bio-acoustique)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Désactiver le système de captation sonique dans le studio expérimental de la Synsound",
    "summary": "Dans les entrailles de New York, un compositeur obsédé enferme des xénomorphes dans des chambres capitonnées pour enregistrer leurs hurlements et composer une œuvre culte.",
    "body": "Aliens: Music of the Spears (Yvonne Navarro, 1996) plonge dans la décadence cyber-dystopique où Damian Damon cherche la quintessence de la musique dans la terreur pure. La bio-acoustique et les fréquences résonantes de la ruche deviennent une arme de manipulation psychologique dévastatrice.",
    "content": "Aliens: Music of the Spears (Yvonne Navarro, 1996) plonge dans la décadence cyber-dystopique où Damian Damon cherche la quintessence de la musique dans la terreur pure. La bio-acoustique et les fréquences résonantes de la ruche deviennent une arme de manipulation psychologique dévastatrice.",
    "tags": [
      "music_of_the_spears_1996",
      "synsound",
      "bio_acoustics",
      "nyc_dystopia",
      "sonic_weapons"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_berserker_nemesis_1995",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Berserker (1995 — Escouades MAX, exosquelettes de choc & neuro-stimulants)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliens1986",
      "alien3_1992"
    ],
    "unlockCondition": "Vaincre l'opérateur d'exosquelette lourd en état de frénésie sous MAX-stim",
    "summary": "Déploiement d'escouades suicides blindées pilotant des armures d'assaut motorisées lourdes MAX pour broyer les ruches xénomorphes au corps-à-corps.",
    "body": "Aliens: Berserker (John Arcudi, 1995) documente l'usage extrême d'armures de combat assistées MAX par des condamnés volontaires dopés aux neuro-stimulants. Conçus pour égaler la force brute des guerriers xénomorphes, ces exosquelettes mènent des combats d'attrition dévastateurs.",
    "content": "Aliens: Berserker (John Arcudi, 1995) documente l'usage extrême d'armures de combat assistées MAX par des condamnés volontaires dopés aux neuro-stimulants. Conçus pour égaler la force brute des guerriers xénomorphes, ces exosquelettes mènent des combats d'attrition dévastateurs.",
    "tags": [
      "berserker_1995",
      "max_exosuit",
      "heavy_armor",
      "stimulants",
      "hive_breach"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_pig_1997",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Pig (1997 — Vecteurs porcins d'infection & guerre bactériologique sale)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliens1986",
      "alienRomulus2024"
    ],
    "unlockCondition": "Éradiquer le conteneur de transport biologique avant dispersion de la charge xéno",
    "summary": "Opération militaire clandestine consistant à utiliser des porcs génétiquement altérés comme hôtes porteurs de facehuggers pour infiltrer une colonie autonome.",
    "body": "Aliens: Pig (Chuck Dixon, 1997) illustre le cynisme absolu des stratèges militaires déployant des animaux de cheptel infectés pour contourner les scans de sécurité corporatifs, déclenchant des contaminations foudroyantes au cœur des cités coloniales.",
    "content": "Aliens: Pig (Chuck Dixon, 1997) illustre le cynisme absolu des stratèges militaires déployant des animaux de cheptel infectés pour contourner les scans de sécurité corporatifs, déclenchant des contaminations foudroyantes au cœur des cités coloniales.",
    "tags": [
      "pig_1997",
      "biological_warfare",
      "clandestine_vector",
      "facehugger_carrier"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_survival_2004",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Survival (2004 — Paranoïa souterraine, poussière volcanique & siège géologique)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Découvrir la cache scellée du géologue au fond de la caverne de poussière",
    "summary": "Siège étouffant au fond d'un bunker géologique sur une lune aride où un survivant solitaire sombre dans la paranoïa face aux bruits dans les conduits de climatisation.",
    "body": "Aliens: Survival (Guy Davis, 2004) explore la détresse psychologique extrême et l'isolement face à la menace tapie dans l'obscurité. Les xénomorphes exploitent les failles de ventilation et la poussière abrasive pour user la santé mentale des occupants avant de donner le coup de grâce.",
    "content": "Aliens: Survival (Guy Davis, 2004) explore la détresse psychologique extrême et l'isolement face à la menace tapie dans l'obscurité. Les xénomorphes exploitent les failles de ventilation et la poussière abrasive pour user la santé mentale des occupants avant de donner le coup de grâce.",
    "tags": [
      "survival_2004",
      "geological_bunker",
      "paranoia",
      "ventilation_stalk",
      "dust"
    ],
    "locationIds": []},
  {
    "id": "lore_avp_web_1999",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Web (1999 — Station orbitale de transit & piège en toile d'acier)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "aliens1986",
      "predator1987"
    ],
    "unlockCondition": "Déjouer le réseau de détection laser dans la toile de câbles de la station de transit",
    "summary": "Un clan de Jeunes Sangs tombe dans un piège mortel au cœur d'une immense station orbitale automatisée infestée de nids xénomorphes suspendus dans une toile de câbles d'amarrage.",
    "body": "Aliens vs. Predator: Web (Randy Stradley, 1999) plonge les initiés Yautja dans un environnement vertical et mécanique oppressant. La structure réticulaire des câbles et poutrelles forme une toile d'araignée métallique où les xénomorphes se déplacent sans bruit pour encercler les chasseurs.",
    "content": "Aliens vs. Predator: Web (Randy Stradley, 1999) plonge les initiés Yautja dans un environnement vertical et mécanique oppressant. La structure réticulaire des câbles et poutrelles forme une toile d'araignée métallique où les xénomorphes se déplacent sans bruit pour encercler les chasseurs.",
    "tags": [
      "web_1999",
      "orbital_station",
      "cable_mesh",
      "young_bloods_trap",
      "vertical_ambush"
    ],
    "locationIds": []},
  {
    "id": "lore_avp_pantha_2000",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Pantha (2000 — Monde canopée toxique & traqueurs cybernétiques)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator1987"
    ],
    "unlockCondition": "Triompher du duel d'embuscade sur les branches maîtresses de la jungle de Pantha",
    "summary": "Chasse sauvage au sommet des arbres millénaires du monde de Pantha entre prédateurs d'élite, félin cyber-implanté et coureurs xénomorphes arboricoles.",
    "body": "Aliens vs. Predator: Pantha (2000) explore la canopée vertigineuse d'une jungle mortelle où chaque niveau d'altitude est disputé par des bio-formes létales. Les Yautja y adaptent leurs griffes et leurs filets pour combattre en suspension au-dessus des gouffres végétaux.",
    "content": "Aliens vs. Predator: Pantha (2000) explore la canopée vertigineuse d'une jungle mortelle où chaque niveau d'altitude est disputé par des bio-formes létales. Les Yautja y adaptent leurs griffes et leurs filets pour combattre en suspension au-dessus des gouffres végétaux.",
    "tags": [
      "pantha_2000",
      "canopy_jungle",
      "cyber_feline",
      "arbor_stalkers"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_deadliest_species_trophy_1995",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Deadliest of the Species (1995 — Mégalopole Skylark & trophée de Big Mama)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "alien1979",
      "predator2_1990"
    ],
    "unlockCondition": "Nettoyer le dôme supérieur de Skylark aux côtés du champion Yautja Big Mama",
    "summary": "Dans la métropole suspendue de Skylark, la guerrière synthétique Caryn Delacroix et la chasseresse Yautja Big Mama s'allient pour anéantir des vagues de xénomorphes génétiquement reprogrammés.",
    "body": "Aliens vs. Predator: Deadliest of the Species (Chris Claremont, 1995) met en scène une odyssée visionnaire où la technologie d'IA Weyland et la culture martiale Yautja se croisent pour préserver le destin génétique des deux espèces contre les corruptions transhumaines.",
    "content": "Aliens vs. Predator: Deadliest of the Species (Chris Claremont, 1995) met en scène une odyssée visionnaire où la technologie d'IA Weyland et la culture martiale Yautja se croisent pour préserver le destin génétique des deux espèces contre les corruptions transhumaines.",
    "tags": [
      "deadliest_species_1995",
      "big_mama",
      "skylark_megalopolis",
      "caryn_delacroix"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_clonage_complex_lv742_2003",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Extinction - Genesis Labs (2003 — Laboratoires de clonage & souches pures LV-742)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "alienRomulus2024"
    ],
    "unlockCondition": "Détruire les cuves d'incubation xénomorphe du complexe souterrain de LV-742",
    "summary": "Infiltration d'un complexe de biotechnologie sous-terraine de la Weyland-Yutani dédié au clonage de reines et à la création de spécimens hybrides d'assaut.",
    "body": "Aliens versus Predator: Extinction - Genesis Labs (2003) détaille les expérimentations génétiques de pointe menées par le Dr Kadinsky sur la planète LV-742. Les Yautja considèrent ces laboratoires comme une profanation suprême du grand cycle de la chasse et engagent une guerre d'éradication sans quartier.",
    "content": "Aliens versus Predator: Extinction - Genesis Labs (2003) détaille les expérimentations génétiques de pointe menées par le Dr Kadinsky sur la planète LV-742. Les Yautja considèrent ces laboratoires comme une profanation suprême du grand cycle de la chasse et engagent une guerre d'éradication sans quartier.",
    "tags": [
      "extinction_genesis_2003",
      "lv742",
      "cloning_labs",
      "kadinsky",
      "pure_strains"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_blood_feud_kenshi_clan_1993",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Blood Feud (1993 — Maître sabreur aveugle Kenshi & duels d'honneur)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predator2_1990"
    ],
    "unlockCondition": "Remporter le duel rituel au corps-à-corps sans activer le camouflage optique",
    "summary": "Duel rituel entre un champion Yautja adepte du combat au corps-à-corps et un maître épéiste aveugle guidé par l'acuité sensorielle pure.",
    "body": "Predator: Blood Feud (Neal Barrett Jr., 1993) met en scène la confrontation d'un guerrier Predator honorant la tradition du duel sans camouflage face à un kendoka aveugle dont l'ouïe surpasse le système de ciblage optique.",
    "content": "Predator: Blood Feud (Neal Barrett Jr., 1993) met en scène la confrontation d'un guerrier Predator honorant la tradition du duel sans camouflage face à un kendoka aveugle dont l'ouïe surpasse le système de ciblage optique.",
    "tags": [
      "blood_feud_1993",
      "kenshi_master",
      "blind_swordsman",
      "honor_duel",
      "uncloaked_clash"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_invaders_from_the_fourth_dimension_1994",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: 4th Dimension (1994 — Failles temporelles & traqueurs multidimensionnels)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predator2_1990"
    ],
    "unlockCondition": "Intercepter la faille chronotopique dans les décors de cinéma abandonnés",
    "summary": "Chasse temporelle à travers les distorsions d'un tournage de science-fiction des années 1950 envahi par des prédateurs interdimensionnels.",
    "body": "Predator: Invaders from the Fourth Dimension (1994) explore l'incursion de Yautja traquant des proies à travers des failles quantiques où les décors rétro-futuristes deviennent un terrain de chasse mortellement réel.",
    "content": "Predator: Invaders from the Fourth Dimension (1994) explore l'incursion de Yautja traquant des proies à travers des failles quantiques où les décors rétro-futuristes deviennent un terrain de chasse mortellement réel.",
    "tags": [
      "fourth_dimension_1994",
      "temporal_rift",
      "retro_scifi",
      "quantum_stalk",
      "multiverse_prey"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_homeworld_yautja_prime_legends",
    "entryType": "codex",
    "category": "technologie",
    "title": "Yautja Prime: Traditions & Arènes (Cités mégalithiques & épreuves initiatiques)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predators2010"
    ],
    "unlockCondition": "Survivre au rite d'ordalie dans les fosses de basalte et de lave",
    "summary": "Architecture colossale des cités de Yautja Prime, où les jeunes guerriers affrontent des créatures captives dans des fosses de lave et de roche volcanique.",
    "body": "Les légendes du monde natal Yautja décrivent des arènes cyclopéennes où la hiérarchie des clans se forge dans le sang. Les Young Bloods doivent prouver leur bravoure face aux fauves les plus redoutables de la galaxie.",
    "content": "Les légendes du monde natal Yautja décrivent des arènes cyclopéennes où la hiérarchie des clans se forge dans le sang. Les Young Bloods doivent prouver leur bravoure face aux fauves les plus redoutables de la galaxie.",
    "tags": [
      "yautja_prime_legends",
      "basalt_arena",
      "initiation_pits",
      "clan_hierarchy",
      "molten_rock"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_demon_of_the_andes_1532",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Démon des Andes (1532 — Conquistadors & chasseur des citadelles incas)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "prey2022"
    ],
    "unlockCondition": "Neutraliser l'avant-garde des conquistadors sur les sentiers escarpés de la cordillère",
    "summary": "Traque dans les hauteurs vertigineuses des Andes où un clan de conquistadors espagnols et des guerriers incas se heurtent à un prédateur brandissant des lames d'obsidienne.",
    "body": "Dans les forteresses de pierre des Andes en 1532, un champion Yautja adapte sa panoplie aux lames tranchantes d'obsidienne et aux embuscades de haute altitude, devenant le Démon Protecteur des temples secrets.",
    "content": "Dans les forteresses de pierre des Andes en 1532, un champion Yautja adapte sa panoplie aux lames tranchantes d'obsidienne et aux embuscades de haute altitude, devenant le Démon Protecteur des temples secrets.",
    "tags": [
      "andes_1532",
      "inca_citadel",
      "conquistadors",
      "obsidian_blades",
      "mountain_stalker"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_sacrifice_1993",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Sacrifice (1993 — Colonie isolée & culte d'apaisement du monstre)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Purger l'autel de sacrifice dans la cour intérieure du monastère colonial",
    "summary": "Sur une colonie recluse et désertique, des colons terrifiés vénèrent un xénomorphe comme une divinité vengeresse en lui offrant des sacrifices périodiques.",
    "body": "Aliens: Sacrifice (Peter Milligan, Paul Johnson, 1993) dépeint la dérive fanatique de colons abandonnés par l'Union des Mondes qui transforment la menace xénomorphe en culte sacrificiel avant qu'une survivante brise l'illusion.",
    "content": "Aliens: Sacrifice (Peter Milligan, Paul Johnson, 1993) dépeint la dérive fanatique de colons abandonnés par l'Union des Mondes qui transforment la menace xénomorphe en culte sacrificiel avant qu'une survivante brise l'illusion.",
    "tags": [
      "sacrifice_1993",
      "monastery_colony",
      "xeno_cult",
      "religious_zealots",
      "peter_milligan"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_stalker_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Stalker (1998 — Ère viking & fléau de la bête des glaces)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Vaincre le traqueur des glaces dans la galerie souterraine du fjord minier",
    "summary": "Au IXe siècle, des guerriers vikings assiégés dans un fjord gelé affrontent une créature des ténèbres réveillée dans une mine de fer.",
    "body": "Aliens: Stalker (David Michelinie, 1998) transpose la menace du xénomorphe à l'époque médiévale scandinave. Les épées d'acier damassé et les torches de poix fondent sous l'acide du fléau des profondeurs.",
    "content": "Aliens: Stalker (David Michelinie, 1998) transpose la menace du xénomorphe à l'époque médiévale scandinave. Les épées d'acier damassé et les torches de poix fondent sous l'acide du fléau des profondeurs.",
    "tags": [
      "stalker_1998",
      "viking_era",
      "iron_mine",
      "ice_fiend",
      "david_michelinie"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_crusade_2001",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Crusade (2001 — Flotte de reconquête & assauts orbitaux massifs)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliens1986",
      "alien3_1992"
    ],
    "unlockCondition": "Établir la tête de pont orbitale au-dessus des complexes infestés de bordure",
    "summary": "Offensive militaire majeure lancée par les forces coalisées pour purger un système industriel lourdement infesté par une mégasouche xénomorphe.",
    "body": "Aliens: Crusade (James Vance, 2001) met en scène la logistique colossale de l'USCM et des brigades de combat d'assaut orbital confrontées à des complexes entiers transformés en gigantesques nids bio-mécaniques.",
    "content": "Aliens: Crusade (James Vance, 2001) met en scène la logistique colossale de l'USCM et des brigades de combat d'assaut orbital confrontées à des complexes entiers transformés en gigantesques nids bio-mécaniques.",
    "tags": [
      "crusade_2001",
      "orbital_strike",
      "uscm_coalition",
      "industrial_mega_hive",
      "james_vance"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_infiltrator_2020",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Infiltrator (2020 — Station Pala & protocoles mutagènes Weyland)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Sécuriser les journaux de recherche mutagène du laboratoire souterrain de Pala Station",
    "summary": "Chute dramatique de la station de recherche Pala où des scientifiques Weyland-Yutani ont inoculé le pathogène noir à des spécimens vivants avant la catastrophe.",
    "body": "Aliens: Infiltrator (Weston Ochse, 2020, préquelle officielle à Aliens: Fireteam Elite) documente les expériences sur le pathogène mutagène et les modifications comportementales des gardes de sécurité de Pala Station.",
    "content": "Aliens: Infiltrator (Weston Ochse, 2020, préquelle officielle à Aliens: Fireteam Elite) documente les expériences sur le pathogène mutagène et les modifications comportementales des gardes de sécurité de Pala Station.",
    "tags": [
      "infiltrator_2020",
      "pala_station",
      "black_pathogen",
      "weyland_security",
      "weston_ochse"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_allies_and_enemies_2005",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Allies and Enemies (2005 — Trêve de bordure & coalition de survie)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "aliens1986",
      "predator1987"
    ],
    "unlockCondition": "Coordonner les tirs défensifs avec les marines retranchés sur la ligne de crête",
    "summary": "Tensions mortelles et alliance de fortune entre un contingent de l'USCM et un clan Yautja assiégés par un raz-de-marée de guerriers xénomorphes.",
    "body": "Aliens vs. Predator: Allies and Enemies (2005) montre comment l'impératif de survie face à une marée noire de xénomorphes force marines coloniaux et guerriers Yautja à coordonner leurs tirs et leurs pièges.",
    "content": "Aliens vs. Predator: Allies and Enemies (2005) montre comment l'impératif de survie face à une marée noire de xénomorphes force marines coloniaux et guerriers Yautja à coordonner leurs tirs et leurs pièges.",
    "tags": [
      "allies_and_enemies_2005",
      "border_truce",
      "uscm_yautja_alliance",
      "swarm_defense",
      "ridge_stand"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_blood_pact_2012",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Blood Pact (2012 — Pacte de sang mercenaire & initiation conjointe)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator2_1990"
    ],
    "unlockCondition": "Graver le glyphe d'alliance sur le plastron après l'élimination de la génitrice",
    "summary": "Récit d'un pacte d'honneur scellé au plasma entre mercenaires d'élite de la bordure extérieure et Young Bloods Yautja pour détruire une reine mutante.",
    "body": "Dans Aliens vs. Predator: Blood Pact (2012), le respect martial mutuel entre chasseurs d'élite dépasse les barrières d'espèces. Chaque combattant grave le symbole du clan sur son armure avant l'assaut final.",
    "content": "Dans Aliens vs. Predator: Blood Pact (2012), le respect martial mutuel entre chasseurs d'élite dépasse les barrières d'espèces. Chaque combattant grave le symbole du clan sur son armure avant l'assaut final.",
    "tags": [
      "blood_pact_2012",
      "mercenary_pact",
      "young_bloods",
      "clan_glyph",
      "joint_initiation"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_predalien_chet_outbreak_2007",
    "entryType": "codex",
    "category": "xenomorphes",
    "title": "AVP: Requiem - Predalien Chet (2007 — Gestation fœtale directe & hybride suprême)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "avpRequiem2007"
    ],
    "unlockCondition": "Examiner le site d'infection obstétrique dans la maternité de Gunnison",
    "summary": "Analyse anatomique et reproductive du Predalien surnommé Chet à Gunnison : implantation directe par gorge et fécondation multiple accélérée.",
    "body": "Aliens vs. Predator: Requiem (2007) introduit le Predalien 'Chet', hybride monstrueux né d'un facehugger ayant fécondé un Elder Yautja. Doté de mandibules, de dreadlocks cutanés et d'une force titanesque, il bypass le cycle traditionnel en implantant des embryons multiples directement dans les hôtes.",
    "content": "Aliens vs. Predator: Requiem (2007) introduit le Predalien 'Chet', hybride monstrueux né d'un facehugger ayant fécondé un Elder Yautja. Doté de mandibules, de dreadlocks cutanés et d'une force titanesque, il bypass le cycle traditionnel en implantant des embryons multiples directement dans les hôtes.",
    "tags": [
      "predalien_chet_2007",
      "gunnison_hospital",
      "direct_implantation",
      "mandibles_dreadlocks",
      "yautja_hybrid"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_fireteam_elite_pathogen_war_2022",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Endeavor & Guerre Pathogène (2022 — Raffinerie Katanga & ruches mutantes)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "aliens1986",
      "predator1987"
    ],
    "unlockCondition": "Évacuer le secteur de maintenance de la raffinerie Katanga sous assaut continu",
    "summary": "Opérations conjointes de frappe de l'USS Endeavor sur la raffinerie Katanga pour stopper la prolifération de xénomorphes contaminés par le mutagen noir.",
    "body": "Aliens: Fireteam Elite (Cold Iron Studios, 2021-2022) déploie les escouades de choc de l'USS Endeavor dans la raffinerie en orbite de LV-895. Les forces coloniales et les sentinelles Yautja de passage s'y affrontent au milieu de couveuses pathogènes ultra-agressives.",
    "content": "Aliens: Fireteam Elite (Cold Iron Studios, 2021-2022) déploie les escouades de choc de l'USS Endeavor dans la raffinerie en orbite de LV-895. Les forces coloniales et les sentinelles Yautja de passage s'y affrontent au milieu de couveuses pathogènes ultra-agressives.",
    "tags": [
      "fireteam_elite_2022",
      "uss_endeavor",
      "katanga_refinery",
      "lv895_pathogen",
      "pathogen_war"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_dark_river_verheiden_1996",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Dark River (1996 — Jungle amazonienne & quête de Dutch)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predator2_1990"
    ],
    "unlockCondition": "Retrouver la trace du campement d'Arnon Schaefer dans le bassin amazonien",
    "summary": "Le détective John Schaefer s'enfonce dans le bassin impénétrable de l'Amazone pour retrouver son frère Dutch, affrontant un prédateur déterminé à venger le Jungle Hunter.",
    "body": "Predator: Dark River (Mark Verheiden, 1996) prolonge la rivalité sanglante entre la lignée Schaefer et les clans Yautja. Dans les marécages et affluents sauvages de l'Amérique du Sud, la guerre psychologique et les embuscades fluviales atteignent une intensité paroxystique.",
    "content": "Predator: Dark River (Mark Verheiden, 1996) prolonge la rivalité sanglante entre la lignée Schaefer et les clans Yautja. Dans les marécages et affluents sauvages de l'Amérique du Sud, la guerre psychologique et les embuscades fluviales atteignent une intensité paroxystique.",
    "tags": [
      "dark_river_1996",
      "amazon_basin",
      "schaefer_brothers",
      "river_stalker",
      "verheiden"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_kindred_fleener_creek_1996",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Kindred (1996 — Comté de Fleener Creek & double traque)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predator2_1990"
    ],
    "unlockCondition": "Identifier les trophées clandestins dans la vieille scierie abandonnée",
    "summary": "Traque croisée dans une scierie et les forêts du nord-ouest où un shérif traque un tueur en série pendant qu'un Predator évalue lequel des deux est la proie digne du trophée suprême.",
    "body": "Predator: Kindred (Jason R. Lamb, Scott Tolson, 1996) met en scène le code d'honneur Yautja confronté à la perversité d'un assassin humain sans honneur. Le chasseur épargne les innocents pour cibler exclusivement le monstre qui sème la mort dans la communauté.",
    "content": "Predator: Kindred (Jason R. Lamb, Scott Tolson, 1996) met en scène le code d'honneur Yautja confronté à la perversité d'un assassin humain sans honneur. Le chasseur épargne les innocents pour cibler exclusivement le monstre qui sème la mort dans la communauté.",
    "tags": [
      "kindred_1996",
      "fleener_creek",
      "serial_killer_prey",
      "sawmill_ambush",
      "code_of_honor"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_xenogenesis_subzero_1999",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Xenogenesis (1999 — Escouade Sub-Zero & armures de capture)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator1987",
      "predator2_1990"
    ],
    "unlockCondition": "Désactiver les pièges cryogéniques du commando d'intervention Sub-Zero",
    "summary": "Les commandos cybernétiques de l'équipe Sub-Zero déploient des exo-blindages cryogéniques pour capturer des Yautja vivants et dérober leur technologie stellaire.",
    "body": "Predator: Xenogenesis (Ian Edginton, Mel Rubi, 1999) explore les dérives militaristes d'entreprises privées qui tentent d'inverser le statut de prédateur et de proie en tendant des pièges technologiques complexes aux vaisseaux Yautja infiltrés.",
    "content": "Predator: Xenogenesis (Ian Edginton, Mel Rubi, 1999) explore les dérives militaristes d'entreprises privées qui tentent d'inverser le statut de prédateur et de proie en tendant des pièges technologiques complexes aux vaisseaux Yautja infiltrés.",
    "tags": [
      "xenogenesis_1999",
      "subzero_squad",
      "cryo_capture",
      "yautja_tech_theft",
      "ian_edginton"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_hunters_and_hunted_reavers_2018",
    "entryType": "codex",
    "category": "chroniques",
    "title": "The Predator: Hunters and Hunted (2018 — Opération Reavers & Fugitive)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "thePredator2018",
      "predator1987"
    ],
    "unlockCondition": "Sécuriser le site de crash de la nacelle de sauvetage en Amérique centrale",
    "summary": "Les Reavers, unité d'assaut d'élite du projet Stargazer dirigée par Roger McKenna, affrontent pour la première fois le Fugitive Predator dans la jungle d'Amérique centrale.",
    "body": "The Predator: Hunters and Hunted (James A. Moore, roman préquelle officiel, 2018) retrace les premières tentatives de confinement tactique de Stargazer. Les protocoles de détection thermique et les munitions au phosphore se heurtent à la brutalité adaptative du Fugitive.",
    "content": "The Predator: Hunters and Hunted (James A. Moore, roman préquelle officiel, 2018) retrace les premières tentatives de confinement tactique de Stargazer. Les protocoles de détection thermique et les munitions au phosphore se heurtent à la brutalité adaptative du Fugitive.",
    "tags": [
      "hunters_hunted_2018",
      "reavers_squad",
      "stargazer_origins",
      "fugitive_crash",
      "james_moore"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_earth_war_female_war_1990",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Earth War (1990 — Invasion de la Terre & vol de la Reine Mère)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliens1986",
      "alien1979"
    ],
    "unlockCondition": "Infiltrer le nid central de la Terre dévastée aux côtés de Billie et Wilks",
    "summary": "La Terre tombée sous le joug des ruches xénomorphes, une expédition désespérée menée par Billie et Wilks infiltre le monde d'origine alien pour enlever la Reine Mère.",
    "body": "Aliens: Earth War / The Female War (Mark Verheiden, Steve Perry, 1990) constitue le grand final de la trilogie Dark Horse fondatrice. Le plan audacieux de faire converger toutes les ruches terrestres vers un point d'impact atomique grâce aux phéromones de la Reine Mère scelle le destin de l'humanité.",
    "content": "Aliens: Earth War / The Female War (Mark Verheiden, Steve Perry, 1990) constitue le grand final de la trilogie Dark Horse fondatrice. Le plan audacieux de faire converger toutes les ruches terrestres vers un point d'impact atomique grâce aux phéromones de la Reine Mère scelle le destin de l'humanité.",
    "tags": [
      "earth_war_1990",
      "female_war",
      "queen_mother_theft",
      "earth_infestation",
      "steve_perry"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_genocide_red_swarm_1991",
    "entryType": "codex",
    "category": "xenomorphes",
    "title": "Aliens: Genocide (1991 — Guerre civile des ruches & souche rouge de Charon)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliens1986",
      "alien3_1992"
    ],
    "unlockCondition": "Récolter des échantillons de gelée royale Xeno-Zip au cœur du carnage des ruches",
    "summary": "Schisme biologique total entre les xénomorphes noirs originels et une sous-espèce mutante rouge issue d'une reine altérée sur la planète d'origine alien.",
    "body": "Aliens: Genocide (Mike Richardson, John Arcudi, Damon Willis, 1991) expose une guerre d'extermination totale entre deux castes xénomorphes concurrentes pour la domination de la biosphère, tandis que les mercenaires humains s'infiltrent pour récolter la gelée royale pure 'Xeno-Zip'.",
    "content": "Aliens: Genocide (Mike Richardson, John Arcudi, Damon Willis, 1991) expose une guerre d'extermination totale entre deux castes xénomorphes concurrentes pour la domination de la biosphère, tandis que les mercenaires humains s'infiltrent pour récolter la gelée royale pure 'Xeno-Zip'.",
    "tags": [
      "genocide_1991",
      "red_caste_xenos",
      "hive_civil_war",
      "xeno_zip_harvest",
      "john_arcudi"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_harvest_cyborg_norbert_1992",
    "entryType": "codex",
    "category": "technologie",
    "title": "Aliens: Harvest (1992 — Station cybernétique & drone biomécanique Norbert)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Intercepter la balise télémétrique du leurre synthétique Norbert dans la ruche",
    "summary": "Le Dr Mayakovsky déploie 'Norbert', un leurre synthétique sophistiqué déguisé en xénomorphe géant pour infiltrer le nid central et siphonner la gelée royale de la reine.",
    "body": "Aliens: Harvest (Jerry Prosser, Kelley Jones, 1992) est une plongée macabre et baroque dans l'obsession biomédicale. Le cyborg Norbert, bourré d'explosifs et de capteurs neuraux, permet d'observer la sociologie de la ruche de l'intérieur jusqu'au dysfonctionnement inéluctable.",
    "content": "Aliens: Harvest (Jerry Prosser, Kelley Jones, 1992) est une plongée macabre et baroque dans l'obsession biomédicale. Le cyborg Norbert, bourré d'explosifs et de capteurs neuraux, permet d'observer la sociologie de la ruche de l'intérieur jusqu'au dysfonctionnement inéluctable.",
    "tags": [
      "harvest_1992",
      "cyborg_norbert",
      "mayakovsky",
      "royal_jelly_siphon",
      "kelley_jones"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_defiance_zula_davis_2016",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Defiance (2016 — Cargo Europa & rébellion de Zula Hendricks)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien1979",
      "aliens1986"
    ],
    "unlockCondition": "Repousser l'escouade d'assaut Weyland dans les sas étanches du cargo Europa",
    "summary": "La marine coloniale blessée Zula Hendricks et l'IA synthétique Davis 01 détournent le vaisseau Europa pour éliminer méthodiquement chaque souche xénomorphe acquise par Weyland-Yutani.",
    "body": "Aliens: Defiance (Brian Wood, Tristan Jones, 2016) explore la résistance morale d'un binôme humain-synthétique traquant les bio-armes dans les stations délaissées du secteur Tientsin, défiant à la fois les ordres de la corpo et l'infaillibilité des organismes parfaits.",
    "content": "Aliens: Defiance (Brian Wood, Tristan Jones, 2016) explore la résistance morale d'un binôme humain-synthétique traquant les bio-armes dans les stations délaissées du secteur Tientsin, défiant à la fois les ordres de la corpo et l'infaillibilité des organismes parfaits.",
    "tags": [
      "defiance_2016",
      "zula_hendricks",
      "synthetic_davis_01",
      "cargo_europa",
      "brian_wood"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_sand_trap_dunes_2007",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Sand Trap (2007 — Désert de sel & embuscades à friction de sable)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator1987"
    ],
    "unlockCondition": "Neutraliser les coureurs xénomorphes émergeant des vagues de dunes de sel",
    "summary": "Sur une planète désertique balayée par des vents de silice tranchants, des chasseurs Yautja piègent des xénomorphes enfouis sous les dunes avec des mines à résonance sonore.",
    "body": "Aliens vs. Predator: Sand Trap (2007) détaille l'adaptation de l'armement Yautja aux environnements arides extrêmes. Le frottement du sable abrasif rend les systèmes de camouflage partiels, forçant les guerriers au corps-à-corps dans les crevasses de grès.",
    "content": "Aliens vs. Predator: Sand Trap (2007) détaille l'adaptation de l'armement Yautja aux environnements arides extrêmes. Le frottement du sable abrasif rend les systèmes de camouflage partiels, forçant les guerriers au corps-à-corps dans les crevasses de grès.",
    "tags": [
      "sand_trap_2007",
      "salt_dunes",
      "friction_ambush",
      "silica_winds",
      "desert_clash"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_chokehold_quarantine_2009",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Chokehold (2009 — Confinement orbital & protocole d'asphyxie)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "aliens1986"
    ],
    "unlockCondition": "Forcer l'ouverture du sas de décompression dans la zone de quarantaine scellée",
    "summary": "Siège clos dans une station de bio-recherche en détresse où une unité de confinement tente d'asphyxier un nid xénomorphe avant qu'un commando Yautja ne purge le secteur au plasma.",
    "body": "Aliens vs. Predator: Chokehold (2009) met en scène la claustrophobie absolue d'un huis clos spatial pressurisé où chaque coursive fermée devient une chambre à gaz toxique disputée entre soldats hazmat, prédateurs et abominations xénos.",
    "content": "Aliens vs. Predator: Chokehold (2009) met en scène la claustrophobie absolue d'un huis clos spatial pressurisé où chaque coursive fermée devient une chambre à gaz toxique disputée entre soldats hazmat, prédateurs et abominations xénos.",
    "tags": [
      "chokehold_2009",
      "orbital_quarantine",
      "hazmat_containment",
      "gas_purge",
      "depressurization"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_thrill_of_the_hunt_himalaya_2004",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Thrill of the Hunt (2004 — Monastère de l'Himalaya & rites millénaires)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator1987"
    ],
    "unlockCondition": "Récupérer le shuriken givrant gelé dans la crypte du temple tibétain",
    "summary": "Au cœur des sommets glacés de l'Himalaya, une pyramide Yautja dissimulée sous un monastère tibétain réveille une colonie de xénomorphes cryogénisés lors d'un cycle de chasse rituel.",
    "body": "Aliens vs. Predator: Thrill of the Hunt (Mike Kennedy, Roger Robinson, 2004) explore la tradition séculaire des chasses d'altitude où les Yautja utilisent le blizzard et le froid extrême pour éprouver la résistance thermique de leurs proies et perfectionner leurs shurikens givrants.",
    "content": "Aliens vs. Predator: Thrill of the Hunt (Mike Kennedy, Roger Robinson, 2004) explore la tradition séculaire des chasses d'altitude où les Yautja utilisent le blizzard et le froid extrême pour éprouver la résistance thermique de leurs proies et perfectionner leurs shurikens givrants.",
    "tags": [
      "thrill_of_hunt_2004",
      "himalayan_monastery",
      "subzero_pyramid",
      "tibetan_cycle",
      "mike_kennedy"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_civilized_beasts_garza_2008",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Civilized Beasts (2008 — L'instinct sauvage & rédemption d'Elena Garza)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator2_1990"
    ],
    "unlockCondition": "Coordonner la charge de rupture avec l'enquêtrice Elena Garza dans les ruelles",
    "summary": "Dans une cité frontière disputée, l'enquêtrice Elena Garza scelle un pacte d'honneur précaire avec un chef de clan Yautja pour éliminer une meute d'hybrides échappés d'un vivarium clandestin.",
    "body": "Aliens vs. Predator: Civilized Beasts (Mike Kennedy, 2008) démontre que la frontière entre bête sauvage et chasseur civilisé s'efface dans la tourmente du combat. Les Yautja y reconnaissent l'esprit indomptable des guerriers humains prêts au sacrifice pour protéger leur clan.",
    "content": "Aliens vs. Predator: Civilized Beasts (Mike Kennedy, 2008) démontre que la frontière entre bête sauvage et chasseur civilisé s'efface dans la tourmente du combat. Les Yautja y reconnaissent l'esprit indomptable des guerriers humains prêts au sacrifice pour protéger leur clan.",
    "tags": [
      "civilized_beasts_2008",
      "elena_garza",
      "hybrid_menace",
      "border_city",
      "honor_redemption"
    ],
    "locationIds": []
  },
    {
    "id": "lore_pred_no_safari_gilroy_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: No Safari (1998 — Savane africaine & braconniers de réserve)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator1_1987"
    ],
    "unlockCondition": "Traquer et neutraliser les braconniers armés dans les herbes hautes de la savane",
    "summary": "Dans les réserves arides d'Afrique de l'Est, un chasseur Yautja observe des braconniers massacrant des rhinocéros et décide d'en faire ses proies rituelles.",
    "body": "Predator: No Safari (Henry Gilroy, 1998) dépeint la justice impitoyable du code d'honneur Yautja où des braconniers équipés d'armes de chasse d'éléphants deviennent le gibier d'un prédateur se fondant dans les acacias.",
    "content": "Predator: No Safari (Henry Gilroy, 1998) dépeint la justice impitoyable du code d'honneur Yautja où des braconniers équipés d'armes de chasse d'éléphants deviennent le gibier d'un prédateur se fondant dans les acacias.",
    "tags": [
      "no_safari_1998",
      "african_savanna",
      "poachers",
      "rhino_reserve",
      "savanna_hunt"
    ],
    "locationIds": []
  },
    {
    "id": "lore_pred_blood_on_two_suns_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Blood on Two Suns (1998 — Les déserts jumeaux & chasse solaire)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator1_1987"
    ],
    "unlockCondition": "Traquer des cibles mobiles sous la diffraction thermique d'un double soleil",
    "summary": "Sur une planète désertique éclairée par deux soleils ardents, un Yautja chasse des mercenaires retranchés sous des températures extrêmes.",
    "body": "Predator: Blood on Two Suns (Jim Vance, 1998) explore la résistance physiologique des Yautja sous un rayonnement UV double et les tactiques d'approche thermique dans le sable chauffé à blanc.",
    "content": "Predator: Blood on Two Suns (Jim Vance, 1998) explore la résistance physiologique des Yautja sous un rayonnement UV double et les tactiques d'approche thermique dans le sable chauffé à blanc.",
    "tags": [
      "blood_on_two_suns_1998",
      "twin_suns",
      "desert_hunt",
      "uv_radiation",
      "solar_stealth"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_nemesis_1997",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Nemesis (1997 — Le chasseur de Whitechapel & brumes de Londres)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator2_1990"
    ],
    "unlockCondition": "Percer les brumes de smog et localiser l'émissaire Yautja des docks londoniens",
    "summary": "En 1896, le détective victorien Edward Soames traque un écorcheur extraterrestre qui utilise le smog londonien pour dissimuler ses trophées.",
    "body": "Predator: Nemesis (Mark Sumner, 1997) transporte la traque rituelle dans les ruelles pavées de l'ère victorienne où l'acier froid et la vapeur masquent les reflets du camouflage optique.",
    "content": "Predator: Nemesis (Mark Sumner, 1997) transporte la traque rituelle dans les ruelles pavées de l'ère victorienne où l'acier froid et la vapeur masquent les reflets du camouflage optique.",
    "tags": [
      "nemesis_1997",
      "victorian_london",
      "whitechapel",
      "edward_soames",
      "steampunk_atmosphere"
    ],
    "locationIds": []
  },
    {
    "id": "lore_pred_bump_in_the_night_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Bump in the Night (1998 — Embuscade nocturne en forêt suburbaine)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator2_1990"
    ],
    "unlockCondition": "Infiltrer un campement forestier dans l'obscurité totale sans émettre de son",
    "summary": "Une patrouille de jeunes éclaireurs et leurs instructeurs confrontés à une silhouette prédatrice traquant sans bruit dans les frondaisons.",
    "body": "Predator: Bump in the Night (Steve Seagle, 1998) transpose la terreur de la première rencontre avec un Yautja dans l'obscurité d'un campement isolé en forêt où chaque craquement de branche annonce la mort.",
    "content": "Predator: Bump in the Night (Steve Seagle, 1998) transpose la terreur de la première rencontre avec un Yautja dans l'obscurité d'un campement isolé en forêt où chaque craquement de branche annonce la mort.",
    "tags": [
      "bump_in_the_night_1998",
      "suburban_forest",
      "night_ambush",
      "silent_stalking",
      "acoustic_terror"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_survival_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Survival (1998 — Paranoïa géologique dans les couches profondes)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "alien_1979"
    ],
    "unlockCondition": "Survivre à la fermeture progressive des sas de sécurité géologique",
    "summary": "Dans un abri géologique hermétique, un géologue perd la raison face aux bruits étouffés d'un organisme xénomorphe infiltré dans la roche.",
    "body": "Aliens: Survival (James Vance, 1998) illustre l'horreur psychologique et la claustrophobie absolue où l'enfermement souterrain et la terreur du parasite transforment chaque ombre en condamnation à mort.",
    "content": "Aliens: Survival (James Vance, 1998) illustre l'horreur psychologique et la claustrophobie absolue où l'enfermement souterrain et la terreur du parasite transforment chaque ombre en condamnation à mort.",
    "tags": [
      "survival_1998",
      "deep_crust_mining",
      "geological_bunker",
      "paranoia_horror",
      "ventilation_stalking"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_glass_corridor_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Glass Corridor (1998 — Panique orbitale & sas de verre sous vide)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "alien_resurrection_1997"
    ],
    "unlockCondition": "Intercepter une projection de xénomorphe avant la perforation des parois de verre",
    "summary": "À bord d'un transporteur spatial civil, l'irruption d'un xénomorphe transforme une coursive panoramique suspendue dans le vide en un couloir d'abattage.",
    "body": "Aliens: Glass Corridor (David Wenzel, 1998) met en scène la vulnérabilité extrême de l'homme face au prédateur parfait dans un environnement sous vide où la moindre décharge acide entraîne une brèche atmosphérique cataclysmique.",
    "content": "Aliens: Glass Corridor (David Wenzel, 1998) met en scène la vulnérabilité extrême de l'homme face au prédateur parfait dans un environnement sous vide où la moindre décharge acide entraîne une brèche atmosphérique cataclysmique.",
    "tags": [
      "glass_corridor_1998",
      "orbital_freighter",
      "vacuum_breach",
      "refugee_panic",
      "corrosive_decompression"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_apocalypse_destroying_angels_1999",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Apocalypse - The Destroying Angels (1999 — La nécropole des Ingénieurs)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "prometheus_2012"
    ],
    "unlockCondition": "Découvrir l'autel primordial des œufs monumentaux au cœur de la nef déchue",
    "summary": "Une expédition archéologique découvre une arche cyclopéenne d'Ingénieurs renfermant des souches mères de xénomorphes gigantesques.",
    "body": "Aliens: Apocalypse (Mark Schultz, 1999) explore les origines cosmiques et démiurgiques des créatures, dévoilant des architectures biomécaniques titanesques antérieures à la mémoire humaine.",
    "content": "Aliens: Apocalypse (Mark Schultz, 1999) explore les origines cosmiques et démiurgiques des créatures, dévoilant des architectures biomécaniques titanesques antérieures à la mémoire humaine.",
    "tags": [
      "apocalypse_1999",
      "destroying_angels",
      "engineers_crypt",
      "primordial_pathogen",
      "cosmic_monuments"
    ],
    "locationIds": []
  },
    {
    "id": "lore_alien_backsplash_1993",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Backsplash (1993 — Déflagrations acides & ponts de maintenance)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "aliens_1986"
    ],
    "unlockCondition": "Neutraliser un xénomorphe blessé sans subir de projection d'hémolymphe caustique",
    "summary": "Une équipe d'entretien de station orbitale fait face aux éclaboussures caustiques dévastatrices d'un xénomorphe blessé par balles.",
    "body": "Aliens: Backsplash (1993) détaille les dangers extrêmes du sang acide sous micro-gravité où chaque goutte pulvérisée transperce cloisons et combinaisons pressurisées en quelques secondes.",
    "content": "Aliens: Backsplash (1993) détaille les dangers extrêmes du sang acide sous micro-gravité où chaque goutte pulvérisée transperce cloisons et combinaisons pressurisées en quelques secondes.",
    "tags": [
      "backsplash_1993",
      "acid_spray",
      "orbital_station",
      "microgravity_hazards",
      "corrosive_ichor"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_deadliest_of_the_species_cary_1993",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Deadliest of the Species (1993 — Elena Garza & la Reine Blanche)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "avp2004"
    ],
    "unlockCondition": "Triompher de la matriarche albinos aux côtés de l'armure hybride Yautja",
    "summary": "L'enquêtrice Elena Garza pilote un exosquelette de combat inspiré de la technologie Yautja pour défier la Reine Blanche xénomorphe.",
    "body": "Aliens vs. Predator: Deadliest of the Species (Chris Claremont, 1993) présente la collaboration légendaire entre Big Mama et Elena Garza face à une matriarche albinos colossale au cœur d'une mégalopole dévastée.",
    "content": "Aliens vs. Predator: Deadliest of the Species (Chris Claremont, 1993) présente la collaboration légendaire entre Big Mama et Elena Garza face à une matriarche albinos colossale au cœur d'une mégalopole dévastée.",
    "tags": [
      "deadliest_species_1993",
      "elena_garza",
      "big_mama",
      "white_queen",
      "exoskeleton_combat"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_war_machiko_blooding_1995",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: War (1995 — Le serment du sang de Machiko Noguchi sur Bunda)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator1_1987"
    ],
    "unlockCondition": "Prendre position entre deux factions martiales pour sauver les civils sans défense",
    "summary": "Initié au clan de Dachande, Machiko Noguchi manie les armes Yautja avec virtuosité mais choisit de braver son clan pour épargner des colons humains.",
    "body": "Aliens vs. Predator: War (Randy Stradley, 1995) scelle la tragédie et la grandeur de Machiko Noguchi, première humaine admise parmi les chasseurs d'élite dont l'honneur transcende les barrières biologiques.",
    "content": "Aliens vs. Predator: War (Randy Stradley, 1995) scelle la tragédie et la grandeur de Machiko Noguchi, première humaine admise parmi les chasseurs d'élite dont l'honneur transcende les barrières biologiques.",
    "tags": [
      "war_1995",
      "machiko_noguchi",
      "bunda_ranch",
      "blooding_mark",
      "broken_allegiance"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_sand_trap_dust_warriors_2007",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Sand Trap (2007 — Embuscades des sables & diffraction thermique)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator2_1990"
    ],
    "unlockCondition": "Traquer une menace enfouie sous les dunes de sable en compensant la réfraction thermique",
    "summary": "Dans un désert balayé par les vents de sable brûlant, les Yautja affrontent des xénomorphes adaptés aux embuscades souterraines.",
    "body": "Aliens vs. Predator: Sand Trap (2007) détaille les contre-mesures technologiques face aux vagues de chaleur : calibrage infrarouge polarisé et détonateurs de surface pour débusquer les prédateurs enfouis.",
    "content": "Aliens vs. Predator: Sand Trap (2007) détaille les contre-mesures technologiques face aux vagues de chaleur : calibrage infrarouge polarisé et détonateurs de surface pour débusquer les prédateurs enfouis.",
    "tags": [
      "sand_trap_2007",
      "desert_dunes",
      "burrowing_xenomorphs",
      "thermal_distortion",
      "plasma_mines"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_three_world_war_culmination_2010",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Three World War (2010 — L'offensive spatiale contre les Bad Bloods)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "aliens_1986"
    ],
    "unlockCondition": "Assaillir la forteresse orbitale des Killer Clans et briser les laisses de xénomorphes",
    "summary": "Une coalition désespérée de Marines Coloniaux et de guerriers Yautja prend d'assaut la forteresse orbitale du clan renégat des Bad Bloods.",
    "body": "Aliens vs. Predator: Three World War (Randy Stradley, 2010) clôt le conflit galactique majeur où les Killer Clans sont écrasés dans un déluge de feu coordonné entre smartguns USCM et disques à plasma Yautja.",
    "content": "Aliens vs. Predator: Three World War (Randy Stradley, 2010) clôt le conflit galactique majeur où les Killer Clans sont écrasés dans un déluge de feu coordonné entre smartguns USCM et disques à plasma Yautja.",
    "tags": [
      "three_world_war_2010",
      "bad_blood_citadel",
      "killer_clan_purge",
      "uscm_yautja_alliance",
      "orbital_assault"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_dark_ages_normandy_1330",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Dark Ages (1330 — Les forêts normandes & mercenaires médiévaux)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator1_1987"
    ],
    "unlockCondition": "Défier un maître d'armes féodal au corps-à-corps sous la canopée normande",
    "summary": "Au cœur du XIVe siècle, des mercenaires français et anglais engagés dans les guerres féodales découvrent un démon des bois maniant des armes d'acier extraterrestre.",
    "body": "Predator: Dark Ages (1330) confronte la chevalerie médiévale et les arbalètes en fer forgé aux tactiques furtives du chasseur Yautja, démontrant que l'honneur du combat singulier transcende les siècles.",
    "content": "Predator: Dark Ages (1330) confronte la chevalerie médiévale et les arbalètes en fer forgé aux tactiques furtives du chasseur Yautja, démontrant que l'honneur du combat singulier transcende les siècles.",
    "tags": [
      "dark_ages_1330",
      "normandy_forest",
      "medieval_mercenaries",
      "broadsword_duel",
      "ancient_hunting"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_jungle_tales_congo_1994",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Jungle Tales (1994 — Expédition fluviale au cœur du Congo)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator1_1987"
    ],
    "unlockCondition": "Remonter les rapides fluviaux de la jungle africaine sans déclencher d'alerte",
    "summary": "Une expédition de trafiquants d'ivoire naviguant sur les affluents du fleuve Congo est décimée par un guerrier Yautja perché dans la canopée tropicale.",
    "body": "Predator: Jungle Tales (1994) explore l'écosystème équatorial africain où la chaleur moite et les marécages fluviaux offrent un terrain de chasse idéal pour le traqueur Yautja et ses disques tranchants.",
    "content": "Predator: Jungle Tales (1994) explore l'écosystème équatorial africain où la chaleur moite et les marécages fluviaux offrent un terrain de chasse idéal pour le traqueur Yautja et ses disques tranchants.",
    "tags": [
      "jungle_tales_1994",
      "congo_basin",
      "river_ambush",
      "tropical_canopy",
      "ivory_poachers"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_blood_on_the_plains_1876",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Blood on the Plains (1876 — Guerre des Black Hills & cavaliers sioux)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "prey_2022"
    ],
    "unlockCondition": "Éliminer une patrouille de cavalerie montée en pleine course dans la prairie",
    "summary": "Durant la guerre des Black Hills, guerriers Sioux et régiments de cavalerie américaine s'affrontent sous le regard d'un chasseur Yautja honorant la vaillance des archers à cheval.",
    "body": "Predator: Blood on the Plains (1876) prolonge la tradition de Prey (1719) en opposant la dextérité équestre des peuples des plaines aux technologies de camouflage et de tir plasma.",
    "content": "Predator: Blood on the Plains (1876) prolonge la tradition de Prey (1719) en opposant la dextérité équestre des peuples des plaines aux technologies de camouflage et de tir plasma.",
    "tags": [
      "blood_on_the_plains_1876",
      "black_hills",
      "sioux_warriors",
      "cavalry_clash",
      "mounted_archery"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_urban_jungle_chicago_1931",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Urban Jungle (1931 — Gangsters de la Prohibition & rues de Chicago)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "predator2_1990"
    ],
    "unlockCondition": "Traquer un convoi de contrebande blindé au cœur des entrepôts de la pègre",
    "summary": "Dans le Chicago des années 1930, les rivalités sanglantes de la mafia de l'alcool sont interrompues par un chasseur invisible attiré par les rafales de mitraillettes Thompson.",
    "body": "Predator: Urban Jungle (1931) préfigure l'atmosphère caniculaire de Predator 2 en transposant la traque rituelle dans les avenues bétonnées et les brasseries clandestines de la métropole industrielle.",
    "content": "Predator: Urban Jungle (1931) préfigure l'atmosphère caniculaire de Predator 2 en transposant la traque rituelle dans les avenues bétonnées et les brasseries clandestines de la métropole industrielle.",
    "tags": [
      "urban_jungle_1931",
      "chicago_prohibition",
      "thompson_smg",
      "gangster_warfare",
      "city_canyon"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_taste_1993",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Taste (1993 — Saveurs toxiques & festin xénomorphe)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "aliens_1986"
    ],
    "unlockCondition": "Neutraliser une colonie de drones sans endommager les réserves agro-alimentaires",
    "summary": "Sur un complexe agro-industriel automatisé de bordure, des xénomorphes envahissent les silos de transformation, contaminant la chaîne alimentaire coloniale.",
    "body": "Aliens: Taste (1993) met en lumière les risques sanitaires de bio-contamination où la présence d'acides extraterrestres dans les réserves nutritives menace des millions de citoyens coloniaux.",
    "content": "Aliens: Taste (1993) met en lumière les risques sanitaires de bio-contamination où la présence d'acides extraterrestres dans les réserves nutritives menace des millions de citoyens coloniaux.",
    "tags": [
      "taste_1993",
      "agri_complex",
      "food_chain_contamination",
      "acid_spoilage",
      "colonial_supplies"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_border_lines_1997",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Border Lines (1997 — Avant-poste minier des mondes de glace)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "alien_1979"
    ],
    "unlockCondition": "Rétablir l'alimentation du sas principal sous une tempête sub-zéro de méthane",
    "summary": "Un avant-poste minier perdu aux frontières de l'Union des Mondes Progressistes sombre dans la terreur après la découverte d'un cocon fossile dans la glace de méthane.",
    "body": "Aliens: Border Lines (1997) illustre l'isolement fatal des pionniers de bordure où les secours sont situés à des années-lumière et où la moindre erreur de pressurisation libère l'abomination.",
    "content": "Aliens: Border Lines (1997) illustre l'isolement fatal des pionniers de bordure où les secours sont situés à des années-lumière et où la moindre erreur de pressurisation libère l'abomination.",
    "tags": [
      "border_lines_1997",
      "methane_glacier",
      "mining_outpost",
      "fossil_egg",
      "isolation_horror"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_lethal_and_loaded_1998",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Lethal and Loaded (1998 — Armurerie lourde & munitions USCM)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "dark_horse_comics",
      "aliens_1986"
    ],
    "unlockCondition": "Sécuriser l'armurerie d'un transport d'assaut USCM sous le feu de guerriers xénomorphes",
    "summary": "Compendium technique détaillé des protocoles d'armement lourd des Marines Coloniaux : munitions explosives sans douille de 10mm, smartguns M56 et lance-flammes M240.",
    "body": "Aliens: Lethal and Loaded (1998) analyse les doctrines tactiques de puissance de feu de l'USCM, démontrant l'efficacité létale du tir croisé face aux carapaces de chitine durcie.",
    "content": "Aliens: Lethal and Loaded (1998) analyse les doctrines tactiques de puissance de feu de l'USCM, démontrant l'efficacité létale du tir croisé face aux carapaces de chitine durcie.",
    "tags": [
      "lethal_and_loaded_1998",
      "uscm_armory",
      "m41a_pulse_rifle",
      "smartgun_tactics",
      "incendiary_fire"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_field_report_sulaco_2179",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Rapport de Bord USS Sulaco (2179 — Télémétrie des capsules d'évacuation)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien3_1992",
      "aliens_1986"
    ],
    "unlockCondition": "Reconstituer les données de boîte noire du module EEV de l'USS Sulaco",
    "summary": "Analyse médico-légale des enregistrements de bord de la frégate Conestoga USS Sulaco lors de l'incendie électrique et de l'éjection automatique vers Fiorina 161.",
    "body": "Ce document stratégique révèle les failles de sécurité et les contaminations d'œufs royaux dissimulés dans les circuits de servitude, prouvant l'implication directe de la division bio-armes.",
    "content": "Ce document stratégique révèle les failles de sécurité et les contaminations d'œufs royaux dissimulés dans les circuits de servitude, prouvant l'implication directe de la division bio-armes.",
    "tags": [
      "sulaco_2179",
      "conestoga_frigate",
      "eev_telemetry",
      "fiorina_ejection",
      "blackbox_data"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_old_secrets_aztec_1492",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Old Secrets (1492 — Pyramides aztèques & rituels du serpent noir)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator1_1987"
    ],
    "unlockCondition": "Gravir les degrés de la pyramide cérémonielle sous les assauts de facehuggers",
    "summary": "Dans les cités précolombiennes du Mexique central, les prêtres aztèques sacrifient des prisonniers pour engendrer les serpents noirs que les dieux du ciel chassent au plasma.",
    "body": "AVP: Old Secrets (1492) illustre l'antiquité des chasses initiatiques Yautja sur Terre, où les bas-reliefs sacrificiels commémorent l'affrontement rituel entre prédateurs et xénomorphes.",
    "content": "AVP: Old Secrets (1492) illustre l'antiquité des chasses initiatiques Yautja sur Terre, où les bas-reliefs sacrificiels commémorent l'affrontement rituel entre prédateurs et xénomorphes.",
    "tags": [
      "old_secrets_1492",
      "aztec_pyramids",
      "sacred_hunt",
      "black_serpent",
      "ritual_sacrifice"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_trophy_room_mothership_legends",
    "entryType": "codex",
    "category": "chroniques",
    "title": "La Chambre des Trophées du Vaisseau-Mère — Légendes Yautja",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predator2_1990",
      "avp2004"
    ],
    "unlockCondition": "Inspecter les reliques de chasse séculaires conservées dans la crypte du vaisseau-mère",
    "summary": "Description solennelle de la galerie d'honneur centrale où sont exposés les crânes des plus redoutables proies de l'univers : xénomorphes géants, Space Jockeys et faunes carnassières.",
    "body": "Chaque trophée poli et monté sur les parois d'obsidienne raconte une victoire légendaire d'un chef de clan, inspirant les Jeunes Sangs avant leur départ pour les épreuves d'initiation.",
    "content": "Chaque trophée poli et monté sur les parois d'obsidienne raconte une victoire légendaire d'un chef de clan, inspirant les Jeunes Sangs avant leur départ pour les épreuves d'initiation.",
    "tags": [
      "trophy_room",
      "mothership_legends",
      "space_jockey_skull",
      "clan_elders",
      "sacred_relics"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_xenomorph_cloning_protocols",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Protocoles de Clonage Xénomorphe — Bio-Ingénierie & Hybrides",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "alien_resurrection_1997",
      "avp2004"
    ],
    "unlockCondition": "Pénétrer dans le laboratoire de culture génétique et détruire les incubateurs d'hybrides",
    "summary": "Rapport d'audit secret sur les tentatives corporatistes de cloner et de manipuler l'ADN xénomorphe pour créer des armes biologiques dociles.",
    "body": "L'instabilité génétique et la mémoire génétique inaltérable de l'espèce conduisent invariablement à l'évasion des spécimens, forçant les protocoles d'assainissement d'urgence.",
    "content": "L'instabilité génétique et la mémoire génétique inaltérable de l'espèce conduisent invariablement à l'évasion des spécimens, forçant les protocoles d'assainissement d'urgence.",
    "tags": [
      "cloning_protocols",
      "bio_engineering",
      "genetic_instability",
      "hybrid_vivarium",
      "containment_purge"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_kainde_amedha_sacred_hunt",
    "entryType": "codex",
    "category": "chroniques",
    "title": "La Chasse Sacrée du Kainde Amedha — Code d'Honneur & Rite du Sang",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "predator1_1987"
    ],
    "unlockCondition": "Accomplir le rite d'initiation en gravant le glyphe du clan avec du sang caustique",
    "summary": "Exégèse des préceptes martiaux Yautja régissant la traque de la 'Viande Dure' (Kainde Amedha), considérée comme le test suprême de valeur et de maturité d'un guerrier.",
    "body": "Seul le sang acide d'un guerrier xénomorphe vaincu au corps-à-corps confère le droit de marquer le front et le biomarqueur d'un chasseur, l'élevant au rang de Bloodée respecté par tout le clan.",
    "content": "Seul le sang acide d'un guerrier xénomorphe vaincu au corps-à-corps confère le droit de marquer le front et le biomarqueur d'un chasseur, l'élevant au rang de Bloodée respecté par tout le clan.",
    "tags": [
      "kainde_amedha",
      "sacred_hunt",
      "blooding_ritual",
      "clan_honor",
      "hard_meat"
    ],
    "locationIds": []
  },
  {
      "id": "lore_pred_demon_gold_conquistador_1519",
      "entryType": "codex",
      "category": "chroniques",
      "title": "L'Or du Démon — Conquistadors au Yucatán (1519)",
      "universe": "PREDATOR",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "predator1_1987",
          "prey2022"
      ],
      "unlockCondition": "Découvrir la colonne de conquistadors espagnols massacrés dans le cénote sacré",
      "summary": "Rapport confidentiel d'un chapelain espagnol décrivant l'anéantissement méthodique d'un détachement d'arquebusiers et cavaliers cherchant une cité d'or, massacrés depuis les cimes par le Démon aux Yeux Rouges.",
      "body": "Trente soldats de Cortés s'enfoncèrent dans les forêts du Yucatán à la recherche d'or sacré. Les corps furent retrouvés un à un décapités, colonne vertébrale ôtée avec une précision extraterrestre, sous le feu d'un chasseur thermique invisible.",
      "content": "Trente soldats de Cortés s'enfoncèrent dans les forêts du Yucatán à la recherche d'or sacré. Les corps furent retrouvés un à un décapités, colonne vertébrale ôtée avec une précision extraterrestre, sous le feu d'un chasseur thermique invisible.",
      "tags": [
          "yucatan",
          "conquistadors",
          "1519",
          "arquebuse",
          "or_sacre",
          "cenote"
      ],
      "locationIds": []
  },
  {
      "id": "lore_pred_heart_of_darkness_borneo_1912",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Cœur des Ténèbres — Canopée de Bornéo (1912)",
      "universe": "PREDATOR",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "predator1_1987",
          "predators2010"
      ],
      "unlockCondition": "Traverser les passerelles suspendues de la haute canopée de Bornéo",
      "summary": "Enquête coloniale sur la disparition mystérieuse d'explorateurs au sud de Bornéo, où la mousson incessante et les arbres de 60 mètres servirent d'arène à un chasseur Yautja respectant les rites des coupeurs de têtes aborigènes.",
      "body": "Les pisteurs Dayaks savaient qu'un démon venu des étoiles chassait dans les plus hauts dipterocarpacées. Les colons armés de carabines .44-40 furent cueillis un à un depuis la cime, sans effraction au sol, leurs crânes récoltés selon la tradition martiale.",
      "content": "Les pisteurs Dayaks savaient qu'un démon venu des étoiles chassait dans les plus hauts dipterocarpacées. Les colons armés de carabines .44-40 furent cueillis un à un depuis la cime, sans effraction au sol, leurs crânes récoltés selon la tradition martiale.",
      "tags": [
          "borneo",
          "1912",
          "canopee",
          "dayaks",
          "mousson",
          "headhunters"
      ],
      "locationIds": []
  },
  {
      "id": "lore_pred_blood_on_the_tracks_siberia_1943",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Sang sur les Voies — Blizzard Sibérien (1943)",
      "universe": "PREDATOR",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "predator1_1987",
          "predator2_1990"
      ],
      "unlockCondition": "Inspecter la locomotive blindée déraillée dans les taïgas sibériennes",
      "summary": "Dossier militaire déclassifié consignant l'interception d'un prédateur extraterrestre chassant les convois militaires en pleine tempête sibérienne à -40°C, utilisant le camouflage thermique pour dissimuler sa signature corporelle dans la neige.",
      "body": "Un convoi du Transsibérien transportant des blindés fut stoppé par des tirs de plasma pur ayant liquéfié la chaudière en fonte. Un bipède géant bondissant sur les toits des wagons foudroya les tireurs d'élite avant de se fondre dans le blizzard blanc.",
      "content": "Un convoi du Transsibérien transportant des blindés fut stoppé par des tirs de plasma pur ayant liquéfié la chaudière en fonte. Un bipède géant bondissant sur les toits des wagons foudroya les tireurs d'élite avant de se fondre dans le blizzard blanc.",
      "tags": [
          "siberie",
          "1943",
          "transsiberien",
          "blizzard",
          "taiga",
          "plasma"
      ],
      "locationIds": []
  },
  {
      "id": "lore_pred_gods_truth_florence_1495",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Vérité Divine — Les Ombres de Florence (1495)",
      "universe": "PREDATOR",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "predator1_1987",
          "predator2_1990"
      ],
      "unlockCondition": "Gravir les corniches du Duomo de Florence au clair de lune",
      "summary": "Chronique d'un moine florentin témoin des chasses nocturnes d'un démon biomécanique perché sur les contreforts du Duomo de Santa Maria del Fiore, traquant les condottières de la noblesse italienne.",
      "content": "Au temps de Savonarole, les maîtres d'armes réputés invaincus furent fauchés sur les toits de tuiles de Florence. Armé d'une lance rétractable et d'un bio-masque de bronze reflétant les autodafés, le chasseur extraterrestre défia les meilleurs duellistes de la cité.",
      "body": "Au temps de Savonarole, les maîtres d'armes réputés invaincus furent fauchés sur les toits de tuiles de Florence. Armé d'une lance rétractable et d'un bio-masque de bronze reflétant les autodafés, le chasseur extraterrestre défia les meilleurs duellistes de la cité.",
      "tags": [
          "florence",
          "1495",
          "renaissance",
          "duomo",
          "condottiere",
          "duel"
      ],
      "locationIds": []
  },
  {
      "id": "lore_alien_sacrifice_lv178_1993",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Aliens: Sacrifice — La Colonie de LV-178 (1993)",
      "universe": "ALIEN",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "aliens1986",
          "alien3_1992"
      ],
      "unlockCondition": "Pénétrer dans la nef de basalte de la colonie minière de LV-178",
      "summary": "Récit tragique de la colonie minière de LV-178 où une congrégation recluse développa une théologie sacrificielle, offrant les ouvriers contestataires à une Reine endormie dans les veines de minerai de basalte.",
      "body": "Coupés de tout ravitaillement, les cénobites de LV-178 divinisèrent les monstres acides sous le nom d'Anges Noirs, célébrant des messes de communion corporelle où les adeptes s'offraient aux œufs oviformes au cœur d'une cathédrale de résine.",
      "content": "Coupés de tout ravitaillement, les cénobites de LV-178 divinisèrent les monstres acides sous le nom d'Anges Noirs, célébrant des messes de communion corporelle où les adeptes s'offraient aux œufs oviformes au cœur d'une cathédrale de résine.",
      "tags": [
          "lv178",
          "sacrifice",
          "cenobites",
          "basalte",
          "culte",
          "reine_noire"
      ],
      "locationIds": []
  },
  {
      "id": "lore_alien_horror_show_holo_broadcast_1994",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Aliens: Horror Show — Arènes Holographiques Clandestines (1994)",
      "universe": "ALIEN",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "aliens1986",
          "alien_resurrection_1997"
      ],
      "unlockCondition": "Déchiffrer le flux pirate de diffusion des combats holographiques",
      "summary": "Dossier d'investigation sur un réseau de flux vidéo cryptés dans la Bordure Extérieure mettant en scène des combats à mort dans des simulations holographiques recréant des environnements urbains face à des créatures acides réelles.",
      "body": "Des criminels condamnés étaient jetés dans des arènes de projection holographique face à de véritables guerriers xénomorphes captifs. Le spectacle tourna au désastre quand le sang acide dissolut les projecteurs haute tension, plongeant la station dans le carnage.",
      "content": "Des criminels condamnés étaient jetés dans des arènes de projection holographique face à de véritables guerriers xénomorphes captifs. Le spectacle tourna au désastre quand le sang acide dissolut les projecteurs haute tension, plongeant la station dans le carnage.",
      "tags": [
          "horror_show",
          "hologramme",
          "gladiateurs",
          "phobos_live",
          "arène",
          "acide"
      ],
      "locationIds": []
  },
  {
      "id": "lore_alien_dust_to_dust_trona_2214",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Aliens: Dust to Dust — L'Évacuation de Trona (2018)",
      "universe": "ALIEN",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "aliens1986",
          "alien_isolation_2014"
      ],
      "unlockCondition": "Rejoindre le module d'évacuation d'urgence de la colonie de Trona",
      "summary": "Chronique d'une fuite désespérée à travers les couloirs résidentiels pressurisés de la colonie de Trona, où les xénomorphes exploitèrent les conduits de climatisation pour faucher la population civile en panique.",
      "body": "La colonie minière de Trona s'effondra en quelques heures après la brèche d'un laboratoire Weyland. Les créatures évitèrent les fusils d'assaut USCM au sol en rampant le long des plafonds et canalisations pour décimer l'arrière-garde des réfugiés.",
      "content": "La colonie minière de Trona s'effondra en quelques heures après la brèche d'un laboratoire Weyland. Les créatures évitèrent les fusils d'assaut USCM au sol en rampant le long des plafonds et canalisations pour décimer l'arrière-garde des réfugiés.",
      "tags": [
          "trona",
          "dust_to_dust",
          "evacuation",
          "uscm",
          "conduits",
          "survie"
      ],
      "locationIds": []
  },
  {
      "id": "lore_alien_defiance_zula_hendricks_2137",
      "entryType": "codex",
      "category": "chroniques",
      "title": "Aliens: Defiance — La Mutinerie de l'Europa (2016)",
      "universe": "ALIEN",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "alien1979",
          "alien_isolation_2014"
      ],
      "unlockCondition": "Neutraliser la sécurité corporative à bord du transporteur Europa",
      "summary": "Historique de l'opération clandestine menée par la vétérane blessée Zula Hendricks et le synthétique autonome Davis-01 pour intercepter et faire exploser les transports de spécimens xénomorphes avant leur arrivée sur Terre.",
      "body": "Refusant le sacrifice planifié d'équipages humains par la compagnie pour obtenir des armes biologiques, la soldate Hendricks et l'androïde Davis-01 détournèrent le navire Europa pour arraisonner les stations relais et exterminer les ruches corporatives dans l'œuf.",
      "content": "Refusant le sacrifice planifié d'équipages humains par la compagnie pour obtenir des armes biologiques, la soldate Hendricks et l'androïde Davis-01 détournèrent le navire Europa pour arraisonner les stations relais et exterminer les ruches corporatives dans l'œuf.",
      "tags": [
          "defiance",
          "zula_hendricks",
          "davis01",
          "europa",
          "mutinerie",
          "sabotage"
      ],
      "locationIds": []
  },
  {
      "id": "lore_avp_pursuit_nebraska_1880",
      "entryType": "codex",
      "category": "chroniques",
      "title": "AVP: Pursuit — Poursuite Ferroviaire au Nebraska (1880)",
      "universe": "AVP",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "avp2004",
          "predator1_1987"
      ],
      "unlockCondition": "Intercepter le convoi de wagons scellés de la Union Pacific",
      "summary": "Rapport exceptionnel consignant l'attaque d'un train blindé de la Union Pacific transportant un container secret de météorites caustiques, pris d'assaut simultanément par une meute de traqueurs extraterrestres et des parasites acides.",
      "body": "Un convoi ferroviaire transportant des capsules de stase extraterrestre fut pris en étau entre trois chasseurs Yautja bondissant sur les toits et des xénomorphes libérés à l'intérieur. Les guerriers utilisèrent leurs disques pour sectionner les attelages et précipiter la couvée dans un ravin.",
      "content": "Un convoi ferroviaire transportant des capsules de stase extraterrestre fut pris en étau entre trois chasseurs Yautja bondissant sur les toits et des xénomorphes libérés à l'intérieur. Les guerriers utilisèrent leurs disques pour sectionner les attelages et précipiter la couvée dans un ravin.",
      "tags": [
          "pursuit",
          "nebraska",
          "1880",
          "train_a_vapeur",
          "union_pacific",
          "stase"
      ],
      "locationIds": []
  },
  {
      "id": "lore_avp_blood_tide_tethys_waterworld",
      "entryType": "codex",
      "category": "chroniques",
      "title": "AVP: Blood Tide — La Fosse Abyssale de Téthys (2202)",
      "universe": "AVP",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "avp2004",
          "aliens1986"
      ],
      "unlockCondition": "Plonger à six mille mètres de profondeur sous les verrières de quartz de Téthys",
      "summary": "Étude hydro-dynamique et balistique des combats sous-marins menés dans les fosses de Téthys, où l'acide des xénomorphes se dissout dans l'eau sous forme de nuages toxiques asphyxiants pour les combinaisons de plongée.",
      "body": "Sous 800 bars de pression d'eau salée, des xénomorphes palmés affrontèrent des chasseurs Yautja équipés de scaphandres blindés et de propulseurs à super-cavitation. Le sang acide dilué créait des tourbillons corrosifs dévorant les dômes de la station.",
      "content": "Sous 800 bars de pression d'eau salée, des xénomorphes palmés affrontèrent des chasseurs Yautja équipés de scaphandres blindés et de propulseurs à super-cavitation. Le sang acide dilué créait des tourbillons corrosifs dévorant les dômes de la station.",
      "tags": [
          "blood_tide",
          "tethys",
          "abyssal",
          "aquatique",
          "cavitation",
          "haute_pression"
      ],
      "locationIds": []
  },
  {
      "id": "lore_avp_xenomorph_prime_matriarch_hive",
      "entryType": "codex",
      "category": "chroniques",
      "title": "AVP: Xenomorph Prime — Le Sanctuaire de la Matriarche",
      "universe": "AVP",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "avp2004",
          "aliens1986",
          "predator1_1987"
      ],
      "unlockCondition": "Atteindre le cœur minéralisé du sanctuaire de la Ruche Suprême",
      "summary": "Dossier légendaire décrivant les expéditions d'initiation les plus périlleuses de l'histoire Yautja, menées sur la planète originelle de la race parasitaire, où des Reines mères colossales commandent des essaims infinis.",
      "body": "Fouler la ruche-mère de Xenomorph Prime constitue l'épreuve ultime pour accéder au titre d'Ancien Suprême. Des Reines Matriarches titanesques gouvernent des millions de prétoriens à travers un monde transformé en résine osseuse noire et fossiles caustiques.",
      "content": "Fouler la ruche-mère de Xenomorph Prime constitue l'épreuve ultime pour accéder au titre d'Ancien Suprême. Des Reines Matriarches titanesques gouvernent des millions de prétoriens à travers un monde transformé en résine osseuse noire et fossiles caustiques.",
      "tags": [
          "xenomorph_prime",
          "matriarche",
          "ruche_reine",
          "kainde_amedha",
          "epreuve_supreme"
      ],
      "locationIds": []
  },
  {
    "id": "lore_pred_strange_roux_bayou_1916",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Strange Roux — Brumes Vénéneuses et Marécages de Louisiane (1916)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predatorStrangeRoux1916",
      "predatorDarkHorseAnthology"
    ],
    "unlockCondition": "Traquer et neutraliser le traqueur Yautja des bayous dans les cyprès de Louisiane",
    "summary": "Au cœur des marécages suffocants de Louisiane en 1916, un trappeur cadien vétéran et son équipage de chasseurs de ragondins sont pris pour cibles par un Yautja adapté aux eaux saumâtres et aux brumes stagnantes.",
    "body": "Les méandres boueux du delta du Mississippi offrent une couverture idéale aux tactiques d'embuscade Yautja. Équipé d'une bio-armure traitée contre la corrosion des eaux acides et armé de griffes composites imitant les mâchoires d'alligators fossiles, le chasseur exploite les racines aériennes des cyprès chauves pour dominer les pirogues des trappeurs et moissonner des crânes noircis par la vase.",
    "content": "Les méandres boueux du delta du Mississippi offrent une couverture idéale aux tactiques d'embuscade Yautja. Équipé d'une bio-armure traitée contre la corrosion des eaux acides et armé de griffes composites imitant les mâchoires d'alligators fossiles, le chasseur exploite les racines aériennes des cyprès chauves pour dominer les pirogues des trappeurs et moissonner des crânes noircis par la vase.",
    "tags": [
      "strange_roux",
      "louisiana_bayou",
      "cypress",
      "mud_camouflage",
      "cadien",
      "ww1_era"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_primal_hunt_pellucidar_earth_core",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Les Gouffres Primordiaux de Pellucidar — Traque à l'Épicentre Terrestre",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "tarzanVsPredator1996",
      "darkHorseCrossover1996"
    ],
    "unlockCondition": "Triompher des prédateurs titanesques et des bêtes préhistoriques de Pellucidar",
    "summary": "Dans les profondeurs du monde creux de Pellucidar où le soleil central ne se couche jamais, les guerriers Yautja s'adonnent à la chasse suprême contre la mégafaune reptilienne et les seigneurs primitifs.",
    "body": "Pellucidar constitue le terrain d'épreuve le plus brutal de la Terre intérieure. Les Yautja y délaissent volontairement leurs canons à plasma pour privilégier le combat rapproché au combistick d'obsidienne et aux massues de guerre osseuses, mesurant leur agilité contre des théropodes titanesques et des tribus indigènes maniant des sagaies durcies au feu.",
    "content": "Pellucidar constitue le terrain d'épreuve le plus brutal de la Terre intérieure. Les Yautja y délaissent volontairement leurs canons à plasma pour privilégier le combat rapproché au combistick d'obsidienne et aux massues de guerre osseuses, mesurant leur agilité contre des théropodes titanesques et des tribus indigènes maniant des sagaies durcies au feu.",
    "tags": [
      "pellucidar",
      "earth_core",
      "dinosaurs",
      "primal_hunt",
      "obsidian",
      "dark_horse"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_blood_feud_heian_dan_no_ura_1185",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Dan-no-ura 1185 — Le Démon d'Écume et les Lames du Clan Taira",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predatorFeudalJapanLore",
      "heianWarChronicles",
      "darkHorsePredatorJapan"
    ],
    "unlockCondition": "Participer au duel naval des détroits de Shimonoseki et récupérer le kabuto d'honneur",
    "summary": "Lors de l'affrontement maritime décisif de Dan-no-ura opposant les clans Minamoto et Taira, un Yautja solitaire émerge des flots pour défier les plus grands maîtres d'armes du Japon médiéval.",
    "body": "La tragédie de Dan-no-ura s'est jouée sous le regard impitoyable d'un Yautja que les chroniques japonaises qualifièrent d'Oni des Tempêtes. Bondissant de jonque en jonque à travers les carènes enflammées, le chasseur croisa le fer avec les généraux samouraïs en armure o-yoroi, échangeant des coups de naginata contre ses lames de poignet d'acier forgé dans les étoiles.",
    "content": "La tragédie de Dan-no-ura s'est jouée sous le regard impitoyable d'un Yautja que les chroniques japonaises qualifièrent d'Oni des Tempêtes. Bondissant de jonque en jonque à travers les carènes enflammées, le chasseur croisa le fer avec les généraux samouraïs en armure o-yoroi, échangeant des coups de naginata contre ses lames de poignet d'acier forgé dans les étoiles.",
    "tags": [
      "heian_era",
      "dan_no_ura",
      "samurai",
      "taira_clan",
      "oni",
      "masamune"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_bad_blood_enforcer_mandate",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Protocole Enforcer — La Loi Martiale des Chasses Galactiques",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "predatorBadBloodComics",
      "predatorHuntingGroundsLore",
      "avpPreyOmnibus"
    ],
    "unlockCondition": "Éliminer un renégat Bad Blood avec un verdict irrévocable de l'Enforcer",
    "summary": "Mandatés par les patriarches des clans suprêmes, les Enforcers Yautja sont des magistrats de guerre chargés de traquer et d'exécuter sans sommation les renégats coupables de meurtre fratricide ou de profanation de gibier.",
    "body": "Lorsqu'un Yautja viole le code sacré d'honneur en massacrant des proies sans défense ou en assassinant ses frères d'armes pour s'approprier leurs trophées, la cour d'arbitrage déploie un Enforcer. Doté d'une bio-armure renforcée d'alliage titane-bore et de canons d'épaule à visée orbitale, cet inquisiteur traque sa cible à travers les secteurs stellaires jusqu'à la décapitation rituelle.",
    "content": "Lorsqu'un Yautja viole le code sacré d'honneur en massacrant des proies sans défense ou en assassinant ses frères d'armes pour s'approprier leurs trophées, la cour d'arbitrage déploie un Enforcer. Doté d'une bio-armure renforcée d'alliage titane-bore et de canons d'épaule à visée orbitale, cet inquisiteur traque sa cible à travers les secteurs stellaires jusqu'à la décapitation rituelle.",
    "tags": [
      "enforcer",
      "bad_blood",
      "honor_code",
      "execution",
      "galactic_mandate",
      "yautja_prime"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_pig_dos_munoz_facility",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Dos Muñoz — Leurre Sonore et Holocauste Porcin",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliensPig1997",
      "darkHorseAliensPigSpecial"
    ],
    "unlockCondition": "Repousser la harde de Xénomorphes dans les couloirs automatisés de Dos Muñoz",
    "summary": "Sur le monde agraire aride de Dos Muñoz, un détachement de colons tente d'échapper à une infestation de Xénomorphes en utilisant un transporteur d'élevage porcin truffé d'explosifs et d'émetteurs acoustiques.",
    "body": "Le récit d'Aliens: Pig illustre l'ingéniosité désespérée face à la prédation xénomorphe. En exploitant la sensibilité acoustique extrême des ouvriers et guerriers de la ruche, les survivants chargèrent un cochon d'élevage d'un transpondeur sonique et d'une charge thermobarite afin d'attirer les essaims au centre d'un hangar de transformation avant détonation.",
    "content": "Le récit d'Aliens: Pig illustre l'ingéniosité désespérée face à la prédation xénomorphe. En exploitant la sensibilité acoustique extrême des ouvriers et guerriers de la ruche, les survivants chargèrent un cochon d'élevage d'un transpondeur sonique et d'une charge thermobarite afin d'attirer les essaims au centre d'un hangar de transformation avant détonation.",
    "tags": [
      "dos_munoz",
      "pig_decoy",
      "acoustic_lure",
      "thermobarite",
      "colonial_survival"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_purge_quarantine_zealots",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Purge 2182 — Les Martyrs de la Quarantaine et l'Ange Noir",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliensPurge1997",
      "darkHorseAliensPurgeSpecial"
    ],
    "unlockCondition": "Survivre aux couloirs de confinement de la colonie de lèpre orbitale",
    "summary": "Dans une station médicale de quarantaine où sont isolés des patients incurables, une secte d'illuminés voit dans les Facehuggers l'instrument d'une absolution divine et d'une renaissance biologique.",
    "body": "Aliens: Purge dévoile les dérives fanatiques suscitées par la créature de Giger. Les malades, rejetés par la société corporative Weyland-Yutani, accueillent l'implantation parasitaire comme une délivrance sacrée de leur corps souffrant, combattant les équipes de nettoyage corporatives pour protéger leur couveuse clandestine.",
    "content": "Aliens: Purge dévoile les dérives fanatiques suscitées par la créature de Giger. Les malades, rejetés par la société corporative Weyland-Yutani, accueillent l'implantation parasitaire comme une délivrance sacrée de leur corps souffrant, combattant les équipes de nettoyage corporatives pour protéger leur couveuse clandestine.",
    "tags": [
      "purge_1997",
      "quarantine",
      "cult_zealots",
      "facehugger_worship",
      "orbital_isolation"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_dust_to_dust_tronn_colony",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Dust to Dust — La Tragédie Évacuée de la Colonie Tronn (2214)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliensDustToDust2018",
      "gabrielHardmanDarkHorse"
    ],
    "unlockCondition": "Escorter les civils rescapés à bord du transporteur maglev de Tronn",
    "summary": "Attaque foudroyante sur la colonie minière de Tronn : une mère et son jeune fils tentent de fuir la ruche émergente à travers un réseau de monorail maglev ravagé par les acides et les Runners.",
    "body": "L'horreur intime d'Aliens: Dust to Dust met en scène une évacuation panique dans un environnement industriel brutaliste. Les Xénomorphes, particulièrement agiles et véloces, traquent les wagons pressurisés en déchirant les toitures métalliques, forçant les défenseurs civils à recourir à des fusées de magnésium éclairantes et des outils de secours improvisés.",
    "content": "L'horreur intime d'Aliens: Dust to Dust met en scène une évacuation panique dans un environnement industriel brutaliste. Les Xénomorphes, particulièrement agiles et véloces, traquent les wagons pressurisés en déchirant les toitures métalliques, forçant les défenseurs civils à recourir à des fusées de magnésium éclairantes et des outils de secours improvisés.",
    "tags": [
      "dust_to_dust",
      "tronn_colony",
      "maglev_monorail",
      "runner_xeno",
      "evacuation",
      "gabriel_hardman"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_crucible_colonial_marine_proving",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: The Crucible — Centre d'Endurance et de Tactiques Anti-Xénomorphes",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "colonialMarinesTechnicalManual",
      "aliensCrucibleLore",
      "uscmFieldDirectives"
    ],
    "unlockCondition": "Valider les exercices de confinement d'acide sous gravité variable",
    "summary": "Station d'entraînement orbital hautement sécurisée de l'USCM, le Creuset prépare les escouades de Marines aux tactiques de choc, aux pulvérisations acides sous apesanteur et aux assauts de ruche.",
    "body": "Le centre d'entraînement Crucible reproduit les conditions létales rencontrées lors des désastres d'Acheron et de Fiorina 161. Les recrues y affrontent des drones synthétiques bio-mimétiques et des simulations de projections d'acide fluorhydrique, perfectionnant le tir coordonné au fusil à impulsions M41A et la pose de tourelles UA 571-C en couloir aveugle.",
    "content": "Le centre d'entraînement Crucible reproduit les conditions létales rencontrées lors des désastres d'Acheron et de Fiorina 161. Les recrues y affrontent des drones synthétiques bio-mimétiques et des simulations de projections d'acide fluorhydrique, perfectionnant le tir coordonné au fusil à impulsions M41A et la pose de tourelles UA 571-C en couloir aveugle.",
    "tags": [
      "crucible",
      "uscm_proving_grounds",
      "zero_g_tactics",
      "acid_simulation",
      "m41a_training"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_sand_trap_sahara_desert_1942",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Sand Trap — La Chasse de Silice au Cœur du Sahara (1942)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avpSandTrapLore",
      "avpHistoricalChronicles",
      "darkHorseAvpWarAnthology"
    ],
    "unlockCondition": "Triompher de l'embuscade dans les tempêtes de sable sahariennes",
    "summary": "Pendant la Seconde Guerre mondiale en 1942, une unité britannique du Long Range Desert Group et une colonne blindée de l'Afrika Korps s'entretuent dans le désert libyen avant d'être encerclées par des Xénomorphes et un traqueur Yautja du désert.",
    "body": "Les tempêtes de sable aveuglantes et la chaleur accablante du Sahara ont servi de théâtre à un carnage oublié de 1942. Attiré par les détonations d'artillerie et la fureur des combats terrestres, un Predator équipé d'un masque à filtration de quartz s'est infiltré dans les fortifications coloniales, moissonnant officiers et belligérants tandis qu'une ruche souterraine s'éveillait sous les dunes.",
    "content": "Les tempêtes de sable aveuglantes et la chaleur accablante du Sahara ont servi de théâtre à un carnage oublié de 1942. Attiré par les détonations d'artillerie et la fureur des combats terrestres, un Predator équipé d'un masque à filtration de quartz s'est infiltré dans les fortifications coloniales, moissonnant officiers et belligérants tandis qu'une ruche souterraine s'éveillait sous les dunes.",
    "tags": [
      "sand_trap",
      "sahara_1942",
      "ww2_era",
      "desert_rats",
      "afrika_korps",
      "silica_storm"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_chokehold_deep_orbital_station",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Chokehold — Mutinerie et Affrontement en Microgravité Orbitale",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avpChokeholdLore",
      "weylandYutaniOrbitalSurveys",
      "darkHorseAvpSpecial"
    ],
    "unlockCondition": "Neutraliser la menace à bord des anneaux de rotation en gravité zéro",
    "summary": "À bord d'une station spatiale de transfert Weyland-Yutani privée de propulsion, des scientifiques, des ouvriers révoltés, des Xénomorphes en fuite et un Yautja s'affrontent dans des coursives en apesanteur.",
    "body": "L'absence de gravité transforme le combat en cauchemar tridimensionnel : le sang acide des Xénomorphes flotte en sphères corrosives dérivantes capables de ronger les parois de la coque, tandis que le Yautja utilise son propulseur dorsal et des grappins magnétiques pour bondir d'un panneau à l'autre et décocher ses dards sous vide.",
    "content": "L'absence de gravité transforme le combat en cauchemar tridimensionnel : le sang acide des Xénomorphes flotte en sphères corrosives dérivantes capables de ronger les parois de la coque, tandis que le Yautja utilise son propulseur dorsal et des grappins magnétiques pour bondir d'un panneau à l'autre et décocher ses dards sous vide.",
    "tags": [
      "chokehold",
      "zero_g",
      "orbital_station",
      "floating_acid",
      "vacuum_combat",
      "microgravity"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_honor_bound_yautja_code_pillars",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Honor Bound — Les Six Piliers Fondamentaux du Code d'Honneur Yautja",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avpPreyOmnibus",
      "predator1987",
      "predator2_1990",
      "yautjaPrimeLore"
    ],
    "unlockCondition": "Accomplir 20 chasses sans blesser de civils désarmés ni d'entités non menaçantes",
    "summary": "Exégèse détaillée des dogmes stricts régissant la société Yautja : immunité des proies gestantes et malades, proscription de l'armement supérieur contre les adversaires au corps-à-corps et sanctification du trophée loyal.",
    "body": "Le code d'honneur Yautja ne relève pas de la miséricorde mais de la valeur de l'épreuve. Épargner une femelle humaine enceinte ou un adversaire frappé d'une maladie terminale garantit que seule la lignée la plus robuste continue de proliférer, préservant ainsi la qualité génétique du gibier pour les générations de chasseurs à venir.",
    "content": "Le code d'honneur Yautja ne relève pas de la miséricorde mais de la valeur de l'épreuve. Épargner une femelle humaine enceinte ou un adversaire frappé d'une maladie terminale garantit que seule la lignée la plus robuste continue de proliférer, préservant ainsi la qualité génétique du gibier pour les générations de chasseurs à venir.",
    "tags": [
      "honor_bound",
      "yautja_code",
      "rules_of_engagement",
      "trophy_ethics",
      "prey_selection"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_feral_matriarch_nursery_sanctuary",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: La Couveuse de la Reine Sauvage — Cœur Biologique des Ruches Abyssales",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "aliens1986",
      "avp2004",
      "aliensLabyrinth1994",
      "xenoBiologyCompendium"
    ],
    "unlockCondition": "Pénétrer dans la chambre d'oviposition et analyser les sécrétions de résine royale",
    "summary": "Au plus profond des ruches anciennes, la nurserie de la Matriarche abrite les pontes royales sous une atmosphère sursaturée de phéromones de commandement et de spores mutagènes.",
    "body": "La chambre royale constitue le saint des saints de l'écosystème xénomorphe. La Reine y suspend son ovipositeur colossal soutenu par des piliers de biomatière résineuse, tandis que des cohortes de prétoriens montent une garde inébranlable. Pour un Yautja, franchir ce sanctuaire et prélever un œuf royal ou une crête maternelle représente l'accomplissement ultime d'un statut d'Ancien.",
    "content": "La chambre royale constitue le saint des saints de l'écosystème xénomorphe. La Reine y suspend son ovipositeur colossal soutenu par des piliers de biomatière résineuse, tandis que des cohortes de prétoriens montent une garde inébranlable. Pour un Yautja, franchir ce sanctuaire et prélever un œuf royal ou une crête maternelle représente l'accomplissement ultime d'un statut d'Ancien.",
    "tags": [
      "feral_matriarch",
      "royal_nursery",
      "ovipositor",
      "praetorian_guard",
      "queen_crest",
      "resin_chamber"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_loch_ness_chile_trench_1997",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Hell & Hot Water — Expédition Bathyscaphe du Loch Ness (1997)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "comicsDarkHorse1989",
      "predatorHellHotWater1997"
    ],
    "unlockCondition": "Survivre à la traque sous-marine du navire océanographique Loch Ness",
    "summary": "Au large des côtes chiliennes, l'équipage scientifique et les plongeurs du navire océanographique Loch Ness croisent un Yautja aquatique chassant les grands prédateurs des profondeurs.",
    "body": "Dans Predator: Hell & Hot Water (Mark Schultz, Gene Colan, 1997), un chasseur Yautja doté d'une combinaison hydrodynamique et d'armes à haute pression traque un calmar géant avant d'affronter l'équipage du Loch Ness pris au piège au-dessus d'une faille abyssale.",
    "content": "Dans Predator: Hell & Hot Water (Mark Schultz, Gene Colan, 1997), un chasseur Yautja doté d'une combinaison hydrodynamique et d'armes à haute pression traque un calmar géant avant d'affronter l'équipage du Loch Ness pris au piège au-dessus d'une faille abyssale.",
    "tags": [
      "hell_and_hot_water",
      "chile_trench",
      "loch_ness",
      "aquatic_yautja",
      "deep_sea"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_invictus_orbital_colosseum",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Invictus — Le Colisée Orbital des Champions Yautja",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "comicsDarkHorse1989",
      "predatorInvictusLore"
    ],
    "unlockCondition": "Remporter trois duels consécutifs sans subir de rupture d’armure dans l’arène Invictus",
    "summary": "Station-arène lourdement blindée où les clans Yautja rassemblent les guerriers les plus redoutables de la galaxie pour des combats rituels en gravité calibrée.",
    "body": "Le Colisée Orbital Invictus perpétue la tradition millénaire des jeux de sang. Sous les gradins de basalte noir, les combattants capturés et les aspirants Blooded s'affrontent à armes blanches énergisées, chaque victoire gravant un nouveau glyphe de lignée sur la stèle du clan.",
    "content": "Le Colisée Orbital Invictus perpétue la tradition millénaire des jeux de sang. Sous les gradins de basalte noir, les combattants capturés et les aspirants Blooded s'affrontent à armes blanches énergisées, chaque victoire gravant un nouveau glyphe de lignée sur la stèle du clan.",
    "tags": [
      "invictus",
      "orbital_arena",
      "gladiator",
      "blood_games",
      "yautja_prime"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_stalking_shadows_owlf_2020",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Stalking Shadows — Les Campagnes Secrètes de Dutch & de l’OWLF (2020)",
    "universe": "PREDATOR",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "predatorStalkingShadows2020",
      "huntingGrounds",
      "predator1987"
    ],
    "unlockCondition": "Compléter 10 chasses furtives sous vision thermique intégrale",
    "summary": "Roman canonique pont entre Predator (1987), Predator 2 (1990) et Hunting Grounds : l'ascension secrète de l'OWLF, la traque mondiale des Yautja et le retour de Dutch Schaefer.",
    "body": "Écrit par Mark Morris (Titan Books 2020), Predator: Stalking Shadows documente les opérations clandestines de l'agent Sean Keyes, de la Marine Scott Devlin et du Major Dutch Schaefer sur trois décennies d'affrontements contre les chasseurs stellaires.",
    "content": "Écrit par Mark Morris (Titan Books 2020), Predator: Stalking Shadows documente les opérations clandestines de l'agent Sean Keyes, de la Marine Scott Devlin et du Major Dutch Schaefer sur trois décennies d'affrontements contre les chasseurs stellaires.",
    "tags": [
      "stalking_shadows",
      "owlf",
      "dutch_schaefer",
      "sean_keyes",
      "titan_books"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_if_it_bleeds_anthology_2017",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: If It Bleeds — Si ça Saigne, on Peut le Tuer (2017)",
    "universe": "PREDATOR",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "predatorIfItBleeds2017",
      "predator1987"
    ],
    "unlockCondition": "Collecter des archives de chasse couvrant 5 siècles historiques",
    "summary": "Recueil officiel d'enquêtes et de témoignages de terrain documentant les apparitions de Yautja depuis les guerres vikings et la guerre de Sécession jusqu'au XXIe siècle.",
    "body": "De la campagne de la guerre de Sécession aux confins du Japon féodal et aux opérations secrètes contemporaines, If It Bleeds compile les affrontements où des soldats d'exception réussirent à faire couler le sang vert fluorescent du chasseur stellaire.",
    "content": "De la campagne de la guerre de Sécession aux confins du Japon féodal et aux opérations secrètes contemporaines, If It Bleeds compile les affrontements où des soldats d'exception réussirent à faire couler le sang vert fluorescent du chasseur stellaire.",
    "tags": [
      "if_it_bleeds",
      "titan_books",
      "historical_hunts",
      "green_blood",
      "anthology"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_into_charybdis_lv351_2021",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Alien: Into Charybdis — La Cité Souterraine de Shānhǎi (LV-351, 2021)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "alienIntoCharybdis2021",
      "prometheus2012"
    ],
    "unlockCondition": "Explorer les galeries souterraines des Ingénieurs et survivre à la souche Charybdis",
    "summary": "Sur la colonie iranienne-UPP de Shānhǎi (LV-351), des scientifiques découvrent une ancienne cité des Ingénieurs renfermant une souche mutagène foudroyante et une ruche affamée.",
    "body": "Dans le roman d'Alex White (2021), la base secrète de Shānhǎi devient le théâtre d'une guerre clandestine entre forces spéciales de l'UPP, agents corporatifs et une lignée xénomorphe issue d'expériences sur le Pathogène Noir dans les caves cyclopéennes de Charybdis.",
    "content": "Dans le roman d'Alex White (2021), la base secrète de Shānhǎi devient le théâtre d'une guerre clandestine entre forces spéciales de l'UPP, agents corporatifs et une lignée xénomorphe issue d'expériences sur le Pathogène Noir dans les caves cyclopéennes de Charybdis.",
    "tags": [
      "into_charybdis",
      "shanhai",
      "lv351",
      "upp",
      "engineers",
      "alex_white"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_vasquez_legacy_2022",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Vasquez — L’Héritage Martial de la Légende USCM (2022)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "aliensVasquez2022",
      "aliens1986"
    ],
    "unlockCondition": "Affronter une escouade USCM armée de Smartgun M56 sans reculer",
    "summary": "Portrait biographique de Jenette Vasquez avant Hadley's Hope et destin de ses enfants Leticia et Ramón confrontés à leur tour aux machinations biologiques de Weyland-Yutani.",
    "body": "Écrit par Violetta Castro (Titan Books 2022), Aliens: Vasquez retrace le parcours impitoyable de la mitrailleuse Smartgun la plus célèbre de l'USCM, depuis les rues de la colonie jusqu'au sacrifice héroïque dans les conduits d'Hadley's Hope et l'héritage militaire qu'elle laisse à la génération suivante.",
    "content": "Écrit par Violetta Castro (Titan Books 2022), Aliens: Vasquez retrace le parcours impitoyable de la mitrailleuse Smartgun la plus célèbre de l'USCM, depuis les rues de la colonie jusqu'au sacrifice héroïque dans les conduits d'Hadley's Hope et l'héritage militaire qu'elle laisse à la génération suivante.",
    "tags": [
      "vasquez",
      "uscm",
      "m56_smartgun",
      "hadleys_hope",
      "titan_books"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_bloodlines_epsilon_station_2021",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Alien: Bloodlines — Rupture de Confinement sur la Station Epsilon (2021)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "alienBloodlines2021",
      "aliens1986"
    ],
    "unlockCondition": "Neutraliser l’escouade de sécurité de la station orbitale Epsilon",
    "summary": "Ancien chef de sécurité de Weyland-Yutani hanté par ses cicatrices, Gabriel Cruz retourne sur la station orbitale Epsilon infestée par une lignée Alpha de Xénomorphes pour sauver son fils.",
    "body": "Premier arc majeur de la relance Marvel (Phillip Kennedy Johnson & Salvador Larroca, 2021), Alien: Bloodlines met en lumière les protocoles de sacrifice des cadres corporatifs et l'intelligence prédatrice effroyable de l'Alpha Xénomorphe évoluant dans les jardins hydroponiques d'Epsilon.",
    "content": "Premier arc majeur de la relance Marvel (Phillip Kennedy Johnson & Salvador Larroca, 2021), Alien: Bloodlines met en lumière les protocoles de sacrifice des cadres corporatifs et l'intelligence prédatrice effroyable de l'Alpha Xénomorphe évoluant dans les jardins hydroponiques d'Epsilon.",
    "tags": [
      "bloodlines",
      "epsilon_station",
      "gabriel_cruz",
      "alpha_xeno",
      "marvel_alien"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_bug_hunt_uscm_archives_2017",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Bug Hunt — Opérations Classifiées du Corps des Marines Coloniaux (2017)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "aliensBugHunt2017",
      "aliens1986"
    ],
    "unlockCondition": "Accomplir 5 directives de neutralisation contre des unités USCM",
    "summary": "Dossiers déclassifiés des interventions de choc USCM contre des ruches xénomorphes, incluant les missions de Hicks, Hudson, Vasquez et Bishop avant LV-426.",
    "body": "Anthologie dirigée par Jonathan Maberry (2017), Aliens: Bug Hunt détaille la doctrine de déploiement rapide par drop-ship Cheyenne, l'emploi tactique des détecteurs M314 dans les mines souterraines et la létalité des opérations de purge en milieu clos.",
    "content": "Anthologie dirigée par Jonathan Maberry (2017), Aliens: Bug Hunt détaille la doctrine de déploiement rapide par drop-ship Cheyenne, l'emploi tactique des détecteurs M314 dans les mines souterraines et la létalité des opérations de purge en milieu clos.",
    "tags": [
      "bug_hunt",
      "uscm_archives",
      "colonial_marines",
      "cheyenne_dropship",
      "titan_books"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_hunters_planet_livermore_1994",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Hunter's Planet — La Réserve Artificielle de Livermore (1994)",
    "universe": "AVP",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "avpHuntersPlanet1994",
      "avpPreyOmnibus"
    ],
    "unlockCondition": "Déjouer les chasseurs corporatifs de la réserve artificielle Hunter's Planet",
    "summary": "Après avoir quitté son clan Yautja, Machiko Noguchi est engagée sur Hunter's Planet, une réserve de chasse conçue par le magnat Livermore où Xénomorphes, cyborgs et Predators s'entredéchirent.",
    "body": "Dans le roman de David Bischoff (1994), les dômes climatiques artificiels de Hunter's Planet transforment un safari de milliardaires en champ de bataille apocalyptique lorsque les Xénomorphes brisent les cages électromagnétiques et qu'un vaisseau de chasse Yautja débarque pour reprendre ses droits.",
    "content": "Dans le roman de David Bischoff (1994), les dômes climatiques artificiels de Hunter's Planet transforment un safari de milliardaires en champ de bataille apocalyptique lorsque les Xénomorphes brisent les cages électromagnétiques et qu'un vaisseau de chasse Yautja débarque pour reprendre ses droits.",
    "tags": [
      "hunters_planet",
      "machiko_noguchi",
      "livermore",
      "safari_dome",
      "bantam"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_thicker_than_blood_shining_star_2019",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Thicker Than Blood — Carnage à Bord du Paquebot Shining Star (2019)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avpThickerThanBlood2019",
      "comicsDarkHorse1989"
    ],
    "unlockCondition": "Intercepter l’escouade de sécurité à bord du paquebot spatial Shining Star",
    "summary": "Le paquebot de croisière spatial de luxe Shining Star devient un piège mortel lorsqu'un vaisseau Yautja s'y arrime en plein transit, libérant simultanément une traque clanique et une éclosion xénomorphe.",
    "body": "Signé Jeremy Barlow et Doug Wheatley (Dark Horse 2019), Thicker Than Blood oppose les ponts opulents en marbre synthétique d'un paquebot civil à la brutalité chirurgicale d'un Yautja implacable pourchassant des Xénomorphes à travers les suites royales et les coursives techniques.",
    "content": "Signé Jeremy Barlow et Doug Wheatley (Dark Horse 2019), Thicker Than Blood oppose les ponts opulents en marbre synthétique d'un paquebot civil à la brutalité chirurgicale d'un Yautja implacable pourchassant des Xénomorphes à travers les suites royales et les coursives techniques.",
    "tags": [
      "thicker_than_blood",
      "shining_star",
      "luxury_cruiser",
      "dark_horse",
      "ship_breach"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_civilised_beasts_victorian_2008",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Civilised Beasts — Expédition Victorienne et Sauvagerie Primordiale (2008)",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avpCivilisedBeasts2008",
      "comicsDarkHorse1989"
    ],
    "unlockCondition": "Traquer un adversaire dans la jungle nocturne sans arme énergétique",
    "summary": "Une expédition d'aristocrates et de naturalistes victoriens découvrant des ruines précolombiennes réveille l'équilibre mortel entre un temple xénomorphe et un chasseur Yautja.",
    "body": "Civilised Beasts confronte l'arrogance coloniale de l'époque victorienne à l'ordre naturel absolu de la chaîne alimentaire interstellaire : face aux Xénomorphes et au Yautja, les fusils à percussion et les conventions mondaines cèdent vite place à l'instinct brut de survie.",
    "content": "Civilised Beasts confronte l'arrogance coloniale de l'époque victorienne à l'ordre naturel absolu de la chaîne alimentaire interstellaire : face aux Xénomorphes et au Yautja, les fusils à percussion et les conventions mondaines cèdent vite place à l'instinct brut de survie.",
    "tags": [
      "civilised_beasts",
      "victorian_era",
      "expedition",
      "jungle_ruins",
      "dark_horse"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_annihilation_hive_armada",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Annihilation — Doctrine de Purge Planétaire contre les Ruches-Mondes",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avp2004",
      "avpPreyOmnibus",
      "comicsDarkHorse1989"
    ],
    "unlockCondition": "Triompher d’une Reine Xénomorphe et de sa garde Prétorienne dans la même chasse",
    "summary": "Lorsqu'une planète-réserve bascule hors de contrôle et devient une Ruche-Monde intégrale, les Clans Suprêmes Yautja déploient des escadrilles de purge orbitale et des détachements de Cleaners.",
    "body": "Le protocole d'Annihilation représente le recours ultime du Haut Conseil Yautja. Avant d'engager la stérilisation orbitale, des commandos d'élite descendent au cœur de la ruche pour extraire le crâne de l'Impératrice et préserver la sacralité du trophée face à la contamination totale.",
    "content": "Le protocole d'Annihilation représente le recours ultime du Haut Conseil Yautja. Avant d'engager la stérilisation orbitale, des commandos d'élite descendent au cœur de la ruche pour extraire le crâne de l'Impératrice et préserver la sacralité du trophée face à la contamination totale.",
    "tags": [
      "annihilation",
      "hive_world",
      "orbital_purge",
      "cleaner_protocol",
      "empress"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_hell_come_a_walkin_1863",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Hell Come a Walkin' — Les Bois Sanglants du Tennessee (1863)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "comicsDarkHorse1989",
      "predatorHellComeAWalkin1998"
    ],
    "unlockCondition": "Neutraliser les éclaireurs confédérés et unionistes dans les bois du Tennessee",
    "summary": "En pleine guerre de Sécession (1863), des soldats confédérés et unionistes survivants d'une escarmouche dans le Tennessee s'unissent face à un chasseur Yautja attiré par la chaleur des batailles.",
    "body": "Publié par Dark Horse en 1998 (Nancy A. Collins & Dean Ormston), Hell Come a Walkin' oppose des carabines Sharps à percussion et des sabres de cavalerie à un Yautja impitoyable traquant les guerriers les plus braves au cœur de la guerre civile américaine.",
    "content": "Publié par Dark Horse en 1998 (Nancy A. Collins & Dean Ormston), Hell Come a Walkin' oppose des carabines Sharps à percussion et des sabres de cavalerie à un Yautja impitoyable traquant les guerriers les plus braves au cœur de la guerre civile américaine.",
    "tags": [
      "hell_come_a_walkin",
      "civil_war_1863",
      "tennessee",
      "sharps_carbine",
      "dark_horse"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_day_of_the_hunter_2022",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Day of the Hunter — La Traque de Theta Berwick (2022)",
    "universe": "PREDATOR",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "predatorDayOfTheHunter2022"
    ],
    "unlockCondition": "Vaincre l’équipage chasseur du Sandpiper sur la planète glacée",
    "summary": "Orpheline après le massacre de ses parents par un Yautja, Theta Berwick sillonne la galaxie à bord du Sandpiper pour traquer et abattre des Predators à l'aide de leur propre technologie récupérée.",
    "body": "Premier arc de l'ère Marvel (Ed Brisson & Kev Walker, 2022), Day of the Hunter inverse les rôles de la chasse : armée d'une armure composite et d'un canon plasma reconfiguré, Theta traque les vaisseaux Yautja jusque sur les lunes glacées de la Bordure.",
    "content": "Premier arc de l'ère Marvel (Ed Brisson & Kev Walker, 2022), Day of the Hunter inverse les rôles de la chasse : armée d'une armure composite et d'un canon plasma reconfiguré, Theta traque les vaisseaux Yautja jusque sur les lunes glacées de la Bordure.",
    "tags": [
      "day_of_the_hunter",
      "theta_berwick",
      "sandpiper",
      "marvel_predator",
      "glacial_world"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_the_preserve_marvel_2023",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: The Preserve — La Réserve Interstellaire des Captifs (2023)",
    "universe": "PREDATOR",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "predatorThePreserve2023"
    ],
    "unlockCondition": "Triompher de trois escouades successives en zone de réserve hostile",
    "summary": "Une nouvelle planète-réserve de chasse où des proies humaines enlevées à différentes époques et colonies sont larguées pour éprouver les guerriers d'élite Yautja.",
    "body": "Dans Predator: The Preserve (Marvel 2023), des soldats, chasseurs et civils arrachés à leur monde découvrent les règles impitoyables du terrain de chasse et l'intervention de Theta Berwick venue briser les cages cryogéniques.",
    "content": "Dans Predator: The Preserve (Marvel 2023), des soldats, chasseurs et civils arrachés à leur monde découvrent les règles impitoyables du terrain de chasse et l'intervention de Theta Berwick venue briser les cages cryogéniques.",
    "tags": [
      "the_preserve",
      "game_preserve",
      "marvel_predator",
      "abducted_prey",
      "theta"
    ],
    "locationIds": []
  },
  {
    "id": "lore_pred_rite_of_passage_1992",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Predator: Rite of Passage — L’Épreuve Solitaire du Jeune Sang (1992)",
    "universe": "PREDATOR",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "comicsDarkHorse1989",
      "predatorRiteOfPassage1992"
    ],
    "unlockCondition": "Accomplir une chasse en mêlée pure sans déclencher le canon à plasma",
    "summary": "Récit initiatique Dark Horse centré sur un aspirant Un-Blooded abandonné sans armement plasma pour conquérir sa première marque d'honneur face à la faune mortelle.",
    "body": "Rite of Passage illustre l'austérité du passage à l'âge adulte Yautja : chaque cicatrice est une leçon gravée dans la chair, et seul le guerrier qui maîtrise sa peur et son instinct de pisteur mérite de revêtir le bio-masque des Blooded.",
    "content": "Rite of Passage illustre l'austérité du passage à l'âge adulte Yautja : chaque cicatrice est une leçon gravée dans la chair, et seul le guerrier qui maîtrise sa peur et son instinct de pisteur mérite de revêtir le bio-masque des Blooded.",
    "tags": [
      "rite_of_passage",
      "unblooded",
      "initiation",
      "dark_horse",
      "honor_trial"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_rogue_incursion_purdan_2024",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Alien: Rogue Incursion — Station Castor's Cradle sur Purdan (2024)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "alienRogueIncursion2024",
      "aliensDefianceComics"
    ],
    "unlockCondition": "Enquêter sur les expériences de Gemini Exoplanet Solutions et affronter une ruche en quarantaine sur Purdan",
    "summary": "L'ex-Marine coloniale Zula Hendricks et son synthétique Davis 01 répondent à un signal de détresse sur la planète glaciale Purdan, découvrant la station clandestine Castor's Cradle envahie par les Xénomorphes.",
    "body": "Développé par Survios en partenariat avec 20th Century Games (2024), Alien: Rogue Incursion prolonge directement la croisade de Zula Hendricks et Davis 01 (Aliens: Defiance). Au cœur du complexe scientifique Gemini Exoplanet Solutions sur LV-354 (Purdan), ils mettent au jour un programme de bio-armement illégal ayant déchaîné une ruche particulièrement agressive et coordonnée.",
    "content": "Développé par Survios en partenariat avec 20th Century Games (2024), Alien: Rogue Incursion prolonge directement la croisade de Zula Hendricks et Davis 01 (Aliens: Defiance). Au cœur du complexe scientifique Gemini Exoplanet Solutions sur LV-354 (Purdan), ils mettent au jour un programme de bio-armement illégal ayant déchaîné une ruche particulièrement agressive et coordonnée.",
    "tags": [
      "rogue_incursion",
      "purdan",
      "castors_cradle",
      "zula_hendricks",
      "davis_01",
      "gemini_exoplanet"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_icarus_tobler9_steel_team_2022",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Alien: Icarus — Tobler-9 & l’Escouade Synthétique Steel Team (2022)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "alienIcarus2022"
    ],
    "unlockCondition": "Affronter les synthétiques de combat Steel Team dans le caveau génétique de Tobler-9",
    "summary": "Sur la colonie dévastée de Tobler-9, l'escouade de synthétiques militaires Steel Team est déployée pour extraire une banque génétique vitale au cœur d'une ruche xénomorphe.",
    "body": "Signé Phillip Kennedy Johnson et Julius Ohta (Marvel 2022), Alien: Icarus oppose des synthétiques de combat lourdement armés — immunisés à l'implantation parasitaire mais vulnérables à l'acide — à des vagues de guerriers xénomorphes affamés.",
    "content": "Signé Phillip Kennedy Johnson et Julius Ohta (Marvel 2022), Alien: Icarus oppose des synthétiques de combat lourdement armés — immunisés à l'implantation parasitaire mais vulnérables à l'acide — à des vagues de guerriers xénomorphes affamés.",
    "tags": [
      "icarus",
      "tobler_9",
      "steel_team",
      "combat_synthetics",
      "marvel_alien"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_alchemy_1997",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Aliens: Alchemy — Le Culte Alchimique d’Eros (1997)",
    "universe": "ALIEN",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "comicsDarkHorse1989",
      "aliensAlchemy1997"
    ],
    "unlockCondition": "Analyser les mutations biochimiques d’une ruche souterraine",
    "summary": "Sur la colonie minière d'Eros, une secte millénariste et des chercheurs corrompus tentent de transmuter la biologie xénomorphe en élixir d'immortalité.",
    "body": "Illustré par le légendaire Richard Corben sur un scénario de John Arcudi (Dark Horse 1997), Aliens: Alchemy dépeint l'horreur viscérale d'une ruche infiltrée au cœur d'une cité industrielle en déliquescence.",
    "content": "Illustré par le légendaire Richard Corben sur un scénario de John Arcudi (Dark Horse 1997), Aliens: Alchemy dépeint l'horreur viscérale d'une ruche infiltrée au cœur d'une cité industrielle en déliquescence.",
    "tags": [
      "alchemy",
      "eros_colony",
      "richard_corben",
      "dark_horse",
      "bio_mutation"
    ],
    "locationIds": []
  },
  {
    "id": "lore_alien_uncivil_war_2024",
    "entryType": "codex",
    "category": "chroniques",
    "title": "Alien: Uncivil War — Guerre Civile sur LV-1213 (2024)",
    "universe": "ALIEN",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "alienUncivilWar2024"
    ],
    "unlockCondition": "Survivre à un conflit croisé entre colons armés et ruche xénomorphe",
    "summary": "Sur le monde agricole forestier de LV-1213, une guerre civile entre colons indépendantistes et forces corporatives tourne au cauchemar lorsqu'un cargo contaminé s'écrase dans la vallée.",
    "body": "Publié par Titan Books en 2024 (Brendan Deneen), Alien: Uncivil War montre la vitesse foudroyante avec laquelle un seul vaisseau infesté transforme un conflit humain en lutte désespérée pour l'extinction ou la survie.",
    "content": "Publié par Titan Books en 2024 (Brendan Deneen), Alien: Uncivil War montre la vitesse foudroyante avec laquelle un seul vaisseau infesté transforme un conflit humain en lutte désespérée pour l'extinction ou la survie.",
    "tags": [
      "uncivil_war",
      "lv1213",
      "colonial_civil_war",
      "titan_books",
      "crash_outbreak"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_jaguar_1994_golgotha_base",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP (Atari Jaguar 1994) — La Base Militaire Golgotha & Lance Lewis",
    "universe": "AVP",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "avpJaguar1994"
    ],
    "unlockCondition": "Prendre d’assaut la garnison USCM de la base militaire Golgotha",
    "summary": "Le jeu vidéo fondateur de Rebellion (1994) : la base d'entraînement militaire Golgotha est envahie par une ruche xénomorphe tandis qu'un Yautja y mène une chasse d'honneur et que le soldat Lance Lewis tente d'activer l'autodestruction.",
    "body": "Chef-d'œuvre historique de la franchise, Alien vs. Predator (1994) établit la trinité asymétrique parfaite : traque furtive et code d'honneur Yautja, horreur de ruche et cocons Xénomorphes, et survie tactique au détecteur de mouvement USCM dans les cinq niveaux de la base Golgotha.",
    "content": "Chef-d'œuvre historique de la franchise, Alien vs. Predator (1994) établit la trinité asymétrique parfaite : traque furtive et code d'honneur Yautja, horreur de ruche et cocons Xénomorphes, et survie tactique au détecteur de mouvement USCM dans les cinq niveaux de la base Golgotha.",
    "tags": [
      "avp_jaguar_1994",
      "golgotha_base",
      "lance_lewis",
      "rebellion",
      "classic_game"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_armageddon_rage_war_finale_2017",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Armageddon — L’Assaut Final de la Guerre de la Rage (2017)",
    "universe": "AVP",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "avpArmageddon2017"
    ],
    "unlockCondition": "Briser l’avant-garde de la Guerre de la Rage à bord du Dreadnought",
    "summary": "Conclusion apocalyptique de la trilogie The Rage War (Tim Lebbon) : l'humanité et les clans Yautja livrent leur ultime bataille contre les armées xénomorphes contrôlées par la Rage.",
    "body": "Dans Alien vs. Predator: Armageddon (Titan Books 2017), les cuirassés Yautja et les croiseurs humains convergent pour empêcher la Rage de lâcher des milliards de Xénomorphes sur les mondes cœurs, scellant une alliance de sang sans précédent.",
    "content": "Dans Alien vs. Predator: Armageddon (Titan Books 2017), les cuirassés Yautja et les croiseurs humains convergent pour empêcher la Rage de lâcher des milliards de Xénomorphes sur les mondes cœurs, scellant une alliance de sang sans précédent.",
    "tags": [
      "armageddon",
      "rage_war",
      "tim_lebbon",
      "dreadnought",
      "titan_books"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_evolution_super_predator_war_2013",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Evolution — La Guerre de Sang contre les Super Predators (2013)",
    "universe": "AVP",
    "sourceTier": "LICENSED_EU",
    "sources": [
      "avpEvolution2013"
    ],
    "unlockCondition": "Vaincre le Super Predator Berserker en duel d’honneur",
    "summary": "Conflit brutal opposant le Jungle Hunter Clan aux Super Predators ayant asservi une Reine Xénomorphe pour exterminer leurs rivaux traditionnels.",
    "body": "AVP: Evolution (2013) met en scène la lutte acharnée d'un jeune guerrier Jungle Hunter pour libérer son clan de l'emprise des Super Predators, tout en affrontant les castes xénomorphes modifiées déployées dans le temple-forteresse.",
    "content": "AVP: Evolution (2013) met en scène la lutte acharnée d'un jeune guerrier Jungle Hunter pour libérer son clan de l'emprise des Super Predators, tout en affrontant les castes xénomorphes modifiées déployées dans le temple-forteresse.",
    "tags": [
      "avp_evolution",
      "super_predators",
      "jungle_hunter_clan",
      "blood_feud",
      "enslaved_queen"
    ],
    "locationIds": []
  },
  {
    "id": "lore_avp_blood_debt_chronicles",
    "entryType": "codex",
    "category": "chroniques",
    "title": "AVP: Blood Debt — Le Serment Sacré de la Dette de Sang Inter-Espèces",
    "universe": "AVP",
    "sourceTier": "EXPANDED_LORE",
    "sources": [
      "avpPreyOmnibus",
      "avp2004"
    ],
    "unlockCondition": "Atteindre le rang d’Honneur Élite dans l’encyclopédie du vaisseau-mère",
    "summary": "Lorsque deux guerriers d'espèces différentes combattent côte à côte contre une ruche xénomorphe, le Code Yautja reconnaît une dette de sang sacrée scellée par une marque d'acide ou un présent ancestral.",
    "body": "De Raphael Adolini (1715) à Lex Woods (Bouvetøya 2004) et Machiko Noguchi (Ryushi), la Dette de Sang incarne le plus haut respect qu'un Ancien Yautja puisse témoigner à un guerrier humain ayant prouvé sa valeur face à la Hard Meat.",
    "content": "De Raphael Adolini (1715) à Lex Woods (Bouvetøya 2004) et Machiko Noguchi (Ryushi), la Dette de Sang incarne le plus haut respect qu'un Ancien Yautja puisse témoigner à un guerrier humain ayant prouvé sa valeur face à la Hard Meat.",
    "tags": [
      "blood_debt",
      "honor_code",
      "adolini",
      "lex_woods",
      "machiko_noguchi"
    ],
    "locationIds": []
  },
  {
      "id": "lore_avp_elder_council_yautja_prime",
      "entryType": "codex",
      "category": "chroniques",
      "title": "AVP: Haut Conseil des Anciens — Jugement et Lois de la Chasse",
      "universe": "AVP",
      "sourceTier": "EXPANDED_LORE",
      "sources": [
          "avp2004",
          "predator2_1990",
          "predator1_1987"
      ],
      "unlockCondition": "Recevoir l'approbation rituelle devant le trône d'honneur de Yautja Prime",
      "summary": "Codification des lois fondamentales régissant les clans Yautja à travers la galaxie, les critères de proclamation des chasses interdites et les sentences d'exil ou de mise à mort réservées aux guerriers sans honneur.",
      "body": "Dans la pyramide maîtresse de Yautja Prime, les Douze Anciens jugent les enregistrements des bio-masques. Tout chasseur attaquant une proie faible ou enceinte est déclaré Bad Blood et condamné au massacre immédiat par les arbitres à hallebarde de plasma doré.",
      "content": "Dans la pyramide maîtresse de Yautja Prime, les Douze Anciens jugent les enregistrements des bio-masques. Tout chasseur attaquant une proie faible ou enceinte est déclaré Bad Blood et condamné au massacre immédiat par les arbitres à hallebarde de plasma doré.",
      "tags": [
          "yautja_prime",
          "conseil_anciens",
          "lois_honneur",
          "bad_bloods",
          "verdict"
      ],
      "locationIds": []
  }
]);
// IDs match the values already used by the planet selector.
export const HUNT_LOCATIONS = freezeEntries([
  {
    id: 'los_angeles_1997', entryType: 'location', category: 'lieu', title: 'Los Angeles 1997 — chasse de chaleur',
    summary: 'Grande carte urbaine nocturne non linéaire reliant toits, ruelles, métro, abattoir frigorifique et vaisseau enfoui.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Los Angeles et les motifs de la chasse urbaine viennent de Predator 2, situé en 1997 ; cette géographie, ses dix secteurs, ses événements et son duel de clan sont une adaptation originale Apex Hunt.',
    assetPolicy: 'Texture OpenAI et géométries procédurales originales ; aucun asset officiel du film.',
    sources: ['predator2']
  },
  {
    id: 'genna_deathworld', entryType: 'location', category: 'lieu', title: 'Genna — monde mortel',
    summary: 'Écosystème extrême de Badlands, dominé par une flore prédatrice et le Kalisk régénérant.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Genna et le Kalisk sont établis à l’écran ; ce secteur, sa disposition et ses événements sont une adaptation originale Apex Hunt.', sources: ['badlands2025']
  },
  {
    id: 'jungle', entryType: 'location', category: 'lieu', title: 'Jungle de chasse',
    summary: 'Arène humide de ruines, canopée et pistes thermiques inspirée des chasses terrestres classiques.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Cette jungle précise est une création du jeu.', sources: ['predator1987', 'predators2010', 'prey2022']
  },
  {
    id: 'hive_lv426', entryType: 'location', category: 'lieu', title: 'LV-426 — ruches souterraines',
    summary: 'Réseau de résine, œufs et pluie acide conçu comme une mission crossover.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', relatedTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'LV-426 et sa colonie viennent d’Alien/Aliens ; cette chasse Yautja, la pluie acide et cette carte ne sont pas confirmées à l’écran.', sources: ['aliens1986', 'avp2004']
  },
  {
    id: 'ryushi_desert', entryType: 'location', category: 'lieu', title: 'Désert de Ryushi',
    summary: 'Monde colonial associé à la première grande histoire AVP en comics et dans le roman Prey.',
    sourceTier: 'LICENSED_EU', isOriginal: false, gameInterpretationOriginal: true,
    canonNote: 'Ryushi est EU ; la tempête et l’arène du jeu sont originales.', sources: ['avpOriginalComics', 'avpPreyOmnibus']
  },
  {
    id: 'stargazer_blacksite', entryType: 'location', category: 'lieu', title: 'Complexe de confinement Stargazer',
    summary: 'Site humain de détention, d’analyse et de récupération technologique transformé en vaste territoire de brèche.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Stargazer, la captivité du Fugitive et son évasion sont établis dans The Predator ; cette implantation, ses secteurs, ses dangers et sa route de chasse sont une adaptation originale Apex Hunt.',
    assetPolicy: 'Géométries, textures et accessoires sont des créations originales du jeu ; aucun asset officiel du film n’est intégré.',
    sources: ['thePredator2018']
  },
  {
    id: 'yautja_prime', entryType: 'location', category: 'lieu', title: 'Yautja Prime — arène du clan',
    summary: 'Interprétation jouable d’un domaine Yautja consacré aux duels et aux trophées.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Yautja Prime et le domaine natal de Dek sont établis à l’écran dans Badlands ; cette arène sacrée et son conseil d’Anciens restent des créations du jeu.', sources: ['badlands2025']
  },
  {
    id: 'bouvetoya_pyramid', entryType: 'location', category: 'lieu', title: 'Bouvetøya — pyramide du rite',
    summary: 'Grande carte antarctique non linéaire reliant camp Weyland, tunnel thermique, chambres rituelles, labyrinthe mobile et fosse de la Reine.',
    sourceTier: 'ORIGINAL', basisTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'Bouvetøya, l’expédition et la pyramide viennent d’AVP (2004) ; cette topologie, ses routes, événements et contrats sont une adaptation originale Apex Hunt.',
    assetPolicy: 'Textures OpenAI et géométries procédurales originales ; aucun décor ou asset officiel du film.',
    sources: ['avp2004']
  },
  {
    id: 'gunnison_outbreak', entryType: 'location', category: 'lieu', title: 'Gunnison — nuit de l’épidémie',
    summary: 'Grande carte pluvieuse et non linéaire reliant forêt du crash, cimetière, centrale, ville, égouts, lycée, hôpital, toits et extraction.',
    sourceTier: 'ORIGINAL', basisTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'Gunnison, le crash, l’épidémie, Wolf et le Predalien viennent d’AVP: Requiem ; ces dix secteurs, leurs vingt-et-une routes, leurs vagues et leur compte à rebours sont une adaptation originale Apex Hunt.',
    assetPolicy: 'Texture OpenAI, architecture, props et mise en scène procéduraux originaux ; aucun asset officiel du film.',
    sources: ['avpRequiem2007', 'wolfArsenalDesigns']
  },
  {
    id: 'sevastopol_station', entryType: 'location', category: 'lieu', title: 'Station Sébastopol — Pont Orbital Seegson',
    summary: 'Complexe orbital industriel en quarantaine mêlant baies cryogéniques, noyau Apollo, coursives pressurisées, hangars P-5000 et conduits infectés.',
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: 'Inspirée des stations orbitales et cargos de la franchise Alien (Sébastopol, Nostromo, Sulaco, Renaissance), reconstruite de manière procédurale pour la chasse 3D.',
    sources: ['alienIsolation2014', 'aliens1986']
  },
  {
    id: 'lv223_juggernaut', entryType: 'location', category: 'lieu', title: 'LV-223 — Temple Juggernaut des Ingénieurs',
    summary: 'Monolithes biomécaniques noirs, crypte des ampoules de Pathogène Noir, carte stellaire holographique et épave du vaisseau Juggernaut sous tempête de silice.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré des installations Mala’kak de Prometheus (2012) et Alien: Covenant (2017) ; topologie ouverte, architecture et combats adaptés en 3D.',
    sources: ['prometheus2012', 'alienCovenant2017']
  },
  {
    id: 'great_plains_1719', entryType: 'location', category: 'lieu', title: 'Grandes Plaines 1719 — Territoire Comanche',
    summary: 'Steppes dorées des Rocheuses, campement Comanche, cimetière de bisons, avant-poste de trappeurs voyageurs et rivière brumeuse.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré des Grandes Plaines de Prey (2022) ; carte ouverte procédurale dédiée à la traque du Feral Predator et de la faune de 1719.',
    sources: ['prey2022']
  },
  {
    id: 'usm_auriga', entryType: 'location', category: 'lieu', title: 'USM Auriga — Ponts Médicaux & Bassin Submergé (2381)',
    summary: 'Croiseur scientifique USM Auriga : cuves de clonage, bassin sous-marin inondé, laboratoire de gestation du Newborn et soute du cargo Betty.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré d’Alien: Resurrection (1997) ; carte ouverte procédurale dédiée à la traque du Newborn et des Xénomorphes clonés.',
    sources: ['aliens1986']
  },
  {
    id: 'killer_eras_sanctuary', entryType: 'location', category: 'lieu', title: 'Sanctuaire des Trois Ères — Fjord Viking & Dojo Féodal',
    summary: 'Territoire d’épreuves temporelles Yautja mêlant fjord scandinave, torii et bambouseraie du Japon féodal, et champ de carcasses aériennes.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré de Predator: Killer of Killers (2025) ; carte ouverte procédurale réunissant pillards vikings, duellistes féodaux et pilotes de guerre.',
    sources: ['killerOfKillers']
  },
  {
    id: 'fiorina_fury_161', entryType: 'location', category: 'lieu', title: 'Fiorina « Fury » 161 — Fonderie Pénitentiaire & Cuve de Plomb',
    summary: 'Colonie pénitentiaire industrielle battue par les tempêtes, labyrinthe de conduits d’aération et fonderie de plomb en fusion hantée par le Dragon Runner.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré d’Alien³ (1992) ; carte ouverte procédurale dédiée à la traque du Runner quadrupède et des équipes bio-confinement.',
    sources: ['aliens1986']
  },
  {
    id: 'game_preserve_planet', entryType: 'location', category: 'lieu', title: 'Planète-Réserve de Chasse — Camp des Super Predators (2010)',
    summary: 'Jungle extraterrestre dominée par des lunes géantes, totems de torture du Clan Berserker, plaine de battue aux Hell-Hounds et campement des Super Predators.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré de Predators (2010) ; carte ouverte procédurale dédiée au clan Berserker, au Tracker et à sa meute de Hell-Hounds.',
    sources: ['predators2010']
  },
  {
    id: 'nostromo_derelict_lv426', entryType: 'location', category: 'lieu', title: 'USCSS Nostromo & Derelict LV-426 — Chambre du Space Jockey (1979)',
    summary: 'Remorqueur stellaire USCSS Nostromo, passerelle MU/TH/UR 6000, cale aux œufs sous brouillard laser bleu et chambre monumentale du Space Jockey pétrifié.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré d’Alien (1979) ; carte ouverte procédurale dédiée à la traque du Big Chap originel et de l’équipage du Nostromo.',
    sources: ['alien1979']
  },
  {
    id: 'planet4_necropolis', entryType: 'location', category: 'lieu', title: 'Planète 4 — Nécropole des Ingénieurs & Citadelle de David 8 (2017)',
    summary: 'Cité funéraire calcifiée par le Pathogène Noir, colonnades d’Ingénieurs pétrifiés, champs de spores mutagènes et citadelle d’anatomie de David 8.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré d’Alien: Covenant (2017) et Prometheus (2012) ; carte ouverte procédurale dédiée au Deacon, aux Protomorphes et aux Néomorphes.',
    sources: ['alienCovenant2017', 'prometheus2012']
  },
  {
    id: 'renaissance_station_2142', entryType: 'location', category: 'lieu', title: 'Station Spatiale Renaissance — Secteurs Romulus & Remus (2142)',
    summary: 'Station de recherche orbitale Weyland-Yutani en dérive vers les anneaux de LV-410 : laboratoire Composé Z-01, corridor Gravité Zéro et baie cryo Facehuggers.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Inspiré d’Alien: Romulus (2024) ; carte ouverte procédurale dédiée à The Offspring et aux synthétiques ND-5.',
    sources: ['alienRomulus2024']
  },
  {
    id: 'hadleys_hope_colony', entryType: 'location', category: 'lieu', title: "Colonie Hadley's Hope & Processeur Atmosphérique LV-426 (2179)",
    summary: 'Colonie de terraformation Weyland-Yutani en surcharge thermonucléaire, garage tactique APC M577, tourelles UA 571-C et ruche du Processeur Atmosphérique n°1.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré d’Aliens (1986) et Aliens: Genocide (1991) ; carte ouverte procédurale dédiée aux Marines USCM, aux exosquelettes Weyland MK IV et à la Reine Rouge.",
    sources: ['aliens1986', 'avpOriginalComics']
  },
  {
    id: 'xenomorph_prime_g435', entryType: 'location', category: 'lieu', title: 'Xenomorph Prime (G-435) — Méga-Ruche Souveraine de la Reine-Mère',
    summary: 'Monde natal biomécanique des Xénomorphes, cathédrale de résine dorée, marais acides souverains et Trône de la Reine-Mère Suprême.',
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d’Aliens: Earth War / Genocide (Dark Horse 1990-1991) ; carte ouverte procédurale dédiée à la Reine-Mère Suprême et aux Porteurs Royaux.",
    sources: ['avpOriginalComics', 'aliens1986']
  },
  {
    id: 'prodigy_new_siam_2120', entryType: 'location', category: 'lieu', title: 'Terre (2120) — Île-Laboratoire Prodigy Corp & Épave USCSS Maginot',
    summary: 'Complexe insulaire de New Siam dominé par la Tour Neverland de transfert de conscience hybride et le cratère d’impact du cargo Weyland-Yutani USCSS Maginot.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré d’Alien: Earth (2025) ; carte ouverte procédurale dédiée aux hybrides méta-synthétiques Prodigy et au Major Dutch Cyborg.",
    sources: ['alien1979', 'alienRomulus2024']
  },
  {
    id: 'bg386_freyas_prospect', entryType: 'location', category: 'lieu', title: "Planète BG-386 — Colonie Freya's Prospect & Pyramide Antique (2010)",
    summary: "Monde-jungle colonisé par Weyland-Yutani abritant la raffinerie de Freya's Prospect, le laboratoire du Spécimen 6 et une Ziggourat rituelle Yautja millénaire.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d’Aliens vs. Predator (2010) ; carte ouverte procédurale dédiée au Spécimen 6 et aux castes Spitters, Ravageurs, Boilers et Xenoborgs.",
    sources: ['avp2004', 'avpOriginalComics']
  },
  {
    id: 'neonopolis_2030', entryType: 'location', category: 'lieu', title: 'Neonopolis (2030) — Tours Cybernétiques du Syndicat Borgia',
    summary: 'Mégalopole cybernétique bâtie sur la rétro-ingénierie de la technologie Yautja par Borgia Industries, dominée par la Tour MOTHER et les docks néon.',
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Concrete Jungle (2005) ; carte ouverte procédurale dédiée au proscrit Scarface et aux unités cybernétiques.",
    sources: ['predator2', 'avpOriginalComics']
  },
  {
    id: 'katanga_refinery_lv895', entryType: 'location', category: 'lieu', title: 'Raffinerie Orbitale Katanga & Ruines LV-895 (2202)',
    summary: "Complexe de raffinage industriel en orbite de la planète LV-895, envahi par les couvées Lurker, Prowler et Burster autour de ruines Ingénieurs sub-orbitales.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Aliens: Fireteam Elite (2021) ; carte ouverte procédurale dédiée aux castes Lurker, Prowler, Exploder et au vétéran Ahab.",
    sources: ['aliens1986', 'dh_fire_life_death']
  },
  {
    id: 'siberia_cold_war_1991', entryType: 'location', category: 'lieu', title: 'Sibérie — Péninsule de Kola & Base Soviétique Spetsnaz (1991)',
    summary: "Avant-poste radar soviétique gelé de la Guerre Froide où un vaisseau Yautja abattu attire unités Spetsnaz, commandos cryogéniques et spécimens souche K-Series.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Cold War (1991) ; carte ouverte procédurale arctique dédiée à l'affrontement en blizzard et aux Xénomorphes K-Series Jaunes.",
    sources: ['predator2', 'avpOriginalComics']
  },
  {
    id: 'lv1201_forward_pods', entryType: 'location', category: 'lieu', title: 'Planète LV-1201 — Forward Observation Pods & Ruches du Canyon (2231)',
    summary: "Passerelles suspendues et dômes d'observation Weyland-Yutani dominant un gouffre volcanique envahi de Ravageurs et surplombant un sanctuaire Yautja millénaire.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Aliens versus Predator 2 (2001) ; carte ouverte procédurale dédiée à Kaail Alpha, aux Ravageurs du canyon et aux escouades d'opérations.",
    sources: ['avp2004', 'avpOriginalComics']
  },
  {
    id: 'lethe_port_hills', entryType: 'location', category: 'lieu', title: 'Planète Lethe — Port Hills, Épave Otago & Protocole Cerberus (2198)',
    summary: "Lune minière sous blocus orbital Cerberus où la carcasse du croiseur USS Otago sert de bastion face au culte Darwin Era et aux couvées des galeries Dead Hills.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Aliens: Dark Descent (2023) ; carte ouverte procédurale dédiée à Cleopatra Predator, aux mineurs HAZMAT de Dead Hills et aux contrebandiers.",
    sources: ['aliens1986', 'avpOriginalComics']
  },
  {
    id: 'gateway_station_2179', entryType: 'location', category: 'lieu', title: 'Station Gateway — Quais Orbitaux & Dock USS Sulaco (2179)',
    summary: "Spatioport orbital terrien de la Weyland-Yutani doté de la salle d'audience de la Commission ICC, du quai d'amarrage de l'USS Sulaco et de soutes de quarantaine clandestines.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré d'Aliens (1986) ; carte ouverte procédurale dédiée au Jeune Sang Scar, au Caporal Dwayne Hicks et au Sergent-Major Olivia Herrera.",
    sources: ['aliens1986', 'avp2004']
  },
  {
    id: 'lv742_ancients_shrine', entryType: 'location', category: 'lieu', title: 'Planète LV-742 — Sanctuaire des Anciens & Ruches Clandestines (2219)',
    summary: "Plateau volcanique de guerre tri-faction où s'affrontent Sanctuaire des Anciens Yautja, laboratoires K-Series de Weyland-Yutani et bastions de la Garde Palatine Royale.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Aliens versus Predator: Extinction (2003) ; carte ouverte procédurale dédiée au Garde Palatin Royal, aux Concasseurs Rhinocéros et à Celtic.",
    sources: ['avpOriginalComics', 'aliens1986']
  },
  {
    id: 'charon_station_1993', entryType: 'location', category: 'lieu', title: 'Station Charon — Laboratoires de Bio-Génétique & Arène Rogue (2195)',
    summary: "Complexe scientifique clandestin du Pr. Ernst Kleist dédié à la bio-génétique Xénomorphe, abritant cuves d'hybridation et arène de combat du Projet Rogue.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Aliens: Rogue (1993) ; carte ouverte procédurale dédiée à l'Exécuteur Légiste du Grand Conseil, à Jenette Vasquez et à William Hudson.",
    sources: ['aliensRogue1993', 'aliens1986']
  },
  {
    id: 'innominata_labyrinth_1993', entryType: 'location', category: 'lieu', title: 'Station Innominata — Le Labyrinthe du Dr. Paul Church (2194)',
    summary: "Station orbitale expérimentale renfermant un labyrinthe panoptique de verre et d'acier conçu par le Dr. Church pour observer les ruches captives.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Aliens: Labyrinth (1993) ; carte ouverte procédurale dédiée à Big Mama Matriarche, Amanda Ripley et Rain Carradine.",
    sources: ['avpOriginalComics', 'aliens1986']
  },
  {
    id: 'pine_ridge_desert_1991', entryType: 'location', category: 'lieu', title: 'Nouveau-Mexique — Réserve de Pine Ridge & Canyons (1991)',
    summary: "Canyons rouges, mésas escarpées, base balistique US Army et pétroglyphes Navajo du Nouveau-Mexique.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Big Game (1991) ; carte ouverte procédurale dédiée au Xénomorphe Ravager, Quinn McKenna et Royce.",
    sources: ['comicsDarkHorse1989', 'predator2']
  },
  {
    id: 'pine_barrens_1993', entryType: 'location', category: 'lieu', title: 'New Jersey — Marais de Pine Barrens & Forêt de Sang (1993)',
    summary: "Forêts denses de pins noirs, tourbières brumeuses et clairières rituelles du New Jersey bouclées par la CIA.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Bad Blood (1993) ; carte ouverte procédurale dédiée à Monica Reine Rouge, Mike Harrigan et Thia.",
    sources: ['predatorBadBloodComics', 'comicsDarkHorse1989']
  },
  {
    id: 'mount_fuji_1993', entryType: 'location', category: 'lieu', title: 'Mont Fuji (1993) — Temple Ancestral, Forêts de Bambous & Dojos d\'Hiver',
    summary: "Sanctuaire bouddhiste enneigé perché sur les crêtes brumeuses du Mont Fuji, entouré de forêts de bambous géants et de portails Torii.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Blood Feud (1993) ; carte ouverte procédurale dédiée au Prétorien Garde Royale, Dutch Schaefer 2025 et King Willie.",
    sources: ['comicsDarkHorse1989', 'predator2']
  },
  {
    id: 'yellowstone_geysers_1999', entryType: 'location', category: 'lieu', title: 'Yellowstone (1999) — Bassin Géothermique & Geysers de Soufre',
    summary: "Territoire volcanique actif du parc national de Yellowstone saturé de geysers bouillonnants et de sources acides soufrées.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Homeworld (1999) ; carte ouverte procédurale dédiée à Gargantua Seigneur de Guerre Titan, Dillon et Rook.",
    sources: ['comicsDarkHorse1989', 'predator2']
  },
  {
    id: 'whitechapel_london_1896', entryType: 'location', category: 'lieu', title: 'Londres Victorien (1896) — Brouillard de Whitechapel & Quais de la Tamise',
    summary: "Ruelles pavées étouffées de smog, réverbères à gaz, docks de la Tamise et arches supérieures du Tower Bridge.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Nemesis (1997) ; carte ouverte procédurale dédiée au Trilobite Céphalopode Adulte, Apone et Drake.",
    sources: ['comicsDarkHorse1989', 'prometheus2012']
  },
  {
    id: 'alaska_primal_1997', entryType: 'location', category: 'lieu', title: 'Alaska Wilderness (1997) — Toundra Glacée, Cavernes & Chutes Boréales',
    summary: "Forêts boréales pétrifiées par le gel, crêtes enneigées sous les aurores et cavernes glaciaires hantées par les grizzlys.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: Primal (1997) ; carte ouverte procédurale dédiée au Guerrier Hish-qu-Ten Ancient, Linn Kurosawa et Ellen Ripley EVA.",
    sources: ['comicsDarkHorse1989', 'alien1979']
  },
  {
    id: 'guinea_pirate_cove_1718', entryType: 'location', category: 'lieu', title: "Côte de Guinée (1718) — Crique des Pirates & Navire d'Andolini",
    summary: "Plage de sable blanc, falaises calcaires, épave du galion espagnol et crique des boucaniers où Greyback reçut le pistolet 1715.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Predator: 1718 (1996) ; carte ouverte procédurale dédiée au Roi Xénomorphe Rouge, Annalee Call et Walter One.",
    sources: ['comicsDarkHorse1989', 'predator2']
  },
  {
    id: 'cold_forge_rb323_2179', entryType: 'location', category: 'lieu', title: 'Station RB-323 (The Cold Forge) — Laboratoires Sub-Orbitaux & Cellules Snatcher',
    summary: "Complexe clandestin Weyland-Yutani en apesanteur partielle, anneaux cryogéniques et enceintes de spécimens Snatcher.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Alien: The Cold Forge (Alex White 2018) ; carte ouverte procédurale dédiée au Néomorphe Adulte Alpha, Elizabeth Shaw et Daniels Branson.",
    sources: ['alienCovenant2017', 'prometheus2012']
  },
]);

const ALL_LOCATION_IDS = ['jungle', 'hive_lv426', 'ryushi_desert', 'stargazer_blacksite', 'yautja_prime', 'genna_deathworld', 'los_angeles_1997', 'bouvetoya_pyramid', 'gunnison_outbreak', 'sevastopol_station', 'lv223_juggernaut', 'great_plains_1719', 'usm_auriga', 'killer_eras_sanctuary', 'fiorina_fury_161', 'game_preserve_planet', 'nostromo_derelict_lv426', 'planet4_necropolis', 'renaissance_station_2142', 'hadleys_hope_colony', 'xenomorph_prime_g435', 'prodigy_new_siam_2120', 'bg386_freyas_prospect', 'neonopolis_2030', 'katanga_refinery_lv895', 'siberia_cold_war_1991', 'lv1201_forward_pods', 'lethe_port_hills', 'gateway_station_2179', 'lv742_ancients_shrine', 'charon_station_1993', 'innominata_labyrinth_1993', 'pine_ridge_desert_1991', 'pine_barrens_1993', 'mount_fuji_1993', 'yellowstone_geysers_1999', 'whitechapel_london_1896', 'alaska_primal_1997', 'guinea_pirate_cove_1718', 'cold_forge_rb323_2179'];

// IDs match data-hunt and currentHuntType values in the game.
export const CURRENT_HUNTS = freezeEntries([
  {
    id: 'city_hunter', entryType: 'hunt', category: 'cible', title: 'City Hunter — épreuve urbaine 1997',
    summary: 'Duel de clan contre un rival au disque intelligent, au lance-filet et au Medicomp dans une ville vivante.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Le chasseur et son arsenal viennent de Predator 2 ; cette épreuve, ses statistiques, son adversaire, ses événements et sa progression ne rejouent pas le récit du film.',
    assetPolicy: 'Boss, props, texture et mise en scène sont des créations procédurales ou OpenAI originales du projet.',
    sources: ['predator2'], locationIds: ['los_angeles_1997']
  },
  {
    id: 'feral_predator', entryType: 'hunt', category: 'cible', title: 'Feral Predator — Grande Plaine',
    summary: 'Chasseur de 1719 affronté comme duel de bouclier, de traits et de lance.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Le Feral et son arsenal viennent de Prey ; statistiques, arène et contrat sont une adaptation originale.', sources: ['prey2022'], locationIds: ALL_LOCATION_IDS
  },
  {
    id: 'wolf_cleaner', entryType: 'hunt', category: 'cible', title: 'Wolf — opération Cleaner',
    summary: 'Affronter le vétéran de Gunnison, ses deux canons à plasma, son fouet et ses agents de dissolution.',
    sourceTier: 'ORIGINAL', basisTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'Wolf et son arsenal sont établis dans AVP:R ; ce duel et ses règles de destruction de kit sont une adaptation originale.', sources: ['avpRequiem2007', 'wolfArsenalDesigns'], locationIds: ['gunnison_outbreak']
  },
  {
    id: 'kalisk', entryType: 'hunt', category: 'cible', title: 'Kalisk de Genna',
    summary: 'Prédateur suprême régénérant dont la carapace doit être rompue avant l’exposition du noyau.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Le Kalisk et sa régénération viennent de Badlands ; phases, noyau et conditions d’interruption sont une adaptation originale.', sources: ['badlands2025'], locationIds: ['genna_deathworld']
  },
  {
    id: 'goliath', entryType: 'hunt', category: 'cible', title: 'Goliath Xeno-Akumo',
    summary: 'Mégafaune blindée élevée au rang de proie suprême par les chroniqueurs du vaisseau.',
    sourceTier: 'ORIGINAL', isOriginal: true,
    canonNote: 'Nom, espèce, anatomie et chasse sont entièrement originaux à Yautja: Apex Hunt.', locationIds: ALL_LOCATION_IDS
  },
  {
    id: 'xeno_queen', entryType: 'hunt', category: 'cible', title: 'Reine xénomorphe',
    summary: 'Cible majeure protégée par sa ruche, ses œufs et son sang acide.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', relatedTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'La Reine vient d’Aliens et apparaît aussi dans AVP ; cette mission, son arène et sa récompense sont originales.', sources: ['aliens1986', 'avp2004'], locationIds: ALL_LOCATION_IDS
  },
  {
    id: 'bad_blood', entryType: 'hunt', category: 'cible', title: 'Rival Yautja « Bad Blood »',
    summary: 'Chasseur renégat employé comme duel miroir contre les tactiques du joueur.',
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: 'Le titre Bad Blood vient surtout de l’EU ; ce rival précis est une création du jeu.', sources: ['predatorBadBloodComics'], locationIds: ALL_LOCATION_IDS
  },
  {
    id: 'predalien', entryType: 'hunt', category: 'cible', title: 'Predalien — toit de Gunnison',
    summary: 'Hybride de la branche AVP poursuivi à travers la ville contaminée jusqu’au toit de l’hôpital.',
    sourceTier: 'ORIGINAL', basisTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'Le Predalien et l’épidémie de Gunnison existent dans AVP: Requiem ; la topologie ouverte, les événements, les statistiques et le combat procédural sont une adaptation originale.', sources: ['avpRequiem2007'], locationIds: ['gunnison_outbreak']
  },
  {
    id: 'super_predator', entryType: 'hunt', category: 'cible', title: 'Berserker — Super Predator',
    summary: 'Chef brutal du groupe antagoniste qui exploite la planète-réserve de Predators.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Le personnage et la planète-réserve sont établis à l’écran ; ses valeurs, phases et récompenses sont une adaptation de gameplay Apex Hunt.', sources: ['predators2010'], locationIds: ALL_LOCATION_IDS
  },
  {
    id: 'upgrade_predator', entryType: 'hunt', category: 'cible', title: 'Assassin Predator — brèche Stargazer',
    summary: 'Traque d’un chasseur génétiquement modifié dont la bio-armure et la régénération imposent de détruire ses défenses dans le bon ordre.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'L’Assassin Predator et ses capacités physiques viennent de The Predator ; statistiques, bio-armure segmentée, glandes destructibles, arène et contrat sont une adaptation originale Apex Hunt.',
    assetPolicy: 'Silhouette procédurale et matériaux originaux du jeu ; aucun modèle, texture ou asset officiel du film n’est utilisé.',
    sources: ['thePredator2018', 'assassin2018Gear'], locationIds: ['stargazer_blacksite']
  },
  {
    id: 'grid_alien', entryType: 'hunt', category: 'cible', title: 'Grid Alien — champion de Bouvetøya',
    summary: 'Xénomorphe balafré qui transforme la pyramide mouvante en chasse verticale et corrosive.',
    sourceTier: 'ORIGINAL', basisTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: 'Grid et sa cicatrice quadrillée viennent d’AVP (2004) ; ses phases, faiblesses, trajectoires et récompenses sont une adaptation de gameplay Apex Hunt.',
    assetPolicy: 'Modèle, matériaux et animations procéduraux originaux ; aucun modèle officiel du film.',
    sources: ['avp2004'], locationIds: ['bouvetoya_pyramid']
  },
  {
    id: 'jungle_hunter_1987', entryType: 'hunt', category: 'cible', title: 'Jungle Hunter — Val Verde 1987',
    summary: 'Chasseur original de Val Verde : bio-masque classique, canon à plasma d’épaule unique, acquisition tri-laser et protocole d’autodestruction.',
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: 'Le Jungle Hunter et ses armes iconiques proviennent du film originel Predator (1987) ; ce duel, le timing de visée et le compte à rebours d’autodestruction sont une adaptation de gameplay Apex Hunt.',
    assetPolicy: 'Modèle procédural et textures originales du jeu, inspirés du film ; fidélité visuelle 1:1 non vérifiée.',
    sources: ['predator1987'], locationIds: ['jungle']
  },
  {
    id: 'vydrach_prime', entryType: 'hunt', category: 'cible', title: "Vy'drach — Léviathan Céleste de Yautja Prime",
    summary: "Léviathan ailé mythique vénéré sur Yautja Prime, traqué au combi-stick lors du rite d'initiation suprême.",
    sourceTier: 'ORIGINAL', basisTier: 'CANON_LORE', isOriginal: true,
    canonNote: "Créature interprétée par Apex Hunt à partir d’une référence de catalogue non résolue ; aucune publication primaire vérifiée ne permet d’en confirmer le statut canonique.",
    sources: ['yautjaPrimeLore'], locationIds: ['yautja_prime']
  },
  {
    id: 'rhynth_titan', entryType: 'hunt', category: 'cible', title: 'Rhynth — Béhémoth Titanesque de Ryushi',
    summary: "Herbivore colossal hexapode blindé indigène de Ryushi chassé par Dachande pour éprouver les jeunes guerriers.",
    sourceTier: 'ORIGINAL', basisTier: 'CANON_LORE', isOriginal: true,
    canonNote: "Le Rhynth est la mégafaune native centrale de Aliens vs. Predator: Prey (1994).",
    sources: ['avpPreyOmnibus'], locationIds: ['ryushi_desert']
  },
  {
    id: 'xeno_king', entryType: 'hunt', category: 'cible', title: 'Roi Xénomorphe — Rogue Titan Colossal',
    summary: "Abomination génétique géante issue d'expérimentations clandestines, surpuissant et armé d'une crête trident.",
    sourceTier: 'ORIGINAL', basisTier: 'CANON_LORE', isOriginal: true,
    canonNote: "Le Rogue Alien / King Xenomorph provient du récit Dark Horse Aliens: Rogue (1993).",
    sources: ['aliensRogue1993'], locationIds: ['hive_lv426']
  },
  {
    id: 'engineer_juggernaut', entryType: 'hunt', category: 'cible', title: "Ingénieur Mala'kak — Dernier Architecte de LV-223",
    summary: "Colosse biomécanique de 3,2 m en bio-combinaison Space Jockey armé d'un canon énergétique et d'ampoules de Pathogène Noir.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Dernier Ingénieur de Prometheus (2012) et du combat d'Ahab dans Fire and Stone (2014) ; boss 3D jouable original.",
    sources: ['prometheus2012', 'dh_fire_life_death'], locationIds: ['lv223_juggernaut']
  },
  {
    id: 'newborn_auriga', entryType: 'hunt', category: 'cible', title: 'Newborn — Hybride Apex USM Auriga',
    summary: "Hybride humano-xénomorphe géant à crâne pâle translucide, cage thoracique exposée et cris corrosifs né dans les cuves de l'USM Auriga.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Newborn d'Alien: Resurrection (1997) ; boss 3D jouable original avec parties destructibles.",
    sources: ['aliens1986'], locationIds: ['usm_auriga']
  },
  {
    id: 'falconer_predator', entryType: 'hunt', category: 'cible', title: 'Falconer — Super Predator au Drone Faucon',
    summary: "Super Predator sans canon d'épaule armé d'une lame unique de poignet allongée et assisté en combat par un drone Faucon 3D en orbite.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Falconer de Predators (2010) ; duel d'honneur 3D original avec drone destructible.",
    sources: ['predators2010'], locationIds: ['killer_eras_sanctuary']
  },
  {
    id: 'runner_dragon_fiorina', entryType: 'hunt', category: 'cible', title: 'The Dragon — Runner Xénomorphe Fiorina 161',
    summary: "Xénomorphe quadrupède cuivré issu d'un hôte quadrupède : vélocité extrême, crâne lisse sans tubes dorsaux, crachats acides et queue fouettante.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Dragon / Runner d'Alien³ (1992) ; boss quadrupède 3D original avec dôme et queue destructibles.",
    sources: ['aliens1986'], locationIds: ['fiorina_fury_161']
  },
  {
    id: 'tracker_predator', entryType: 'hunt', category: 'cible', title: 'Tracker — Super Predator & Meute de Hell-Hounds',
    summary: "Super Predator reconnaissable à son bio-masque orné de deux défenses géantes, commandant une meute de Hell-Hounds hérissés d'épines.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Tracker de Predators (2010) ; boss 3D original avec masque à défenses et meute de Hell-Hounds destructibles.",
    sources: ['predators2010'], locationIds: ['game_preserve_planet']
  },
  {
    id: 'big_chap_nostromo', entryType: 'hunt', category: 'cible', title: 'Big Chap — Spécimen Originel USCSS Nostromo',
    summary: "Spécimen biomécanique originel du remorqueur Nostromo : dôme translucide sur crâne humain, quatre grands tubes dorsaux et double mâchoire chromée.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Xénomorphe originel d'Alien (1979) ; boss 3D original avec dôme translucide et tubes dorsaux destructibles.",
    sources: ['alien1979'], locationIds: ['nostromo_derelict_lv426']
  },
  {
    id: 'deacon_necropolis', entryType: 'hunt', category: 'cible', title: 'Le Deacon — Proto-Xénomorphe Apex de Planète 4',
    summary: "Proto-Xénomorphe bleu-ardoise né de l'hybridation du Pathogène Noir : crête conique en mitre, mâchoire protractile pâle et poche mutagène dorsale.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Deacon de Prometheus (2012) ; boss 3D original avec crête en mitre et poche mutagène destructibles.",
    sources: ['prometheus2012', 'alienCovenant2017'], locationIds: ['planet4_necropolis']
  },
  {
    id: 'offspring_romulus', entryType: 'hunt', category: 'cible', title: 'The Offspring — Hybride Composé Z-01 (Station Renaissance)',
    summary: "Titan hybride squelettique né du Composé Z-01 : crâne allongé hybride translucide, plaque sternale vertébrale, longs bras griffus et queue barbelée.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré de The Offspring d'Alien: Romulus (2024) ; boss 3D original avec crâne hybride et plaque sternale destructibles.",
    sources: ['alienRomulus2024'], locationIds: ['renaissance_station_2142']
  },
  {
    id: 'red_queen_genocide', entryType: 'hunt', category: 'cible', title: 'Reine Rouge — Matriarche de la Guerre des Ruches',
    summary: "Matriarche royale carmin rivale de la Guerre des Ruches : immense crête céphalique écarlate, sac dorsal de phéromones royales et queue-harpon titanesque.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspirée de la Reine Rouge d'Aliens: Genocide (1991) ; boss 3D original avec plaque céphalique écarlate et sac de phéromones destructibles.",
    sources: ['avpOriginalComics', 'aliens1986'], locationIds: ['hadleys_hope_colony']
  },
  {
    id: 'queen_mother_supreme', entryType: 'hunt', category: 'cible', title: 'Reine-Mère Suprême — Matriarche de Xenomorph Prime',
    summary: "Matriarche primordiale souveraine de Xenomorph Prime (G-435) : crête céphalique dorée couronnée, colonne dorsale à huit tubes et gelée royale corrosive.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspirée de la Reine-Mère d'Aliens: Earth War / Female War ; boss 3D original avec crête dorée et colonne dorsale destructibles.",
    sources: ['avpOriginalComics', 'aliens1986'], locationIds: ['xenomorph_prime_g435']
  },
  {
    id: 'dachande_broken_tusk', entryType: 'hunt', category: 'cible', title: 'Dachande « Broken Tusk » — Chef de Clan de Ryushi',
    summary: "Chef de clan Yautja légendaire mentor de Machiko Noguchi : bio-masque marqué au sang acide, défense supérieure gauche brisée, canon plasma et Combi-Stick cérémoniel.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Dachande « Broken Tusk » d'Aliens vs. Predator: Prey (1990) ; boss 3D original avec bio-masque marqué et canon plasma destructibles.",
    sources: ['avpOriginalComics', 'avpPreyOmnibus'], locationIds: ['ryushi_desert']
  },
  {
    id: 'specimen_6_bg386', entryType: 'hunt', category: 'cible', title: 'Spécimen 6 (« Six ») — Xénomorphe Alpha de BG-386',
    summary: "Xénomorphe Alpha marqué au laser du chiffre « 6 » : dôme frontal scarifié, tubes dorsaux royaux en gestation et vélocité de prédateur suprême.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré du Spécimen 6 d'Aliens vs. Predator (2010) ; boss 3D original avec dôme marqué « 6 » et tubes royaux destructibles.",
    sources: ['avp2004', 'avpOriginalComics'], locationIds: ['bg386_freyas_prospect']
  },
  {
    id: 'scarface_neonopolis', entryType: 'hunt', category: 'cible', title: 'Scarface — Proscrit du Clan Dark Blade (Neonopolis)',
    summary: "Chasseur borgne balafré du Clan Dark Blade exilé 100 ans : bio-masque daktari à viseur plasma, canon d'épaule et glaive cérémoniel Maul à double lame.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Scarface dans Predator: Concrete Jungle (2005) ; boss 3D original avec masque Dark Blade et canon d'épaule destructibles.",
    sources: ['predator2', 'avpOriginalComics'], locationIds: ['neonopolis_2030']
  },
  {
    id: 'warlord_grendel_kok', entryType: 'hunt', category: 'cible', title: 'Warlord Grendel — Seigneur de Guerre des Ères (Killer of Killers)',
    summary: "Colosse souverain de l'arène des Ères : couronne de guerre cornue destructible, canon plasma lourd à double chambre et grande hache-hallebarde énergétique.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Seigneur de Guerre Grendel dans Predator: Killer of Killers (2025) ; boss 3D original avec couronne cornue et canon lourd destructibles.",
    sources: ['killerOfKillers'], locationIds: ['killer_eras_sanctuary', 'siberia_cold_war_1991']
  },
  {
    id: 'ahab_elder_lv223', entryType: 'hunt', category: 'cible', title: "Ahab — Ancien Chasseur d'Ingénieurs (LV-223 / Katanga)",
    summary: "Vétéran Ancien borgne balafré célèbre pour sa traque des Ingénieurs sur LV-223 : bio-masque balafré destructible, fusil biomécanique d'Ingénieur détourné et harpon à géant.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré d'Ahab dans Fire and Stone / Life and Death ; boss 3D original avec bio-masque balafré et fusil d'Ingénieur destructibles.",
    sources: ['dh_fire_life_death', 'avpOriginalComics'], locationIds: ['katanga_refinery_lv895', 'lv223_juggernaut']
  },
  {
    id: 'kaail_alpha_predator', entryType: 'hunt', category: 'cible', title: "Kaail — L'Alpha Predator Originel (Insurrection Hish-Qu-Ten)",
    summary: "Premier Yautja libérateur vêtu d'os et de carapace d'insectoïde Amengi : heaume-crâne osseux destructible, grande faucille d'os d'insurrection et carapace dorsale.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de Kaail l'Alpha Predator (Hunting Grounds / NECA 100e) ; boss 3D original avec heaume Amengi et grande faucille d'os destructibles.",
    sources: ['avpOriginalComics', 'yautjaPrimeLore'], locationIds: ['lv1201_forward_pods', 'yautja_prime']
  },
  {
    id: 'cleopatra_predator', entryType: 'hunt', category: 'cible', title: 'Cleopatra Predator — Reine Chasseresse du Nil Antique',
    summary: "Souveraine Yautja parée d'or cérémoniel et de lapis-lazuli : bio-masque pharaonique à uræus destructible, canon plasma solaire et Khopesh énergétique recourbé.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspirée de Cleopatra Predator (Hunting Grounds) ; boss 3D original avec bio-masque pharaonique et canon plasma solaire destructibles.",
    sources: ['avpOriginalComics', 'predator2'], locationIds: ['lethe_port_hills', 'ryushi_desert']
  },
  {
    id: 'scar_young_blood', entryType: 'hunt', category: 'cible', title: 'Scar Predator — Jeune Sang Initié de Bouvetøya (AVP 2004)',
    summary: "Vétéran du Rite du Sang d'AVP (2004) : bio-masque argenté marqué au sang acide destructible, canon plasma rituel, shuriken cérémoniel 6 lames et Combi-Stick.",
    sourceTier: 'ORIGINAL', basisTier: 'AVP_SCREEN', isOriginal: true,
    canonNote: "Inspiré de Scar dans Alien vs. Predator (2004) ; boss 3D original avec bio-masque marqué et canon plasma rituel destructibles.",
    sources: ['avp2004'], locationIds: ['gateway_station_2179', 'bouvetoya_pyramid']
  },
  {
    id: 'palatine_royal_guard', entryType: 'hunt', category: 'cible', title: 'Garde Palatin — Élite de la Garde Rapprochée Royale (LV-742)',
    summary: "Colosse Xénomorphe blindé de la garde impériale : crête couronnée pourpre destructible, cuirasse chitineuse thoracique, queue-lance barbelée et acide royal.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré du Garde Palatin d'Aliens versus Predator: Extinction (2003) ; boss 3D original avec crête couronnée et cuirasse royale destructibles.",
    sources: ['avpOriginalComics', 'aliens1986'], locationIds: ['lv742_ancients_shrine', 'xenomorph_prime_g435']
  },
  {
    id: 'enforcer_predator_council', entryType: 'hunt', category: 'cible', title: 'Exécuteur Légiste — Justicier du Grand Conseil Yautja (Bad Blood)',
    summary: "Justicier impitoyable traqueur de renégats : bio-masque judiciaire chromé à croix de visée destructible, double canon plasma d'exécution et grande épée de jugement.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré de l'Enforcer Predator de Predator: Bad Blood (1993) ; boss 3D original avec bio-masque judiciaire et double canon destructibles.",
    sources: ['predatorBadBloodComics'], locationIds: ['charon_station_1993', 'yautja_prime']
  },
  {
    id: 'big_mama_matriarch', entryType: 'hunt', category: 'cible', title: 'Big Mama — Matriarche Yautja Proscrite (Deadliest of the Species)',
    summary: "Légendaire matriarche guerrière en armure blanche et bronze : bio-masque royal à crête d'os destructible, canon plasma de siège et grande lance cérémonielle.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspirée de Big Mama dans AVP: Deadliest of the Species (1993) ; boss 3D original avec bio-masque royal et canon de siège destructibles.",
    sources: ['avpOriginalComics'], locationIds: ['innominata_labyrinth_1993', 'ryushi_desert']
  },
  {
    id: 'ravager_elite_blade', entryType: 'hunt', category: 'cible', title: 'Xénomorphe Ravager — Fléau à Lames (Extinction / Colonial Marines)',
    summary: "Caste d'assaut lourde armée de doubles faux-lames chitineuses : crête dentelée et faux-lames destructibles, assauts tourbillonnants acides.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré du Xénomorphe Ravager (AVP: Extinction 2003 & Colonial Marines) ; boss 3D original avec crête et doubles faux-lames destructibles.",
    sources: ['avpOriginalComics', 'aliens1986'], locationIds: ['pine_ridge_desert_1991', 'lv742_ancients_shrine']
  },
  {
    id: 'monica_red_queen_895', entryType: 'hunt', category: 'cible', title: 'Monica — Reine Rouge Évoluée de LV-895 (Katanga)',
    summary: "Reine Xénomorphe mutée au Pathogène Noir de la raffinerie Katanga : couronne cramoisie fissurée et sac dorsal pathogène destructibles.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspirée de Monica (Aliens: Fireteam Elite 2021) ; boss 3D original avec couronne mutagène et sac de pathogène destructibles.",
    sources: ['aliens1986', 'avpOriginalComics'], locationIds: ['pine_barrens_1993', 'katanga_refinery_lv895']
  },
  {
    id: 'praetorian_royal_guard', entryType: 'hunt', category: 'cible', title: 'Prétorien — Garde Royale Blindée (AVP 2010)',
    summary: "Caste d'élite gardienne de la Reine Xénomorphe : crête frontale royale d'obsidienne destructible, carapace dorsale blindée et ondes de choc acides.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré du Prétorien Garde Royale (Aliens vs. Predator 2010) ; boss 3D original avec crête royale et carapace blindée destructibles.",
    sources: ['avpOriginalComics', 'aliens1986'], locationIds: ['mount_fuji_1993', 'bg386_freyas_prospect']
  },
  {
    id: 'gargantua_titan_warlord', entryType: 'hunt', category: 'cible', title: 'Gargantua — Seigneur de Guerre Yautja Titan Berserker',
    summary: "Colosse Yautja génétiquement augmenté de 5,5 m : bio-masque de siège destructible, batterie plasma dorsale surchargée et hache de guerre géante.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré du Seigneur de Guerre Titan Berserker (The Predator: Hunters and Hunted 2018) ; boss 3D original avec masque de siège et batterie plasma destructibles.",
    sources: ['thePredator2018', 'comicsDarkHorse1989'], locationIds: ['yellowstone_geysers_1999', 'yautja_prime']
  },
  {
    id: 'trilobite_behemoth', entryType: 'hunt', category: 'cible', title: 'Trilobite — Céphalopode Adulte Béhémoth (Prometheus 2012)',
    summary: "Abomination tentaculaire de 12 m engendrée par le Pathogène Noir : sept membres articulés, couronne buccale rétractile et poche pathogène destructibles.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Trilobite Adulte de Prometheus (2012) ; boss 3D original avec couronne buccale à crochets et poche pathogène destructibles.",
    sources: ['prometheus2012'], locationIds: ['whitechapel_london_1896', 'lv223_juggernaut']
  },
  {
    id: 'hish_qu_ten_ancient', entryType: 'hunt', category: 'cible', title: 'Hish-qu-Ten Ancient — Guerrier Primordial (Forever Midnight)',
    summary: "Chasseur pré-clanique de 3,2 m gouverné par la glande-kill : masque d'os archaïque à cornes, réacteur dorsal solaire et doubles lances en bronze.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré des Hish-qu-Ten (Predator: Forever Midnight 2006) ; boss 3D original avec masque d'os et réacteur solaire destructibles.",
    sources: ['comicsDarkHorse1989', 'predator2'], locationIds: ['alaska_primal_1997', 'yautja_prime']
  },
  {
    id: 'xeno_red_king_charon', entryType: 'hunt', category: 'cible', title: 'Roi Xénomorphe Rouge de Charon (Aliens: Rogue 1993)',
    summary: "Colosse bio-modifié carmin de 8,8 m : couronne royale écarlate à pointes, carapace thoracique génétique destructible et jets d'acide bouillant.",
    sourceTier: 'ORIGINAL', basisTier: 'LICENSED_EU', isOriginal: true,
    canonNote: "Inspiré du Roi Xénomorphe Rouge d'Aliens: Rogue (1993) ; boss 3D original avec couronne écarlate et carapace carmin destructibles.",
    sources: ['avpOriginalComics', 'aliens1986'], locationIds: ['guinea_pirate_cove_1718', 'charon_station_1993']
  },
  {
    id: 'neomorph_alpha_stalker', entryType: 'hunt', category: 'cible', title: 'Néomorphe Adulte Alpha (Alien: Covenant 2017)',
    summary: "Prédateur albinos translucide de 3,0 m né des spores noires : crâne translucide, épines dorsales rasoir destructibles et bonds fulgurants.",
    sourceTier: 'ORIGINAL', basisTier: 'SCREEN', isOriginal: true,
    canonNote: "Inspiré du Néomorphe Adulte d'Alien: Covenant (2017) ; boss 3D original avec crâne albinos et épines dorsales destructibles.",
    sources: ['alienCovenant2017'], locationIds: ['cold_forge_rb323_2179', 'planet4_necropolis']
  },
]);

export const ALIEN_BASE_ARCHIVE_ENTRIES = Object.freeze(getAlienBaseArchiveCodexEntries());
export const ALIEN_BASE_RESEARCH_ARCHIVE_ENTRIES = Object.freeze(getAlienRegistryResearchCodexEntries());
export const ALL_LORE_ENTRIES = Object.freeze([...LORE_CODEX_ENTRIES, ...HUNT_LOCATIONS, ...CURRENT_HUNTS, ...ALIEN_BASE_ARCHIVE_ENTRIES, ...ALIEN_BASE_RESEARCH_ARCHIVE_ENTRIES]);
export const getLoreSourceTier = (tierId) => LORE_SOURCE_TIERS[tierId] ?? null;
export const getLoreEntryById = (id) => ALL_LORE_ENTRIES.find((entry) => entry.id === id) ?? null;
export const getLoreEntriesByCategory = (category) => ALL_LORE_ENTRIES.filter((entry) => entry.category === category);

export default Object.freeze({
  sourceTiers: LORE_SOURCE_TIERS,
  sources: LORE_SOURCES,
  codex: LORE_CODEX_ENTRIES,
  locations: HUNT_LOCATIONS,
  hunts: CURRENT_HUNTS,
  alienBaseArchives: ALIEN_BASE_ARCHIVE_ENTRIES,
  alienBaseResearchArchives: ALIEN_BASE_RESEARCH_ARCHIVE_ENTRIES
});

export function getLoreEntryUniverse(entry) {
  if (entry?.universe) return entry.universe;
  const id = String(entry?.id || '').toLowerCase();
  const title = String(entry?.title || '').toLowerCase();
  if (id.includes('avp') || id.includes('bouvetoya') || id.includes('cleaner') || title.includes('bouvetøya') || title.includes('avp') || title.includes('ryushi')) return 'AVP';
  if (entry?.category === 'xenomorphes' || title.includes('alien') || title.includes('romulus') || title.includes('fiorina') || title.includes('ingénieur') || title.includes('uscm') || title.includes('synthétique') || title.includes('pathogène') || title.includes('ordre spécial')) return 'ALIEN';
  return 'PREDATOR';
}


const LORE_SOURCE_TITLE_ALIASES = Object.freeze({
  dark_horse_comics: 'Dark Horse Comics — Canon Étendu',
  predator1_1987: 'Predator (1987)',
  predator2_1990: 'Predator 2 (1990)',
  aliens_1986: 'Aliens (1986)',
  alien_1979: 'Alien (1979)',
  alien_resurrection_1997: 'Alien: Resurrection (1997)',
  alien_isolation_2014: 'Alien: Isolation (2014)',
  predatorLore: 'Archives Canoniques Yautja',
  alienTechManual: 'Aliens: Colonial Marines Technical Manual',
  uscmTechnicalManual: 'USCM Technical Manual',
  predatorHuntingGrounds: 'Predator: Hunting Grounds (2020)',
  predatorHuntingGroundsLore: 'Predator: Hunting Grounds — Enregistrements OWLF',
  avpDeadliestOfTheSpecies1993: 'Aliens vs. Predator: Deadliest of the Species (1993)',
  avpPrey1994: 'Aliens vs. Predator: Prey (1994)',
  avpWar1995: 'Aliens vs. Predator: War (1995)',
  avpExtinction2003: 'Aliens vs. Predator: Extinction (2003)',
  avpThreeWorldWar2010: 'Aliens vs. Predator: Three World War (2010)',
  predator1718: 'Predator: 1718 (1996)',
  predatorPrimal1997: 'Predator: Primal (1997)',
  predatorXenogenesis1999: 'Predator: Xenogenesis (1999)',
  predatorBloodFeud1993: 'Predator: Blood Feud (1993)',
  predatorStrangeRoux1916: 'Predator: Strange Roux (1996)',
  predatorHellHotWater1997: 'Predator: Hell & Hot Water (1997)',
  predatorInvictusLore: 'Predator: Invictus (Archives Gladiateur)',
  predatorEyesOfTheDemon2022: 'Predator: Eyes of the Demon (Titan Books 2022)',
  predatorStalkingShadows2020: 'Predator: Stalking Shadows (Titan Books 2020)',
  predatorHellComeAWalkin1998: "Predator: Hell Come a Walkin' (Dark Horse 1998)",
  predatorDayOfTheHunter2022: 'Predator: Day of the Hunter (Marvel 2022)',
  predatorThePreserve2023: 'Predator: The Preserve (Marvel 2023)',
  predatorRiteOfPassage1992: 'Predator: Rite of Passage (Dark Horse 1992)',
  aliensApocalypse1999: 'Aliens: Apocalypse — The Destroying Angels (Dark Horse 1999)',
  alienRogueIncursion2024: 'Alien: Rogue Incursion (Survios 2024)',
  alienIcarus2022: 'Alien: Icarus (Marvel 2022)',
  aliensAlchemy1997: 'Aliens: Alchemy (Dark Horse 1997)',
  alienUncivilWar2024: 'Alien: Uncivil War (Titan Books 2024)',
  avpJaguar1994: 'Alien vs. Predator (Atari Jaguar / Rebellion 1994)',
  avpArmageddon2017: 'Alien vs. Predator: Armageddon (Titan Books 2017)',
  avpEvolution2013: 'AVP: Evolution (2013)',
  predatorIfItBleeds2017: 'Predator: If It Bleeds (Titan Books 2017)',
  tarzanVsPredator1996: "Tarzan vs. Predator: At the Earth's Core (1996)",
  aliensDefianceComics: 'Aliens: Defiance (2016)',
  aliensResistance: 'Aliens: Resistance (2019)',
  aliensNightmareAsylum1989: 'Aliens: Nightmare Asylum (1989)',
  aliensBerserker1995: 'Aliens: Berserker (1995)',
  aliensStronghold1994: 'Aliens: Stronghold (1994)',
  aliensPig1997: 'Aliens: Pig (1997)',
  aliensPurge1997: 'Aliens: Purge (1997)',
  aliensDustToDust2018: 'Aliens: Dust to Dust (2018)',
  alienIntoCharybdis2021: 'Alien: Into Charybdis (Titan Books 2021)',
  aliensVasquez2022: 'Aliens: Vasquez (Titan Books 2022)',
  alienBloodlines2021: 'Alien: Bloodlines (Marvel 2021)',
  aliensBugHunt2017: 'Aliens: Bug Hunt (Titan Books 2017)',
  avpHuntersPlanet1994: "Aliens vs. Predator: Hunter's Planet (1994)",
  avpThickerThanBlood2019: 'Aliens vs. Predator: Thicker Than Blood (2019)',
  avpCivilisedBeasts2008: 'Aliens vs. Predator: Civilised Beasts (2008)',
  yautjaPrimeLore: 'Archives Yautja Prime',
  aliensRogue1993: 'Aliens: Rogue (1993)',
});

export function formatLoreSourceTitle(sourceId) {
  if (!sourceId) return 'Archive Canonique';
  if (LORE_SOURCES[sourceId]?.title) return LORE_SOURCES[sourceId].title;
  if (LORE_SOURCE_TITLE_ALIASES[sourceId]) return LORE_SOURCE_TITLE_ALIASES[sourceId];
  return String(sourceId)
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([a-zA-Z])(\d{4})/g, '$1 ($2)')
    .replace(/^./, (c) => c.toUpperCase());
}
