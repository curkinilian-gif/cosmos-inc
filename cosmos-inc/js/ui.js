// js/ui.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — UI update & tab management
// ═══════════════════════════════════════════════════════

const TAB_IDS = ['main', 'upgrades', 'planets', 'tech', 'social'];

// ── Main UI update (called every tick) ───────────────────

function updateUI() {
  const cp = getClickPower();
  const pi = getPassiveIncome();

  // Header
  const credEl = document.getElementById('credits-display');
  if (credEl) credEl.textContent = formatNum(STATE.credits);

  const lvlEl = document.getElementById('level-display');
  if (lvlEl) lvlEl.textContent = `Ур. ${STATE.level}`;

  // Click info
  const pcv = document.getElementById('per-click-val');
  if (pcv) pcv.textContent = formatNum(cp);

  const pv = document.getElementById('passive-val');
  if (pv) pv.textContent = pi.toFixed(1);

  // Stats
  const sl = document.getElementById('stat-launches');
  if (sl) sl.textContent = formatNum(STATE.launches);

  const st = document.getElementById('stat-total');
  if (st) st.textContent = formatNum(STATE.totalEarned);

  // XP bar
  const needed  = xpForLevel(STATE.level);
  const xpPct   = Math.min(100, (STATE.xp / needed) * 100);
  const xpFill  = document.getElementById('xp-fill');
  const xpLabel = document.getElementById('xp-label');
  if (xpFill)  xpFill.style.width = xpPct.toFixed(1) + '%';
  if (xpLabel) xpLabel.textContent = `Опыт: ${Math.floor(STATE.xp)} / ${Math.floor(needed)}`;

  // Planet display
  const curPlanet = PLANETS.find(p => p.id === STATE.currentPlanet);
  const pd = document.getElementById('planet-display');
  if (pd && curPlanet) pd.textContent = curPlanet.emoji;

  const pl = document.getElementById('planet-label');
  if (pl && curPlanet) pl.textContent = `${curPlanet.emoji} ${curPlanet.name}`;

  // Leaderboard rank (embedded in render)
  renderLeaderboard();
}

// ── Tab switching ─────────────────────────────────────────

function switchTab(tabId) {
  TAB_IDS.forEach(id => {
    const section = document.getElementById(`tab-${id}`);
    if (section) section.classList.toggle('hidden', id !== tabId);
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  // Render the newly visible tab's content
  switch (tabId) {
    case 'upgrades': renderUpgrades(); break;
    case 'planets':  renderPlanets();  break;
    case 'tech':     renderTech();     break;
    case 'social':   renderLeaderboard(); break;
  }
}

// ── Attach tab button listeners ───────────────────────────

function attachTabListeners() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

// ── Offline modal ─────────────────────────────────────────

function showOfflineModal(earnings) {
  const modal = document.getElementById('offline-modal');
  const valEl = document.getElementById('offline-reward-val');
  if (!modal || !valEl) return;
  valEl.textContent = `+${formatNum(earnings)} ⭐`;
  modal.classList.remove('hidden');
}

function collectOffline() {
  const { earnings } = calcOfflineEarnings();
  STATE.credits     += earnings;
  STATE.totalEarned += earnings;
  STATE.lastSeen     = Date.now();

  const modal = document.getElementById('offline-modal');
  if (modal) modal.classList.add('hidden');

  updateUI();
  saveGame();
}
