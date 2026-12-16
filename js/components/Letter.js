import { prefersReducedMotion } from '../config.js';
import { fireBirthdayConfetti } from './Confetti.js';

/**
 * Manages the full-screen readable Letter Overlay (10.png) with falling petals, zoom, and Lenis pause.
 */
export function createLetterController({ lenis = null, onResetEnvelope }) {
  const overlay = document.getElementById('letter-overlay');
  const backdrop = document.getElementById('letter-backdrop');
  const petalsCanvas = document.getElementById('letter-petals-canvas');
  const paperFrame = document.getElementById('letter-paper-frame');
  const letterImg = document.getElementById('letter-image');
  const zoomBtn = document.getElementById('letter-zoom-btn');
  const readAgainBtn = document.getElementById('letter-read-again');
  const backTopBtn = document.getElementById('letter-back-top');

  let petalsRaf = null;
  let isOpen = false;

  function startPetals() {
    if (!petalsCanvas || prefersReducedMotion()) return;
    const ctx = petalsCanvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    petalsCanvas.width = w * dpr;
    petalsCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const petals = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.4,
      vy: 0.9 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.8,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      color: ['#E8A5B3', '#F6D6DC', '#C9A45C', '#8B1E2D'][Math.floor(Math.random() * 4)],
      alpha: 0.72 + Math.random() * 0.25,
    }));

    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);
      let anyVisible = false;

      for (const p of petals) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.45;
        p.rot += p.vRot;
        if (elapsed > 4500) {
          p.alpha = Math.max(0, p.alpha - 0.012);
        } else if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.alpha <= 0) continue;
        anyVisible = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (anyVisible && isOpen) {
        petalsRaf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    petalsRaf = requestAnimationFrame(tick);
  }

  function stopPetals() {
    if (petalsRaf) {
      cancelAnimationFrame(petalsRaf);
      petalsRaf = null;
    }
  }

  function toggleZoom() {
    const zoomed = paperFrame.classList.toggle('is-zoomed');
    zoomBtn.textContent = zoomed ? '🔍 reset zoom' : '🔍 tap to zoom';
  }

  zoomBtn.addEventListener('click', toggleZoom);
  letterImg.addEventListener('click', toggleZoom);

  function close({ resetEnvelope = true } = {}) {
    if (!isOpen) return;
    isOpen = false;
    stopPetals();
    overlay.classList.remove('is-visible');
    paperFrame.classList.remove('is-zoomed');
    zoomBtn.textContent = '🔍 tap to zoom';

    document.body.style.overflow = '';
    if (lenis) lenis.start();

    window.setTimeout(() => {
      overlay.classList.add('js-hidden');
      if (resetEnvelope && onResetEnvelope) onResetEnvelope();
    }, 350);
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    overlay.classList.remove('js-hidden');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();

    requestAnimationFrame(() => {
      overlay.classList.add('is-visible');
      overlay.scrollTop = 0;
      readAgainBtn.focus({ preventScroll: true });
    });

    // Big heart + confetti burst + drifting petals
    fireBirthdayConfetti({ x: 0.3, y: 0.6, particleCount: 55, spread: 75, scalar: 1.15 });
    fireBirthdayConfetti({ x: 0.7, y: 0.6, particleCount: 55, spread: 75, scalar: 1.15 });
    startPetals();
  }

  readAgainBtn.addEventListener('click', () => close({ resetEnvelope: true }));
  backdrop.addEventListener('click', () => close({ resetEnvelope: true }));

  backTopBtn.addEventListener('click', () => {
    close({ resetEnvelope: true });
    window.setTimeout(() => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
      window.setTimeout(() => {
        fireBirthdayConfetti({ x: 0.5, y: 0.45, particleCount: 70, spread: 85 });
      }, 650);
    }, 360);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      close({ resetEnvelope: true });
    }
  });

  return { open, close };
}
