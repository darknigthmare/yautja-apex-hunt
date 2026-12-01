import { YautjaSkinsDatabase } from './data/YautjaLoreDatabase.js';
import { LORE_SOURCE_TIERS } from './data/LoreCodex.js';
import { BIOME_DEFINITIONS, HUNT_DEFINITIONS } from './data/GameConfig.js';
import {
  ARMOR_ACCENTS,
  ARMOR_PALETTES,
  DREAD_PALETTES,
  ENEMY_CATALOG,
  HUNT_BOSS_CATALOG,
  LEVEL_EVENT_CATALOG,
  MASK_VARIANTS,
  SKIN_PALETTES,
  SUPPORT_CATALOG,
  TECH_CATALOG,
  VEHICLE_CATALOG,
} from './data/YautjaContentCatalog.js';
import {
  ARMOR_FINISHES,
  DREAD_STYLES,
  HUNTER_CLASSES,
  PLAYABLE_WEAPONS,
  WARPAINT_PATTERNS,
} from './data/RuntimeEquipment.js';
import { getEquippedLoadoutItemIds } from './gameplay/HuntLoadoutSystem.js';
import { getEquipmentIconSvg } from './ui/EquipmentIcons.js';
import { getSkinMiniatureSvg, getCategoryIconSvg } from './ui/CanonLogosAndEmblems.js';
import { getHuntCardLogo } from './ui/CanonLogosAndEmblems.js';
import { formatWorldDistance } from './ui/distanceFormat.js';
import { setupCatalogueBrowsers } from './ui/CatalogueBrowser.js';
import { ShipNavigationView } from './ui/ShipNavigationView.js';
import { ShipConsoleView } from './ui/ShipConsoleView.js';
import {
  MEDIA_COVERAGE_CATALOG,
  MEDIA_PROVENANCE_TIERS,
  MEDIA_RELEASE_STATUSES,
} from './data/MediaCoverageCatalog.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const RUNTIME_STATUS_LABELS = Object.freeze({
  playable: 'JOUABLE',
  encounter: 'RENCONTRE 3D',
  customization: 'PERSONNALISATION',
  gallery: 'GALERIE 3D',
  archive: 'ARCHIVE',
  partial: 'COUVERT EN PARTIE',
});


function normalizeMeter(value, maxValue) {
  const max = Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 1;
  const current = Number.isFinite(value) ? clamp(value, 0, max) : 0;

  return {
    current,
    max,
    percent: Math.round((current / max) * 100),
  };
}

