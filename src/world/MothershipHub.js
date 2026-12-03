import * as THREE from 'three';
import { HUNT_DEFINITIONS } from '../data/GameConfig.js';
import { applySurfaceDetail } from '../utils/surfaceDetail.js';
import { createHubInstrumentTexture, createHubPanelGeometry } from '../utils/hubSurfaceDetail.js';
import { audioSynth } from '../AudioSynthesizer.js';
import {
  createAvpDropPodHullGeometry,
  createCleanerBioCanisterGeometry,
  createCleanerBioLabSlabGeometry,
  createCryoSarcophagusGeometry,
  createCryoStasisWindowGeometry,
  createForgeCollimatorArmGeometry,
  createPilotCommandThroneGeometry,
  createPressureDoorLeafGeometry,
  createArmoryLoadoutLockerGeometry,
  createBridgeStarMapProjectorGeometry,
  createIrisAirlockPetalGeometry,
  createIrisAirlockRingGeometry,
  createMolecularForgeStationGeometry,
  createPlasmaReactorCoreGeometry,
  createYautjaGunshipGeometry,
  createYautjaMunitionCrateGeometry,
  createYautjaScoutShipGeometry,
  createYautjaTacticalConsoleGeometry,
} from './ShipCanonModels.js';
import { ShipNavigation } from './ShipNavigation.js';
import { attachShipInteriorDetail } from './ShipInteriorDetail.js';
import { attachShipEquipmentDisplays } from './ShipEquipmentDisplays.js';
import { WORLD_UNITS_PER_METER } from '../utils/worldScale.js';

const HUB_ZONES = Object.freeze({
  VAULT: 'trophy-vault',
  MISSIONS: 'mission-nexus',
  FORGE: 'armory-forge',
  HANGAR: 'vehicle-hangar',
  UTILITIES: 'ship-utilities',
  APEX_CONTRACTS: 'apex-contract-wing',
  TROPHY_SANCTUARY: 'trophy-sanctuary-wing',
});

const MAIN_NEXUS_CONTRACT_LIMIT = 32;
const MAIN_VAULT_TROPHY_LIMIT = 32;

const SIGNAL_COLORS = Object.freeze({
  vault: 0x9d5cff,
  forge: 0xff9b24,
  hangar: 0x20d8ff,
  navigation: 0x69f7d0,
});

const SHIP_COMPARTMENTS = Object.freeze([
  Object.freeze({
    id: 'bridge-cockpit',
    label: 'Pont de commandement et cockpit stellaire',
    deck: 'command',
    bounds: Object.freeze({ minX: -25, maxX: 25, minZ: -84, maxZ: -52 }),
    inspiration: 'architecture organique, cockpit et hologrammes de navigation',
  }),
  Object.freeze({
    id: HUB_ZONES.APEX_CONTRACTS,
    label: 'Aile tactique des contrats d’élite',
    deck: 'fore-port',
    bounds: Object.freeze({ minX: -66, maxX: -25, minZ: -84, maxZ: -52 }),
    inspiration: 'salle dédiée aux contrats d’élite étendus (#33+) avec streaming de compartiment',
  }),
  Object.freeze({
    id: HUB_ZONES.TROPHY_SANCTUARY,
    label: 'Sanctuaire des trophées d’élite',
    deck: 'fore-starboard',
    bounds: Object.freeze({ minX: 25, maxX: 66, minZ: -84, maxZ: -52 }),
    inspiration: 'galerie dédiée aux crânes et reliques d’élite (#33+) avec streaming de compartiment',
  }),
  Object.freeze({
    id: HUB_ZONES.VAULT,
    label: 'Galerie cérémonielle des trophées',
    deck: 'ritual',
    bounds: Object.freeze({ minX: -35, maxX: 35, minZ: -38, maxZ: -16.4 }),
    inspiration: 'chambre des trophées et archives de chasse',
  }),
  Object.freeze({
    id: HUB_ZONES.MISSIONS,
    label: 'Nexus des contrats de chasse',
    deck: 'ritual',
    bounds: Object.freeze({ minX: -35, maxX: 35, minZ: -16.4, maxZ: 34 }),
    inspiration: 'hologrammes de briefing et glyphes de clan',
  }),
  Object.freeze({
    id: HUB_ZONES.FORGE,
    label: 'Armurerie et forge moléculaire',
    deck: 'starboard',
    bounds: Object.freeze({ minX: 36, maxX: 66, minZ: -7, maxZ: 40 }),
    inspiration: 'râteliers biomécaniques et atelier de terrain',
  }),
  Object.freeze({
    id: 'cryo-gallery',
    label: 'Galerie de cryostase des chasseurs',
    deck: 'port',
    bounds: Object.freeze({ minX: -66, maxX: -36, minZ: -52, maxZ: -7 }),
    inspiration: 'alcôves de sommeil et trappes cryogéniques',
  }),
  Object.freeze({
    id: 'escape-pod-bay',
    label: 'Baie des pods d’évacuation et de traque',
    deck: 'port',
    bounds: Object.freeze({ minX: -66, maxX: -36, minZ: -7, maxZ: 40 }),
    inspiration: 'capsules individuelles enchâssées dans la coque',
  }),
  Object.freeze({
    id: 'cleaner-medbay',
    label: 'Medbay et laboratoire Cleaner',
    deck: 'starboard',
    bounds: Object.freeze({ minX: 36, maxX: 66, minZ: -52, maxZ: -7 }),
    inspiration: 'équipement de confinement et neutralisation biologique',
  }),
  Object.freeze({
    id: HUB_ZONES.HANGAR,
    label: 'Grand hangar des appareils de chasse',
    deck: 'aft-port',
    bounds: Object.freeze({ minX: -66, maxX: -15, minZ: 40, maxZ: 86 }),
    inspiration: 'vaisseau éclaireur, navette et berceaux de pods',
  }),
  Object.freeze({
    id: 'engine-core',
    label: 'Noyau énergétique et moteurs',
    deck: 'aft-starboard',
    bounds: Object.freeze({ minX: 15, maxX: 66, minZ: 40, maxZ: 86 }),
    inspiration: 'réacteur annulaire et conduites de propulsion',
  }),
  Object.freeze({
    id: 'rear-airlock',
    label: 'Sas arrière pressurisé',
    deck: 'aft',
    bounds: Object.freeze({ minX: -15, maxX: 15, minZ: 40, maxZ: 82 }),
    inspiration: 'sas arrière et écoutille circulaire',
  }),
  Object.freeze({
    id: 'spine-corridor',
    label: 'Épine dorsale et coursives de circulation',
    deck: 'transit',
    bounds: Object.freeze({ minX: -9, maxX: 9, minZ: -82, maxZ: 82 }),
    inspiration: 'coursives fluides, nervures et pont ajouré',
  }),
]);

const PRESSURE_DOORS = Object.freeze([
  ['bridge-spine-gate', 'bridge-cockpit', 'spine-corridor', 0, -52, 'x', 12],
  ['apex-wing-bridge-gate', HUB_ZONES.APEX_CONTRACTS, 'bridge-cockpit', -25, -66, 'z', 10],
  ['sanctuary-bridge-gate', HUB_ZONES.TROPHY_SANCTUARY, 'bridge-cockpit', 25, -66, 'z', 10],
  ['vault-port-gate', HUB_ZONES.VAULT, 'spine-corridor', 0, -33, 'x', 14],
  ['vault-starboard-gate', HUB_ZONES.VAULT, 'spine-corridor', 0, -16.4, 'x', 14],
  ['mission-spine-gate', HUB_ZONES.MISSIONS, 'spine-corridor', 0, 34, 'x', 12],
  ['cryo-spine-gate', 'cryo-gallery', 'spine-corridor', -36, -22, 'z', 10],
  ['cleaner-spine-gate', 'cleaner-medbay', 'spine-corridor', 36, -22, 'z', 10],
  ['pods-spine-gate', 'escape-pod-bay', 'spine-corridor', -36, 12, 'z', 10],
  ['forge-spine-gate', HUB_ZONES.FORGE, 'spine-corridor', 36, 12, 'z', 10],
  ['hangar-spine-gate', HUB_ZONES.HANGAR, 'spine-corridor', -25, 40, 'x', 12],
  ['core-spine-gate', 'engine-core', 'spine-corridor', 25, 40, 'x', 12],
  ['hangar-airlock-gate', HUB_ZONES.HANGAR, 'rear-airlock', -15, 60, 'z', 10],
  ['core-airlock-gate', 'engine-core', 'rear-airlock', 15, 60, 'z', 10],
  ['rear-pressure-hatch', 'rear-airlock', 'spine-corridor', 0, 82, 'x', 10],
].map(([id, from, to, x, z, axis, width]) => Object.freeze({
  id,
  from,
  to,
  position: Object.freeze({ x, y: 0, z }),
  axis,
  width,
  clearance: 10.2,
  state: id === 'rear-pressure-hatch' ? 'sealed' : 'open',
  accessLabel: id === 'rear-pressure-hatch' ? 'Écoutille extérieure scellée · atmosphère protégée' : 'Circulation du clan autorisée',
})));

const BULKHEAD_SEGMENTS = Object.freeze([
  // Cloison avant étanche (Z = -52) : coque [-69] -> jambage [-6] et jambage [+6] -> coque [+69]
  ['forward-bulkhead-port', -37.5, -52, 31.5, 0.6],
  ['forward-bulkhead-starboard', 37.5, -52, 31.5, 0.6],
  // Cloisons longitudinales avant encadrant le pont (X = ±25) : Z ∈ [-86.5,-71] et [-61,-52] (portes Z ∈ [-71,-61])
  ['apex-wing-bridge-bulkhead-fore', -25, -78.75, 0.6, 7.75],
  ['apex-wing-bridge-bulkhead-aft', -25, -56.5, 0.6, 4.5],
  ['sanctuary-bridge-bulkhead-fore', 25, -78.75, 0.6, 7.75],
  ['sanctuary-bridge-bulkhead-aft', 25, -56.5, 0.6, 4.5],
  // Cloison sud de la galerie des trophées (Z = -16.4) : mur [-36] -> jambage [-7] et [+7] -> [+36]
  ['vault-south-bulkhead-port', -21.5, -16.4, 14.5, 0.6],
  ['vault-south-bulkhead-starboard', 21.5, -16.4, 14.5, 0.6],
  // Cloison sud du Nexus des contrats (Z = +34) : mur [-36] -> jambage [-6] et [+6] -> [+36]
  ['nexus-aft-bulkhead-port', -21, 34, 15, 0.6],
  ['nexus-aft-bulkhead-starboard', 21, 34, 15, 0.6],
  // Cloisons longitudinales bâbord (X = -36) : Z ∈ [-52,-27], [-17,+7], [+17,+40]
  ['port-bulkhead-forward', -36, -39.5, 0.6, 12.5],
  ['port-bulkhead-mid', -36, -5, 0.6, 12],
  ['port-bulkhead-aft', -36, 28.5, 0.6, 11.5],
  // Cloisons longitudinales tribord (X = +36) : Z ∈ [-52,-27], [-17,+7], [+17,+40]
  ['starboard-bulkhead-forward', 36, -39.5, 0.6, 12.5],
  ['starboard-bulkhead-mid', 36, -5, 0.6, 12],
  ['starboard-bulkhead-aft', 36, 28.5, 0.6, 11.5],
  // Séparations inter-compartiments ailes bâbord/tribord (Z = -7) : Cryo/Pods & Medbay/Forge
  ['port-wing-divider', -52.5, -7, 16.5, 0.6],
  ['starboard-wing-divider', 52.5, -7, 16.5, 0.6],
  // Cloison arrière (Z = +40) : coque [-69] -> [-31], [-19] -> [-15], [+15] -> [+19], [+31] -> [+69]
  ['aft-bulkhead-port', -50, 40, 19, 0.6],
  ['aft-bulkhead-port-inner', -17, 40, 2, 0.6],
  ['aft-bulkhead-starboard-inner', 17, 40, 2, 0.6],
  ['aft-bulkhead-starboard', 50, 40, 19, 0.6],
  // Cloisons diviseurs arrière (X = ±15) : Z ∈ [40,55] et [65,92] (encadrent portes Z ∈ [55,65])
  ['aft-divider-forward', -15, 47.5, 0.6, 7.5],
  ['aft-divider-rear', -15, 78.5, 0.6, 13.5],
  ['aft-starboard-divider-forward', 15, 47.5, 0.6, 7.5],
  ['aft-starboard-divider-rear', 15, 78.5, 0.6, 13.5],
  // Cloison de confinement du sas arrière scellé (Z = +82) : [-15,-5] et [+5,+15]
  ['airlock-rear-bulkhead-port', -10, 82, 5, 0.6],
  ['airlock-rear-bulkhead-starboard', 10, 82, 5, 0.6],
].map(([id, x, z, halfWidth, halfDepth]) => Object.freeze({ id, type: 'box', x, z, halfWidth, halfDepth })));

const PERCH_POINTS = Object.freeze([
  ['perch-bridge-port', -21, 6.8, -74, 'bridge-cockpit'],
  ['perch-bridge-starboard', 21, 6.8, -74, 'bridge-cockpit'],
  ['perch-cryo', -59, 6.2, -28, 'cryo-gallery'],
  ['perch-cleaner', 59, 6.2, -28, 'cleaner-medbay'],
  ['perch-pods', -59, 6.2, 18, 'escape-pod-bay'],
  ['perch-forge', 59, 6.2, 18, HUB_ZONES.FORGE],
  ['perch-hangar-fore', -55, 7.2, 50, HUB_ZONES.HANGAR],
  ['perch-hangar-aft', -55, 7.2, 70, HUB_ZONES.HANGAR],
  ['perch-core-fore', 55, 7.2, 50, 'engine-core'],
  ['perch-core-aft', 55, 7.2, 70, 'engine-core'],
].map(([id, x, y, z, zone]) => Object.freeze({ id, x, y, z, zone, radius: 1.45 })));

const HANGAR_EXTENSION_CRAFT = Object.freeze([
  Object.freeze({ id: 'hangar-heavy-scout', x: -55, z: 73, radius: 4.4 }),
  Object.freeze({ id: 'hangar-clan-shuttle', x: -30, z: 73, radius: 4.6 }),
  Object.freeze({ id: 'hangar-drop-ship', x: -26, z: 53, radius: 4.8 }),
]);

const SERVICE_CONSOLE_LAYOUT = Object.freeze([
  { stationId: HUB_ZONES.MISSIONS, id: 'nexus-briefing-console', x: 0, z: -8.8, yaw: 0 },
  { stationId: HUB_ZONES.VAULT, id: 'vault-archive-console', x: -22, z: -26, yaw: Math.PI / 2 },
  { stationId: 'bridge-navigation', id: 'bridge-navigation-console', x: 0, z: -62.3, yaw: 0 },
  { stationId: 'apex-wing-control', id: 'apex-wing-command-console', x: -35, z: -55.8, yaw: Math.PI },
  { stationId: 'sanctuary-archive-control', id: 'sanctuary-archive-console', x: 35, z: -55.8, yaw: Math.PI },
  { stationId: 'cryo-control', id: 'cryo-service-console', x: -50.5, z: -26.8, yaw: 0 },
  { stationId: 'escape-pod-control', id: 'pod-flight-console', x: -50.5, z: 10.2, yaw: 0 },
  { stationId: 'cleaner-lab-control', id: 'cleaner-medical-console', x: 49, z: -20.9, yaw: 0 },
  { stationId: 'engine-core-control', id: 'reactor-diagnostic-console', x: 31.8, z: 56.2, yaw: 0 },
  { stationId: 'rear-airlock-control', id: 'airlock-pressure-console', x: 5.5, z: 76.8, yaw: Math.PI },
].map(entry => Object.freeze(entry)));

function getMissionStationPosition(index, count) {
  if (index >= MAIN_NEXUS_CONTRACT_LIMIT) {
    const wingIndex = index - MAIN_NEXUS_CONTRACT_LIMIT;
    const wingCount = Math.max(1, count - MAIN_NEXUS_CONTRACT_LIMIT);
    if (wingIndex < 12) {
      const northSlots = Math.min(12, wingCount);
      const step = northSlots <= 6 ? 5.2 : Math.max(2.65, 31 / Math.max(1, northSlots - 1));
      const span = step * Math.max(0, northSlots - 1);
      const startX = -45.5 - span * 0.5;
      const x = startX + wingIndex * step;
      return {
        x,
        z: -80,
        rotation: 0,
        approachX: x,
        approachZ: -76.1,
        zoneId: HUB_ZONES.APEX_CONTRACTS,
      };
    }
    if (wingIndex < 18) {
      const westIdx = wingIndex - 12;
      const z = -74 + westIdx * 3.1;
      return {
        x: -61.5,
        z,
        rotation: Math.PI / 2,
        approachX: -57.6,
        approachZ: z,
        zoneId: HUB_ZONES.APEX_CONTRACTS,
      };
    }
    const southIdx = wingIndex - 18;
    const x = -43 + southIdx * 2.8;
    return {
      x,
      z: -57.5,
      rotation: Math.PI,
      approachX: x,
      approachZ: -61.4,
      zoneId: HUB_ZONES.APEX_CONTRACTS,
    };
  }
  const nexusCount = Math.min(count, MAIN_NEXUS_CONTRACT_LIMIT);
  const leftCount = Math.ceil(nexusCount / 2);
  const isLeft = index < leftCount;
  const sideIndex = isLeft ? index : index - leftCount;
  const sideCount = isLeft ? leftCount : Math.max(1, nexusCount - leftCount);
  const northCount = sideCount >= 17 ? 9 : sideCount >= 15 ? 8 : sideCount >= 13 ? 7 : sideCount >= 11 ? 6 : Math.min(5, sideCount);
  const southCount = Math.max(1, sideCount - northCount);
  const northStart = northCount >= 7 ? -13.5 : northCount >= 6 ? -13.7 : -13.1;
  const northStep = northCount >= 9 ? 2.3 : northCount >= 8 ? 2.6 : northCount >= 7 ? 3.0 : northCount >= 6 ? 3.62 : 4.35;
  const southStep = southCount >= 9 ? 1.75 : southCount >= 8 ? 1.98 : southCount >= 7 ? 2.3 : southCount >= 6 ? 2.68 : southCount >= 5 ? 3.25 : 4.05;
  const southStart = southCount >= 9 ? 17.5 : southCount >= 8 ? 17.7 : southCount >= 7 ? 17.6 : southCount >= 6 ? 17.8 : southCount >= 5 ? 18.3 : 19.1;
  const z = sideIndex < northCount
    ? northStart + sideIndex * northStep
    : southStart + (sideIndex - northCount) * southStep;
  return {
    x: isLeft ? -24 : 24,
    // Préserve le couloir transversal Z ∈ [7, 17] devant les portes Pods et Forge
    // et maintient les 32 piédestaux du Nexus largement espacés (8 Nord + 8 Sud).
    z,
    rotation: isLeft ? Math.PI / 2 : -Math.PI / 2,
    approachX: isLeft ? -20.1 : 20.1,
    approachZ: z,
    zoneId: HUB_ZONES.MISSIONS,
  };
}

export class MothershipHub {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'mothership-hub';
    this.group.userData.zone = 'hub';
    this.animatedProps = [];
    this.trophyDisplays = new Map();
    this.animationTime = 0;
    this.alloyTexture = null;
    this.trophyTexture = null;
    this.energyTexture = null;
    this.instrumentTexture = null;
    this.vehicleDisplays = [];
    this.landmarks = new Map();
    this.compartmentLandmarks = new Map();
    this.roomObjects = new Map();
    this.roomStreaming = {
      enabled: false,
      activeZoneId: null,
      loadedRooms: new Set(),
      unloadedRooms: new Set(),
      preloadDistance: 22.0,
      adjacency: new Map(),
      instancedRecords: [],
      lastStreamKey: null,
    };
    this.propRegistry = [];
    this.materialCache = new Map();
    this.zones = SHIP_COMPARTMENTS;
    this.doors = PRESSURE_DOORS;
    this.perches = PERCH_POINTS;
    this.disposed = false;
    if (typeof document !== 'undefined') {
      const textureLoader = new THREE.TextureLoader();
      this.alloyTexture = textureLoader.load(
        '/assets/textures/yautja-alloy.webp',
        undefined,
        undefined,
        () => console.warn('Texture du vaisseau indisponible, fallback métallique conservé.'),
      );
      this.alloyTexture.wrapS = THREE.RepeatWrapping;
      this.alloyTexture.wrapT = THREE.RepeatWrapping;
      this.alloyTexture.repeat.set(6, 6);
      this.alloyTexture.colorSpace = THREE.SRGBColorSpace;
      this.trophyTexture = textureLoader.load(
        '/assets/textures/trophy-bone.webp',
        undefined,
        undefined,
        () => console.warn('Texture des trophées indisponible, fallback coloré conservé.'),
      );
      this.trophyTexture.wrapS = THREE.RepeatWrapping;
      this.trophyTexture.wrapT = THREE.RepeatWrapping;
      this.trophyTexture.repeat.set(2, 2);
      this.trophyTexture.colorSpace = THREE.SRGBColorSpace;
      this.energyTexture = textureLoader.load(
        '/assets/textures/yautja-energy-lattice.webp',
        undefined,
        undefined,
        () => console.warn('Texture énergétique Yautja indisponible, émissif procédural conservé.'),
      );
      this.energyTexture.wrapS = THREE.RepeatWrapping;
      this.energyTexture.wrapT = THREE.RepeatWrapping;
      this.energyTexture.repeat.set(2, 2);
      this.energyTexture.colorSpace = THREE.SRGBColorSpace;
    }

