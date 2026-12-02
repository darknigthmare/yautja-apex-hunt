import * as THREE from 'three';

function mergePartsToBufferGeometry(parts, metadata = {}) {
  const normalized = [];
  for (const part of parts) {
    const {
      geometry,
      position = [0, 0, 0],
      rotation = [0, 0, 0],
      scale = [1, 1, 1],
    } = part;
    const baked = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    if (baked !== geometry) geometry.dispose();
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      new THREE.Vector3(...scale),
    );
    baked.applyMatrix4(matrix);
    if (!baked.getAttribute('normal')) baked.computeVertexNormals();
    if (!baked.getAttribute('uv')) {
      const count = baked.getAttribute('position').count;
      baked.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    normalized.push(baked);
  }

  const merged = new THREE.BufferGeometry();
  for (const attr of ['position', 'normal', 'uv']) {
    const itemSize = normalized[0].getAttribute(attr).itemSize;
    const totalLen = normalized.reduce((sum, geo) => sum + geo.getAttribute(attr).array.length, 0);
    const buffer = new Float32Array(totalLen);
    let offset = 0;
    for (const geo of normalized) {
      const arr = geo.getAttribute(attr).array;
      buffer.set(arr, offset);
      offset += arr.length;
    }
    merged.setAttribute(attr, new THREE.BufferAttribute(buffer, itemSize));
  }
  normalized.forEach((geo) => geo.dispose());
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  Object.assign(merged.userData, metadata);
  return merged;
}

/**
 * Drop Pod Yautja 1:1 du film Alien vs. Predator (2004).
 * Orienté le long de l'axe local Y (nez thermique +Y, tuyère & 6 pétales -Y)
 * pour s'adapter aux emplacements horizontaux (baie des pods) et hangar.
 */
export function createAvpDropPodHullGeometry() {
  const parts = [
    // Bouclier thermique avant en ogive hexagonale (rentrée atmosphérique Bouvetøya)
    { geometry: new THREE.ConeGeometry(1.42, 2.05, 6, 1), position: [0, 2.85, 0] },
    // Collerette blindée de transition bouclier -> habitacle
    { geometry: new THREE.CylinderGeometry(1.42, 1.62, 0.72, 6, 1), position: [0, 1.48, 0] },
    // Fuselage principal hexagonal blindé
    { geometry: new THREE.CylinderGeometry(1.62, 1.46, 3.05, 6, 1), position: [0, -0.38, 0] },
    // Cône arrière de propulsion & tuyère annulaire
    { geometry: new THREE.CylinderGeometry(1.38, 0.92, 1.15, 6, 1), position: [0, -2.42, 0] },
    { geometry: new THREE.CylinderGeometry(0.68, 0.88, 0.48, 6, 1), position: [0, -3.12, 0] },
    // Encadrement de verrière d'embarquement frontale
    { geometry: new THREE.BoxGeometry(1.1, 1.48, 0.34), position: [0, 0.15, 1.46] },
  ];

  // 6 pétales stabilisateurs triangulaires radiaux + 6 nervures longitudinales 1:1 AVP
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // Nervure blindée longitudinale courant du nez jusqu'aux ailerons
    parts.push({
      geometry: new THREE.BoxGeometry(0.2, 3.85, 0.3),
      position: [cos * 1.56, -0.1, sin * 1.56],
      rotation: [0, -angle, 0],
    });
    // Pétale / aileron stabilisateur arrière incliné vers l'extérieur
    parts.push({
      geometry: new THREE.ConeGeometry(0.54, 1.92, 4, 1),
      position: [cos * 1.98, -2.18, sin * 1.98],
      rotation: [sin * 0.42, -angle, -cos * 0.42],
    });
  }

  return mergePartsToBufferGeometry(parts, {
    canonModel: 'avp_2004_drop_pod',
    canonSource: 'Alien vs. Predator (2004)',
    canonFeatures: Object.freeze([
      'hex_heatshield',
      'six_radial_stabilizer_petals',
      'ribbed_hex_fuselage',
      'rear_thruster_nozzle',
      'embarkation_viewport_frame',
    ]),
  });
}