export class HUDManager {
  constructor() {
    this.hudContainer = document.getElementById('hud-container');
    this.visionOverlay = document.getElementById('vision-overlay');
    this.visionModeDisplay = document.getElementById('vision-mode-display');
    this.honorRankDisplay = document.getElementById('honor-rank-display');
    this.honorScoreDisplay = document.getElementById('honor-score-display');
    this.targetScannedName = document.getElementById('target-scanned-name');

    this.hpBar = document.getElementById('hp-bar');
    this.hpVal = document.getElementById('hp-val');
    this.energyBar = document.getElementById('energy-bar');
    this.energyVal = document.getElementById('energy-val');
    this.staminaBar = document.getElementById('stamina-bar');
    this.staminaVal = document.getElementById('stamina-val');
    
    this.cloakCard = document.getElementById('cloak-status-card');
    this.cloakText = document.getElementById('cloak-state-text');
    this.touchCloakButton = document.getElementById('btn-touch-hunt-cloak');
    this.canopyBadge = document.getElementById('canopy-badge');
    this.acidBadge = document.getElementById('acid-badge');
    this.gadgetStates = {
      shield: document.getElementById('gadget-shield-state'),
      drone: document.getElementById('gadget-drone-state'),
      shuriken: document.getElementById('gadget-shuriken-state'),
      decoy: document.getElementById('gadget-decoy-state'),
      roar: document.getElementById('gadget-roar-state'),
    };

    this.qteOverlay = document.getElementById('qte-overlay');

    this.bossDisplayName = document.getElementById('boss-display-name');
    this.bossHpBar = document.getElementById('boss-hp-bar');
    this.bossCard = this.bossDisplayName?.closest?.('.boss-card')
      ?? this.bossDisplayName?.parentElement ?? null;
    this.part1Label = document.getElementById('part-1-label');
    this.part2Label = document.getElementById('part-2-label');
    this.hornStatus = document.getElementById('horn-status');
    this.tailStatus = document.getElementById('tail-status');
    this.directiveHud = document.getElementById('directive-hud');
    this.directiveHudTitle = document.getElementById('directive-hud-title');
    this.directiveHudProgress = document.getElementById('directive-hud-progress');
    this.directiveHudObjective = document.getElementById('directive-hud-objective');
    this.levelEventHud = document.getElementById('level-event-hud');
    this.levelEventHudTitle = document.getElementById('level-event-hud-title');
    this.levelEventHudTimer = document.getElementById('level-event-hud-timer');
    this.levelEventHudObjective = document.getElementById('level-event-hud-objective');

    this.triLaser = document.getElementById('tri-laser-container');
    this.lockonBracket = document.getElementById('lockon-bracket');
    this.lockonDistance = document.getElementById('lockon-distance');
    this.weakpointTag = document.getElementById('weakpoint-tag');

    this.actionPrompt = document.getElementById('action-prompt');
    this.actionPromptText = document.getElementById('action-prompt-text');
    this.logBanner = document.getElementById('log-banner');
    this.logTimeoutId = null;

    this.weaponSelector = document.getElementById('weapon-selector');
    this.skinGrid = document.getElementById('skin-catalog-grid');
    this.appearanceControls = {
      maskId: document.getElementById('custom-mask'),
      skinColorId: document.getElementById('custom-skin-color'),
      dreadColorId: document.getElementById('custom-dread-color'),
      armorColorId: document.getElementById('custom-armor-color'),
      armorAccentColorId: document.getElementById('custom-armor-accent'),
      hunterClassId: document.getElementById('custom-hunter-class'),
      dreadStyleId: document.getElementById('custom-dread-style'),
      armorFinishId: document.getElementById('custom-armor-finish'),
      warpaintId: document.getElementById('custom-warpaint'),
    };
    this.contentGrids = {
      technology: document.getElementById('technology-catalog-grid'),
      vehicles: document.getElementById('vehicle-catalog-grid'),
      enemies: document.getElementById('enemy-catalog-grid'),
      events: document.getElementById('event-catalog-grid'),
      bosses: document.getElementById('boss-catalog-grid'),
      support: document.getElementById('support-catalog-grid'),
      media: document.getElementById('media-coverage-grid'),
    };

    // The HUD is refreshed from the render loop. Keep a per-node value cache so
    // unchanged text, classes and ARIA states do not trigger DOM mutations at 60 FPS.
    this.renderCache = new WeakMap();

    this.hpMeter = this.configureMeter(this.hpBar, 'Santé Yautja');
    this.energyMeter = this.configureMeter(this.energyBar, 'Énergie plasma');
    this.staminaMeter = this.configureMeter(this.staminaBar, 'Endurance');
    this.bossHpMeter = this.configureMeter(this.bossHpBar, 'Santé de la cible');

    this.setAttribute(this.targetScannedName, 'aria-live', 'polite');
    this.setAttribute(this.targetScannedName, 'aria-atomic', 'true');
    this.setAttribute(this.cloakCard, 'role', 'status');
    this.setAttribute(this.cloakCard, 'aria-live', 'polite');
    this.setAttribute(this.cloakCard, 'aria-atomic', 'true');
    this.setAttribute(this.actionPrompt, 'role', 'status');
    this.setAttribute(this.actionPrompt, 'aria-live', 'polite');
    this.setAttribute(this.actionPrompt, 'aria-atomic', 'true');
    this.setAttribute(this.logBanner, 'role', 'status');
    this.setAttribute(this.logBanner, 'aria-live', 'polite');
    this.setAttribute(this.logBanner, 'aria-atomic', 'true');
    this.setAttribute(this.triLaser, 'aria-hidden', 'true');
    this.setAttribute(this.lockonBracket, 'aria-hidden', 'true');

    this.renderMissingHuntCards();
    this.renderGadgetIcons();
    this.renderWeaponSelector();
    this.weaponSlots = document.querySelectorAll('.weapon-slot');
    this.weaponSlots.forEach((slot) => {
      this.setAttribute(slot, 'aria-pressed', 'false');
    });

    this.renderSkinCatalog();
    this.renderAppearanceCatalog();
    this.renderExpandedContentCatalog();
    this.renderMediaCoverageCatalog();
    this.updateContentCatalogCounts();
    this.catalogueBrowsers = setupCatalogueBrowsers(document);
    this.shipNavigationView = new ShipNavigationView({ root: document.getElementById('ship-navigation-dialog'), onAction: action => this.shipInterfaceActionHandler?.(action) });
    this.shipConsoleView = new ShipConsoleView({ root: document.getElementById('ship-console-dialog'), onAction: action => this.shipInterfaceActionHandler?.(action) });
    this.shipZoneHUD = document.getElementById('ship-zone-hud');
    this.shipZoneLabel = document.getElementById('ship-zone-label');
    this.shipWaypointHUD = document.getElementById('ship-waypoint-hud');
    this.shipWaypointLabel = document.getElementById('ship-waypoint-label');
    this.shipWaypointDistance = document.getElementById('ship-waypoint-distance');
    this.shipWaypointHint = document.getElementById('ship-waypoint-hint');
    document.getElementById('btn-ship-navigation')?.addEventListener('click', () => this.shipInterfaceActionHandler?.({ type: 'navigation' }));
    document.getElementById('btn-ship-medicomp')?.addEventListener('click', () => this.shipInterfaceActionHandler?.({ type: 'medicomp' }));
    document.getElementById('btn-ship-waypoint-clear')?.addEventListener('click', () => this.shipInterfaceActionHandler?.({ type: 'waypoint', stationId: null }));
  }

  setShipInterfaceActionHandler(handler) { this.shipInterfaceActionHandler = typeof handler === 'function' ? handler : null; }

  showShipNavigation(context) {
    this.shipConsoleView?.close();
    return this.shipNavigationView?.show(context) ?? false;
  }

  showShipConsole(context) {
    this.shipNavigationView?.close();
    return this.shipConsoleView?.show(context) ?? false;
  }

  hideShipInterfaces(options = {}) {
    this.shipNavigationView?.close(options); this.shipConsoleView?.close(options);
  }

  isShipInterfaceOpen() { return Boolean(this.shipNavigationView?.isOpen || this.shipConsoleView?.isOpen); }

  updateShipHUD({ hub, player, waypointStationId = null, route = null, visible = true } = {}) {
    const show = Boolean(visible && hub && player);
    this.shipZoneHUD?.classList.toggle('hidden', !show);
    this.shipConsoleView?.refresh({ player });
    this.shipNavigationView?.refresh({ player });
    if (!show) { this.shipWaypointHUD?.classList.add('hidden'); return; }
    this.updateHubZoneInfo(hub.getZoneAt?.(player.position));
    const station = waypointStationId ? hub.getStation?.(waypointStationId)
      ?? hub.getStations?.().find(item => item.id === waypointStationId) : null;
    const ready = station && route?.status === 'ready' && route.stationId === station.id && Number.isFinite(route.distanceUnits);
    this.shipWaypointHUD?.classList.toggle('hidden', !station);
    if (station) {
      this.setText(this.shipWaypointLabel, station.label);
      this.setText(this.shipWaypointDistance, ready ? formatWorldDistance(route.distanceUnits, { fractionDigits: 1 }) : 'Trajet indisponible');
      this.setText(this.shipWaypointHint, ready ? route.distanceUnits <= (station.interactionRadius ?? 4.5)
        ? 'POSTE À PORTÉE · INTERAGIR [E / A]' : 'SUIVRE LE REPÈRE DANS LES COURSIVES' : 'OUVREZ LE PLAN POUR CHOISIR UN AUTRE POSTE');
    }
  }

