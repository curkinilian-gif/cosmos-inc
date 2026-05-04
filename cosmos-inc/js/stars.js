// js/stars.js
// ═══════════════════════════════════════════════════════
//  COSMOS INC — Animated star-field canvas background
// ═══════════════════════════════════════════════════════

(function initStars() {
  const canvas = document.getElementById('stars-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let stars = [];
  let W = 0, H = 0;
  let raf;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    const count = Math.min(150, Math.floor((W * H) / 8000));
    stars = Array.from({ length: count }, () => ({
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 1.4 + 0.2,
      base:  Math.random() * 0.55 + 0.08,
      alpha: Math.random() * 0.55 + 0.08,
      phase: Math.random() * Math.PI * 2,
      speed: (Math.random() * 0.4 + 0.1) * 0.001,
    }));
  }

  function draw(ts) {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.alpha = s.base + Math.sin(ts * s.speed + s.phase) * 0.25;
      s.alpha = Math.max(0.02, Math.min(0.9, s.alpha));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,220,255,${s.alpha})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame(draw);
})();