/**
 * Scout Ship Yautja 1:1 (Predator 2 1990 / AVP: Requiem 2007).
 * Orienté nez vers +Z : double proue en mandibules asymétriques, crête dorsale
 * nervurée, ailes organiques en flèche inversée et nacelles propulsives.
 */
export function createYautjaScoutShipGeometry() {
  const parts = [
    // Fuselage central caréné
    { geometry: new THREE.CylinderGeometry(0.85, 1.58, 4.4, 6, 1), position: [0, 0, -0.4], rotation: [Math.PI / 2, 0, 0] },
    // Pont supérieur blindé & carénage de verrière
    { geometry: new THREE.BoxGeometry(1.75, 0.78, 2.75), position: [0, 0.62, -0.15] },
    // Crête dorsale en nageoire biomécanique
    { geometry: new THREE.ConeGeometry(0.45, 2.5, 4, 1), position: [0, 1.15, -1.45], rotation: [-0.88, 0, 0] },
    // Dérive caudale centrale
    { geometry: new THREE.BoxGeometry(0.32, 1.35, 1.9), position: [0, 0.45, -2.65], rotation: [-0.25, 0, 0] },
  ];

  for (const side of [-1, 1]) {
    // Double proue en mandibules pointées vers l'avant (+Z)
    parts.push({
      geometry: new THREE.ConeGeometry(0.62, 3.65, 5, 1),
      position: [side * 1.18, -0.05, 2.55],
      rotation: [Math.PI / 2, side * -0.14, 0],
    });
    // Ailes organiques en flèche inversée (signature Scout Ship AVP:R / P2)
    parts.push({
      geometry: new THREE.BoxGeometry(2.95, 0.24, 1.85),
      position: [side * 2.45, -0.08, -0.55],
      rotation: [0, side * 0.28, side * -0.16],
    });
    // Pales d'extrémité d'aile recourbées
    parts.push({
      geometry: new THREE.ConeGeometry(0.46, 2.1, 4, 1),
      position: [side * 3.82, 0.35, -0.15],
      rotation: [Math.PI / 2, 0, side * -0.45],
    });
    // Nacelle propulsive latérale
    parts.push({
      geometry: new THREE.CylinderGeometry(0.42, 0.56, 2.25, 6, 1),
      position: [side * 1.65, -0.18, -1.95],
      rotation: [Math.PI / 2, 0, 0],
    });
  }

  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_scout_ship_p2_avpr',
    canonSource: 'Predator 2 (1990) / AVP: Requiem (2007)',
    canonFeatures: Object.freeze([
      'twin_mandible_prows',
      'dorsal_ribbed_crest',
      'swept_organic_wings',
      'twin_ion_nacelles',
    ]),
  });
}

/**
 * Navette / Gunship Yautja 1:1 (Predators 2010 / The Predator 2018).
 * Silhouette en aile delta furtive facettée à pont surélevé et stabilisateurs ventraux.
 */
