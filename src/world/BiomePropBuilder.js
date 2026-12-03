import * as THREE from 'three';
import { applySurfaceDetail } from '../utils/surfaceDetail.js';
import { createBeveledSceneryBox, createTurnedSceneryCylinder, createWeatheredSceneryRock } from './SceneryGeometry.js';

const BIOME_ACCENTS = Object.freeze({
  jungle: 0x5dffbd,
  hive_lv426: 0xb7ff45,
  ryushi_desert: 0xffbd55,
  yautja_prime: 0xff4a24,
  genna_deathworld: 0xb8ff5c,
  stargazer_blacksite: 0x58cfff,
  los_angeles_1997: 0xff9a52,
  bouvetoya_pyramid: 0x6fe6ff,
  gunnison_outbreak: 0x7bc2cf,
  sevastopol_station: 0x00e5ff,
  lv223_juggernaut: 0x9c6bff,
  great_plains_1719: 0xf4a261,
  usm_auriga: 0x22d3ee,
  killer_eras_sanctuary: 0xf97316,
  fiorina_fury_161: 0xff6b1a,
  game_preserve_planet: 0xea580c,
  nostromo_derelict_lv426: 0x38bdf8,
  planet4_necropolis: 0x94a3b8,
  renaissance_station_2142: 0xf97316,
  hadleys_hope_colony: 0xef4444,
  xenomorph_prime_g435: 0xeab308,
  prodigy_new_siam_2120: 0x10b981,
  bg386_freyas_prospect: 0x84cc16,
  neonopolis_2030: 0xd946ef,
  katanga_refinery_lv895: 0xf59e0b,
  siberia_cold_war_1991: 0x38bdf8,
  lv1201_forward_pods: 0x22c55e,
  lethe_port_hills: 0xeab308,
  gateway_station_2179: 0x38bdf8,
  lv742_ancients_shrine: 0xa855f7,
  charon_station_1993: 0xf43f5e,
  innominata_labyrinth_1993: 0x14b8a6,
  pine_ridge_desert_1991: 0xea580c,
  pine_barrens_1993: 0x4d7c0f,
  mount_fuji_1993: 0xf472b6,
  yellowstone_geysers_1999: 0xeab308,
  whitechapel_london_1896: 0xd97706,
  alaska_primal_1997: 0x38bdf8,
  guinea_pirate_cove_1718: 0xf59e0b,
  cold_forge_rb323_2179: 0x06b6d4,
});

const SURFACE_COLORS = Object.freeze({
  frontier: 0x9b7044,
  hive: 0x394538,
  bronze: 0x4c3024,
  genna: 0x334a43,
  bone: 0xb8a67b,
  stone: 0x59616b,
  stargazer: 0x35444f,
  urban: 0x625044,
  ice: 0x9bbdca,
  pyramid: 0x4f4238,
});

function textureColor(path = '') {
  if (path.includes('bouvetoya-ice')) return SURFACE_COLORS.ice;
  if (path.includes('bouvetoya-pyramid')) return SURFACE_COLORS.pyramid;
  if (path.includes('frontier')) return SURFACE_COLORS.frontier;
  if (path.includes('stargazer')) return SURFACE_COLORS.stargazer;
  if (path.includes('los-angeles') || path.includes('heatwave')) return SURFACE_COLORS.urban;
  if (path.includes('membrane') || path.includes('hive') || path.includes('egg')) return SURFACE_COLORS.hive;
  if (path.includes('bronze') || path.includes('alloy')) return SURFACE_COLORS.bronze;
  if (path.includes('genna') || path.includes('flora')) return SURFACE_COLORS.genna;
  if (path.includes('bone')) return SURFACE_COLORS.bone;
  return SURFACE_COLORS.stone;
}

function addMesh(group, geometry, material, {
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  castShadow = true,
  receiveShadow = true,
  name = '',
} = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.scale.set(...scale);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  mesh.name = name;
  group.add(mesh);
  return mesh;
}

