// js/state.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — State Management (save / load / defaults)
// ═══════════════════════════════════════════════════════

function buildDefaultState() {
  const upgrades = {};
  UPGRADES.forEach(u => { upgrades[u.id] = { level: 0 }; });

  const planets = {};
  PLANETS.forEach((p, i) => {
    planets[p.id] = { unlocked: i === 0, progress: i === 0 ? 100 : 0 };
  });

  const techs = {};
  TECHS.forEach(t => { techs[t.id] = { researched: false }; });

  return {
    credits:       0,
    totalEarned:   0,
    launches:      0,
    level:         1,
    xp:            0,
    lastSeen:      Date.now(),
    currentPlanet: 'earth',
    upgrades,
    planets,
    techs,
    activeEvent:   null,
    eventExpiry:   0,
  };
}

let STATE = buildDefaultState();

// ── Save ─────────────────────────────────────────────────
function saveGame() {
  STATE.lastSeen = Date.now();
  try {
    localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(STATE));
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

// ── Load ─────────────────────────────────────────────────
function loadGame() {
  try {
    const raw = localStorage.getItem(CONFIG.SAVE_KEY);
    if (!raw) return;

    const saved = JSON.parse(raw);
    const def   = buildDefaultState();

    // Merge top-level primitives
    STATE.credits       = saved.credits       ?? def.credits;
    STATE.totalEarned   = saved.totalEarned   ?? def.totalEarned;
    STATE.launches      = saved.launches      ?? def.launches;
    STATE.level         = saved.level         ?? def.level;
    STATE.xp            = saved.xp            ?? def.xp;
    STATE.lastSeen      = saved.lastSeen      ?? def.lastSeen;
    STATE.currentPlanet = saved.currentPlanet ?? def.currentPlanet;
    STATE.activeEvent   = saved.activeEvent   ?? null;
    STATE.eventExpiry   = saved.eventExpiry   ?? 0;

    // Merge upgrades
    if (saved.upgrades) {
      Object.keys(def.upgrades).forEach(id => {
        if (saved.upgrades[id]) {
          STATE.upgrades[id].level = saved.upgrades[id].level ?? 0;
        }
      });
    }

    // Merge planets
    if (saved.planets) {
      Object.keys(def.planets).forEach(id => {
        if (saved.planets[id]) {
          STATE.planets[id].unlocked = saved.planets[id].unlocked ?? false;
          STATE.planets[id].progress = saved.planets[id].progress ?? 0;
        }
      });
    }

    // Merge techs
    if (saved.techs) {
      Object.keys(def.techs).forEach(id => {
        if (saved.techs[id]) {
          STATE.techs[id].researched = saved.techs[id].researched ?? false;
        }
      });
    }

  } catch (e) {
    console.warn('Load failed, starting fresh:', e);
    STATE = buildDefaultState();
  }
}

// ── Reset (dev helper) ───────────────────────────────────
function resetGame() {
  localStorage.removeItem(CONFIG.SAVE_KEY);
  STATE = buildDefaultState();
}