export function createYautjaGunshipGeometry() {
  const parts = [
    // Nez furtif facetté en coin (+Z)
    { geometry: new THREE.ConeGeometry(1.45, 3.2, 4, 1), position: [0, 0.05, 2.35], rotation: [Math.PI / 2, Math.PI / 4, 0] },
    // Fuselage central blindé (soute de largage)
    { geometry: new THREE.BoxGeometry(2.55, 1.32, 4.1), position: [0, 0.05, -0.45] },
    // Pont de commandement caréné
    { geometry: new THREE.BoxGeometry(1.55, 0.62, 2.25), position: [0, 0.88, 0.25] },
    // Carénage moteur arrière
    { geometry: new THREE.CylinderGeometry(1.15, 1.4, 1.4, 6, 1), position: [0, 0, -2.85], rotation: [Math.PI / 2, 0, 0] },
  ];

  for (const side of [-1, 1]) {
    // Ailes delta épaisses inclinées
    parts.push({
      geometry: new THREE.BoxGeometry(2.75, 0.28, 2.85),
      position: [side * 2.25, -0.06, -0.75],
      rotation: [0, side * -0.35, side * -0.14],
    });
    // Stabilisateurs ventraux / dérives d'atterrissage
    parts.push({
      geometry: new THREE.BoxGeometry(0.24, 1.25, 1.75),
      position: [side * 3.15, -0.48, -1.25],
      rotation: [0, 0, side * 0.28],
    });
    // Nacelle latérale vectorielle
    parts.push({
      geometry: new THREE.CylinderGeometry(0.45, 0.6, 1.8, 6, 1),
      position: [side * 1.48, 0.05, -2.65],
      rotation: [Math.PI / 2, 0, 0],
    });
  }

  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_gunship_shuttle',
    canonSource: 'Predators (2010) / The Predator (2018)',
    canonFeatures: Object.freeze([
      'faceted_stealth_nose',
      'delta_armored_wings',
      'ventral_stabilizers',
      'command_bridge_hood',
    ]),
  });
}

/**
 * Caisson Cryogénique / Sarcophage de Stase 1:1 (AVP:R / Predator: Killer of Killers 2025).
 * Socle octogonal, coque dorsale biomécanique à 5 arceaux costaux, coiffe crânienne et conduits.
 */
export function createCryoSarcophagusGeometry() {
  const parts = [
    // Socle octogonal d'alimentation cryogénique
    { geometry: new THREE.CylinderGeometry(1.65, 1.88, 0.85, 8, 1), position: [0, -3.15, 0] },
    // Coque arrière blindée verticale
    { geometry: new THREE.CylinderGeometry(1.38, 1.48, 5.4, 8, 1), position: [0, 0, 0] },
    // Coiffe supérieure nervurée de verrouillage cryogénique
    { geometry: new THREE.ConeGeometry(1.52, 1.18, 8, 1), position: [0, 3.22, 0] },
  ];

  // 5 arceaux costaux biomécaniques (style Giger / Yautja)
  for (let i = 0; i < 5; i += 1) {
    const y = -2.1 + i * 1.05;
    parts.push({
      geometry: new THREE.TorusGeometry(1.48, 0.12, 5, 12),
      position: [0, y, 0],
      rotation: [Math.PI / 2, 0, 0],
    });
  }

  // Conduits cryogéniques verticaux latéraux
  for (const side of [-1, 1]) {
    parts.push({
      geometry: new THREE.CylinderGeometry(0.16, 0.16, 5.2, 6, 1),
      position: [0, 0, side * 1.56],
    });
  }

  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_cryo_sarcophagus_kok',
    canonSource: 'AVP: Requiem (2007) / Predator: Killer of Killers (2025)',
    canonFeatures: Object.freeze([
      'octagonal_cryo_plinth',
      'five_biomechanical_ribs',
      'crowned_stasis_cap',
      'twin_cryo_conduits',
    ]),
  });
}

/**
 * Verrière facettée + silhouette interne de guerrier en stase pour les caissons cryogéniques.
 */
export function createCryoStasisWindowGeometry() {
  const parts = [
    // Verrière givrée facettée
    { geometry: new THREE.CylinderGeometry(1.08, 1.14, 4.35, 6, 1), position: [0, 0, 0] },
    // Silhouette de tête & torse en stase derrière la verrière
    { geometry: new THREE.IcosahedronGeometry(0.42, 0), position: [0, 1.25, 0] },
    { geometry: new THREE.CylinderGeometry(0.46, 0.34, 1.65, 6, 1), position: [0, 0.05, 0] },
    { geometry: new THREE.CylinderGeometry(0.28, 0.22, 1.45, 6, 1), position: [0, -1.35, 0] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_cryo_stasis_specimen',
    canonFeatures: Object.freeze(['faceted_frost_viewport', 'internal_stasis_silhouette']),
  });
}

/**
 * Trône de Commandement du Pilote 1:1 (Predator 2 1990 / AVP 2004).
 * Socle blindé, dossier courbé à 4 côtes biomécaniques, crête Yautja et accoudoirs neuraux.
 */
