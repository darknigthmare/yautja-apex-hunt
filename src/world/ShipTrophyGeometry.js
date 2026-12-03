import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const YAUTJA_TYPES = new Set(['badBlood', 'superPredator', 'feralPredator', 'wolfCleaner', 'upgradePredator', 'cityHunter', 'jungleHunter']);
const XENO_TYPES = new Set(['xenoQueen', 'gridAlien', 'predalien', 'xenoKing']);
export const SHIP_TROPHY_BOSS_TYPES = Object.freeze([...YAUTJA_TYPES, ...XENO_TYPES, 'megafauna', 'kalisk', 'vydrach', 'rhynth', 'engineerJuggernaut', 'newbornAuriga', 'falconerPredator', 'runnerDragon', 'trackerPredator', 'bigChap', 'deaconApex', 'offspringRomulus', 'redQueenGenocide', 'queenMotherSupreme', 'dachandeBrokenTusk', 'specimenSix', 'scarfacePredator', 'warlordGrendel', 'ahabElder', 'kaailAlpha', 'cleopatraPredator', 'scarPredator', 'palatineGuard', 'enforcerPredator', 'bigMamaPredator', 'xenoRavager', 'monicaRedQueen', 'xenoPraetorian', 'gargantuaWarlord', 'trilobiteBehemoth', 'hishAncient', 'xenoRedKing', 'neomorphAlpha']);

