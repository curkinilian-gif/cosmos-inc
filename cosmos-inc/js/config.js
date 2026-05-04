// js/config.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — Game Configuration
//  All tunable constants live here.
// ═══════════════════════════════════════════════════════

const CONFIG = {

  SAVE_KEY: 'cosmos_inc_v2',

  // How often passive income ticks (ms)
  TICK_MS: 100,

  // Auto-save interval (ms)
  AUTOSAVE_MS: 10_000,

  // Max offline accumulation (seconds)
  MAX_OFFLINE_SECS: 8 * 3600,

  // Random event check interval (ms)
  EVENT_CHECK_MS: 30_000,

  // Chance of event triggering each check
  EVENT_CHANCE: 0.15,

  // Toast display time (ms)
  TOAST_MS: 2100,

  // XP required per level (exponential)
  XP_BASE: 100,
  XP_EXPONENT: 1.8,
};

// ── Upgrades ────────────────────────────────────────────
const UPGRADES = [
  { id: 'engine',  icon: '🔥', name: 'Двигатель',         desc: '+2 ⭐ за клик / ур.',   baseCost: 50,   mult: 2.2, max: 5 },
  { id: 'fuel',    icon: '⛽', name: 'Топливо',           desc: '+1.5 ⭐/сек / ур.',     baseCost: 80,   mult: 2.0, max: 5 },
  { id: 'crew',    icon: '👨‍🚀', name: 'Экипаж',           desc: '+3 ⭐ за клик / ур.',   baseCost: 120,  mult: 2.3, max: 5 },
  { id: 'ai',      icon: '🤖', name: 'ИИ-пилот',          desc: '+2 ⭐/сек / ур.',       baseCost: 200,  mult: 2.5, max: 5 },
  { id: 'shield',  icon: '🛡️', name: 'Щиты',              desc: 'Защита от событий',     baseCost: 300,  mult: 2.8, max: 5 },
  { id: 'solar',   icon: '☀️', name: 'Солнечные батареи', desc: '+5 ⭐/сек / ур.',       baseCost: 500,  mult: 3.0, max: 5 },
];

// ── Planets (Европа убрана) ──────────────────────────────
const PLANETS = [
  { id: 'earth',   emoji: '🌍', name: 'Земля',          sub: 'Стартовая точка',             unlockCost: 0,      bonus: 'Базовый корабль' },
  { id: 'moon',    emoji: '🌙', name: 'Луна',           sub: 'Первая лунная база',           unlockCost: 500,    bonus: '+5 ⭐/сек' },
  { id: 'mars',    emoji: '🔴', name: 'Марс',           sub: 'Терраформирование началось',   unlockCost: 2_000,  bonus: '+15 ⭐/сек' },
  { id: 'jupiter', emoji: '🟠', name: 'Юпитер',         sub: 'Газовый гигант покорён',       unlockCost: 10_000, bonus: '+60 ⭐/сек' },
  { id: 'saturn',  emoji: '🪐', name: 'Сатурн',         sub: 'Добыча гелия-3 из колец',      unlockCost: 40_000, bonus: '+160 ⭐/сек' },
  { id: 'kuiper',  emoji: '☄️', name: 'Пояс Койпера',   sub: '∞ Граница солнечной системы', unlockCost: 150_000, bonus: '+400 ⭐/сек' },
];

// ── Technologies ─────────────────────────────────────────
const TECHS = [
  { id: 'ion_engine',     icon: '⚡', name: 'Ионный двигатель',  bonus: '×1.5 к пассивному доходу',   cost: 1_000,  requires: null },
  { id: 'ai_autopilot',   icon: '🤖', name: 'ИИ-автопилот',      bonus: '×1.3 к каждому клику',       cost: 2_500,  requires: 'ion_engine' },
  { id: 'dark_matter',    icon: '🌑', name: 'Тёмная материя',    bonus: '×2 к офлайн-доходу',         cost: 5_000,  requires: null },
  { id: 'quantum_shield', icon: '🔮', name: 'Квантовые щиты',    bonus: 'Иммунитет к метеоритам',      cost: 8_000,  requires: null },
  { id: 'warp_drive',     icon: '🌀', name: 'Варп-двигатель',    bonus: '×3 ко всем доходам на 60 сек',cost: 25_000, requires: 'ai_autopilot' },
];

// ── Random events ────────────────────────────────────────
const EVENTS = [
  {
    id: 'meteor',
    icon: '☄️',
    title: 'Метеоритный дождь!',
    desc: 'Соберите обломки за 30 сек — бонус прилетит сам!',
    duration: 30,
    reward: 250,
    multiplier: 1,
  },
  {
    id: 'anomaly',
    icon: '🔭',
    title: 'Аномальный сигнал!',
    desc: 'Загадочное поле удваивает доход на 20 сек!',
    duration: 20,
    reward: 0,
    multiplier: 2,
  },
  {
    id: 'bonus',
    icon: '🎁',
    title: 'Космический бонус!',
    desc: 'Неожиданная находка прямо сейчас!',
    duration: 0,
    reward: 600,
    multiplier: 1,
  },
  {
    id: 'solar_flare',
    icon: '☀️',
    title: 'Солнечная вспышка!',
    desc: 'Энергетический всплеск — все доходы ×1.5 на 15 сек!',
    duration: 15,
    reward: 0,
    multiplier: 1.5,
  },
];

// ── Fake leaderboard ─────────────────────────────────────
const LEADERBOARD_BOTS = [
  { name: 'StarLord_99',   avatar: '👨‍🚀', score: 312_500 },
  { name: 'CosmosQueen',   avatar: '👩‍🚀', score: 218_000 },
  { name: 'NebulaBoss',    avatar: '🧑‍🚀', score: 185_400 },
  { name: 'GalaxyHunter',  avatar: '🤠',  score: 74_200  },
  { name: 'VoidWalker',    avatar: '😎',  score: 51_000  },
  { name: 'StellarMiner',  avatar: '⛏️',  score: 29_300  },
];
