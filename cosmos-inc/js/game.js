// js/game.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — Core game logic
//  Click power, passive income, buy actions, level-up
// ═══════════════════════════════════════════════════════

// ── Event multiplier (temporary boosts) ──────────────────
let eventMultiplier = 1;

// ── Computed values ───────────────────────────────────────

function getClickPower() {
  let base = 1;
  base += STATE.upgrades.engine.level * 2;
  base += STATE.upgrades.crew.level   * 3;

  // Planet bonuses
  if (STATE.planets.moon.unlocked)    base += 2;
  if (STATE.planets.mars.unlocked)    base += 8;
  if (STATE.planets.jupiter.unlocked) base += 25;
  if (STATE.planets.saturn.unlocked)  base += 70;
  if (STATE.planets.kuiper.unlocked)  base += 200;

  // Tech bonus
  if (STATE.techs.ai_autopilot?.researched) base = Math.floor(base * 1.3);

  return Math.max(1, Math.floor(base));
}

function getPassiveIncome() {
  let base = 0;
  base += STATE.upgrades.fuel.level  * 1.5;
  base += STATE.upgrades.ai.level    * 2;
  base += STATE.upgrades.solar.level * 5;

  // Planet bonuses
  if (STATE.planets.moon.unlocked)    base += 5;
  if (STATE.planets.mars.unlocked)    base += 15;
  if (STATE.planets.jupiter.unlocked) base += 60;
  if (STATE.planets.saturn.unlocked)  base += 160;
  if (STATE.planets.kuiper.unlocked)  base += 400;

  // Tech bonus
  if (STATE.techs.ion_engine?.researched) base *= 1.5;

  return Math.max(0, base);
}

function getUpgradeCost(id) {
  const upg = UPGRADES.find(u => u.id === id);
  const lvl = STATE.upgrades[id]?.level ?? 0;
  return Math.floor(upg.baseCost * Math.pow(upg.mult, lvl));
}

// ── Offline earnings ──────────────────────────────────────

function calcOfflineEarnings() {
  const now     = Date.now();
  const elapsed = (now - (STATE.lastSeen ?? now)) / 1000;
  const seconds = Math.min(elapsed, CONFIG.MAX_OFFLINE_SECS);
  let earnings  = Math.floor(getPassiveIncome() * seconds);
  if (STATE.techs.dark_matter?.researched) earnings *= 2;
  return { earnings: Math.floor(earnings), seconds: Math.floor(seconds) };
}

// ── Click ─────────────────────────────────────────────────

function handleClick(event) {
  const rawPower = getClickPower();
  const power    = Math.floor(rawPower * eventMultiplier);

  STATE.credits     += power;
  STATE.totalEarned += power;
  STATE.launches    += 1;
  STATE.xp          += 1;

  // Effects
  spawnFloatNum(power, event.clientX, event.clientY);
  const btn = document.getElementById('main-planet-btn');
  if (btn) spawnRipple(btn, event);

  checkLevelUp();
  updateUI();
}

// ── Level up ──────────────────────────────────────────────

function checkLevelUp() {
  const needed = xpForLevel(STATE.level);
  if (STATE.xp >= needed) {
    STATE.xp  -= needed;
    STATE.level += 1;
    showToast(`🎉 Уровень ${STATE.level}! Новые горизонты открыты!`);
    document.body.classList.add('level-flash');
    setTimeout(() => document.body.classList.remove('level-flash'), 600);
  }
}

// ── Buy upgrade ───────────────────────────────────────────

function buyUpgrade(id) {
  const upg = UPGRADES.find(u => u.id === id);
  if (!upg) return;

  const current = STATE.upgrades[id];
  const maxLvl  = upg.max;

  if (current.level >= maxLvl) {
    showToast('Максимальный уровень достигнут!');
    return;
  }

  const cost = getUpgradeCost(id);
  if (STATE.credits < cost) {
    showToast(`Нужно ещё ${formatNum(cost - STATE.credits)} ⭐`);
    return;
  }

  STATE.credits -= cost;
  current.level  += 1;

  showToast(`${upg.icon} ${upg.name} → Ур. ${current.level}`);
  renderUpgrades();
  updateUI();
  saveGame();
}

// ── Unlock planet ─────────────────────────────────────────

function unlockPlanet(id) {
  const p = PLANETS.find(pl => pl.id === id);
  if (!p) return;

  if (STATE.planets[id].unlocked) {
    showToast('Планета уже освоена!');
    return;
  }

  if (STATE.credits < p.unlockCost) {
    showToast(`Нужно ещё ${formatNum(p.unlockCost - STATE.credits)} ⭐`);
    return;
  }

  STATE.credits -= p.unlockCost;
  STATE.planets[id].unlocked = true;
  STATE.planets[id].progress = 100;
  STATE.currentPlanet = id;

  showToast(`${p.emoji} ${p.name} освоена! ${p.bonus}`);
  renderPlanets();
  updateUI();
  saveGame();
}

// ── Research tech ─────────────────────────────────────────

function researchTech(id) {
  const tech = TECHS.find(t => t.id === id);
  if (!tech) return;

  if (STATE.techs[id]?.researched) {
    showToast('Уже исследовано!');
    return;
  }

  if (tech.requires && !STATE.techs[tech.requires]?.researched) {
    const req = TECHS.find(t => t.id === tech.requires);
    showToast(`Сначала изучите: ${req?.name}`);
    return;
  }

  if (STATE.credits < tech.cost) {
    showToast(`Нужно ещё ${formatNum(tech.cost - STATE.credits)} ⭐`);
    return;
  }

  STATE.credits -= tech.cost;
  STATE.techs[id].researched = true;

  showToast(`🔬 ${tech.name} изучена! ${tech.bonus}`);
  renderTech();
  updateUI();
  saveGame();

  // Warp drive special: temporary ×3 multiplier
  if (id === 'warp_drive') {
    eventMultiplier = 3;
    showToast('🌀 Варп активирован! ×3 на 60 сек!');
    setTimeout(() => {
      eventMultiplier = 1;
      showToast('Варп-двигатель остыл');
    }, 60_000);
  }
}

// ── Passive income tick ───────────────────────────────────

function passTick() {
  const income = getPassiveIncome() * eventMultiplier;
  if (income > 0) {
    const perTick = (income * CONFIG.TICK_MS) / 1000;
    STATE.credits     += perTick;
    STATE.totalEarned += perTick;
  }
}