export function createPilotCommandThroneGeometry() {
  const parts = [
    // Socle pivotant octogonal
    { geometry: new THREE.CylinderGeometry(2.35, 2.75, 1.15, 8, 1), position: [0, 0.58, 0] },
    // Assise blindée
    { geometry: new THREE.BoxGeometry(3.2, 0.68, 2.65), position: [0, 1.65, -0.15] },
    // Colonne vertébrale du dossier incliné
    { geometry: new THREE.BoxGeometry(1.45, 5.2, 0.85), position: [0, 4.15, 1.05], rotation: [-0.14, 0, 0] },
    // Crête céphalique Yautja au sommet du trône
    { geometry: new THREE.ConeGeometry(1.75, 2.45, 6, 1), position: [0, 7.15, 1.48], rotation: [-0.26, 0, 0] },
  ];

  // 4 côtes dorsales biomécaniques enveloppantes
  for (let i = 0; i < 4; i += 1) {
    const y = 2.45 + i * 1.12;
    parts.push({
      geometry: new THREE.BoxGeometry(3.55 - i * 0.22, 0.34, 0.95),
      position: [0, y, 0.82 + i * 0.14],
      rotation: [-0.14, 0, 0],
    });
  }

  // 2 accoudoirs d'interface neurale avec repose-gantelet
  for (const side of [-1, 1]) {
    parts.push({
      geometry: new THREE.BoxGeometry(0.52, 1.85, 2.45),
      position: [side * 1.78, 2.48, -0.12],
    });
    parts.push({
      geometry: new THREE.BoxGeometry(0.74, 0.22, 1.35),
      position: [side * 1.78, 3.48, -0.75],
      rotation: [0.22, 0, 0],
    });
  }

  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_bridge_pilot_throne',
    canonSource: 'Predator 2 (1990) / AVP (2004)',
    canonFeatures: Object.freeze([
      'octagonal_swivel_base',
      'biomechanical_ribbed_backrest',
      'yautja_crown_crest',
      'neural_gauntlet_armrests',
    ]),
  });
}

/**
 * Table d'Autopsie & Kit Cleaner de Wolf 1:1 (AVP: Requiem 2007).
 * Châssis bipode biomécanique, plateau biseauté nervuré, mallette Cleaner et 4 fioles de solvant.
 */
export function createCleanerBioLabSlabGeometry() {
  const parts = [
    // Piètement bipode blindé
    { geometry: new THREE.CylinderGeometry(0.75, 1.15, 1.85, 6, 1), position: [-2.4, 0.92, 0] },
    { geometry: new THREE.CylinderGeometry(0.75, 1.15, 1.85, 6, 1), position: [2.4, 0.92, 0] },
    // Traverse structurelle inférieure
    { geometry: new THREE.BoxGeometry(5.2, 0.42, 0.95), position: [0, 0.78, 0] },
    // Plateau d'autopsie biseauté à rigole d'évacuation
    { geometry: new THREE.BoxGeometry(7.6, 0.46, 2.95), position: [0, 2.08, 0] },
    { geometry: new THREE.BoxGeometry(6.8, 0.16, 2.3), position: [0, 2.38, 0] },
    // Mallette métallique Cleaner de Wolf posée en bout de table (AVP:R)
    { geometry: new THREE.BoxGeometry(1.35, 0.52, 1.85), position: [2.95, 2.68, 0.15] },
    { geometry: new THREE.BoxGeometry(0.28, 0.18, 0.65), position: [3.66, 2.68, 0.15] },
  ];

  // 4 fioles de solvant bleu dissolvant l'acide Xénomorphe (râtelier Wolf Cleaner)
  for (let i = 0; i < 4; i += 1) {
    parts.push({
      geometry: new THREE.CylinderGeometry(0.14, 0.14, 0.68, 6, 1),
      position: [-2.95 + i * 0.36, 2.74, 0.85],
    });
  }

  return mergePartsToBufferGeometry(parts, {
    canonModel: 'wolf_cleaner_autopsy_table_avpr',
    canonSource: 'AVP: Requiem (2007)',
    canonFeatures: Object.freeze([
      'bipod_biomechanical_frame',
      'acid_drainage_autopsy_slab',
      'wolf_cleaner_case',
      'blue_solvent_vial_rack',
    ]),
  });
}