/** Cranial studies of the game's bosses; original reconstructions, not scans. */
export function createShipTrophyGeometry(bossType) {
  if (!SHIP_TROPHY_BOSS_TYPES.includes(bossType)) throw new RangeError(`Unknown trophy boss type: ${bossType}`);
  const parts = [], features = [];
  const add = (name, geometry, position = [0, 0, 0], scale = [1, 1, 1], rotation = [0, 0, 0], shade = 1) => {
    const baked = geometry.index ? geometry.toNonIndexed() : geometry;
    if (baked !== geometry) geometry.dispose();
    baked.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(...scale)));
    const colors = new Float32Array(baked.attributes.position.count * 3); colors.fill(shade);
    baked.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    parts.push(baked); features.push(name);
  };
  const sphere = (name, position, scale, shade = 1, segments = 12) => add(name,
    new THREE.SphereGeometry(1, segments, 8), position, scale, undefined, shade);
  const tube = (name, points, radius, shade = 1, segments = 6, sides = 5) => add(name,
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), segments, radius, sides, false),
    undefined, undefined, undefined, shade);
  const cone = (name, position, radius, height, rotation = [0, 0, 0]) => add(name,
    new THREE.ConeGeometry(radius, height, 5, 1), position, undefined, rotation);
  const teeth = (count, width, front, upperY, lowerY) => {
    for (let index = 0; index < count; index++) {
      const x = (index / Math.max(1, count - 1) - 0.5) * width;
      cone('upper-tooth', [x, upperY, front], 0.045, 0.15, [0, 0, Math.PI]);
      cone('lower-tooth', [x, lowerY, front + 0.015], 0.04, 0.13);
    }
  };
  const mandibles = (width = 0.52) => {
    for (const side of [-1, 1]) for (const upper of [-1, 1]) {
      const y = upper > 0 ? 0.12 : -0.29;
      tube('paired-mandible-bone', [[side * width, y, 0.35], [side * (width + 0.17), y - 0.1, 0.68],
        [side * (width - 0.1), y - 0.24, 0.92]], 0.075, 0.92, 4);
      cone('mandible-tusk', [side * (width - 0.13), y - 0.14, 0.96], 0.05, 0.24, [0.2, 0, side * -0.45]);
    }
  };
  const openJaw = (width = 0.48, front = 0.58) => {
    tube('open-mandibular-arch', [[-width, -0.11, front - 0.1], [-width * 0.94, -0.46, front],
      [0, -0.63, front + 0.08], [width * 0.94, -0.46, front], [width, -0.11, front - 0.1]], 0.085, 0.94, 10);
    sphere('oral-cavity', [0, -0.28, front - 0.06], [width * 0.75, 0.23, 0.04], 0.045, 8);
    teeth(5, width * 1.3, front + 0.1, -0.17, -0.47);
  };

  if (YAUTJA_TYPES.has(bossType)) {
    const broad = bossType === 'superPredator' || bossType === 'upgradePredator';
    const width = broad ? 0.76 : bossType === 'feralPredator' ? 0.7 : 0.63;
    sphere('cranial-case', [0, 0.35, -0.18], [width, 0.72, 0.66]);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.3, 0.22, 0.46], [0.21, 0.21, 0.055], 0.035, 8);
      tube('supraorbital-brow', [[side * 0.08, 0.38, 0.53], [side * 0.32, 0.47, 0.56],
        [side * 0.54, 0.32, 0.43]], 0.09, 1, 5);
      tube('zygomatic-arch', [[side * 0.55, 0.24, 0.39], [side * 0.52, -0.02, 0.6],
        [side * 0.23, -0.16, 0.62]], 0.075, 0.93, 4);
    }
    sphere('maxillary-bridge', [0, -0.1, 0.55], [0.28, 0.17, 0.16], 0.96, 8);
    sphere('nasal-aperture', [0, 0.04, 0.69], [0.09, 0.14, 0.025], 0.055, 8);
    openJaw(broad ? 0.54 : 0.47); mandibles(broad ? 0.6 : 0.5);
    const crests = bossType === 'feralPredator' ? 3 : broad ? 4 : 2;
    for (let ridge = 0; ridge < crests; ridge++) {
      const x = (ridge - (crests - 1) / 2) * 0.22;
      tube('cranial-suture-ridge', [[x, 0.66, 0.22], [x * 1.1, 1.01, -0.12], [x * 0.8, 0.77, -0.63]], 0.035, 0.87, 5, 4);
    }
    if (bossType === 'wolfCleaner') tube('asymmetric-bone-fracture', [[-0.5, 0.7, 0.12], [-0.4, 0.31, 0.49], [-0.52, 0.08, 0.52]], 0.022, 0.12, 4, 3);
    if (bossType === 'cityHunter') tube('sagittal-suture', [[0, 0.96, 0.05], [0, 1.07, -0.3], [0, 0.71, -0.73]], 0.035, 0.86, 5, 4);
  } else if (XENO_TYPES.has(bossType)) {
    sphere('eyeless-elongated-cranium', [0, 0.32, -0.48], [0.53, 0.45, 1.26], 0.97, 18);
    sphere('frontal-maxilla', [0, -0.02, 0.58], [0.37, 0.23, 0.34], 0.9, 8);
    openJaw(0.41, 0.75);
    tube('inner-jaw-sheath', [[0, -0.28, 0.58], [0, -0.28, 0.88], [0, -0.23, 1.04]], 0.055, 0.7, 4);
    for (const side of [-1, 1]) tube('temporal-conduit', [[side * 0.44, 0.08, 0.52], [side * 0.47, -0.03, -0.18],
      [side * 0.35, 0.06, -1.18]], 0.047, 0.78, 7);
    if (bossType === 'predalien') mandibles(0.49);
    if (bossType === 'xenoQueen' || bossType === 'xenoKing') {
      const crest = new THREE.Shape();
      crest.moveTo(-0.5, 0); crest.lineTo(-1.04, 0.22); crest.lineTo(-0.86, 0.84);
      crest.lineTo(-0.34, 1.05); crest.lineTo(0, 0.85); crest.lineTo(0.34, 1.05);
      crest.lineTo(0.86, 0.84); crest.lineTo(1.04, 0.22); crest.lineTo(0.5, 0); crest.closePath();
      add('cranial-crown-fan', new THREE.ExtrudeGeometry(crest, { depth: 0.1, bevelEnabled: false, curveSegments: 1 }), [0, 0.5, -0.75]);
      if (bossType === 'xenoKing') for (let spike = -2; spike <= 2; spike++)
        cone('royal-crown-spine', [spike * 0.31, 1.48 - Math.abs(spike) * 0.1, -0.7], 0.075, 0.45);
    }
    if (bossType === 'gridAlien') {
      for (const x of [-0.22, 0, 0.22]) tube('grid-scar-reference', [[x, 0.61, 0.3], [x, 0.77, -0.4], [x, 0.6, -1.2]], 0.022, 0.18, 4, 3);
      for (const z of [-0.1, -0.55, -0.95]) tube('grid-scar-reference', [[-0.38, 0.61, z], [0, 0.77, z], [0.38, 0.61, z]], 0.022, 0.18, 4, 3);
    }
  } else if (bossType === 'engineerJuggernaut') {
    // Heaume Space Jockey à trompe ossifiée & conduits biomécaniques Mala'kak
    sphere('jockey-cranial-dome', [0, 0.34, -0.1], [0.68, 0.78, 0.86]);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.32, 0.42, 0.62], [0.16, 0.14, 0.14], 0.05, 8);
      tube('jockey-cheek-rib', [[side * 0.56, 0.25, 0.15], [side * 0.62, -0.1, 0.28], [side * 0.36, -0.46, 0.45]], 0.085, 0.9, 5);
    }
    tube('jockey-ossified-trunk', [[0, 0.14, 0.68], [0, -0.25, 0.96], [0, -0.68, 0.78], [0, -0.92, 0.48]], 0.18, 0.88, 7);
    for (let ring = 0; ring < 4; ring++) {
      tube('jockey-trunk-ring', [[-0.22, -0.05 - ring * 0.2, 0.82], [0, -0.02 - ring * 0.2, 0.98], [0.22, -0.05 - ring * 0.2, 0.82]], 0.045, 0.9, 4);
    }
  } else if (bossType === 'newbornAuriga') {
    sphere('newborn-pale-cranium', [0, 0.34, -0.18], [0.68, 0.66, 0.96], 0.96);
    sphere('newborn-brow-arch', [0, 0.45, 0.42], [0.58, 0.24, 0.36], 0.92);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.3, 0.22, 0.58], [0.22, 0.2, 0.16], 0.04, 8);
      tube('newborn-cheekbone', [[side * 0.48, 0.18, 0.2], [side * 0.52, -0.14, 0.42], [side * 0.26, -0.44, 0.52]], 0.08, 0.92, 5);
    }
    openJaw(0.46, 0.55);
  } else if (bossType === 'falconerPredator') {
    sphere('falconer-helmet-dome', [0, 0.35, -0.05], [0.64, 0.72, 0.78], 0.92);
    cone('falconer-beak-visor', [0, 0.05, 0.58], 0.46, 0.92, [Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.28, 0.58], [0.16, 0.1, 0.14], 0.05, 8);
      tube('falconer-crest-blade', [[side * 0.36, 0.72, -0.35], [side * 0.28, 0.62, 0.25], [side * 0.18, 0.36, 0.64]], 0.075, 0.9, 5);
    }
    tube('falconer-central-ridge', [[0, 0.96, -0.35], [0, 0.85, 0.12], [0, 0.48, 0.55]], 0.09, 0.94, 5);
  } else if (bossType === 'runnerDragon') {
    // Crâne cuivré allongé et parfaitement lisse du Runner / Dragon de Fiorina 161
    sphere('runner-smooth-dome', [0, 0.25, -0.35], [0.46, 0.48, 1.38], 0.95);
    sphere('runner-snout', [0, -0.08, 0.62], [0.34, 0.22, 0.52], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.24, 0.18, 0.48], [0.1, 0.12, 0.14], 0.04, 8);
    }
    openJaw(0.32, 0.85);
  } else if (bossType === 'trackerPredator') {
    // Bio-masque Super Predator Tracker avec ses 2 défenses de sanglier géantes
    sphere('tracker-helmet-dome', [0, 0.34, -0.08], [0.68, 0.74, 0.76], 0.92);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.3, 0.28, 0.56], [0.16, 0.11, 0.14], 0.05, 8);
      tube('tracker-boar-tusk', [[side * 0.46, -0.14, 0.48], [side * 0.84, -0.05, 0.78], [side * 0.72, 0.48, 0.92]], 0.11, 0.86, 6);
    }
    openJaw(0.42, 0.56);
  } else if (bossType === 'bigChap') {
    // Crâne Big Chap 1979 : dôme translucide allongé sur cavités orbitaires humaines sous-jacentes
    sphere('bigchap-translucent-dome', [0, 0.3, -0.32], [0.48, 0.52, 1.42], 0.96);
    sphere('bigchap-snout', [0, -0.06, 0.64], [0.34, 0.24, 0.54], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.22, 0.16, 0.44], [0.13, 0.14, 0.12], 0.04, 8);
    }
    openJaw(0.36, 0.86);
  } else if (bossType === 'deaconApex') {
    // Crâne conique pointu en mitre du Deacon (Prometheus 2012)
    sphere('deacon-skull-base', [0, 0.16, 0.12], [0.54, 0.58, 0.72], 0.94);
    cone('deacon-mitre-crest', [0, 0.65, -0.58], 0.46, 1.45, [-0.85, 0, 0]);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.24, 0.18, 0.52], [0.11, 0.1, 0.12], 0.05, 8);
    }
    openJaw(0.34, 0.72);
  } else if (bossType === 'offspringRomulus') {
    // Crâne hybride squelettique Z-01 de The Offspring (Alien: Romulus 2024)
    sphere('offspring-engineer-face', [0, 0.08, 0.26], [0.46, 0.62, 0.56], 0.96);
    sphere('offspring-elongated-dome', [0, 0.34, -0.42], [0.44, 0.48, 1.38], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.2, 0.16, 0.62], [0.14, 0.16, 0.12], 0.04, 8);
    }
    openJaw(0.32, 0.74);
  } else if (bossType === 'redQueenGenocide') {
    // Crâne royal à immense crête céphalique écarlate de la Reine Rouge (Aliens: Genocide 1991)
    sphere('redqueen-royal-cranium', [0, 0.18, 0.22], [0.48, 0.44, 1.15], 0.92);
    add('redqueen-crimson-crest', new THREE.BoxGeometry(1.42, 0.22, 1.85), [0, 0.62, -0.58], [1, 1, 1], [0.46, 0, 0], 0.86);
    for (let s = -2; s <= 2; s += 1) {
      cone('redqueen-crest-spike', [s * 0.3, 0.96, -1.24], 0.09, 0.52, [-0.95, 0, 0]);
    }
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.22, 0.12, 0.58], [0.1, 0.09, 0.1], 0.04, 8);
    }
    openJaw(0.38, 0.92);
  } else if (bossType === 'queenMotherSupreme') {
    // Crête dorée monumentale de la Reine-Mère Suprême (Xenomorph Prime / Female War)
    sphere('queenmother-royal-cranium', [0, 0.2, 0.24], [0.52, 0.48, 1.24], 0.96);
    add('queenmother-golden-crown', new THREE.BoxGeometry(1.64, 0.26, 2.05), [0, 0.7, -0.62], [1, 1, 1], [0.46, 0, 0], 0.94);
    for (let s = -3; s <= 3; s += 1) {
      cone('queenmother-crown-horn', [s * 0.24, 1.06, -1.36], 0.08, 0.58, [-0.96, 0, 0]);
    }
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.24, 0.12, 0.62], [0.1, 0.09, 0.1], 0.04, 8);
    }
    openJaw(0.42, 0.98);
  } else if (bossType === 'dachandeBrokenTusk') {
    // Bio-masque marqué au sang acide & défense supérieure gauche brisée de Dachande (AVP: Prey)
    sphere('dachande-biomask-dome', [0, 0.3, -0.06], [0.66, 0.72, 0.74], 0.94);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.26, 0.56], [0.15, 0.11, 0.13], 0.05, 8);
    }
    // Défense droite intacte vs défense gauche brisée courte
    cone('dachande-intact-tusk', [0.36, -0.18, 0.74], 0.07, 0.48, [0.4, 0, -0.35]);
    cone('dachande-broken-tusk', [-0.36, -0.18, 0.64], 0.07, 0.2, [0.4, 0, 0.35]);
    add('dachande-acid-blood-mark', new THREE.BoxGeometry(0.28, 0.34, 0.08), [0, 0.48, 0.64], [1, 1, 1], [0, 0, 0], 0.98);
    openJaw(0.44, 0.58);
  } else if (bossType === 'specimenSix') {
    // Crâne Xénomorphe Alpha du Spécimen 6 avec cicatrice « 6 » frontale (AVP 2010)
    sphere('specimen6-alpha-dome', [0, 0.3, -0.34], [0.46, 0.5, 1.44], 0.94);
    sphere('specimen6-snout', [0, -0.06, 0.66], [0.34, 0.24, 0.54], 0.9);
    add('specimen6-brand-mark', new THREE.TorusGeometry(0.16, 0.04, 6, 12), [0, 0.36, 0.72], [1, 1, 1], [0, 0, 0], 0.98);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.2, 0.14, 0.48], [0.11, 0.1, 0.1], 0.04, 8);
    }
    openJaw(0.36, 0.88);
  } else if (bossType === 'scarfacePredator') {
    // Bio-masque Dark Blade de Scarface avec crête frontale & viseur plasma (Concrete Jungle 2005)
    sphere('scarface-darkblade-dome', [0, 0.32, -0.06], [0.68, 0.74, 0.76], 0.94);
    add('scarface-visor-bar', new THREE.BoxGeometry(0.56, 0.12, 0.14), [0, 0.28, 0.62], [1, 1, 1], [0, 0, 0], 0.96);
    add('scarface-crest-ridge', new THREE.BoxGeometry(0.16, 0.46, 0.32), [0, 0.62, 0.36], [1, 1, 1], [0, 0, 0], 0.88);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.26, 0.56], [0.15, 0.11, 0.13], 0.05, 8);
    }
    openJaw(0.44, 0.58);
  } else if (bossType === 'warlordGrendel') {
    // Couronne de Guerre cornue du Seigneur Grendel (Predator: Killer of Killers 2025)
    sphere('warlord-grendel-dome', [0, 0.34, -0.06], [0.76, 0.78, 0.8], 0.94);
    add('warlord-brow-plate', new THREE.BoxGeometry(0.84, 0.24, 0.28), [0, 0.56, 0.56], [1, 1, 1], [0, 0, 0], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.3, 0.26, 0.62], [0.16, 0.12, 0.14], 0.05, 8);
      cone('warlord-crown-horn', [side * 0.68, 0.96, 0.18], 0.15, 0.96, [0.22, 0, side * -0.44]);
    }
    mandibles(0.56);
    openJaw(0.5, 0.64);
  } else if (bossType === 'ahabElder') {
    // Bio-masque balafré d'Ahab l'Ancien chasseur d'Ingénieurs (Fire and Stone / LV-223)
    sphere('ahab-elder-dome', [0, 0.32, -0.06], [0.7, 0.74, 0.76], 0.95);
    add('ahab-right-scar-gash', new THREE.BoxGeometry(0.12, 0.62, 0.14), [0.24, 0.26, 0.64], [1, 1, 1], [0, 0, -0.22], 0.52);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.26, 0.56], [0.15, 0.11, 0.13], 0.05, 8);
    }
    mandibles(0.5);
    openJaw(0.46, 0.6);
  } else if (bossType === 'kaailAlpha') {
    // Heaume-crâne osseux d'insectoïde Amengi de Kaail Alpha (Hish-Qu-Ten)
    sphere('kaail-amengi-dome', [0, 0.34, -0.06], [0.74, 0.78, 0.82], 0.96);
    add('kaail-insect-crest', new THREE.BoxGeometry(0.24, 0.64, 0.44), [0, 0.76, 0.24], [1, 1, 1], [0, 0, 0], 0.92);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.28, 0.62], [0.16, 0.12, 0.14], 0.05, 8);
      cone('kaail-amengi-mandible', [side * 0.44, -0.1, 0.74], 0.12, 0.76, [0.55, 0, side * 0.32]);
    }
    openJaw(0.48, 0.64);
  } else if (bossType === 'cleopatraPredator') {
    // Bio-masque pharaonique doré à uræus & coiffe Némès de Cleopatra Predator
    sphere('cleopatra-pharaoh-dome', [0, 0.32, -0.06], [0.68, 0.74, 0.76], 0.96);
    add('cleopatra-nemes-wings', new THREE.BoxGeometry(1.42, 0.78, 0.22), [0, 0.36, -0.18], [1, 1, 1], [0, 0, 0], 0.86);
    cone('cleopatra-uraeus-crest', [0, 0.88, 0.48], 0.13, 0.68, [0.22, 0, 0]);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.26, 0.26, 0.58], [0.15, 0.11, 0.13], 0.05, 8);
    }
    mandibles(0.46);
    openJaw(0.44, 0.58);
  } else if (bossType === 'scarPredator') {
    // Bio-masque argenté marqué au sang acide de Scar (AVP 2004)
    sphere('scar-blooded-dome', [0, 0.32, -0.06], [0.7, 0.74, 0.76], 0.96);
    add('scar-acid-glyph-v', new THREE.BoxGeometry(0.12, 0.44, 0.12), [0, 0.42, 0.62], [1, 1, 1], [0, 0, 0], 0.6);
    add('scar-acid-glyph-h', new THREE.BoxGeometry(0.36, 0.1, 0.12), [0, 0.4, 0.62], [1, 1, 1], [0, 0, 0], 0.6);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.27, 0.26, 0.56], [0.15, 0.11, 0.13], 0.05, 8);
    }
    mandibles(0.48);
    openJaw(0.44, 0.58);
  } else if (bossType === 'palatineGuard') {
    // Crête couronnée impériale du Garde Palatin Royal (LV-742 / Extinction)
    sphere('palatine-cranium', [0, 0.16, 0.12], [0.58, 0.52, 0.98], 0.94);
    add('palatine-crown-crest', new THREE.BoxGeometry(1.75, 0.88, 1.35), [0, 0.86, -0.45], [1, 1, 1], [-0.32, 0, 0], 0.92);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.24, 0.2, 0.66], [0.12, 0.09, 0.12], 0.04, 8);
      cone('palatine-crown-spine', [side * 0.68, 1.24, -0.82], 0.12, 0.64, [-0.5, 0, side * -0.24]);
    }
    openJaw(0.42, 0.92);
  } else if (bossType === 'enforcerPredator') {
    // Bio-masque judiciaire chromé à croix de visée de l'Exécuteur (Bad Blood 1993)
    sphere('enforcer-council-dome', [0, 0.32, -0.06], [0.72, 0.76, 0.78], 0.96);
    add('enforcer-cross-h', new THREE.BoxGeometry(0.56, 0.11, 0.12), [0, 0.28, 0.64], [1, 1, 1], [0, 0, 0], 0.88);
    add('enforcer-cross-v', new THREE.BoxGeometry(0.11, 0.5, 0.12), [0, 0.34, 0.64], [1, 1, 1], [0, 0, 0], 0.88);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.26, 0.58], [0.15, 0.11, 0.13], 0.05, 8);
    }
    mandibles(0.5);
    openJaw(0.46, 0.6);
  } else if (bossType === 'bigMamaPredator') {
    // Bio-masque royal blanc à crête d'os de la Matriarche Big Mama (1993)
    sphere('bigmama-matriarch-dome', [0, 0.34, -0.06], [0.74, 0.78, 0.8], 0.96);
    add('bigmama-bone-crest', new THREE.BoxGeometry(0.24, 0.72, 0.46), [0, 0.78, 0.24], [1, 1, 1], [0, 0, 0], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.26, 0.6], [0.15, 0.11, 0.13], 0.05, 8);
    }
    mandibles(0.52);
    openJaw(0.48, 0.62);
  } else if (bossType === 'xenoRavager') {
    // Crâne crêté dentelé à faux-lames du Xénomorphe Ravager (Extinction)
    sphere('ravager-cranium', [0, 0.18, 0.1], [0.56, 0.5, 0.96], 0.94);
    add('ravager-serrated-crest', new THREE.BoxGeometry(1.62, 0.78, 1.28), [0, 0.82, -0.42], [1, 1, 1], [-0.34, 0, 0], 0.92);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.24, 0.2, 0.64], [0.12, 0.09, 0.12], 0.04, 8);
      cone('ravager-crest-blade', [side * 0.62, 1.18, -0.78], 0.11, 0.62, [-0.55, 0, side * -0.26]);
    }
    openJaw(0.42, 0.9);
  } else if (bossType === 'monicaRedQueen') {
    // Couronne cramoisie mutagène de Monica — Reine Rouge de LV-895 (Katanga)
    sphere('monica-queen-cranium', [0, 0.18, 0.14], [0.6, 0.54, 1.02], 0.94);
    add('monica-crimson-crown', new THREE.BoxGeometry(1.92, 0.96, 1.48), [0, 0.94, -0.52], [1, 1, 1], [-0.36, 0, 0], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.26, 0.22, 0.68], [0.13, 0.1, 0.12], 0.04, 8);
      cone('monica-crown-horn', [side * 0.74, 1.32, -0.9], 0.13, 0.72, [-0.58, 0, side * -0.28]);
    }
    openJaw(0.46, 0.94);
  } else if (bossType === 'xenoPraetorian') {
    // Crête royale cannelée pare-balles du Prétorien (AVP 2010)
    sphere('praetorian-cranium', [0, 0.18, 0.12], [0.6, 0.54, 1.0], 0.94);
    add('praetorian-ribbed-crest', new THREE.BoxGeometry(1.85, 0.92, 1.42), [0, 0.9, -0.48], [1, 1, 1], [-0.34, 0, 0], 0.92);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.25, 0.2, 0.66], [0.12, 0.09, 0.12], 0.04, 8);
      cone('praetorian-crest-rib', [side * 0.72, 1.26, -0.84], 0.12, 0.66, [-0.52, 0, side * -0.24]);
    }
    openJaw(0.44, 0.92);
  } else if (bossType === 'gargantuaWarlord') {
    // Bio-masque titanesque à défenses du Seigneur de Guerre Gargantua
    sphere('gargantua-warlord-dome', [0, 0.34, -0.06], [0.78, 0.8, 0.82], 0.96);
    add('gargantua-war-crest', new THREE.BoxGeometry(0.28, 0.74, 0.48), [0, 0.82, 0.2], [1, 1, 1], [0, 0, 0], 0.88);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.3, 0.28, 0.62], [0.16, 0.12, 0.14], 0.05, 8);
      cone('gargantua-war-tusk', [side * 0.52, -0.14, 0.78], 0.13, 0.78, [0.52, 0, side * -0.38]);
    }
    mandibles(0.56);
    openJaw(0.5, 0.64);
  } else if (bossType === 'trilobiteBehemoth') {
    // Couronne céphalopode à crochets du Trilobite Adulte (Prometheus 2012)
    sphere('trilobite-mantle-dome', [0, 0.24, -0.08], [0.76, 0.78, 0.88], 0.94);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.22, 0.62], [0.15, 0.11, 0.14], 0.04, 8);
      cone('trilobite-maw-hook', [side * 0.54, -0.1, 0.72], 0.13, 0.72, [0.46, 0, side * -0.35]);
    }
    for (let t = 0; t < 4; t += 1) {
      const a = (t / 4) * Math.PI * 2 + 0.4;
      cone('trilobite-tentacle-root', [Math.cos(a) * 0.62, -0.45, Math.sin(a) * 0.56], 0.12, 0.66, [Math.PI, 0, Math.cos(a) * 0.3]);
    }
    openJaw(0.52, 0.68);
  } else if (bossType === 'hishAncient') {
    // Masque d'os archaïque à cornes du Guerrier Hish-qu-Ten Ancient (Forever Midnight)
    sphere('hish-ancient-cranium', [0, 0.3, -0.08], [0.72, 0.74, 0.78], 0.96);
    add('hish-kill-gland-crest', new THREE.BoxGeometry(0.24, 0.68, 0.42), [0, 0.76, 0.22], [1, 1, 1], [0, 0, 0], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.28, 0.26, 0.6], [0.15, 0.11, 0.13], 0.05, 8);
      cone('hish-archaic-horn', [side * 0.56, 0.86, 0.14], 0.13, 0.78, [0.18, 0, side * -0.42]);
    }
    mandibles(0.52);
    openJaw(0.48, 0.62);
  } else if (bossType === 'xenoRedKing') {
    // Couronne royale écarlate à pointes du Roi Xénomorphe Rouge (Charon 1993)
    sphere('redking-cranium', [0, 0.2, 0.14], [0.64, 0.56, 1.04], 0.94);
    add('redking-crimson-crown', new THREE.BoxGeometry(1.96, 0.98, 1.48), [0, 0.96, -0.52], [1, 1, 1], [-0.36, 0, 0], 0.9);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.26, 0.22, 0.68], [0.13, 0.1, 0.12], 0.04, 8);
      cone('redking-crown-spike', [side * 0.78, 1.36, -0.92], 0.14, 0.76, [-0.54, 0, side * -0.28]);
    }
    openJaw(0.48, 0.94);
  } else if (bossType === 'neomorphAlpha') {
    // Crâne albinos translucide effilé du Néomorphe Adulte (Alien: Covenant 2017)
    sphere('neomorph-albino-cranium', [0, 0.22, 0.06], [0.52, 0.54, 1.08], 0.98);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.22, 0.2, 0.68], [0.12, 0.09, 0.11], 0.04, 8);
    }
    for (let s = 0; s < 3; s += 1) {
      cone('neomorph-cranial-spine', [0, 0.72 - s * 0.14, -0.45 - s * 0.28], 0.09, 0.56, [-0.62, 0, 0]);
    }
    openJaw(0.4, 0.88);
  } else if (bossType === 'kalisk') {
    add('adaptive-carapace-fragment', new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.67),
      [0, 0.08, -0.12], [0.95, 0.8, 0.82], [0.2, 0, 0]);
    for (let rib = -2; rib <= 2; rib++) tube('carapace-segment', [[rib * 0.27, -0.3, 0.51], [rib * 0.31, 0.42, 0.55],
      [rib * 0.24, 0.8, -0.06]], 0.055, 0.8, 5);
    sphere('exposed-core-socket', [0, 0.06, 0.67], [0.3, 0.35, 0.06], 0.06, 8);
    for (const side of [-1, 1]) cone('carapace-edge-spine', [side * 0.72, 0.7, 0.08], 0.11, 0.6, [0, 0, side * -0.5]);
  } else {
    const reptile = bossType === 'vydrach';
    sphere('cranial-vault', [0, 0.28, -0.3], [reptile ? 0.58 : 0.75, 0.6, 0.75]);
    sphere('projecting-snout', [0, -0.03, 0.48], [reptile ? 0.32 : 0.48, 0.25, reptile ? 0.84 : 0.5], 0.95);
    for (const side of [-1, 1]) {
      sphere('orbital-cavity', [side * 0.48, 0.28, 0.18], [0.13, 0.19, 0.15], 0.04, 8);
      tube('orbital-rim', [[side * 0.36, 0.51, 0.31], [side * 0.6, 0.47, 0.2], [side * 0.58, 0.13, 0.24]], 0.075, 1, 4);
      tube('horn-core', [[side * 0.5, 0.58, -0.15], [side * 0.78, 0.88, -0.34], [side * 0.81, 1.32, -0.48]], 0.1, 0.88, 5);
    }
    openJaw(reptile ? 0.34 : 0.48, reptile ? 1.0 : 0.67);
    if (bossType === 'rhynth') cone('frontal-rhynth-horn', [0, 0.55, 0.63], 0.17, 0.85, [0.36, 0, 0]);
    if (bossType === 'megafauna') for (const side of [-1, 1]) cone('goliath-brow-horn', [side * 0.3, 0.67, 0.31], 0.12, 0.67, [0.2, 0, side * -0.3]);
    if (reptile) for (let crest = 0; crest < 3; crest++) cone('vydrach-crest-spine', [0, 0.91, -0.1 - crest * 0.28], 0.075, 0.44);
  }
  const geometry = mergeGeometries(parts, false); parts.forEach(part => part.dispose());
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new THREE.Vector3());
  const center = geometry.boundingBox.getCenter(new THREE.Vector3());
  const fit = Math.min(2.65 / size.x, 2.8 / size.y, 2.75 / size.z);
  geometry.translate(-center.x, -center.y, -center.z); geometry.scale(fit, fit, fit);
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  geometry.userData = { sourceBossType: bossType, modelStatus: 'procedural_trophy_interpretation',
    artifactStatus: bossType === 'kalisk' ? 'carapace_study' : 'cranial_study', fidelityVerified: false,
    displayScale: 'normalized_study', features: [...new Set(features)] };
  return geometry;
}
