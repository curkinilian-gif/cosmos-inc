// js/main.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — Entry point, init, game loops
// ═══════════════════════════════════════════════════════

// ── Telegram Web App integration ─────────────────────────

function initTelegram() {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();

    // Apply Telegram color scheme if available
    if (tg.colorScheme === 'light') {
      document.documentElement.style.setProperty('--bg', '#f8fafc');
      // (the game is designed dark-first; skip light override for now)
    }

    // Safe area insets for notched phones
    const inset = tg.safeAreaInset;
    if (inset) {
      document.querySelector('.app').style.paddingTop = (inset.top || 0) + 'px';
    }

    console.log('Telegram WebApp initialised:', tg.version);
  } catch (e) {
    console.warn('Telegram SDK not available (running outside Telegram):', e.message);
  }
}

// ── Click handler ─────────────────────────────────────────

function attachClickHandler() {
  const btn = document.getElementById('main-planet-btn');
  if (!btn) return;

  // Touch
  btn.addEventListener('touchstart', e => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    handleClick({ clientX: touch.clientX, clientY: touch.clientY });
  }, { passive: false });

  // Mouse (desktop fallback)
  btn.addEventListener('click', e => handleClick(e));
}

// ── Offline modal button ──────────────────────────────────

function attachModalButton() {
  const btn = document.getElementById('offline-collect-btn');
  if (btn) btn.addEventListener('click', collectOffline);
}

// ── Alliance buttons ──────────────────────────────────────

function attachAllianceButtons() {
  const joinBtn   = document.getElementById('join-alliance-btn');
  const createBtn = document.getElementById('create-alliance-btn');
  if (joinBtn)   joinBtn.addEventListener('click',   () => showToast('Функция скоро будет доступна! 🚀'));
  if (createBtn) createBtn.addEventListener('click', () => showToast('Функция скоро будет доступна! 🚀'));
}

// ── Game tick loop ────────────────────────────────────────

let lastTickTime = Date.now();

function gameTick() {
  passTick();

  // Refresh UI every ~500ms to avoid hammering the DOM
  const now = Date.now();
  if (now - lastTickTime >= 500) {
    lastTickTime = now;
    updateUI();

    // Refresh event timer if one is active
    if (STATE.activeEvent) renderEvents();

    // Refresh upgrades tab if visible
    const upgradeTab = document.getElementById('tab-upgrades');
    if (upgradeTab && !upgradeTab.classList.contains('hidden')) {
      renderUpgrades();
    }
  }
}

// ── Auto-save loop ────────────────────────────────────────

function startAutoSave() {
  setInterval(() => saveGame(), CONFIG.AUTOSAVE_MS);
}

// ── Random event loop ─────────────────────────────────────

function startEventLoop() {
  // First event: fire after 15 seconds of play
  setTimeout(() => triggerRandomEvent(), 15_000);

  // Then check periodically
  setInterval(() => {
    if (!STATE.activeEvent && Math.random() < CONFIG.EVENT_CHANCE) {
      triggerRandomEvent();
    }
  }, CONFIG.EVENT_CHECK_MS);
}

// ── Bootstrap ─────────────────────────────────────────────

function init() {
  // 1. Telegram SDK
  initTelegram();

  // 2. Load saved progress
  loadGame();

  // 3. Restore any in-flight event from last session
  restoreEventOnLoad();

  // 4. Check offline earnings
  const { earnings, seconds } = calcOfflineEarnings();
  if (earnings > 10 && seconds > 60) {
    showOfflineModal(earnings);
  } else {
    // Still update lastSeen so next offline calc is correct
    STATE.lastSeen = Date.now();
  }

  // 5. Wire up all UI listeners
  attachTabListeners();
  attachClickHandler();
  attachModalButton();
  attachAllianceButtons();

  // 6. Initial full render
  updateUI();
  renderUpgrades();
  renderPlanets();
  renderTech();
  renderEvents();
  renderLeaderboard();

  // 7. Start loops
  setInterval(gameTick, CONFIG.TICK_MS);
  startAutoSave();
  startEventLoop();

  console.log('🛸 Cosmos Inc. started!');
}

// Fire when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