/**
 * Vantail de porte pressurisée blindée Yautja avec nervures chevrons en relief.
 * Normalisé dans [-0.5..0.5]^3 pour mise à l'échelle directe dans InstancedMesh.
 */
export function createPressureDoorLeafGeometry() {
  const parts = [
    // Panneau blindé principal
    { geometry: new THREE.BoxGeometry(1.0, 1.0, 0.68), position: [0, 0, 0] },
    // Nervures chevrons horizontales haute/centrale/basse sur les deux faces
    { geometry: new THREE.BoxGeometry(0.92, 0.12, 0.94), position: [0, 0.34, 0] },
    { geometry: new THREE.BoxGeometry(0.96, 0.16, 0.98), position: [0, 0, 0] },
    { geometry: new THREE.BoxGeometry(0.92, 0.12, 0.94), position: [0, -0.34, 0] },
    // Joint de verrouillage vertical sur le bord de fermeture
    { geometry: new THREE.BoxGeometry(0.14, 0.96, 0.88), position: [0, 0, 0] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_chevron_pressure_door_leaf',
    canonFeatures: Object.freeze(['armored_core_slab', 'triple_chevron_ribs', 'central_pressure_seal']),
  });
}

/**
 * Réacteur / Cœur Plasma du Vaisseau-Mère Yautja 1:1 (Predator 2 / AVP 2004).
 * Colonne plasma centrale fuselée, 6 bobines de confinement radiales et couronnes collectrices.
 */
export function createPlasmaReactorCoreGeometry() {
  const parts = [
    // Colonne centrale de plasma confinée (octogonale à taille pincée)
    { geometry: new THREE.CylinderGeometry(3.2, 4.4, 5.2, 10, 1), position: [0, -4.4, 0] },
    { geometry: new THREE.CylinderGeometry(2.6, 3.2, 4.4, 10, 1), position: [0, 0, 0] },
    { geometry: new THREE.CylinderGeometry(4.2, 2.6, 4.8, 10, 1), position: [0, 4.5, 0] },
    // Couronnes collectrices supérieure & inférieure
    { geometry: new THREE.CylinderGeometry(5.1, 5.4, 1.1, 10, 1), position: [0, -6.9, 0] },
    { geometry: new THREE.CylinderGeometry(5.2, 4.8, 1.1, 10, 1), position: [0, 6.9, 0] },
  ];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // 6 bobines inductrices radiales biomécaniques
    parts.push({
      geometry: new THREE.BoxGeometry(0.92, 12.6, 1.45),
      position: [cos * 3.85, 0, sin * 3.85],
      rotation: [0, -angle, 0],
    });
    // Stabilisateur diagonal central
    parts.push({
      geometry: new THREE.ConeGeometry(0.75, 2.2, 5, 1),
      position: [cos * 4.55, 0, sin * 4.55],
      rotation: [sin * (Math.PI / 2), 0, -cos * (Math.PI / 2)],
    });
  }
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_plasma_reactor_core',
    canonSource: 'Predator 2 (1990) / AVP (2004)',
    canonFeatures: Object.freeze([
      'pinched_plasma_column',
      'six_radial_inductor_coils',
      'collector_crowns',
    ]),
  });
}

/**
 * Anneau blindé du Sas Iris Arrière 1:1 (Predator 2 / AVP).
 * Cadre octodécagonal à 12 verrous hydrauliques radiaux.
 */