  commit(element, key, value, mutate) {
    if (!element) return false;
    let values = this.renderCache.get(element);
    if (!values) {
      values = Object.create(null);
      this.renderCache.set(element, values);
    }
    if (values[key] === value) return false;
    mutate();
    values[key] = value;
    return true;
  }

  setText(element, value) {
    const text = String(value);
    return this.commit(element, 'text', text, () => { element.textContent = text; });
  }

  setAttribute(element, name, value) {
    const text = String(value);
    return this.commit(element, `attr:${name}`, text, () => { element.setAttribute(name, text); });
  }

  setClassState(element, className, enabled) {
    return this.commit(element, `class:${className}`, enabled, () => {
      element.classList.toggle(className, enabled);
    });
  }

  setStyle(element, property, value) {
    return this.commit(element, `style:${property}`, value, () => {
      element.style[property] = value;
    });
  }

  configureMeter(fillElement, label) {
    const meter = fillElement?.parentElement;
    if (!meter) return null;
    this.setAttribute(meter, 'role', 'progressbar');
    this.setAttribute(meter, 'aria-label', label);
    this.setAttribute(meter, 'aria-valuemin', '0');
    this.setAttribute(fillElement, 'aria-hidden', 'true');
    return meter;
  }

  updateMeter(fillElement, outputElement, meterElement, value, maxValue) {
    const meter = normalizeMeter(value, maxValue);
    const currentText = String(Math.ceil(meter.current));
    const maxText = String(Math.ceil(meter.max));
    const valueText = `${currentText} / ${maxText}`;

    this.setStyle(fillElement, 'width', `${meter.percent}%`);
    this.setText(outputElement, valueText);
    this.setAttribute(meterElement, 'aria-valuemax', maxText);
    this.setAttribute(meterElement, 'aria-valuenow', currentText);
    this.setAttribute(meterElement, 'aria-valuetext', valueText);
  }

