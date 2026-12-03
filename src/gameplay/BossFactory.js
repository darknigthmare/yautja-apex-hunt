import { MegafaunaBoss } from '../MegafaunaBoss.js';
import { BadBloodRival } from '../entities/BadBloodRival.js';
import { PredalienBoss } from '../entities/PredalienBoss.js';
import { SuperPredatorBoss } from '../entities/SuperPredatorBoss.js';
import { FeralPredatorBoss } from '../entities/FeralPredatorBoss.js';
import { WolfCleanerBoss } from '../entities/WolfCleanerBoss.js';
import { KaliskBoss } from '../entities/KaliskBoss.js';
import { UpgradePredatorBoss } from '../entities/UpgradePredatorBoss.js';
import { CityHunterBoss } from '../entities/CityHunterBoss.js';
import { GridAlienBoss } from '../entities/GridAlienBoss.js';
import { JungleHunterBoss } from '../entities/JungleHunterBoss.js';
import { XenomorphQueen } from '../entities/XenomorphQueen.js';
import { VydrachBoss } from '../entities/VydrachBoss.js';
import { RhynthBoss } from '../entities/RhynthBoss.js';
import { XenomorphKingBoss } from '../entities/XenomorphKingBoss.js';
import { EngineerBoss } from '../entities/EngineerBoss.js';
import { NewbornBoss } from '../entities/NewbornBoss.js';
import { FalconerBoss } from '../entities/FalconerBoss.js';
import { RunnerDragonBoss } from '../entities/RunnerDragonBoss.js';
import { TrackerBoss } from '../entities/TrackerBoss.js';
import { BigChapBoss } from '../entities/BigChapBoss.js';
import { DeaconBoss } from '../entities/DeaconBoss.js';
import { OffspringBoss } from '../entities/OffspringBoss.js';
import { RedQueenBoss } from '../entities/RedQueenBoss.js';
import { QueenMotherBoss } from '../entities/QueenMotherBoss.js';
import { DachandeBoss } from '../entities/DachandeBoss.js';
import { Specimen6Boss } from '../entities/Specimen6Boss.js';
import { ScarfaceBoss } from '../entities/ScarfaceBoss.js';
import { WarlordGrendelBoss } from '../entities/WarlordGrendelBoss.js';
import { AhabElderBoss } from '../entities/AhabElderBoss.js';
import { KaailAlphaBoss } from '../entities/KaailAlphaBoss.js';
import { CleopatraBoss } from '../entities/CleopatraBoss.js';
import { ScarPredatorBoss } from '../entities/ScarPredatorBoss.js';
import { PalatineGuardBoss } from '../entities/PalatineGuardBoss.js';
import { EnforcerPredatorBoss } from '../entities/EnforcerPredatorBoss.js';
import { BigMamaBoss } from '../entities/BigMamaBoss.js';
import { RavagerXenomorphBoss } from '../entities/RavagerXenomorphBoss.js';
import { MonicaQueenBoss } from '../entities/MonicaQueenBoss.js';
import { PraetorianRoyalBoss } from '../entities/PraetorianRoyalBoss.js';
import { GargantuaWarlordBoss } from '../entities/GargantuaWarlordBoss.js';
import { TrilobiteBehemothBoss } from '../entities/TrilobiteBehemothBoss.js';
import { HishAncientBoss } from '../entities/HishAncientBoss.js';
import { RedKingBoss } from '../entities/RedKingBoss.js';
import { NeomorphAlphaBoss } from '../entities/NeomorphAlphaBoss.js';
import { captureBaseMaterials, overrideMaterials } from '../utils/materialState.js';
import {
  applyBossVisualDetail,
  disposeBossVisualDetail,
  syncBossVisualDetail,
  finishBossSurfaces,
} from './BossVisualDetail.js';

export const BOSS_CONSTRUCTORS = Object.freeze({
  megafauna: MegafaunaBoss,
  xenoQueen: XenomorphQueen,
  badBlood: BadBloodRival,
  predalien: PredalienBoss,
  superPredator: SuperPredatorBoss,
  feralPredator: FeralPredatorBoss,
  wolfCleaner: WolfCleanerBoss,
  kalisk: KaliskBoss,
  upgradePredator: UpgradePredatorBoss,
  cityHunter: CityHunterBoss,
  gridAlien: GridAlienBoss,
  jungleHunter: JungleHunterBoss,
  vydrach: VydrachBoss,
  rhynth: RhynthBoss,
  xenoKing: XenomorphKingBoss,
  engineerJuggernaut: EngineerBoss,
  newbornAuriga: NewbornBoss,
  falconerPredator: FalconerBoss,
  runnerDragon: RunnerDragonBoss,
  trackerPredator: TrackerBoss,
  bigChap: BigChapBoss,
  deaconApex: DeaconBoss,
  offspringRomulus: OffspringBoss,
  redQueenGenocide: RedQueenBoss,
  queenMotherSupreme: QueenMotherBoss,
  dachandeBrokenTusk: DachandeBoss,
  specimenSix: Specimen6Boss,
  scarfacePredator: ScarfaceBoss,
  warlordGrendel: WarlordGrendelBoss,
  ahabElder: AhabElderBoss,
  kaailAlpha: KaailAlphaBoss,
  cleopatraPredator: CleopatraBoss,
  scarPredator: ScarPredatorBoss,
  palatineGuard: PalatineGuardBoss,
  enforcerPredator: EnforcerPredatorBoss,
  bigMamaPredator: BigMamaBoss,
  xenoRavager: RavagerXenomorphBoss,
  monicaRedQueen: MonicaQueenBoss,
  xenoPraetorian: PraetorianRoyalBoss,
  gargantuaWarlord: GargantuaWarlordBoss,
  trilobiteBehemoth: TrilobiteBehemothBoss,
  hishAncient: HishAncientBoss,
  xenoRedKing: RedKingBoss,
  neomorphAlpha: NeomorphAlphaBoss,
});