export function createIrisAirlockRingGeometry() {
  const parts = [
    { geometry: new THREE.TorusGeometry(8.2, 0.72, 8, 24), position: [0, 0, 0] },
    { geometry: new THREE.TorusGeometry(7.25, 0.28, 6, 24), position: [0, 0, 0.35] },
  ];
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    parts.push({
      geometry: new THREE.BoxGeometry(1.15, 0.95, 1.45),
      position: [Math.cos(angle) * 8.4, Math.sin(angle) * 8.4, 0.05],
      rotation: [0, 0, angle],
    });
  }
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_iris_airlock_ring',
    canonSource: 'Predator 2 (1990) / AVP (2004)',
    canonFeatures: Object.freeze(['armored_iris_ring', 'twelve_hydraulic_locks']),
  });
}

/**
 * Pétale biseauté du diaphragme Iris Yautja (utilisé dans rear-airlock-iris-petals).
 */
export function createIrisAirlockPetalGeometry() {
  const parts = [
    { geometry: new THREE.BoxGeometry(1.0, 0.88, 0.82), position: [0, 0, 0] },
    { geometry: new THREE.ConeGeometry(0.55, 0.45, 4, 1), position: [0, 0.62, 0], rotation: [0, Math.PI / 4, 0] },
    { geometry: new THREE.BoxGeometry(0.24, 0.94, 1.05), position: [0, 0, 0.08] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_iris_airlock_petal',
    canonFeatures: Object.freeze(['interlocking_tapered_petal', 'central_lock_spine']),
  });
}

/**
 * Enclume & Station de Forge Moléculaire Yautja 1:1.
 * Autel de forge biseauté à 4 contreforts inclinés et rigole d'alliage daktari.
 */
export function createMolecularForgeStationGeometry() {
  const parts = [
    // Socle inférieur évasé
    { geometry: new THREE.CylinderGeometry(3.4, 4.1, 1.1, 8, 1), position: [0, 0.55, 0] },
    // Corps principal octogonal de la forge
    { geometry: new THREE.BoxGeometry(6.8, 2.2, 4.5), position: [0, 2.05, 0] },
    // Table supérieure à rigole d'alliage
    { geometry: new THREE.BoxGeometry(7.6, 0.48, 5.2), position: [0, 3.35, 0] },
  ];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      parts.push({
        geometry: new THREE.BoxGeometry(0.85, 2.85, 0.85),
        position: [sx * 3.45, 1.75, sz * 2.25],
        rotation: [sz * 0.16, 0, sx * -0.16],
      });
    }
  }
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_molecular_forge_anvil',
    canonFeatures: Object.freeze(['octagonal_forge_plinth', 'buttressed_anvil_deck', 'alloy_channel_rim']),
  });
}

/**
 * Casier d'Armurerie & d'Équipement de Chasse Yautja 1:1 (remplace les dodécaèdres).
 * Normalisé dans [-0.5..0.5]^3 pour mise à l'échelle dans InstancedMesh.
 */
export function createArmoryLoadoutLockerGeometry() {
  const parts = [
    // Caisson principal blindé
    { geometry: new THREE.BoxGeometry(0.92, 0.96, 0.84), position: [0, 0, 0] },
    // Corniche supérieure biseautée & socle
    { geometry: new THREE.BoxGeometry(1.0, 0.1, 0.94), position: [0, 0.46, 0.02] },
    { geometry: new THREE.BoxGeometry(1.0, 0.1, 0.94), position: [0, -0.46, 0.02] },
    // Double battant nervuré & barre de verrouillage verticale
    { geometry: new THREE.BoxGeometry(0.1, 0.84, 0.14), position: [0, 0, 0.44] },
    { geometry: new THREE.BoxGeometry(0.86, 0.08, 0.14), position: [0, 0.22, 0.43] },
    { geometry: new THREE.BoxGeometry(0.86, 0.08, 0.14), position: [0, -0.22, 0.43] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_armory_loadout_locker',
    canonFeatures: Object.freeze(['armored_locker_cabinet', 'ribbed_double_doors', 'vertical_lock_bar']),
  });
}

/**
 * Cadre Astrolabe du Projecteur Holographique Stellaire du Pont 1:1 (AVP 2004 / Prometheus).
 * Anneau de projection à 4 lentilles focales convergentes entourant la sphère stellaire.
 */