    this.createShipInterior();
    this.createStructuralRibs();
    this.createCompartmentArchitecture();
    this.createBridgeCockpit();
    this.createCryostasisAndPodBay();
    this.createCleanerMedbay();
    this.createEngineCoreAndAirlock();
    this.createTrophyVaultWall();
    this.createMissionPedestals();
    this.createArmoryForgeStation();
    this.createVehicleHangar();
    this.createHangarExpansion();
    this.createUtilityNetwork();
    this.createNavigationBeacons();
    this.createSurfaceArchitectureDetail();
    this.createGameplayLayout();
    this.createServiceTerminals();
    this.shipEquipmentDisplays = attachShipEquipmentDisplays(this);
    this.shipInteriorDetail = attachShipInteriorDetail(this);
    this.initializeRoomStreaming();
    this.scene.add(this.group);
  }

  createAlloyMaterial(color = 0x27303a) {
    const cacheKey = `alloy:${color}`;
    if (!this.materialCache.has(cacheKey)) {
      this.materialCache.set(cacheKey, applySurfaceDetail(new THREE.MeshStandardMaterial({
        color,
        map: this.alloyTexture,
        emissive: color,
        emissiveIntensity: 0.055,
        roughness: 0.44,
        metalness: 0.78,
      }), { kind: 'metal', repeat: [4, 4], normalStrength: 0.32, roughnessStrength: 0.28 }));
    }
    return this.materialCache.get(cacheKey);
  }

  createSignalMaterial(color, opacity = 1) {
    const cacheKey = `signal:${color}:${opacity}`;
    if (!this.materialCache.has(cacheKey)) {
      this.materialCache.set(cacheKey, new THREE.MeshStandardMaterial({
        color,
        map: this.energyTexture,
        emissive: color,
        emissiveIntensity: opacity < 1 ? 1.45 : 0.9,
        roughness: 0.24,
        metalness: 0.42,
        transparent: opacity < 1,
        opacity,
        depthWrite: opacity >= 1,
      }));
    }
    return this.materialCache.get(cacheKey);
  }

  createInstrumentMaterial(color = SIGNAL_COLORS.navigation) {
    const key = `instrument:${color}`;
    if (!this.materialCache.has(key)) {
      this.instrumentTexture ??= createHubInstrumentTexture();
      this.materialCache.set(key, new THREE.MeshStandardMaterial({
        color,
        map: this.instrumentTexture,
        emissive: color,
        emissiveMap: this.instrumentTexture,
        emissiveIntensity: 2.2,
        roughness: 0.24,
        metalness: 0.14,
      }));
    }
    return this.materialCache.get(key);
  }

  registerProp(object, zone, role, details = {}) {
    object.userData = { ...object.userData, zone, role, ...details };
    this.propRegistry.push(object);
    return object;
  }

  registerRoomObject(zoneId, object) {
    if (!zoneId || zoneId === 'hub' || zoneId === 'spine-corridor' || !object) return object;
    if (!this.roomObjects.has(zoneId)) this.roomObjects.set(zoneId, new Set());
    this.roomObjects.get(zoneId).add(object);
    return object;
  }

  registerLandmark(id, object, label) {
    object.name = id;
    object.userData = { ...object.userData, landmarkId: id, label };
    this.landmarks.set(id, object);
    this.registerRoomObject(id, object);
    return object;
  }

  registerCompartmentLandmark(id, object, label) {
    object.name = id;
    object.userData = { ...object.userData, landmarkId: id, label, compartment: true };
    this.compartmentLandmarks.set(id, object);
    this.registerRoomObject(id, object);
    return object;
  }

  createShipInterior() {
    const room = new THREE.Mesh(
      new THREE.BoxGeometry(138, 38, 184),
      new THREE.MeshStandardMaterial({
        color: 0x17202a,
        map: this.alloyTexture,
        roughness: 0.42,
        emissive: 0x17202a,
        emissiveIntensity: 0.28,
        metalness: 0.86,
        side: THREE.BackSide,
      }),
    );
    applySurfaceDetail(room.material, { kind: 'metal', repeat: [10, 10], normalStrength: 0.28, roughnessStrength: 0.35 });
    room.name = 'pressurized-hull';
    room.position.y = 19;
    this.group.add(room);

    // Sept cent soixante-huit plaques couvrent le croiseur en un seul draw call.
    const deckPlates = new THREE.InstancedMesh(
      createHubPanelGeometry(5.3, 0.08, 5.3, 0.035),
      this.createAlloyMaterial(0x202a32),
      768,
    );
    const matrix = new THREE.Matrix4();
    let instanceIndex = 0;
    for (let row = 0; row < 32; row += 1) {
      for (let column = 0; column < 24; column += 1) {
        matrix.makeTranslation(-63.25 + (column * 5.5), 0.04, -85.25 + (row * 5.5));
        deckPlates.setMatrixAt(instanceIndex, matrix);
        instanceIndex += 1;
      }
    }
    deckPlates.instanceMatrix.needsUpdate = true;
    deckPlates.name = 'segmented-deck-plates';
    this.registerProp(deckPlates, 'hub', 'floor-panels', { instanceCount: 768, shipLength: 184, shipWidth: 138 });
    this.group.add(deckPlates);

    const routes = new THREE.Group();
    routes.name = 'floor-navigation-routes';
    const warmRoute = this.createSignalMaterial(0xff3218, 0.82);
    const routeInstances = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      warmRoute,
      21,
    );
    routeInstances.name = 'navigation-route-instances';
    const routeTransform = new THREE.Object3D();
    let routeIndex = 0;
    for (let i = -3; i <= 3; i += 1) {
      routeTransform.position.set(0, 0.11, i * 9);
      routeTransform.rotation.set(0, 0, 0);
      routeTransform.scale.set(60, 0.055, 0.25);
      routeTransform.updateMatrix();
      routeInstances.setMatrixAt(routeIndex, routeTransform.matrix);
      routeIndex += 1;
    }
    const centralRoute = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.06, 170),
      this.createSignalMaterial(SIGNAL_COLORS.navigation, 0.7),
    );
    centralRoute.position.set(0, 0.12, 0);
    routes.add(centralRoute);
    for (let z = 27; z >= -27; z -= 9) {
      for (const direction of [-1, 1]) {
        routeTransform.position.set(direction * 1.05, 0.125, z);
        routeTransform.rotation.set(0, direction * 0.42, 0);
        routeTransform.scale.set(2.2, 0.055, 0.22);
        routeTransform.updateMatrix();
        routeInstances.setMatrixAt(routeIndex, routeTransform.matrix);
        routeIndex += 1;
      }
    }
    routeInstances.instanceMatrix.needsUpdate = true;
    routeInstances.userData.instanceCount = routeIndex;
    routes.add(routeInstances);
    this.registerProp(routes, 'hub', 'navigation-markings');
    this.group.add(routes);

    const ceilingLights = new THREE.Group();
    ceilingLights.name = 'ceiling-light-spines';
    const ceilingMaterial = this.createSignalMaterial(0xff5a24, 0.72);
    const ceilingStrips = new THREE.InstancedMesh(
      new THREE.BoxGeometry(8, 0.16, 0.42),
      ceilingMaterial,
      12,
    );
    ceilingStrips.name = 'ceiling-strip-instances';
    const ceilingMatrix = new THREE.Matrix4();
    let ceilingIndex = 0;
    for (const x of [-18, 0, 18]) {
      for (const z of [-24, -8, 8, 24]) {
        ceilingMatrix.makeTranslation(x, 27.25, z);
        ceilingStrips.setMatrixAt(ceilingIndex, ceilingMatrix);
        ceilingIndex += 1;
      }
    }
    ceilingStrips.instanceMatrix.needsUpdate = true;
    ceilingStrips.userData.instanceCount = ceilingIndex;
    ceilingLights.add(ceilingStrips);
    this.registerProp(ceilingLights, 'hub', 'ceiling-lighting');
    this.group.add(ceilingLights);

    // Éclairage de lecture global : les signaux colorés gardent l'ambiance,
    // mais les volumes, le pont et les stations restent lisibles en jeu.
    const ambientFill = new THREE.HemisphereLight(0x78b7c4, 0x1b0705, 1.35);
    ambientFill.name = 'hub-ambient-fill-light';
    ambientFill.position.set(0, 32, 0);
    this.group.add(ambientFill);
    const readabilityLight = new THREE.AmbientLight(0x8aa0aa, 1.4);
    readabilityLight.name = 'hub-readability-ambient-light';
    this.group.add(readabilityLight);

    const shipLight = new THREE.PointLight(0xff351c, 4.6, 118, 1.35);
    shipLight.name = 'hub-warm-key-light';
    shipLight.position.set(0, 22, 0);
    this.group.add(shipLight);
    const fillLight = new THREE.PointLight(0x32d9ff, 3.1, 52, 1.3);
    fillLight.name = 'hangar-cool-fill-light';
    fillLight.position.set(-15, 10, 24);
    this.registerRoomObject(HUB_ZONES.HANGAR, fillLight);
    this.group.add(fillLight);
    const vaultFill = new THREE.PointLight(0xa66cff, 2.4, 48, 1.35);
    vaultFill.name = 'trophy-vault-fill-light';
    vaultFill.position.set(18, 9, -22);
    this.registerRoomObject(HUB_ZONES.VAULT, vaultFill);
    this.group.add(vaultFill);
  }

  createStructuralRibs() {
    const ribs = new THREE.Group();
    ribs.name = 'structural-hull-ribs';
    const ribMaterial = this.createAlloyMaterial(0x303842);
    const braceMaterial = this.createAlloyMaterial(0x4b2520);
    const slitMaterial = this.createSignalMaterial(0xff3218, 0.76);
    const pillars = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.25, 34, 1.5),
      ribMaterial,
      26,
    );
    pillars.name = 'structural-pillar-instances';
    const braces = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.1, 8, 1.15),
      braceMaterial,
      26,
    );
    braces.name = 'structural-brace-instances';
    const slits = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.16, 9, 0.38),
      slitMaterial,
      26,
    );
    slits.name = 'structural-slit-instances';
    const crowns = new THREE.InstancedMesh(
      new THREE.BoxGeometry(128, 1.1, 1.5),
      ribMaterial,
      13,
    );
    crowns.name = 'structural-crown-instances';

    const transform = new THREE.Object3D();
    let sideIndex = 0;
    let crownIndex = 0;
    for (const z of [-78, -65, -52, -39, -26, -13, 0, 13, 26, 39, 52, 65, 78]) {
      for (const side of [-1, 1]) {
        transform.position.set(side * 64.2, 17, z);
        transform.rotation.set(0, 0, 0);
        transform.scale.set(1, 1, 1);
        transform.updateMatrix();
        pillars.setMatrixAt(sideIndex, transform.matrix);

        transform.position.set(side * 61.4, 30.2, z);
        transform.rotation.set(0, 0, side * -0.72);
        transform.updateMatrix();
        braces.setMatrixAt(sideIndex, transform.matrix);

        transform.position.set(side * 63.5, 15, z - 0.8);
        transform.rotation.set(0, 0, 0);
        transform.updateMatrix();
        slits.setMatrixAt(sideIndex, transform.matrix);
        sideIndex += 1;
      }
      transform.position.set(0, 35.5, z);
      transform.rotation.set(0, 0, 0);
      transform.updateMatrix();
      crowns.setMatrixAt(crownIndex, transform.matrix);
      crownIndex += 1;
    }
    for (const batch of [pillars, braces, slits, crowns]) {
      batch.instanceMatrix.needsUpdate = true;
      batch.userData.instanceCount = batch.count;
      ribs.add(batch);
    }
    this.registerProp(ribs, 'hub', 'structural-ribs', { leavesCentralRouteClear: true });
    this.group.add(ribs);
  }

  createInstancedBatch(parent, name, geometry, material, transforms, zone, role, details = {}) {
    const batch = new THREE.InstancedMesh(geometry, material, transforms.length);
    batch.name = name;
    const transform = new THREE.Object3D();
    transforms.forEach((definition, index) => {
      const {
        position = [0, 0, 0],
        rotation = [0, 0, 0],
        scale = [1, 1, 1],
      } = definition;
      transform.position.fromArray(position);
      transform.rotation.set(...rotation);
      transform.scale.fromArray(scale);
      transform.updateMatrix();
      batch.setMatrixAt(index, transform.matrix);
    });
    batch.instanceMatrix.needsUpdate = true;
    batch.userData.instanceCount = transforms.length;
    this.registerProp(batch, zone, role, { instanceCount: transforms.length, ...details });
    parent.add(batch);
    return batch;
  }

  createCompartmentArchitecture() {
    const architecture = new THREE.Group();
    architecture.name = 'compartment-architecture';

    const bulkheadTransforms = BULKHEAD_SEGMENTS.map((segment) => ({
      position: [segment.x, 9, segment.z],
      scale: [segment.halfWidth * 2, 18, segment.halfDepth * 2],
    }));
    this.createInstancedBatch(
      architecture,
      'compartment-bulkhead-instances',
      createHubPanelGeometry(1, 1, 1, 0.08),
      this.createAlloyMaterial(0x222c35),
      bulkheadTransforms,
      'hub',
      'compartment-bulkheads',
      { segmentCount: BULKHEAD_SEGMENTS.length, collisionMatched: true },
    );

    const armorTransforms = [];
    BULKHEAD_SEGMENTS.forEach((segment) => {
      const horizontal = segment.halfWidth > segment.halfDepth;
      const length = horizontal ? segment.halfWidth * 2 : segment.halfDepth * 2;
      const plateCount = Math.max(1, Math.ceil(length / 9));
      for (let index = 0; index < plateCount; index += 1) {
        const offset = (-length / 2) + ((index + 0.5) * (length / plateCount));
        armorTransforms.push({
          position: [
            segment.x + (horizontal ? offset : 0),
            9 + (((index % 3) - 1) * 4.7),
            segment.z + (horizontal ? 0 : offset),
          ],
          rotation: [0, horizontal ? 0 : Math.PI / 2, (index % 2 ? 1 : -1) * 0.08],
          scale: [Math.min(5.2, length / plateCount) * 0.82, 3.2, 0.2],
        });
      }
    });
    this.createInstancedBatch(
      architecture,
      'bulkhead-armor-scales',
      new THREE.DodecahedronGeometry(0.7, 0),
      this.createAlloyMaterial(0x3d4650),
      armorTransforms,
      'hub',
      'bulkhead-armor',
      { organicSilhouette: true },
    );

    const frameTransforms = [];
    const toothTransforms = [];
    PRESSURE_DOORS.forEach((door) => {
      const { x, z } = door.position;
      const tangentX = door.axis === 'x' ? 1 : 0;
      const tangentZ = door.axis === 'z' ? 1 : 0;
      for (const side of [-1, 1]) {
        frameTransforms.push({
          position: [x + (tangentX * side * door.width * 0.5), 5.4, z + (tangentZ * side * door.width * 0.5)],
          scale: [door.axis === 'x' ? 0.65 : 1.2, 10.8, door.axis === 'z' ? 0.65 : 1.2],
        });
      }
      frameTransforms.push({
        position: [x, 10.65, z],
        scale: [door.axis === 'x' ? door.width + 1.2 : 1.2, 0.7, door.axis === 'z' ? door.width + 1.2 : 1.2],
      });
      for (let toothIndex = 0; toothIndex < 4; toothIndex += 1) {
        const offset = (-0.375 + (toothIndex * 0.25)) * door.width;
        toothTransforms.push({
          position: [x + (tangentX * offset), 11.4, z + (tangentZ * offset)],
          rotation: [0, 0, toothIndex % 2 === 0 ? Math.PI : 0],
          scale: [0.7, 1.25, 0.7],
        });
      }
    });
    this.createInstancedBatch(
      architecture,
      'pressure-door-frame-instances',
      createHubPanelGeometry(1, 1, 1, 0.12),
      this.createAlloyMaterial(0x59636b),
      frameTransforms,
      'hub',
      'pressure-door-network',
      { doorCount: PRESSURE_DOORS.length, allOpen: true },
    );
    this.createInstancedBatch(
      architecture,
      'pressure-door-teeth',
      new THREE.ConeGeometry(0.5, 1.5, 8),
      this.createSignalMaterial(0xff5a24, 0.72),
      toothTransforms,
      'hub',
      'door-status-glyphs',
      { doorCount: PRESSURE_DOORS.length },
    );

    // Impostes pleines (Y = 10.8 -> 18.0) reliant chaque linteau au plafond de la cloison,
    // vantaux blindés rétractés dans les jambages, et bouclier scellé sur l'écoutille arrière.
    const transomTransforms = [];
    const leafTransforms = [];
    const sealedSlabTransforms = [];
    this.animatedDoorStates = [];
    this.doorLeafTransform = new THREE.Object3D();
    PRESSURE_DOORS.forEach((door) => {
      const { x, z } = door.position;
      const horizontal = door.axis === 'x';
      transomTransforms.push({
        position: [x, 14.4, z],
        scale: [horizontal ? door.width + 0.6 : 1.2, 7.2, horizontal ? 1.2 : door.width + 0.6],
      });
      if (door.state === 'sealed') {
        sealedSlabTransforms.push({
          position: [x, 5.2, z],
          scale: [horizontal ? door.width - 0.5 : 0.9, 10.2, horizontal ? 0.9 : door.width - 0.5],
        });
      } else {
        const startIdx = leafTransforms.length;
        for (const side of [-1, 1]) {
          leafTransforms.push({
            position: [
              x + (horizontal ? side * (door.width * 0.5 - 0.42) : 0),
              5.1,
              z + (horizontal ? 0 : side * (door.width * 0.5 - 0.42)),
            ],
            rotation: [0, horizontal ? 0 : Math.PI / 2, 0],
            scale: [0.36, 10.0, 0.78],
          });
        }
        this.animatedDoorStates.push({
          id: door.id,
          door,
          openProgress: 1,
          targetOpen: 1,
          leafIndices: [startIdx, startIdx + 1],
          lastTransition: 'open',
        });
      }
    });
    this.createInstancedBatch(
      architecture,
      'pressure-door-transoms',
      new THREE.BoxGeometry(1, 1, 1),
      this.createAlloyMaterial(0x222c35),
      transomTransforms,
      'hub',
      'pressure-door-transoms',
      { doorCount: PRESSURE_DOORS.length, watertightHeader: true },
    );
    this.pressureDoorLeavesMesh = this.createInstancedBatch(
      architecture,
      'pressure-door-retracted-leaves',
      createPressureDoorLeafGeometry(),
      this.createAlloyMaterial(0x3a4750),
      leafTransforms,
      'hub',
      'pressure-door-leaves',
      { retracted: true, proximityAnimated: true, cameraOcclusion: false },
    );
    if (sealedSlabTransforms.length) {
      this.createInstancedBatch(
        architecture,
        'rear-pressure-hatch-seal-slab',
        new THREE.BoxGeometry(1, 1, 1),
        this.createAlloyMaterial(0x3a2826),
        sealedSlabTransforms,
        'rear-airlock',
        'sealed-pressure-slab',
        { sealed: true, collisionMatched: true },
      );
    }

    const perforationTransforms = [];
    for (let z = -80; z <= 80; z += 4) {
      for (const x of [-6, -2, 2, 6]) {
        perforationTransforms.push({ position: [x, 0.17, z], rotation: [Math.PI / 2, 0, 0] });
      }
    }
    for (const z of [-45, 0, 45]) {
      for (let x = -60; x <= 60; x += 4) {
        if (Math.abs(x) > 7) perforationTransforms.push({ position: [x, 0.17, z], rotation: [Math.PI / 2, 0, 0] });
      }
    }
    this.createInstancedBatch(
      architecture,
      'perforated-deck-grille-instances',
      new THREE.TorusGeometry(0.58, 0.085, 5, 14),
      this.createAlloyMaterial(0x6a747a),
      perforationTransforms,
      'spine-corridor',
      'perforated-deck',
      { walkable: true, pattern: 'ring-grille' },
    );

    const archTransforms = [];
    for (let z = -78; z <= 78; z += 13) {
      archTransforms.push({ position: [0, 1, z], scale: [1, 0.54, 1] });
    }
    this.createInstancedBatch(
      architecture,
      'organic-hull-spines',
      new THREE.TorusGeometry(62, 0.85, 6, 32, Math.PI),
      this.createAlloyMaterial(0x35414a),
      archTransforms,
      'hub',
      'organic-hull-ribs',
      { flowingProfile: true },
    );

    const lightTransforms = [];
    for (let z = -80; z <= 80; z += 10) {
      for (const x of [-6.6, 6.6]) {
        lightTransforms.push({ position: [x, 5.2, z], scale: [0.22, 0.16, 5.5] });
      }
    }
    for (const z of [-45, 45]) {
      for (let x = -56; x <= 56; x += 8) {
        lightTransforms.push({ position: [x, 0.16, z], scale: [4.4, 0.08, 0.2] });
      }
    }
    this.createInstancedBatch(
      architecture,
      'corridor-biometric-light-instances',
      new THREE.BoxGeometry(1, 1, 1),
      this.createSignalMaterial(SIGNAL_COLORS.navigation, 0.68),
      lightTransforms,
      'spine-corridor',
      'corridor-lighting',
      { routeReadable: true },
    );

    const pipeTransforms = [];
    const couplerTransforms = [];
    for (const side of [-1, 1]) {
      for (const y of [5, 8, 11, 14]) {
        pipeTransforms.push({ position: [side * 62.5, y, 0], rotation: [Math.PI / 2, 0, 0], scale: [1, 166, 1] });
        for (let z = -72; z <= 72; z += 16) {
          couplerTransforms.push({ position: [side * 62.5, y, z] });
        }
      }
    }
    this.createInstancedBatch(
      architecture,
      'extended-utility-pipe-instances',
      new THREE.CylinderGeometry(0.24, 0.32, 1, 16),
      this.createAlloyMaterial(0x55626a),
      pipeTransforms,
      HUB_ZONES.UTILITIES,
      'extended-utility-network',
      { hullMounted: true },
    );
    this.createInstancedBatch(
      architecture,
      'extended-utility-couplers',
      new THREE.TorusGeometry(0.48, 0.1, 5, 12),
      this.createSignalMaterial(0xff4524, 0.62),
      couplerTransforms,
      HUB_ZONES.UTILITIES,
      'utility-couplers',
      { hullMounted: true },
    );

    const perchStemTransforms = PERCH_POINTS.map((perch) => ({
      position: [perch.x, perch.y * 0.5, perch.z],
      scale: [1, perch.y, 1],
    }));
    const perchPlatformTransforms = PERCH_POINTS.map((perch) => ({
      position: [perch.x, perch.y, perch.z],
      scale: [1, 0.3, 1],
    }));
    this.createInstancedBatch(
      architecture,
      'ritual-perch-stems',
      new THREE.CylinderGeometry(0.35, 0.6, 1, 12),
      this.createAlloyMaterial(0x444f57),
      perchStemTransforms,
      'hub',
      'perch-supports',
      { perchCount: PERCH_POINTS.length },
    );
    this.createInstancedBatch(
      architecture,
      'ritual-perch-platforms',
      new THREE.CylinderGeometry(1.45, 1.1, 1, 18),
      this.createAlloyMaterial(0x5a3b31),
      perchPlatformTransforms,
      'hub',
      'perch-network',
      { perchCount: PERCH_POINTS.length, traversalReady: true },
    );

    const lockerTransforms = [];
    for (const bank of ['starboard', 'aft']) {
      for (let index = 0; index < 8; index++) {
        const x = bank === 'starboard' ? 61.5 : 40 + index * 18 / 7;
        const z = bank === 'starboard' ? -1 + index * 4 : 27;
        lockerTransforms.push({
          position: [x, 3.1, z],
          rotation: [0, ((x + z) % 2 === 0 ? -1 : 1) * 0.04, 0],
          scale: [2.1, 6.2, 2.8],
        });
      }
    }
    this.createInstancedBatch(
      architecture,
      'armory-loadout-locker-instances',
      createArmoryLoadoutLockerGeometry(),
      this.createAlloyMaterial(0x4c555d),
      lockerTransforms,
      HUB_ZONES.FORGE,
      'loadout-lockers',
      { lockerCount: lockerTransforms.length, missionIssueOnly: true, canonModel: 'yautja_armory_loadout_locker' },
    );

    this.registerProp(architecture, 'hub', 'compartment-network', {
      zoneCount: SHIP_COMPARTMENTS.length,
      doorCount: PRESSURE_DOORS.length,
      corridorLayout: 'spine-and-crosslinks',
    });
    this.group.add(architecture);
  }

  createSurfaceArchitectureDetail() {
    const details = new THREE.Group();
    details.name = 'ship-surface-engineering';
    const bolts = [];
    const seams = [];
    const panels = [];
    const vents = [];
    const jambs = [];
    const displays = [];
    for (let row = 0; row < 32; row += 1) {
      for (let column = 0; column < 24; column += 1) {
        const x = -63.25 + column * 5.5;
        const z = -85.25 + row * 5.5;
        for (const side of [-1, 1]) {
          seams.push({ position: [x, 0.087, z + side * 2.25], scale: [3.8, 0.014, 0.045] });
          for (const end of [-1, 1]) bolts.push({ position: [x + end * 2.18, 0.105, z + side * 2.18] });
        }
      }
    }
    for (const segment of BULKHEAD_SEGMENTS) {
      const horizontal = segment.halfWidth > segment.halfDepth;
      const length = 2 * (horizontal ? segment.halfWidth : segment.halfDepth);
      const count = Math.max(1, Math.floor(length / 11));
      const panelWidth = Math.min(4.8, length / count - 0.8);
      for (let index = 0; index < count; index += 1) {
        const along = -length / 2 + (index + 0.5) * length / count;
        for (const side of [-1, 1]) {
          const x = segment.x + (horizontal ? along : side * 0.72);
          const z = segment.z + (horizontal ? side * 0.72 : along);
          const yaw = horizontal ? 0 : Math.PI / 2;
          panels.push({ position: [x, 3.5, z], rotation: [0, yaw, 0], scale: [panelWidth, 4.1, 0.16] });
          for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
            bolts.push({
              position: [x + (horizontal ? dx * panelWidth * 0.42 : side * 0.12), 3.5 + dy * 1.65, z + (horizontal ? side * 0.12 : dx * panelWidth * 0.42)],
              rotation: horizontal ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2],
              scale: [1.3, 1, 1.3],
            });
          }
          for (let slat = 0; slat < 4; slat += 1) {
            vents.push({
              position: [x + (horizontal ? 0 : side * 0.1), 2.75 + slat * 0.27, z + (horizontal ? side * 0.1 : 0)],
              rotation: [0, yaw, 0], scale: [panelWidth * 0.6, 0.055, 0.045],
            });
          }
        }
      }
    }
    for (const door of PRESSURE_DOORS) {
      const { x, z } = door.position;
      const horizontal = door.axis === 'x';
      for (const face of [-1, 1]) {
        for (const side of [-1, 1]) jambs.push({
          position: [x + (horizontal ? side * (door.width * 0.5 + 0.32) : face * 0.7), 5.1, z + (horizontal ? face * 0.7 : side * (door.width * 0.5 + 0.32))],
          scale: horizontal ? [0.2, 10.2, 0.18] : [0.18, 10.2, 0.2],
        });
        jambs.push({
          position: [x + (horizontal ? 0 : face * 0.7), 10.6, z + (horizontal ? face * 0.7 : 0)],
          scale: horizontal ? [door.width + 1.35, 0.18, 0.18] : [0.18, 0.18, door.width + 1.35],
        });
        displays.push({
          position: [x + (horizontal ? 0 : face * 0.82), 11.3, z + (horizontal ? face * 0.82 : 0)],
          rotation: [0, horizontal ? 0 : Math.PI / 2, 0], scale: [2.1, 0.75, 0.08],
        });
      }
    }
    // These are skin details, not additional walls. Keeping them out of the
    // camera's solid-geometry cache avoids thousands of tiny raycast entries.
    const visual = { cameraOcclusion: false, visualOnly: true };
    this.createInstancedBatch(details, 'deck-recessed-joints', new THREE.BoxGeometry(1, 1, 1), this.createAlloyMaterial(0x101b23), seams, 'hub', 'deck-panel-seams', visual);
    this.createInstancedBatch(details, 'ship-captive-fasteners', new THREE.CylinderGeometry(0.075, 0.075, 0.035, 6), this.createAlloyMaterial(0x7b878d), bolts, 'hub', 'captive-fasteners', visual);
    this.createInstancedBatch(details, 'bulkhead-service-panels', createHubPanelGeometry(1, 1, 1, 0.09), this.createAlloyMaterial(0x42515d), panels, 'hub', 'service-panels', visual);
    this.createInstancedBatch(details, 'bulkhead-vent-louvers', new THREE.BoxGeometry(1, 1, 1), this.createAlloyMaterial(0x111c24), vents, 'hub', 'vent-louvers', visual);
    this.createInstancedBatch(details, 'pressure-door-seal-trim', createHubPanelGeometry(1, 1, 1, 0.08), this.createAlloyMaterial(0x839198), jambs, 'hub', 'pressure-seal-trim', { ...visual, openClearance: 10.2 });
    this.createInstancedBatch(details, 'pressure-door-system-displays', createHubPanelGeometry(1, 1, 1, 0.05), this.createInstrumentMaterial(0x59d9cc), displays, 'hub', 'pressure-status-displays', visual);
    this.group.add(details);
  }

  createBridgeCockpit() {
    const bridge = this.registerCompartmentLandmark(
      'bridge-cockpit',
      new THREE.Group(),
      'Pont de commandement et cockpit stellaire',
    );

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(27, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({
        color: 0x0c2028,
        emissive: 0x0b3540,
        emissiveIntensity: 0.38,
        roughness: 0.12,
        metalness: 0.72,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
      }),
    );
    canopy.name = 'cockpit-forward-canopy';
    canopy.position.set(0, 8, -71);
    canopy.scale.set(1, 0.6, 0.7);
    this.registerProp(canopy, 'bridge-cockpit', 'armored-star-canopy', { panoramic: true });
    bridge.add(canopy);

    const throne = new THREE.Group();
    throne.name = 'bridge-pilot-throne';
    const throneBody = new THREE.Mesh(
      createPilotCommandThroneGeometry(),
      this.createAlloyMaterial(0x463a37),
    );
    throneBody.name = 'bridge-pilot-throne-hull';
    throne.add(throneBody);
    throne.position.set(0, 0, -66);
    this.registerProp(throne, 'bridge-cockpit', 'pilot-throne', {
      commandSeat: true,
      canonModel: 'yautja_bridge_pilot_throne',
    });
    bridge.add(throne);

    const consoleTransforms = [];
    const panelTransforms = [];
    for (let index = 0; index < 10; index += 1) {
      const angle = (-Math.PI * 0.72) + ((Math.PI * 1.44 * index) / 9);
      const x = Math.sin(angle) * 14;
      const z = -70 + (Math.cos(angle) * 8);
      consoleTransforms.push({
        position: [x, 1.25, z],
        rotation: [0, angle, 0],
        scale: [1.5, 2.5, 1.15],
      });
      panelTransforms.push({
        position: [x, 2.75, z - 0.2],
        rotation: [-0.38, angle, 0],
        scale: [2.25, 0.12, 1.25],
      });
    }
    this.createInstancedBatch(
      bridge,
      'cockpit-console-plinths',
      new THREE.CylinderGeometry(1, 1.25, 1, 12),
      this.createAlloyMaterial(0x29343c),
      consoleTransforms,
      'bridge-cockpit',
      'navigation-consoles',
      { consoleCount: 10 },
    );
    this.createInstancedBatch(
      bridge,
      'cockpit-holographic-panels',
      createHubPanelGeometry(1, 1, 1, 0.08),
      this.createInstrumentMaterial(0x52eddd),
      panelTransforms,
      'bridge-cockpit',
      'navigation-panels',
      { consoleCount: 10, cameraOcclusion: false },
    );

    const hologram = new THREE.Group();
    hologram.name = 'bridge-stellar-hologram';
    hologram.position.set(0, 6.5, -58.5);
    const starCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.7, 3),
      new THREE.MeshBasicMaterial({ color: 0x72f7e7, wireframe: true, transparent: true, opacity: 0.76 }),
    );
    hologram.add(starCore);
    const astrolabeFrame = new THREE.Mesh(
      createBridgeStarMapProjectorGeometry(),
      this.createAlloyMaterial(0x4e5b64),
    );
    astrolabeFrame.name = 'bridge-astrolabe-projector';
    hologram.add(astrolabeFrame);
    const orbitTransforms = [
      { rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 1] },
      { rotation: [Math.PI / 2.8, 0.25, 0], scale: [1.35, 1.35, 1.35] },
      { rotation: [Math.PI / 3.4, -0.4, 0], scale: [1.72, 1.72, 1.72] },
      { rotation: [Math.PI / 1.7, 0.65, 0], scale: [2.05, 2.05, 2.05] },
    ];
    this.createInstancedBatch(
      hologram,
      'stellar-orbit-rings',
      new THREE.TorusGeometry(3.2, 0.045, 6, 40),
      this.createSignalMaterial(0x78f4e3, 0.5),
      orbitTransforms,
      'bridge-cockpit',
      'stellar-navigation-hologram',
      { orbitCount: 4 },
    );
    this.registerProp(hologram, 'bridge-cockpit', 'cockpit-hologram', { interactive: true });
    bridge.add(hologram);
    this.animatedProps.push({ mesh: hologram, speed: 0.16, bob: true, baseY: hologram.position.y, phase: 0.7, zoneId: 'bridge-cockpit' });

    const bridgeLight = new THREE.PointLight(0x62e9db, 3.2, 42, 1.4);
    bridgeLight.name = 'bridge-navigation-light';
    bridgeLight.position.set(0, 10, -66);
    bridge.add(bridgeLight);
    this.group.add(bridge);
  }

  createCryostasisAndPodBay() {
    const cryo = this.registerCompartmentLandmark('cryo-gallery', new THREE.Group(), 'Galerie de cryostase');
    const cryoTransforms = [];
    const cryoWindowTransforms = [];
    const hatchTransforms = [];
    for (const x of [-59, -45]) {
      // Laisse un large couloir d'entrée dégagé face à cryo-spine-gate (z = -22)
      for (const z of [-46, -39.5, -33, -15, -10]) {
        cryoTransforms.push({ position: [x, 3.7, z], scale: [1, 1, 0.72] });
        cryoWindowTransforms.push({ position: [x + (x < -50 ? 0.78 : -0.78), 4, z], scale: [0.58, 0.78, 0.48] });
        hatchTransforms.push({
          position: [x + (x < -50 ? 1.15 : -1.15), 4, z],
          rotation: [0, Math.PI / 2, 0],
          scale: [1.05, 1.05, 1.05],
        });
      }
    }
    this.createInstancedBatch(
      cryo,
      'cryo-pod-shell-instances',
      createCryoSarcophagusGeometry(),
      this.createAlloyMaterial(0x3b4750),
      cryoTransforms,
      'cryo-gallery',
      'cryo-array',
      { podCount: cryoTransforms.length, occupied: 6, sealed: true, canonModel: 'yautja_cryo_sarcophagus_kok' },
    );
    this.createInstancedBatch(
      cryo,
      'cryo-pod-window-instances',
      createCryoStasisWindowGeometry(),
      this.createSignalMaterial(0x55c9df, 0.34),
      cryoWindowTransforms,
      'cryo-gallery',
      'cryo-windows',
      { frostLayer: true, canonModel: 'yautja_cryo_stasis_specimen' },
    );
    this.createInstancedBatch(
      cryo,
      'cryo-hatch-ring-instances',
      new THREE.TorusGeometry(1.5, 0.16, 8, 24),
      this.createSignalMaterial(0x74e5ef, 0.66),
      hatchTransforms,
      'cryo-gallery',
      'cryo-hatches',
      { hatchCount: hatchTransforms.length },
    );
    this.group.add(cryo);

    const podBay = this.registerCompartmentLandmark('escape-pod-bay', new THREE.Group(), 'Baie des pods d’évacuation');
    const podTransforms = [];
    const podRingTransforms = [];
    const clampTransforms = [];
    for (const x of [-59, -45]) {
      // Laisse un large couloir d'entrée dégagé face à pods-spine-gate (z = +12)
      for (const z of [-1, 5, 21, 29]) {
        podTransforms.push({ position: [x, 3.2, z], rotation: [Math.PI / 2, 0, 0], scale: [1, 1, 0.82] });
        for (const offsetY of [1.9, 4.5]) {
          podRingTransforms.push({ position: [x, offsetY, z], rotation: [Math.PI / 2, 0, 0] });
        }
        for (const side of [-1, 1]) {
          clampTransforms.push({
            position: [x + (side * 1.9), 2.7, z],
            rotation: [0, 0, side * -0.45],
            scale: [0.35, 3.2, 0.55],
          });
        }
      }
    }
    this.createInstancedBatch(
      podBay,
      'escape-pod-hull-instances',
      createAvpDropPodHullGeometry(),
      this.createAlloyMaterial(0x4a555d),
      podTransforms,
      'escape-pod-bay',
      'escape-pod-rack',
      { podCount: podTransforms.length, launchReady: true, canonModel: 'avp_2004_drop_pod' },
    );
    this.createInstancedBatch(
      podBay,
      'escape-pod-seal-rings',
      new THREE.TorusGeometry(1.55, 0.18, 8, 28),
      this.createSignalMaterial(0xff6a2d, 0.7),
      podRingTransforms,
      'escape-pod-bay',
      'pod-pressure-seals',
      { redundantSeals: 2 },
    );
    this.createInstancedBatch(
      podBay,
      'escape-pod-docking-clamps',
      new THREE.BoxGeometry(1, 1, 1),
      this.createAlloyMaterial(0x6c4b3b),
      clampTransforms,
      'escape-pod-bay',
      'pod-docking-clamps',
      { clampCount: clampTransforms.length },
    );
    this.group.add(podBay);
  }

  createCleanerMedbay() {
    const medbay = this.registerCompartmentLandmark('cleaner-medbay', new THREE.Group(), 'Medbay et laboratoire Cleaner');
    const surgeryTable = new THREE.Mesh(
      createCleanerBioLabSlabGeometry(),
      this.createAlloyMaterial(0x4b555c),
    );
    surgeryTable.name = 'cleaner-surgery-slab';
    surgeryTable.position.set(49, 0, -24);
    this.registerProp(surgeryTable, 'cleaner-medbay', 'cleaner-lab', {
      sterilizationReady: true,
      canonModel: 'wolf_cleaner_autopsy_table_avpr',
    });
    medbay.add(surgeryTable);

    const canisterTransforms = [];
    const fluidTransforms = [];
    for (const x of [41, 47, 53, 59]) {
      for (const z of [-36, -13]) {
        canisterTransforms.push({ position: [x, 3.2, z] });
        fluidTransforms.push({ position: [x, 3.2, z], scale: [0.72, 0.86, 0.72] });
      }
    }
    this.createInstancedBatch(
      medbay,
      'cleaner-containment-canisters',
      createCleanerBioCanisterGeometry(),
      this.createAlloyMaterial(0x44515a),
      canisterTransforms,
      'cleaner-medbay',
      'bio-containment',
      { canisterCount: canisterTransforms.length },
    );
    this.createInstancedBatch(
      medbay,
      'cleaner-neutralizer-fluid-cores',
      new THREE.CylinderGeometry(1.05, 1.05, 5.2, 20),
      this.createSignalMaterial(0x73f779, 0.32),
      fluidTransforms,
      'cleaner-medbay',
      'neutralizer-reservoirs',
      { sealed: true },
    );

    const armTransforms = [];
    for (let index = 0; index < 12; index += 1) {
      const side = index % 2 === 0 ? -1 : 1;
      armTransforms.push({
        position: [49 + (side * (3.2 + ((index % 3) * 0.55))), 5.2 + ((index % 3) * 0.45), -29 + (Math.floor(index / 4) * 4.8)],
        rotation: [side * 0.4, 0, side * 0.75],
        scale: [1, 3.5, 1],
      });
    }
    this.createInstancedBatch(
      medbay,
      'cleaner-surgical-arm-instances',
      new THREE.CylinderGeometry(0.18, 0.3, 1, 12),
      this.createAlloyMaterial(0x7a654e),
      armTransforms,
      'cleaner-medbay',
      'surgical-manipulators',
      { manipulatorCount: armTransforms.length },
    );

    const scanner = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.18, 10, 48),
      this.createSignalMaterial(0x66eead, 0.58),
    );
    scanner.name = 'cleaner-bioscan-ring';
    scanner.position.set(49, 4.5, -24);
    scanner.rotation.y = Math.PI / 2;
    this.registerProp(scanner, 'cleaner-medbay', 'bioscanner', { animated: true });
    medbay.add(scanner);
    this.animatedProps.push({ mesh: scanner, speed: 0.34, zoneId: 'cleaner-medbay' });

    // Relique / arsenal d'intervention Cleaner : la mallette de confinement de Wolf (AVP:R 2007)
    // Présentée sur un piédestal d'alliage avec cylindre de stase bleuté.
    const cleanerCase = new THREE.Group();
    cleanerCase.name = 'cleaner-medbay-specimen-case';
    cleanerCase.position.set(49, 0, -32.5);

    const stasisDome = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 2.2, 12, 1, true),
      this.createSignalMaterial(0x33ccff, 0.38),
    );
    stasisDome.name = 'cleaner-case-stasis-field';
    stasisDome.position.y = 3.6;
    cleanerCase.add(stasisDome);

    // Géométrie fusionnée du piédestal et de la mallette d'intervention (1 seul draw call)
    const caseParts = [];
    const bakeCase = (geo, rot, pos) => {
      const b = geo.index ? geo.toNonIndexed() : geo;
      if (b !== geo) geo.dispose();
      b.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(...pos),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
        new THREE.Vector3(1, 1, 1),
      ));
      caseParts.push(b);
    };
    bakeCase(new THREE.CylinderGeometry(1.4, 1.7, 2.5, 8), [0, 0, 0], [0, 1.25, 0]);
    bakeCase(new THREE.BoxGeometry(1.6, 0.45, 1.05), [0, 0, 0], [0, 3.25, 0]);
    bakeCase(new THREE.TorusGeometry(0.24, 0.05, 6, 12, Math.PI), [0, 0, 0], [0, 3.5, 0.52]);
    bakeCase(new THREE.CylinderGeometry(0.12, 0.12, 0.65, 8), [0, 0, 0], [-0.48, 3.55, 0]);
    bakeCase(new THREE.CylinderGeometry(0.12, 0.12, 0.65, 8), [0, 0, 0], [0.48, 3.55, 0]);
    bakeCase(new THREE.BoxGeometry(0.2, 0.12, 0.08), [0, 0, 0], [-0.45, 3.25, 0.54]);
    bakeCase(new THREE.BoxGeometry(0.2, 0.12, 0.08), [0, 0, 0], [0.45, 3.25, 0.54]);

    const caseMerged = new THREE.BufferGeometry();
    for (const attr of ['position', 'normal', 'uv']) {
      const itemSize = caseParts[0].getAttribute(attr).itemSize;
      const totalLen = caseParts.reduce((sum, p) => sum + p.getAttribute(attr).array.length, 0);
      const arr = new Float32Array(totalLen);
      let offset = 0;
      for (const p of caseParts) {
        arr.set(p.getAttribute(attr).array, offset);
        offset += p.getAttribute(attr).array.length;
      }
      caseMerged.setAttribute(attr, new THREE.BufferAttribute(arr, itemSize));
    }
    caseParts.forEach((p) => p.dispose());
    caseMerged.computeBoundingSphere();

    if (!this.materialCache.has('relic:cleaner-case-alloy')) {
      this.materialCache.set('relic:cleaner-case-alloy', new THREE.MeshStandardMaterial({
        color: 0x2e4249,
        map: this.alloyTexture,
        roughness: 0.32,
        metalness: 0.88,
        emissive: 0x0f2d35,
        emissiveIntensity: 0.2,
      }));
    }
    const caseMaterial = this.materialCache.get('relic:cleaner-case-alloy');
    const caseMesh = new THREE.Mesh(caseMerged, caseMaterial);
    caseMesh.name = 'wolf-cleaner-case-mesh';
    cleanerCase.add(caseMesh);

    cleanerCase.userData.relicId = 'wolf_cleaner_case';
    cleanerCase.userData.provenance = 'AVP_SCREEN';
    cleanerCase.userData.sources = ['avpRequiem2007'];
    this.registerProp(cleanerCase, 'cleaner-medbay', 'cleaner-case', {
      relicId: 'wolf_cleaner_case',
      label: 'Mallette d’intervention Cleaner de Wolf',
    });
    medbay.add(cleanerCase);

    const medbayLight = new THREE.PointLight(0x65ffa0, 2.5, 34, 1.5);
    medbayLight.name = 'cleaner-lab-light';
    medbayLight.position.set(50, 10, -24);
    medbay.add(medbayLight);
    this.group.add(medbay);
  }

  createEngineCoreAndAirlock() {
    const engine = this.registerCompartmentLandmark('engine-core', new THREE.Group(), 'Noyau énergétique et moteurs');
    const core = new THREE.Mesh(
      createPlasmaReactorCoreGeometry(),
      this.createSignalMaterial(0xff542b, 0.58),
    );
    core.name = 'engine-reactor-core';
    core.position.set(43, 7.4, 60);
    this.registerProp(core, 'engine-core', 'engine-reactor', {
      outputState: 'nominal',
      canonModel: 'yautja_plasma_reactor_core',
    });
    engine.add(core);

    const ringTransforms = [];
    for (let index = 0; index < 7; index += 1) {
      ringTransforms.push({
        position: [43, 2.3 + (index * 1.65), 60],
        rotation: [Math.PI / 2, 0, index * 0.16],
        scale: [1 + (index % 2) * 0.16, 1 + (index % 2) * 0.16, 1],
      });
    }
    this.createInstancedBatch(
      engine,
      'engine-reactor-ring-instances',
      new THREE.TorusGeometry(5.4, 0.24, 8, 36),
      this.createAlloyMaterial(0x8b624c),
      ringTransforms,
      'engine-core',
      'reactor-containment-rings',
      { ringCount: ringTransforms.length },
    );
    this.animatedProps.push({ mesh: core, speed: 0.09, zoneId: 'engine-core' });

    const rodTransforms = [];
    const vaneTransforms = [];
    for (let index = 0; index < 16; index += 1) {
      const angle = (index / 16) * Math.PI * 2;
      rodTransforms.push({
        position: [43 + (Math.cos(angle) * 8.2), 7, 60 + (Math.sin(angle) * 8.2)],
        scale: [1, 12, 1],
      });
      vaneTransforms.push({
        position: [43 + (Math.cos(angle) * 6.6), 7, 60 + (Math.sin(angle) * 6.6)],
        rotation: [0, -angle, 0],
        scale: [0.28, 9.5, 2.8],
      });
    }
    this.createInstancedBatch(
      engine,
      'engine-conduction-rods',
      new THREE.CylinderGeometry(0.22, 0.38, 1, 14),
      this.createSignalMaterial(0xff7841, 0.64),
      rodTransforms,
      'engine-core',
      'reactor-conduction-rods',
      { rodCount: rodTransforms.length },
    );
    this.createInstancedBatch(
      engine,
      'engine-heat-vane-instances',
      new THREE.BoxGeometry(1, 1, 1),
      this.createAlloyMaterial(0x39434b),
      vaneTransforms,
      'engine-core',
      'reactor-heat-vanes',
      { vaneCount: vaneTransforms.length },
    );

    const engineLight = new THREE.PointLight(0xff542b, 4.2, 46, 1.35);
    engineLight.name = 'engine-core-light';
    engineLight.position.set(43, 12, 60);
    engine.add(engineLight);
    this.group.add(engine);

    const airlock = this.registerCompartmentLandmark('rear-airlock', new THREE.Group(), 'Sas arrière pressurisé');
    const hatch = new THREE.Mesh(
      createIrisAirlockRingGeometry(),
      this.createAlloyMaterial(0x59636a),
    );
    hatch.name = 'rear-airlock-hatch';
    hatch.position.set(0, 8.5, 84.5);
    this.registerProp(hatch, 'rear-airlock', 'rear-airlock', {
      pressureState: 'sealed',
      canonModel: 'yautja_iris_airlock_ring',
    });
    airlock.add(hatch);

    const petalTransforms = [];
    for (let index = 0; index < 16; index += 1) {
      const angle = (index / 16) * Math.PI * 2;
      petalTransforms.push({
        position: [Math.cos(angle) * 5.2, 8.5 + (Math.sin(angle) * 5.2), 84.2],
        rotation: [0, 0, angle + (Math.PI / 2)],
        scale: [0.85, 3.8, 0.42],
      });
    }
    this.createInstancedBatch(
      airlock,
      'rear-airlock-iris-petals',
      createIrisAirlockPetalGeometry(),
      this.createAlloyMaterial(0x343e46),
      petalTransforms,
      'rear-airlock',
      'airlock-iris',
      { petalCount: petalTransforms.length, state: 'sealed', canonModel: 'yautja_iris_airlock_petal' },
    );

    const containment = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.2, 0.16, 40),
      this.createSignalMaterial(0x6be9dc, 0.24),
    );
    containment.name = 'rear-airlock-containment-field';
    containment.position.set(0, 8.5, 83.9);
    containment.rotation.x = Math.PI / 2;
    this.registerProp(containment, 'rear-airlock', 'pressure-containment-field', { redundant: true });
    airlock.add(containment);
    this.group.add(airlock);
  }

  createTrophySilhouette(definition, material, index) {
    const geometryByType = {
      megafauna: () => new THREE.SphereGeometry(1.45, 10, 7),
      xenoQueen: () => new THREE.ConeGeometry(1.9, 3.1, 8),
      badBlood: () => new THREE.DodecahedronGeometry(1.65, 0),
      predalien: () => new THREE.IcosahedronGeometry(1.65, 1),
      superPredator: () => new THREE.DodecahedronGeometry(1.8, 0),
      feralPredator: () => new THREE.CylinderGeometry(1.25, 1.55, 2.7, 7),
      wolfCleaner: () => new THREE.CylinderGeometry(1.42, 1.2, 2.75, 8),
      kalisk: () => new THREE.OctahedronGeometry(1.8, 1),
      upgradePredator: () => new THREE.DodecahedronGeometry(1.95, 1),
      cityHunter: () => new THREE.CylinderGeometry(1.35, 1.45, 2.6, 8),
      gridAlien: () => new THREE.ConeGeometry(1.75, 2.9, 8),
      jungleHunter: () => new THREE.CylinderGeometry(1.3, 1.4, 2.8, 8),
      vydrach: () => new THREE.ConeGeometry(1.6, 3.2, 7),
      rhynth: () => new THREE.BoxGeometry(2.2, 1.8, 2.8),
      xenoKing: () => new THREE.DodecahedronGeometry(1.85, 1),
      engineerJuggernaut: () => new THREE.SphereGeometry(1.7, 12, 10),
      newbornAuriga: () => new THREE.SphereGeometry(1.65, 10, 8),
      falconerPredator: () => new THREE.ConeGeometry(1.45, 2.75, 6),
    };
    const trophy = new THREE.Mesh(
      (geometryByType[definition.bossType] ?? (() => new THREE.IcosahedronGeometry(1.55, 1)))(),
      material,
    );
    trophy.name = `trophy-${definition.id}`;
    trophy.userData.huntId = definition.id;
    trophy.userData.silhouetteVariant = definition.bossType;

    const appendageCount = ['xenoQueen', 'kalisk', 'xenoKing'].includes(definition.bossType)
      ? 4
      : ['wolfCleaner', 'superPredator', 'upgradePredator'].includes(definition.bossType) ? 3 : 2;
    for (let part = 0; part < appendageCount; part += 1) {
      const appendage = new THREE.Mesh(
        new THREE.ConeGeometry(0.25, 1.15 + (((index + part) % 2) * 0.28), 6),
        material,
      );
      const spread = (part / Math.max(1, appendageCount - 1)) - 0.5;
      appendage.position.set(spread * 2.55, 1.15 - (Math.abs(spread) * 0.35), -0.12);
      appendage.rotation.z = -spread * 0.72;
      trophy.add(appendage);
    }
    if (['predalien', 'xenoQueen'].includes(definition.bossType)) {
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.2, 6), material);
      crest.position.set(0, 0.35, -1.25);
      crest.rotation.x = Math.PI / 2;
      trophy.add(crest);
    }
    if (['megafauna', 'feralPredator'].includes(definition.bossType)) {
      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 7), material);
        horn.position.set(side * 1.15, 0.75, 0);
        horn.rotation.z = side * -0.92;
        trophy.add(horn);
      }
    }
    if (definition.bossType === 'kalisk') trophy.scale.set(1.08, 0.84, 1.28);
    trophy.userData.baseDisplayScale = trophy.scale.toArray();
    return trophy;
  }

  createTrophyVaultWall() {
    const vault = this.registerLandmark(
      HUB_ZONES.VAULT,
      new THREE.Group(),
      'Mur des trophées et archives de chasse',
    );
    const wall = new THREE.InstancedMesh(new THREE.BoxGeometry(29, 18, 2), this.createAlloyMaterial(0x202a35), 3);
    wall.name = 'vault-flanking-display-walls';
    wall.setMatrixAt(0, new THREE.Matrix4().makeTranslation(-21.5, 9, -33));
    wall.setMatrixAt(1, new THREE.Matrix4().makeTranslation(21.5, 9, -33));
    wall.setMatrixAt(2, new THREE.Matrix4().compose(
      new THREE.Vector3(0, 20.25, -32.25),
      new THREE.Quaternion(),
      new THREE.Vector3(62 / 29, 1.1 / 18, 3.4 / 2),
    ));
    wall.instanceMatrix.needsUpdate = true;
    vault.add(wall);

    const vaultSignal = new THREE.Mesh(
      new THREE.BoxGeometry(55, 0.18, 0.22),
      this.createSignalMaterial(SIGNAL_COLORS.vault, 0.82),
    );
    vaultSignal.position.set(0, 19.55, -30.55);
    vault.add(vaultSignal);

    const definitions = Object.values(HUNT_DEFINITIONS);
    const mainDefs = definitions.slice(0, MAIN_VAULT_TROPHY_LIMIT);
    const sanctuaryDefs = definitions.slice(MAIN_VAULT_TROPHY_LIMIT);
    const leftCount = Math.ceil(mainDefs.length / 2);
    const vaultPlaqueGeometry = new THREE.BoxGeometry(3, 7.4, 0.72);
    const vaultPlaques = new THREE.InstancedMesh(vaultPlaqueGeometry, this.createAlloyMaterial(0x313b46), mainDefs.length);
    vaultPlaques.name = 'vault-trophy-plaques';
    const plaqueMatrix = new THREE.Matrix4();
    const vaultUplightGeometry = new THREE.CylinderGeometry(0.7, 1, 0.25, 6);
    const vaultUplights = new THREE.InstancedMesh(vaultUplightGeometry, this.createSignalMaterial(0xff7722, 0.65), mainDefs.length);
    vaultUplights.name = 'vault-trophy-uplights';
    const uplightMatrix = new THREE.Matrix4();
    const frameRailGeometry = new THREE.BoxGeometry(1, 1, 1);
    const vaultGlyphGeometry = new THREE.BoxGeometry(0.42, 0.12, 0.1);
    const staticTransform = new THREE.Object3D();
    const evenFrameMaterial = this.createSignalMaterial(0xff4a22, 0.74);
    const evenFrameRails = new THREE.InstancedMesh(frameRailGeometry, evenFrameMaterial, mainDefs.length * 4);
    evenFrameRails.name = 'vault-frame-rails-even';
    let evenRailIndex = 0;
    const vaultGlyphMatrices = [];
    const vaultGlyphColors = [];
    mainDefs.forEach((definition, index) => {
      const sideIndex = index < leftCount ? index : index - leftCount;
      const step = leftCount >= 18 ? 1.46 : leftCount >= 17 ? 1.55 : leftCount >= 16 ? 1.65 : leftCount >= 15 ? 1.76 : leftCount >= 14 ? 1.88 : leftCount >= 13 ? 2.04 : leftCount >= 12 ? 2.22 : leftCount >= 11 ? 2.45 : leftCount >= 10 ? 2.66 : leftCount > 8 ? 2.72 : 3.05;
      const startLeft = leftCount >= 18 ? -33.5 : leftCount >= 17 ? -33.4 : leftCount >= 16 ? -33.3 : leftCount >= 11 ? -33.2 : leftCount >= 10 ? -33.4 : -31.8;
      const startRight = leftCount >= 16 ? 8.4 : leftCount >= 15 ? 8.5 : leftCount >= 11 ? 8.7 : leftCount >= 10 ? 9.4 : 9.8;
      const x = index < leftCount
        ? startLeft + sideIndex * step
        : startRight + sideIndex * step;
      const display = new THREE.Group();
      display.name = `vault-display-${definition.id}`;
      display.userData.huntId = definition.id;

      plaqueMatrix.setPosition(x, 6.5, -31.78);
      vaultPlaques.setMatrixAt(index, plaqueMatrix);

      const halfFrameW = leftCount >= 18 ? 0.66 : leftCount >= 17 ? 0.7 : leftCount >= 16 ? 0.74 : leftCount >= 15 ? 0.8 : leftCount >= 14 ? 0.86 : leftCount >= 13 ? 0.94 : leftCount >= 12 ? 1.02 : leftCount >= 11 ? 1.12 : leftCount >= 10 ? 1.24 : 1.4;
      [-1, 1].forEach((side) => {
        staticTransform.position.set(x + (side * halfFrameW), 6.5, -31.25);
        staticTransform.rotation.set(0, 0, 0);
        staticTransform.scale.set(0.13, 6.8, 0.16);
        staticTransform.updateMatrix();
        evenFrameRails.setMatrixAt(evenRailIndex++, staticTransform.matrix);
      });
      [3.15, 9.85].forEach((y) => {
        staticTransform.position.set(x, y, -31.25);
        staticTransform.rotation.set(0, 0, 0);
        staticTransform.scale.set(halfFrameW * 2 + 0.12, 0.13, 0.16);
        staticTransform.updateMatrix();
        evenFrameRails.setMatrixAt(evenRailIndex++, staticTransform.matrix);
      });

      const glyphCount = 2 + (index % 3);
      for (let glyphIndex = 0; glyphIndex < glyphCount; glyphIndex += 1) {
        staticTransform.position.set(x - 0.75 + (glyphIndex * 0.48), 3.75, -31.08);
        staticTransform.rotation.set(0, 0, 0);
        staticTransform.scale.set(1, 1, 1);
        staticTransform.updateMatrix();
        vaultGlyphMatrices.push(staticTransform.matrix.clone());
        vaultGlyphColors.push(index % 2 === 0 ? 0xff4a22 : 0x8b43ff);
      }

      const material = new THREE.MeshStandardMaterial({
        color: definition.trophyColor ?? 0xddccaa,
        map: this.trophyTexture,
        emissive: 0x000000,
        roughness: 0.72,
        metalness: 0.05,
        transparent: true,
        opacity: 0.28,
        wireframe: true,
      });
      const trophy = this.createTrophySilhouette(definition, material, index);
      trophy.position.set(x, 6.5, -30.4);
      display.add(trophy);
      this.registerProp(trophy, HUB_ZONES.VAULT, 'hunt-trophy', { huntId: definition.id });
      this.trophyDisplays.set(definition.id, trophy);

      uplightMatrix.setPosition(x, 2.95, -30.75);
      vaultUplights.setMatrixAt(index, uplightMatrix);
      vault.add(display);
    });

    // Relique sacrée du clan : le pistolet à silex de Raphael Adolini (1715)
    // Conservé sous cloche de stase énergétique dorée au centre du sanctuaire.
    const reliquary = new THREE.Group();
    reliquary.name = 'vault-reliquary-adolini-1715';
    reliquary.position.set(-11, 0, -27.2);

    // Cloche de champ de stase ambrée
    const stasisField = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.35, 2.4, 12, 1, true),
      this.createSignalMaterial(0xffaa22, 0.42),
    );
    stasisField.name = 'adolini-stasis-field';
    stasisField.position.y = 4.4;
    reliquary.add(stasisField);

    // Géométrie fusionnée du piédestal et du pistolet à silex de 1715 (1 seul draw call)
    const gunParts = [];
    const bakeGun = (geo, rot, pos) => {
      const b = geo.index ? geo.toNonIndexed() : geo;
      if (b !== geo) geo.dispose();
      b.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(...pos),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
        new THREE.Vector3(1, 1, 1),
      ));
      gunParts.push(b);
    };
    // Piédestal d'alliage lourd
    bakeGun(new THREE.CylinderGeometry(1.65, 2.1, 3.2, 8), [0, 0, 0], [0, 1.6, 0]);
    // Fût et crosse courbe en bois
    bakeGun(new THREE.BoxGeometry(0.22, 0.35, 1.4), [0.15, 0, 0], [0, 4.3, 0]);
    bakeGun(new THREE.CylinderGeometry(0.12, 0.18, 0.75, 7), [0.85, 0, 0], [0, 3.95, -0.45]);
    // Canon octogonal en acier
    bakeGun(new THREE.CylinderGeometry(0.09, 0.11, 1.55, 8), [Math.PI / 2, 0, 0], [0, 4.48, 0.55]);
    // Chien et bassinet à silex
    bakeGun(new THREE.BoxGeometry(0.14, 0.28, 0.32), [0, 0, 0], [0.11, 4.52, 0.05]);
    // Plaque gravée dorée "1715 - Raphael Adolini"
    bakeGun(new THREE.BoxGeometry(0.48, 0.14, 0.82), [0, 0, 0], [0, 3.22, 0]);

    const gunMerged = new THREE.BufferGeometry();
    for (const attr of ['position', 'normal', 'uv']) {
      const itemSize = gunParts[0].getAttribute(attr).itemSize;
      const totalLen = gunParts.reduce((sum, p) => sum + p.getAttribute(attr).array.length, 0);
      const arr = new Float32Array(totalLen);
      let offset = 0;
      for (const p of gunParts) {
        arr.set(p.getAttribute(attr).array, offset);
        offset += p.getAttribute(attr).array.length;
      }
      gunMerged.setAttribute(attr, new THREE.BufferAttribute(arr, itemSize));
    }
    gunParts.forEach((p) => p.dispose());
    gunMerged.computeBoundingSphere();

    if (!this.materialCache.has('relic:adolini-alloy')) {
      this.materialCache.set('relic:adolini-alloy', new THREE.MeshStandardMaterial({
        color: 0xc49a45,
        map: this.alloyTexture,
        roughness: 0.38,
        metalness: 0.82,
        emissive: 0x553311,
        emissiveIntensity: 0.25,
      }));
    }
    const gunMaterial = this.materialCache.get('relic:adolini-alloy');
    const flintlockMesh = new THREE.Mesh(gunMerged, gunMaterial);
    flintlockMesh.name = 'adolini-1715-flintlock-mesh';
    reliquary.add(flintlockMesh);

    reliquary.userData.relicId = 'adolini_1715_pistol';
    reliquary.userData.provenance = 'SCREEN';
    reliquary.userData.sources = ['predator2', 'prey2022'];
    this.registerProp(reliquary, HUB_ZONES.VAULT, 'hunt-trophy', {
      relicId: 'adolini_1715_pistol',
      label: 'Pistolet à silex Raphael Adolini 1715',
    });
    vaultPlaques.instanceMatrix.needsUpdate = true;
    vaultUplights.instanceMatrix.needsUpdate = true;
    vault.add(vaultUplights);
    evenFrameRails.instanceMatrix.needsUpdate = true;
    const vaultGlyphMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.energyTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 0.24,
      metalness: 0.42,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    });
    const vaultGlyphsMesh = new THREE.InstancedMesh(vaultGlyphGeometry, vaultGlyphMat, Math.max(1, vaultGlyphMatrices.length));
    vaultGlyphsMesh.name = 'vault-glyphs-even';
    const glyphColor = new THREE.Color();
    vaultGlyphMatrices.forEach((m, i) => {
      vaultGlyphsMesh.setMatrixAt(i, m);
      vaultGlyphsMesh.setColorAt(i, glyphColor.setHex(vaultGlyphColors[i]));
    });
    vaultGlyphsMesh.instanceMatrix.needsUpdate = true;
    if (vaultGlyphsMesh.instanceColor) vaultGlyphsMesh.instanceColor.needsUpdate = true;
    vault.add(vaultGlyphsMesh);
    vault.add(evenFrameRails);
    vault.add(vaultPlaques);
    vault.add(reliquary);

    // Conseil des Anciens (Predator 2 & AVP) — Stèle d'Honneur et dais cérémoniel
    const elderStela = new THREE.Group();
    elderStela.name = 'vault-elder-council-stela';
    elderStela.userData = {
      role: 'elder_council_stela',
      label: 'Stèle d’Honneur du Conseil des Anciens (Greyback 1715)',
      clanLeader: 'Greyback',
      relicId: 'adolini_1715_pistol',
      provenance: 'SCREEN',
      sources: ['predator2', 'avp2004'],
    };
    this.registerProp(elderStela, HUB_ZONES.VAULT, 'hunt-trophy', {
      stelaId: 'elder_council_lineage',
      label: 'Stèle d’Honneur du Conseil des Anciens',
    });
    vault.add(elderStela);

    const archiveReader = new THREE.Group();
    archiveReader.name = 'vault-archive-console';
    archiveReader.position.set(-22, 0, -26);
    this.registerProp(archiveReader, HUB_ZONES.VAULT, 'interactive-console', { consoleId: 'vault-archive-console' });
    vault.add(archiveReader);

    this.registerProp(vault, HUB_ZONES.VAULT, 'trophy-gallery');
    this.group.add(vault);

    // Pièce dédiée V37 : Sanctuaire des Trophées d'Élite (tribord avant X ∈ [25, 66], Z ∈ [-84, -52])
    const sanctuary = this.registerCompartmentLandmark(
      HUB_ZONES.TROPHY_SANCTUARY,
      new THREE.Group(),
      'Sanctuaire des trophées d’élite',
    );
    const sPlaques = new THREE.InstancedMesh(frameRailGeometry, this.createAlloyMaterial(0x2a343f), sanctuaryDefs.length + 1);
    sPlaques.name = 'sanctuary-trophy-plaques';
    staticTransform.position.set(45.5, 9, -83);
    staticTransform.rotation.set(0, 0, 0);
    staticTransform.scale.set(35, 18, 2);
    staticTransform.updateMatrix();
    sPlaques.setMatrixAt(0, staticTransform.matrix);
    if (sanctuaryDefs.length) {
      const sUplights = new THREE.InstancedMesh(vaultUplightGeometry, this.createSignalMaterial(0xff7722, 0.65), sanctuaryDefs.length);
      sUplights.name = 'sanctuary-trophy-uplights';
      const sFrameRails = new THREE.InstancedMesh(frameRailGeometry, evenFrameMaterial, sanctuaryDefs.length * 4);
      sFrameRails.name = 'sanctuary-frame-rails';
      let sRailIdx = 0;
      const northSlots = Math.min(14, sanctuaryDefs.length);
      const sStep = northSlots <= 8 ? 3.8 : Math.max(2.25, 31 / Math.max(1, northSlots - 1));
      const sSpan = sStep * Math.max(0, northSlots - 1);
      const sStartX = 45.5 - sSpan * 0.5;
      sanctuaryDefs.forEach((definition, sIndex) => {
        const index = MAIN_VAULT_TROPHY_LIMIT + sIndex;
        const onNorthWall = sIndex < 14;
        const x = onNorthWall ? sStartX + sIndex * sStep : 63.6;
        const zWall = onNorthWall ? -81.78 : -78 + (sIndex - 14) * 3.2;
        const display = new THREE.Group();
        display.name = `vault-display-${definition.id}`;
        display.userData.huntId = definition.id;

        if (onNorthWall) {
          staticTransform.position.set(x, 6.5, -81.78);
          staticTransform.rotation.set(0, 0, 0);
        } else {
          staticTransform.position.set(64.2, 6.5, zWall);
          staticTransform.rotation.set(0, -Math.PI / 2, 0);
        }
        staticTransform.scale.set(3, 7.4, 0.72);
        staticTransform.updateMatrix();
        sPlaques.setMatrixAt(sIndex + 1, staticTransform.matrix);

        const halfW = northSlots <= 8 ? 1.25 : 0.92;
        [-1, 1].forEach((side) => {
          staticTransform.position.set(onNorthWall ? x + side * halfW : 63.7, 6.5, onNorthWall ? -81.25 : zWall + side * halfW);
          staticTransform.rotation.set(0, onNorthWall ? 0 : -Math.PI / 2, 0);
          staticTransform.scale.set(0.13, 6.8, 0.16);
          staticTransform.updateMatrix();
          sFrameRails.setMatrixAt(sRailIdx++, staticTransform.matrix);
        });
        [3.15, 9.85].forEach((y) => {
          staticTransform.position.set(onNorthWall ? x : 63.7, y, onNorthWall ? -81.25 : zWall);
          staticTransform.rotation.set(0, onNorthWall ? 0 : -Math.PI / 2, 0);
          staticTransform.scale.set(halfW * 2 + 0.12, 0.13, 0.16);
          staticTransform.updateMatrix();
          sFrameRails.setMatrixAt(sRailIdx++, staticTransform.matrix);
        });

        const material = new THREE.MeshStandardMaterial({
          color: definition.trophyColor ?? 0xddccaa,
          map: this.trophyTexture,
          emissive: 0x000000,
          roughness: 0.72,
          metalness: 0.05,
          transparent: true,
          opacity: 0.28,
          wireframe: true,
        });
        const trophy = this.createTrophySilhouette(definition, material, index);
        if (onNorthWall) {
          trophy.position.set(x, 6.5, -80.4);
        } else {
          trophy.position.set(62.8, 6.5, zWall);
          trophy.rotation.y = -Math.PI / 2;
        }
        display.add(trophy);
        this.registerProp(trophy, HUB_ZONES.TROPHY_SANCTUARY, 'hunt-trophy', { huntId: definition.id });
        this.trophyDisplays.set(definition.id, trophy);

        uplightMatrix.makeTranslation(onNorthWall ? x : 63.1, 2.95, onNorthWall ? -80.75 : zWall);
        sUplights.setMatrixAt(sIndex, uplightMatrix);
        sanctuary.add(display);
      });
      sUplights.instanceMatrix.needsUpdate = true;
      sFrameRails.instanceMatrix.needsUpdate = true;
      sanctuary.add(sUplights, sFrameRails);
    }
    sPlaques.instanceMatrix.needsUpdate = true;
    sanctuary.add(sPlaques);
    this.registerProp(sanctuary, HUB_ZONES.TROPHY_SANCTUARY, 'trophy-sanctuary', { trophyCount: sanctuaryDefs.length });
    this.group.add(sanctuary);
  }

  getElderCouncilInspection() {
    return {
      clan: 'Clan des Chasseurs de la Nébuleuse (Greyback)',
      elderRank: 'Greyback · Maître de la Nef',
      relic: 'Pistolet à silex Raphael Adolini 1715',
      codeStatus: 'HONNEUR PRÉSERVÉ',
      ceremonialDaisActive: true,
      consecrationCount: this.trophyDisplays ? this.trophyDisplays.size : 0,
    };
  }

  getArmoryCalibrationDetails() {
    return {
      forgeActive: true,
      collimatorCalibrated: true,
      honingStoneReady: true,
      calibrationProfiles: ['wristblade_molecular_honing', 'plasma_collimator_focus', 'smart_disc_gyro_balancing', 'rebreather_catalytic_filter'],
    };
  }

  createConsole(parent, position, rotationY, signalColor, id, zone) {
    const consoleGroup = new THREE.Group();
    consoleGroup.name = id;
    consoleGroup.position.copy(position);
    consoleGroup.scale.y = 1.65;
    consoleGroup.rotation.y = rotationY;
    const base = new THREE.Mesh(createYautjaTacticalConsoleGeometry(), this.createAlloyMaterial(0x252e37));
    base.name = `${id}-chassis`;
    consoleGroup.add(base);
    const screen = new THREE.Mesh(
      createHubPanelGeometry(2.6, 0.12, 1.45, 0.05),
      this.createInstrumentMaterial(signalColor),
    );
    screen.userData.cameraOcclusion = false;
    screen.position.set(0, 1.72, -0.08);
    screen.rotation.x = 0.48;
    consoleGroup.add(screen);
    const pips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.06, 0.12), this.createSignalMaterial(signalColor), 3);
    const pipTransform = new THREE.Object3D();
    for (let indicator = 0; indicator < 3; indicator += 1) {
      pipTransform.position.set(-0.45 + (indicator * 0.45), 1.82, -0.58);
      pipTransform.rotation.set(0.48, 0, 0);
      pipTransform.updateMatrix();
      pips.setMatrixAt(indicator, pipTransform.matrix);
    }
    pips.instanceMatrix.needsUpdate = true;
    pips.userData.instanceCount = 3;
    consoleGroup.add(pips);
    this.registerProp(consoleGroup, zone, 'interactive-console', { consoleId: id });
    parent.add(consoleGroup);
    return consoleGroup;
  }

  createMissionPedestals() {
    const missionNexus = this.registerLandmark(
      HUB_ZONES.MISSIONS,
      new THREE.Group(),
      'Nexus holographique des contrats',
    );
    const apexWing = this.registerCompartmentLandmark(
      HUB_ZONES.APEX_CONTRACTS,
      new THREE.Group(),
      'Aile tactique des contrats d’élite',
    );
    const colors = [0xff3300, 0x00ff66, 0x00f0ff, 0xff0055, 0xff7a2e, 0xffc65a, 0x67e8f9, 0x9d5cff, 0xff8c58];
    const definitions = Object.values(HUNT_DEFINITIONS);
    const nexusDefs = definitions.slice(0, MAIN_NEXUS_CONTRACT_LIMIT);
    const wingDefs = definitions.slice(MAIN_NEXUS_CONTRACT_LIMIT);

    const nexusDeck = new THREE.Mesh(new THREE.BoxGeometry(62, 0.28, 62), this.createAlloyMaterial(0x1f2933));
    nexusDeck.position.set(0, -0.12, 6);
    missionNexus.add(nexusDeck);
    const ringGeometry = new THREE.TorusGeometry(1.85, 0.08, 5, 16);
    const ringMatrixSource = new THREE.Object3D();
    const beamGeometry = new THREE.CylinderGeometry(1.75, 1.75, 7.3, 12, 1, true);
    const beamMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const shellGeometry = new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(1.74, 0), new THREE.Vector2(1.85, 0.18),
      new THREE.Vector2(1.68, 3.22), new THREE.Vector2(1.58, 3.5), new THREE.Vector2(0, 3.5),
    ], 14);
    const controlGeometry = createHubPanelGeometry(1.75, 0.16, 0.9, 0.06);
    const instTransform = new THREE.Object3D();
    const beamColor = new THREE.Color();

    const populateContractRoom = (roomGroup, roomDefs, baseIndex, zoneId, beamsName, shellsName, padsName) => {
      if (!roomDefs.length) return;
      const pedestalTransforms = [];
      const beamMesh = new THREE.InstancedMesh(beamGeometry, beamMaterial, roomDefs.length);
      beamMesh.name = beamsName;
      beamMesh.userData.instanceCount = roomDefs.length;
      const controlPadMesh = new THREE.InstancedMesh(controlGeometry, this.createInstrumentMaterial(0xffffff), roomDefs.length);
      controlPadMesh.name = padsName;
      controlPadMesh.userData.cameraOcclusion = false;
      controlPadMesh.userData.instanceCount = roomDefs.length;
      controlPadMesh.userData.stationIds = roomDefs.map((definition) => `contract-console-${definition.id}`);
      const padTransform = new THREE.Object3D();
      padTransform.rotation.order = 'YXZ';

      roomDefs.forEach((definition, localIndex) => {
        const index = baseIndex + localIndex;
        const { x, z, rotation } = getMissionStationPosition(index, definitions.length);
        pedestalTransforms.push({ position: [x, 0, z] });
        const color = colors[index % colors.length];
        const station = new THREE.Group();
        station.name = `mission-station-${definition.id}`;
        station.position.set(x, 0, z);
        station.rotation.y = rotation;
        station.userData.huntId = definition.id;
        station.userData.zone = zoneId;

        const rings = new THREE.InstancedMesh(ringGeometry, this.createSignalMaterial(color, 0.78), 3);
        [3.55, 6.5, 10.2].forEach((y, ringIndex) => {
          ringMatrixSource.position.set(0, y, 0);
          ringMatrixSource.rotation.set(Math.PI / 2, 0, 0);
          ringMatrixSource.updateMatrix();
          rings.setMatrixAt(ringIndex, ringMatrixSource.matrix);
        });
        rings.instanceMatrix.needsUpdate = true;
        rings.name = `mission-rings-${definition.id}`;
        rings.userData.instanceCount = 3;
        station.add(rings);

        instTransform.position.set(x, 7.25, z);
        instTransform.rotation.set(0, 0, 0);
        instTransform.scale.set(1, 1, 1);
        instTransform.updateMatrix();
        beamMesh.setMatrixAt(localIndex, instTransform.matrix);
        beamMesh.setColorAt(localIndex, beamColor.setHex(color));

        const geometry = definition.bossType === 'superPredator'
          ? new THREE.DodecahedronGeometry(1.25, 0)
          : definition.bossType === 'kalisk'
            ? new THREE.OctahedronGeometry(1.45, 1)
            : new THREE.OctahedronGeometry(1.2);
        const hologram = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, wireframe: true }));
        hologram.name = `hologram-${definition.id}`;
        hologram.position.y = 7.8;
        hologram.userData.zone = zoneId;
        station.add(hologram);
        this.animatedProps.push({ mesh: hologram, speed: 1.5, huntId: definition.id, zoneId });

        padTransform.position.set(x + Math.sin(rotation) * 1.72, 3.4, z + Math.cos(rotation) * 1.72);
        padTransform.rotation.set(0.38, rotation, 0);
        padTransform.scale.set(1, 1, 1);
        padTransform.updateMatrix();
        controlPadMesh.setMatrixAt(localIndex, padTransform.matrix);
        controlPadMesh.setColorAt(localIndex, beamColor.setHex(color));

        this.registerProp(station, zoneId, 'mission-pedestal', { huntId: definition.id });
        roomGroup.add(station);
      });
      beamMesh.instanceMatrix.needsUpdate = true;
      if (beamMesh.instanceColor) beamMesh.instanceColor.needsUpdate = true;
      controlPadMesh.instanceMatrix.needsUpdate = true;
      if (controlPadMesh.instanceColor) controlPadMesh.instanceColor.needsUpdate = true;
      roomGroup.add(beamMesh, controlPadMesh);
      this.createInstancedBatch(
        roomGroup,
        shellsName,
        shellGeometry,
        this.createAlloyMaterial(0x27313c),
        pedestalTransforms,
        zoneId,
        shellsName,
      );
    };

    populateContractRoom(missionNexus, nexusDefs, 0, HUB_ZONES.MISSIONS, 'mission-pedestal-beams', 'mission-pedestal-shells', 'mission-control-pads');
    populateContractRoom(apexWing, wingDefs, MAIN_NEXUS_CONTRACT_LIMIT, HUB_ZONES.APEX_CONTRACTS, 'apex-wing-pedestal-beams', 'apex-wing-pedestal-shells', 'apex-wing-control-pads');

    this.registerProp(missionNexus, HUB_ZONES.MISSIONS, 'mission-gallery', { stationCount: nexusDefs.length });
    this.group.add(missionNexus);
    this.registerProp(apexWing, HUB_ZONES.APEX_CONTRACTS, 'apex-contract-gallery', { stationCount: wingDefs.length });
    this.group.add(apexWing);
  }

  createCrate(parent, position, scale, id, zone, accentColor = SIGNAL_COLORS.navigation, { instanced = false } = {}) {
    const crate = new THREE.Group();
    crate.name = id;
    crate.position.copy(position);
    crate.scale.setScalar(scale);
    if (!instanced) {
      const shell = new THREE.Mesh(createYautjaMunitionCrateGeometry(), this.createAlloyMaterial(0x353d43));
      shell.name = `${id}-hull`;
      crate.add(shell);
    } else {
      this._instancedCrates ??= [];
      this._instancedCrates.push({ parent, position: position.clone(), scale, id, zone });
    }
    this._crateLatches ??= [];
    this._crateLatches.push({ parent, position: position.clone(), scale, accentColor });
    this.registerProp(crate, zone, 'cargo-container', { containerId: id });
    parent.add(crate);
    return crate;
  }

  createWeaponRack(parent) {
    const rack = new THREE.Group();
    rack.name = 'forge-weapon-rack';
    rack.position.set(9.2, 0, -1.5);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.5, 8.4), this.createAlloyMaterial(0x242b32));
    back.position.y = 3.4;
    rack.add(back);
    const weaponMaterial = this.createAlloyMaterial(0x69737a);
    const railGeometry = new THREE.BoxGeometry(0.8, 0.18, 8);
    const rails = new THREE.InstancedMesh(railGeometry, this.createAlloyMaterial(0x7a4b35), 3);
    const railTransform = new THREE.Object3D();
    [0.6, 3.4, 6.2].forEach((y, i) => {
      railTransform.position.set(-0.15, y, 0);
      railTransform.updateMatrix();
      rails.setMatrixAt(i, railTransform.matrix);
    });
    rails.instanceMatrix.needsUpdate = true;
    rack.add(rails);

    const combistick = new THREE.Group();
    combistick.name = 'rack-combistick';
    combistick.position.set(-0.55, 3.25, -2.8);
    combistick.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.9, 8), weaponMaterial));
    const combistickTips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.28, 0.9, 6), weaponMaterial, 2);
    const tipTransform = new THREE.Object3D();
    [-1, 1].forEach((direction, i) => {
      tipTransform.position.set(0, direction * 2.85, 0);
      tipTransform.rotation.set(0, 0, direction < 0 ? Math.PI : 0);
      tipTransform.updateMatrix();
      combistickTips.setMatrixAt(i, tipTransform.matrix);
    });
    combistickTips.instanceMatrix.needsUpdate = true;
    combistick.add(combistickTips);
    rack.add(combistick);

    const disc = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.17, 6, 18), weaponMaterial);
    disc.name = 'rack-smart-disc';
    disc.position.set(-0.58, 4.5, -0.7);
    disc.rotation.y = Math.PI / 2;
    rack.add(disc);
    const discBladeGeometry = new THREE.BoxGeometry(0.2, 0.18, 0.72);
    const discBladesMesh = new THREE.InstancedMesh(discBladeGeometry, weaponMaterial, 2);
    const discBladeTransform = new THREE.Object3D();
    [-1, 1].forEach((side, i) => {
      discBladeTransform.position.set(-0.58, 4.5, -0.7 + (side * 1.02));
      discBladeTransform.rotation.set(side * 0.45, 0, 0);
      discBladeTransform.updateMatrix();
      discBladesMesh.setMatrixAt(i, discBladeTransform.matrix);
    });
    discBladesMesh.instanceMatrix.needsUpdate = true;
    rack.add(discBladesMesh);

    const caster = new THREE.Group();
    caster.name = 'rack-plasma-caster';
    caster.position.set(-0.6, 2.3, 1.5);
    caster.add(new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 6), weaponMaterial));
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.5, 8), weaponMaterial);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 0.72;
    caster.add(barrel);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 5), this.createSignalMaterial(0x44e7ff));
    lens.position.z = 1.45;
    caster.add(lens);
    rack.add(caster);

    const wristBlades = new THREE.Group();
    wristBlades.name = 'rack-wrist-blades';
    wristBlades.position.set(-0.58, 3.1, 3.2);
    const wristBladeGeometry = new THREE.BoxGeometry(0.12, 3.4, 0.16);
    const wristBladesMesh = new THREE.InstancedMesh(wristBladeGeometry, weaponMaterial, 2);
    const wristBladeTransform = new THREE.Object3D();
    [-0.22, 0.22].forEach((offset, i) => {
      wristBladeTransform.position.set(0, 0, offset);
      wristBladeTransform.rotation.set(0, 0, -0.12);
      wristBladeTransform.updateMatrix();
      wristBladesMesh.setMatrixAt(i, wristBladeTransform.matrix);
    });
    wristBladesMesh.instanceMatrix.needsUpdate = true;
    wristBlades.add(wristBladesMesh);
    rack.add(wristBlades);

    // Prey (2022) : bouclier segmenté du Feral, présenté déployé en éventail sur
    // son brassard. Rangée basse, entre la combistick et le canon à plasma.
    if (!this.materialCache.has('bone:feral-shield')) {
      this.materialCache.set('bone:feral-shield', new THREE.MeshStandardMaterial({
        color: 0xcdbb8e,
        map: this.alloyTexture,
        roughness: 0.78,
        metalness: 0.16,
      }));
    }
    const boneMaterial = this.materialCache.get('bone:feral-shield');
    // Brassard + plaques fusionnés en une seule géométrie : un seul draw call
    // pour respecter le budget de rendu du hub.
    const segmentCount = 7;
    const fanSpan = Math.PI * 0.92;
    const parts = [];
    const bake = (geometry, rotation, offset) => {
      const baked = geometry.index ? geometry.toNonIndexed() : geometry;
      if (baked !== geometry) geometry.dispose();
      baked.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(...offset),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
        new THREE.Vector3(1, 1, 1),
      ));
      parts.push(baked);
    };
    bake(new THREE.CylinderGeometry(0.2, 0.24, 1.1, 10), [Math.PI / 2, 0, 0], [0, 0, 0]);
    for (let index = 0; index < segmentCount; index += 1) {
      bake(
        new THREE.CylinderGeometry(0.78, 0.78, 0.05, 6, 1, false, 0, (fanSpan / segmentCount) * 1.18),
        [-(Math.PI / 2 - fanSpan / 2 + (index * fanSpan) / segmentCount), 0, Math.PI / 2],
        [-0.06 - (index % 2) * 0.035, 0, 0],
      );
    }
    const merged = new THREE.BufferGeometry();
    for (const attribute of ['position', 'normal', 'uv']) {
      const itemSize = parts[0].getAttribute(attribute).itemSize;
      const total = parts.reduce((sum, part) => sum + part.getAttribute(attribute).array.length, 0);
      const array = new Float32Array(total);
      let cursor = 0;
      for (const part of parts) {
        array.set(part.getAttribute(attribute).array, cursor);
        cursor += part.getAttribute(attribute).array.length;
      }
      merged.setAttribute(attribute, new THREE.BufferAttribute(array, itemSize));
    }
    parts.forEach((part) => part.dispose());
    merged.computeBoundingSphere();
    const feralShield = new THREE.Mesh(merged, boneMaterial);
    feralShield.name = 'rack-feral-shield';
    feralShield.position.set(-0.62, 1.3, -1.35);
    feralShield.userData.segmentCount = segmentCount;
    feralShield.userData.sourceTier = 'SCREEN';
    feralShield.userData.sources = ['prey2022'];
    rack.add(feralShield);

    this.registerProp(rack, HUB_ZONES.FORGE, 'weapon-display', {
      weaponSilhouettes: ['combistick', 'smart-disc', 'plasma-caster', 'wrist-blades', 'feral-shield'],
    });
    parent.add(rack);
    return rack;
  }

  createArmoryForgeStation() {
    const forge = this.registerLandmark(
      HUB_ZONES.FORGE,
      new THREE.Group(),
      'Forge, maintenance et armurerie',
    );
    forge.position.set(49, 0, 12);
    // Fusion de la plateforme, l'anneau de confinement et le conduit d'extraction en 1 seul draw call
    const forgeStructParts = [];
    const bakeForgePart = (geo, rot, pos) => {
      const b = geo.index ? geo.toNonIndexed() : geo;
      if (b !== geo) geo.dispose();
      b.applyMatrix4(new THREE.Matrix4().compose(
        new THREE.Vector3(...pos),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
        new THREE.Vector3(1, 1, 1),
      ));
      forgeStructParts.push(b);
    };
    bakeForgePart(new THREE.BoxGeometry(15, 0.5, 13), [0, 0, 0], [0, 0.25, 0]);
    bakeForgePart(new THREE.TorusGeometry(2.25, 0.16, 6, 20), [Math.PI / 2, 0, 0], [-1, 4.5, 0]);
    bakeForgePart(new THREE.CylinderGeometry(1.1, 1.6, 5.2, 8), [0, 0, 0], [-1, 10.2, 0]);
    const forgeStructGeo = new THREE.BufferGeometry();
    for (const attr of ['position', 'normal', 'uv']) {
      const itemSize = forgeStructParts[0].getAttribute(attr).itemSize;
      const totalLen = forgeStructParts.reduce((s, p) => s + p.getAttribute(attr).array.length, 0);
      const arr = new Float32Array(totalLen);
      let off = 0;
      for (const p of forgeStructParts) { arr.set(p.getAttribute(attr).array, off); off += p.getAttribute(attr).array.length; }
      forgeStructGeo.setAttribute(attr, new THREE.BufferAttribute(arr, itemSize));
    }
    forgeStructParts.forEach((p) => p.dispose());
    forgeStructGeo.computeBoundingSphere();
    const forgeStructure = new THREE.Mesh(forgeStructGeo, this.createAlloyMaterial(0x323b43));
    forgeStructure.name = 'forge-platform-and-hood';
    forge.add(forgeStructure);
    const station = new THREE.Mesh(createMolecularForgeStationGeometry(), this.createAlloyMaterial(0x4a1914));
    station.name = 'molecular-forge-anvil-station';
    station.position.set(-1, 0.45, 0);
    forge.add(station);

    const forgeSignalGlows = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(1, 1, 1, 10),
      this.createSignalMaterial(SIGNAL_COLORS.forge, 0.84),
      2,
    );
    forgeSignalGlows.name = 'forge-signal-glows';
    const glowXf = new THREE.Object3D();
    glowXf.position.set(-1, 4, 0);
    glowXf.scale.set(1.8, 1.2, 1.8);
    glowXf.updateMatrix();
    forgeSignalGlows.setMatrixAt(0, glowXf.matrix);
    glowXf.position.set(-1, 7.55, 0);
    glowXf.scale.set(0.76, 0.18, 0.76);
    glowXf.updateMatrix();
    forgeSignalGlows.setMatrixAt(1, glowXf.matrix);
    forgeSignalGlows.instanceMatrix.needsUpdate = true;
    forge.add(forgeSignalGlows);

    const forgeLight = new THREE.PointLight(0xff8a18, 3, 15);
    forgeLight.name = 'forge-local-light';
    forgeLight.position.set(-1, 6.2, 0);
    forge.add(forgeLight);
    const anvil = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.25),
      new THREE.MeshBasicMaterial({ color: 0xffaa00, wireframe: true }),
    );
    anvil.name = 'molecular-forge-core';
    anvil.position.set(-1, 5.8, 0);
    forge.add(anvil);
    this.animatedProps.push({ mesh: anvil, speed: 1.15, huntId: 'forge', zoneId: HUB_ZONES.FORGE });

    const manipulatorTools = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.28, 1.35, 7),
      this.createSignalMaterial(0xff5a1e, 0.8),
      2,
    );
    manipulatorTools.name = 'forge-manipulator-tools';
    const toolXf = new THREE.Object3D();
    [-1, 1].forEach((side, idx) => {
      const manipulator = new THREE.Group();
      manipulator.name = `forge-manipulator-${side < 0 ? 'aft' : 'fore'}`;
      const armFrame = new THREE.Mesh(createForgeCollimatorArmGeometry(side), this.createAlloyMaterial(0x555c63));
      armFrame.name = `forge-manipulator-frame-${side < 0 ? 'aft' : 'fore'}`;
      manipulator.add(armFrame);
      manipulator.position.set(-4.1, 0, side * 1.7);
      forge.add(manipulator);

      toolXf.position.set(-4.1, 5.55, side * 1.7 + side * -2.8);
      toolXf.rotation.set(side * 0.45, 0, 0);
      toolXf.scale.set(1, 1, 1);
      toolXf.updateMatrix();
      manipulatorTools.setMatrixAt(idx, toolXf.matrix);
    });
    manipulatorTools.instanceMatrix.needsUpdate = true;
    forge.add(manipulatorTools);

    this.createWeaponRack(forge);
    this.createConsole(
      forge,
      new THREE.Vector3(-5.6, 0, 4.8),
      0,
      SIGNAL_COLORS.forge,
      'forge-control-console',
      HUB_ZONES.FORGE,
    );
    this.createCrate(forge, new THREE.Vector3(4.5, 0, 3.5), 0.72, 'forge-alloy-crate', HUB_ZONES.FORGE, SIGNAL_COLORS.forge);
    this.createCrate(forge, new THREE.Vector3(6.1, 0, 4.2), 0.55, 'forge-component-crate', HUB_ZONES.FORGE, 0x55ddff, { instanced: true });

    this.registerProp(forge, HUB_ZONES.FORGE, 'forge-workcell', { keepsMainAisleClear: true });
    this.group.add(forge);
  }

  createVehicleHangar() {
    const hangar = this.registerLandmark(
      HUB_ZONES.HANGAR,
      new THREE.Group(),
      'Hangar des véhicules de chasse',
    );
    hangar.position.set(-42, 0, 56);

    const craftMat = applySurfaceDetail(new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.alloyTexture,
      vertexColors: true,
      metalness: 0.78,
      roughness: 0.38,
    }), { kind: 'metal', repeat: [2, 2], normalStrength: 0.25 });

    const padRings = new THREE.InstancedMesh(
      new THREE.TorusGeometry(3.1, 0.1, 6, 22),
      this.createSignalMaterial(SIGNAL_COLORS.hangar, 0.72),
      2,
    );
    padRings.name = 'hangar-pad-rings';
    const ringXf = new THREE.Object3D();
    [-5, 4].forEach((padX, idx) => {
      ringXf.position.set(padX, 1.06, 0);
      ringXf.rotation.set(Math.PI / 2, 0, 0);
      ringXf.scale.set(1, 1, 1);
      ringXf.updateMatrix();
      padRings.setMatrixAt(idx, ringXf.matrix);
    });
    padRings.instanceMatrix.needsUpdate = true;
    hangar.add(padRings);

    const buildCraft = (x, z, scale, kind) => {
      const craft = new THREE.Group();
      craft.name = `hangar-${kind}`;
      const hullGeometry = kind === 'pod'
        ? createAvpDropPodHullGeometry()
        : kind === 'shuttle'
          ? createYautjaGunshipGeometry()
          : createYautjaScoutShipGeometry();
      const canonModel = hullGeometry.userData.canonModel;

      const craftParts = [];
      const bakeCraftPart = (geo, rot, pos, scl, hexColor) => {
        const b = geo.index ? geo.toNonIndexed() : geo;
        if (b !== geo) geo.dispose();
        b.applyMatrix4(new THREE.Matrix4().compose(
          new THREE.Vector3(...pos),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
          new THREE.Vector3(...scl),
        ));
        if (!b.getAttribute('normal')) b.computeVertexNormals();
        const cnt = b.getAttribute('position').count;
        if (!b.getAttribute('uv')) b.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(cnt * 2), 2));
        const col = new THREE.Color(hexColor);
        const colors = new Float32Array(cnt * 3);
        for (let i = 0; i < cnt; i += 1) { colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b; }
        b.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        craftParts.push(b);
      };
      bakeCraftPart(hullGeometry, [kind === 'pod' ? Math.PI / 2 : 0, 0, 0], [0, 0, 0], [1, 1, 1], 0x303840);
      bakeCraftPart(new THREE.SphereGeometry(kind === 'pod' ? 0.52 : 0.78, 8, 6), [0, 0, 0], [0, kind === 'pod' ? 1.15 : 0.92, kind === 'pod' ? 0.15 : 0.55], [1, 0.52, 1.45], 0x1aa7c5);
      bakeCraftPart(new THREE.CylinderGeometry(kind === 'pod' ? 0.55 : 0.82, kind === 'pod' ? 0.72 : 1.05, 0.65, 8), [Math.PI / 2, 0, 0], [0, 0, kind === 'pod' ? -3.15 : -3.1], [1, 1, 1], 0x20d8ff);
      const mergedCraft = new THREE.BufferGeometry();
      for (const attr of ['position', 'normal', 'uv', 'color']) {
        const itemSize = craftParts[0].getAttribute(attr).itemSize;
        const totalLen = craftParts.reduce((s, p) => s + p.getAttribute(attr).array.length, 0);
        const arr = new Float32Array(totalLen);
        let off = 0;
        for (const p of craftParts) { arr.set(p.getAttribute(attr).array, off); off += p.getAttribute(attr).array.length; }
        mergedCraft.setAttribute(attr, new THREE.BufferAttribute(arr, itemSize));
      }
      craftParts.forEach((p) => p.dispose());
      mergedCraft.computeBoundingSphere();
      mergedCraft.userData.canonModel = canonModel;
      craft.add(new THREE.Mesh(mergedCraft, craftMat));

      craft.position.set(x, 3.4, z);
      craft.scale.setScalar(scale);
      this.registerProp(craft, HUB_ZONES.HANGAR, 'vehicle-display', {
        vehicleKind: kind,
        canonModel,
      });
      hangar.add(craft);
      this.vehicleDisplays.push(craft);
      this.animatedProps.push({
        mesh: craft,
        speed: kind === 'pod' ? 0.22 : 0.12,
        bob: true,
        baseY: craft.position.y,
        phase: Math.abs(x) * 0.17,
        zoneId: HUB_ZONES.HANGAR,
      });
    };

    buildCraft(-5, 0, 0.72, 'scout');
    buildCraft(4, 0, 0.58, 'shuttle');
    buildCraft(0, 6, 0.65, 'pod');

    const gantryFrame = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 1),
      this.createAlloyMaterial(0x59636b),
      4,
    );
    gantryFrame.name = 'hangar-gantry-frame';
    const gXf = new THREE.Object3D();
    [
      { pos: [0, 8.6, -4.8], scale: [21, 0.45, 0.65] },
      { pos: [-9.2, 4.6, -4.8], scale: [0.5, 8, 0.5] },
      { pos: [9.2, 4.6, -4.8], scale: [0.5, 8, 0.5] },
      { pos: [0, -0.04, 0], scale: [24, 0.24, 13] },
    ].forEach(({ pos, scale }, idx) => {
      gXf.position.set(...pos);
      gXf.rotation.set(0, 0, 0);
      gXf.scale.set(...scale);
      gXf.updateMatrix();
      gantryFrame.setMatrixAt(idx, gXf.matrix);
    });
    gantryFrame.instanceMatrix.needsUpdate = true;
    hangar.add(gantryFrame);
    this.createConsole(
      hangar,
      new THREE.Vector3(-11, 0, -8),
      Math.PI,
      SIGNAL_COLORS.hangar,
      'hangar-traffic-console',
      HUB_ZONES.HANGAR,
    );
    this.createCrate(hangar, new THREE.Vector3(8.8, 0, 4.4), 0.62, 'hangar-hunt-supply-crate', HUB_ZONES.HANGAR, SIGNAL_COLORS.hangar, { instanced: true });
    this.createCrate(hangar, new THREE.Vector3(10.1, 0, 5), 0.46, 'hangar-fuel-cell-crate', HUB_ZONES.HANGAR, 0x8b43ff, { instanced: true });
    if (this._instancedCrates?.length) {
      const secondaryCrates = new THREE.InstancedMesh(
        createYautjaMunitionCrateGeometry(),
        this.createAlloyMaterial(0x353d43),
        this._instancedCrates.length,
      );
      secondaryCrates.name = 'secondary-cargo-crates';
      const cXf = new THREE.Object3D();
      this._instancedCrates.forEach((entry, idx) => {
        cXf.position.copy(entry.parent.position).add(entry.position);
        cXf.rotation.set(0, 0, 0);
        cXf.scale.setScalar(entry.scale);
        cXf.updateMatrix();
        secondaryCrates.setMatrixAt(idx, cXf.matrix);
      });
      secondaryCrates.instanceMatrix.needsUpdate = true;
      this.group.add(secondaryCrates);
    }
    if (this._crateLatches?.length) {
      const latchMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.energyTexture,
        emissive: 0xffffff,
        emissiveIntensity: 0.72,
        roughness: 0.24,
        metalness: 0.4,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const crateLatches = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.68, 0.3, 0.12),
        latchMat,
        this._crateLatches.length,
      );
      crateLatches.name = 'ship-crate-latches';
      const lXf = new THREE.Object3D();
      const lCol = new THREE.Color();
      this._crateLatches.forEach((entry, idx) => {
        lXf.position.set(
          entry.parent.position.x + entry.position.x,
          entry.parent.position.y + entry.position.y + 0.92 * entry.scale,
          entry.parent.position.z + entry.position.z + 1.04 * entry.scale,
        );
        lXf.rotation.set(0, 0, 0);
        lXf.scale.setScalar(entry.scale);
        lXf.updateMatrix();
        crateLatches.setMatrixAt(idx, lXf.matrix);
        crateLatches.setColorAt(idx, lCol.setHex(entry.accentColor));
      });
      crateLatches.instanceMatrix.needsUpdate = true;
      if (crateLatches.instanceColor) crateLatches.instanceColor.needsUpdate = true;
      this.group.add(crateLatches);
    }
    this.registerProp(hangar, HUB_ZONES.HANGAR, 'vehicle-bay', { vehicleCount: 3 });
    this.group.add(hangar);
  }

  createHangarExpansion() {
    const expansion = new THREE.Group();
    expansion.name = 'grand-hangar-extension';
    this.registerRoomObject(HUB_ZONES.HANGAR, expansion);

    const padTransforms = [];
    for (const craft of HANGAR_EXTENSION_CRAFT) {
      padTransforms.push({
        position: [craft.x, 0.22, craft.z],
        rotation: [Math.PI / 2, 0, 0],
        scale: [craft.radius / 4, craft.radius / 4, 1],
      });
      padTransforms.push({
        position: [craft.x, 0.25, craft.z],
        rotation: [Math.PI / 2, 0, 0],
        scale: [(craft.radius + 1.1) / 4, (craft.radius + 1.1) / 4, 1],
      });
    }
    this.createInstancedBatch(
      expansion,
      'grand-hangar-docking-rings',
      new THREE.TorusGeometry(4, 0.13, 6, 24),
      this.createSignalMaterial(SIGNAL_COLORS.hangar, 0.66),
      padTransforms,
      HUB_ZONES.HANGAR,
      'expanded-hangar',
      { dockingPads: HANGAR_EXTENSION_CRAFT.length },
    );

    const hullTransforms = HANGAR_EXTENSION_CRAFT.map((craft, index) => ({
      position: [craft.x, 3.7 + (index * 0.2), craft.z],
      rotation: [0, index === 1 ? 0.12 : -0.08, 0],
      scale: [1.18 + (index * 0.08), 1.18 + (index * 0.08), 1.32 + (index * 0.12)],
    }));
    this.createInstancedBatch(
      expansion,
      'hangar-parked-hunt-craft',
      createYautjaScoutShipGeometry(),
      this.createAlloyMaterial(0x303b43),
      hullTransforms,
      HUB_ZONES.HANGAR,
      'parked-hunt-craft',
      {
        craftIds: HANGAR_EXTENSION_CRAFT.map(({ id }) => id),
        canonModel: 'yautja_scout_ship_p2_avpr',
      },
    );

    const structureTransforms = [];
    HANGAR_EXTENSION_CRAFT.forEach((craft, index) => {
      for (const side of [-1, 1]) {
        structureTransforms.push({
          position: [craft.x + (side * (3.8 + index)), 3.3, craft.z],
          rotation: [0, index === 1 ? 0.12 : -0.08, side * -0.18],
          scale: [4.8 + index, 0.28, 2.1],
        });
      }
    });
    for (const x of [-62, -16]) {
      structureTransforms.push({ position: [x, 8, 60], scale: [0.65, 15.5, 0.65] });
    }
    structureTransforms.push({ position: [-39, 15.5, 60], scale: [46, 0.7, 0.8] });
    this.createInstancedBatch(
      expansion,
      'grand-hangar-gantry-and-wings',
      new THREE.BoxGeometry(1, 1, 1),
      this.createAlloyMaterial(0x5b666d),
      structureTransforms,
      HUB_ZONES.HANGAR,
      'hangar-docking-frames',
      { gantryClearance: 14.8 },
    );

    this.group.add(expansion);
  }

  createUtilityNetwork() {
    const utilities = new THREE.Group();
    utilities.name = 'utility-pipes-and-ducts';
    const pipeMaterial = this.createAlloyMaterial(0x46545d);
    const hotPipeMaterial = this.createAlloyMaterial(0x6d3229);
    const couplerMaterial = this.createSignalMaterial(0xff3b1d, 0.68);
    const hotPipes = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.4, 0.4, 57, 10),
      hotPipeMaterial,
      2,
    );
    hotPipes.name = 'utility-hot-pipe-instances';
    const coolPipes = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.28, 0.28, 57, 10),
      pipeMaterial,
      2,
    );
    coolPipes.name = 'utility-cool-pipe-instances';
    const couplers = new THREE.InstancedMesh(
      new THREE.TorusGeometry(0.58, 0.11, 6, 12),
      couplerMaterial,
      14,
    );
    couplers.name = 'utility-coupler-instances';
    const ducts = new THREE.InstancedMesh(
      new THREE.BoxGeometry(3.2, 1.2, 58),
      this.createAlloyMaterial(0x28343c),
      2,
    );
    ducts.name = 'utility-duct-instances';
    const vents = new THREE.InstancedMesh(
      new THREE.BoxGeometry(2.4, 0.18, 2.6),
      this.createAlloyMaterial(0x58636a),
      10,
    );
    vents.name = 'utility-vent-instances';

    // Les conduites restent plaquées aux murs pour préserver l'axe jouable x = 0.
    const transform = new THREE.Object3D();
    let wallIndex = 0;
    let couplerIndex = 0;
    let ventIndex = 0;
    for (const side of [-1, 1]) {
      transform.position.set(side * 35.1, 11.8, 0);
      transform.rotation.set(Math.PI / 2, 0, 0);
      transform.scale.set(1, 1, 1);
      transform.updateMatrix();
      hotPipes.setMatrixAt(wallIndex, transform.matrix);

      transform.position.set(side * 35.1, 14.4, 0);
      transform.updateMatrix();
      coolPipes.setMatrixAt(wallIndex, transform.matrix);
      wallIndex += 1;

      for (const z of [-27, -18, -9, 0, 9, 18, 27]) {
        transform.position.set(side * 35.1, 11.8, z);
        transform.rotation.set(0, Math.PI / 2, 0);
        transform.updateMatrix();
        couplers.setMatrixAt(couplerIndex, transform.matrix);
        couplerIndex += 1;
      }
    }
    let ductIndex = 0;
    for (const x of [-18, 18]) {
      transform.position.set(x, 25.8, 0);
      transform.rotation.set(0, 0, 0);
      transform.updateMatrix();
      ducts.setMatrixAt(ductIndex, transform.matrix);
      ductIndex += 1;
      for (const z of [-24, -12, 0, 12, 24]) {
        transform.position.set(x, 25.1, z);
        transform.updateMatrix();
        vents.setMatrixAt(ventIndex, transform.matrix);
        ventIndex += 1;
      }
    }
    for (const batch of [hotPipes, coolPipes, couplers, ducts, vents]) {
      batch.instanceMatrix.needsUpdate = true;
      batch.userData.instanceCount = batch.count;
      utilities.add(batch);
    }
    this.registerProp(utilities, HUB_ZONES.UTILITIES, 'utility-network', { wallMounted: true });
    this.group.add(utilities);
  }

  createNavigationBeacons() {
    const beaconGroup = new THREE.Group();
    beaconGroup.name = 'spatial-navigation-beacons';
    const definitions = [
      { id: 'beacon-hangar', position: [-32.5, 0, 37], color: SIGNAL_COLORS.hangar, pointsTo: HUB_ZONES.HANGAR },
      { id: 'beacon-forge', position: [32.5, 0, 4.5], color: SIGNAL_COLORS.forge, pointsTo: HUB_ZONES.FORGE },
      { id: 'beacon-vault-port', position: [-29, 0, -27], color: SIGNAL_COLORS.vault, pointsTo: HUB_ZONES.VAULT },
      { id: 'beacon-vault-starboard', position: [29, 0, -27], color: SIGNAL_COLORS.vault, pointsTo: HUB_ZONES.VAULT },
    ];
    const baseMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.62, 0.9, 1.2, 8),
      this.createAlloyMaterial(0x3f4850),
      definitions.length,
    );
    baseMesh.name = 'navigation-beacon-bases';
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.energyTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.24,
      metalness: 0.4,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    });
    const coreMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.24, 4.3, 8), coreMat, definitions.length);
    coreMesh.name = 'navigation-beacon-cores';
    const arrowMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.56, 1.4, 5), coreMat, definitions.length);
    arrowMesh.name = 'navigation-beacon-arrows';

    const xf = new THREE.Object3D();
    const tint = new THREE.Color();
    definitions.forEach(({ id, position, color, pointsTo }, index) => {
      const beacon = new THREE.Group();
      beacon.name = id;
      beacon.position.fromArray(position);
      this.registerProp(beacon, 'hub', 'navigation-beacon', { pointsTo });
      beaconGroup.add(beacon);

      xf.position.set(position[0], position[1] + 0.6, position[2]);
      xf.rotation.set(0, 0, 0);
      xf.scale.set(1, 1, 1);
      xf.updateMatrix();
      baseMesh.setMatrixAt(index, xf.matrix);

      xf.position.set(position[0], position[1] + 3.25, position[2]);
      xf.updateMatrix();
      coreMesh.setMatrixAt(index, xf.matrix);
      coreMesh.setColorAt(index, tint.setHex(color));

      xf.position.set(position[0], position[1] + 5.9, position[2]);
      xf.rotation.set(0, 0, index % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
      xf.updateMatrix();
      arrowMesh.setMatrixAt(index, xf.matrix);
      arrowMesh.setColorAt(index, tint.setHex(color));
    });
    baseMesh.instanceMatrix.needsUpdate = true;
    coreMesh.instanceMatrix.needsUpdate = true;
    arrowMesh.instanceMatrix.needsUpdate = true;
    if (coreMesh.instanceColor) coreMesh.instanceColor.needsUpdate = true;
    if (arrowMesh.instanceColor) arrowMesh.instanceColor.needsUpdate = true;
    beaconGroup.add(baseMesh, coreMesh, arrowMesh);
    this.group.add(beaconGroup);
  }

  createGameplayLayout() {
    this.bounds = Object.freeze({
      minX: -66.5,
      maxX: 66.5,
      minZ: -86.5,
      maxZ: 86.5,
    });

    const colliders = [];
    const definitions = Object.values(HUNT_DEFINITIONS);
    const pedestalRadius = 0.96;
    definitions.forEach((definition, index) => {
      const { x, z } = getMissionStationPosition(index, definitions.length);
      colliders.push({
        id: 'mission-pedestal-' + definition.id,
        type: 'circle',
        x,
        z,
        radius: pedestalRadius,
      });
    });

    colliders.push(
      { id: 'trophy-vault-wall', type: 'box', x: -21.5, z: -33, halfWidth: 14.5, halfDepth: 1 },
      { id: 'trophy-vault-wall-starboard', type: 'box', x: 21.5, z: -33, halfWidth: 14.5, halfDepth: 1 },
      { id: 'sanctuary-trophy-wall-north', type: 'box', x: 45.5, z: -83, halfWidth: 17.5, halfDepth: 1 },
      { id: 'vault-reliquary', type: 'circle', x: -11, z: -27.2, radius: 1.85 },
      { id: 'forge-core', type: 'box', x: 48, z: 12, halfWidth: 3.75, halfDepth: 2.5 },
      { id: 'forge-weapon-rack', type: 'box', x: 58.2, z: 10.5, halfWidth: 0.6, halfDepth: 8 },
      { id: 'forge-manipulator-aft', type: 'circle', x: 44.9, z: 10.3, radius: 0.9 },
      { id: 'forge-manipulator-fore', type: 'circle', x: 44.9, z: 13.7, radius: 0.9 },
      { id: 'forge-control-console', type: 'box', x: 43.4, z: 16.8, halfWidth: 1.6, halfDepth: 0.9 },
      { id: 'forge-alloy-crate', type: 'circle', x: 53.5, z: 15.5, radius: 1.2 },
      { id: 'forge-component-crate', type: 'circle', x: 55.1, z: 16.2, radius: 0.9 },
      { id: 'hangar-scout', type: 'circle', x: -47, z: 56, radius: 3.2 },
      { id: 'hangar-shuttle', type: 'circle', x: -38, z: 56, radius: 3.2 },
      { id: 'hangar-pod', type: 'circle', x: -42, z: 62, radius: 2.4 },
      { id: 'hangar-gantry-port', type: 'circle', x: -51.2, z: 51.2, radius: 0.8 },
      { id: 'hangar-gantry-starboard', type: 'circle', x: -32.8, z: 51.2, radius: 0.8 },
      { id: 'hangar-traffic-console', type: 'box', x: -53, z: 48, halfWidth: 1.6, halfDepth: 0.9 },
      { id: 'hangar-supply-crate', type: 'circle', x: -33.2, z: 60.4, radius: 1.2 },
      { id: 'hangar-fuel-crate', type: 'circle', x: -31.9, z: 61, radius: 0.9 },
      { id: 'beacon-hangar', type: 'circle', x: -32.5, z: 37, radius: 0.9 },
      { id: 'beacon-forge', type: 'circle', x: 32.5, z: 4.5, radius: 0.9 },
      { id: 'beacon-vault-port', type: 'circle', x: -29, z: -27, radius: 0.9 },
      { id: 'beacon-vault-starboard', type: 'circle', x: 29, z: -27, radius: 0.9 },
    );

    BULKHEAD_SEGMENTS.forEach((collider) => colliders.push(collider));
    for (const console of SERVICE_CONSOLE_LAYOUT) colliders.push({
      id: console.id, type: 'box', x: console.x, z: console.z,
      halfWidth: Math.abs(Math.sin(console.yaw)) > 0.5 ? 0.7 : 1.6,
      halfDepth: Math.abs(Math.sin(console.yaw)) > 0.5 ? 1.6 : 0.7,
    });
    for (let index = 0; index < 10; index++) {
      const angle = -Math.PI * 0.72 + Math.PI * 1.44 * index / 9;
      colliders.push({ id: `cockpit-console-${index}`, type: 'circle',
        x: Math.sin(angle) * 14, z: -70 + Math.cos(angle) * 8, radius: 1.875 });
    }
    for (let index = 0; index < 16; index++) {
      const angle = index / 16 * Math.PI * 2;
      colliders.push({ id: `reactor-conduction-rod-${index}`, type: 'circle',
        x: 43 + Math.cos(angle) * 8.2, z: 60 + Math.sin(angle) * 8.2, radius: 0.38 });
    }
    for (const door of PRESSURE_DOORS) {
      for (const side of [-1, 1]) colliders.push({
        id: `${door.id}-jamb-${side < 0 ? 'port' : 'starboard'}`, type: 'box',
        x: door.position.x + (door.axis === 'x' ? side * door.width * 0.5 : 0),
        z: door.position.z + (door.axis === 'z' ? side * door.width * 0.5 : 0),
        halfWidth: door.axis === 'x' ? 0.325 : 0.6,
        halfDepth: door.axis === 'z' ? 0.325 : 0.6,
      });
    }
    PERCH_POINTS.forEach((perch) => colliders.push({
      id: `${perch.id}-support`,
      type: 'circle',
      x: perch.x,
      z: perch.z,
      radius: 0.72,
    }));

    colliders.push(
      { id: 'bridge-pilot-throne', type: 'circle', x: 0, z: -66, radius: 2.5 },
      { id: 'cleaner-surgery-slab', type: 'box', x: 49, z: -24, halfWidth: 4.2, halfDepth: 1.8 },
      { id: 'engine-reactor-core', type: 'circle', x: 43, z: 60, radius: 5.4 },
      { id: 'rear-pressure-hatch-seal', type: 'box', x: 0, z: 82, halfWidth: 5, halfDepth: 0.6 },
      { id: 'rear-airlock-hatch', type: 'box', x: 0, z: 84.5, halfWidth: 8.8, halfDepth: 0.75 },
    );
    for (const x of [-59, -45]) {
      for (const z of [-46, -39.5, -33, -15, -10]) {
        colliders.push({ id: `cryo-pod-${x}-${z}`, type: 'circle', x, z, radius: 1.65 });
      }
      for (const z of [-1, 5, 21, 29]) {
        colliders.push({ id: `escape-pod-${x}-${z}`, type: 'circle', x, z, radius: 2.2 });
      }
    }
    for (const x of [41, 47, 53, 59]) {
      for (const z of [-36, -13]) {
        colliders.push({ id: `cleaner-canister-${x}-${z}`, type: 'circle', x, z, radius: 1.35 });
      }
    }
    HANGAR_EXTENSION_CRAFT.forEach((craft) => colliders.push({
      id: craft.id,
      type: 'circle',
      x: craft.x,
      z: craft.z,
      radius: craft.radius,
    }));
    colliders.push({ id: 'armory-loadout-lockers', type: 'box', x: 62.2, z: 14, halfWidth: 2.2, halfDepth: 16 });
    colliders.push({ id: 'armory-aft-issue-lockers', type: 'box', x: 49, z: 27, halfWidth: 10, halfDepth: 1.2 });
    this.colliders = Object.freeze(colliders.map((collider) => Object.freeze(collider)));

    this.stations = Object.freeze([
      Object.freeze({
        id: HUB_ZONES.MISSIONS,
        interactionType: 'contracts',
        label: 'Nexus des contrats',
        prompt: 'OUVRIR LES CONTRATS DU NEXUS [E]',
        position: new THREE.Vector3(0, 0, -5),
        interactionRadius: 4.6,
      }),
      Object.freeze({
        id: HUB_ZONES.FORGE,
        interactionType: 'forge',
        label: 'Forge et armurerie',
        prompt: 'ACCÉDER À LA FORGE ET À L’ARMURERIE [E]',
        position: new THREE.Vector3(43.4, 0, 20.6),
        interactionRadius: 4.8,
      }),
      Object.freeze({
        id: HUB_ZONES.VAULT,
        interactionType: 'trophies',
        label: 'Galerie des trophées',
        prompt: 'CONSULTER LA GALERIE DES TROPHÉES [E]',
        position: new THREE.Vector3(-18, 0, -26),
        interactionRadius: 4.5,
      }),
      Object.freeze({
        id: HUB_ZONES.HANGAR,
        interactionType: 'hangar',
        label: 'Hangar des véhicules',
        prompt: 'INSPECTER LE HANGAR DE CHASSE [E]',
        position: new THREE.Vector3(-53, 0, 44),
        interactionRadius: 5,
      }),
    ]);

    this.compartmentStations = Object.freeze([
      Object.freeze({
        id: 'bridge-navigation',
        zoneId: 'bridge-cockpit',
        interactionType: 'navigation',
        label: 'Navigation stellaire',
        prompt: 'CONSULTER LA NAVIGATION STELLAIRE [E]',
        position: new THREE.Vector3(0, 0, -58.5),
        interactionRadius: 5.4,
      }),
      Object.freeze({
        id: 'apex-wing-control',
        zoneId: HUB_ZONES.APEX_CONTRACTS,
        interactionType: 'contracts',
        label: 'Aile des contrats d’élite',
        prompt: 'CONSULTER L’AILE DES CONTRATS D’ÉLITE [E]',
        position: new THREE.Vector3(-35, 0, -59.5),
        interactionRadius: 5.2,
      }),
      Object.freeze({
        id: 'sanctuary-archive-control',
        zoneId: HUB_ZONES.TROPHY_SANCTUARY,
        interactionType: 'trophies',
        label: 'Sanctuaire des trophées d’élite',
        prompt: 'CONSULTER LE SANCTUAIRE DES TROPHÉES D’ÉLITE [E]',
        position: new THREE.Vector3(35, 0, -59.5),
        interactionRadius: 5.2,
      }),
      Object.freeze({
        id: 'cryo-control',
        zoneId: 'cryo-gallery',
        interactionType: 'cryo',
        label: 'Contrôle de la cryostase',
        prompt: 'INSPECTER LES CHASSEURS EN CRYOSTASE [E]',
        position: new THREE.Vector3(-50.5, 0, -23),
        interactionRadius: 6,
      }),
      Object.freeze({
        id: 'escape-pod-control',
        zoneId: 'escape-pod-bay',
        interactionType: 'escape_pods',
        label: 'Contrôle des pods de traque',
        prompt: 'INSPECTER LES PODS DE TRAQUE [E]',
        position: new THREE.Vector3(-50.5, 0, 14),
        interactionRadius: 6,
      }),
      Object.freeze({
        id: 'cleaner-lab-control',
        zoneId: 'cleaner-medbay',
        interactionType: 'cleaner_lab',
        label: 'Baie médicale et laboratoire Cleaner',
        prompt: 'CONSULTER LA BAIE MÉDICALE ET MEDICOMP [E]',
        position: new THREE.Vector3(49, 0, -18),
        interactionRadius: 5.8,
      }),
      Object.freeze({
        id: 'engine-core-control',
        zoneId: 'engine-core',
        interactionType: 'core',
        label: 'Noyau énergétique',
        prompt: 'DIAGNOSTIQUER LE NOYAU ÉNERGÉTIQUE [E]',
        position: new THREE.Vector3(31.8, 0, 60),
        interactionRadius: 6.5,
      }),
      Object.freeze({
        id: 'rear-airlock-control',
        zoneId: 'rear-airlock',
        interactionType: 'airlock',
        label: 'Sas arrière',
        prompt: 'INSPECTER LE SAS ARRIÈRE [E]',
        position: new THREE.Vector3(5.5, 0, 73),
        interactionRadius: 5.2,
      }),
    ]);
    // Each visible contract pedestal is an actual preparation console. The
    // approach point stays outside its solid shell, on the control-panel side.
    const contracts = Object.values(HUNT_DEFINITIONS);
    this.missionStations = Object.freeze(contracts.map((hunt, index) => {
      const { x, z, approachX, approachZ, rotation, zoneId } = getMissionStationPosition(index, contracts.length);
      return Object.freeze({
        id: `contract-console-${hunt.id}`,
        zoneId,
        interactionType: 'mission_contract',
        huntId: hunt.id,
        label: hunt.name,
        prompt: `PRÉPARER : ${hunt.name.toLocaleUpperCase('fr')} [E]`,
        position: new THREE.Vector3(approachX, 0, approachZ ?? z),
        consolePosition: new THREE.Vector3(x + Math.sin(rotation) * 1.72, 3.4, z + Math.cos(rotation) * 1.72),
        consoleYaw: rotation,
        consolePitch: -Math.PI / 2 + 0.38,
        interactionRadius: 1.98,
      });
    }));
    const services = { contracts: 'contracts', forge: 'crafting', trophies: 'codex', hangar: 'hangar',
      navigation: 'navigation', cryo: 'restore_vitals', escape_pods: 'prepare_hunt', cleaner_lab: 'medical',
      core: 'recharge', airlock: 'airlock', mission_contract: 'prepare_hunt' };
    const terminals = {
      'armory-forge': new THREE.Vector3(43.4, 2.9, 16.72),
      'vehicle-hangar': new THREE.Vector3(-53, 2.9, 48.08),
    };
    for (const entry of SERVICE_CONSOLE_LAYOUT) terminals[entry.stationId] = new THREE.Vector3(
      entry.x + Math.sin(entry.yaw) * 0.82, 3.1, entry.z + Math.cos(entry.yaw) * 0.82);
    const enrich = station => Object.freeze({ ...station,
      zoneId: station.zoneId ?? station.id,
      serviceId: services[station.interactionType] ?? station.interactionType,
      consoleId: SERVICE_CONSOLE_LAYOUT.find(entry => entry.stationId === station.id)?.id
        ?? (station.huntId ? `mission-station-${station.huntId}`
          : station.id === HUB_ZONES.FORGE ? 'forge-control-console' : 'hangar-traffic-console'),
      approachPosition: station.position.clone(),
      consolePosition: station.consolePosition ?? terminals[station.id] ?? station.position.clone().setY(3.4),
      consoleYaw: station.consoleYaw ?? SERVICE_CONSOLE_LAYOUT.find(entry => entry.stationId === station.id)?.yaw
        ?? (station.id === HUB_ZONES.HANGAR ? Math.PI : 0),
      // The console's non-uniform Y scale also changes its world normal.
      consolePitch: station.consolePitch ?? (station.id === HUB_ZONES.FORGE || station.id === HUB_ZONES.HANGAR
        ? -Math.atan2(Math.cos(0.48) / 1.65, Math.sin(0.48)) : 0),
      accessLabel: station.interactionType === 'airlock' ? 'Inspection autorisée · écoutille extérieure scellée' : 'Accès du clan autorisé',
      available: true,
    });
    this.stations = Object.freeze(this.stations.map(enrich));
    this.compartmentStations = Object.freeze(this.compartmentStations.map(enrich));
    this.missionStations = Object.freeze(this.missionStations.map(enrich));
    this.allStations = Object.freeze([...this.stations, ...this.compartmentStations, ...this.missionStations]);
    this.navigation = new ShipNavigation(this.bounds, this.colliders);
  }

  createServiceTerminals() {
    const terminals = new THREE.Group();
    terminals.name = 'ship-functional-service-terminals';
    const transforms = SERVICE_CONSOLE_LAYOUT.map(entry => ({
      position: [entry.x, 1.4, entry.z], rotation: [0, entry.yaw, 0],
    }));
    this.createInstancedBatch(terminals, 'service-terminal-solid-housings', createHubPanelGeometry(3.2, 2.8, 1.4, 0.18),
      this.createAlloyMaterial(0x34454d), transforms, 'hub', 'service-terminal-housings',
      { collisionMatched: true, stationIds: SERVICE_CONSOLE_LAYOUT.map(entry => entry.stationId) });
    for (const entry of SERVICE_CONSOLE_LAYOUT) {
      if (this.group.getObjectByName(entry.id)) continue;
      const anchor = new THREE.Group(); anchor.name = entry.id; anchor.position.set(entry.x, 0, entry.z);
      this.registerProp(anchor, this.getStation(entry.stationId).zoneId, 'interactive-console', { consoleId: entry.id, stationId: entry.stationId });
      terminals.add(anchor);
    }
    this.group.add(terminals);
  }

  constrainPlayer(position, playerRadius = 1.8) {
    if (!position?.isVector3 || this.disposed) return position;
    const radius = Math.max(0, Number(playerRadius) || 0);
    const clampToBounds = () => {
      position.x = THREE.MathUtils.clamp(
        position.x,
        this.bounds.minX + radius,
        this.bounds.maxX - radius,
      );
      position.z = THREE.MathUtils.clamp(
        position.z,
        this.bounds.minZ + radius,
        this.bounds.maxZ - radius,
      );
    };

    clampToBounds();
    const originX = position.x;
    const originZ = position.z;
    const touchedColliders = new Set();
    const overlaps = (x, z, collider) => collider.type === 'box'
      ? Math.abs(x - collider.x) < collider.halfWidth + radius - 0.00001
        && Math.abs(z - collider.z) < collider.halfDepth + radius - 0.00001
      : Math.hypot(x - collider.x, z - collider.z) < collider.radius + radius - 0.00001;
    for (let iteration = 0; iteration < 8; iteration += 1) {
      let resolvedCollision = false;
      for (const collider of this.colliders) {
        if (collider.type === 'box') {
          const expandedX = collider.halfWidth + radius;
          const expandedZ = collider.halfDepth + radius;
          const offsetX = position.x - collider.x;
          const offsetZ = position.z - collider.z;
          if (Math.abs(offsetX) >= expandedX || Math.abs(offsetZ) >= expandedZ) continue;

          touchedColliders.add(collider);
          const pushX = expandedX - Math.abs(offsetX);
          const pushZ = expandedZ - Math.abs(offsetZ);
          const exitX = collider.x + (offsetX < 0 ? -expandedX : expandedX);
          const exitZ = collider.z + (offsetZ < 0 ? -expandedZ : expandedZ);
          const xFits = exitX >= this.bounds.minX + radius && exitX <= this.bounds.maxX - radius;
          const zFits = exitZ >= this.bounds.minZ + radius && exitZ <= this.bounds.maxZ - radius;
          // Ne pas repousser dans la coque : le clamp annulerait la correction
          // à chaque frame et emprisonnerait le joueur contre la cloison.
          if (xFits && (!zFits || pushX <= pushZ)) position.x = exitX;
          else if (zFits) position.z = exitZ;
          else {
            position.x = collider.x - (offsetX < 0 ? -expandedX : expandedX);
          }
          resolvedCollision = true;
          continue;
        }

        const dx = position.x - collider.x;
        const dz = position.z - collider.z;
        const minDistance = collider.radius + radius;
        const distanceSquared = (dx * dx) + (dz * dz);
        if (distanceSquared >= minDistance * minDistance) continue;
        touchedColliders.add(collider);
        const distance = Math.sqrt(distanceSquared);
        const normalX = distance > 0.0001 ? dx / distance : 1;
        const normalZ = distance > 0.0001 ? dz / distance : 0;
        position.x = collider.x + (normalX * minDistance);
        position.z = collider.z + (normalZ * minDistance);
        resolvedCollision = true;
      }
      clampToBounds();
      if (!resolvedCollision) break;
    }
    // Deux capsules rapprochées peuvent se renvoyer le joueur exactement
    // sur leur axe commun. Chercher alors une sortie libre autour des seuls
    // obstacles touchés, au lieu de répéter cette oscillation indéfiniment.
    if (this.colliders.some((collider) => overlaps(position.x, position.z, collider))) {
      let best = null;
      let bestDistance = Infinity;
      const consider = (x, z) => {
        if (x < this.bounds.minX + radius || x > this.bounds.maxX - radius
          || z < this.bounds.minZ + radius || z > this.bounds.maxZ - radius) return;
        const distance = (x - originX) ** 2 + (z - originZ) ** 2;
        if (distance >= bestDistance || this.colliders.some((collider) => overlaps(x, z, collider))) return;
        best = { x, z };
        bestDistance = distance;
      };
      for (const collider of touchedColliders) {
        if (collider.type === 'box') {
          const extentX = collider.halfWidth + radius + 0.001;
          const extentZ = collider.halfDepth + radius + 0.001;
          for (const side of [-1, 1]) {
            consider(collider.x + side * extentX, originZ);
            consider(originX, collider.z + side * extentZ);
            for (const other of [-1, 1]) consider(collider.x + side * extentX, collider.z + other * extentZ);
          }
        } else {
          const distance = collider.radius + radius + 0.001;
          for (let index = 0; index < 32; index += 1) {
            const angle = index * Math.PI / 16;
            consider(collider.x + Math.cos(angle) * distance, collider.z + Math.sin(angle) * distance);
          }
        }
      }
      if (best) position.set(best.x, 0, best.z);
    }
    position.y = 0;
    return position;
  }

  resolveCameraObstruction(anchor, cameraPosition, padding = 0.4) {
    if (this.disposed || !anchor?.isVector3 || !cameraPosition?.isVector3) return null;
    const distance = anchor.distanceTo(cameraPosition);
    if (distance < 0.0001) return null;
    if (!this.cameraOcclusion) {
      this.group.updateMatrixWorld(true);
      const entries = [];
      const animated = new Set(this.animatedProps.map(({ mesh }) => mesh));
      const instance = new THREE.Matrix4();
      this.group.traverse((object) => {
        if (!object.isMesh || object.userData.cameraOcclusion === false || !object.geometry?.getAttribute('position')) return;
        // Les hologrammes et trophées animés ne sont pas des murs de caméra.
        for (let parent = object; parent && parent !== this.group; parent = parent.parent) {
          if (animated.has(parent)) return;
        }
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        if (!materials.some((material) => material && material.opacity >= 0.95 && !material.wireframe)) return;
        object.geometry.computeBoundingBox();
        const count = object.isInstancedMesh ? object.count : 1;
        for (let index = 0; index < count; index += 1) {
          const matrix = object.matrixWorld.clone();
          if (object.isInstancedMesh) {
            object.getMatrixAt(index, instance);
            matrix.multiply(instance);
          }
          entries.push({
            geometry: object.geometry,
            material: object.material,
            matrix,
            bounds: object.geometry.boundingBox.clone().applyMatrix4(matrix),
          });
        }
      });
      this.cameraOcclusion = {
        entries,
        raycaster: new THREE.Raycaster(),
        proxy: entries.length ? new THREE.Mesh(entries[0].geometry, entries[0].material) : null,
        direction: new THREE.Vector3(),
        boundsHit: new THREE.Vector3(),
        intersections: [],
      };
    }
    const cache = this.cameraOcclusion;
    const raycaster = cache.raycaster;
    cache.direction.copy(cameraPosition).sub(anchor).divideScalar(distance);
    raycaster.set(anchor, cache.direction);
    raycaster.near = 0;
    raycaster.far = distance;
    let nearest = distance;
    let blocked = false;
    for (const entry of cache.entries) {
      const hit = raycaster.ray.intersectBox(entry.bounds, cache.boundsHit);
      if (!hit || (!entry.bounds.containsPoint(anchor) && anchor.distanceToSquared(hit) > nearest * nearest)) continue;
      const proxy = cache.proxy;
      proxy.geometry = entry.geometry;
      proxy.material = entry.material;
      proxy.matrixWorld.copy(entry.matrix);
      cache.intersections.length = 0;
      proxy.raycast(raycaster, cache.intersections);
      for (const intersection of cache.intersections) {
        const material = Array.isArray(entry.material)
          ? entry.material[intersection.face?.materialIndex ?? 0]
          : entry.material;
        if (!material || material.opacity < 0.95 || material.wireframe || intersection.distance >= nearest) continue;
        nearest = intersection.distance;
        blocked = true;
      }
    }
    if (!blocked) return null;
    const clearance = Math.max(0, Number(padding) || 0);
    return anchor.clone().addScaledVector(cache.direction, Math.max(0, nearest - clearance));
  }

  getNearbyStation(position, maxDistance = Infinity) {
    if (!position?.isVector3 || this.disposed) return null;
    const requestedLimit = Number.isFinite(maxDistance) ? Math.max(0, maxDistance) : Infinity;
    let nearest = null;
    let nearestDistance = Infinity;
    for (const station of this.allStations) {
      const distance = Math.hypot(
        position.x - station.position.x,
        position.y - station.position.y,
        position.z - station.position.z,
      );
      const interactionLimit = Math.min(station.interactionRadius, requestedLimit);
      if (distance > interactionLimit || distance >= nearestDistance) continue;
      if (!this.navigation.isSegmentClear(position, station.approachPosition)) continue;
      nearest = station;
      nearestDistance = distance;
    }
    return nearest;
  }

  getStations() {
    return this.allStations;
  }

  getStation(id) {
    return this.allStations.find(station => station.id === id) ?? null;
  }

  getNavigationRoute(from, stationId, { radius = 1.8 } = {}) {
    const station = this.getStation(stationId);
    const empty = { status: 'invalid', stationId, label: station?.label ?? '', zoneId: station?.zoneId ?? null,
      points: [], distanceUnits: 0, distanceMeters: 0, doorIds: [] };
    if (this.disposed || !station || !from?.isVector3) return empty;
    const navigation = Math.abs(radius - 1.8) < 1e-6 ? this.navigation : new ShipNavigation(this.bounds, this.colliders, { radius });
    const points = navigation.findRoute(from, station.approachPosition);
    if (!points) return { ...empty, status: 'unreachable' };
    const distanceUnits = points.slice(1).reduce((total, point, index) => total + point.distanceTo(points[index]), 0);
    const crossings = [];
    points.slice(1).forEach((point, index) => this.doors.forEach(door => {
      if (door.state !== 'open') return;
      const start = points[index];
      const normal = door.axis === 'x' ? 'z' : 'x', along = door.axis === 'x' ? 'x' : 'z';
      const delta = point[normal] - start[normal];
      if (Math.abs(delta) < 1e-8) return;
      const t = (door.position[normal] - start[normal]) / delta;
      if (t >= 0 && t <= 1 && Math.abs(start[along] + (point[along] - start[along]) * t - door.position[along]) <= door.width / 2) {
        crossings.push({ id: door.id, progress: index + t });
      }
    }));
    const doorIds = [...new Set(crossings.sort((left, right) => left.progress - right.progress).map(crossing => crossing.id))];
    return { status: 'ready', stationId, label: station.label, zoneId: station.zoneId,
      points, distanceUnits, distanceMeters: distanceUnits / WORLD_UNITS_PER_METER, doorIds };
  }

  getNavigationSnapshot(position) {
    return { zone: this.getZoneAt(position), bounds: this.bounds, zones: this.zones, doors: this.doors,
      unitsPerMeter: WORLD_UNITS_PER_METER,
      stations: this.allStations.map(station => ({
        id: station.id, label: station.label, zoneId: station.zoneId, serviceId: station.serviceId,
        position: station.position.clone(), approachPosition: station.approachPosition.clone(),
        consolePosition: station.consolePosition.clone(), accessLabel: station.accessLabel, available: station.available,
      })),
    };
  }

  setTerminalContext(context = {}) {
    return this.shipInteriorDetail?.updateTerminalContext(context) ?? false;
  }

  setNavigationRoute(route = null) {
    return this.shipInteriorDetail?.setNavigationRoute(route) ?? false;
  }

  setShadowQuality(quality) {
    return this.shipInteriorDetail?.setShadowQuality(quality) ?? false;
  }

  getBounds() {
    return this.bounds;
  }

  getColliders() {
    return this.colliders;
  }

  getZones() {
    return this.zones;
  }

  getDoors() {
    return this.doors;
  }

  getPerches() {
    return this.perches;
  }

  getZoneAt(position) {
    if (!position?.isVector3 || this.disposed) return null;
    return this.zones.find(({ bounds }) => (
      position.x >= bounds.minX
      && position.x <= bounds.maxX
      && position.z >= bounds.minZ
      && position.z <= bounds.maxZ
    )) ?? null;
  }

  indexStreamedInstancedMeshes() {
    const STREAMED_BATCH_NAMES = new Set([
      'navigation-route-instances',
      'ceiling-strip-instances',
      'structural-pillar-instances',
      'structural-brace-instances',
      'structural-slit-instances',
      'structural-crown-instances',
      'rear-pressure-hatch-seal-slab',
      'corridor-biometric-light-instances',
      'extended-utility-pipe-instances',
      'ritual-perch-stems',
      'ritual-perch-platforms',
      'armory-loadout-locker-instances',
      'secondary-cargo-crates',
      'ship-crate-latches',
      'utility-hot-pipe-instances',
      'utility-cool-pipe-instances',
      'utility-coupler-instances',
      'utility-duct-instances',
      'utility-vent-instances',
      'navigation-beacon-bases',
      'navigation-beacon-cores',
      'navigation-beacon-arrows',
      'pressure-door-seal-trim',
      'pressure-door-system-displays',
      'ship-pressure-door-crowns',
      'ship-console-status-leds',
      'ship-terminal-armored-bezels',
      'ship-terminal-liaison-indicators',
      'deck-recessed-joints',
      'ship-captive-fasteners',
      'bulkhead-service-panels',
      'bulkhead-vent-louvers',
      'perforated-deck-grille-instances',
      'extended-utility-couplers',
      'bulkhead-armor-scales',
      'segmented-deck-plates',
      'ship-deck-finish-1',
      'ship-deck-finish-2',
      'ship-room-vault-shells',
      'ship-room-transverse-ribs',
      'ship-suspended-service-cables',
      'ship-conduit-retainer-collars',
      'ship-bulkhead-service-grilles',
      'ship-overhead-light-casings',
      'ship-overhead-light-diffusers',
      'ship-static-ambient-contact-decals',
    ]);
    this.group.updateMatrixWorld(true);
    const records = [];
    const instanceMatrix = new THREE.Matrix4();
    const worldMatrix = new THREE.Matrix4();
    const worldPos = new THREE.Vector3();
    const margin = 2.6;
    const roomZones = this.zones.filter((zone) => zone.id !== 'spine-corridor');

    this.group.traverse((object) => {
      if (!object.isInstancedMesh || !STREAMED_BATCH_NAMES.has(object.name) || object.count <= 0) return;
      const fullCount = object.count;
      const matrices = new Float32Array(object.instanceMatrix.array);
      const colors = object.instanceColor ? new Float32Array(object.instanceColor.array) : null;
      const instanceZones = new Array(fullCount);

      for (let i = 0; i < fullCount; i += 1) {
        object.getMatrixAt(i, instanceMatrix);
        worldMatrix.multiplyMatrices(object.matrixWorld, instanceMatrix);
        worldPos.setFromMatrixPosition(worldMatrix);
        const touched = [];
        for (const zone of roomZones) {
          const b = zone.bounds;
          if (worldPos.x >= b.minX - margin && worldPos.x <= b.maxX + margin
            && worldPos.z >= b.minZ - margin && worldPos.z <= b.maxZ + margin) {
            touched.push(zone.id);
          }
        }
        instanceZones[i] = touched.length ? touched : ['spine-corridor'];
      }
      object.userData._streamFullCount = fullCount;
      records.push({ mesh: object, fullCount, matrices, colors, instanceZones });
    });
    this.roomStreaming.instancedRecords = records;
  }

  applyInstancedRoomStreaming(loadedRooms, spineVisible) {
    const records = this.roomStreaming.instancedRecords;
    if (!records?.length) return;
    for (const record of records) {
      const { mesh, fullCount, matrices, colors, instanceZones } = record;
      const dstMat = mesh.instanceMatrix.array;
      const dstCol = mesh.instanceColor?.array ?? null;
      let activeCount = 0;
      for (let i = 0; i < fullCount; i += 1) {
        const zones = instanceZones[i];
        let keep = false;
        for (let z = 0; z < zones.length; z += 1) {
          const zid = zones[z];
          if (loadedRooms.has(zid) || (spineVisible && zid === 'spine-corridor')) {
            keep = true;
            break;
          }
        }
        if (!keep) continue;
        const srcOff = i * 16;
        const dstOff = activeCount * 16;
        for (let k = 0; k < 16; k += 1) dstMat[dstOff + k] = matrices[srcOff + k];
        if (colors && dstCol) {
          const cSrc = i * 3;
          const cDst = activeCount * 3;
          dstCol[cDst] = colors[cSrc];
          dstCol[cDst + 1] = colors[cSrc + 1];
          dstCol[cDst + 2] = colors[cSrc + 2];
        }
        activeCount += 1;
      }
      mesh.count = activeCount;
      mesh.visible = activeCount > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  restoreInstancedRoomStreaming() {
    const records = this.roomStreaming.instancedRecords;
    if (!records?.length) return;
    for (const record of records) {
      const { mesh, fullCount, matrices, colors } = record;
      mesh.instanceMatrix.array.set(matrices);
      if (colors && mesh.instanceColor) {
        mesh.instanceColor.array.set(colors);
        mesh.instanceColor.needsUpdate = true;
      }
      mesh.count = fullCount;
      mesh.visible = true;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  initializeRoomStreaming() {
    const adjacency = new Map();
    for (const zone of this.zones) {
      adjacency.set(zone.id, new Set());
    }
    for (const door of this.doors) {
      if (door.state === 'sealed') continue;
      adjacency.get(door.from)?.add(door.to);
      adjacency.get(door.to)?.add(door.from);
    }
    this.roomStreaming.adjacency = adjacency;
    this.roomStreaming.loadedRooms = new Set(this.roomObjects.keys());
    this.roomStreaming.unloadedRooms = new Set();
    this.roomStreaming.enabled = false;
    this.roomStreaming.activeZoneId = null;
    this.roomStreaming.lastStreamKey = null;
    this.indexStreamedInstancedMeshes();
  }

  isRoomLoaded(zoneId) {
    if (!zoneId || zoneId === 'hub' || zoneId === 'spine-corridor') return true;
    if (!this.roomStreaming.enabled) return true;
    return this.roomStreaming.loadedRooms.has(zoneId);
  }

  setRoomStreamingEnabled(enabled, playerPosition = null) {
    if (this.disposed) return false;
    const nextEnabled = Boolean(enabled);
    this.roomStreaming.enabled = nextEnabled;
    if (!nextEnabled) {
      this.roomStreaming.activeZoneId = null;
      this.roomStreaming.lastStreamKey = null;
      this.roomStreaming.loadedRooms = new Set(this.roomObjects.keys());
      this.roomStreaming.unloadedRooms.clear();
      this.roomObjects.forEach((objects) => {
        objects.forEach((object) => { object.visible = true; });
      });
      this.restoreInstancedRoomStreaming();
      return true;
    }
    if (playerPosition?.isVector3) {
      this.updateRoomStreaming(playerPosition, { force: true });
    }
    return true;
  }

  updateRoomStreaming(playerPosition, { preloadDistance = this.roomStreaming.preloadDistance, force = false } = {}) {
    if (this.disposed || !playerPosition?.isVector3) return null;
    this.roomStreaming.enabled = true;
    const activeZoneId = this.getZoneAt(playerPosition)?.id ?? 'spine-corridor';
    const nextLoaded = new Set();
    if (activeZoneId !== 'spine-corridor' && this.roomObjects.has(activeZoneId)) {
      nextLoaded.add(activeZoneId);
    }
    const effectivePreload = Math.max(8, Number(preloadDistance) || 22);
    for (const door of this.doors) {
      if (door.state === 'sealed') continue;
      const dist = Math.hypot(playerPosition.x - door.position.x, playerPosition.z - door.position.z);
      const doorState = this.animatedDoorStates?.find((entry) => entry.id === door.id);
      const portalActive = dist <= effectivePreload
        || (doorState && doorState.lastTransition !== 'open' && dist <= effectivePreload + 3 && doorState.openProgress > 0.05);
      if (!portalActive) continue;
      if (this.roomObjects.has(door.from)) nextLoaded.add(door.from);
      if (this.roomObjects.has(door.to)) nextLoaded.add(door.to);
    }

    const nextUnloaded = new Set();
    this.roomObjects.forEach((objects, zoneId) => {
      const loaded = nextLoaded.has(zoneId);
      if (!loaded) nextUnloaded.add(zoneId);
      objects.forEach((object) => {
        if (object.visible !== loaded) object.visible = loaded;
      });
    });

    const spineVisible = activeZoneId === 'spine-corridor'
      || nextLoaded.has(HUB_ZONES.MISSIONS)
      || nextLoaded.has(HUB_ZONES.VAULT)
      || nextLoaded.has('bridge-cockpit')
      || nextLoaded.has('rear-airlock');
    const streamKey = `${activeZoneId}|${spineVisible ? 1 : 0}|${[...nextLoaded].sort().join(',')}`;
    if (force || streamKey !== this.roomStreaming.lastStreamKey) {
      this.applyInstancedRoomStreaming(nextLoaded, spineVisible);
      this.roomStreaming.lastStreamKey = streamKey;
    }

    this.roomStreaming.activeZoneId = activeZoneId;
    this.roomStreaming.loadedRooms = nextLoaded;
    this.roomStreaming.unloadedRooms = nextUnloaded;
    return this.getStreamingSnapshot();
  }

  getStreamingSnapshot() {
    const total = this.getPerformanceSnapshot({ activeOnly: false });
    const active = this.getPerformanceSnapshot({ activeOnly: true });
    const culledDrawCalls = Math.max(0, total.drawCallEstimate - active.drawCallEstimate);
    const culledTriangles = Math.max(0, total.triangleEstimate - active.triangleEstimate);
    const streamingSavingsPercent = total.drawCallEstimate > 0
      ? Number(((culledDrawCalls / total.drawCallEstimate) * 100).toFixed(1))
      : 0;
    const triangleSavingsPercent = total.triangleEstimate > 0
      ? Number(((culledTriangles / total.triangleEstimate) * 100).toFixed(1))
      : 0;
    const records = this.roomStreaming.instancedRecords ?? [];
    const totalInstanceCount = records.reduce((s, r) => s + r.fullCount, 0);
    const activeInstanceCount = records.reduce((s, r) => s + r.mesh.count, 0);
    return Object.freeze({
      enabled: this.roomStreaming.enabled,
      activeZoneId: this.roomStreaming.activeZoneId,
      totalRooms: this.roomObjects.size,
      loadedRooms: Object.freeze([...this.roomStreaming.loadedRooms].sort()),
      unloadedRooms: Object.freeze([...this.roomStreaming.unloadedRooms].sort()),
      streamedInstancedMeshCount: records.length,
      activeInstanceCount,
      totalInstanceCount,
      activeMeshCount: active.meshCount,
      activeDrawCallEstimate: active.drawCallEstimate,
      activeTriangleEstimate: active.triangleEstimate,
      totalMeshCount: total.meshCount,
      totalDrawCallEstimate: total.drawCallEstimate,
      totalTriangleEstimate: total.triangleEstimate,
      culledDrawCalls,
      culledTriangles,
      streamingSavingsPercent,
      triangleSavingsPercent,
    });
  }

  getPerformanceSnapshot({ activeOnly = false } = {}) {
    let meshCount = 0;
    let drawCallEstimate = 0;
    let triangleEstimate = 0;
    const geometries = new Set();
    const materials = new Set();

    const visit = (object) => {
      if (activeOnly && object !== this.group && object.visible === false) return;
      if (object.isMesh) {
        meshCount += 1;

        if (object.geometry) {
          geometries.add(object.geometry);
          const baseTriangleCount = object.geometry.index
            ? object.geometry.index.count / 3
            : (object.geometry.attributes.position?.count ?? 0) / 3;
          const count = object.isInstancedMesh
            ? (activeOnly ? object.count : (object.userData._streamFullCount ?? object.count))
            : 1;
          triangleEstimate += baseTriangleCount * count;
        }

        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        const activeMaterials = objectMaterials.filter(Boolean);
        drawCallEstimate += activeMaterials.length;
        activeMaterials.forEach((material) => materials.add(material));
      }
      for (const child of object.children) visit(child);
    };
    visit(this.group);

    return Object.freeze({
      meshCount,
      drawCallEstimate,
      triangleEstimate: Math.ceil(triangleEstimate),
      uniqueGeometryCount: geometries.size,
      uniqueMaterialCount: materials.size,
    });
  }

  setTrophyState(completedHunts = []) {
    const completed = new Set(completedHunts);
    this.trophyDisplays.forEach((mesh, huntId) => {
      const unlocked = completed.has(huntId);
      mesh.material.opacity = unlocked ? 1 : 0.28;
      mesh.material.wireframe = !unlocked;
      mesh.material.emissive.setHex(unlocked ? 0x2a1100 : 0x000000);
      const factor = unlocked ? 1 : 0.78;
      const [baseX, baseY, baseZ] = mesh.userData.baseDisplayScale ?? [1, 1, 1];
      mesh.scale.set(baseX * factor, baseY * factor, baseZ * factor);
      mesh.userData.unlocked = unlocked;
    });
  }

  setVisible(visible) {
    this.group.visible = visible;
  }

  getDoorOpenProgress(doorId) {
    if (doorId === 'rear-pressure-hatch') return 0;
    const state = this.animatedDoorStates?.find((entry) => entry.id === doorId);
    return state ? state.openProgress : 1;
  }

  updatePressureDoors(delta, playerPosition = null, reducedMotion = false) {
    if (!this.pressureDoorLeavesMesh || !this.animatedDoorStates?.length || !playerPosition?.isVector3) return false;
    const step = reducedMotion ? 1 : Math.min(1, Math.max(0, Number(delta) || 0) * 3.6);
    let dirty = false;
    const transform = this.doorLeafTransform ?? new THREE.Object3D();
    for (const state of this.animatedDoorStates) {
      const { door } = state;
      const dist = Math.hypot(playerPosition.x - door.position.x, playerPosition.z - door.position.z);
      const nextTarget = dist <= 16.5 ? 1 : dist >= 19.0 ? 0 : state.targetOpen;
      if (nextTarget !== state.targetOpen) {
        state.targetOpen = nextTarget;
        state.lastTransition = nextTarget === 1 ? 'opening' : 'closing';
        audioSynth?.playPressureDoorSlide?.(nextTarget === 1);
      }
      const nextProgress = state.openProgress + (state.targetOpen - state.openProgress) * step;
      const snapped = Math.abs(state.targetOpen - nextProgress) < 0.005 ? state.targetOpen : nextProgress;
      if (Math.abs(snapped - state.openProgress) > 1e-5) {
        state.openProgress = snapped;
        dirty = true;
      }
      const horizontal = door.axis === 'x';
      const halfSpan = door.width * 0.5;
      // Ouverte (1): vantaux rétractés dans les jambages ; Fermée (0): vantaux joints au centre.
      const leafWidth = THREE.MathUtils.lerp(halfSpan, 0.36, state.openProgress);
      const centerOffset = THREE.MathUtils.lerp(halfSpan * 0.5, halfSpan - 0.42, state.openProgress);
      state.leafIndices.forEach((leafIndex, idx) => {
        const side = idx === 0 ? -1 : 1;
        transform.position.set(
          door.position.x + (horizontal ? side * centerOffset : 0),
          5.1,
          door.position.z + (horizontal ? 0 : side * centerOffset),
        );
        transform.rotation.set(0, horizontal ? 0 : Math.PI / 2, 0);
        transform.scale.set(leafWidth, 10.0, 0.78);
        transform.updateMatrix();
        this.pressureDoorLeavesMesh.setMatrixAt(leafIndex, transform.matrix);
      });
    }
    if (dirty) {
      this.pressureDoorLeavesMesh.instanceMatrix.needsUpdate = true;
    }
    return dirty;
  }

  update(delta, reducedMotion = false, playerPosition = null) {
    if (this.disposed || !this.group.visible) return;
    if (playerPosition?.isVector3) {
      this.updatePressureDoors(delta, playerPosition, reducedMotion);
      this.updateRoomStreaming(playerPosition);
    }
    if (reducedMotion) return;
    this.animationTime += delta;
    this.animatedProps.forEach(({ mesh, speed, bob, baseY = mesh.position.y, phase = 0, zoneId }) => {
      if (zoneId && this.roomStreaming.enabled && !this.roomStreaming.loadedRooms.has(zoneId)) return;
      mesh.rotation.y += delta * speed;
      if (bob) {
        mesh.position.y = baseY + Math.sin((this.animationTime * 1.5) + phase) * 0.08;
      }
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.shipInteriorDetail?.dispose();
    this.group.parent?.remove(this.group);

    const geometries = new Set();
    const materials = new Set();
    const textures = new Set([this.alloyTexture, this.trophyTexture, this.energyTexture].filter(Boolean));
    this.group.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
      objectMaterials.filter(Boolean).forEach((material) => materials.add(material));
    });
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value?.isTexture && !value.userData.sessionShared) textures.add(value);
      });
      material.dispose();
    });
    geometries.forEach((geometry) => geometry.dispose());
    textures.forEach((texture) => texture.dispose());

    this.group.clear();
    this.shipEquipmentDisplays?.clear();
    this.navigation = null;
    this.cameraOcclusion = null;
    this.animatedProps.length = 0;
    this.vehicleDisplays.length = 0;
    this.propRegistry.length = 0;
    this.trophyDisplays.clear();
    this.landmarks.clear();
    this.compartmentLandmarks.clear();
    this.roomObjects.clear();
    this.roomStreaming.loadedRooms.clear();
    this.roomStreaming.unloadedRooms.clear();
    this.roomStreaming.adjacency.clear();
    this.roomStreaming.instancedRecords.length = 0;
    this.roomStreaming.lastStreamKey = null;
    this.roomStreaming.enabled = false;
    this.roomStreaming.activeZoneId = null;
    this.materialCache.clear();
    this.alloyTexture = null;
    this.trophyTexture = null;
    this.energyTexture = null;
    this.instrumentTexture = null;
  }
}
