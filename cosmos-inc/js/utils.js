// js/utils.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — Utility helpers
// ═══════════════════════════════════════════════════════

/** Format large numbers into readable strings */
function formatNum(n) {
  n = Math.floor(n);
  if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';
  if (n >= 1e9)  return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6)  return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3)  return (n / 1e3).toFixed(1) + 'K';
  return n.toString();
}

/** Format seconds into h m s string */
function formatTime(secs) {
  secs = Math.floor(secs);
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}ч ${m}м`;
  if (m > 0) return `${m}м ${s}с`;
  return `${s}с`;
}

/** Show a toast notification */
function showToast(msg) {
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => {
    t.style.animation = 'toast-out 0.3s ease forwards';
    setTimeout(() => t.remove(), 350);
  }, CONFIG.TOAST_MS - 350);
}

/** Spawn floating "+N ⭐" at screen coordinates */
function spawnFloatNum(value, clientX, clientY) {
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = `+${formatNum(value)} ⭐`;
  el.style.left = (clientX - 28) + 'px';
  el.style.top  = (clientY - 16) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1000);
}

/** Spawn ripple effect on planet button */
function spawnRipple(btn, event) {
  const rect = btn.getBoundingClientRect();
  const x = (event.clientX - rect.left) - 20;
  const y = (event.clientY - rect.top)  - 20;
  const circle = document.createElement('div');
  circle.className = 'ripple-circle';
  circle.style.left = x + 'px';
  circle.style.top  = y + 'px';
  btn.appendChild(circle);
  setTimeout(() => circle.remove(), 550);
}

/** XP needed for a given level */
function xpForLevel(level) {
  return Math.floor(CONFIG.XP_BASE * Math.pow(CONFIG.XP_EXPONENT, level - 1));
}
