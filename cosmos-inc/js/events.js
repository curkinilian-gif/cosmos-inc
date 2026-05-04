// js/events.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — Random events system
// ═══════════════════════════════════════════════════════

// ── Trigger a random event ────────────────────────────────

function triggerRandomEvent() {
  if (STATE.activeEvent) return;

  // Pick a random event
  const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];

  // Instant reward events (duration === 0)
  if (ev.duration === 0) {
    STATE.credits     += ev.reward;
    STATE.totalEarned += ev.reward;
    showToast(`${ev.icon} ${ev.title} +${formatNum(ev.reward)} ⭐`);
    updateUI();
    saveGame();
    return;
  }

  // Timed multiplier events
  if (ev.multiplier > 1) {
    STATE.activeEvent = ev.id;
    STATE.eventExpiry = Date.now() + ev.duration * 1000;
    eventMultiplier   = ev.multiplier;

    renderEvents();

    setTimeout(() => {
      eventMultiplier   = 1;
      STATE.activeEvent = null;
      renderEvents();
      showToast(`${ev.icon} Эффект события закончился`);
    }, ev.duration * 1000);

    return;
  }

  // Timed reward events (collect manually or auto-collect)
  STATE.activeEvent = ev.id;
  STATE.eventExpiry = Date.now() + ev.duration * 1000;
  renderEvents();

  // Auto-collect after timer
  setTimeout(() => {
    if (STATE.activeEvent === ev.id) {
      STATE.credits     += ev.reward;
      STATE.totalEarned += ev.reward;
      STATE.activeEvent  = null;
      renderEvents();
      updateUI();
      showToast(`${ev.icon} Автосбор: +${formatNum(ev.reward)} ⭐`);
      saveGame();
    }
  }, ev.duration * 1000);
}

// ── Manual collect (tap the event banner) ────────────────

function collectEvent(id) {
  if (STATE.activeEvent !== id) return;

  const ev = EVENTS.find(e => e.id === id);
  if (!ev || ev.reward <= 0) return;

  STATE.credits     += ev.reward;
  STATE.totalEarned += ev.reward;
  STATE.activeEvent  = null;

  showToast(`${ev.icon} Собрано! +${formatNum(ev.reward)} ⭐`);
  renderEvents();
  updateUI();
  saveGame();
}

// ── Restore event state on load ───────────────────────────

function restoreEventOnLoad() {
  if (!STATE.activeEvent) return;

  const ev      = EVENTS.find(e => e.id === STATE.activeEvent);
  const remaining = STATE.eventExpiry - Date.now();

  if (!ev || remaining <= 0) {
    // Event expired while offline
    if (ev && ev.reward > 0) {
      STATE.credits     += ev.reward;
      STATE.totalEarned += ev.reward;
    }
    STATE.activeEvent = null;
    return;
  }

  // Restore multiplier
  if (ev.multiplier > 1) {
    eventMultiplier = ev.multiplier;
    setTimeout(() => {
      eventMultiplier   = 1;
      STATE.activeEvent = null;
      renderEvents();
    }, remaining);
  } else {
    // Auto-collect on expiry
    setTimeout(() => {
      if (STATE.activeEvent === ev.id) {
        STATE.credits     += ev.reward;
        STATE.totalEarned += ev.reward;
        STATE.activeEvent  = null;
        renderEvents();
        updateUI();
        saveGame();
      }
    }, remaining);
  }
}