function addInstancedMesh(group, geometry, material, transforms, {
  name = '',
  castShadow = true,
  receiveShadow = true,
} = {}) {
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  const dummy = new THREE.Object3D();
  transforms.forEach((transform, index) => {
    dummy.position.set(...(transform.position ?? [0, 0, 0]));
    dummy.rotation.set(...(transform.rotation ?? [0, 0, 0]));
    dummy.scale.set(...(transform.scale ?? [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  mesh.name = name;
  mesh.userData.instancedDetail = true;
  group.add(mesh);
  return mesh;
}

function applyPlanTransform(group, spec) {
  group.position.set(...spec.position);
  group.rotation.y = Number(spec.rotation) || 0;
  const scale = Number(spec.scale) || 1;
  group.scale.setScalar(scale);
}

function estimateRenderCost(root) {
  let drawCallEstimate = 0;
  let triangleEstimate = 0;
  root.traverse((object) => {
    if (!object.isMesh) return;
    drawCallEstimate += Array.isArray(object.material) ? object.material.length : 1;
    const geometry = object.geometry;
    if (!geometry) return;
    const triangles = geometry.index
      ? geometry.index.count / 3
      : (geometry.attributes.position?.count ?? 0) / 3;
    triangleEstimate += triangles * (object.isInstancedMesh ? object.count : 1);
  });
  return { drawCallEstimate, triangleEstimate: Math.ceil(triangleEstimate) };
}

function tagVisual(group, variant, signature) {
  group.userData.visualVariant = variant;
  group.userData.visualSignature = signature;
  return group;
}

export function getCoverClusterLayout(instanceCount = 5) {
  const count = Math.max(3, Math.min(12, Number(instanceCount) || 5));
  return Array.from({ length: count }, (_, index) => {
    const angle = -0.55 + (index / Math.max(1, count - 1)) * 1.1;
    return {
      angle,
      x: Math.sin(angle) * 7.5,
      z: Math.cos(angle) * 3.2,
      wedgeScale: [
        1 + (index % 2) * 0.22,
        0.8 + (index % 3) * 0.12,
        1,
      ],
      capstoneScale: 0.72 + (index % 3) * 0.1,
    };
  });
}

export class BiomePropBuilder {
  constructor({ createTexturedMaterial }) {
    this.createTexturedMaterial = createTexturedMaterial;
    this.geometryCache = new Map();
    this.materialCache = new Map();
  }

  geometry(key, factory) {
    if (!this.geometryCache.has(key)) {
      let geometry = factory();
      const parameters = geometry.parameters;
      if (geometry.type === 'BoxGeometry' && Math.min(parameters.width, parameters.height, parameters.depth) >= 0.25) {
        const beveled = createBeveledSceneryBox(parameters.width, parameters.height, parameters.depth);
        geometry.dispose();
        geometry = beveled;
      } else if (geometry.type === 'CylinderGeometry' && !parameters.openEnded
        && Math.min(parameters.radiusTop, parameters.radiusBottom) >= 0.1 && parameters.height >= 2
        && /canister|pod-body|tank|mast|shaft|fuselage|vent|post|rail/.test(key)) {
        const turned = createTurnedSceneryCylinder(parameters.radiusTop, parameters.radiusBottom, parameters.height, parameters.radialSegments);
        geometry.dispose();
        geometry = turned;
      }
      this.geometryCache.set(key, geometry);
    }
    return this.geometryCache.get(key);
  }

  material(path, options = {}) {
    const key = `${path}:${JSON.stringify(options)}`;
    if (!this.materialCache.has(key)) {
      const material = this.createTexturedMaterial({
        color: textureColor(path),
        path,
        repeat: 2.5,
        roughness: 0.72,
        metalness: path.includes('frontier') || path.includes('bronze') || path.includes('alloy') ? 0.56 : 0.08,
        ...options,
      });
      const kind = /ice/.test(path) ? 'ice'
        : /hive|membrane|egg|spore/.test(path) ? 'resin'
          : /bone/.test(path) ? 'bone'
            : /bark/.test(path) ? 'wood'
              : /panels|alloy|bronze|composite/.test(path) ? 'metal' : 'stone';
      applySurfaceDetail(material, { kind, repeat: [2.5, 2.5], normalStrength: 0.5, roughnessStrength: 0.4 });
      this.materialCache.set(key, material);
    }
    return this.materialCache.get(key);
  }

  createMaterials(plan) {
    const accent = BIOME_ACCENTS[plan.biomeId] ?? 0x66ffee;
    const materials = {
      signal: new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 1.35,
        roughness: 0.28,
        metalness: 0.18,
      }),
      dark: applySurfaceDetail(new THREE.MeshStandardMaterial({ color: 0x292f34, roughness: 0.64, metalness: 0.72 }), { kind: 'metal', repeat: [2, 2], normalStrength: 0.4, roughnessStrength: 0.45 }),
    };
    const loaded = Object.create(null);
    const lazyMaterial = (name, factory) => {
      Object.defineProperty(materials, name, {
        configurable: false,
        enumerable: true,
        get() {
          if (!loaded[name]) loaded[name] = factory();
          return loaded[name];
        },
      });
    };
    lazyMaterial('bone', () => this.material('/assets/textures/trophy-bone.webp', {
      color: 0xb8a67b,
      roughness: 0.88,
      metalness: 0.02,
    }));
    lazyMaterial('membrane', () => this.material('/assets/textures/hive-biomechanical-membrane.webp', {
      color: 0x394538,
      roughness: 0.36,
      metalness: 0.18,
    }));
    lazyMaterial('spore', () => this.material('/assets/textures/genna-spore-pod-hide.webp', {
      color: 0x334a43,
      roughness: 0.62,
      emissive: 0x32144a,
      emissiveIntensity: 0.34,
    }));
    Object.defineProperty(materials, 'isLoaded', {
      enumerable: false,
      value: (name) => Boolean(loaded[name]),
    });
    return materials;
  }

  createArch(spec, materials) {
    const group = new THREE.Group();
    const isOrganic = ['hive_bulkhead', 'bone_arch'].includes(spec.type);
    const surface = isOrganic
      ? spec.type === 'bone_arch' ? materials.bone : materials.membrane
      : this.material(spec.texture);
    const support = isOrganic
      ? this.geometry('arch-organic-support', () => new THREE.CylinderGeometry(1.25, 2.2, 12, 7))
      : this.geometry('arch-metal-support', () => new THREE.BoxGeometry(2.8, 12, 3.4));
    const lintel = isOrganic
      ? this.geometry('arch-organic-lintel', () => new THREE.TorusGeometry(6.1, 1.25, 7, 18, Math.PI))
      : this.geometry('arch-metal-lintel', () => new THREE.BoxGeometry(14.4, 2.4, 3.8));
    addMesh(group, support, surface, { position: [-5.6, 6, 0], rotation: [0, 0, isOrganic ? -0.16 : 0], name: `${spec.id}-left-support` });
    addMesh(group, support, surface, { position: [5.6, 6, 0], rotation: [0, 0, isOrganic ? 0.16 : 0], name: `${spec.id}-right-support` });
    addMesh(group, lintel, surface, { position: [0, isOrganic ? 10.8 : 12.4, 0], name: `${spec.id}-lintel` });
    addMesh(group, this.geometry('arch-marker', () => new THREE.OctahedronGeometry(1.1, 0)), materials.signal, {
      position: [0, 14.1, 0.35], castShadow: false, name: `${spec.id}-marker`,
    });
    for (const x of [-3.7, 0, 3.7]) {
      addMesh(group, this.geometry('arch-rune', () => new THREE.BoxGeometry(1.8, 0.28, 0.18)), materials.signal, {
        position: [x, 11.9, 2], rotation: [0, 0, x * 0.025], castShadow: false,
      });
    }
    return tagVisual(group, spec.type, isOrganic ? 'organic-bifurcated-arch' : 'runed-monumental-gate');
  }

  createFacility(spec, materials) {
    const group = new THREE.Group();
    const surface = this.material(spec.texture);
    const box = (key, size) => this.geometry(key, () => new THREE.BoxGeometry(...size));
    const cylinder = (key, top, bottom, height, segments = 10) => this.geometry(key, () => new THREE.CylinderGeometry(top, bottom, height, segments));

    if (spec.type === 'field_camp') {
      addMesh(group, box('camp-deck', [15, 0.7, 10]), surface, { position: [0, 0.35, 0], name: `${spec.id}-deck` });
      addMesh(group, box('camp-canopy', [13.8, 0.45, 8.8]), surface, { position: [0, 6.2, 0], name: `${spec.id}-canopy` });
      addInstancedMesh(group, cylinder('camp-post', 0.16, 0.24, 6, 7), materials.dark,
        [[-6, -3.8], [6, -3.8], [-6, 3.8], [6, 3.8]].map(([x, z]) => ({ position: [x, 3.1, z] })),
        { name: `${spec.id}-canopy-posts` });
      addMesh(group, box('camp-tactical-table', [5.2, 1.1, 3.4]), materials.dark, { position: [0, 1.7, 0], rotation: [0, 0.12, 0], name: `${spec.id}-tactical-table` });
      addMesh(group, this.geometry('camp-holo-table', () => new THREE.CylinderGeometry(1.8, 2.2, 0.25, 8)), materials.signal, { position: [0, 2.4, 0], castShadow: false, name: `${spec.id}-holo-map` });
      addInstancedMesh(group, box('camp-crate', [2.2, 1.9, 2.2]), surface, [
        { position: [-5.1, 1, 5], rotation: [0, 0.17, 0] },
        { position: [-2.5, 1, 5.4], rotation: [0, 0.34, 0] },
        { position: [5.4, 1, 4.8], rotation: [0, 0.51, 0] },
      ], { name: `${spec.id}-supply-crates` });
      addMesh(group, cylinder('camp-mast', 0.18, 0.28, 8, 8), materials.dark, { position: [5.2, 10, -2.8], name: `${spec.id}-mast` });
      addMesh(group, this.geometry('camp-dish', () => new THREE.TorusGeometry(1.45, 0.16, 6, 18, Math.PI)), materials.signal, {
        position: [5.2, 13.4, -2.8], rotation: [Math.PI / 2, 0.2, 0], castShadow: false, name: `${spec.id}-dish`,
      });
      return tagVisual(group, 'field_camp', 'open-canopy-command-post');
    }

    if (spec.type === 'frontier_homestead') {
      addMesh(group, box('homestead-core', [15, 7.5, 10]), surface, { position: [0, 4, 0], name: `${spec.id}-core` });
      addMesh(group, box('homestead-wing', [6, 5.2, 7]), surface, { position: [-9.2, 2.8, 0.8], name: `${spec.id}-west-module` });
      addMesh(group, box('homestead-wing', [6, 5.2, 7]), surface, { position: [9.2, 2.8, -0.8], name: `${spec.id}-east-module` });
      addMesh(group, box('homestead-roof-panel', [9.2, 0.55, 11.2]), materials.dark, { position: [-3.7, 8.8, 0], rotation: [0, 0, -0.42], name: `${spec.id}-roof-west` });
      addMesh(group, box('homestead-roof-panel', [9.2, 0.55, 11.2]), materials.dark, { position: [3.7, 8.8, 0], rotation: [0, 0, 0.42], name: `${spec.id}-roof-east` });
      addMesh(group, box('homestead-porch', [12, 0.45, 4]), surface, { position: [0, 0.7, 7], name: `${spec.id}-porch` });
      for (const x of [-5.2, 0, 5.2]) addMesh(group, cylinder('homestead-post', 0.18, 0.24, 5.2, 8), materials.dark, { position: [x, 3.2, 8.2], name: `${spec.id}-porch-post` });
      addMesh(group, cylinder('homestead-chimney', 0.65, 0.85, 6, 8), materials.dark, { position: [-5.4, 10.4, -2.5], name: `${spec.id}-chimney` });
      addMesh(group, this.geometry('homestead-collector', () => new THREE.CylinderGeometry(2.4, 2.4, 2.5, 12)), surface, { position: [10.5, 2, -6], rotation: [0, 0, Math.PI / 2], name: `${spec.id}-water-collector` });
      return tagVisual(group, 'frontier_homestead', 'gabled-frontier-longhouse');
    }

    if (spec.type === 'signal_array') {
      addMesh(group, cylinder('array-plinth', 3.8, 4.6, 1.4, 10), surface, { position: [0, 0.7, 0], name: `${spec.id}-plinth` });
      addMesh(group, box('array-console', [4.8, 2.2, 3.2]), materials.dark, { position: [0, 2, 0], rotation: [0.12, 0, 0], name: `${spec.id}-console` });
      for (let index = 0; index < 3; index += 1) {
        const angle = (index / 3) * Math.PI * 2 + 0.3;
        const x = Math.cos(angle) * 7.2;
        const z = Math.sin(angle) * 7.2;
        addMesh(group, cylinder('array-tripod-leg', 0.18, 0.32, 9, 8), materials.dark, { position: [x, 4.5, z], rotation: [0, 0, Math.sin(angle) * 0.08], name: `${spec.id}-mast-${index + 1}` });
        addMesh(group, this.geometry('array-dish', () => new THREE.TorusGeometry(2.2, 0.22, 7, 20, Math.PI)), materials.signal, {
          position: [x, 8.4, z], rotation: [Math.PI / 2, -angle, 0], castShadow: false, name: `${spec.id}-dish-${index + 1}`,
        });
        addMesh(group, this.geometry('array-receiver', () => new THREE.OctahedronGeometry(0.65, 0)), materials.signal, { position: [x, 8.4, z], castShadow: false, name: `${spec.id}-receiver-${index + 1}` });
      }
      return tagVisual(group, 'signal_array', 'tri-dish-synthetic-array');
    }

    if (spec.type === 'urban_tenement') {
      addMesh(group, box('urban-tenement-core', [25, 23, 18]), surface, { position: [0, 11.5, 0], name: `${spec.id}-brick-core` });
      addMesh(group, box('urban-tenement-wing', [10, 17, 16]), surface, { position: [-17, 8.5, 0.8], name: `${spec.id}-west-wing` });
      addMesh(group, box('urban-tenement-roof', [28, 0.8, 20]), materials.dark, { position: [0, 23.4, 0], name: `${spec.id}-flat-roof` });
      const windowTransforms = [];
      for (let floor = 0; floor < 4; floor += 1) {
        for (let column = 0; column < 4; column += 1) windowTransforms.push({ position: [-9 + column * 6, 5 + floor * 4.6, 9.08] });
      }
      addInstancedMesh(group, box('urban-tenement-window', [2.8, 2.2, 0.2]), materials.signal, windowTransforms, { name: `${spec.id}-lit-windows`, castShadow: false });
      addInstancedMesh(group, box('urban-tenement-fire-escape', [10.5, 0.45, 2.6]), materials.dark,
        Array.from({ length: 4 }, (_, index) => ({ position: [4.5, 5.1 + index * 4.6, 10.1] })),
        { name: `${spec.id}-fire-escapes` });
      addInstancedMesh(group, cylinder('urban-tenement-water-tank', 2.2, 2.5, 4.2, 12), materials.dark, [
        { position: [-6.5, 25.8, -2.5] }, { position: [4.5, 25.8, 3.5], scale: [0.8, 0.82, 0.8] },
      ], { name: `${spec.id}-roof-tanks` });
      addMesh(group, cylinder('urban-tenement-antenna', 0.12, 0.22, 9, 7), materials.dark, { position: [9.5, 28, -4.8], name: `${spec.id}-television-antenna` });
      return tagVisual(group, 'urban_tenement', 'multi-storey-tenement-fire-escape-rooftop-tanks');
    }

    if (spec.type === 'subway_entrance') {
      addMesh(group, box('subway-entrance-deck', [19, 1.1, 16]), surface, { position: [0, 0.55, 0], name: `${spec.id}-sidewalk-plinth` });
      addMesh(group, box('subway-entrance-left', [2.3, 9, 4]), surface, { position: [-7, 4.5, -3.8], name: `${spec.id}-left-pier` });
      addMesh(group, box('subway-entrance-right', [2.3, 9, 4]), surface, { position: [7, 4.5, -3.8], name: `${spec.id}-right-pier` });
      addMesh(group, box('subway-entrance-lintel', [16.3, 2, 4.2]), materials.dark, { position: [0, 8.2, -3.8], name: `${spec.id}-station-lintel` });
      addInstancedMesh(group, box('subway-entrance-step', [11.5, 0.45, 1.5]), surface,
        Array.from({ length: 8 }, (_, index) => ({ position: [0, 0.25 + index * 0.36, 4.7 - index * 1.18] })),
        { name: `${spec.id}-descending-steps` });
      addInstancedMesh(group, cylinder('subway-entrance-rail', 0.12, 0.16, 11.5, 7), materials.dark, [
        { position: [-5.7, 3.6, 0.4], rotation: [Math.PI / 2, 0, 0] },
        { position: [5.7, 3.6, 0.4], rotation: [Math.PI / 2, 0, 0] },
      ], { name: `${spec.id}-handrails` });
      addMesh(group, box('subway-entrance-sign', [10.5, 1.5, 0.35]), materials.signal, { position: [0, 10.1, -1.7], castShadow: false, name: `${spec.id}-station-sign` });
      return tagVisual(group, 'subway_entrance', 'descending-stairwell-stone-piers-transit-sign');
    }

    if (spec.type === 'slaughterhouse') {
      addMesh(group, box('slaughterhouse-core', [29, 13, 23]), surface, { position: [0, 6.5, 0], name: `${spec.id}-cold-core` });
      addMesh(group, box('slaughterhouse-loading-wing', [14, 9, 17]), surface, { position: [-20, 4.5, 2], name: `${spec.id}-loading-wing` });
      addMesh(group, box('slaughterhouse-freezer-wing', [12, 11, 15]), surface, { position: [20, 5.5, -1], name: `${spec.id}-freezer-wing` });
      addInstancedMesh(group, box('slaughterhouse-loading-door', [6.5, 6, 0.45]), materials.dark, [
        { position: [-7, 3, 11.7] }, { position: [3, 3, 11.7] }, { position: [13, 3, 11.7] },
      ], { name: `${spec.id}-loading-doors` });
      addInstancedMesh(group, cylinder('slaughterhouse-roof-vent', 1.1, 1.35, 4.4, 9), materials.dark, [
        { position: [-9, 15, -4] }, { position: [0, 15, 3] }, { position: [9, 15, -3] },
      ], { name: `${spec.id}-cold-vents` });
      addMesh(group, box('slaughterhouse-cold-sign', [11, 1.6, 0.3]), materials.signal, { position: [0, 10.2, 11.75], castShadow: false, name: `${spec.id}-owlf-cold-status` });
      addMesh(group, cylinder('slaughterhouse-coolant-tank', 2.4, 2.6, 8.5, 12), materials.dark, { position: [23, 4.5, -11], name: `${spec.id}-coolant-tank` });
      return tagVisual(group, 'slaughterhouse', 'cold-storage-loading-bays-owlf-coolant-array');
    }

    if (spec.type === 'owlf_command_van') {
      addMesh(group, box('owlf-van-body', [15, 5.8, 6.8]), surface, { position: [0, 3.6, 0], name: `${spec.id}-operations-body` });
      addMesh(group, box('owlf-van-cab', [5, 4.9, 6.5]), surface, { position: [9.5, 3, 0], name: `${spec.id}-cab` });
      addMesh(group, box('owlf-van-windshield', [0.3, 2.1, 5.2]), materials.signal, { position: [12.05, 4, 0], rotation: [0, 0, -0.13], castShadow: false, name: `${spec.id}-windshield` });
      addInstancedMesh(group, cylinder('owlf-van-wheel', 1.3, 1.3, 0.9, 12), materials.dark, [
        { position: [-5.5, 1.4, -3.5], rotation: [Math.PI / 2, 0, 0] }, { position: [-5.5, 1.4, 3.5], rotation: [Math.PI / 2, 0, 0] },
        { position: [8, 1.4, -3.5], rotation: [Math.PI / 2, 0, 0] }, { position: [8, 1.4, 3.5], rotation: [Math.PI / 2, 0, 0] },
      ], { name: `${spec.id}-wheels` });
      addMesh(group, cylinder('owlf-van-mast', 0.12, 0.2, 7, 7), materials.dark, { position: [-4, 9.4, 0], name: `${spec.id}-sensor-mast` });
      addMesh(group, this.geometry('owlf-van-dish', () => new THREE.TorusGeometry(2.1, 0.18, 7, 20, Math.PI)), materials.signal, { position: [-4, 12.5, 0], rotation: [Math.PI / 2, 0.3, 0], castShadow: false, name: `${spec.id}-tracking-dish` });
      addInstancedMesh(group, box('owlf-van-console', [3.1, 2.1, 0.28]), materials.signal, [
        { position: [-4, 3.8, -3.55] }, { position: [0, 3.8, -3.55] }, { position: [4, 3.8, -3.55] },
      ], { name: `${spec.id}-thermal-screens`, castShadow: false });
      return tagVisual(group, 'owlf_command_van', 'mobile-thermal-command-post-roof-dish');
    }

    if (spec.type === 'lost_tribe_ship_hatch') {
      addMesh(group, cylinder('lost-tribe-hatch-plinth', 13, 15, 2.2, 12), surface, { position: [0, 1.1, 0], name: `${spec.id}-ship-plinth` });
      addMesh(group, this.geometry('lost-tribe-hull-ring', () => new THREE.TorusGeometry(10.5, 1.9, 9, 28, Math.PI)), surface, { position: [0, 9.8, -2], name: `${spec.id}-hull-ring` });
      addMesh(group, box('lost-tribe-hatch-door', [9, 13.5, 1.2]), materials.dark, { position: [-4.8, 7.5, -1.6], rotation: [0, 0.13, -0.07], name: `${spec.id}-left-door` });
      addMesh(group, box('lost-tribe-hatch-door', [9, 13.5, 1.2]), materials.dark, { position: [4.8, 7.5, -1.6], rotation: [0, -0.13, 0.07], name: `${spec.id}-right-door` });
      addInstancedMesh(group, this.geometry('lost-tribe-hatch-rune', () => new THREE.BoxGeometry(2.4, 0.32, 0.25)), materials.signal,
        Array.from({ length: 7 }, (_, index) => ({ position: [0, 3.6 + index * 1.55, -0.9], rotation: [0, 0, (index - 3) * 0.09] })),
        { name: `${spec.id}-honor-runes`, castShadow: false });
      addInstancedMesh(group, this.geometry('lost-tribe-hatch-tusk', () => new THREE.ConeGeometry(0.75, 7.5, 6)), materials.bone, [
        { position: [-10.2, 8.2, -1], rotation: [0, 0, -0.42] }, { position: [10.2, 8.2, -1], rotation: [0, 0, 0.42] },
      ], { name: `${spec.id}-trophy-tusks` });
      addMesh(group, this.geometry('lost-tribe-hatch-beacon', () => new THREE.OctahedronGeometry(1.4, 0)), materials.signal, { position: [0, 18, -1], castShadow: false, name: `${spec.id}-clan-beacon` });
      return tagVisual(group, 'lost_tribe_ship_hatch', 'crescent-hull-split-hatch-honor-runes');
    }

    if (spec.type === 'stargazer_checkpoint') {
      addMesh(group, box('stargazer-checkpoint-deck', [24, 0.8, 12]), surface, { position: [0, 0.4, 0], name: `${spec.id}-armored-deck` });
      addMesh(group, box('stargazer-checkpoint-booth', [7.5, 6.5, 7]), surface, { position: [-7.4, 3.6, 0.4], name: `${spec.id}-security-booth` });
      addMesh(group, box('stargazer-checkpoint-roof', [9, 0.65, 8.5]), materials.dark, { position: [-7.4, 7.2, 0.4], name: `${spec.id}-blast-roof` });
      addMesh(group, box('stargazer-checkpoint-window', [0.25, 2.1, 4.8]), materials.signal, { position: [-3.55, 4.3, 0.4], castShadow: false, name: `${spec.id}-observation-window` });
      addMesh(group, box('stargazer-checkpoint-gate-arm', [15.5, 0.55, 0.7]), surface, { position: [4.8, 3.7, 0], rotation: [0, 0, -0.08], name: `${spec.id}-gate-arm` });
      addInstancedMesh(group, box('stargazer-checkpoint-bollard', [1.2, 2.6, 1.2]), materials.dark, [
        { position: [-11, 1.3, -5] }, { position: [-11, 1.3, 5] },
        { position: [0, 1.3, -5] }, { position: [0, 1.3, 5] },
        { position: [11, 1.3, -5] }, { position: [11, 1.3, 5] },
      ], { name: `${spec.id}-impact-bollards` });
      addInstancedMesh(group, cylinder('stargazer-checkpoint-lamp-mast', 0.14, 0.22, 8, 7), materials.dark, [
        { position: [-11, 4.8, -5] }, { position: [11, 4.8, -5] },
      ], { name: `${spec.id}-floodlight-masts` });
      addInstancedMesh(group, this.geometry('stargazer-checkpoint-floodlight', () => new THREE.BoxGeometry(1.8, 0.7, 0.55)), materials.signal, [
        { position: [-11, 8.7, -4.7], rotation: [-0.25, 0, 0] },
        { position: [11, 8.7, -4.7], rotation: [-0.25, 0, 0] },
      ], { name: `${spec.id}-floodlights`, castShadow: false });
      return tagVisual(group, 'stargazer_checkpoint', 'armored-booth-bollard-gate');
    }

    if (spec.type === 'stargazer_containment_lab') {
      addMesh(group, box('stargazer-lab-core', [18, 10, 15]), surface, { position: [0, 5.2, 0], name: `${spec.id}-containment-core` });
      addMesh(group, box('stargazer-lab-wing', [9, 7.2, 12]), surface, { position: [-13, 3.8, 0.8], name: `${spec.id}-west-lab-wing` });
      addMesh(group, box('stargazer-lab-wing', [9, 7.2, 12]), surface, { position: [13, 3.8, -0.8], name: `${spec.id}-east-lab-wing` });
      addInstancedMesh(group, box('stargazer-lab-roof-slab', [10, 0.65, 16]), materials.dark, [
        { position: [-8.8, 10.5, 0], rotation: [0, 0, -0.06] },
        { position: [8.8, 10.5, 0], rotation: [0, 0, 0.06] },
      ], { name: `${spec.id}-armored-roof-slabs` });
      addInstancedMesh(group, box('stargazer-lab-window', [3.2, 2.1, 0.24]), materials.signal, [
        { position: [-5.8, 6, 7.62] }, { position: [0, 6, 7.62] }, { position: [5.8, 6, 7.62] },
        { position: [-13, 4.7, 6.9] }, { position: [13, 4.7, 5.4] },
      ], { name: `${spec.id}-observation-windows`, castShadow: false });
      addInstancedMesh(group, cylinder('stargazer-lab-vent', 1.05, 1.25, 3.4, 9), materials.dark, [
        { position: [-5.5, 12.1, -2.8] }, { position: [0, 12.1, -2.8] }, { position: [5.5, 12.1, -2.8] },
      ], { name: `${spec.id}-roof-scrubbers` });
      addMesh(group, cylinder('stargazer-lab-tube', 2.2, 2.2, 5.8, 14), materials.signal, { position: [0, 3.4, 8.8], castShadow: false, name: `${spec.id}-containment-tube` });
      addMesh(group, this.geometry('stargazer-lab-tube-cap', () => new THREE.TorusGeometry(2.25, 0.32, 7, 18)), materials.dark, { position: [0, 6.3, 8.8], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-tube-cap` });
      addInstancedMesh(group, box('stargazer-lab-stair', [7.5, 0.45, 1.6]), surface,
        Array.from({ length: 5 }, (_, index) => ({ position: [0, 0.25 + index * 0.35, 11.3 + index * 1.15] })),
        { name: `${spec.id}-access-steps` });
      return tagVisual(group, 'stargazer_containment_lab', 'three-module-observation-laboratory');
    }

    const expedition = spec.type === 'expedition_wreck';
    const bodyGeo = expedition
      ? cylinder('expedition-fuselage', 4.2, 4.8, 16, 12)
      : box('wreck-hull', [14, 5.5, 7.2]);
    addMesh(group, bodyGeo, surface, {
      position: expedition ? [-1, 3.5, 0] : [-2.7, 3.1, 0],
      rotation: expedition ? [0, 0, Math.PI / 2 + 0.08] : [0.08, 0.18, -0.16],
      scale: expedition ? [1, 1, 0.82] : [1, 1, 1],
      name: `${spec.id}-core`,
    });
    if (expedition) {
      for (let index = 0; index < 3; index += 1) {
        addMesh(group, this.geometry('expedition-engine', () => new THREE.ConeGeometry(1.5, 4, 9, 1, true)), materials.dark, {
          position: [-8.5, 2.2 + index * 1.45, (index - 1) * 2.5], rotation: [0, 0, -Math.PI / 2], name: `${spec.id}-engine-${index + 1}`,
        });
      }
      addMesh(group, this.geometry('expedition-torn-ring', () => new THREE.TorusGeometry(4.4, 0.5, 7, 18, Math.PI * 1.45)), materials.dark, { position: [6.8, 3.5, 0], rotation: [0, Math.PI / 2, 0.3], name: `${spec.id}-torn-ring` });
      addMesh(group, cylinder('expedition-distress-mast', 0.16, 0.26, 10, 7), materials.dark, { position: [1, 10, -1.8], rotation: [0, 0, -0.22], name: `${spec.id}-distress-mast` });
      addMesh(group, this.geometry('expedition-beacon', () => new THREE.OctahedronGeometry(0.9, 0)), materials.signal, { position: [-0.1, 14.8, -1.8], castShadow: false, name: `${spec.id}-distress-beacon` });
      return tagVisual(group, 'expedition_wreck', 'crashed-capsule-engine-tail');
    }
    addMesh(group, box('wreck-split-hull', [8.5, 4.2, 6.4]), surface, { position: [7, 2.2, -2.4], rotation: [-0.12, -0.48, 0.23], name: `${spec.id}-east-module` });
    addMesh(group, box('wreck-detached-panel', [8, 0.45, 5]), materials.dark, { position: [-7.5, 1, 5.2], rotation: [0.32, -0.25, -0.08], name: `${spec.id}-west-module` });
    for (let index = 0; index < 3; index += 1) {
      addMesh(group, this.geometry('wreck-rib', () => new THREE.TorusGeometry(3.4, 0.32, 6, 14, Math.PI)), materials.dark, { position: [-4 + index * 3, 5.2, 0], rotation: [0, Math.PI / 2, 0], name: `${spec.id}-exposed-rib-${index + 1}` });
    }
    addMesh(group, this.geometry('wreck-sparks', () => new THREE.OctahedronGeometry(0.75, 0)), materials.signal, { position: [2.4, 4.8, 0], castShadow: false, name: `${spec.id}-live-conduit` });
    return tagVisual(group, 'wreckage', 'split-hull-exposed-ribs');
  }

  createPyramidStructure(spec, materials) {
    const group = new THREE.Group();
    const surface = this.material(spec.texture);
    const box = (key, size) => this.geometry(key, () => new THREE.BoxGeometry(...size));
    const cylinder = (key, top, bottom, height, segments = 10) => this.geometry(key, () => new THREE.CylinderGeometry(top, bottom, height, segments));

    if (spec.type === 'weyland_drill_array') {
      addMesh(group, cylinder('bouvet-drill-plinth', 5.8, 6.8, 1.4, 12), surface, { position: [0, 0.7, 0], name: `${spec.id}-ice-anchored-plinth` });
      addInstancedMesh(group, cylinder('bouvet-drill-leg', 0.24, 0.42, 16, 8), materials.dark, [
        { position: [-4.8, 8.2, -4.2], rotation: [0, 0, -0.12] },
        { position: [4.8, 8.2, -4.2], rotation: [0, 0, 0.12] },
        { position: [-4.8, 8.2, 4.2], rotation: [0, 0, -0.12] },
        { position: [4.8, 8.2, 4.2], rotation: [0, 0, 0.12] },
      ], { name: `${spec.id}-drill-gantry-legs` });
      addMesh(group, box('bouvet-drill-head', [10.8, 3.4, 8.8]), surface, { position: [0, 14.2, 0], name: `${spec.id}-thermal-drill-head` });
      addMesh(group, cylinder('bouvet-drill-shaft', 0.75, 1.15, 22, 10), materials.dark, { position: [0, 7.5, 0], name: `${spec.id}-bore-shaft` });
      addInstancedMesh(group, this.geometry('bouvet-drill-lamp', () => new THREE.OctahedronGeometry(0.72, 0)), materials.signal, [
        { position: [-4.7, 15.8, 3.8] }, { position: [4.7, 15.8, 3.8] },
      ], { name: `${spec.id}-thermal-lamps`, castShadow: false });
      return tagVisual(group, spec.type, 'weyland-four-leg-thermal-drill-gantry');
    }

    if (spec.type === 'pyramid_entrance') {
      addMesh(group, box('pyramid-entrance-plinth', [35, 2.2, 22]), surface, { position: [0, 1.1, 0], name: `${spec.id}-threshold` });
      addInstancedMesh(group, box('pyramid-entrance-step', [30, 1.1, 3]), surface,
        Array.from({ length: 5 }, (_, index) => ({ position: [0, 0.6 + index * 0.8, 13 - index * 2.6], scale: [1 - index * 0.08, 1, 1] })),
        { name: `${spec.id}-descending-steps` });
      addInstancedMesh(group, box('pyramid-entrance-pier', [5.2, 24, 7]), surface, [
        { position: [-13, 13, -3], rotation: [0, 0, -0.09] },
        { position: [13, 13, -3], rotation: [0, 0, 0.09] },
      ], { name: `${spec.id}-megalithic-piers` });
      addMesh(group, box('pyramid-entrance-lintel', [31, 5, 8]), surface, { position: [0, 25, -3], name: `${spec.id}-megalithic-lintel` });
      addInstancedMesh(group, box('pyramid-entrance-glyph', [3.1, 0.36, 0.2]), materials.signal,
        Array.from({ length: 7 }, (_, index) => ({ position: [-9 + index * 3, 24.8 + Math.sin(index) * 0.8, 1.05], rotation: [0, 0, (index - 3) * 0.05] })),
        { name: `${spec.id}-holographic-glyphs`, castShadow: false });
      return tagVisual(group, spec.type, 'stepped-ice-buried-megalithic-threshold');
    }

    if (spec.type === 'pyramid_sacrificial_dais') {
      addMesh(group, cylinder('pyramid-sacrifice-base', 16, 19, 3.2, 8), surface, { position: [0, 1.6, 0], name: `${spec.id}-octagonal-dais` });
      addMesh(group, cylinder('pyramid-sacrifice-tier', 12, 15, 2.2, 8), surface, { position: [0, 4.3, 0], name: `${spec.id}-upper-tier` });
      const slabs = Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2;
        return { position: [Math.cos(angle) * 8.4, 6.1, Math.sin(angle) * 8.4], rotation: [0, -angle, 0.08 * Math.sin(index)] };
      });
      addInstancedMesh(group, box('pyramid-sacrifice-slab', [3.1, 1.2, 8.2]), surface, slabs, { name: `${spec.id}-seven-sacrificial-slabs` });
      addInstancedMesh(group, this.geometry('pyramid-restraint', () => new THREE.TorusGeometry(0.7, 0.12, 6, 14)), materials.signal,
        slabs.map(({ position, rotation }) => ({ position: [position[0], 6.85, position[2]], rotation: [Math.PI / 2, rotation[1], 0] })),
        { name: `${spec.id}-restraint-rings`, castShadow: false });
      return tagVisual(group, spec.type, 'seven-slab-octagonal-sacrificial-chamber');
    }

    if (spec.type === 'pyramid_plasma_vault') {
      addMesh(group, cylinder('pyramid-plasma-base', 14, 17, 2.8, 10), surface, { position: [0, 1.4, 0], name: `${spec.id}-weapon-dais` });
      addInstancedMesh(group, cylinder('pyramid-plasma-pillar', 1.2, 1.8, 9, 8), surface, [-1, 0, 1].map((offset) => ({ position: [offset * 6.2, 5.8, 0] })), { name: `${spec.id}-weapon-pillars` });
      addInstancedMesh(group, this.geometry('pyramid-plasma-caster', () => new THREE.CylinderGeometry(0.48, 0.72, 6.2, 9)), materials.dark,
        [-1, 0, 1].map((offset) => ({ position: [offset * 6.2, 10.7, 0], rotation: [0, 0, offset * 0.18] })),
        { name: `${spec.id}-three-plasma-casters` });
      addInstancedMesh(group, this.geometry('pyramid-plasma-orb', () => new THREE.SphereGeometry(0.88, 12, 8)), materials.signal,
        [-1, 0, 1].map((offset) => ({ position: [offset * 6.2, 13.7, 0] })),
        { name: `${spec.id}-charged-plasma-cores`, castShadow: false });
      return tagVisual(group, spec.type, 'tri-pedestal-young-blood-plasma-vault');
    }

    if (spec.type === 'pyramid_queen_restraint') {
      addMesh(group, cylinder('pyramid-queen-pit', 18, 22, 3.2, 16), surface, { position: [0, 1.6, 0], name: `${spec.id}-royal-pit-rim` });
      addMesh(group, cylinder('pyramid-queen-core', 8, 10, 2, 12), materials.membrane, { position: [0, 3.8, 0], name: `${spec.id}-resin-core` });
      const anchors = Array.from({ length: 4 }, (_, index) => {
        const angle = index * Math.PI / 2 + Math.PI / 4;
        return { position: [Math.cos(angle) * 14, 9, Math.sin(angle) * 14], rotation: [0, -angle, 0] };
      });
      addInstancedMesh(group, box('pyramid-queen-anchor', [3.4, 15, 3.4]), surface, anchors, { name: `${spec.id}-four-restraint-towers` });
      addInstancedMesh(group, this.geometry('pyramid-queen-chain', () => new THREE.TorusGeometry(7.6, 0.25, 7, 24, Math.PI)), materials.dark,
        anchors.map(({ position }, index) => ({ position: [position[0] * 0.5, 8, position[2] * 0.5], rotation: [Math.PI / 2, index * Math.PI / 2, 0] })),
        { name: `${spec.id}-restraint-chains` });
      addMesh(group, this.geometry('pyramid-queen-holo', () => new THREE.TorusGeometry(11, 0.16, 7, 28)), materials.signal, { position: [0, 5.2, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-royal-status-ring` });
      return tagVisual(group, spec.type, 'four-anchor-royal-restraint-pit');
    }

    if (spec.type === 'pyramid_arena_gate') {
      addInstancedMesh(group, box('pyramid-arena-pier', [4.4, 18, 5.2]), surface, [
        { position: [-9, 9, 0], rotation: [0, 0, -0.12] }, { position: [9, 9, 0], rotation: [0, 0, 0.12] },
      ], { name: `${spec.id}-arena-piers` });
      addMesh(group, box('pyramid-arena-lintel', [22, 4.2, 6]), surface, { position: [0, 18.2, 0], name: `${spec.id}-arena-lintel` });
      addInstancedMesh(group, this.geometry('pyramid-arena-rib', () => new THREE.ConeGeometry(0.65, 15, 7)), materials.membrane,
        Array.from({ length: 6 }, (_, index) => ({ position: [-6.5 + index * 2.6, 10, -2.8], rotation: [0, 0, (index - 2.5) * 0.05] })),
        { name: `${spec.id}-resin-ribs` });
      addMesh(group, this.geometry('pyramid-arena-mark', () => new THREE.OctahedronGeometry(1.15, 0)), materials.signal, { position: [0, 22, 0], castShadow: false, name: `${spec.id}-grid-mark` });
      return tagVisual(group, spec.type, 'resin-invaded-megalithic-grid-arena-gate');
    }

    if (spec.type === 'pyramid_shift_wall') {
      addMesh(group, box('pyramid-shift-wall-body', [15, 18, 3.4]), surface, { position: [0, 9, 0], name: `${spec.id}-sliding-megalith` });
      addInstancedMesh(group, box('pyramid-shift-wall-tooth', [2.1, 2.1, 4.2]), surface,
        Array.from({ length: 6 }, (_, index) => ({ position: [-6.2 + index * 2.48, 1.1, 0], rotation: [0, 0, Math.PI / 4] })),
        { name: `${spec.id}-locking-teeth` });
      addInstancedMesh(group, box('pyramid-shift-wall-glyph', [2.2, 0.3, 0.2]), materials.signal,
        Array.from({ length: 5 }, (_, index) => ({ position: [0, 4.5 + index * 2.3, 1.78], rotation: [0, 0, (index - 2) * 0.11] })),
        { name: `${spec.id}-moving-wall-glyphs`, castShadow: false });
      group.userData.pyramidShiftWall = true;
      group.userData.shiftGroup = spec.shiftGroup;
      return tagVisual(group, spec.type, 'animated-locking-megalith-wall');
    }

    addMesh(group, cylinder('pyramid-weapon-pod-base', 4.2, 5.1, 1.2, 10), surface, { position: [0, 0.6, 0], name: `${spec.id}-landing-base` });
    addMesh(group, this.geometry('pyramid-weapon-pod-shell', () => new THREE.CapsuleGeometry(2.8, 7, 6, 12)), surface, { position: [0, 5.3, 0], name: `${spec.id}-armored-shell` });
    addMesh(group, box('pyramid-weapon-pod-door', [4.2, 6.2, 0.45]), materials.dark, { position: [0, 5, 2.55], rotation: [-0.1, 0, 0], name: `${spec.id}-open-rack-door` });
    addInstancedMesh(group, this.geometry('pyramid-weapon-pod-rack', () => new THREE.CylinderGeometry(0.16, 0.24, 4.8, 7)), materials.signal, [
      { position: [-1.15, 5, 2.9], rotation: [0, 0, -0.2] }, { position: [1.15, 5, 2.9], rotation: [0, 0, 0.2] },
    ], { name: `${spec.id}-weapon-racks`, castShadow: false });
    return tagVisual(group, spec.type, 'young-blood-armored-weapon-drop-pod');
  }

  createShrine(spec, materials) {
    const group = new THREE.Group();
    const surface = this.material(spec.texture);
    const cylinder = (key, top, bottom, height, segments = 10) => this.geometry(key, () => new THREE.CylinderGeometry(top, bottom, height, segments));

    if (spec.type === 'trophy_tree') {
      addMesh(group, cylinder('trophy-tree-trunk', 1.6, 3.5, 19, 9), surface, { position: [0, 9.5, 0], scale: [1, 1, 1.15], name: `${spec.id}-trunk` });
      const canopy = Array.from({ length: 5 }, (_, index) => {
        const angle = (index / 5) * Math.PI * 2;
        const x = Math.cos(angle) * 3.6;
        const z = Math.sin(angle) * 3.6;
        return { index, angle, x, z };
      });
      addInstancedMesh(group, cylinder('trophy-tree-branch', 0.45, 0.9, 9, 7), surface,
        canopy.map(({ index, angle, x, z }) => ({ position: [x, 14 + (index % 2) * 2, z], rotation: [Math.cos(angle) * 0.8, 0, -Math.sin(angle) * 0.8] })),
        { name: `${spec.id}-branches` });
      addInstancedMesh(group, this.geometry('trophy-tree-skull', () => new THREE.IcosahedronGeometry(1.1, 0)), materials.bone,
        canopy.map(({ index, x, z }) => ({ position: [x * 1.7, 12.2 + (index % 2) * 1.2, z * 1.7], scale: [1, 0.78, 0.9] })),
        { name: `${spec.id}-trophies` });
      addInstancedMesh(group, this.geometry('trophy-tree-tusk', () => new THREE.ConeGeometry(0.22, 1.8, 5)), materials.bone,
        canopy.map(({ index, x, z }) => ({ position: [x * 1.7, 10.9 + (index % 2) * 1.2, z * 1.7] })),
        { name: `${spec.id}-tusks` });
      return tagVisual(group, 'trophy_tree', 'branching-trophy-canopy');
    }

    if (spec.type === 'royal_dais') {
      addMesh(group, cylinder('royal-dais-low', 11, 13, 2, 14), materials.membrane, { position: [0, 1, 0], name: `${spec.id}-lower-dais` });
      addMesh(group, cylinder('royal-dais-high', 7.5, 9, 2.2, 12), materials.membrane, { position: [0, 2.8, -1.5], name: `${spec.id}-upper-dais` });
      addMesh(group, this.geometry('royal-throne', () => new THREE.IcosahedronGeometry(3.8, 1)), materials.membrane, { position: [0, 6.2, -3], scale: [1.15, 1.4, 0.8], name: `${spec.id}-throne-core` });
      addInstancedMesh(group, this.geometry('royal-rib', () => new THREE.ConeGeometry(0.62, 12, 6)), materials.membrane,
        Array.from({ length: 7 }, (_, index) => ({ position: [(index - 3) * 2, 8.3 + Math.abs(index - 3) * 0.35, -4.4], rotation: [0, 0, (index - 3) * -0.11] })),
        { name: `${spec.id}-crown-ribs` });
      addMesh(group, this.geometry('royal-crown', () => new THREE.TorusGeometry(5.8, 0.45, 7, 20, Math.PI)), materials.signal, { position: [0, 12.5, -4.2], castShadow: false, name: `${spec.id}-crown` });
      return tagVisual(group, 'royal_dais', 'ribbed-organic-throne');
    }

    if (spec.type === 'blooding_dais') {
      addMesh(group, cylinder('blooding-dais', 9.5, 11.5, 2.8, 8), surface, { position: [0, 1.4, 0], name: `${spec.id}-dais` });
      addMesh(group, this.geometry('blooding-glyph', () => new THREE.CylinderGeometry(4.2, 4.2, 0.22, 3)), materials.signal, { position: [0, 2.9, 0], rotation: [0, Math.PI / 6, 0], castShadow: false, name: `${spec.id}-blooding-glyph` });
      addInstancedMesh(group, this.geometry('blooding-obelisk', () => new THREE.ConeGeometry(0.75, 8, 4)), materials.dark,
        Array.from({ length: 6 }, (_, index) => ({ position: [Math.cos((index / 6) * Math.PI * 2) * 7.8, 5, Math.sin((index / 6) * Math.PI * 2) * 7.8], rotation: [0, -(index / 6) * Math.PI * 2, (index % 2 ? 1 : -1) * 0.12] })),
        { name: `${spec.id}-blade-circle` });
      addMesh(group, this.geometry('blooding-focus', () => new THREE.OctahedronGeometry(1.5, 0)), materials.signal, { position: [0, 5.2, 0], castShadow: false, name: `${spec.id}-focus` });
      return tagVisual(group, 'blooding_dais', 'tri-glyph-blade-circle');
    }

    if (spec.type === 'weapon_shrine') {
      addMesh(group, cylinder('weapon-shrine-base', 7.2, 9, 2, 10), surface, { position: [0, 1, 0], name: `${spec.id}-dais` });
      addMesh(group, this.geometry('weapon-rack-crossbar', () => new THREE.BoxGeometry(12, 0.8, 1)), materials.dark, { position: [0, 8, 0], name: `${spec.id}-rack-crossbar` });
      addInstancedMesh(group, cylinder('weapon-rack-post', 0.4, 0.7, 11, 8), materials.dark,
        [-5, 5].map((x) => ({ position: [x, 6, 0] })), { name: `${spec.id}-rack-posts` });
      const weaponOffsets = Array.from({ length: 5 }, (_, index) => (index - 2) * 2.3);
      addInstancedMesh(group, cylinder('weapon-shaft', 0.14, 0.18, 9, 6), materials.bone,
        weaponOffsets.map((x, index) => ({ position: [x, 6.7, 0.2], rotation: [0, 0, (index - 2) * 0.04] })),
        { name: `${spec.id}-weapon-shafts` });
      addInstancedMesh(group, this.geometry('weapon-blade', () => new THREE.ConeGeometry(0.72, 2.8, 4)), materials.signal,
        weaponOffsets.map((x) => ({ position: [x, 12, 0.2] })),
        { name: `${spec.id}-weapon-blades`, castShadow: false });
      return tagVisual(group, 'weapon_shrine', 'illuminated-weapon-rack');
    }

    if (spec.type === 'trophy_gallery') {
      addMesh(group, this.geometry('gallery-floor', () => new THREE.BoxGeometry(18, 1.4, 7)), surface, { position: [0, 0.7, 0], name: `${spec.id}-dais` });
      addInstancedMesh(group, this.geometry('gallery-panel', () => new THREE.BoxGeometry(5.2, 11, 1.2)), materials.dark,
        Array.from({ length: 3 }, (_, index) => ({ position: [(index - 1) * 6, 6.2, -2], rotation: [0, (index - 1) * -0.18, 0] })),
        { name: `${spec.id}-gallery-panels` });
      const trophies = [];
      for (let index = 0; index < 3; index += 1) {
        for (let row = 0; row < 2; row += 1) trophies.push({
          position: [(index - 1) * 6 + (row ? 1.2 : -1.2), 5 + row * 3.5, -1.15],
          scale: [1, 0.78, 0.8],
        });
      }
      addInstancedMesh(group, this.geometry('gallery-trophy', () => new THREE.IcosahedronGeometry(1.25, 0)), materials.bone,
        trophies, { name: `${spec.id}-gallery-trophies` });
      addMesh(group, this.geometry('gallery-lineage-ring', () => new THREE.TorusGeometry(7.8, 0.28, 7, 24, Math.PI)), materials.signal, { position: [0, 12.3, -2], castShadow: false, name: `${spec.id}-lineage-arc` });
      return tagVisual(group, 'trophy_gallery', 'triptych-trophy-wall');
    }

    addMesh(group, cylinder('kalisk-nest-dais', 10.5, 12.5, 1.5, 14), materials.spore, { position: [0, 0.75, 0], name: `${spec.id}-dais` });
    addMesh(group, this.geometry('kalisk-nest-ring', () => new THREE.TorusGeometry(6.3, 1.2, 8, 24)), materials.spore, { position: [0, 2.2, 0], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-nest-ring` });
    addMesh(group, this.geometry('kalisk-nest-core', () => new THREE.IcosahedronGeometry(4.8, 1)), materials.spore, { position: [0, 5.2, 0], scale: [1.4, 0.72, 1.18], name: `${spec.id}-focus` });
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      addMesh(group, this.geometry('kalisk-nest-spine', () => new THREE.ConeGeometry(0.55, 8.5, 6)), materials.spore, { position: [Math.cos(angle) * 7.5, 4.5, Math.sin(angle) * 7.5], rotation: [Math.sin(angle) * 0.55, -angle, Math.cos(angle) * 0.55], name: `${spec.id}-spine-${index + 1}` });
    }
    addMesh(group, this.geometry('kalisk-nest-heart', () => new THREE.OctahedronGeometry(1.4, 0)), materials.signal, { position: [0, 6, 0], castShadow: false, name: `${spec.id}-heart` });
    return tagVisual(group, 'kalisk_nest', 'radial-spore-nest');
  }

  createTower(spec, materials) {
    const group = new THREE.Group();
    const surface = this.material(spec.texture);
    if (spec.type === 'stargazer_watchtower') {
      const legGeo = this.geometry('stargazer-watchtower-leg', () => new THREE.BoxGeometry(0.7, 18, 0.7));
      addInstancedMesh(group, legGeo, materials.dark, [
        { position: [-3.3, 9, -3.3], rotation: [0, 0, -0.03] },
        { position: [3.3, 9, -3.3], rotation: [0, 0, 0.03] },
        { position: [-3.3, 9, 3.3], rotation: [0, 0, -0.03] },
        { position: [3.3, 9, 3.3], rotation: [0, 0, 0.03] },
      ], { name: `${spec.id}-armored-legs` });
      addMesh(group, this.geometry('stargazer-watchtower-platform', () => new THREE.BoxGeometry(9.5, 0.8, 9.5)), surface, { position: [0, 18, 0], name: `${spec.id}-platform` });
      addMesh(group, this.geometry('stargazer-watchtower-cabin', () => new THREE.BoxGeometry(7, 5.8, 7)), surface, { position: [0, 21.3, 0], name: `${spec.id}-guard-cabin` });
      addInstancedMesh(group, this.geometry('stargazer-watchtower-window', () => new THREE.BoxGeometry(4.6, 1.8, 0.2)), materials.signal, [
        { position: [0, 22.2, 3.55] },
        { position: [0, 22.2, -3.55] },
        { position: [3.55, 22.2, 0], rotation: [0, Math.PI / 2, 0] },
        { position: [-3.55, 22.2, 0], rotation: [0, Math.PI / 2, 0] },
      ], { name: `${spec.id}-panoramic-windows`, castShadow: false });
      addMesh(group, this.geometry('stargazer-watchtower-roof', () => new THREE.CylinderGeometry(5.4, 5.4, 0.7, 8)), materials.dark, { position: [0, 24.6, 0], rotation: [0, Math.PI / 8, 0], name: `${spec.id}-roof` });
      addMesh(group, this.geometry('stargazer-watchtower-mast', () => new THREE.CylinderGeometry(0.16, 0.24, 6.5, 7)), materials.dark, { position: [0, 28, 0], name: `${spec.id}-sensor-mast` });
      addMesh(group, this.geometry('stargazer-watchtower-beacon', () => new THREE.OctahedronGeometry(0.9, 0)), materials.signal, { position: [0, 31.5, 0], castShadow: false, name: `${spec.id}-tracking-beacon` });
      return tagVisual(group, 'stargazer_watchtower', 'four-leg-panoramic-security-tower');
    }
    const legGeo = this.geometry('tower-leg', () => new THREE.CylinderGeometry(0.48, 0.72, 18, 8));
    for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) addMesh(group, legGeo, materials.dark, { position: [x, 9, z], rotation: [0, 0, x * 0.018] });
    addMesh(group, this.geometry('tower-tank', () => new THREE.CylinderGeometry(5.4, 5.4, 8, 14)), surface, { position: [0, 21, 0], name: `${spec.id}-tank` });
    addMesh(group, this.geometry('tower-cap', () => new THREE.ConeGeometry(5.6, 3.2, 14)), surface, { position: [0, 26.6, 0], name: `${spec.id}-cap` });
    addMesh(group, this.geometry('tower-beacon', () => new THREE.SphereGeometry(0.72, 10, 8)), materials.signal, { position: [0, 29.2, 0], castShadow: false });
    return tagVisual(group, 'water_tower', 'four-leg-elevated-cistern');
  }

  createPen(spec, materials) {
    const group = new THREE.Group();
    const surface = this.material(spec.texture);
    if (spec.type === 'stargazer_kennel') {
      const cagePost = this.geometry('stargazer-kennel-post', () => new THREE.BoxGeometry(0.65, 6.8, 0.65));
      const corners = [[-8, -8], [0, -8], [8, -8], [-8, 0], [8, 0], [-8, 8], [0, 8], [8, 8]];
      addInstancedMesh(group, cagePost, surface, corners.map(([x, z]) => ({ position: [x, 3.4, z] })), { name: `${spec.id}-reinforced-posts` });
      const railTransforms = [];
      for (const z of [-8, 8]) for (const y of [1.2, 3.4, 5.8]) railTransforms.push({ position: [0, y, z] });
      for (const x of [-8, 8]) for (const y of [1.2, 3.4, 5.8]) railTransforms.push({ position: [x, y, 0], rotation: [0, Math.PI / 2, 0] });
      addInstancedMesh(group, this.geometry('stargazer-kennel-rail', () => new THREE.BoxGeometry(16, 0.34, 0.42)), materials.dark, railTransforms, { name: `${spec.id}-containment-rails` });
      const energyBars = [];
      for (let index = 0; index < 9; index += 1) {
        const offset = -7 + index * 1.75;
        energyBars.push({ position: [offset, 3.4, -8.25] });
        energyBars.push({ position: [offset, 3.4, 8.25] });
      }
      addInstancedMesh(group, this.geometry('stargazer-kennel-energy-bar', () => new THREE.BoxGeometry(0.16, 5.6, 0.16)), materials.signal, energyBars, { name: `${spec.id}-energy-grid`, castShadow: false });
      addMesh(group, this.geometry('stargazer-kennel-roof', () => new THREE.BoxGeometry(17, 0.55, 17)), surface, { position: [0, 7, 0], name: `${spec.id}-armored-roof` });
      addInstancedMesh(group, this.geometry('stargazer-kennel-subject', () => new THREE.DodecahedronGeometry(1.7, 0)), materials.dark, [
        { position: [-4.2, 1.5, -2.4], rotation: [0, 0.4, 0], scale: [1.8, 0.75, 0.78] },
        { position: [3.8, 1.5, 2.5], rotation: [0, -0.7, 0], scale: [1.8, 0.75, 0.78] },
      ], { name: `${spec.id}-hound-silhouettes` });
      addMesh(group, this.geometry('stargazer-kennel-console', () => new THREE.BoxGeometry(3.4, 2.2, 1.8)), materials.signal, { position: [9.2, 1.2, -5.3], rotation: [0, -0.18, 0], castShadow: false, name: `${spec.id}-release-console` });
      return tagVisual(group, 'stargazer_kennel', 'reinforced-energy-grid-hound-kennel');
    }
    const postGeo = this.geometry('pen-post', () => new THREE.BoxGeometry(0.55, 4.8, 0.55));
    const railGeo = this.geometry('pen-rail', () => new THREE.BoxGeometry(8, 0.35, 0.45));
    for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) addMesh(group, postGeo, surface, { position: [x, 2.4, z] });
    for (const [x, z, y] of [[0, -7, 0], [0, 7, 0], [-7, 0, Math.PI / 2], [7, 0, Math.PI / 2]]) {
      addMesh(group, railGeo, surface, { position: [x, 2.2, z], rotation: [0, y, 0] });
      addMesh(group, railGeo, surface, { position: [x, 3.6, z], rotation: [0, y, 0] });
    }
    const podGeo = spec.type === 'egg_nursery'
      ? this.geometry('pen-egg', () => new THREE.SphereGeometry(1.9, 12, 9))
      : this.geometry('pen-feed', () => new THREE.CylinderGeometry(1.5, 1.8, 2.5, 8));
    for (let index = 0; index < 5; index += 1) {
      const angle = index * 2.19;
      addMesh(group, podGeo, spec.type === 'egg_nursery' ? materials.membrane : materials.bone, { position: [Math.cos(angle) * 4.2, 1.8, Math.sin(angle) * 4.2], scale: [0.78, 1.25, 0.78], name: `${spec.id}-subject-${index + 1}` });
    }
    return tagVisual(group, spec.type, spec.type === 'egg_nursery' ? 'resin-egg-corral' : 'frontier-stock-corral');
  }

  createInstancedCluster(spec, materials) {
    const group = new THREE.Group();
    const count = Math.max(3, Math.min(12, Number(spec.instances) || (spec.type === 'cover_cluster' ? 5 : 6)));
    const surface = this.material(spec.texture);
    const dummy = new THREE.Object3D();
    const addInstances = (name, geometry, material, transform) => {
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      for (let index = 0; index < count; index += 1) {
        transform(dummy, index, count);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      }
      mesh.castShadow = !['beacon_line', 'brazier_ring'].includes(spec.type);
      mesh.receiveShadow = true;
      mesh.name = `${spec.id}-${name}`;
      mesh.userData.instanceRole = spec.type;
      mesh.userData.visualVariant = spec.type;
      group.add(mesh);
      return mesh;
    };
    const linePosition = (object, index, total, y = 1.7, spacing = 4.6) => {
      const offset = index - (total - 1) / 2;
      object.position.set(offset * spacing, y + (index % 2) * 0.35, Math.sin(index * 1.71) * 2.6);
      object.rotation.set(0, (index % 3) * 0.24, 0);
      const variation = 0.82 + (index % 4) * 0.09;
      object.scale.setScalar(variation);
    };

    if (spec.type === 'ice_crag_line') {
      addInstances('fractured-ice-spires', this.geometry('bouvet-ice-spire', () => new THREE.ConeGeometry(2.7, 17, 6)), surface, (object, index, total) => {
        linePosition(object, index, total, 8.5, 6.2);
        object.rotation.set((index % 2 ? 1 : -1) * 0.13, index * 0.31, (index % 3 - 1) * 0.1);
        object.scale.set(0.82 + (index % 3) * 0.13, 0.76 + (index % 4) * 0.11, 0.82 + (index % 3) * 0.13);
      });
      addInstances('ice-cap-facets', this.geometry('bouvet-ice-cap', () => new THREE.OctahedronGeometry(2.4, 0)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 16, 6.2);
        object.rotation.set(index * 0.11, index * 0.37, 0.18);
        object.scale.set(0.75, 1.4, 0.75);
      });
      return tagVisual(group, spec.type, 'fractured-blue-ice-crag-line');
    }

    if (spec.type === 'pyramid_resin_ribs') {
      addInstances('biomechanical-ribs', this.geometry('bouvet-resin-rib', () => new THREE.TorusGeometry(4.2, 0.62, 7, 18, Math.PI)), materials.membrane, (object, index, total) => {
        linePosition(object, index, total, 5.2, 6.2);
        object.rotation.set(0, Math.PI / 2 + (index % 2 ? 0.1 : -0.1), Math.PI / 2);
        object.scale.set(1, 1.08 + (index % 3) * 0.08, 1);
      });
      addInstances('resin-spines', this.geometry('bouvet-resin-spine', () => new THREE.ConeGeometry(0.55, 8.5, 6)), materials.membrane, (object, index, total) => {
        linePosition(object, index, total, 8.4, 6.2);
        object.rotation.set(0, index * 0.2, (index % 2 ? 1 : -1) * 0.2);
        object.scale.setScalar(1);
      });
      return tagVisual(group, spec.type, 'resin-overgrown-biomechanical-rib-gallery');
    }

    if (spec.type === 'pyramid_egg_cluster') {
      addInstances('sealed-eggs', this.geometry('bouvet-pyramid-egg', () => new THREE.SphereGeometry(2.1, 12, 9)), materials.membrane, (object, index, total) => {
        linePosition(object, index, total, 2.5, 4.3);
        object.rotation.set(0.08 * Math.sin(index), index * 0.43, 0.05 * Math.cos(index));
        object.scale.set(0.82, 1.42 + (index % 3) * 0.08, 0.82);
      });
      addInstances('egg-root-tendrils', this.geometry('bouvet-egg-tendril', () => new THREE.TorusGeometry(2.2, 0.18, 5, 14, Math.PI)), materials.membrane, (object, index, total) => {
        linePosition(object, index, total, 0.35, 4.3);
        object.rotation.set(Math.PI / 2, index * 0.65, 0);
        object.scale.setScalar(1);
      });
      return tagVisual(group, spec.type, 'sealed-ovoid-resin-nursery-cluster');
    }

    if (spec.type === 'thermal_vent_array') {
      addInstances('thermal-vents', this.geometry('bouvet-thermal-vent', () => new THREE.CylinderGeometry(1.45, 2.1, 3.2, 9)), surface, (object, index, total) => {
        linePosition(object, index, total, 1.6, 5.2);
        object.scale.setScalar(0.9 + (index % 3) * 0.12);
      });
      addInstances('thermal-plumes', this.geometry('bouvet-thermal-plume', () => new THREE.ConeGeometry(1.5, 7.5, 8, 1, true)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 6.4, 5.2);
        object.scale.set(0.72, 1 + (index % 2) * 0.18, 0.72);
      });
      addMesh(group, this.geometry('bouvet-thermal-manifold', () => new THREE.BoxGeometry(28, 0.7, 3.2)), materials.dark, { position: [0, 0.35, -2.8], name: `${spec.id}-drill-manifold` });
      return tagVisual(group, spec.type, 'weyland-geothermal-vent-manifold');
    }

    if (spec.type === 'police_vehicle_line') {
      addInstances('vehicle-bodies', this.geometry('urban-police-body', () => new THREE.BoxGeometry(6.8, 2.1, 3.2)), surface, (object, index, total) => {
        linePosition(object, index, total, 1.55, 8.4);
        object.rotation.y = (index % 2 ? 1 : -1) * 0.2;
        object.scale.set(1, 1, 1);
      });
      addInstances('vehicle-cabins', this.geometry('urban-police-cabin', () => new THREE.BoxGeometry(3.5, 1.7, 2.8)), materials.dark, (object, index, total) => {
        linePosition(object, index, total, 3.2, 8.4);
        object.rotation.y = (index % 2 ? 1 : -1) * 0.2;
        object.scale.set(1, 1, 1);
      });
      addInstances('emergency-lights', this.geometry('urban-police-lightbar', () => new THREE.BoxGeometry(2.6, 0.35, 0.5)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 4.2, 8.4);
        object.rotation.y = (index % 2 ? 1 : -1) * 0.2;
        object.scale.set(1, 1, 1);
      });
      addMesh(group, this.geometry('urban-police-barricade', () => new THREE.BoxGeometry(40, 1.1, 0.6)), materials.dark, { position: [0, 0.55, -5], name: `${spec.id}-street-barricade` });
      return tagVisual(group, 'police_vehicle_line', 'angled-police-cruiser-barricade-lightbar-line');
    }

    if (spec.type === 'rooftop_equipment') {
      addInstances('hvac-boxes', this.geometry('urban-rooftop-hvac', () => new THREE.BoxGeometry(5.2, 3.2, 4.4)), surface, (object, index, total) => {
        linePosition(object, index, total, 1.8, 6.4);
        object.rotation.y = (index % 3) * 0.22;
        object.scale.set(0.86 + (index % 2) * 0.18, 0.8 + (index % 3) * 0.12, 1);
      });
      addInstances('extractor-fans', this.geometry('urban-rooftop-fan', () => new THREE.CylinderGeometry(1.25, 1.45, 1.2, 10)), materials.dark, (object, index, total) => {
        linePosition(object, index, total, 4.15, 6.4);
        object.scale.setScalar(1);
      });
      addInstances('fan-grilles', this.geometry('urban-rooftop-grille', () => new THREE.TorusGeometry(1.2, 0.12, 6, 16)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 4.82, 6.4);
        object.rotation.x = Math.PI / 2;
        object.scale.setScalar(1);
      });
      addMesh(group, this.geometry('urban-rooftop-duct', () => new THREE.BoxGeometry(35, 1.4, 1.8)), materials.dark, { position: [0, 2.4, -4.2], name: `${spec.id}-shared-duct` });
      return tagVisual(group, 'rooftop_equipment', 'hvac-fan-duct-rooftop-cover-line');
    }

    if (spec.type === 'palm_line') {
      addInstances('palm-trunks', this.geometry('urban-palm-trunk', () => new THREE.CylinderGeometry(0.42, 0.85, 19, 8)), surface, (object, index, total) => {
        linePosition(object, index, total, 9.5, 7.2);
        object.rotation.z = (index % 2 ? 1 : -1) * 0.08;
        object.scale.set(1, 0.86 + (index % 3) * 0.1, 1);
      });
      addInstances('palm-crowns', this.geometry('urban-palm-crown', () => new THREE.SphereGeometry(3.4, 9, 6)), materials.dark, (object, index, total) => {
        linePosition(object, index, total, 19.5, 7.2);
        object.scale.set(1.7, 0.34, 1.7);
      });
      addInstances('palm-fronds', this.geometry('urban-palm-frond', () => new THREE.ConeGeometry(0.6, 8, 4)), materials.dark, (object, index, total) => {
        linePosition(object, index, total, 19.3, 7.2);
        object.rotation.set(Math.PI / 2, index * 1.73, 0);
        object.scale.set(1, 1, 0.35);
      });
      return tagVisual(group, 'palm_line', 'heatwave-palm-trunk-frond-silhouette-line');
    }

    if (spec.type === 'stargazer_barrier_line') {
      addInstances('blast-barriers', this.geometry('stargazer-barrier-body', () => new THREE.BoxGeometry(3.8, 2.5, 1.8)), surface, (object, index, total) => {
        linePosition(object, index, total, 1.25, 4.5);
        object.rotation.y = (index % 2 ? 1 : -1) * 0.08;
        object.scale.set(1, 1, 0.9);
      });
      addInstances('armor-chevrons', this.geometry('stargazer-barrier-chevron', () => new THREE.BoxGeometry(2.5, 0.32, 1.9)), materials.dark, (object, index, total) => {
        linePosition(object, index, total, 2.45, 4.5);
        object.rotation.set(0, 0, (index % 2 ? 1 : -1) * 0.22);
        object.scale.setScalar(1);
      });
      addInstances('warning-lamps', this.geometry('stargazer-barrier-lamp', () => new THREE.OctahedronGeometry(0.38, 0)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 3.25, 4.5);
        object.scale.setScalar(1);
      });
      return tagVisual(group, 'stargazer_barrier_line', 'armored-chevron-security-line');
    }

    if (spec.type === 'stargazer_pod_line') {
      addInstances('containment-pods', this.geometry('stargazer-pod-body', () => new THREE.CylinderGeometry(1.65, 1.9, 5.6, 12)), surface, (object, index, total) => linePosition(object, index, total, 3, 5.1));
      addInstances('containment-domes', this.geometry('stargazer-pod-dome', () => new THREE.SphereGeometry(1.68, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 5.8, 5.1);
        object.scale.set(1, 0.7, 1);
      });
      addInstances('containment-rings', this.geometry('stargazer-pod-ring', () => new THREE.TorusGeometry(1.82, 0.2, 6, 18)), materials.dark, (object, index, total) => {
        linePosition(object, index, total, 3.5, 5.1);
        object.rotation.x = Math.PI / 2;
        object.scale.setScalar(1);
      });
      addMesh(group, this.geometry('stargazer-pod-manifold', () => new THREE.BoxGeometry(31, 0.65, 3.8)), materials.dark, { position: [0, 0.35, 0], name: `${spec.id}-pod-manifold` });
      return tagVisual(group, 'stargazer_pod_line', 'sealed-observation-pod-array');
    }

    if (spec.type === 'cleaner_canisters') {
      addInstances('canister-bodies', this.geometry('cleaner-canister', () => new THREE.CylinderGeometry(1.05, 1.18, 4.8, 10)), surface, (object, index, total) => {
        linePosition(object, index, total, 2.5, 3.2);
        object.rotation.z = (index % 2 ? 1 : -1) * 0.07;
      });
      addInstances('pressure-caps', this.geometry('cleaner-cap', () => new THREE.SphereGeometry(1.05, 10, 7)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 5, 3.2);
        object.scale.set(0.72, 0.45, 0.72);
      });
      addMesh(group, this.geometry('cleaner-rack-base', () => new THREE.BoxGeometry(15, 0.55, 4.4)), materials.dark, { position: [0, 0.3, 0], name: `${spec.id}-containment-rack` });
      addMesh(group, this.geometry('cleaner-manifold', () => new THREE.BoxGeometry(15, 0.35, 0.5)), materials.signal, { position: [0, 4.8, -1.5], castShadow: false, name: `${spec.id}-pressure-manifold` });
      return tagVisual(group, 'cleaner_canisters', 'pressurized-canister-rack');
    }

    if (spec.type === 'windbreak') {
      addInstances('slanted-panels', this.geometry('windbreak-panel', () => new THREE.BoxGeometry(0.55, 5.2, 6.4)), surface, (object, index, total) => {
        const offset = index - (total - 1) / 2;
        object.position.set(offset * 3.4, 2.7, Math.sin(index * 0.9) * 1.6);
        object.rotation.set(0, 0.18 + (index % 2) * 0.12, (index % 2 ? 1 : -1) * 0.16);
        object.scale.set(1, 0.85 + (index % 3) * 0.1, 1);
      });
      addInstances('anchor-posts', this.geometry('windbreak-post', () => new THREE.CylinderGeometry(0.18, 0.3, 6.2, 7)), materials.dark, (object, index, total) => {
        const offset = index - (total - 1) / 2;
        object.position.set(offset * 3.4, 3, Math.sin(index * 0.9) * 1.6 - 2.9);
        object.rotation.set(0, 0, 0);
        object.scale.setScalar(1);
      });
      return tagVisual(group, 'windbreak', 'slanted-frontier-baffle-line');
    }

    if (spec.type === 'cover_cluster') {
      const layout = getCoverClusterLayout(count);
      addInstances('wedge-cover', this.geometry('cover-wedge', () => new THREE.ConeGeometry(2.6, 5.2, 4)), surface, (object, index) => {
        const entry = layout[index];
        object.position.set(entry.x, 2, entry.z);
        object.rotation.set(Math.PI / 2, -entry.angle + Math.PI / 4, 0);
        object.scale.set(...entry.wedgeScale);
      });
      addInstances('cover-capstones', this.geometry('cover-capstone', () => createWeatheredSceneryRock(1.45, 2)), surface, (object, index) => {
        const entry = layout[index];
        object.position.set(entry.x, 4.1, entry.z);
        object.rotation.set(0.2, index * 0.4, 0.1);
        object.scale.setScalar(entry.capstoneScale);
      });
      return tagVisual(group, 'cover_cluster', 'crescent-wedge-barricade');
    }

    if (spec.type === 'regen_node_line') {
      addInstances('regen-stalks', this.geometry('regen-stalk', () => new THREE.CylinderGeometry(0.35, 0.8, 5.5, 8)), materials.spore, (object, index, total) => linePosition(object, index, total, 2.75, 5.2));
      addInstances('regen-pods', this.geometry('regen-pod', () => new THREE.IcosahedronGeometry(1.75, 1)), materials.spore, (object, index, total) => {
        linePosition(object, index, total, 6.1, 5.2);
        object.scale.set(1.1, 1.35, 1.1);
      });
      addInstances('regen-halos', this.geometry('regen-halo', () => new THREE.TorusGeometry(1.8, 0.16, 6, 16)), materials.signal, (object, index, total) => {
        linePosition(object, index, total, 6.1, 5.2);
        object.rotation.x = Math.PI / 2;
        object.scale.setScalar(1);
      });
      return tagVisual(group, 'regen_node_line', 'stalk-pod-energy-halo-line');
    }

    let geometry = this.geometry('cluster-box', () => new THREE.BoxGeometry(3.2, 3.2, 3.2));
    let material = surface;
    if (['stone_line', 'bone_line'].includes(spec.type)) {
      geometry = this.geometry('cluster-stone', () => createWeatheredSceneryRock(2.1, 2));
      material = spec.type === 'bone_line' ? materials.bone : surface;
    } else if (['rib_corridor', 'totem_ring', 'bone_arch'].includes(spec.type)) {
      geometry = this.geometry('cluster-rib', () => new THREE.ConeGeometry(0.7, 8, 6));
      material = spec.type === 'rib_corridor' ? materials.membrane : materials.bone;
    } else if (['cocoon_cluster', 'spore_grove'].includes(spec.type)) {
      geometry = this.geometry('cluster-pod', () => new THREE.IcosahedronGeometry(2.1, 1));
      material = spec.type === 'cocoon_cluster' ? materials.membrane : materials.spore;
    } else if (spec.type === 'brazier_ring') {
      geometry = this.geometry('cluster-brazier', () => new THREE.ConeGeometry(1.15, 4.2, 7));
      material = materials.signal;
    } else if (spec.type === 'beacon_line') {
      geometry = this.geometry('cluster-beacon', () => new THREE.OctahedronGeometry(1.5, 0));
      material = materials.signal;
    }
    const ringLayout = ['brazier_ring', 'totem_ring'].includes(spec.type);
    addInstances('instances', geometry, material, (object, index, total) => {
      const offset = index - (total - 1) / 2;
      const angle = ringLayout ? (index / total) * Math.PI * 2 : 0;
      object.position.set(ringLayout ? Math.cos(angle) * 12 : offset * 4.6, spec.type === 'rib_corridor' ? 4.2 : spec.type === 'beacon_line' ? 2.2 : 1.7 + (index % 2) * 0.35, ringLayout ? Math.sin(angle) * 12 : Math.sin(index * 1.71) * 2.6);
      object.rotation.set(spec.type === 'rib_corridor' ? Math.PI : 0, ringLayout ? -angle : (index % 3) * 0.24, spec.type === 'rib_corridor' ? Math.sin(index) * 0.18 : 0);
      const variation = 0.82 + (index % 4) * 0.09;
      object.scale.setScalar(variation);
    });
    return tagVisual(group, spec.type, `instanced-${spec.type}`);
  }

  createV26Landmark(spec, materials) {
    const group = new THREE.Group();
    const surface = this.material(spec.texture);
    if (spec.type === 'sevastopol_cryo_bay') {
      // Plateforme pressurisée + 6 caissons d'hypersommeil Seegson + portique
      addMesh(group, this.geometry('sev-cryo-deck', () => createBeveledSceneryBox(22, 1.4, 16, 0.25)), surface, { position: [0, 0.7, 0], name: `${spec.id}-deck` });
      for (const side of [-1, 1]) {
        for (let pod = -1; pod <= 1; pod += 1) {
          addMesh(group, this.geometry('sev-cryo-pod', () => createBeveledSceneryBox(3.2, 2.2, 5.4, 0.2)), materials.dark, { position: [pod * 5.8, 2.4, side * 4.2], name: `${spec.id}-pod-${side}-${pod}` });
          addMesh(group, this.geometry('sev-cryo-glass', () => new THREE.CylinderGeometry(1.15, 1.15, 4.4, 10)), materials.signal, { position: [pod * 5.8, 3.6, side * 4.2], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-glass-${side}-${pod}` });
        }
        addMesh(group, this.geometry('sev-gantry-col', () => new THREE.BoxGeometry(1.4, 13.5, 1.4)), materials.dark, { position: [side * 9.5, 7.2, 0], name: `${spec.id}-col-${side}` });
      }
      addMesh(group, this.geometry('sev-gantry-bridge', () => new THREE.BoxGeometry(21, 1.2, 3.6)), surface, { position: [0, 14.2, 0], name: `${spec.id}-catwalk` });
      return tagVisual(group, 'sevastopol_cryo_bay', 'pressurized-six-pod-cryo-gantry');
    }
    if (spec.type === 'apollo_server_core') {
      // Tour centrale IA Apollo / MU-TH-UR 6000 à baies lumineuses
      addMesh(group, this.geometry('apollo-plinth', () => new THREE.CylinderGeometry(9.2, 10.5, 2.2, 8)), materials.dark, { position: [0, 1.1, 0], name: `${spec.id}-plinth` });
      addMesh(group, this.geometry('apollo-spire', () => new THREE.CylinderGeometry(4.2, 5.4, 17, 8)), surface, { position: [0, 10.2, 0], name: `${spec.id}-spire` });
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        addMesh(group, this.geometry('apollo-rack', () => new THREE.BoxGeometry(2.2, 12.5, 1.6)), materials.dark, { position: [Math.cos(angle) * 6.4, 8.2, Math.sin(angle) * 6.4], rotation: [0, -angle, 0], name: `${spec.id}-rack-${i}` });
        addMesh(group, this.geometry('apollo-led', () => new THREE.BoxGeometry(0.45, 9.2, 0.3)), materials.signal, { position: [Math.cos(angle) * 7.3, 8.5, Math.sin(angle) * 7.3], rotation: [0, -angle, 0], castShadow: false, name: `${spec.id}-led-${i}` });
      }
      addMesh(group, this.geometry('apollo-crown', () => new THREE.TorusGeometry(5.6, 0.55, 6, 16)), materials.signal, { position: [0, 18.8, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-crown` });
      return tagVisual(group, 'apollo_server_core', 'octagonal-apollo-mainframe-spire');
    }
    if (spec.type === 'juggernaut_monolith') {
      // Côtes biomécaniques courbes du Juggernaut + Monolithe tête Mala'kak
      addMesh(group, this.geometry('jugg-base', () => new THREE.CylinderGeometry(11.5, 13.5, 2.6, 10)), surface, { position: [0, 1.3, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('jugg-head', () => new THREE.CylinderGeometry(3.8, 4.6, 13.5, 9)), surface, { position: [0, 9.2, 0], name: `${spec.id}-monolith-head` });
      for (let rib = -2; rib <= 2; rib += 1) {
        addMesh(group, this.geometry('jugg-rib', () => new THREE.TorusGeometry(10.5, 0.95, 7, 16, Math.PI * 0.72)), materials.dark, { position: [rib * 3.8, 7.2, -1.5], rotation: [0.15, Math.PI / 2, -0.35], name: `${spec.id}-rib-${rib + 3}` });
      }
      addMesh(group, this.geometry('jugg-orrery', () => new THREE.TorusGeometry(5.2, 0.38, 6, 18)), materials.signal, { position: [0, 19.2, 0], rotation: [Math.PI / 3, 0.4, 0], castShadow: false, name: `${spec.id}-orrery` });
      return tagVisual(group, 'juggernaut_monolith', 'curved-juggernaut-ribs-monolith');
    }
    if (spec.type === 'ampoule_vault') {
      // Sanctuaire circulaire des urnes de Pathogène Noir A0-3959X.91
      addMesh(group, this.geometry('amp-dais', () => new THREE.CylinderGeometry(10.5, 11.8, 1.8, 12)), surface, { position: [0, 0.9, 0], name: `${spec.id}-dais` });
      for (let idx = 0; idx < 8; idx += 1) {
        const angle = (idx / 8) * Math.PI * 2;
        addMesh(group, this.geometry('amp-urn', () => new THREE.CylinderGeometry(0.95, 1.15, 4.2, 8)), materials.dark, { position: [Math.cos(angle) * 6.8, 3.8, Math.sin(angle) * 6.8], name: `${spec.id}-urn-${idx}` });
      }
      addMesh(group, this.geometry('amp-altar', () => new THREE.BoxGeometry(5.2, 5.4, 5.2)), materials.dark, { position: [0, 4.4, 0], name: `${spec.id}-altar` });
      addMesh(group, this.geometry('amp-holo', () => new THREE.OctahedronGeometry(2.1, 0)), materials.signal, { position: [0, 9.6, 0], castShadow: false, name: `${spec.id}-holo` });
      return tagVisual(group, 'ampoule_vault', 'eight-urn-pathogen-sanctuary');
    }
    if (spec.type === 'comanche_camp') {
      // Campement Comanche 1719 : 3 tipis de chasse + foyer central + séchoir
      const tipiPositions = [[-6.5, 0, -4.5], [6.8, 0, -3.8], [0.4, 0, 7.2]];
      tipiPositions.forEach(([x, y, z], idx) => {
        addMesh(group, this.geometry('comanche-tipi', () => new THREE.ConeGeometry(4.4, 11.5, 7)), surface, { position: [x, y + 5.75, z], name: `${spec.id}-tipi-${idx}` });
        addMesh(group, this.geometry('comanche-poles', () => new THREE.CylinderGeometry(0.22, 0.45, 13.6, 6)), materials.bone, { position: [x, y + 6.8, z], name: `${spec.id}-poles-${idx}` });
      });
      addMesh(group, this.geometry('comanche-hearth', () => new THREE.TorusGeometry(2.2, 0.45, 6, 12)), materials.dark, { position: [0, 0.45, 0], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-hearth` });
      addMesh(group, this.geometry('comanche-fire', () => new THREE.ConeGeometry(1.3, 3.2, 6)), materials.signal, { position: [0, 1.8, 0], castShadow: false, name: `${spec.id}-fire` });
      return tagVisual(group, 'comanche_camp', 'three-tipi-frontier-hearth-camp');
    }
    // bison_bonefield
    addMesh(group, this.geometry('bison-crag', () => createWeatheredSceneryRock(7.2, 2)), this.material('/assets/textures/yautja-stone.webp'), { position: [0, 4.5, -4], scale: [1.45, 1.25, 1.15], name: `${spec.id}-crag` });
    for (let rib = -3; rib <= 3; rib += 1) {
      addMesh(group, this.geometry('bison-rib', () => new THREE.TorusGeometry(4.2, 0.36, 6, 12, Math.PI)), materials.bone, { position: [rib * 2.2, 1.2, 3.8], rotation: [0.22, Math.PI / 2, 0], name: `${spec.id}-rib-${rib + 4}` });
    }
    if (spec.type === 'auriga_cloning_vats') {
      // Salle des 7 cuves de clonage bio-vertes de l'USM Auriga
      addMesh(group, this.geometry('aur-vat-deck', () => createBeveledSceneryBox(22, 1.4, 15, 0.24)), surface, { position: [0, 0.7, 0], name: `${spec.id}-deck` });
      for (let i = -2; i <= 2; i += 1) {
        addMesh(group, this.geometry('aur-vat-base', () => new THREE.CylinderGeometry(1.6, 1.85, 1.6, 10)), materials.dark, { position: [i * 3.9, 2.1, -3.2], name: `${spec.id}-base-${i + 3}` });
        addMesh(group, this.geometry('aur-vat-tank', () => new THREE.CylinderGeometry(1.32, 1.32, 7.4, 12)), materials.signal, { position: [i * 3.9, 6.5, -3.2], castShadow: false, name: `${spec.id}-tank-${i + 3}` });
        addMesh(group, this.geometry('aur-vat-cap', () => new THREE.CylinderGeometry(1.75, 1.5, 1.1, 10)), materials.dark, { position: [i * 3.9, 10.6, -3.2], name: `${spec.id}-cap-${i + 3}` });
      }
      addMesh(group, this.geometry('aur-vat-header', () => new THREE.BoxGeometry(20.5, 1.2, 3.8)), materials.dark, { position: [0, 11.7, -3.2], name: `${spec.id}-header` });
      return tagVisual(group, 'auriga_cloning_vats', 'five-vat-auriga-cloning-laboratory');
    }
    if (spec.type === 'betty_cargo_bay') {
      // Soute et coque du cargo contrebandier Betty
      addMesh(group, this.geometry('betty-pad', () => createBeveledSceneryBox(24, 1.2, 16, 0.25)), surface, { position: [0, 0.6, 0], name: `${spec.id}-pad` });
      addMesh(group, this.geometry('betty-hull', () => createBeveledSceneryBox(13, 5.2, 8.5, 0.45)), materials.dark, { position: [0, 4.6, -1], name: `${spec.id}-hull` });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('betty-engine', () => new THREE.CylinderGeometry(1.6, 2.0, 7.2, 10)), materials.dark, { position: [side * 8.4, 4.2, -1.5], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-eng-${side}` });
        addMesh(group, this.geometry('betty-glow', () => new THREE.TorusGeometry(1.3, 0.24, 6, 12)), materials.signal, { position: [side * 8.4, 4.2, -5.2], castShadow: false, name: `${spec.id}-glow-${side}` });
      }
      addMesh(group, this.geometry('betty-ramp', () => new THREE.BoxGeometry(5.6, 0.45, 6.2)), surface, { position: [0, 1.6, 5.4], rotation: [0.32, 0, 0], name: `${spec.id}-ramp` });
      return tagVisual(group, 'betty_cargo_bay', 'betty-smuggler-cargo-shuttle-bay');
    }
    if (spec.type === 'feudal_torii_dojo') {
      // Grand portique Torii vermillon + pavillon féodal du clan
      addMesh(group, this.geometry('torii-deck', () => createBeveledSceneryBox(20, 1.2, 14, 0.2)), this.material('/assets/textures/yautja-stone.webp'), { position: [0, 0.6, 0], name: `${spec.id}-deck` });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('torii-pillar', () => new THREE.CylinderGeometry(0.92, 1.12, 14.5, 8)), surface, { position: [side * 6.4, 8.0, 2.8], name: `${spec.id}-pillar-${side}` });
        addMesh(group, this.geometry('torii-lantern', () => new THREE.BoxGeometry(1.6, 2.8, 1.6)), materials.signal, { position: [side * 9.2, 3.2, 4.2], castShadow: false, name: `${spec.id}-lantern-${side}` });
      }
      addMesh(group, this.geometry('torii-kasagi', () => new THREE.BoxGeometry(18.5, 1.35, 1.9)), materials.signal, { position: [0, 15.2, 2.8], name: `${spec.id}-kasagi` });
      addMesh(group, this.geometry('torii-nuki', () => new THREE.BoxGeometry(15.2, 0.85, 1.2)), materials.dark, { position: [0, 12.6, 2.8], name: `${spec.id}-nuki` });
      addMesh(group, this.geometry('dojo-pavilion', () => createBeveledSceneryBox(12, 7.2, 7.5, 0.25)), materials.dark, { position: [0, 4.6, -3.5], name: `${spec.id}-dojo` });
      return tagVisual(group, 'feudal_torii_dojo', 'feudal-torii-gate-and-clan-dojo');
    }
    if (spec.type === 'viking_longship_wreck') {
      // Coque de drakkar viking brisé sur les rochers du fjord
      addMesh(group, this.geometry('drakkar-crag', () => createWeatheredSceneryRock(7.4, 2)), this.material('/assets/textures/bouvetoya-ice-rock.webp'), { position: [-4.5, 3.2, 0], scale: [1.3, 0.85, 1.2], name: `${spec.id}-crag` });
      addMesh(group, this.geometry('drakkar-hull', () => createBeveledSceneryBox(21, 3.8, 6.2, 0.45)), surface, { position: [1, 2.6, 0], rotation: [0.16, 0.1, 0.14], name: `${spec.id}-hull` });
      addMesh(group, this.geometry('drakkar-prow', () => new THREE.ConeGeometry(1.6, 7.5, 6)), materials.dark, { position: [11.5, 6.4, 0], rotation: [0, 0, -0.58], name: `${spec.id}-prow` });
      addMesh(group, this.geometry('drakkar-mast', () => new THREE.CylinderGeometry(0.36, 0.48, 12.5, 8)), surface, { position: [0, 8.2, 0], rotation: [0.12, 0, -0.22], name: `${spec.id}-mast` });
      for (let s = -2; s <= 2; s += 1) {
        addMesh(group, this.geometry('drakkar-shield', () => new THREE.CylinderGeometry(1.05, 1.05, 0.22, 10)), materials.signal, { position: [s * 3.1, 3.8, 3.2], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-shield-${s + 3}` });
      }
      return tagVisual(group, 'viking_longship_wreck', 'beached-viking-longship-fjord-wreck');
    }
    if (spec.type === 'lead_works_furnace') {
      // Fonderie de plomb fondu Fiorina 161 : cuve géante incandescente + pont roulant + cheminées
      addMesh(group, this.geometry('fio-furnace-base', () => createBeveledSceneryBox(24, 1.8, 18, 0.25)), surface, { position: [0, 0.9, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('fio-furnace-vat', () => new THREE.CylinderGeometry(7.2, 8.4, 6.2, 12)), materials.dark, { position: [0, 4.8, 0], name: `${spec.id}-vat` });
      addMesh(group, this.geometry('fio-molten-pool', () => new THREE.CylinderGeometry(6.1, 6.1, 0.65, 12)), materials.signal, { position: [0, 7.6, 0], castShadow: false, name: `${spec.id}-molten-lead` });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('fio-stack', () => new THREE.CylinderGeometry(1.4, 2.0, 16.5, 8)), materials.dark, { position: [side * 9.5, 9.6, -5.2], name: `${spec.id}-stack-${side}` });
        addMesh(group, this.geometry('fio-gantry-leg', () => new THREE.BoxGeometry(1.1, 14.5, 1.1)), surface, { position: [side * 8.6, 8.4, 4.8], name: `${spec.id}-leg-${side}` });
      }
      addMesh(group, this.geometry('fio-gantry-beam', () => new THREE.BoxGeometry(18.8, 1.4, 2.2)), materials.dark, { position: [0, 15.6, 4.8], name: `${spec.id}-beam` });
      return tagVisual(group, 'lead_works_furnace', 'fiorina-molten-lead-foundry-crucible');
    }
    if (spec.type === 'fiorina_ventilation_shafts') {
      // Conduits d'aération pénitentiaires et turbines de Fiorina 161
      addMesh(group, this.geometry('fio-vent-pad', () => createBeveledSceneryBox(21, 1.3, 15, 0.22)), surface, { position: [0, 0.65, 0], name: `${spec.id}-pad` });
      for (let i = -1; i <= 1; i += 1) {
        addMesh(group, this.geometry('fio-duct', () => new THREE.CylinderGeometry(2.4, 2.4, 13.5, 8)), materials.dark, { position: [i * 5.8, 4.6, 0], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-duct-${i + 2}` });
        addMesh(group, this.geometry('fio-turbine-ring', () => new THREE.TorusGeometry(2.1, 0.28, 6, 12)), materials.signal, { position: [i * 5.8, 4.6, 6.8], castShadow: false, name: `${spec.id}-ring-${i + 2}` });
      }
      addMesh(group, this.geometry('fio-blast-roof', () => new THREE.BoxGeometry(19.5, 1.5, 11.5)), surface, { position: [0, 8.2, 0], name: `${spec.id}-roof` });
      return tagVisual(group, 'fiorina_ventilation_shafts', 'fiorina-triple-ventilation-tunnel-bank');
    }
    if (spec.type === 'super_predator_camp') {
      // Campement totémique des Super Predators (Predators 2010) : totem central, crânes et braseros
      addMesh(group, this.geometry('gpp-camp-dais', () => new THREE.CylinderGeometry(11.8, 13.4, 1.6, 10)), this.material('/assets/textures/yautja-stone.webp'), { position: [0, 0.8, 0], name: `${spec.id}-dais` });
      addMesh(group, this.geometry('gpp-totem-post', () => new THREE.CylinderGeometry(1.15, 1.55, 16.5, 8)), materials.dark, { position: [0, 9.2, 0], name: `${spec.id}-totem` });
      addMesh(group, this.geometry('gpp-totem-cross', () => new THREE.BoxGeometry(9.2, 1.1, 1.2)), materials.bone, { position: [0, 12.6, 0], name: `${spec.id}-crossbar` });
      for (let i = 0; i < 4; i += 1) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        addMesh(group, this.geometry('gpp-brazier', () => new THREE.CylinderGeometry(1.2, 1.6, 3.6, 7)), materials.dark, { position: [Math.cos(angle) * 7.8, 3.2, Math.sin(angle) * 7.8], name: `${spec.id}-brazier-${i}` });
        addMesh(group, this.geometry('gpp-flame', () => new THREE.ConeGeometry(0.95, 2.6, 6)), materials.signal, { position: [Math.cos(angle) * 7.8, 6.2, Math.sin(angle) * 7.8], castShadow: false, name: `${spec.id}-flame-${i}` });
      }
      return tagVisual(group, 'super_predator_camp', 'berserker-clan-totem-and-braziers');
    }
    if (spec.type === 'game_preserve_hunt_field') {
      // Chenils blindés du Tracker & cages à Hell-Hounds (Predators 2010)
      addMesh(group, this.geometry('gpp-kennel-deck', () => createBeveledSceneryBox(22, 1.2, 14, 0.2)), surface, { position: [0, 0.6, 0], name: `${spec.id}-deck` });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('gpp-cage-frame', () => new THREE.BoxGeometry(7.8, 6.2, 8.6)), materials.dark, { position: [side * 5.6, 4.3, 0], name: `${spec.id}-cage-${side}` });
        addMesh(group, this.geometry('gpp-cage-beacon', () => new THREE.CylinderGeometry(0.35, 0.45, 5.2, 6)), materials.signal, { position: [side * 5.6, 9.6, 0], castShadow: false, name: `${spec.id}-beacon-${side}` });
      }
      addMesh(group, this.geometry('gpp-kennel-arch', () => new THREE.TorusGeometry(6.2, 0.55, 6, 14, Math.PI)), materials.bone, { position: [0, 7.2, 0], name: `${spec.id}-arch` });
      return tagVisual(group, 'game_preserve_hunt_field', 'tracker-hellhound-armored-kennel-cages');
    }
    if (spec.type === 'derelict_space_jockey_chamber') {
      // Chambre monumentale du Space Jockey pétrifié (Alien 1979) : siège télescope biomécanique + côtes Giger
      addMesh(group, this.geometry('nos-jockey-dais', () => new THREE.CylinderGeometry(11.5, 13.5, 2.2, 12)), surface, { position: [0, 1.1, 0], name: `${spec.id}-dais` });
      addMesh(group, this.geometry('nos-jockey-pedestal', () => new THREE.CylinderGeometry(3.2, 4.4, 7.5, 10)), materials.dark, { position: [0, 5.4, 0], name: `${spec.id}-pedestal` });
      // Canon-télescope du pilote pétrifié incliné vers le ciel
      addMesh(group, this.geometry('nos-jockey-scope', () => new THREE.CylinderGeometry(1.1, 1.8, 12.5, 9)), materials.dark, { position: [0, 11.4, 3.6], rotation: [0.85, 0, 0], name: `${spec.id}-telescope` });
      addMesh(group, this.geometry('nos-jockey-fossil', () => new THREE.CapsuleGeometry(1.3, 3.2, 6, 10)), materials.bone, { position: [0, 9.8, -0.4], rotation: [-0.25, 0, 0], name: `${spec.id}-fossil` });
      for (let r = -2; r <= 2; r += 1) {
        addMesh(group, this.geometry('nos-giger-rib', () => new THREE.TorusGeometry(10.8, 0.78, 6, 16, Math.PI * 0.8)), materials.dark, { position: [r * 3.6, 8.2, -2.5], rotation: [0.1, Math.PI / 2, 0], name: `${spec.id}-rib-${r + 3}` });
      }
      addMesh(group, this.geometry('nos-mist-ring', () => new THREE.TorusGeometry(9.6, 0.28, 6, 20)), materials.signal, { position: [0, 2.5, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-mist` });
      return tagVisual(group, 'derelict_space_jockey_chamber', 'petrified-space-jockey-telescope-chamber');
    }
    if (spec.type === 'nostromo_muthur_bridge') {
      // Passerelle rétro-futuriste & salle MU/TH/UR 6000 de l'USCSS Nostromo (1979)
      addMesh(group, this.geometry('nos-bridge-pad', () => createBeveledSceneryBox(22, 1.3, 15, 0.22)), surface, { position: [0, 0.65, 0], name: `${spec.id}-pad` });
      addMesh(group, this.geometry('nos-muthur-shell', () => new THREE.CylinderGeometry(5.6, 6.2, 7.6, 8)), materials.dark, { position: [0, 5.1, -1.5], name: `${spec.id}-shell` });
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        addMesh(group, this.geometry('nos-muthur-bank', () => new THREE.BoxGeometry(2.1, 4.8, 0.4)), materials.signal, { position: [Math.cos(a) * 5.9, 5.1, -1.5 + Math.sin(a) * 5.9], rotation: [0, -a + Math.PI / 2, 0], castShadow: false, name: `${spec.id}-bank-${i}` });
      }
      addMesh(group, this.geometry('nos-bulkhead-arch', () => new THREE.BoxGeometry(18.5, 1.5, 3.2)), surface, { position: [0, 10.2, 4.8], name: `${spec.id}-arch` });
      return tagVisual(group, 'nostromo_muthur_bridge', 'nostromo-muthur-6000-mainframe-bridge');
    }
    if (spec.type === 'necropolis_petrified_plaza') {
      // Grande Place circulaire des Ingénieurs pétrifiés (Alien: Covenant 2017)
      addMesh(group, this.geometry('p4-plaza-floor', () => new THREE.CylinderGeometry(12.2, 13.8, 1.6, 12)), surface, { position: [0, 0.8, 0], name: `${spec.id}-floor` });
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        addMesh(group, this.geometry('p4-column', () => new THREE.CylinderGeometry(1.15, 1.45, 14.2, 8)), materials.dark, { position: [Math.cos(a) * 9.2, 8.2, Math.sin(a) * 9.2], name: `${spec.id}-col-${i}` });
      }
      addMesh(group, this.geometry('p4-obelisk', () => new THREE.ConeGeometry(2.4, 15.5, 6)), materials.bone, { position: [0, 9.2, 0], name: `${spec.id}-obelisk` });
      addMesh(group, this.geometry('p4-ring-seal', () => new THREE.TorusGeometry(6.8, 0.35, 6, 18)), materials.signal, { position: [0, 1.9, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-seal` });
      return tagVisual(group, 'necropolis_petrified_plaza', 'planet4-petrified-engineers-colonnade');
    }
    if (spec.type === 'david_anatomy_citadel') {
      // Citadelle gothique & laboratoire d'hybridation de David 8 (Planète 4)
      addMesh(group, this.geometry('p4-citadel-base', () => createBeveledSceneryBox(23, 1.6, 16, 0.25)), surface, { position: [0, 0.8, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('p4-citadel-hall', () => createBeveledSceneryBox(15, 11.2, 9.5, 0.35)), materials.dark, { position: [0, 7.2, -1.8], name: `${spec.id}-hall` });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('p4-spire', () => new THREE.ConeGeometry(2.2, 16.5, 6)), surface, { position: [side * 8.6, 9.8, -1.8], name: `${spec.id}-spire-${side}` });
      }
      addMesh(group, this.geometry('p4-autopsy-slab', () => new THREE.BoxGeometry(4.8, 1.4, 2.4)), materials.bone, { position: [0, 2.2, 5.2], name: `${spec.id}-slab` });
      addMesh(group, this.geometry('p4-pathogen-orb', () => new THREE.OctahedronGeometry(1.85, 0)), materials.signal, { position: [0, 14.5, -1.8], castShadow: false, name: `${spec.id}-orb` });
      return tagVisual(group, 'david_anatomy_citadel', 'david8-necropolis-anatomy-citadel');
    }
    if (spec.type === 'renaissance_romulus_lab') {
      // Laboratoire scientifique Composé Z-01 & racks cryo Facehuggers — Station Renaissance (Alien: Romulus 2024)
      addMesh(group, this.geometry('ren-lab-deck', () => createBeveledSceneryBox(23, 1.4, 16, 0.22)), surface, { position: [0, 0.7, 0], name: `${spec.id}-deck` });
      addMesh(group, this.geometry('ren-z01-core', () => new THREE.CylinderGeometry(3.2, 3.6, 10.4, 10)), materials.dark, { position: [0, 6.4, -2.2], name: `${spec.id}-z01-core` });
      addMesh(group, this.geometry('ren-z01-fluid', () => new THREE.CylinderGeometry(2.1, 2.1, 7.6, 10)), materials.signal, { position: [0, 6.4, -2.2], castShadow: false, name: `${spec.id}-z01-fluid` });
      for (let i = 0; i < 4; i += 1) {
        const x = -7.5 + i * 5.0;
        addMesh(group, this.geometry('ren-cryo-rack', () => createBeveledSceneryBox(2.2, 5.4, 2.2, 0.14)), materials.dark, { position: [x, 4.1, 4.6], name: `${spec.id}-rack-${i}` });
        addMesh(group, this.geometry('ren-cryo-strip', () => new THREE.BoxGeometry(1.6, 3.6, 0.22)), materials.signal, { position: [x, 4.2, 5.75], castShadow: false, name: `${spec.id}-strip-${i}` });
      }
      addMesh(group, this.geometry('ren-canopy', () => createBeveledSceneryBox(21, 1.4, 13, 0.2)), surface, { position: [0, 12.1, -1.0], name: `${spec.id}-canopy` });
      return tagVisual(group, 'renaissance_romulus_lab', 'renaissance-romulus-z01-compound-lab');
    }
    if (spec.type === 'renaissance_zerog_corridor') {
      // Corridor Gravité Zéro à anneaux de gravité artificielle & nacelle Corbelan — Station Renaissance
      addMesh(group, this.geometry('ren-zg-floor', () => createBeveledSceneryBox(12, 1.2, 22, 0.2)), surface, { position: [0, 0.6, 0], name: `${spec.id}-floor` });
      for (const z of [-8.0, -2.8, 2.8, 8.0]) {
        addMesh(group, this.geometry('ren-zg-ring', () => new THREE.TorusGeometry(6.8, 0.62, 7, 16)), materials.dark, { position: [0, 7.2, z], name: `${spec.id}-ring-${z}` });
      }
      addMesh(group, this.geometry('ren-zg-rail-l', () => new THREE.BoxGeometry(0.65, 0.9, 21)), materials.signal, { position: [-5.2, 2.2, 0], castShadow: false, name: `${spec.id}-rail-l` });
      addMesh(group, this.geometry('ren-zg-rail-r', () => new THREE.BoxGeometry(0.65, 0.9, 21)), materials.signal, { position: [5.2, 2.2, 0], castShadow: false, name: `${spec.id}-rail-r` });
      return tagVisual(group, 'renaissance_zerog_corridor', 'renaissance-zero-gravity-bulkhead-corridor');
    }
    if (spec.type === 'hadleys_atmosphere_processor') {
      // Processeur Atmosphérique n°1 de Hadley's Hope (Aliens 1986) — tour thermique géante
      addMesh(group, this.geometry('hh-proc-base', () => createBeveledSceneryBox(24, 2.2, 18, 0.28)), surface, { position: [0, 1.1, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('hh-proc-tower', () => new THREE.CylinderGeometry(5.8, 7.4, 16.2, 8)), materials.dark, { position: [0, 10.2, -1.5], name: `${spec.id}-tower` });
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        addMesh(group, this.geometry('hh-proc-fin', () => createBeveledSceneryBox(2.2, 13.5, 4.6, 0.16)), surface, { position: [Math.cos(a) * 7.6, 8.8, -1.5 + Math.sin(a) * 7.6], rotation: [0, -a, 0], name: `${spec.id}-fin-${i}` });
      }
      addMesh(group, this.geometry('hh-proc-glow', () => new THREE.TorusGeometry(6.3, 0.48, 6, 18)), materials.signal, { position: [0, 15.6, -1.5], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-overload-ring` });
      return tagVisual(group, 'hadleys_atmosphere_processor', 'hadleys-hope-atmosphere-processor-reactor');
    }
    if (spec.type === 'hadleys_uscm_apc_bay') {
      // Aire tactique USCM — Blindé M577 APC 1:1 + Tourelles automatiques UA 571-C + Dropship UD-4L
      addMesh(group, this.geometry('hh-bay-pad', () => createBeveledSceneryBox(22, 1.1, 16, 0.2)), surface, { position: [0, 0.55, 0], name: `${spec.id}-pad` });
      // Châssis blindé bas & profilé du M577 APC (Aliens 1986)
      addMesh(group, this.geometry('hh-m577-hull', () => createBeveledSceneryBox(9.2, 2.4, 3.6, 0.25)), materials.dark, { position: [-2.4, 2.9, 1.2], name: `${spec.id}-m577-apc` });
      addMesh(group, this.geometry('hh-m577-turret', () => new THREE.BoxGeometry(2.6, 0.9, 1.5)), materials.signal, { position: [-4.2, 4.4, 1.2], castShadow: false, name: `${spec.id}-m577-turret` });
      for (const wx of [-5.6, 0.8]) {
        for (const wz of [-0.7, 3.1]) {
          addMesh(group, this.geometry('hh-m577-wheel', () => new THREE.CylinderGeometry(1.15, 1.15, 0.72, 10)), materials.dark, { position: [wx, 1.85, wz], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-wheel-${wx}-${wz}` });
        }
      }
      // 2 Tourelles automatiques UA 571-C Sentry Gun en couverture
      for (const sx of [5.8, 8.2]) {
        addMesh(group, this.geometry('hh-sentry-tripod', () => new THREE.CylinderGeometry(0.42, 0.95, 2.1, 6)), materials.dark, { position: [sx, 2.1, -3.2], name: `${spec.id}-ua571c-base-${sx}` });
        addMesh(group, this.geometry('hh-sentry-barrel', () => new THREE.BoxGeometry(0.65, 0.55, 2.4)), materials.signal, { position: [sx, 3.3, -2.5], castShadow: false, name: `${spec.id}-ua571c-gun-${sx}` });
      }
      // Portique de débarquement UD-4L Cheyenne
      addMesh(group, this.geometry('hh-ud4l-gantry', () => createBeveledSceneryBox(16, 1.5, 4.2, 0.2)), surface, { position: [0, 10.6, -4.6], name: `${spec.id}-ud4l-gantry` });
      return tagVisual(group, 'hadleys_uscm_apc_bay', 'hadleys-hope-m577-apc-and-ua571c-bay');
    }
    if (spec.type === 'xenomorph_prime_mother_throne') {
      // Trône Chitinique de la Reine-Mère Suprême (Xenomorph Prime G-435 / Earth War)
      addMesh(group, this.geometry('xp-throne-dais', () => new THREE.CylinderGeometry(11.6, 13.8, 2.2, 10)), surface, { position: [0, 1.1, 0], name: `${spec.id}-dais` });
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        addMesh(group, this.geometry('xp-throne-rib', () => new THREE.CylinderGeometry(0.95, 1.45, 15.8, 7)), materials.dark, { position: [Math.cos(a) * 9.2, 8.8, Math.sin(a) * 9.2], rotation: [Math.sin(a) * 0.24, 0, -Math.cos(a) * 0.24], name: `${spec.id}-rib-${i}` });
      }
      addMesh(group, this.geometry('xp-mother-spire', () => new THREE.ConeGeometry(3.2, 17.5, 7)), materials.dark, { position: [0, 10.2, -3.2], name: `${spec.id}-spire` });
      addMesh(group, this.geometry('xp-royal-jelly-core', () => new THREE.OctahedronGeometry(2.6, 1)), materials.signal, { position: [0, 6.4, 1.8], castShadow: false, name: `${spec.id}-royal-jelly` });
      return tagVisual(group, 'xenomorph_prime_mother_throne', 'xenomorph-prime-queen-mother-throne');
    }
    if (spec.type === 'xenomorph_prime_resin_citadel') {
      // Citadelle de Résine & Puits d'Incubation Souverains (G-435)
      addMesh(group, this.geometry('xp-cit-base', () => createBeveledSceneryBox(22, 1.8, 16, 0.28)), surface, { position: [0, 0.9, 0], name: `${spec.id}-base` });
      for (const sx of [-6.8, 0, 6.8]) {
        addMesh(group, this.geometry('xp-cit-tower', () => new THREE.CylinderGeometry(2.1, 3.2, 14.2, 8)), materials.dark, { position: [sx, 8.2, -1.6], name: `${spec.id}-tower-${sx}` });
      }
      addMesh(group, this.geometry('xp-cit-pool', () => new THREE.CylinderGeometry(5.6, 6.0, 0.8, 12)), materials.signal, { position: [0, 2.1, 4.4], castShadow: false, name: `${spec.id}-pool` });
      return tagVisual(group, 'xenomorph_prime_resin_citadel', 'xenomorph-prime-resin-incubation-citadel');
    }
    if (spec.type === 'prodigy_neverland_spire') {
      // Tour de Recherche Neverland — Prodigy Corporation (Alien: Earth 2120)
      addMesh(group, this.geometry('pr-spire-plaza', () => createBeveledSceneryBox(24, 1.8, 18, 0.25)), surface, { position: [0, 0.9, 0], name: `${spec.id}-plaza` });
      addMesh(group, this.geometry('pr-spire-tower', () => createBeveledSceneryBox(12, 15.6, 10, 0.3)), materials.dark, { position: [0, 9.4, -2.0], name: `${spec.id}-tower` });
      addMesh(group, this.geometry('pr-neural-dome', () => new THREE.SphereGeometry(4.2, 14, 10)), materials.signal, { position: [0, 17.6, -2.0], castShadow: false, name: `${spec.id}-neural-dome` });
      for (const sx of [-8.2, 8.2]) {
        addMesh(group, this.geometry('pr-wing-fin', () => createBeveledSceneryBox(3.4, 11.4, 6.4, 0.2)), surface, { position: [sx, 7.2, -1.2], name: `${spec.id}-wing-${sx}` });
      }
      return tagVisual(group, 'prodigy_neverland_spire', 'prodigy-corp-neverland-consciousness-spire');
    }
    if (spec.type === 'maginot_orbital_crash') {
      // Épave fumante du cargo Weyland-Yutani USCSS Maginot écrasé sur New Siam (2120)
      addMesh(group, this.geometry('pr-mag-crater', () => new THREE.CylinderGeometry(11.8, 13.4, 1.4, 12)), surface, { position: [0, 0.7, 0], name: `${spec.id}-crater` });
      addMesh(group, this.geometry('pr-mag-hull', () => createBeveledSceneryBox(19, 6.2, 7.6, 0.35)), materials.dark, { position: [0, 4.6, -0.5], rotation: [0.16, 0.22, -0.24], name: `${spec.id}-hull` });
      for (let i = 0; i < 3; i += 1) {
        addMesh(group, this.geometry('pr-mag-vat', () => new THREE.CylinderGeometry(1.15, 1.25, 4.2, 8)), materials.signal, { position: [-4.5 + i * 4.5, 3.1, 5.2], castShadow: false, name: `${spec.id}-specimen-vat-${i}` });
      }
      return tagVisual(group, 'maginot_orbital_crash', 'uscss-maginot-orbital-crash-wreck');
    }
    if (spec.type === 'bg386_pyramid_ziggurat') {
      // Pyramide Ziggourat Yautja de BG-386 (AVP 2010) à degrés de basalte & obélisques plasma
      addMesh(group, this.geometry('bg-zig-step1', () => createBeveledSceneryBox(24, 3.2, 20, 0.3)), surface, { position: [0, 1.6, 0], name: `${spec.id}-step1` });
      addMesh(group, this.geometry('bg-zig-step2', () => createBeveledSceneryBox(17, 4.2, 14, 0.25)), materials.dark, { position: [0, 5.2, 0], name: `${spec.id}-step2` });
      addMesh(group, this.geometry('bg-zig-sanctum', () => createBeveledSceneryBox(10, 5.4, 8.5, 0.2)), surface, { position: [0, 10.0, 0], name: `${spec.id}-sanctum` });
      for (const sx of [-9.2, 9.2]) {
        addMesh(group, this.geometry('bg-zig-obelisk', () => new THREE.ConeGeometry(1.4, 14.5, 4)), materials.dark, { position: [sx, 8.2, 6.2], name: `${spec.id}-obelisk-${sx}` });
      }
      addMesh(group, this.geometry('bg-zig-beacon', () => new THREE.OctahedronGeometry(2.1, 0)), materials.signal, { position: [0, 15.2, 0], castShadow: false, name: `${spec.id}-beacon` });
      return tagVisual(group, 'bg386_pyramid_ziggurat', 'bg386-yautja-stepped-ziggurat');
    }
    if (spec.type === 'bg386_weyland_refinery') {
      // Raffinerie & Laboratoire Karl Bishop Weyland (BG-386)
      addMesh(group, this.geometry('bg-ref-pad', () => createBeveledSceneryBox(22, 1.4, 16, 0.22)), surface, { position: [0, 0.7, 0], name: `${spec.id}-pad` });
      addMesh(group, this.geometry('bg-ref-silo1', () => new THREE.CylinderGeometry(3.4, 3.8, 13.8, 10)), materials.dark, { position: [-4.6, 8.2, -1.6], name: `${spec.id}-silo-l` });
      addMesh(group, this.geometry('bg-ref-silo2', () => new THREE.CylinderGeometry(3.4, 3.8, 13.8, 10)), materials.dark, { position: [4.6, 8.2, -1.6], name: `${spec.id}-silo-r` });
      addMesh(group, this.geometry('bg-ref-bridge', () => createBeveledSceneryBox(13, 2.2, 4.2, 0.16)), surface, { position: [0, 11.4, -1.6], name: `${spec.id}-bridge` });
      addMesh(group, this.geometry('bg-ref-cell6', () => new THREE.CylinderGeometry(1.9, 1.9, 4.8, 8)), materials.signal, { position: [0, 3.8, 4.6], castShadow: false, name: `${spec.id}-specimen6-cell` });
      return tagVisual(group, 'bg386_weyland_refinery', 'bg386-weyland-refinery-and-specimen6-lab');
    }
    if (spec.type === 'neonopolis_borgia_tower') {
      // Tour Cybernétique Borgia Industries & Cœur MOTHER (Concrete Jungle 2005)
      addMesh(group, this.geometry('neo-twr-plaza', () => createBeveledSceneryBox(24, 1.6, 18, 0.25)), surface, { position: [0, 0.8, 0], name: `${spec.id}-plaza` });
      addMesh(group, this.geometry('neo-twr-core', () => createBeveledSceneryBox(13, 16.5, 11, 0.28)), materials.dark, { position: [0, 9.8, -1.8], name: `${spec.id}-tower` });
      for (const sx of [-6.8, 6.8]) {
        addMesh(group, this.geometry('neo-twr-neon', () => new THREE.BoxGeometry(0.45, 14.2, 0.9)), materials.signal, { position: [sx, 9.8, 3.6], castShadow: false, name: `${spec.id}-neon-${sx}` });
      }
      addMesh(group, this.geometry('neo-mother-ring', () => new THREE.TorusGeometry(4.6, 0.42, 6, 18)), materials.signal, { position: [0, 17.6, -1.8], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-mother-ring` });
      return tagVisual(group, 'neonopolis_borgia_tower', 'neonopolis-borgia-industries-mother-tower');
    }
    if (spec.type === 'neonopolis_cyber_docks') {
      // Docks Cybernétiques & Sanctuaire Dark Blade (Neonopolis 2030)
      addMesh(group, this.geometry('neo-dock-deck', () => createBeveledSceneryBox(22, 1.2, 16, 0.2)), surface, { position: [0, 0.6, 0], name: `${spec.id}-deck` });
      for (const sx of [-6.2, 6.2]) {
        addMesh(group, this.geometry('neo-crane-leg', () => createBeveledSceneryBox(2.2, 12.6, 2.6, 0.16)), materials.dark, { position: [sx, 7.4, -2.5], name: `${spec.id}-gantry-${sx}` });
      }
      addMesh(group, this.geometry('neo-crane-boom', () => createBeveledSceneryBox(18.5, 1.8, 3.2, 0.18)), surface, { position: [0, 13.8, -2.5], name: `${spec.id}-boom` });
      addMesh(group, this.geometry('neo-crate-neon', () => new THREE.BoxGeometry(5.6, 2.8, 3.4)), materials.signal, { position: [0, 2.6, 4.2], castShadow: false, name: `${spec.id}-cargo-core` });
      return tagVisual(group, 'neonopolis_cyber_docks', 'neonopolis-cyber-docks-gantry');
    }
    if (spec.type === 'katanga_orbital_foundry') {
      // Fonderie & Hangar de la Raffinerie Orbitale Katanga (Fireteam Elite 2202)
      addMesh(group, this.geometry('kat-fnd-deck', () => createBeveledSceneryBox(23, 1.4, 16, 0.22)), surface, { position: [0, 0.7, 0], name: `${spec.id}-deck` });
      for (const sx of [-5.2, 5.2]) {
        addMesh(group, this.geometry('kat-fnd-silo', () => new THREE.CylinderGeometry(3.2, 3.6, 14.5, 10)), materials.dark, { position: [sx, 8.6, -2.0], name: `${spec.id}-silo-${sx}` });
      }
      addMesh(group, this.geometry('kat-fnd-catwalk', () => createBeveledSceneryBox(16, 1.8, 4.4, 0.16)), surface, { position: [0, 11.2, 2.6], name: `${spec.id}-catwalk` });
      addMesh(group, this.geometry('kat-fnd-beacon', () => new THREE.BoxGeometry(4.2, 1.6, 1.8)), materials.signal, { position: [0, 12.8, 4.4], castShadow: false, name: `${spec.id}-beacon` });
      return tagVisual(group, 'katanga_orbital_foundry', 'katanga-orbital-refinery-foundry');
    }
    if (spec.type === 'lv895_engineer_ruins') {
      // Ruines Souterraines Ingénieurs & Monolithe du Pathogène LV-895
      addMesh(group, this.geometry('lv895-plaza', () => new THREE.CylinderGeometry(12.2, 14.0, 1.8, 10)), surface, { position: [0, 0.9, 0], name: `${spec.id}-plaza` });
      addMesh(group, this.geometry('lv895-monolith', () => createBeveledSceneryBox(6.8, 16.5, 5.2, 0.3)), materials.dark, { position: [0, 9.6, -2.4], name: `${spec.id}-monolith` });
      for (const sx of [-7.8, 7.8]) {
        addMesh(group, this.geometry('lv895-pillar', () => new THREE.CylinderGeometry(1.15, 1.5, 12.8, 7)), materials.dark, { position: [sx, 7.6, 2.4], name: `${spec.id}-pillar-${sx}` });
      }
      addMesh(group, this.geometry('lv895-pool', () => new THREE.CylinderGeometry(5.2, 5.6, 0.7, 12)), materials.signal, { position: [0, 2.1, 4.2], castShadow: false, name: `${spec.id}-pathogen-pool` });
      return tagVisual(group, 'lv895_engineer_ruins', 'lv895-engineer-pathogen-monolith');
    }
    if (spec.type === 'siberia_radar_outpost') {
      // Base Militaire Soviétique & Antenne Radar de la Péninsule de Kola (Cold War 1991)
      addMesh(group, this.geometry('sib-bunker-base', () => createBeveledSceneryBox(22, 4.2, 14, 0.25)), surface, { position: [0, 2.1, 0], name: `${spec.id}-bunker` });
      addMesh(group, this.geometry('sib-radar-mast', () => new THREE.CylinderGeometry(1.1, 1.6, 11.4, 8)), materials.dark, { position: [0, 9.8, -1.6], name: `${spec.id}-mast` });
      addMesh(group, this.geometry('sib-radar-dish', () => new THREE.CylinderGeometry(4.8, 1.4, 2.6, 12)), materials.dark, { position: [0, 15.2, 0.4], rotation: [0.65, 0, 0], name: `${spec.id}-dish` });
      addMesh(group, this.geometry('sib-searchlight', () => new THREE.SphereGeometry(1.15, 10, 8)), materials.signal, { position: [6.4, 5.4, 5.2], castShadow: false, name: `${spec.id}-searchlight` });
      return tagVisual(group, 'siberia_radar_outpost', 'siberia-kola-soviet-radar-outpost');
    }
    if (spec.type === 'siberia_crashed_yautja_ship') {
      // Épave Neigeuse du Vaisseau Yautja — Toundra Arctique (Cold War 1991)
      addMesh(group, this.geometry('sib-ship-crater', () => new THREE.CylinderGeometry(12.0, 13.6, 1.5, 12)), surface, { position: [0, 0.75, 0], name: `${spec.id}-crater` });
      addMesh(group, this.geometry('sib-ship-hull', () => new THREE.ConeGeometry(7.2, 19.5, 6)), materials.dark, { position: [0, 5.6, -1.0], rotation: [Math.PI / 2 - 0.26, 0.2, 0.14], name: `${spec.id}-hull` });
      addMesh(group, this.geometry('sib-ship-core', () => new THREE.OctahedronGeometry(2.4, 1)), materials.signal, { position: [0, 5.2, 4.8], castShadow: false, name: `${spec.id}-plasma-core` });
      return tagVisual(group, 'siberia_crashed_yautja_ship', 'siberia-crashed-yautja-arctic-ship');
    }
    if (spec.type === 'lv1201_observation_pod') {
      // Forward Observation Pod suspendu de Weyland-Yutani sur LV-1201 (AVP2 2001)
      addMesh(group, this.geometry('lv12-pod-pylon', () => new THREE.CylinderGeometry(3.4, 5.2, 11.5, 8)), materials.dark, { position: [0, 5.75, 0], name: `${spec.id}-pylon` });
      addMesh(group, this.geometry('lv12-pod-dome', () => new THREE.CylinderGeometry(8.8, 7.6, 6.2, 10)), surface, { position: [0, 14.2, 0], name: `${spec.id}-dome` });
      addMesh(group, this.geometry('lv12-pod-visor', () => new THREE.TorusGeometry(8.3, 0.55, 6, 16)), materials.signal, { position: [0, 14.4, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-visor` });
      return tagVisual(group, 'lv1201_observation_pod', 'lv1201-weyland-forward-observation-pod');
    }
    if (spec.type === 'lv1201_canyon_hive_spire') {
      // Flèche Biomécanique de la Ruche Profonde du Canyon LV-1201
      addMesh(group, this.geometry('lv12-hive-base', () => new THREE.CylinderGeometry(6.8, 10.2, 5.4, 9)), surface, { position: [0, 2.7, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('lv12-hive-spire', () => new THREE.ConeGeometry(5.6, 16.5, 8)), materials.membrane, { position: [0, 11.8, 0], name: `${spec.id}-spire` });
      addMesh(group, this.geometry('lv12-hive-glow', () => new THREE.SphereGeometry(2.6, 10, 8)), materials.signal, { position: [0, 6.4, 4.6], castShadow: false, name: `${spec.id}-glow` });
      return tagVisual(group, 'lv1201_canyon_hive_spire', 'lv1201-canyon-deep-hive-spire');
    }
    if (spec.type === 'lethe_otago_wreckage') {
      // Carcasse blindée du croiseur USS Otago écrasé sur Lethe (Dark Descent 2023)
      addMesh(group, this.geometry('let-otago-hull', () => createBeveledSceneryBox(24, 7.6, 13.5, 0.35)), surface, { position: [0, 3.8, 0], rotation: [0, 0.12, -0.14], name: `${spec.id}-hull` });
      addMesh(group, this.geometry('let-otago-bridge', () => createBeveledSceneryBox(9.2, 6.2, 7.4, 0.25)), materials.dark, { position: [-4.2, 10.2, -1.2], name: `${spec.id}-bridge` });
      addMesh(group, this.geometry('let-otago-thruster', () => new THREE.CylinderGeometry(2.4, 2.8, 5.2, 10)), materials.signal, { position: [10.4, 4.2, 0], rotation: [0, 0, Math.PI / 2], castShadow: false, name: `${spec.id}-thruster` });
      return tagVisual(group, 'lethe_otago_wreckage', 'lethe-uss-otago-crashed-cruiser');
    }
    if (spec.type === 'lethe_cerberus_relay') {
      // Tour Relais Orbitale du Protocole Cerberus (Lethe / Port Hills)
      addMesh(group, this.geometry('let-cerb-base', () => createBeveledSceneryBox(16, 4.4, 16, 0.25)), surface, { position: [0, 2.2, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('let-cerb-tower', () => new THREE.CylinderGeometry(2.2, 3.6, 14.5, 8)), materials.dark, { position: [0, 11.4, 0], name: `${spec.id}-tower` });
      addMesh(group, this.geometry('let-cerb-beacon', () => new THREE.OctahedronGeometry(2.2, 1)), materials.signal, { position: [0, 19.2, 0], castShadow: false, name: `${spec.id}-beacon` });
      return tagVisual(group, 'lethe_cerberus_relay', 'lethe-cerberus-orbital-blockade-relay');
    }
    if (spec.type === 'gateway_sulaco_dock') {
      // Quai d'Amarrage Orbital de l'USS Sulaco — Station Gateway (Aliens 1986)
      addMesh(group, this.geometry('gtw-dock-deck', () => createBeveledSceneryBox(26, 3.6, 18, 0.28)), surface, { position: [0, 1.8, 0], name: `${spec.id}-deck` });
      for (const sx of [-9.5, 9.5]) {
        addMesh(group, this.geometry('gtw-gantry-arm', () => createBeveledSceneryBox(3.4, 15.8, 4.2, 0.2)), materials.dark, { position: [sx, 10.6, -2.5], name: `${spec.id}-gantry-${sx}` });
      }
      addMesh(group, this.geometry('gtw-gantry-bridge', () => createBeveledSceneryBox(22.4, 2.4, 4.0, 0.2)), materials.dark, { position: [0, 17.8, -2.5], name: `${spec.id}-bridge` });
      addMesh(group, this.geometry('gtw-dock-beacon', () => new THREE.BoxGeometry(14, 0.7, 0.8)), materials.signal, { position: [0, 16.2, 0.1], castShadow: false, name: `${spec.id}-beacon` });
      return tagVisual(group, 'gateway_sulaco_dock', 'gateway-station-uss-sulaco-dock');
    }
    if (spec.type === 'gateway_icc_tribunal') {
      // Salle d'Audience ICC & Anneau d'Observation de la Station Gateway
      addMesh(group, this.geometry('gtw-icc-base', () => new THREE.CylinderGeometry(11.8, 13.4, 4.2, 12)), surface, { position: [0, 2.1, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('gtw-icc-dome', () => new THREE.CylinderGeometry(8.4, 10.2, 9.6, 12)), materials.dark, { position: [0, 8.8, 0], name: `${spec.id}-rotunda` });
      addMesh(group, this.geometry('gtw-icc-halo', () => new THREE.TorusGeometry(9.6, 0.45, 6, 18)), materials.signal, { position: [0, 13.8, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-halo` });
      return tagVisual(group, 'gateway_icc_tribunal', 'gateway-icc-tribunal-rotunda');
    }
    if (spec.type === 'lv742_ancients_monolith') {
      // Sanctuaire Monolithique des Anciens Yautja sur LV-742 (AVP: Extinction 2003)
      addMesh(group, this.geometry('lv74-shrine-tier1', () => createBeveledSceneryBox(22, 4.4, 22, 0.35)), surface, { position: [0, 2.2, 0], name: `${spec.id}-tier1` });
      addMesh(group, this.geometry('lv74-shrine-tier2', () => createBeveledSceneryBox(14.5, 6.2, 14.5, 0.3)), materials.dark, { position: [0, 7.5, 0], name: `${spec.id}-tier2` });
      addMesh(group, this.geometry('lv74-shrine-obelisk', () => new THREE.ConeGeometry(4.8, 11.4, 6)), materials.dark, { position: [0, 15.8, 0], name: `${spec.id}-obelisk` });
      addMesh(group, this.geometry('lv74-shrine-core', () => new THREE.OctahedronGeometry(2.3, 1)), materials.signal, { position: [0, 11.6, 7.6], castShadow: false, name: `${spec.id}-glyph-core` });
      return tagVisual(group, 'lv742_ancients_monolith', 'lv742-yautja-ancients-sanctuary-monolith');
    }
    if (spec.type === 'lv742_kseries_lab') {
      // Laboratoire de Synthèse K-Series de Weyland-Yutani sur LV-742
      addMesh(group, this.geometry('lv74-lab-hull', () => createBeveledSceneryBox(20, 6.8, 14, 0.25)), surface, { position: [0, 3.4, 0], name: `${spec.id}-hull` });
      for (const sx of [-5.2, 5.2]) {
        addMesh(group, this.geometry('lv74-lab-vat', () => new THREE.CylinderGeometry(2.2, 2.4, 9.6, 10)), materials.signal, { position: [sx, 11.2, 0], castShadow: false, name: `${spec.id}-kseries-vat-${sx}` });
      }
      return tagVisual(group, 'lv742_kseries_lab', 'lv742-kseries-synthesis-lab');
    }
    if (spec.type === 'charon_rogue_arena') {
      // Grande Arène Expérimentale de la Station Charon (Aliens: Rogue 1993)
      addMesh(group, this.geometry('chr-arena-ring', () => new THREE.CylinderGeometry(13.2, 14.6, 3.8, 12)), surface, { position: [0, 1.9, 0], name: `${spec.id}-base` });
      for (const sx of [-9.4, 9.4]) {
        addMesh(group, this.geometry('chr-arena-pylon', () => createBeveledSceneryBox(3.4, 15.2, 3.4, 0.22)), materials.dark, { position: [sx, 10.6, 0], name: `${spec.id}-pylon-${sx}` });
      }
      addMesh(group, this.geometry('chr-arena-halo', () => new THREE.TorusGeometry(10.8, 0.55, 6, 18)), materials.signal, { position: [0, 16.2, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-halo` });
      return tagVisual(group, 'charon_rogue_arena', 'charon-station-rogue-combat-arena');
    }
    if (spec.type === 'charon_kleist_genetics_vat') {
      // Cuves Bio-Génétiques du Pr. Kleist — Station Charon
      addMesh(group, this.geometry('chr-vat-plinth', () => createBeveledSceneryBox(18, 4.4, 14, 0.25)), surface, { position: [0, 2.2, 0], name: `${spec.id}-plinth` });
      for (const sx of [-4.8, 0, 4.8]) {
        addMesh(group, this.geometry('chr-vat-tube', () => new THREE.CylinderGeometry(1.9, 2.1, 10.8, 10)), materials.signal, { position: [sx, 9.8, 0], castShadow: false, name: `${spec.id}-vat-${sx}` });
      }
      return tagVisual(group, 'charon_kleist_genetics_vat', 'charon-kleist-bio-genetics-vats');
    }
    if (spec.type === 'innominata_church_maze_core') {
      // Noyau Panoptique du Labyrinthe de Verre du Dr. Church (Aliens: Labyrinth 1993)
      addMesh(group, this.geometry('inn-maze-base', () => createBeveledSceneryBox(22, 5.2, 22, 0.28)), surface, { position: [0, 2.6, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('inn-maze-prism', () => new THREE.CylinderGeometry(6.8, 8.2, 11.4, 8)), materials.dark, { position: [0, 10.8, 0], name: `${spec.id}-panoptic-core` });
      addMesh(group, this.geometry('inn-maze-eye', () => new THREE.TorusGeometry(7.6, 0.48, 6, 16)), materials.signal, { position: [0, 15.6, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-scanner-ring` });
      return tagVisual(group, 'innominata_church_maze_core', 'innominata-dr-church-panoptic-maze');
    }
    if (spec.type === 'innominata_observation_spire') {
      // Tour d'Observation Clinique de la Station Innominata
      addMesh(group, this.geometry('inn-spire-base', () => createBeveledSceneryBox(16, 4.8, 16, 0.25)), surface, { position: [0, 2.4, 0], name: `${spec.id}-base` });
      addMesh(group, this.geometry('inn-spire-shaft', () => new THREE.CylinderGeometry(2.6, 3.8, 13.4, 8)), materials.dark, { position: [0, 11.4, 0], name: `${spec.id}-shaft` });
      addMesh(group, this.geometry('inn-spire-lamp', () => new THREE.OctahedronGeometry(2.2, 1)), materials.signal, { position: [0, 18.4, 0], castShadow: false, name: `${spec.id}-lamp` });
      return tagVisual(group, 'innominata_observation_spire', 'innominata-clinical-observation-spire');
    }
    if (spec.type === 'pine_ridge_mesa_arch') {
      // Arche Naturelle des Mésas Rouges de Pine Ridge (Predator: Big Game 1991)
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('prg-mesa-pillar', () => createBeveledSceneryBox(6.8, 16.5, 8.2, 0.35)), surface, { position: [side * 8.2, 8.25, 0], name: `${spec.id}-pillar-${side > 0 ? 'east' : 'west'}` });
      }
      addMesh(group, this.geometry('prg-mesa-lintel', () => createBeveledSceneryBox(23.5, 4.4, 8.6, 0.35)), surface, { position: [0, 17.6, 0], name: `${spec.id}-arch-span` });
      addMesh(group, this.geometry('prg-mesa-glyph', () => new THREE.OctahedronGeometry(2.0, 0)), materials.signal, { position: [0, 11.2, 0], castShadow: false, name: `${spec.id}-navajo-beacon` });
      return tagVisual(group, 'pine_ridge_mesa_arch', 'pine-ridge-red-mesa-arch');
    }
    if (spec.type === 'pine_ridge_military_radar') {
      // Poste Radar Balistique US Army de Pine Ridge (Nouveau-Mexique 1991)
      addMesh(group, this.geometry('prg-radar-bunker', () => createBeveledSceneryBox(17.5, 5.2, 15.5, 0.25)), surface, { position: [0, 2.6, 0], name: `${spec.id}-bunker` });
      addMesh(group, this.geometry('prg-radar-mast', () => new THREE.CylinderGeometry(1.4, 2.1, 11.2, 8)), materials.dark, { position: [0, 10.6, 0], name: `${spec.id}-mast` });
      addMesh(group, this.geometry('prg-radar-dish', () => new THREE.TorusGeometry(4.4, 0.48, 6, 16)), materials.signal, { position: [0, 16.8, 0.6], rotation: [0.42, 0, 0], castShadow: false, name: `${spec.id}-dish` });
      return tagVisual(group, 'pine_ridge_military_radar', 'pine-ridge-ballistic-radar-post');
    }
    if (spec.type === 'pine_barrens_watchtower') {
      // Tour de Guet Forestière de Pine Barrens (New Jersey 1993)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        addMesh(group, this.geometry('pbr-tower-leg', () => new THREE.CylinderGeometry(0.55, 0.72, 15.5, 6)), materials.dark, { position: [sx * 4.8, 7.75, sz * 4.8], name: `${spec.id}-leg-${sx}-${sz}` });
      }
      addMesh(group, this.geometry('pbr-tower-cabin', () => createBeveledSceneryBox(12.2, 4.6, 12.2, 0.22)), surface, { position: [0, 16.8, 0], name: `${spec.id}-cabin` });
      addMesh(group, this.geometry('pbr-tower-lamp', () => new THREE.CylinderGeometry(1.6, 1.8, 1.2, 8)), materials.signal, { position: [0, 19.8, 0], castShadow: false, name: `${spec.id}-searchlight` });
      return tagVisual(group, 'pine_barrens_watchtower', 'pine-barrens-forest-watchtower');
    }
    if (spec.type === 'pine_barrens_blood_clearing') {
      // Clairière Rituelle & Stèle de Chasse de Pine Barrens (Bad Blood 1993)
      addMesh(group, this.geometry('pbr-clear-dais', () => new THREE.CylinderGeometry(11.5, 13.2, 2.8, 10)), surface, { position: [0, 1.4, 0], name: `${spec.id}-dais` });
      addMesh(group, this.geometry('pbr-clear-totem', () => new THREE.CylinderGeometry(1.4, 2.1, 13.5, 7)), materials.dark, { position: [0, 9.4, 0], name: `${spec.id}-totem` });
      addMesh(group, this.geometry('pbr-clear-ring', () => new THREE.TorusGeometry(6.8, 0.42, 6, 18)), materials.signal, { position: [0, 16.2, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-ring` });
      return tagVisual(group, 'pine_barrens_blood_clearing', 'pine-barrens-blood-clearing-dais');
    }
    if (spec.type === 'fuji_blood_feud_pagoda') {
      // Pagode Bouddhiste Millénaire & Dojo d'Hiver du Mont Fuji (Predator: Blood Feud 1993)
      addMesh(group, this.geometry('fuji-pagoda-base', () => createBeveledSceneryBox(18.5, 3.6, 16.5, 0.28)), surface, { position: [0, 1.8, 0], name: `${spec.id}-terrace` });
      addMesh(group, this.geometry('fuji-pagoda-tier1', () => createBeveledSceneryBox(13.2, 5.2, 12.2, 0.24)), materials.dark, { position: [0, 6.2, 0], name: `${spec.id}-dojo-tier1` });
      addMesh(group, this.geometry('fuji-pagoda-eaves1', () => createBeveledSceneryBox(16.8, 1.1, 15.6, 0.22)), surface, { position: [0, 9.2, 0], name: `${spec.id}-snow-eaves1` });
      addMesh(group, this.geometry('fuji-pagoda-tier2', () => createBeveledSceneryBox(8.6, 4.4, 8.2, 0.2)), materials.dark, { position: [0, 12.0, 0], name: `${spec.id}-dojo-tier2` });
      addMesh(group, this.geometry('fuji-pagoda-eaves2', () => new THREE.ConeGeometry(8.2, 4.2, 4)), surface, { position: [0, 16.2, 0], rotation: [0, Math.PI / 4, 0], name: `${spec.id}-roof-spire` });
      addMesh(group, this.geometry('fuji-pagoda-lantern', () => new THREE.OctahedronGeometry(1.5, 0)), materials.signal, { position: [0, 19.2, 0], castShadow: false, name: `${spec.id}-sacred-lantern` });
      return tagVisual(group, 'fuji_blood_feud_pagoda', 'mount-fuji-blood-feud-snow-pagoda');
    }
    if (spec.type === 'fuji_snow_torii_sanctum') {
      // Grand Portail Torii Vermillon & Jardin Zen des Stèles (Mont Fuji 1993)
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('fuji-torii-pillar', () => new THREE.CylinderGeometry(1.05, 1.35, 16.2, 8)), materials.dark, { position: [side * 7.2, 8.1, 0], name: `${spec.id}-torii-pillar-${side > 0 ? 'east' : 'west'}` });
      }
      addMesh(group, this.geometry('fuji-torii-kasagi', () => createBeveledSceneryBox(21.4, 1.8, 2.8, 0.25)), surface, { position: [0, 16.8, 0], name: `${spec.id}-torii-kasagi` });
      addMesh(group, this.geometry('fuji-torii-nuki', () => createBeveledSceneryBox(17.8, 1.2, 1.8, 0.16)), materials.dark, { position: [0, 13.6, 0], name: `${spec.id}-torii-nuki` });
      addMesh(group, this.geometry('fuji-torii-plaque', () => new THREE.BoxGeometry(2.4, 2.8, 0.7)), materials.signal, { position: [0, 15.1, 0.6], castShadow: false, name: `${spec.id}-clan-crest-plaque` });
      return tagVisual(group, 'fuji_snow_torii_sanctum', 'mount-fuji-snow-torii-sanctum');
    }
    if (spec.type === 'yellowstone_grand_geyser') {
      // Cône Géothermique Soufré & Grand Geyser Bouillonnant de Yellowstone (Homeworld 1999)
      addMesh(group, this.geometry('yst-geyser-rim', () => new THREE.CylinderGeometry(9.6, 13.4, 3.2, 12)), surface, { position: [0, 1.6, 0], name: `${spec.id}-sinter-terrace` });
      addMesh(group, this.geometry('yst-geyser-cone', () => new THREE.CylinderGeometry(3.4, 6.8, 7.6, 10)), materials.dark, { position: [0, 6.2, 0], name: `${spec.id}-sulfur-cone` });
      addMesh(group, this.geometry('yst-geyser-plume', () => new THREE.ConeGeometry(4.2, 11.4, 10, 1, true)), materials.signal, { position: [0, 13.6, 0], castShadow: false, name: `${spec.id}-steam-plume` });
      return tagVisual(group, 'yellowstone_grand_geyser', 'yellowstone-geothermal-grand-geyser');
    }
    if (spec.type === 'yellowstone_ranger_lodge') {
      // Poste de Rangers & Station Météo Géologique de Yellowstone (Homeworld 1999)
      addMesh(group, this.geometry('yst-lodge-deck', () => createBeveledSceneryBox(19.2, 2.0, 14.4, 0.22)), surface, { position: [0, 1.0, 0], name: `${spec.id}-timber-deck` });
      addMesh(group, this.geometry('yst-lodge-cabin', () => createBeveledSceneryBox(14.8, 6.8, 10.6, 0.24)), materials.dark, { position: [0, 5.4, -0.6], name: `${spec.id}-ranger-cabin` });
      addMesh(group, this.geometry('yst-lodge-roof', () => new THREE.ConeGeometry(10.8, 4.6, 4)), surface, { position: [0, 11.0, -0.6], rotation: [0, Math.PI / 4, 0], name: `${spec.id}-gable-roof` });
      addMesh(group, this.geometry('yst-lodge-mast', () => new THREE.CylinderGeometry(0.45, 0.65, 8.6, 7)), materials.dark, { position: [6.4, 13.4, 3.2], name: `${spec.id}-radio-mast` });
      addMesh(group, this.geometry('yst-lodge-beacon', () => new THREE.SphereGeometry(1.15, 8, 8)), materials.signal, { position: [6.4, 18.0, 3.2], castShadow: false, name: `${spec.id}-weather-beacon` });
      return tagVisual(group, 'yellowstone_ranger_lodge', 'yellowstone-national-park-ranger-lodge');
    }
    if (spec.type === 'whitechapel_clocktower_bridge') {
      // Arches Victoriennes du Tower Bridge & Beffroi dans le Smog de Whitechapel (1896)
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('wch-bridge-tower', () => createBeveledSceneryBox(6.2, 18.2, 6.2, 0.25)), surface, { position: [side * 8.4, 9.1, 0], name: `${spec.id}-tower-${side > 0 ? 'east' : 'west'}` });
        addMesh(group, this.geometry('wch-bridge-spire', () => new THREE.ConeGeometry(4.2, 4.4, 4)), materials.dark, { position: [side * 8.4, 20.2, 0], rotation: [0, Math.PI / 4, 0], name: `${spec.id}-spire-${side > 0 ? 'east' : 'west'}` });
      }
      addMesh(group, this.geometry('wch-bridge-span', () => createBeveledSceneryBox(21.6, 2.8, 5.4, 0.22)), materials.dark, { position: [0, 14.2, 0], name: `${spec.id}-upper-walkway` });
      addMesh(group, this.geometry('wch-bridge-clock', () => new THREE.CylinderGeometry(1.9, 1.9, 0.6, 12)), materials.signal, { position: [-8.4, 14.6, 3.3], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-clock-face` });
      return tagVisual(group, 'whitechapel_clocktower_bridge', 'whitechapel-victorian-tower-bridge');
    }
    if (spec.type === 'whitechapel_thames_docks') {
      // Entrepôts Douaniers & Grue à Vapeur des Docks de la Tamise (Whitechapel 1896)
      addMesh(group, this.geometry('wch-dock-wharf', () => createBeveledSceneryBox(21.5, 2.2, 15.2, 0.22)), surface, { position: [0, 1.1, 0], name: `${spec.id}-wharf` });
      addMesh(group, this.geometry('wch-dock-warehouse', () => createBeveledSceneryBox(13.8, 9.6, 10.2, 0.24)), materials.dark, { position: [-2.2, 6.9, -1.2], name: `${spec.id}-warehouse` });
      addMesh(group, this.geometry('wch-dock-crane', () => createBeveledSceneryBox(2.0, 13.8, 2.0, 0.16)), materials.dark, { position: [7.6, 8.2, 2.4], name: `${spec.id}-steam-crane` });
      addMesh(group, this.geometry('wch-dock-gaslamp', () => new THREE.OctahedronGeometry(1.25, 0)), materials.signal, { position: [7.6, 15.8, 2.4], castShadow: false, name: `${spec.id}-gas-beacon` });
      return tagVisual(group, 'whitechapel_thames_docks', 'whitechapel-thames-customs-docks');
    }
    if (spec.type === 'alaska_glacial_cavern') {
      // Arche Glaciaire & Chutes Boréales Gelées d'Alaska (Predator: Primal 1997)
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('ala-glacier-wall', () => createBeveledSceneryBox(6.8, 16.4, 8.6, 0.34)), surface, { position: [side * 8.2, 8.2, 0], name: `${spec.id}-ice-wall-${side > 0 ? 'east' : 'west'}` });
      }
      addMesh(group, this.geometry('ala-glacier-arch', () => createBeveledSceneryBox(23.2, 4.6, 8.4, 0.34)), surface, { position: [0, 17.5, 0], name: `${spec.id}-ice-arch` });
      addMesh(group, this.geometry('ala-aurora-crystal', () => new THREE.OctahedronGeometry(2.1, 0)), materials.signal, { position: [0, 11.4, 0], castShadow: false, name: `${spec.id}-aurora-crystal` });
      return tagVisual(group, 'alaska_glacial_cavern', 'alaska-primal-glacial-cavern-arch');
    }
    if (spec.type === 'alaska_trapper_outpost') {
      // Poste de Guet & Cabane des Trappeurs de la Toundra d'Alaska (1997)
      addMesh(group, this.geometry('ala-cabin-deck', () => createBeveledSceneryBox(18.6, 2.2, 14.2, 0.22)), surface, { position: [0, 1.1, 0], name: `${spec.id}-snow-deck` });
      addMesh(group, this.geometry('ala-cabin-hull', () => createBeveledSceneryBox(13.8, 6.8, 10.4, 0.24)), materials.dark, { position: [0, 5.6, -0.5], name: `${spec.id}-log-cabin` });
      addMesh(group, this.geometry('ala-cabin-roof', () => new THREE.ConeGeometry(10.6, 4.8, 4)), surface, { position: [0, 11.2, -0.5], rotation: [0, Math.PI / 4, 0], name: `${spec.id}-snow-roof` });
      addMesh(group, this.geometry('ala-cabin-mast', () => new THREE.CylinderGeometry(0.42, 0.62, 8.8, 7)), materials.dark, { position: [-6.0, 13.6, 3.0], name: `${spec.id}-radio-tower` });
      addMesh(group, this.geometry('ala-cabin-beacon', () => new THREE.SphereGeometry(1.15, 8, 8)), materials.signal, { position: [-6.0, 18.2, 3.0], castShadow: false, name: `${spec.id}-boreal-beacon` });
      return tagVisual(group, 'alaska_trapper_outpost', 'alaska-primal-trapper-outpost');
    }
    if (spec.type === 'guinea_andolini_galleon') {
      // Épave du Galion Espagnol de Raphael Adolini — Côte de Guinée (Predator: 1718)
      addMesh(group, this.geometry('gui-ship-hull', () => createBeveledSceneryBox(24.0, 6.2, 9.6, 0.35)), surface, { position: [0, 3.1, 0], rotation: [0, 0, -0.08], name: `${spec.id}-galleon-hull` });
      addMesh(group, this.geometry('gui-ship-stern', () => createBeveledSceneryBox(8.2, 7.6, 8.8, 0.28)), materials.dark, { position: [-7.8, 7.6, 0], name: `${spec.id}-stern-castle` });
      for (const mx of [-3.2, 4.6]) {
        addMesh(group, this.geometry('gui-ship-mast', () => new THREE.CylinderGeometry(0.48, 0.72, 16.5, 7)), materials.dark, { position: [mx, 12.2, 0], name: `${spec.id}-mast-${mx}` });
      }
      addMesh(group, this.geometry('gui-ship-lantern', () => new THREE.OctahedronGeometry(1.35, 0)), materials.signal, { position: [-12.2, 11.4, 0], castShadow: false, name: `${spec.id}-stern-lantern` });
      return tagVisual(group, 'guinea_andolini_galleon', 'guinea-1718-andolini-galleon-wreck');
    }
    if (spec.type === 'guinea_pirate_fortress') {
      // Fortin Côtier en Calcaire & Pierriers des Boucaniers (Guinée 1718)
      addMesh(group, this.geometry('gui-fort-bastion', () => createBeveledSceneryBox(19.5, 7.4, 15.2, 0.28)), surface, { position: [0, 3.7, 0], name: `${spec.id}-limestone-bastion` });
      addMesh(group, this.geometry('gui-fort-watch', () => createBeveledSceneryBox(7.6, 9.2, 7.6, 0.22)), materials.dark, { position: [4.8, 11.4, -2.2], name: `${spec.id}-lookout-tower` });
      addMesh(group, this.geometry('gui-fort-cannon', () => new THREE.CylinderGeometry(0.55, 0.75, 5.2, 8)), materials.dark, { position: [-5.6, 8.2, 6.2], rotation: [Math.PI / 2, 0, 0], name: `${spec.id}-coastal-cannon` });
      addMesh(group, this.geometry('gui-fort-brazier', () => new THREE.OctahedronGeometry(1.45, 0)), materials.signal, { position: [4.8, 17.2, -2.2], castShadow: false, name: `${spec.id}-signal-brazier` });
      return tagVisual(group, 'guinea_pirate_fortress', 'guinea-1718-pirate-limestone-fortress');
    }
    if (spec.type === 'cold_forge_reactor_spire') {
      // Cœur Cryogénique & Spire du Réacteur Sub-Orbital RB-323 (The Cold Forge)
      addMesh(group, this.geometry('cfr-core-pad', () => new THREE.CylinderGeometry(11.6, 13.4, 2.4, 12)), surface, { position: [0, 1.2, 0], name: `${spec.id}-cryo-pad` });
      addMesh(group, this.geometry('cfr-core-column', () => new THREE.CylinderGeometry(3.8, 4.6, 15.8, 10)), materials.dark, { position: [0, 10.2, 0], name: `${spec.id}-reactor-column` });
      for (const ry of [6.4, 11.2, 15.6]) {
        addMesh(group, this.geometry('cfr-core-ring', () => new THREE.TorusGeometry(6.2, 0.48, 6, 18)), materials.signal, { position: [0, ry, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-cryo-ring-${ry}` });
      }
      return tagVisual(group, 'cold_forge_reactor_spire', 'cold-forge-rb323-cryo-reactor-spire');
    }
    if (spec.type === 'cold_forge_snatcher_bay') {
      // Enceinte Blindée des Snatchers & Labo Synaptique de Marsalis (RB-323)
      addMesh(group, this.geometry('cfr-bay-deck', () => createBeveledSceneryBox(21.4, 1.8, 15.6, 0.22)), surface, { position: [0, 0.9, 0], name: `${spec.id}-lab-deck` });
      addMesh(group, this.geometry('cfr-bay-vault', () => createBeveledSceneryBox(15.2, 9.6, 10.4, 0.26)), materials.dark, { position: [0, 6.6, -1.2], name: `${spec.id}-containment-vault` });
      for (const vx of [-4.6, 0, 4.6]) {
        addMesh(group, this.geometry('cfr-bay-cell', () => new THREE.CylinderGeometry(1.45, 1.45, 5.2, 8)), materials.signal, { position: [vx, 4.4, 5.4], castShadow: false, name: `${spec.id}-snatcher-cell-${vx}` });
      }
      return tagVisual(group, 'cold_forge_snatcher_bay', 'cold-forge-rb323-snatcher-containment-bay');
    }
    return tagVisual(group, 'bison_bonefield', 'bleached-bison-ribcage-and-crag');
  }

  createProp(spec, materials) {
    const archTypes = ['ritual_gate', 'clan_gate', 'hive_bulkhead', 'bone_arch'];
    const facilityTypes = ['field_camp', 'frontier_homestead', 'wreckage', 'expedition_wreck', 'signal_array', 'stargazer_checkpoint', 'stargazer_containment_lab', 'urban_tenement', 'subway_entrance', 'slaughterhouse', 'owlf_command_van', 'lost_tribe_ship_hatch'];
    const shrineTypes = ['trophy_tree', 'royal_dais', 'blooding_dais', 'weapon_shrine', 'trophy_gallery', 'kalisk_nest'];
    const penTypes = ['egg_nursery', 'stock_pen', 'stargazer_kennel'];
    const v26LandmarkTypes = ['sevastopol_cryo_bay', 'apollo_server_core', 'juggernaut_monolith', 'ampoule_vault', 'comanche_camp', 'bison_bonefield', 'auriga_cloning_vats', 'betty_cargo_bay', 'feudal_torii_dojo', 'viking_longship_wreck', 'lead_works_furnace', 'fiorina_ventilation_shafts', 'super_predator_camp', 'game_preserve_hunt_field', 'derelict_space_jockey_chamber', 'nostromo_muthur_bridge', 'necropolis_petrified_plaza', 'david_anatomy_citadel', 'renaissance_romulus_lab', 'renaissance_zerog_corridor', 'hadleys_atmosphere_processor', 'hadleys_uscm_apc_bay', 'xenomorph_prime_mother_throne', 'xenomorph_prime_resin_citadel', 'prodigy_neverland_spire', 'maginot_orbital_crash', 'bg386_pyramid_ziggurat', 'bg386_weyland_refinery', 'neonopolis_borgia_tower', 'neonopolis_cyber_docks', 'katanga_orbital_foundry', 'lv895_engineer_ruins', 'siberia_radar_outpost', 'siberia_crashed_yautja_ship', 'lv1201_observation_pod', 'lv1201_canyon_hive_spire', 'lethe_otago_wreckage', 'lethe_cerberus_relay', 'gateway_sulaco_dock', 'gateway_icc_tribunal', 'lv742_ancients_monolith', 'lv742_kseries_lab', 'charon_rogue_arena', 'charon_kleist_genetics_vat', 'innominata_church_maze_core', 'innominata_observation_spire', 'pine_ridge_mesa_arch', 'pine_ridge_military_radar', 'pine_barrens_watchtower', 'pine_barrens_blood_clearing', 'fuji_blood_feud_pagoda', 'fuji_snow_torii_sanctum', 'yellowstone_grand_geyser', 'yellowstone_ranger_lodge', 'whitechapel_clocktower_bridge', 'whitechapel_thames_docks', 'alaska_glacial_cavern', 'alaska_trapper_outpost', 'guinea_andolini_galleon', 'guinea_pirate_fortress', 'cold_forge_reactor_spire', 'cold_forge_snatcher_bay'];
    const pyramidTypes = [
      'weyland_drill_array',
      'pyramid_entrance',
      'pyramid_sacrificial_dais',
      'pyramid_plasma_vault',
      'pyramid_queen_restraint',
      'pyramid_arena_gate',
      'pyramid_shift_wall',
      'pyramid_weapon_pod',
    ];
    let group;
    if (v26LandmarkTypes.includes(spec.type)) group = this.createV26Landmark(spec, materials);
    else if (pyramidTypes.includes(spec.type)) group = this.createPyramidStructure(spec, materials);
    else if (archTypes.includes(spec.type)) group = this.createArch(spec, materials);
    else if (facilityTypes.includes(spec.type)) group = this.createFacility(spec, materials);
    else if (shrineTypes.includes(spec.type)) group = this.createShrine(spec, materials);
    else if (['water_tower', 'stargazer_watchtower'].includes(spec.type)) group = this.createTower(spec, materials);
    else if (penTypes.includes(spec.type)) group = this.createPen(spec, materials);
    else group = this.createInstancedCluster(spec, materials);
    group.name = spec.id;
    group.userData.environmentProp = true;
    group.userData.propId = spec.id;
    group.userData.propType = spec.type;
    group.userData.visualVariant ||= spec.type;
    applyPlanTransform(group, spec);
    return group;
  }

  createPointOfInterest(spec, materials) {
    const group = new THREE.Group();
    group.name = spec.id;
    group.position.set(...spec.position);
    group.userData.pointOfInterest = true;
    group.userData.poiId = spec.id;
    const signal = materials.signal;
    let indicator;
    const addIndicator = (geometry, position, name = 'indicator') => {
      indicator = addMesh(group, geometry, signal.clone(), { position, castShadow: false, name: `${spec.id}-${name}` });
      indicator.userData.poiIndicator = true;
      return indicator;
    };
    const baseCylinder = this.geometry('poi-low-plinth', () => new THREE.CylinderGeometry(1.8, 2.3, 1.4, 8));

    if (spec.type === 'field_record') {
      addMesh(group, this.geometry('poi-console-base', () => new THREE.BoxGeometry(3.8, 1.2, 2.8)), materials.dark, { position: [0, 0.6, 0], name: `${spec.id}-console-base` });
      addMesh(group, this.geometry('poi-console-screen', () => new THREE.BoxGeometry(3.2, 2.1, 0.3)), signal, { position: [0, 2.25, -0.7], rotation: [-0.25, 0, 0], castShadow: false, name: `${spec.id}-record-screen` });
      addMesh(group, this.geometry('poi-console-antenna', () => new THREE.CylinderGeometry(0.1, 0.15, 3.8, 6)), materials.dark, { position: [1.45, 3, 0], name: `${spec.id}-antenna` });
      addIndicator(this.geometry('poi-record-indicator', () => new THREE.BoxGeometry(0.75, 0.75, 0.75)), [1.45, 5, 0], 'data-cube');
      tagVisual(group, 'poi-field_record', 'tilted-console-data-cube');
    } else if (spec.type === 'guard_radio') {
      addMesh(group, this.geometry('poi-guard-radio-case', () => new THREE.BoxGeometry(3.4, 1.5, 2.4)), materials.dark, { position: [0, 0.75, 0], name: spec.id + '-radio-case' });
      addMesh(group, this.geometry('poi-guard-radio-panel', () => new THREE.BoxGeometry(2.5, 1.05, 0.22)), signal, { position: [0, 1.25, 1.22], rotation: [-0.08, 0, 0], castShadow: false, name: spec.id + '-frequency-panel' });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('poi-guard-radio-dial', () => new THREE.CylinderGeometry(0.28, 0.28, 0.22, 12)), materials.dark, { position: [side * 0.8, 1.1, 1.38], rotation: [Math.PI / 2, 0, 0], name: spec.id + (side < 0 ? '-dial-left' : '-dial-right') });
      }
      addMesh(group, this.geometry('poi-guard-radio-antenna', () => new THREE.CylinderGeometry(0.08, 0.12, 5.2, 8)), materials.dark, { position: [1.25, 3.3, -0.25], rotation: [0, 0, -0.12], name: spec.id + '-whip-antenna' });
      addMesh(group, this.geometry('poi-guard-radio-handset', () => new THREE.CapsuleGeometry(0.22, 1.65, 4, 8)), materials.dark, { position: [-1.5, 1.7, 0], rotation: [0, 0, Math.PI / 2], name: spec.id + '-handset' });
      addIndicator(this.geometry('poi-guard-radio-indicator', () => new THREE.OctahedronGeometry(0.68, 0)), [0, 4.7, 0], 'distress-pulse');
      tagVisual(group, 'poi-guard_radio', 'field-radio-whip-antenna-handset');
    } else if (spec.type === 'hunt_trace') {
      addMesh(group, this.geometry('poi-trace-ring', () => new THREE.TorusGeometry(2.8, 0.18, 6, 20)), signal, { position: [0, 0.2, 0], rotation: [Math.PI / 2, 0, 0], castShadow: false, name: `${spec.id}-trace-ring` });
      for (let index = 0; index < 3; index += 1) addMesh(group, this.geometry('poi-footprint', () => new THREE.ConeGeometry(0.45, 1.5, 3)), materials.dark, { position: [-1.3 + index * 1.2, 0.25, -1.2 + index * 0.9], rotation: [Math.PI / 2, index * 0.35, 0], name: `${spec.id}-trace-${index + 1}` });
      addMesh(group, this.geometry('poi-trace-scanner', () => new THREE.CylinderGeometry(0.15, 0.35, 3.4, 7)), signal, { position: [0, 1.9, 0], castShadow: false, name: `${spec.id}-scanner` });
      addIndicator(this.geometry('poi-trace-indicator', () => new THREE.SphereGeometry(0.72, 10, 8)), [0, 4.2, 0], 'tracking-orb');
      tagVisual(group, 'poi-hunt_trace', 'ground-trace-scanner');
    } else if (spec.type === 'trophy_archive') {
      addMesh(group, baseCylinder, materials.bone, { position: [0, 0.7, 0], name: `${spec.id}-bone-plinth` });
      for (const side of [-1, 1]) addMesh(group, this.geometry('poi-trophy-fork', () => new THREE.CylinderGeometry(0.2, 0.45, 5.2, 7)), materials.bone, { position: [side * 1.15, 3.2, 0], rotation: [0, 0, side * -0.23], name: `${spec.id}-fork` });
      addMesh(group, this.geometry('poi-trophy-skull', () => new THREE.IcosahedronGeometry(1.25, 0)), materials.bone, { position: [0, 5.2, 0], scale: [1, 0.78, 0.82], name: `${spec.id}-skull` });
      addIndicator(this.geometry('poi-trophy-indicator', () => new THREE.OctahedronGeometry(0.62, 0)), [0, 7.2, 0], 'lineage-glyph');
      tagVisual(group, 'poi-trophy_archive', 'forked-bone-lineage-totem');
    } else if (spec.type === 'hive_sample') {
      addMesh(group, baseCylinder, materials.membrane, { position: [0, 0.7, 0], name: `${spec.id}-resin-plinth` });
      addMesh(group, this.geometry('poi-hive-egg', () => new THREE.SphereGeometry(1.35, 12, 9)), materials.membrane, { position: [0, 2.8, 0], scale: [0.82, 1.35, 0.82], name: `${spec.id}-sample-egg` });
      for (let index = 0; index < 4; index += 1) {
        const angle = (index / 4) * Math.PI * 2;
        addMesh(group, this.geometry('poi-hive-cage-rib', () => new THREE.TorusGeometry(1.8, 0.12, 5, 12, Math.PI)), signal, { position: [0, 2.8, 0], rotation: [0, angle, 0], castShadow: false, name: `${spec.id}-sample-rib` });
      }
      addIndicator(this.geometry('poi-hive-indicator', () => new THREE.TetrahedronGeometry(0.82, 0)), [0, 5.8, 0], 'biohazard-glyph');
      tagVisual(group, 'poi-hive_sample', 'caged-ovoid-specimen');
    } else if (spec.type === 'cleaner_trace') {
      addMesh(group, this.geometry('poi-cleaner-rack', () => new THREE.BoxGeometry(4.6, 0.7, 2.4)), materials.dark, { position: [0, 0.35, 0], name: `${spec.id}-rack` });
      for (let index = 0; index < 3; index += 1) addMesh(group, this.geometry('poi-cleaner-vial', () => new THREE.CylinderGeometry(0.48, 0.58, 3.2, 9)), this.material('/assets/textures/wolf-cleaner-alloy.webp'), { position: [(index - 1) * 1.35, 1.9, 0], rotation: [0, 0, (index - 1) * 0.08], name: `${spec.id}-vial-${index + 1}` });
      addMesh(group, this.geometry('poi-cleaner-manifold', () => new THREE.TorusGeometry(1.4, 0.12, 6, 16, Math.PI)), signal, { position: [0, 3.6, 0], castShadow: false, name: `${spec.id}-manifold` });
      addIndicator(this.geometry('poi-cleaner-indicator', () => new THREE.DodecahedronGeometry(0.7, 0)), [0, 5.1, 0], 'cleaner-residue');
      tagVisual(group, 'poi-cleaner_trace', 'three-vial-cleaner-manifold');
    } else if (spec.type === 'seismic_array') {
      addMesh(group, baseCylinder, materials.dark, { position: [0, 0.7, 0], name: `${spec.id}-receiver-base` });
      for (let index = 0; index < 3; index += 1) {
        const angle = (index / 3) * Math.PI * 2;
        addMesh(group, this.geometry('poi-seismic-leg', () => new THREE.CylinderGeometry(0.12, 0.22, 4.5, 6)), materials.dark, { position: [Math.cos(angle) * 1.6, 2.2, Math.sin(angle) * 1.6], rotation: [Math.cos(angle) * 0.35, 0, -Math.sin(angle) * 0.35], name: `${spec.id}-tripod-leg` });
      }
      addMesh(group, this.geometry('poi-seismic-dish', () => new THREE.TorusGeometry(2, 0.16, 6, 18, Math.PI)), signal, { position: [0, 4.4, 0], rotation: [Math.PI / 2, 0.35, 0], castShadow: false, name: `${spec.id}-seismic-dish` });
      addIndicator(this.geometry('poi-seismic-indicator', () => new THREE.SphereGeometry(0.62, 9, 7)), [0, 4.4, 0], 'seismic-receiver');
      tagVisual(group, 'poi-seismic_array', 'tripod-half-dish-array');
    } else if (spec.type === 'honor_archive') {
      addMesh(group, this.geometry('poi-honor-stele', () => new THREE.BoxGeometry(3.6, 7.5, 1.3)), this.material('/assets/textures/yautja-ceremonial-bronze.webp'), { position: [0, 3.75, 0], name: `${spec.id}-law-stele` });
      for (let index = 0; index < 4; index += 1) addMesh(group, this.geometry('poi-honor-rune', () => new THREE.BoxGeometry(2.1, 0.25, 0.16)), signal, { position: [0, 2.2 + index * 1.25, 0.72], rotation: [0, 0, (index - 1.5) * 0.08], castShadow: false, name: `${spec.id}-law-rune-${index + 1}` });
      addIndicator(this.geometry('poi-honor-indicator', () => new THREE.OctahedronGeometry(0.82, 0)), [0, 8.5, 0], 'honor-seal');
      tagVisual(group, 'poi-honor_archive', 'tall-runed-law-stele');
    } else if (spec.type === 'weapon_archive') {
      addMesh(group, baseCylinder, this.material('/assets/textures/yautja-ceremonial-bronze.webp'), { position: [0, 0.7, 0], name: `${spec.id}-weapon-plinth` });
      addMesh(group, this.geometry('poi-weapon-rack', () => new THREE.BoxGeometry(5.5, 0.5, 0.7)), materials.dark, { position: [0, 4, 0], name: `${spec.id}-weapon-rack` });
      for (const side of [-1, 1]) {
        addMesh(group, this.geometry('poi-weapon-shaft', () => new THREE.CylinderGeometry(0.13, 0.18, 6.5, 6)), materials.bone, { position: [side * 1.25, 3.9, 0], rotation: [0, 0, side * 0.5], name: `${spec.id}-weapon-shaft` });
        addMesh(group, this.geometry('poi-weapon-blade', () => new THREE.ConeGeometry(0.7, 2.3, 4)), signal, { position: [side * 2.75, 6.7, 0], rotation: [0, 0, side * 0.5], castShadow: false, name: `${spec.id}-weapon-blade` });
      }
      addIndicator(this.geometry('poi-weapon-indicator', () => new THREE.TetrahedronGeometry(0.82, 0)), [0, 7.3, 0], 'duel-glyph');
      tagVisual(group, 'poi-weapon_archive', 'crossed-weapon-archive');
    } else {
      addMesh(group, baseCylinder, materials.dark, { position: [0, 0.7, 0], name: `${spec.id}-pedestal` });
      addMesh(group, this.geometry('poi-generic-column', () => new THREE.CylinderGeometry(0.18, 0.32, 3.8, 8)), signal, { position: [0, 3.1, 0], castShadow: false, name: `${spec.id}-column` });
      addIndicator(this.geometry('poi-generic-indicator', () => new THREE.OctahedronGeometry(0.92, 0)), [0, 5.4, 0]);
      tagVisual(group, `poi-${spec.type}`, 'generic-scanner-beacon');
    }
    group.userData.poiType = spec.type;
    return {
      ...spec,
      position: new THREE.Vector3(...spec.position),
      mesh: group,
      indicator,
      scanned: false,
      visualVariant: group.userData.visualVariant,
    };
  }

  createHazard(spec, materials) {
    const group = new THREE.Group();
    group.name = spec.id;
    group.position.set(...spec.position);
    group.userData.environmentHazard = true;
    group.userData.hazardRadius = spec.radius;
    const pulseRoot = new THREE.Group();
    pulseRoot.name = `${spec.id}-decorative-pulse`;
    pulseRoot.userData.decorativePulse = true;
    group.add(pulseRoot);
    const isPool = spec.type === 'acid_pool';
    const isResin = spec.type === 'resin_snare';
    const isEnergy = ['heat_vent', 'plasma_brazier', 'containment_arc', 'pyramid_crush_zone'].includes(spec.type);
    const material = isPool
      ? new THREE.MeshStandardMaterial({ color: 0x73ff35, emissive: 0x42ff12, emissiveIntensity: 1.35, transparent: true, opacity: 0.68, roughness: 0.18 })
      : isEnergy ? materials.signal.clone() : isResin ? materials.membrane.clone() : materials.spore.clone();
    if (isPool) {
      addMesh(pulseRoot, this.geometry('hazard-pool', () => new THREE.CylinderGeometry(1, 1.2, 0.22, 24)), material, { position: [0, 0.12, 0], scale: [spec.radius * 0.82, 1, spec.radius * 0.82], castShadow: false, name: `${spec.id}-pool` });
    } else {
      addMesh(pulseRoot, this.geometry('hazard-vent', () => new THREE.CylinderGeometry(1.4, 2.2, 1.1, 9)), materials.dark, { position: [0, 0.55, 0], name: `${spec.id}-vent` });
      addMesh(pulseRoot, this.geometry('hazard-plume', () => new THREE.ConeGeometry(1.8, 5.5, 9, 1, true)), material, { position: [0, 3.2, 0], castShadow: false, receiveShadow: false, name: `${spec.id}-plume` });
      for (let index = 0; index < 5; index += 1) {
        const angle = (index / 5) * Math.PI * 2;
        addMesh(pulseRoot, this.geometry('hazard-tendril', () => new THREE.ConeGeometry(0.28, 3.4, 5)), material, { position: [Math.cos(angle) * 2.1, 1.5, Math.sin(angle) * 2.1], rotation: [Math.sin(angle) * 0.55, -angle, Math.cos(angle) * 0.55], castShadow: false, name: `${spec.id}-tendril-${index + 1}` });
      }
    }
    const boundaryColor = material.color?.getHex?.() ?? (isEnergy ? BIOME_ACCENTS.yautja_prime : 0xb8ff5c);
    const boundaryMaterial = new THREE.MeshBasicMaterial({ color: boundaryColor, transparent: true, opacity: 0.62, depthWrite: false });
    const boundaryRing = addMesh(group, this.geometry('hazard-gameplay-boundary', () => new THREE.TorusGeometry(1, 0.018, 5, 48)), boundaryMaterial, {
      position: [0, 0.24, 0], rotation: [Math.PI / 2, 0, 0], scale: [spec.radius, spec.radius, spec.radius], castShadow: false, receiveShadow: false, name: `${spec.id}-gameplay-radius-ring`,
    });
    boundaryRing.userData.isHazardBoundary = true;
    boundaryRing.userData.gameplayRadius = spec.radius;
    boundaryRing.userData.baseGeometryRadius = 1;
    boundaryRing.userData.decorativePulse = false;
    tagVisual(group, `hazard-${spec.type}`, isPool ? 'acid-pool-exact-boundary' : `${spec.type}-vent-exact-boundary`);
    return {
      ...spec,
      position: new THREE.Vector3(...spec.position),
      mesh: group,
      pulseRoot,
      boundaryRing,
      cooldown: 0,
      pulsePhase: spec.position[0] * 0.031 + spec.position[2] * 0.017,
      warned: false,
      visualVariant: group.userData.visualVariant,
    };
  }

  build(plan) {
    const root = new THREE.Group();
    root.name = `${plan.biomeId}-prop-root`;
    root.userData.biomePropRoot = true;
    const materials = this.createMaterials(plan);
    const props = plan.props.map((spec) => {
      const mesh = this.createProp(spec, materials);
      root.add(mesh);
      return { ...spec, mesh, visualVariant: mesh.userData.visualVariant };
    });
    const pointsOfInterest = plan.pointsOfInterest.map((spec) => {
      const point = this.createPointOfInterest(spec, materials);
      root.add(point.mesh);
      return point;
    });
    const hazardZones = plan.hazardZones.map((spec) => {
      const hazard = this.createHazard(spec, materials);
      root.add(hazard.mesh);
      return hazard;
    });
    return { root, props, pointsOfInterest, hazardZones, metrics: estimateRenderCost(root) };
  }
}
