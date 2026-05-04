// js/render.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — DOM Rendering
// ═══════════════════════════════════════════════════════

// ── Upgrades ──────────────────────────────────────────────

function renderUpgrades() {
  const el = document.getElementById('upgrades-list');
  if (!el) return;

  el.innerHTML = UPGRADES.map(upg => {
    const lvl    = STATE.upgrades[upg.id]?.level ?? 0;
    const maxed  = lvl >= upg.max;
    const cost   = getUpgradeCost(upg.id);
    const canBuy = !maxed && STATE.credits >= cost;

    const dots = Array.from({ length: upg.max }, (_, i) =>
      `<div class="lvl-dot ${i < lvl ? 'filled' : ''}"></div>`
    ).join('');

    return `
      <div class="upgrade-card ${canBuy ? 'can-buy' : ''} ${maxed ? 'maxed' : ''}"
           onclick="${!maxed ? `buyUpgrade('${upg.id}')` : ''}">
        <div class="upgrade-icon">${upg.icon}</div>
        <div class="upgrade-info">
          <div class="upgrade-name">${upg.name}</div>
          <div class="upgrade-desc">${upg.desc}</div>
          <div class="upgrade-level-bar">${dots}</div>
        </div>
        <div class="upgrade-cost">
          ${maxed
            ? '<div class="tech-done">✅</div>'
            : `<div class="cost-val">${formatNum(cost)} ⭐</div>
               <div class="cost-label">стоимость</div>`}
        </div>
      </div>`;
  }).join('');
}

// ── Planets ───────────────────────────────────────────────

function renderPlanets() {
  const el = document.getElementById('planets-list');
  if (!el) return;

  el.innerHTML = PLANETS.map((p, i) => {
    const ps       = STATE.planets[p.id];
    const unlocked = ps.unlocked;
    const isCurrent = STATE.currentPlanet === p.id;
    const prevUnlocked = i === 0 || STATE.planets[PLANETS[i - 1].id]?.unlocked;

    let cls = unlocked ? 'unlocked' : 'locked';
    if (isCurrent) cls = 'current';

    const clickable = !unlocked && prevUnlocked;

    return `
      <div class="planet-card ${cls}" ${clickable ? `onclick="unlockPlanet('${p.id}')"` : ''}>
        <div class="planet-card-header">
          <div class="planet-emoji">${p.emoji}</div>
          <div>
            <div class="planet-card-title">
              ${p.name}
              ${isCurrent ? ' 🏳️' : unlocked ? ' ✅' : ' 🔒'}
            </div>
            <div class="planet-card-sub">${p.sub}</div>
          </div>
        </div>

        ${!unlocked
          ? `<div class="planet-progress">
               <div class="planet-progress-fill" style="width:${ps.progress.toFixed(1)}%"></div>
             </div>
             <div class="planet-status">
               <span>Прогресс: ${ps.progress.toFixed(0)}%</span>
               <span>${formatNum(p.unlockCost)} ⭐ для открытия</span>
             </div>`
          : `<div class="planet-status">
               <span>Бонус: ${p.bonus}</span>
               <span style="color:var(--green)">✅ Освоена</span>
             </div>`}
      </div>`;
  }).join('');
}

// ── Tech tree ─────────────────────────────────────────────

function renderTech() {
  const el = document.getElementById('tech-list');
  if (!el) return;

  el.innerHTML = TECHS.map(tech => {
    const researched = STATE.techs[tech.id]?.researched;
    const reqOk      = !tech.requires || STATE.techs[tech.requires]?.researched;
    const canResearch = !researched && reqOk && STATE.credits >= tech.cost;

    let cls = '';
    if (researched)   cls = 'researched';
    else if (canResearch) cls = 'can-buy';
    else if (!reqOk)  cls = 'locked-dep';

    const reqName = tech.requires
      ? TECHS.find(t => t.id === tech.requires)?.name
      : null;

    return `
      <div class="tech-card ${cls}" onclick="${!researched ? `researchTech('${tech.id}')` : ''}">
        <div class="tech-icon-wrap">${tech.icon}</div>
        <div class="tech-info">
          <div class="tech-name">${tech.name}</div>
          <div class="tech-bonus">${tech.bonus}</div>
          ${reqName && !reqOk ? `<div class="tech-req">Требует: ${reqName}</div>` : ''}
        </div>
        ${researched
          ? '<div class="tech-done">✅</div>'
          : `<div class="tech-cost">${formatNum(tech.cost)} ⭐</div>`}
      </div>`;
  }).join('');
}

// ── Events section ────────────────────────────────────────

function renderEvents() {
  const el = document.getElementById('events-list');
  if (!el) return;

  if (!STATE.activeEvent) {
    el.innerHTML = '<div class="event-empty">Нет активных событий — продолжай запускать ракеты! 🚀</div>';
    return;
  }

  const ev      = EVENTS.find(e => e.id === STATE.activeEvent);
  if (!ev) { el.innerHTML = ''; return; }

  const remaining = Math.max(0, Math.ceil((STATE.eventExpiry - Date.now()) / 1000));

  el.innerHTML = `
    <div class="event-banner" onclick="collectEvent('${ev.id}')">
      <div class="event-icon">${ev.icon}</div>
      <div>
        <div class="event-title">${ev.title}</div>
        <div class="event-desc">${ev.desc}</div>
        ${ev.duration > 0
          ? `<div class="event-timer">⏱ Осталось: ${remaining} сек</div>`
          : ''}
      </div>
    </div>`;
}

// ── Leaderboard ───────────────────────────────────────────

function renderLeaderboard() {
  const el = document.getElementById('leaderboard-list');
  if (!el) return;

  const rows = [
    ...LEADERBOARD_BOTS,
    { name: 'Ты', avatar: '🛸', score: Math.floor(STATE.totalEarned), isMe: true },
  ].sort((a, b) => b.score - a.score);

  const myRank = rows.findIndex(r => r.isMe) + 1;
  const statRank = document.getElementById('stat-rank');
  if (statRank) statRank.textContent = `#${myRank}`;

  el.innerHTML = rows.map((row, i) => {
    const rankCls = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
    return `
      <div class="lb-row ${row.isMe ? 'lb-you' : ''}">
        <div class="lb-rank ${rankCls}">${i + 1}</div>
        <div class="lb-avatar">${row.avatar}</div>
        <div class="lb-name">${row.name}${row.isMe ? ' (ты)' : ''}</div>
        <div class="lb-score">${formatNum(row.score)} ⭐</div>
      </div>`;
  }).join('');
}