  renderWeaponSelector() {
    if (!this.weaponSelector) return;
    const buttons = PLAYABLE_WEAPONS.map((weapon) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'weapon-slot';
      slot.id = `wep-${weapon.slot}`;
      slot.dataset.wep = String(weapon.slot);
      slot.dataset.weaponId = weapon.id;
      slot.title = `${weapon.name} · touche ${weapon.keyLabel ?? weapon.slot}`;
      slot.setAttribute('aria-label', `${weapon.name} · touche ${weapon.keyLabel ?? weapon.slot}`);

      const icon = document.createElement('span');
      icon.className = 'wep-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = getEquipmentIconSvg(weapon.id);

      const number = document.createElement('span');
      number.className = 'wep-num';
      number.textContent = `[${weapon.keyLabel ?? weapon.slot}]`;
      const name = document.createElement('span');
      name.className = 'wep-name';
      name.textContent = weapon.shortName;
      const variantTag = document.createElement('span');
      variantTag.className = 'wep-variant';
      variantTag.hidden = true;
      slot.append(icon, number, name, variantTag);
      return slot;
    });
    this.weaponSelector.replaceChildren(...buttons);
  }

  syncWeaponVariantLabels(player) {
    if (!this.weaponSlots) return 0;
    let activeCount = 0;
    this.weaponSlots.forEach((slot) => {
      const weaponId = slot.dataset?.weaponId;
      const weapon = PLAYABLE_WEAPONS.find((entry) => entry.id === weaponId);
      if (!weapon) return;
      const profile = player?.getWeaponRuntimeProfile?.(weaponId) ?? null;
      const hasVariant = Boolean(profile?.variantId && profile?.variantName);
      if (hasVariant) activeCount += 1;
      const displayTitle = hasVariant
        ? `${profile.variantName} (${weapon.name}) · touche ${weapon.keyLabel ?? weapon.slot}`
        : `${weapon.name} · touche ${weapon.keyLabel ?? weapon.slot}`;
      this.setAttribute(slot, 'title', displayTitle);
      this.setAttribute(slot, 'aria-label', displayTitle);
      this.setAttribute(slot, 'data-variant-id', hasVariant ? profile.variantId : '');
      this.setAttribute(slot, 'data-variant-name', hasVariant ? profile.variantName : '');
      this.setClassState(slot, 'has-weapon-variant', hasVariant);
      const variantEl = slot.querySelector?.('.wep-variant');
      if (variantEl) {
        const shortVariant = hasVariant
          ? profile.variantName.split(/[—(]/)[0].trim().slice(0, 26)
          : '';
        this.setText(variantEl, shortVariant);
        variantEl.hidden = !hasVariant;
      }
    });
    return activeCount;
  }

  renderGadgetIcons() {
    const ids = { shield: 'wrist_shield', drone: 'scout_drone', shuriken: 'shuriken', decoy: 'apex_decoy', roar: 'victory_roar' };
    document.querySelectorAll('#gadget-rack [data-gadget]').forEach(button => {
      const label = button.querySelector('span');
      if (!label || label.querySelector('.gadget-icon')) return;
      const icon = document.createElement('span');
      icon.className = 'gadget-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = getEquipmentIconSvg(ids[button.dataset.gadget], 16);
      label.prepend(icon);
    });
  }

  renderMissingHuntCards() {
    const grid = document.querySelector('.mission-cards-container');
    if (!grid) return;
    const existing = new Set([...grid.querySelectorAll('[data-hunt]')].map(button => button.dataset.hunt));
    let count = grid.querySelectorAll('.mission-card').length;
    for (const hunt of Object.values(HUNT_DEFINITIONS)) {
      if (existing.has(hunt.id)) continue;
      const card = document.createElement('article');
      card.className = 'mission-card';
      // The missing declared hunts are the three original colossal challenges.
      // Do not invent precise physical metre values for their game geometry.
      card.dataset.scale = 'geant';
      const media = document.createElement('div');
      media.className = 'mission-card-media';
      media.setAttribute('aria-hidden', 'true');
      media.innerHTML = getHuntCardLogo(hunt.id, 85);
      const header = document.createElement('div');
      header.className = 'mission-card-header-info';
      const meta = document.createElement('div');
      meta.className = 'mission-card-meta';
      const provenance = document.createElement('span');
      provenance.className = 'threat-badge';
      provenance.textContent = hunt.sourceTier === 'ORIGINAL' ? 'ÉPREUVE ORIGINALE' : 'CONTRAT DU CLAN';
      const sector = document.createElement('span');
      sector.className = 'sector-badge';
      sector.textContent = BIOME_DEFINITIONS[hunt.recommendedBiome]?.name ?? 'Secteur recommandé';
      meta.append(provenance, sector);
      const title = document.createElement('h3');
      title.textContent = `${++count}. ${hunt.name.toLocaleUpperCase('fr')}`;
      header.append(meta, title);
      const description = document.createElement('p');
      description.textContent = hunt.objective;
      const specs = document.createElement('div');
      specs.className = 'mission-card-specs';
      const size = document.createElement('span');
      size.className = 'spec-tag scale-tag scale-geant';
      size.textContent = 'PROIE COLOSSALE';
      const reward = document.createElement('span');
      reward.className = 'spec-tag reward-tag';
      reward.textContent = `+${Number(hunt.reward).toLocaleString('fr')} PTS`;
      specs.append(size, reward);
      const launch = document.createElement('button');
      launch.className = 'btn-launch-hunt';
      launch.type = 'button';
      launch.dataset.hunt = hunt.id;
      launch.textContent = 'PRÉPARER LA CHASSE';
      launch.setAttribute('aria-label', `Préparer la chasse : ${hunt.name}`);
      card.append(media, header, description, specs, launch);
      grid.append(card);
    }
  }

  setActiveLoadout(loadout) {
    const equippedIds = new Set(getEquippedLoadoutItemIds(loadout));
    this.activeLoadoutItemIds = equippedIds;
    this.weaponSlots?.forEach((slot) => {
      const equipped = equippedIds.has(slot.dataset.weaponId);
      slot.hidden = !equipped;
      slot.disabled = !equipped;
      this.setAttribute(slot, 'aria-hidden', String(!equipped));
      this.setAttribute(slot, 'aria-disabled', String(!equipped));
    });

    document.querySelectorAll('[data-loadout-id]').forEach((control) => {
      const itemId = control.dataset.loadoutId;
      const equipped = itemId === 'victory_roar' || equippedIds.has(itemId);
      control.hidden = !equipped;
      control.disabled = !equipped;
      this.setAttribute(control, 'aria-hidden', String(!equipped));
      this.setAttribute(control, 'aria-disabled', String(!equipped));
    });

    const weaponCount = [...this.weaponSlots ?? []].filter((slot) => !slot.hidden).length;
    this.setAttribute(
      this.weaponSelector,
      'aria-label',
      `Arsenal embarqué : ${weaponCount} armes disponibles`,
    );
    return equippedIds;
  }

  fillSelect(select, entries) {
    if (!select) return;
    const options = entries.map((entry) => {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = entry.name;
      return option;
    });
    select.replaceChildren(...options);
  }

  renderAppearanceCatalog() {
    this.fillSelect(this.appearanceControls.maskId, MASK_VARIANTS);
    this.fillSelect(this.appearanceControls.skinColorId, SKIN_PALETTES);
    this.fillSelect(this.appearanceControls.dreadColorId, DREAD_PALETTES);
    this.fillSelect(this.appearanceControls.armorColorId, ARMOR_PALETTES);
    this.fillSelect(this.appearanceControls.armorAccentColorId, ARMOR_ACCENTS);
    this.fillSelect(this.appearanceControls.hunterClassId, HUNTER_CLASSES);
    this.fillSelect(this.appearanceControls.dreadStyleId, DREAD_STYLES);
    this.fillSelect(this.appearanceControls.armorFinishId, ARMOR_FINISHES);
    this.fillSelect(this.appearanceControls.warpaintId, WARPAINT_PATTERNS);
  }

  syncCustomization(customization = {}) {
    Object.entries(this.appearanceControls).forEach(([key, select]) => {
      if (select && typeof customization[key] === 'string') select.value = customization[key];
    });
  }

  renderContentGrid(container, entries) {
    if (!container) return;
    const cards = entries.map((entry) => {
      const tier = LORE_SOURCE_TIERS[entry.sourceTier] ?? LORE_SOURCE_TIERS.ORIGINAL;
      const card = document.createElement('article');
      card.className = 'content-catalog-card';
      card.dataset.contentId = entry.id;
      card.style.setProperty('--lore-tier-color', tier.color);

      const header = document.createElement('div');
      header.className = 'content-card-header';
      const title = document.createElement('h4');
      title.textContent = entry.name;
      const badge = document.createElement('span');
      badge.className = 'codex-tier';
      badge.textContent = tier.shortLabel;
      badge.title = tier.label;
      const runtimeBadge = document.createElement('span');
      runtimeBadge.className = `runtime-status runtime-status-${entry.runtimeStatus ?? 'archive'}`;
      runtimeBadge.textContent = RUNTIME_STATUS_LABELS[entry.runtimeStatus] ?? RUNTIME_STATUS_LABELS.archive;
      runtimeBadge.title = 'Disponibilité actuelle dans Apex Hunt';
      const badges = document.createElement('div');
      badges.className = 'content-card-badges';
      badges.append(badge, runtimeBadge);
      header.append(title, badges);

      const description = document.createElement('p');
      description.textContent = entry.description;
      const gameplay = document.createElement('small');
      gameplay.textContent = entry.gameplay ?? entry.role ?? 'Répertorié dans les archives de chasse.';
      card.append(header, description, gameplay);
      return card;
    });
    container.replaceChildren(...cards);
  }

  renderExpandedContentCatalog() {
    this.renderContentGrid(this.contentGrids.technology, TECH_CATALOG);
    this.renderContentGrid(this.contentGrids.vehicles, VEHICLE_CATALOG);
    this.renderContentGrid(this.contentGrids.enemies, ENEMY_CATALOG);
    this.renderContentGrid(this.contentGrids.events, LEVEL_EVENT_CATALOG);
    this.renderContentGrid(this.contentGrids.bosses, HUNT_BOSS_CATALOG);
    this.renderContentGrid(this.contentGrids.support, SUPPORT_CATALOG);
  }

  getSafeSourceUrl(sourceUrl) {
    try {
      const parsed = new URL(sourceUrl, globalThis.location?.href);
      return parsed.protocol === 'https:' ? parsed.href : null;
    } catch {
      return null;
    }
  }

  renderMediaCoverageCatalog() {
    const container = this.contentGrids.media;
    if (!container) return;

    const cards = MEDIA_COVERAGE_CATALOG.map((entry) => {
      const tier = MEDIA_PROVENANCE_TIERS[entry.provenanceTier]
        ?? MEDIA_PROVENANCE_TIERS.PRODUCTION_ARCHIVE;
      const card = document.createElement('article');
      card.className = 'content-catalog-card media-coverage-card';
      card.dataset.contentId = entry.id;
      card.dataset.mediaStatus = entry.status;
      card.style.setProperty('--lore-tier-color', tier.color);

      const header = document.createElement('div');
      header.className = 'content-card-header';
      const heading = document.createElement('div');
      const title = document.createElement('h4');
      title.textContent = entry.title;
      const meta = document.createElement('span');
      meta.className = 'media-coverage-meta';
      meta.textContent = `${entry.year} · ${entry.medium}`;
      heading.append(title, meta);

      const badges = document.createElement('div');
      badges.className = 'content-card-badges';
      const provenanceBadge = document.createElement('span');
      provenanceBadge.className = 'codex-tier';
      provenanceBadge.textContent = tier.shortLabel;
      provenanceBadge.title = tier.label;
      const releaseBadge = document.createElement('span');
      releaseBadge.className = `media-release-status media-release-status-${entry.status.toLowerCase()}`;
      releaseBadge.textContent = MEDIA_RELEASE_STATUSES[entry.status] ?? entry.status;
      releaseBadge.title = 'Statut de publication de l’œuvre';
      const runtimeBadge = document.createElement('span');
      runtimeBadge.className = `runtime-status runtime-status-${entry.gameCoverage.runtimeStatus}`;
      runtimeBadge.textContent = RUNTIME_STATUS_LABELS[entry.gameCoverage.runtimeStatus]
        ?? RUNTIME_STATUS_LABELS.archive;
      runtimeBadge.title = 'Couverture actuelle dans Apex Hunt';
      badges.append(provenanceBadge, releaseBadge, runtimeBadge);
      header.append(heading, badges);

      const continuity = document.createElement('p');
      continuity.className = 'media-coverage-continuity';
      continuity.textContent = `Continuité : ${entry.continuity}`;
      const summary = document.createElement('p');
      summary.textContent = entry.gameCoverage.summary;
      const targets = document.createElement('ul');
      targets.className = 'media-coverage-targets';
      entry.coverageTargets.forEach((target) => {
        const item = document.createElement('li');
        item.textContent = `${target.type.toUpperCase()} · ${target.label}`;
        targets.appendChild(item);
      });

      const safeSourceUrl = this.getSafeSourceUrl(entry.sourceUrl);
      const source = safeSourceUrl ? document.createElement('a') : document.createElement('span');
      source.className = 'media-coverage-source';
      source.textContent = safeSourceUrl ? 'Consulter la source' : 'Source externe indisponible';
      if (safeSourceUrl) {
        source.href = safeSourceUrl;
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
      }
      card.append(header, continuity, summary, targets, source);
      return card;
    });

    container.replaceChildren(...cards);
  }

  updateContentCatalogCounts() {
    Object.values(this.contentGrids).forEach((grid) => {
      if (!grid?.id) return;
      const output = document.querySelector(`[data-count-for="${grid.id}"]`);
      if (output) output.textContent = String(grid.childElementCount);
    });

    const totalOutput = document.querySelector('[data-content-total]');
    if (totalOutput) {
      const total = Object.values(this.contentGrids)
        .reduce((count, grid) => count + (grid?.childElementCount ?? 0), 0);
      totalOutput.textContent = String(total);
    }
  }

  renderSkinCatalog() {
    if (!this.skinGrid) return;
    this.skinGrid.innerHTML = '';

    YautjaSkinsDatabase.forEach(s => {
      const tier = LORE_SOURCE_TIERS[s.sourceTier] ?? LORE_SOURCE_TIERS.ORIGINAL;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'skin-card';
      card.style.setProperty('--lore-tier-color', tier.color);
      card.setAttribute('data-skin-id', s.id);
      card.setAttribute('aria-pressed', 'false');
      card.innerHTML = `
        <div class="card-miniature-box skin-miniature">${getSkinMiniatureSvg(s)}</div>
        <div class="skin-card-header-icon" style="display:flex; align-items:center; gap:5px; margin-bottom:4px;">${getCategoryIconSvg('LOADOUT', 16)}</div>
        <div class="skin-title">${s.name}</div>
        <div class="skin-origin">${s.origin}</div>
        <div class="codex-tier skin-tier" title="${tier.label}">${tier.shortLabel}</div>
        <div class="skin-desc">${s.desc}</div>
      `;
      this.skinGrid.appendChild(card);
    });
  }

  updateVitals(player) {
    this.updateMeter(this.hpBar, this.hpVal, this.hpMeter, player.health, player.maxHealth);
    this.updateMeter(this.energyBar, this.energyVal, this.energyMeter, player.energy, player.maxEnergy);
    this.updateMeter(this.staminaBar, this.staminaVal, this.staminaMeter, player.stamina, player.maxStamina);

    this.setText(this.honorScoreDisplay, `${player.honorScore} PTS`);
    this.setText(this.honorRankDisplay, player.ranks[player.honorRankIndex]);
    this.setAttribute(this.honorRankDisplay, 'title', `${Math.round(player.lifetimeHonor ?? player.honorScore)} points d’honneur cumulés`);
    const cooldownText = (value) => value > 0 ? `RECHARGE ${value.toFixed(1)}s` : 'PRÊT';
    const shieldState = player.wristShieldIntegrity <= 0
      ? 'BRISÉ'
      : player.wristShieldActive
        ? `ACTIF · ${Math.ceil(player.wristShieldIntegrity)}%`
        : `${cooldownText(player.wristShieldCooldown ?? 0)} · ${Math.ceil(player.wristShieldIntegrity ?? 100)}%`;
    this.setText(this.gadgetStates?.shield, shieldState);
    this.setText(this.gadgetStates?.drone, player.scoutDrone ? `EN VOL · ${(player.scoutDroneTimer ?? 0).toFixed(1)}s` : cooldownText(player.scoutDroneCooldown ?? 0));
    this.setText(this.gadgetStates?.shuriken, cooldownText(player.shurikenCooldown ?? 0));
    this.setText(this.gadgetStates?.decoy, player.apexDecoy ? `ACTIF · ${(player.apexDecoyTimer ?? 0).toFixed(1)}s` : cooldownText(player.apexDecoyCooldown ?? 0));
    this.setText(this.gadgetStates?.roar, player.roarUsed ? 'CONSOMMÉ POUR CETTE CHASSE' : 'DISPONIBLE');
    this.setClassState(this.gadgetStates?.shield?.parentElement, 'active', player.wristShieldActive === true);
    this.setClassState(this.gadgetStates?.drone?.parentElement, 'active', Boolean(player.scoutDrone));
    this.setClassState(this.gadgetStates?.decoy?.parentElement, 'active', Boolean(player.apexDecoy));
    this.setAttribute(this.gadgetStates?.shield?.parentElement, 'aria-pressed', String(player.wristShieldActive === true));
    this.setAttribute(this.gadgetStates?.drone?.parentElement, 'aria-pressed', String(Boolean(player.scoutDrone)));
    this.setAttribute(this.gadgetStates?.decoy?.parentElement, 'aria-pressed', String(Boolean(player.apexDecoy)));
    this.setAttribute(this.touchCloakButton, 'aria-pressed', String(Boolean(player.isCloaked)));


    if (player.isCloaked) {
      this.setClassState(this.cloakCard, 'cloaked', true);
      this.setClassState(this.cloakCard, 'uncloaked', false);
      this.setText(this.cloakText, 'ACTIF (INVISIBILITÉ)');
    } else {
      this.setClassState(this.cloakCard, 'cloaked', false);
      this.setClassState(this.cloakCard, 'uncloaked', true);
      this.setText(this.cloakText, 'INACTIF (VISIBLE)');
    }

    this.setClassState(this.canopyBadge, 'hidden', !player.isPerched);
    this.setClassState(this.acidBadge, 'hidden', !player.isAcidCorroded);
    this.setClassState(this.qteOverlay, 'hidden', !player.inQTE);

    this.weaponSlots.forEach(slot => {
      const wepId = parseInt(slot.getAttribute('data-wep'));
      const selected = wepId === player.selectedWeapon;
      this.setClassState(slot, 'active', selected);
      this.setAttribute(slot, 'aria-pressed', String(selected));
    });
  }

  updateBossStatus(boss, huntType, isSpotted = true) {
    if (!boss) return;
    this.setTargetType(huntType);
    this.setClassState(this.bossCard, 'hidden', false);

    const definition = HUNT_DEFINITIONS[huntType] ?? HUNT_DEFINITIONS.goliath;

    if (!isSpotted) {
      this.setText(this.bossDisplayName, 'SIGNAL NON VERROUILLÉ');
      this.setText(this.targetScannedName, 'PISTAGE ACTIF — SUIVEZ LES TRACES ET BRUITS DE LA PROIE');
      this.setStyle(this.bossHpBar, 'width', '0%');
      this.setText(this.hornStatus, 'NON ANALYSÉ');
      this.setText(this.tailStatus, 'NON ANALYSÉ');
      this.setClassState(this.hornStatus, 'part-destroyed', false);
      this.setClassState(this.hornStatus, 'part-intact', false);
      this.setClassState(this.tailStatus, 'part-destroyed', false);
      this.setClassState(this.tailStatus, 'part-intact', false);
      return;
    }

    this.updateMeter(this.bossHpBar, null, this.bossHpMeter, boss.health, boss.maxHealth);
    this.setText(this.bossDisplayName, definition.name.toUpperCase());

    const renderPart = (part, labelElement, statusElement) => {
      if (!part) return;
      const [label, property, intactLabel, brokenLabel] = part;
      const raw = boss[property];
      const intact = typeof raw === 'number'
        ? raw >= (raw > 1 ? 60 : 0.6)
        : Boolean(raw);
      this.setText(labelElement, label);
      this.setText(statusElement, intact ? intactLabel : brokenLabel);
      this.setClassState(statusElement, 'part-destroyed', !intact);
      this.setClassState(statusElement, 'part-intact', intact);
    };

    renderPart(definition.hud?.part1, this.part1Label, this.hornStatus);
    renderPart(definition.hud?.part2, this.part2Label, this.tailStatus);
    this.setText(this.targetScannedName, `${definition.name.toUpperCase()} — BIOSIGNATURE VERROUILLÉE`);
  }

  updateDirectiveStatus(directive, summary) {
    const visible = Boolean(directive && directive.id !== 'standard_hunt' && summary);
    this.setClassState(this.directiveHud, 'hidden', !visible);
    if (!visible) return;

    const total = Math.max(0, Number(summary.totalObjectives) || 0);
    const completed = Math.max(0, Math.min(total, Number(summary.completedObjectives) || 0));
    const nextObjective = summary.objectives?.find(({ completed: done }) => !done);
    this.setText(this.directiveHudTitle, directive.title.toUpperCase());
    this.setText(
      this.directiveHudProgress,
      summary.isComplete ? 'DIRECTIVE ACCOMPLIE' : `${completed} / ${total} OBJECTIFS`,
    );
    this.setText(
      this.directiveHudObjective,
      summary.isComplete ? 'BONUS D’HONNEUR SÉCURISÉ' : nextObjective?.label?.toUpperCase() ?? 'TRAQUE EN COURS',
    );
  }

  updateLevelEventObjective({ label, remaining, distance, state = 'active' } = {}) {
    if (!this.levelEventHud) return false;
    const normalizedState = ['active', 'secured', 'failed'].includes(state) ? state : 'active';
    this.setClassState(this.levelEventHud, 'hidden', false);
    this.levelEventHud.dataset.state = normalizedState;
    this.setText(this.levelEventHudTitle, String(label ?? 'OBJECTIF DE SECTEUR').toUpperCase());
    if (normalizedState === 'active') {
      this.setText(this.levelEventHudTimer, `${Math.max(0, Math.ceil(Number(remaining) || 0))} S · ${formatWorldDistance(distance)}`);
      this.setText(this.levelEventHudObjective, 'REJOIGNEZ LA BALISE D’EXTRACTION AVANT LA FRAPPE');
    } else {
      this.setText(this.levelEventHudTimer, normalizedState === 'secured' ? 'EXTRACTION SÉCURISÉE' : 'FENÊTRE FERMÉE');
      this.setText(this.levelEventHudObjective, normalizedState === 'secured' ? 'BONUS D’HONNEUR ET SCAN LONGUE PORTÉE ACQUIS' : 'FRAPPE DE CONFINEMENT — ÉNERGIE NEUTRALISÉE');
    }
    return true;
  }

  hideLevelEventObjective() {
    this.setClassState(this.levelEventHud, 'hidden', true);
  }

  showHubTarget(zoneLabel = 'VAISSEAU-MÈRE YAUTJA — SALLE DES TROPHÉES') {
    if (this.hudContainer) this.setClassState(this.hudContainer, 'ship-hub-mode', true);
    this.setClassState(this.bossCard, 'hidden', true);
    this.setClassState(this.directiveHud, 'hidden', true);
    this.hideLevelEventObjective();
    this.setText(this.targetScannedName, zoneLabel);
  }

  setTargetType(type) {
    if (type === 'HUB' || type === 'hub') return this.showHubTarget();
    if (this.hudContainer) this.setClassState(this.hudContainer, 'ship-hub-mode', false);
  }

  updateHubZoneInfo(zone) {
    this.setText(this.shipZoneLabel, zone?.label ?? 'Coursives du croiseur');
    if (!zone) {
      this.setText(this.targetScannedName, 'VAISSEAU-MÈRE YAUTJA — TRANSIT');
      return;
    }
    const label = `VAISSEAU-MÈRE YAUTJA — ${zone.label.toUpperCase()}`;
    this.setText(this.targetScannedName, label);
  }

  setVisionModeUI(mode) {
    if (mode === 'thermal') {
      this.setAttribute(this.visionOverlay, 'class', 'vision-thermal');
      this.setText(this.visionModeDisplay, 'THERMIQUE INFRA-ROUGE');
    } else if (mode === 'tech') {
      this.setAttribute(this.visionOverlay, 'class', 'vision-tech');
      this.setText(this.visionModeDisplay, 'ÉLECTROMAGNÉTIQUE TECH');
    } else {
      this.setAttribute(this.visionOverlay, 'class', 'vision-normal');
      this.setText(this.visionModeDisplay, 'MASQUE NORMAL');
    }
  }

  updateTriLaserPosition(screenPos, distance, isWeakpoint) {
    const hasPosition = Number.isFinite(screenPos?.x) && Number.isFinite(screenPos?.y);
    if (hasPosition) {
      // Le verrouillage devient un indicateur de bord quand la cible sort du
      // cadre. Cela garde le réticule et ses libellés dans le viewport mobile
      // au lieu d'agrandir silencieusement la largeur du document.
      const clampToViewport = (value, viewportSize, safeMargin = 96) => {
        if (!Number.isFinite(viewportSize) || viewportSize <= 0) return value;
        const edge = Math.min(safeMargin, viewportSize / 2);
        return Math.min(Math.max(value, edge), Math.max(edge, viewportSize - edge));
      };
      const viewportWidth = Number(globalThis.innerWidth);
      const viewportHeight = Number(globalThis.innerHeight);
      const x = Math.round(clampToViewport(screenPos.x, viewportWidth) * 10) / 10;
      const y = Math.round(clampToViewport(screenPos.y, viewportHeight) * 10) / 10;
      const targetTransform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(var(--hud-scale))`;
      const label = this.customTargetLabel ?? 'SIGNAL THERMIQUE';
      const distanceText = `${formatWorldDistance(distance, { fractionDigits: 1 })} - ${label}`;

      this.setClassState(this.triLaser, 'hidden', false);
      this.setStyle(this.triLaser, 'transform', targetTransform);
      this.setClassState(this.lockonBracket, 'hidden', false);
      this.setStyle(this.lockonBracket, 'transform', targetTransform);
      this.setText(this.lockonDistance, distanceText);
      this.setClassState(this.weakpointTag, 'hidden', !isWeakpoint);
    } else {
      this.setClassState(this.triLaser, 'hidden', true);
      this.setClassState(this.lockonBracket, 'hidden', true);
      this.setClassState(this.weakpointTag, 'hidden', true);
    }
  }

  setCustomTargetLabel(label = null) {
    this.customTargetLabel = label;
  }

  showActionPrompt(text) {
    this.setText(this.actionPromptText, text);
    this.setClassState(this.actionPrompt, 'hidden', false);
  }

  hideActionPrompt() {
    this.setClassState(this.actionPrompt, 'hidden', true);
  }

  showLogMessage(msg, duration = 3000) {
    if (this.logTimeoutId !== null) clearTimeout(this.logTimeoutId);
    this.setText(this.logBanner, msg);
    this.setClassState(this.logBanner, 'hidden', false);
    this.logTimeoutId = setTimeout(() => {
      this.logTimeoutId = null;
      this.setClassState(this.logBanner, 'hidden', true);
    }, duration);
  }

  showSelfDestructCountdownAlert(secondsRemaining) {
    const sec = Math.max(0, Math.ceil(Number(secondsRemaining) || 0));
    const alertMsg = `⚠️ ALERTE AUTODESTRUCTION : ${sec} S AVANT DÉTONATION THERMONUCLÉAIRE`;
    this.showLogMessage(alertMsg, 1500);
    if (this.targetScannedName) {
      this.setText(this.targetScannedName, `SÉQUENCE D’AUTODESTRUCTION — DÉTONATION DANS ${sec} S`);
    }
    return alertMsg;
  }

  showThermalDistortionAlert(active = true) {
    const text = active ? 'ATTENTION : PERTURBATION THERMIQUE CANOPÉE DÉTECTÉE' : 'SIGNAL THERMIQUE STABILISÉ';
    this.showLogMessage(text, 2000);
    return text;
  }

  // Relevé du biomasque lorsqu'un bouclier adverse (ex. Feral, Prey 2022)
  // encaisse un impact. Accepte le résultat de takeDamage() du boss.
  showShieldDeflectionBadge({ absorbed = 0, shieldBroken = false, integrity = null, maxIntegrity = null } = {}) {
    let text;
    if (shieldBroken) {
      text = 'BOUCLIER ADVERSE BRISÉ — ARC FRONTAL EXPOSÉ';
    } else {
      const ratio = Number.isFinite(integrity) && Number.isFinite(maxIntegrity) && maxIntegrity > 0
        ? Math.round((Math.max(0, integrity) / maxIntegrity) * 100)
        : null;
      text = `IMPACT DÉVIÉ PAR BOUCLIER — ${Math.round(Math.max(0, absorbed))} ABSORBÉ`
        + (ratio === null ? '' : ` · INTÉGRITÉ ${ratio}%`);
    }
    this.showLogMessage(text, 1600);
    return text;
  }

  // Predator 2 (1990) — Relevé du biomasque lors de la dépressurisation / cycle du rebreather
  showRebreatherVentAlert(engaged = true) {
    const text = engaged
      ? 'ATTENTION : REBREATHER MULTISPECTRAL ENGAGÉ — FILTRATION ATMOSPHÉRIQUE ACTIVE'
      : 'REBREATHER MULTISPECTRAL STABILISÉ — PRESSION NORMALE';
    this.showLogMessage(text, 1800);
    return text;
  }

  // Predators (2010) — Télémétrie d'armement lourd : détection de la salve rotative
  showRotaryPlasmaAlert(burstCount = 3) {
    const text = `⚠️ ALERTE TÉLÉMÉTRIQUE : CANON ROTATIF EN SURCADENCE — RAFALE DE ${burstCount} CHARGES`;
    this.showLogMessage(text, 1700);
    return text;
  }

  // Alien vs. Predator (2004) — Télémétrie trajectoire shuriken à six lames
  showShurikenLockAlert(bladeCount = 6) {
    const text = `DISQUE SHURIKEN ENGAGÉ — DÉPLOIEMENT GYROSCOPIQUE DE ${bladeCount} LAMES`;
    this.showLogMessage(text, 1700);
    return text;
  }

  // Aliens vs. Predator: Requiem (2007) — Détection d'agent dissolvant corrosif Wolf
  showDissolvingAgentAlert(active = true) {
    const text = active
      ? '⚠️ ALERTE TOXICITÉ : FLUIDE DISSOLVANT CLEANER DÉTECTÉ — VAPORISATION MOLÉCULAIRE'
      : 'FLUIDE DISSOLVANT NEUTRALISÉ — DISPERSION MOLÉCULAIRE COMPLÈTE';
    this.showLogMessage(text, 1800);
    return text;
  }

  // Predator 1987 / Predator 2 — Télémétrie diégétique d'intervention Medicomp
  showMedicompTreatmentAlert(treatmentName = 'SOIN', amountHealed = 0) {
    const text = amountHealed > 0
      ? `SOIN DE TERRAIN APPLIQUÉ : ${treatmentName.toUpperCase()} — +${Math.round(amountHealed)} PV RESTAURÉS`
      : `INTERVENTION MEDICOMP : ${treatmentName.toUpperCase()} ENGAGÉE`;
    this.showLogMessage(text, 2200);
    return text;
  }

  // AVP:R (2007) — Alerte de neutralisation acide xénomorphe par réactif Cleaner
  showAcidPurgedAlert() {
    const text = 'BIO-NEUTRALISANT CLEANER ACTIF — CONTAMINATION ACIDE PURGÉE';
    this.showLogMessage(text, 2200);
    return text;
  }

  // Predator 2 (1990) — Traitement d'hémorragie par cautérisation et agrafes
  showHemorrhageTreatedAlert() {
    const text = 'HÉMORRAGIE ARTÉRIELLE ENDIGUÉE — AGRAFES ET CAUTÉRISATION ACTIVES';
    this.showLogMessage(text, 2000);
    return text;
  }

  // Predator 1987 / Predator 2 — Diffusion d'imitation vocale par le biomasque
  showMimicryActiveAlert(profileName = 'LEURRE VOCAL') {
    const text = `ÉMISSION DU BIOMASQUE : IMITATION VOCALE [${profileName.toUpperCase()}] DIFFUSÉE`;
    this.showLogMessage(text, 2200);
    return text;
  }

  // Predator 1987 — Verrouillage balistique tri-laser convergé
  showTriLaserLockedAlert(distance = null) {
    const distanceLabel = formatWorldDistance(distance, { fractionDigits: 1, unknown: null });
    const distText = distanceLabel === null ? '' : ` (${distanceLabel})`;
    const text = `🎯 VERROUILLAGE TRI-LASER CONVERGÉ${distText} — TIR CRITIQUE GARANTI`;
    this.showLogMessage(text, 1800);
    return text;
  }

  // AVP (2004) — Émancipation au rang de Guerrier Marqué (Blooded)
  showBloodedRankAlert(rankTitle = 'GUERRIER MARQUÉ') {
    const text = `⚡ RITE DU SANG ACCOMPLI : RANG DE ${rankTitle.toUpperCase()} CONFÉRÉ`;
    this.showLogMessage(text, 2800);
    return text;
  }

  // Predator 2 (1990) — Récupération magnétique du Smart Disc
  showSmartDiscRetrievedAlert() {
    const text = 'DISQUE INTELLIGENT CAPTÉ EN VOL — CHARGES CINÉTIQUES RÉINITIALISÉES';
    this.showLogMessage(text, 1600);
    return text;
  }
}