const DEFAULT_COLLIDER_RADII = Object.freeze({
  megafauna: 6.5,
  xenoQueen: 6.5,
  badBlood: 4.5,
  predalien: 6.5,
  superPredator: 5.5,
  feralPredator: 4.8,
  wolfCleaner: 5.15,
  kalisk: 7.4,
  upgradePredator: 6.4,
  cityHunter: 5.1,
  gridAlien: 5.8,
  jungleHunter: 5.2,
  vydrach: 8.5,
  rhynth: 7.8,
  xenoKing: 8.0,
  engineerJuggernaut: 5.8,
  newbornAuriga: 5.6,
  falconerPredator: 5.1,
  runnerDragon: 4.9,
  trackerPredator: 5.3,
  bigChap: 5.0,
  deaconApex: 5.1,
  offspringRomulus: 5.2,
  redQueenGenocide: 6.2,
  queenMotherSupreme: 6.8,
  dachandeBrokenTusk: 5.1,
  specimenSix: 5.0,
  scarfacePredator: 5.1,
  warlordGrendel: 5.8,
  ahabElder: 5.1,
  kaailAlpha: 5.3,
  cleopatraPredator: 5.0,
  scarPredator: 5.0,
  palatineGuard: 6.1,
  enforcerPredator: 5.2,
  bigMamaPredator: 5.3,
  xenoRavager: 5.9,
  monicaRedQueen: 6.4,
  xenoPraetorian: 6.2,
  gargantuaWarlord: 6.6,
  trilobiteBehemoth: 7.2,
  hishAncient: 5.6,
  xenoRedKing: 7.4,
  neomorphAlpha: 5.4,
});

function normalizeBossInterface(boss, bossType) {
  // Les quatre boss historiques ne possèdent pas encore tous les champs de la
  // nouvelle interface data-driven. Les valeurs ajoutées ici sont sans effet
  // sur leur IA existante, mais permettent au runtime d'éviter les branches.
  if (!Array.isArray(boss.projectiles)) boss.projectiles = [];
  if (typeof boss.isEnraged !== 'boolean') boss.isEnraged = false;
  if (!Number.isFinite(boss.colliderRadius)) boss.colliderRadius = DEFAULT_COLLIDER_RADII[bossType];
  if (typeof boss.setVisionMode !== 'function') boss.setVisionMode = () => {};
  return boss;
}

function installVisualDetail(boss, bossType) {
  // Certains boss récents portent déjà leur anatomie HD complète. Leur mesh
  // natif devient alors l'interface visualDetail commune : aucune fondation
  // générique ne doit être empilée au-dessus de cette silhouette de production.
  const usesNativeHighDetail = boss.nativeHighDetail === true;
  const visualDetail = usesNativeHighDetail
    ? (boss.visualDetail ?? boss.mesh)
    : applyBossVisualDetail(boss, bossType);
  if (!visualDetail?.isObject3D || (usesNativeHighDetail && visualDetail.userData?.nativeHighDetail !== true)) {
    throw new TypeError(`Le boss ${String(bossType)} ne fournit pas un contrat visualDetail natif valide.`);
  }
  boss.visualDetail = visualDetail;
  finishBossSurfaces(boss.mesh, bossType);

  // Les nouveaux meshes sont ajoutés après le constructeur : on capture donc
  // leur matière de référence avant toute vision thermique ou occultation.
  captureBaseMaterials(boss.mesh);
  if (boss.isCloaked === true && boss.cloakMaterial) {
    overrideMaterials(visualDetail, boss.cloakMaterial);
  }

  syncBossVisualDetail(boss, bossType);
  const stateMethods = ['takeDamage', 'breakMask', 'breakCleanerKit', 'breakHead', 'breakTail', 'exposeCore', 'syncDamageVisuals'];
  stateMethods.forEach((methodName) => {
    const originalMethod = boss[methodName];
    if (typeof originalMethod !== 'function') return;
    boss[methodName] = function syncVisualStateAfterBossMutation(...args) {
      const result = originalMethod.apply(this, args);
      syncBossVisualDetail(this, bossType);
      return result;
    };
  });

  const originalDispose = boss.dispose.bind(boss);
  boss.dispose = function disposeDetailedBoss(...args) {
    if (!usesNativeHighDetail) disposeBossVisualDetail(this);
    return originalDispose(...args);
  };
  return boss;
}

export function createBoss(scene, definition) {
  const bossType = typeof definition === 'string' ? definition : definition?.bossType;
  const BossConstructor = BOSS_CONSTRUCTORS[bossType];

  if (!BossConstructor) {
    const received = bossType == null ? 'non défini' : `« ${bossType} »`;
    throw new RangeError(
      `Type de boss ${received} inconnu. Types disponibles : ${Object.keys(BOSS_CONSTRUCTORS).join(', ')}.`,
    );
  }

  const boss = normalizeBossInterface(new BossConstructor(scene), bossType);
  return installVisualDetail(boss, bossType);
}