export function createBridgeStarMapProjectorGeometry() {
  const parts = [
    { geometry: new THREE.TorusGeometry(4.4, 0.18, 6, 24), position: [0, -2.8, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: new THREE.TorusGeometry(3.2, 0.12, 6, 24), position: [0, 2.8, 0], rotation: [Math.PI / 2, 0, 0] },
  ];
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // 4 bras astrolabes courbes reliant les couronnes inférieure et supérieure
    parts.push({
      geometry: new THREE.BoxGeometry(0.28, 5.8, 0.34),
      position: [cos * 3.8, 0, sin * 3.8],
      rotation: [sin * 0.18, -angle, -cos * 0.18],
    });
    // Lentille focale holographique pointée vers le cœur stellaire
    parts.push({
      geometry: new THREE.ConeGeometry(0.42, 0.95, 6, 1),
      position: [cos * 4.15, -2.4, sin * 4.15],
      rotation: [sin * -0.9, 0, cos * 0.9],
    });
  }
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_bridge_astrolabe_projector',
    canonSource: 'AVP (2004) / Prometheus (2012)',
    canonFeatures: Object.freeze(['dual_astrolabe_rings', 'four_converging_holo_emitters']),
  });
}

/**
 * Console Tactique Yautja 1:1 (Predator 2 / AVP / AVP:R) — socle trapézoïdal biseauté,
 * pupitre de commande incliné, capot anti-éblouissement et nervures tribales fusionnés.
 */
export function createYautjaTacticalConsoleGeometry() {
  const parts = [
    // Socle trapézoïdal biseauté
    { geometry: new THREE.CylinderGeometry(1.18, 1.48, 0.92, 6, 1), position: [0, 0.46, 0], rotation: [0, Math.PI / 6, 0] },
    // Colonne de support blindée
    { geometry: new THREE.BoxGeometry(2.85, 0.68, 1.52), position: [0, 1.18, -0.05] },
    // Visière / capot supérieur blindé
    { geometry: new THREE.BoxGeometry(3.05, 0.2, 0.56), position: [0, 2.0, -0.44], rotation: [0.22, 0, 0] },
    // Joues latérales de protection du pupitre
    { geometry: new THREE.BoxGeometry(0.22, 0.62, 1.38), position: [-1.42, 1.66, -0.12], rotation: [0.32, 0, 0] },
    { geometry: new THREE.BoxGeometry(0.22, 0.62, 1.38), position: [1.42, 1.66, -0.12], rotation: [0.32, 0, 0] },
    // Bandeau frontal nervuré
    { geometry: new THREE.BoxGeometry(2.4, 0.16, 0.18), position: [0, 1.36, 0.72] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_tactical_console',
    canonSource: 'Predator 2 (1990) / AVP:R (2007)',
    canonFeatures: Object.freeze(['hex_beveled_pedestal', 'hooded_glyph_desk', 'armored_side_cheeks']),
  });
}

/**
 * Caisse de Munitions & Matériel de Chasse Yautja 1:1 — caisson octogonal blindé
 * à ceinture de renfort, cornières chanfreinées et poignées de verrouillage.
 */
export function createYautjaMunitionCrateGeometry() {
  const parts = [
    // Corps principal octogonal couché
    { geometry: new THREE.BoxGeometry(2.42, 1.56, 1.88), position: [0, 0.88, 0] },
    // Couvercle supérieur biseauté
    { geometry: new THREE.BoxGeometry(2.14, 0.26, 1.62), position: [0, 1.74, 0] },
    // Socle antidérapant rainuré
    { geometry: new THREE.BoxGeometry(2.54, 0.18, 2.02), position: [0, 0.09, 0] },
    // 2 nervures de cerclage blindées
    { geometry: new THREE.BoxGeometry(0.24, 1.74, 2.02), position: [-0.82, 0.92, 0] },
    { geometry: new THREE.BoxGeometry(0.24, 1.74, 2.02), position: [0.82, 0.92, 0] },
    // Poignées latérales
    { geometry: new THREE.BoxGeometry(0.18, 0.28, 0.72), position: [-1.28, 1.02, 0] },
    { geometry: new THREE.BoxGeometry(0.18, 0.28, 0.72), position: [1.28, 1.02, 0] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_munition_crate',
    canonSource: 'AVP:R (2007) — Armurerie du Scout Ship',
    canonFeatures: Object.freeze(['ribbed_armored_chest', 'beveled_lid', 'reinforced_tie_straps']),
  });
}

