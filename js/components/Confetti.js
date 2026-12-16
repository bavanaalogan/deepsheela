import { CONFETTI_COLORS, prefersReducedMotion } from '../config.js';

let heartShape = null;

function getHeartShape() {
  if (heartShape || !window.confetti || typeof window.confetti.shapeFromPath !== 'function') {
    return heartShape;
  }
  try {
    heartShape = window.confetti.shapeFromPath({
      path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    });
  } catch {
    heartShape = null;
  }
  return heartShape;
}

/**
 * Lightweight built-in canvas burst fallback if canvas-confetti CDN isn't available.
 */
function fallbackBurst({ x = 0.5, y = 0.55, count = 34 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:960;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const originX = canvas.width * x;
  const originY = canvas.height * y;
  const particles = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 4 + Math.random() * 8.5;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      isHeart: Math.random() < 0.25,
      life: 1,
    };
  });

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.014;
      if (p.life <= 0) return;
      alive = true;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.isHeart) {
        ctx.font = `${Math.round(p.size * 1.9)}px serif`;
        ctx.fillText('♥', -p.size / 2, p.size / 2);
      } else {
        ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
      }
      ctx.restore();
    });
    if (alive) {
      requestAnimationFrame(draw);
    } else {
      canvas.remove();
    }
  };
  requestAnimationFrame(draw);
}

export function fireBirthdayConfetti({
  x = 0.5,
  y = 0.55,
  particleCount = 64,
  spread = 75,
  scalar = 1.05,
} = {}) {
  const reduced = prefersReducedMotion();
  const count = reduced ? Math.min(18, particleCount) : particleCount;

  if (typeof window.confetti === 'function') {
    const heart = getHeartShape();
    const shapes = heart ? ['square', 'circle', heart] : ['square', 'circle'];
    window.confetti({
      particleCount: count,
      spread,
      origin: { x, y },
      colors: CONFETTI_COLORS,
      shapes,
      scalar,
      ticks: reduced ? 90 : 190,
      disableForReducedMotion: false,
    });
    return;
  }

  fallbackBurst({ x, y, count });
}

/**
 * Low-density ambient falling confetti & dust on the Hero canvas.
 */
export function startAmbientHeroConfetti(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx || prefersReducedMotion()) return () => {};

  let width = 0;
  let height = 0;
  let rafId = null;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const pieces = Array.from({ length: 24 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vy: 0.35 + Math.random() * 0.55,
    vx: (Math.random() - 0.5) * 0.35,
    w: 5 + Math.random() * 4,
    h: 7 + Math.random() * 5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.025,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    isHeart: Math.random() < 0.22,
    alpha: 0.4 + Math.random() * 0.35,
  }));

  const loop = () => {
    ctx.clearRect(0, 0, width, height);
    for (const p of pieces) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
      p.rot += p.vRot;
      if (p.y > height + 20) {
        p.y = -18;
        p.x = Math.random() * width;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.isHeart) {
        ctx.font = '12px serif';
        ctx.fillText('♥', -5, 4);
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