/**
 * Cuve de Bio-Confinement & Solvant Bleu du Cleaner 1:1 (AVP:R 2007).
 * Base hexagonale, corps cylindrique nervuré, 3 colliers pressurisés et tête-valve.
 */
export function createCleanerBioCanisterGeometry() {
  const parts = [
    // Embase hexagonale blindée
    { geometry: new THREE.CylinderGeometry(1.48, 1.62, 0.72, 6, 1), position: [0, -2.54, 0] },
    // Coque haute et basse laissant voir le cœur liquide central
    { geometry: new THREE.CylinderGeometry(1.32, 1.44, 1.18, 12, 1), position: [0, -1.62, 0] },
    { geometry: new THREE.CylinderGeometry(1.26, 1.32, 1.12, 12, 1), position: [0, 1.78, 0] },
    // Dôme-valve supérieur pressurisé
    { geometry: new THREE.CylinderGeometry(0.54, 1.24, 0.62, 8, 1), position: [0, 2.64, 0] },
    // 3 colliers de confinement radiaux
    { geometry: new THREE.TorusGeometry(1.36, 0.12, 6, 16), position: [0, -0.95, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: new THREE.TorusGeometry(1.34, 0.12, 6, 16), position: [0, 0.05, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: new THREE.TorusGeometry(1.32, 0.12, 6, 16), position: [0, 1.08, 0], rotation: [Math.PI / 2, 0, 0] },
  ];
  // 4 montants verticaux de cage anti-choc
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    parts.push({
      geometry: new THREE.BoxGeometry(0.18, 4.4, 0.18),
      position: [Math.cos(a) * 1.38, 0.05, Math.sin(a) * 1.38],
      rotation: [0, -a, 0],
    });
  }
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_cleaner_bio_canister',
    canonSource: 'AVP:R (2007) — Bio-confinement du Cleaner Wolf',
    canonFeatures: Object.freeze(['hex_pressure_base', 'triple_containment_rings', 'protective_cage_struts', 'top_valve_dome']),
  });
}

/**
 * Bras Collimateur Articulé de la Forge Moléculaire Yautja 1:1.
 * Fusionne le mât hydraulique, la rotule d'épaule et le bras-guide en un seul draw call.
 */
export function createForgeCollimatorArmGeometry(sideSign = 1) {
  const s = sideSign < 0 ? -1 : 1;
  const parts = [
    // Socle ancré
    { geometry: new THREE.CylinderGeometry(0.46, 0.56, 0.65, 8, 1), position: [0, 0.32, 0] },
    // Mât principal hydraulique
    { geometry: new THREE.CylinderGeometry(0.22, 0.34, 5.5, 8, 1), position: [0, 3.35, 0] },
    // Rotule d'épaule blindée
    { geometry: new THREE.BoxGeometry(0.62, 0.62, 0.68), position: [0, 6.08, 0] },
    // Bras porte-collimateur
    { geometry: new THREE.BoxGeometry(0.36, 0.38, 3.1), position: [0, 6.1, s * -1.45] },
    // Bague porte-émetteur
    { geometry: new THREE.CylinderGeometry(0.32, 0.32, 0.35, 8, 1), position: [0, 5.95, s * -2.85] },
  ];
  return mergePartsToBufferGeometry(parts, {
    canonModel: 'yautja_forge_collimator_arm',
    canonSource: 'Yautja Mothership Molecular Forge',
    canonFeatures: Object.freeze(['hydraulic_mast', 'armored_shoulder_joint', 'cantilever_collimator_boom']),
  });
}
